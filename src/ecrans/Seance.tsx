import { useEffect, useRef, useState } from 'preact/hooks';
import { annoncer } from '../app/annonces';
import { bip, preparerSon } from '../app/alarme';
import { CarteVolume } from '../app/CarteCorps';
import { ChoixExercice, ChoixRemplacement } from '../app/ChoixExercice';
import { EncartsSante, PastilleTier, PhotoExercice, Vignette } from '../app/composants';
import { Confirmation } from '../app/Dialogue';
import { contexte, PAR_ID, profil, seanceEnCours, series } from '../app/etat';
import { Icone } from '../app/icones';
import { photoExercice } from '../donnees/photos';
import { ListeDeclinaisons } from '../app/Declinaisons';
import { nomCourt } from '../donnees/noms-courts';
import { varianteAFaire } from '../domaine/materiel';
import { aller, ancre } from '../app/routage';
import {
  abandonner,
  ajouterLigne,
  allerA,
  allerPhase,
  annulerSerie,
  arreterRepos,
  decalerRepos,
  lancerRepos,
  maintenant,
  majLigne,
  majSeance,
  remplacer,
  retirerLigne,
  terminer,
  validerSerie,
} from '../app/seance-etat';
import { seriesApproche } from '../domaine/echauffement';
import { recordsBattus, texteRecord } from '../domaine/force';
import { LIBELLES_MUSCLE } from '../domaine/libelles';
import type { ElementGuide, LigneSeance, Seance as TSeance, Serie } from '../domaine/modele';
import { notation } from '../domaine/notation';
import { dernieresSeries, suggerer, type Suggestion } from '../domaine/progression';
import { reposConseille, restant } from '../domaine/repos';
import { avisSante } from '../domaine/sante';
import { chrono, duree, dureeLongue, fourchette, nombre, pluriel } from '../domaine/texte';
import { nombreCharges, regleVariante, varianteDeSerie } from '../domaine/tonnage';
import type { Exercice } from '../domaine/types';
import { classer, volumeRealise } from '../domaine/volume';

const lireNombre = (v: string): number | undefined => {
  const n = Number(v.replace(',', '.').trim());
  return v.trim() === '' || !Number.isFinite(n) || n < 0 ? undefined : n;
};

/* ---------- Compte à rebours des exercices en durée (bips des 3 dernières secondes) ---------- */
function useCompteARebours(onFin: () => void) {
  const [fin, setFin] = useState<number | null>(null);
  const [, forcer] = useState(0);
  const dernierBip = useRef(0);
  useEffect(() => {
    if (fin === null) return;
    const t = setInterval(() => {
      const reste = Math.ceil(restant(fin, Date.now()));
      if (reste <= 3 && reste > 0 && dernierBip.current !== reste && profil.value.reglages.son) {
        dernierBip.current = reste;
        bip(profil.value.reglages.volume, 1, 660);
      }
      if (reste <= 0) {
        setFin(null);
        if (profil.value.reglages.son) bip(profil.value.reglages.volume, 2, 990);
        onFin();
      }
      forcer((n) => n + 1);
    }, 200);
    return () => clearInterval(t);
  }, [fin]);
  return {
    actif: fin !== null,
    reste: fin === null ? 0 : restant(fin, Date.now()),
    lancer: (s: number) => {
      preparerSon();
      dernierBip.current = 0;
      setFin(Date.now() + s * 1000);
    },
    arreter: () => setFin(null),
  };
}

/* ---------- Échauffement et retour au calme guidés ---------- */
function Guide({ s, elements, phase }: { s: TSeance; elements: ElementGuide[]; phase: 'echauffement' | 'retour' }) {
  const [i, setI] = useState(0);
  const el = elements[i];
  const ex = el ? PAR_ID.get(el.exerciceId) : undefined;
  const compte = useCompteARebours(() => undefined);
  const suite = phase === 'echauffement' ? 'exercices' : 'bilan';
  const titre = phase === 'echauffement' ? 'Échauffement' : 'Retour au calme';
  if (!el || !ex)
    return (
      <div class="carte">
        <p>Rien à faire ici.</p>
        <button type="button" class="ui-btn" onClick={() => void allerPhase(suite)}>
          Continuer
        </button>
      </div>
    );
  const enDuree = ex.mesure === 'duree';
  const quantite = enDuree ? `${phase === 'retour' ? '2 × ' : ''}${duree(el.quantite)}` : `${el.quantite} répétitions`;
  return (
    <section class="empile" aria-labelledby="titre-guide">
      <div class="entete">
        <p class="surtitre">
          {titre} · {i + 1} sur {elements.length}
        </p>
        <div class="avancement" aria-hidden="true">
          {elements.map((_, k) => (
            <span key={k} class={k < i ? 'fait' : k === i ? 'encours' : ''} />
          ))}
        </div>
      </div>
      <div class="carte">
        <div class="guide">
          <PhotoExercice ex={ex} legende={false} />
          <h2 id="titre-guide">{ex.nom}</h2>
          <p class="attenue">
            {quantite}
            {ex.unilateral ? ' par côté' : ''}
          </p>
          {enDuree && (
            <>
              <p class="guide__temps chiffres" aria-live="off">
                {chrono(compte.actif ? compte.reste : el.quantite)}
              </p>
              <button type="button" class="ui-btn ui-btn--lg" onClick={() => (compte.actif ? compte.arreter() : compte.lancer(el.quantite))}>
                <Icone nom={compte.actif ? 'pause' : 'lecture'} />
                {compte.actif ? 'Arrêter' : 'Lancer le minuteur'}
              </button>
            </>
          )}
        </div>
        <ol class="consignes guide__consignes">
          {ex.consignes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ol>
        {phase === 'retour' && <p class="ui-note">Pour la souplesse et le confort : l’étirement après l’effort ne réduit pas les courbatures [30].</p>}
      </div>
      <div class="actions">
        <button type="button" class="ui-btn ui-btn--outline" disabled={i === 0} onClick={() => setI(i - 1)}>
          <Icone nom="gauche" />
          Précédent
        </button>
        {i < elements.length - 1 ? (
          <button type="button" class="ui-btn" onClick={() => setI(i + 1)}>
            Suivant
            <Icone nom="droite" />
          </button>
        ) : (
          <button type="button" class="ui-btn" onClick={() => void allerPhase(suite)}>
            {phase === 'echauffement' ? (s.lignes.length ? 'Commencer la séance' : 'Terminer') : 'Terminer'}
            <Icone nom="droite" />
          </button>
        )}
        <button type="button" class="ui-btn ui-btn--ghost" onClick={() => void allerPhase(suite)}>
          <Icone nom="passer" />
          {phase === 'echauffement' ? 'Passer l’échauffement' : 'Passer les étirements'}
        </button>
      </div>
    </section>
  );
}

/* ---------- Une ligne de série ---------- */
interface PropsSerie {
  ligne: LigneSeance;
  ex: Exercice;
  numero: string;
  ordre: number;
  type: 'travail' | 'echauffement';
  faite: Serie | undefined;
  precedente: Serie | undefined;
  defaut: { charge?: number; quantite: number; rir?: number };
  avecCharge: boolean;
  avecRir: boolean;
  /** Déclinaison faite à la place de l’exercice. */
  variante?: string;
}

/** Série de la dernière fois, en court : « 12×8 », « 10 », « 45 s ». */
function texteSerie(s: Serie, ex: Exercice): string {
  const q = ex.mesure === 'duree' ? `${s.duree ?? 0}${' '}s` : `${s.repetitions ?? 0}`;
  return s.charge !== undefined ? `${nombre(s.charge)}×${q}` : q;
}

/** Colonnes de la grille : champs à parts égales, puis boutons (minuteur des tenues, validation). */
export function colonnesSerie(ex: Exercice, avecCharge: boolean, avecRir: boolean) {
  return { '--champs': String((avecCharge ? 1 : 0) + 1 + (avecRir ? 1 : 0)), '--boutons': String(ex.mesure === 'duree' ? 2 : 1) };
}

function LigneSerie({ ligne, ex, numero, ordre, type, faite, precedente, defaut, avecCharge, avecRir, variante }: PropsSerie) {
  const [charge, setCharge] = useState(defaut.charge !== undefined ? String(defaut.charge).replace('.', ',') : '');
  const [quantite, setQuantite] = useState(String(defaut.quantite));
  const [rir, setRir] = useState(defaut.rir !== undefined ? String(defaut.rir) : '');
  const rpe = profil.value.reglages.effort === 'rpe';
  const enDuree = ex.mesure === 'duree';
  const compte = useCompteARebours(() => setQuantite(String(Number(quantite) || defaut.quantite)));
  const nom = `${ex.nom}, série ${numero}`;
  const valider = async () => {
    if (faite) {
      await annulerSerie(faite.id);
      return;
    }
    const q = lireNombre(quantite);
    if (q === undefined || q <= 0) {
      annoncer(enDuree ? 'Indiquez la durée tenue.' : 'Indiquez le nombre de répétitions.');
      return;
    }
    const c = avecCharge ? lireNombre(charge) : undefined;
    const r = lireNombre(rir);
    await validerSerie(ligne, ordre, {
      type,
      ...(variante ? { variante } : {}),
      ...(c !== undefined ? { charge: c } : {}),
      ...(enDuree ? { duree: Math.round(q) } : { repetitions: Math.round(q) }),
      ...(r !== undefined && type === 'travail' ? { rir: rpe ? Math.max(0, 10 - r) : r } : {}),
    });
  };
  const affiche = (v: string, n: number | undefined) => (faite ? (n === undefined ? '' : String(n).replace('.', ',')) : v);
  return (
    <div class={`serie${faite ? ' serie--faite' : ''}`} style={colonnesSerie(ex, avecCharge, avecRir)}>
      <span class={`serie__num${type === 'echauffement' ? ' serie__num--approche' : ''}`}>
        {numero}
        {type === 'travail' && precedente && (
          <span class="serie__prec">
            <span class="visuellement-cache">la dernière fois : </span>
            {texteSerie(precedente, ex)}
          </span>
        )}
      </span>
      {avecCharge && (
        <input
          inputMode="decimal"
          aria-label={`${nom} : charge en kg`}
          placeholder="kg"
          disabled={!!faite}
          value={affiche(charge, faite?.charge)}
          onInput={(e) => setCharge(e.currentTarget.value)}
        />
      )}
      {enDuree && !faite && compte.actif ? (
        <button type="button" class="ui-btn ui-btn--secondary" style={{ minWidth: 0, padding: '0 4px' }} aria-label={`${nom} : arrêter le minuteur`} onClick={compte.arreter}>
          {chrono(compte.reste)}
        </button>
      ) : (
        <input
          inputMode="numeric"
          aria-label={`${nom} : ${enDuree ? 'secondes' : 'répétitions'}`}
          placeholder={enDuree ? 's' : 'rép.'}
          disabled={!!faite}
          value={affiche(quantite, enDuree ? faite?.duree : faite?.repetitions)}
          onInput={(e) => setQuantite(e.currentTarget.value)}
        />
      )}
      {avecRir && (
        <input
          inputMode="numeric"
          aria-label={`${nom} : ${rpe ? 'RPE' : 'répétitions en réserve (RIR)'}`}
          placeholder={rpe ? 'RPE' : 'RIR'}
          disabled={!!faite || type === 'echauffement'}
          value={faite ? (faite.rir === undefined ? '' : String(rpe ? 10 - faite.rir : faite.rir)) : type === 'echauffement' ? '' : rir}
          onInput={(e) => setRir(e.currentTarget.value)}
        />
      )}
      {enDuree && !faite && !compte.actif ? (
        <button type="button" class="valider" aria-label={`${nom} : lancer le minuteur de ${Number(quantite) || defaut.quantite} s`} onClick={() => compte.lancer(Number(quantite) || defaut.quantite)}>
          <Icone nom="minuteur" />
        </button>
      ) : enDuree ? (
        <span aria-hidden="true" />
      ) : null}
      <button type="button" class="valider" aria-pressed={!!faite} aria-label={faite ? `${nom} : annuler la validation` : `${nom} : valider`} onClick={() => void valider()}>
        <Icone nom="coche" />
      </button>
    </div>
  );
}

/* ---------- Bloc d’un exercice ---------- */
function BlocExercice({ s, ligne, premierDuMuscle }: { s: TSeance; ligne: LigneSeance; premierDuMuscle: boolean }) {
  const ex = PAR_ID.get(ligne.exerciceId);
  const [remplacement, setRemplacement] = useState(false);
  const [confirmerRetrait, setConfirmerRetrait] = useState(false);
  const [choixVariante, setChoixVariante] = useState<string | null>(null);
  if (!ex) return null;
  const toutes = series.value;
  const faites = toutes.filter((x) => x.seanceId === s.id && x.cle === ligne.cle);
  const travail = faites.filter((x) => x.type === 'travail').sort((a, b) => a.ordre - b.ordre);
  const approche = faites.filter((x) => x.type === 'echauffement');
  // Variante faite : celle choisie, sinon celle des séries déjà faites, sinon celle qu’impose le matériel, sinon la dernière faite.
  const declinaisons = ex.declinaisons ?? [];
  const aFaire = varianteAFaire(ex, contexte.value.materiel);
  const derniere = toutes.filter((x) => x.exerciceId === ex.id && x.type === 'travail' && x.seanceId !== s.id).sort((a, b) => b.horodatage - a.horodatage)[0];
  const faitEn =
    choixVariante ?? (travail.length > 0 ? (varianteDeSerie(travail.at(-1) as Serie, ex) ?? '') : (aFaire?.id ?? (derniere ? (varianteDeSerie(derniere, ex) ?? '') : '')));
  const regle = regleVariante(faitEn || undefined);
  const avant = dernieresSeries(
    toutes.filter((x) => x.seanceId !== s.id && (varianteDeSerie(x, ex) ?? '') === faitEn),
    ex.id,
  );
  const sugg: Suggestion = suggerer(ligne, ex, avant, profil.value.pasCharge);
  const n = notation(ex, contexte.value.notesPerso.get(ex.id));
  const sante = avisSante(ex, profil.value.sante);
  const avecCharge = ex.charge === 'externe' || regle !== undefined;
  const deuxCharges = regle ? regle.deux === true : nombreCharges(ex) === 2;
  const avecRir = ex.type === 'force' || ex.type === 'gainage';
  const approches = premierDuMuscle && avecCharge && sugg.charge ? seriesApproche(sugg.charge, profil.value.pasCharge) : [];
  const variante = sugg.variante ? PAR_ID.get(sugg.variante) : undefined;
  const nbLignes = Math.max(ligne.series, travail.length);
  const repos = reposConseille(ex, ligne, profil.value.reglages);
  const remplace = ligne.remplaceDe ? PAR_ID.get(ligne.remplaceDe) : undefined;
  return (
    <section class="carte carte--exercice" aria-labelledby={`titre-${ligne.cle}`}>
      {photoExercice(ex.id) && (
        <a href={ancre.exercice(ex.id)} tabIndex={-1} aria-hidden="true" class="photo-seance">
          <img src={photoExercice(ex.id) ?? ''} alt="" width={960} height={720} decoding="async" />
        </a>
      )}
      <div class="carte__entete">
        <div class="ligne-flex" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
          <PastilleTier tier={n?.tier ?? null} />
          {!photoExercice(ex.id) && (
            <a href={ancre.exercice(ex.id)} tabIndex={-1} aria-hidden="true" class="vignette-lien">
              <Vignette ex={ex} grande />
            </a>
          )}
          <div class="empile" style={{ gap: '2px' }}>
            <h2 id={`titre-${ligne.cle}`}>
              <a href={ancre.exercice(ex.id)} style={{ textDecoration: 'none' }}>
                {ex.nom}
              </a>
            </h2>
            <p class="ui-note">
              {ligne.series} × {fourchette(ligne.repetitions)}
              {ex.mesure === 'duree' ? ' s' : ''}
              {ex.unilateral ? ' par côté' : ''} · {ligne.rir} en réserve · repos {duree(repos)}
              {ligne.superset ? ` · superset ${ligne.superset}` : ''}
            </p>
          </div>
        </div>
      </div>
      {remplace && (
        <p class="encart encart--info">
          <Icone nom="echanger" />
          <span>Remplace « {remplace.nom} ».</span>
        </p>
      )}
      {aFaire && faitEn === aFaire.id && (
        <p class="encart encart--info">
          <Icone nom="echanger" />
          <span>Avec votre matériel : {aFaire.nom}. Ses consignes sont dans les variantes ci-dessous.</span>
        </p>
      )}
      {declinaisons.length > 0 && (
        <div class="choix-variante">
          <label class="ui-label" for={`variante-${ligne.cle}`}>
            Je fais
          </label>
          <select id={`variante-${ligne.cle}`} class="ui-select" value={faitEn} onChange={(e) => setChoixVariante(e.currentTarget.value)}>
            <option value="">{nomCourt(ex.id, ex.nom)}</option>
            {declinaisons.map((d) => (
              <option key={d.id} value={d.id}>
                {nomCourt(d.id, d.nom)}
              </option>
            ))}
          </select>
        </div>
      )}
      {ex.declinaisons && ex.declinaisons.length > 0 && (
        <details class="variantes-seance">
          <summary>{pluriel(ex.declinaisons.length, 'variante')} : plus facile, plus difficile ou autre matériel</summary>
          <ListeDeclinaisons declinaisons={ex.declinaisons} possede={contexte.value.materiel} />
        </details>
      )}
      {sante.niveau && sante.niveau !== 'privilegier' && <EncartsSante avis={sante} compact />}
      {sugg.message && (
        <p class="message-progression">
          <Icone nom="eclair" />
          <span>
            {sugg.message}
            {variante && (
              <>
                {' '}
                <button type="button" class="ui-btn ui-btn--link" style={{ padding: 0, minHeight: 0 }} onClick={() => void remplacer(ligne.cle, variante.id)}>
                  Passer à « {variante.nom} »
                </button>
              </>
            )}
          </span>
        </p>
      )}
      <div class="tableau-series" role="group" aria-label={`Séries de ${ex.nom}`}>
        <div class="serie serie--titres" style={colonnesSerie(ex, avecCharge, avecRir)} aria-hidden="true">
          <span class="serie__num">Série</span>
          {avecCharge && <span>kg</span>}
          <span>{ex.mesure === 'duree' ? 'Secondes' : 'Rép.'}</span>
          {avecRir && <span>{profil.value.reglages.effort === 'rpe' ? 'RPE' : 'RIR'}</span>}
          {ex.mesure === 'duree' && <span />}
          <span />
        </div>
        {approches.map((a, k) => (
          <LigneSerie
            key={`a${k}-${a.charge}`}
            ligne={ligne}
            ex={ex}
            numero={`${a.pourcent} %`}
            ordre={-10 + k}
            type="echauffement"
            faite={approche.find((x) => x.ordre === -10 + k)}
            precedente={undefined}
            defaut={{ charge: a.charge, quantite: a.repetitions }}
            avecCharge={avecCharge}
            avecRir={avecRir}
            {...(faitEn ? { variante: faitEn } : {})}
          />
        ))}
        {Array.from({ length: nbLignes }, (_, k) => {
          const faite = travail[k];
          return (
            <LigneSerie
              key={`t${k}-${faite?.id ?? ''}-${faitEn}-${sugg.charge ?? ''}-${sugg.quantite}`}
              ligne={ligne}
              ex={ex}
              numero={String(k + 1)}
              ordre={faite?.ordre ?? (travail.at(-1)?.ordre ?? 0) + 1 + k - travail.length}
              type="travail"
              faite={faite}
              precedente={avant[k]}
              defaut={{ ...(sugg.charge !== undefined ? { charge: sugg.charge } : {}), quantite: sugg.quantite, rir: ligne.rir }}
              avecCharge={avecCharge}
              avecRir={avecRir}
              {...(faitEn ? { variante: faitEn } : {})}
            />
          );
        })}
      </div>
      {(approches.length > 0 || avant.length > 0 || (avecCharge && deuxCharges)) && (
        <p class="ui-note">
          {avecCharge && deuxCharges && 'Charge : le poids d’un haltère. '}
          {avant.length > 0 && 'Sous chaque numéro : votre série de la dernière fois. '}
          {approches.length > 0 && 'Séries d’approche (50, 70 et 85 % de la charge) : facultatives, non comptées dans le volume [27].'}
        </p>
      )}
      <div class="actions">
        <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => void majLigne(ligne.cle, { series: ligne.series + 1 })}>
          <Icone nom="plus" classe="petite" />
          Série
        </button>
        {ligne.series > 1 && travail.length < ligne.series && (
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => void majLigne(ligne.cle, { series: ligne.series - 1 })}>
            <Icone nom="moins" classe="petite" />
            Série
          </button>
        )}
        <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setRemplacement(true)}>
          <Icone nom="echanger" classe="petite" />
          Remplacer
        </button>
        {repos > 0 && !s.finRepos && (
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => void lancerRepos(repos)}>
            <Icone nom="minuteur" classe="petite" />
            Repos
          </button>
        )}
        <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setConfirmerRetrait(true)}>
          <Icone nom="poubelle" classe="petite" />
          Retirer
        </button>
      </div>
      <div class="ui-field">
        <label class="ui-label" for={`note-${ligne.cle}`}>
          Note
        </label>
        <input
          id={`note-${ligne.cle}`}
          class="ui-input"
          placeholder="Réglage, sensation, élastique utilisé…"
          value={ligne.note ?? ''}
          onChange={(e) => void majLigne(ligne.cle, { note: e.currentTarget.value })}
        />
      </div>
      {remplacement && (
        <ChoixRemplacement
          ex={ex}
          onFermer={() => setRemplacement(false)}
          onChoisir={(id) => {
            setRemplacement(false);
            void remplacer(ligne.cle, id);
          }}
        />
      )}
      {confirmerRetrait && (
        <Confirmation
          titre="Retirer cet exercice ?"
          texte={travail.length ? 'Les séries déjà validées restent enregistrées.' : 'Il ne sera pas fait dans cette séance.'}
          action="Retirer"
          onNon={() => setConfirmerRetrait(false)}
          onOui={() => {
            setConfirmerRetrait(false);
            void retirerLigne(ligne.cle);
          }}
        />
      )}
    </section>
  );
}

function PhaseExercices({ s }: { s: TSeance }) {
  const [ajout, setAjout] = useState(false);
  const lignes = s.lignes;
  const courante = lignes[Math.min(s.courante, lignes.length - 1)];
  // Un superset s’affiche d’un bloc.
  const groupe = courante?.superset ? lignes.filter((l) => l.superset === courante.superset) : courante ? [courante] : [];
  const indices = groupe.map((l) => lignes.indexOf(l));
  const premierIndex = Math.min(...indices);
  const dernierIndex = Math.max(...indices);
  const travail = series.value.filter((x) => x.seanceId === s.id && x.type === 'travail');
  const muscleVu = (i: number) => {
    const m = PAR_ID.get(lignes[i]?.exerciceId ?? '')?.muscles.principaux[0];
    return lignes.slice(0, i).some((l) => PAR_ID.get(l.exerciceId)?.muscles.principaux[0] === m);
  };
  const suivant = () => {
    if (dernierIndex < lignes.length - 1) void allerA(dernierIndex + 1);
    else void allerPhase('retour');
  };
  return (
    <div class="empile" style={{ gap: '16px' }}>
      {lignes.length > 0 && (
        <div class="entete">
          <p class="surtitre">
            Exercice {premierIndex + 1}
            {dernierIndex > premierIndex ? ` et ${dernierIndex + 1}` : ''} sur {lignes.length}
          </p>
          <div class="avancement" aria-hidden="true">
            {lignes.map((l, k) => {
              const fait = travail.filter((x) => x.cle === l.cle).length >= l.series;
              return <span key={l.cle} class={fait ? 'fait' : indices.includes(k) ? 'encours' : ''} />;
            })}
          </div>
        </div>
      )}
      {lignes.length === 0 && (
        <div class="carte">
          <p>Ajoutez les exercices au fur et à mesure.</p>
        </div>
      )}
      {groupe.map((l) => (
        <BlocExercice key={l.cle} s={s} ligne={l} premierDuMuscle={!muscleVu(lignes.indexOf(l))} />
      ))}
      <div class="actions">
        {lignes.length > 0 && (
          <>
            <button type="button" class="ui-btn ui-btn--outline" disabled={premierIndex === 0} onClick={() => void allerA(premierIndex - 1)}>
              <Icone nom="gauche" />
              Précédent
            </button>
            <button type="button" class="ui-btn" onClick={suivant}>
              {dernierIndex < lignes.length - 1 ? 'Exercice suivant' : s.retour.length ? 'Étirements' : 'Bilan'}
              <Icone nom="droite" />
            </button>
          </>
        )}
        <button type="button" class="ui-btn ui-btn--ghost" onClick={() => setAjout(true)}>
          <Icone nom="plus" />
          Ajouter un exercice
        </button>
      </div>
      {lignes.length > 1 && (
        <details class="carte">
          <summary>Tous les exercices</summary>
          <ol class="liste" style={{ marginTop: '12px' }}>
            {lignes.map((l, k) => {
              const ex = PAR_ID.get(l.exerciceId);
              const nb = travail.filter((x) => x.cle === l.cle).length;
              return (
                <li key={l.cle}>
                  <button type="button" class="ligne" aria-current={indices.includes(k) ? 'step' : undefined} onClick={() => void allerA(k)}>
                    <span class="ligne__texte">
                      <span class="ligne__titre">
                        {k + 1}. {ex?.nom ?? l.exerciceId}
                      </span>
                      <span class="ligne__sous chiffres">
                        {nb} sur {l.series} séries
                      </span>
                    </span>
                    {nb >= l.series && <Icone nom="coche" />}
                  </button>
                </li>
              );
            })}
          </ol>
        </details>
      )}
      {ajout && (
        <ChoixExercice
          titre="Ajouter un exercice"
          onFermer={() => setAjout(false)}
          onChoisir={(id) => {
            setAjout(false);
            void ajouterLigne(id);
          }}
        />
      )}
    </div>
  );
}

/* ---------- Repos ---------- */
/** Exercice qui suit le repos : dans un superset, le partenaire ; sinon le même tant qu’il reste des séries, puis le suivant. */
function suiteDuRepos(s: TSeance): string | null {
  const faites = series.value.filter((x) => x.seanceId === s.id && x.type === 'travail' && x.faite);
  const reste = (l: LigneSeance) => faites.filter((x) => x.cle === l.cle).length < l.series;
  const derniere = [...faites].sort((a, b) => b.horodatage - a.horodatage)[0];
  const i = derniere ? s.lignes.findIndex((l) => l.cle === derniere.cle) : s.courante;
  const ligne = s.lignes[i];
  if (!ligne) return null;
  const groupe = ligne.superset ? s.lignes.filter((l) => l.superset === ligne.superset) : [ligne];
  const k = groupe.indexOf(ligne);
  const ordre = [...groupe.slice(k + 1), ...groupe.slice(0, k + 1)];
  const suite = ordre.find(reste) ?? s.lignes.slice(i + 1).find(reste);
  return suite ? (PAR_ID.get(suite.exerciceId)?.nom ?? null) : null;
}

function Repos({ s }: { s: TSeance }) {
  if (!s.finRepos) return null;
  const reste = restant(s.finRepos, maintenant.value);
  if (reste <= 0) return null;
  const total = s.dureeRepos ?? reste;
  return (
    <aside class="repos" aria-label="Repos">
      <div class="repos__haut">
        <div>
          <p class="surtitre">Repos</p>
          <p class="repos__temps" role="timer" aria-live="off">
            {chrono(reste)}
          </p>
        </div>
        <p class="repos__suite">
          Ensuite
          <br />
          <strong>{suiteDuRepos(s) ?? 'série suivante'}</strong>
        </p>
      </div>
      <div class="repos__piste" aria-hidden="true">
        <span style={{ width: `${Math.max(0, Math.min(100, 100 - (reste / total) * 100))}%` }} />
      </div>
      <div class="repos__boutons">
        <button type="button" class="ui-btn ui-btn--outline" onClick={() => void decalerRepos(-15)}>
          −15 s
        </button>
        <button type="button" class="ui-btn ui-btn--outline" onClick={() => void decalerRepos(15)}>
          +15 s
        </button>
        <button type="button" class="ui-btn ui-btn--secondary" onClick={() => void arreterRepos()}>
          <Icone nom="passer" />
          Passer
        </button>
      </div>
    </aside>
  );
}

/* ---------- Bilan ---------- */
function Bilan({ s }: { s: TSeance }) {
  const [ressenti, setRessenti] = useState<TSeance['ressenti']>(s.ressenti);
  const [douleur, setDouleur] = useState(s.douleur?.niveau ?? 0);
  const [lieu, setLieu] = useState(s.douleur?.lieu ?? '');
  const [notes, setNotes] = useState(s.notes);
  const toutes = series.value;
  const siennes = toutes.filter((x) => x.seanceId === s.id && x.faite);
  const travail = siennes.filter((x) => x.type !== 'echauffement');
  const avant = toutes.filter((x) => x.seanceId !== s.id && x.horodatage < s.debut);
  const records = recordsBattus(siennes, avant);
  const volume = volumeRealise(siennes, PAR_ID, 0);
  const declares = profil.value.sante;
  return (
    <section class="empile" style={{ gap: '16px' }} aria-labelledby="titre-bilan">
      <h2 id="titre-bilan">Bilan</h2>
      <dl class="definition carte">
        <dt>Durée</dt>
        <dd class="chiffres">{dureeLongue(Date.now() - s.debut)}</dd>
        <dt>Séries de travail</dt>
        <dd class="chiffres">{travail.length}</dd>
        <dt>Exercices</dt>
        <dd class="chiffres">{new Set(travail.map((x) => x.exerciceId)).size}</dd>
      </dl>
      {records.length > 0 && (
        <div class="carte">
          <h3 class="ligne-flex">
            <Icone nom="coupe" />
            Records battus
          </h3>
          <ul class="consignes" style={{ listStyle: 'disc' }}>
            {records.map((r) => (
              <li key={`${r.exerciceId}-${r.type}`}>
                {PAR_ID.get(r.exerciceId)?.nom} : {texteRecord(r.type, r.valeur)}
              </li>
            ))}
          </ul>
        </div>
      )}
      {volume.size > 0 && (
        <div class="carte">
          <h3>Muscles travaillés</h3>
          <CarteVolume volume={volume} />
          <p class="petit">
            {classer(volume)
              .map(([m, n]) => `${LIBELLES_MUSCLE[m]} ${nombre(n)}`)
              .join(' · ')}
          </p>
        </div>
      )}
      <fieldset class="carte" style={{ margin: 0 }}>
        <legend class="ui-label" style={{ float: 'left', marginBottom: '8px' }}>
          Ressenti
        </legend>
        <div class="ui-tabs ui-tabs--block" style={{ clear: 'both' }}>
          {(['facile', 'juste', 'dur'] as const).map((r) => (
            <button key={r} type="button" class="ui-tabs__trigger" aria-pressed={ressenti === r} onClick={() => setRessenti(r)}>
              {r === 'facile' ? 'Facile' : r === 'juste' ? 'Juste' : 'Dur'}
            </button>
          ))}
        </div>
      </fieldset>
      <div class="carte">
        <div class="ui-field">
          <label class="ui-label" for="douleur">
            Douleur pendant la séance : <span class="chiffres">{douleur}</span> sur 10
          </label>
          <input id="douleur" type="range" min={0} max={10} step={1} value={douleur} onInput={(e) => setDouleur(Number(e.currentTarget.value))} style={{ accentColor: 'var(--primary)' }} />
        </div>
        {douleur > 0 && (
          <div class="ui-field">
            <label class="ui-label" for="lieu">
              Où ?
            </label>
            <input id="lieu" class="ui-input" list="lieux" value={lieu} onInput={(e) => setLieu(e.currentTarget.value)} placeholder="Épaule droite, bas du dos…" />
            <datalist id="lieux">
              {['Bas du dos', 'Nuque', 'Épaule', 'Coude', 'Poignet', 'Hanche', 'Genou', 'Cheville', 'Tendon d’Achille'].map((x) => (
                <option key={x} value={x} />
              ))}
            </datalist>
          </div>
        )}
        {douleur >= 5 && (
          <div class="encart encart--adapter">
            <Icone nom="alerte" />
            <div>
              <strong>Une douleur de {douleur} sur 10 mérite d’adapter la prochaine séance.</strong>
              <span>Réduisez la charge ou l’amplitude de l’exercice en cause, ou remplacez-le.</span>
              {declares.map((d) => (
                <a key={d.id} href={ancre.sante(d.id)}>
                  Relire la fiche santé « {d.id === 'senior' ? '65 ans et plus' : d.id} »
                </a>
              ))}
            </div>
          </div>
        )}
      </div>
      <div class="ui-field carte">
        <label class="ui-label" for="notes-seance">
          Notes de séance
        </label>
        <textarea id="notes-seance" class="ui-textarea" rows={3} value={notes} onInput={(e) => setNotes(e.currentTarget.value)} />
      </div>
      <div class="actions">
        <button
          type="button"
          class="ui-btn ui-btn--lg"
          onClick={async () => {
            const finie = await terminer({ ...(ressenti ? { ressenti } : {}), ...(douleur > 0 ? { douleur: { niveau: douleur, lieu } } : {}), notes });
            if (finie) {
              annoncer(travail.length ? `Séance enregistrée : ${pluriel(travail.length, 'série')}.` : 'Séance enregistrée.');
              aller(ancre.seanceFaite(finie.id));
            }
          }}
        >
          <Icone nom="coche" />
          Enregistrer la séance
        </button>
        {s.lignes.length > 0 && (
          <button type="button" class="ui-btn ui-btn--outline ui-btn--lg" onClick={() => void allerPhase('exercices')}>
            Revenir aux exercices
          </button>
        )}
      </div>
    </section>
  );
}

export function Seance() {
  const s = seanceEnCours.value;
  const [abandon, setAbandon] = useState(false);
  if (!s)
    return (
      <section class="vue vue--etroite">
        <h1 tabIndex={-1}>Aucune séance en cours</h1>
        <p class="ui-note">Démarrez la prochaine séance de votre programme, ou une séance libre, depuis Aujourd’hui.</p>
        <a class="ui-btn" href="#aujourdhui" style={{ alignSelf: 'flex-start' }}>
          Aujourd’hui
        </a>
      </section>
    );
  const ecoule = Math.max(0, maintenant.value - s.debut);
  return (
    <section class="vue vue--etroite">
      <header class="seance-entete">
        <div class="entete--ligne entete">
          <div class="entete">
            <p class="surtitre chiffres">
              Séance en cours · {dureeLongue(ecoule)}
            </p>
            <h1 tabIndex={-1}>{s.nom}</h1>
          </div>
          <div class="actions">
            <a class="ui-btn ui-btn--ghost ui-btn--sm" href="#aujourdhui">
              <Icone nom="bas" classe="petite" />
              Réduire
            </a>
            {s.phase !== 'bilan' && (
              <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => void majSeance({ phase: 'bilan', finRepos: undefined, dureeRepos: undefined })}>
                Terminer
              </button>
            )}
            <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setAbandon(true)}>
              Abandonner
            </button>
          </div>
        </div>
      </header>
      {s.phase === 'echauffement' && <Guide key="ech" s={s} elements={s.echauffement} phase="echauffement" />}
      {s.phase === 'exercices' && <PhaseExercices s={s} />}
      {s.phase === 'retour' && <Guide key="ret" s={s} elements={s.retour} phase="retour" />}
      {s.phase === 'bilan' && <Bilan s={s} />}
      <Repos s={s} />
      {abandon && (
        <Confirmation
          titre="Abandonner la séance ?"
          texte="La séance et ses séries validées seront effacées."
          action="Abandonner"
          onNon={() => setAbandon(false)}
          onOui={async () => {
            setAbandon(false);
            await abandonner();
            annoncer('Séance abandonnée.');
            aller('#aujourdhui');
          }}
        />
      )}
    </section>
  );
}
