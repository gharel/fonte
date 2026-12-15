import { useState } from 'preact/hooks';
import { annoncer } from '../app/annonces';
import { ChoixExercice, ChoixRemplacement } from '../app/ChoixExercice';
import { BarreDonnee, Compteur, Identifiant, Interrupteur, ListeSources, PastilleSante, PastilleTier, Retour } from '../app/composants';
import { Confirmation } from '../app/Dialogue';
import { contexte, enregistrerProgramme, EXERCICES, majProfil, PAR_ID, profil, programmes, seanceEnCours, supprimerProgramme } from '../app/etat';
import { Icone } from '../app/icones';
import { aller, ancre } from '../app/routage';
import { demarrerDuProgramme } from '../app/seance-etat';
import { LIBELLES_MUSCLE, LIBELLES_NIVEAU_EXERCICE } from '../domaine/libelles';
import { faisableOuVariante, varianteAFaire } from '../domaine/materiel';
import { notation, ORDRE_TIERS } from '../domaine/notation';
import type { Tier } from '../domaine/types';
import { photoExercice, vignetteExercice } from '../donnees/photos';
import { nouvelId, sansNum, type ExerciceModele, type Programme, type RegleProgression, type SeanceModele } from '../domaine/modele';
import { regleParDefaut } from '../domaine/progression';
import { adapterProgramme, pointsDuProgramme } from '../domaine/remplacements';
import { avisSante } from '../domaine/sante';
import { depassements, fourchetteFrequence, frequenceParMuscle } from '../domaine/frequence';
import { duree, fourchette, nombre, pluriel } from '../domaine/texte';
import { classer, lireVolume, REPERES_VOLUME, TEXTES_VOLUME, volumeHebdo } from '../domaine/volume';
import { SurMesure } from './SurMesure';

function Points({ p }: { p: Programme }) {
  const { manquants, sante } = pointsDuProgramme(p, PAR_ID, contexte.value);
  if (!manquants && !sante) return <p class="ui-note">Tout est faisable avec votre matériel.</p>;
  return (
    <p class="ui-note">
      {manquants > 0 && `${pluriel(manquants, 'exercice')} sans votre matériel`}
      {manquants > 0 && sante > 0 && ' · '}
      {sante > 0 && `${pluriel(sante, 'exercice')} à éviter pour votre santé`}
    </p>
  );
}

/** Exercices distincts d’un programme, dans l’ordre des séances. */
function exercicesDe(p: Programme): string[] {
  return [...new Set(p.seances.flatMap((s) => s.exercices.map((l) => l.exerciceId)))];
}

/** Tiers des exercices notés : « S ×5 · A ×3 », la lettre toujours écrite (spec 008). */
function TiersDuProgramme({ p }: { p: Programme }) {
  const compte = new Map<Tier, number>();
  for (const id of exercicesDe(p)) {
    const ex = PAR_ID.get(id);
    const n = ex ? notation(ex, contexte.value.notesPerso.get(id)) : null;
    if (n) compte.set(n.tier, (compte.get(n.tier) ?? 0) + 1);
  }
  if (compte.size === 0) return null;
  return (
    <p class="tiers-programme">
      {ORDRE_TIERS.filter((t) => compte.has(t)).map((t) => (
        <span key={t} class="tiers-programme__item">
          <PastilleTier tier={t} />
          <span class="chiffres">×{compte.get(t)}</span>
        </span>
      ))}
    </p>
  );
}

function CarteProgramme({ p }: { p: Programme }) {
  const actif = profil.value.programmeActif === p.id;
  const photos = exercicesDe(p)
    .map((id) => (photoExercice(id) ? id : null))
    .filter((id): id is string => id !== null)
    .slice(0, 3);
  return (
    <a class={`carte carte--programme${actif ? ' carte--accent' : ''}`} href={ancre.programme(p.id)}>
      {photos.length > 0 && (
        <div class={`photos-programme photos-programme--${photos.length}`} aria-hidden="true">
          {photos.map((id, k) => (
            <img key={id} src={(k === 0 ? photoExercice(id) : vignetteExercice(id)) ?? ''} alt="" width={k === 0 ? 960 : 240} height={k === 0 ? 720 : 180} loading="lazy" decoding="async" />
          ))}
        </div>
      )}
      <div class="carte--programme__corps">
        <div class="carte__entete">
          <h3 class="carte__titre">{p.nom}</h3>
          {actif && (
            <span class="sante sante--privilegier">
              <Icone nom="coche" classe="petite" />
              Actif
            </span>
          )}
        </div>
        <p class="pastilles-info">
          <span class="pastille-info chiffres">
            {`${p.parSemaine} × ${p.duree} min`}
          </span>
          <span class="pastille-info">{LIBELLES_NIVEAU_EXERCICE[p.niveau]}</span>
          <span class="pastille-info">{p.materielTexte}</span>
        </p>
        <TiersDuProgramme p={p} />
        <Points p={p} />
      </div>
    </a>
  );
}

function Liste() {
  const perso = programmes.value.filter((p) => p.origine === 'perso');
  const fournis = programmes.value.filter((p) => p.origine === 'fourni');
  const creer = async () => {
    const p: Programme = {
      id: nouvelId(),
      nom: 'Mon programme',
      description: '',
      origine: 'perso',
      parSemaine: 3,
      duree: 45,
      niveau: profil.value.niveau,
      materielTexte: 'Mon matériel',
      sources: [],
      creeLe: Date.now(),
      seances: [{ id: nouvelId(), nom: 'Séance A', exercices: [], echauffement: 'auto', etirements: 'auto' }],
    };
    await enregistrerProgramme(p);
    aller(ancre.modifierProgramme(p.id));
  };
  return (
    <section class="vue">
      <header class="entete entete--ligne">
        <div class="entete">
          <h1 tabIndex={-1}>Programmes</h1>
          <p class="ui-note">Chaque programme s’adapte à votre matériel et à votre santé.</p>
        </div>
        <button type="button" class="ui-btn ui-btn--outline" onClick={() => void creer()}>
          <Icone nom="plus" />
          Programme vide
        </button>
      </header>
      <section class="carte carte--accent" aria-labelledby="titre-sur-mesure">
        <h2 id="titre-sur-mesure">Programme sur mesure</h2>
        <p>Votre expérience, vos séances par semaine et votre temps : Fonte compose le programme.</p>
        <details class="en-savoir-plus">
          <summary>En savoir plus</summary>
          <p class="ui-note">Un programme court et équilibré : 3 séries par exercice, autour de 10 séries par muscle et par semaine, le type de séance (corps entier, haut et bas, push pull legs, split) choisi selon votre expérience.</p>
        </details>
        <a class="ui-btn" href={ancre.surMesure} style={{ alignSelf: 'flex-start' }}>
          <Icone nom="niveaux" />
          Composer mon programme
        </a>
      </section>
      {perso.length > 0 && (
        <section class="section" aria-labelledby="titre-perso">
          <h2 id="titre-perso">Mes programmes</h2>
          <div class="grille">
            {perso.map((p) => (
              <CarteProgramme key={p.id} p={p} />
            ))}
          </div>
        </section>
      )}
      <section class="section" aria-labelledby="titre-fournis">
        <h2 id="titre-fournis">Programmes de Fonte</h2>
        <div class="grille">
          {fournis.map((p) => (
            <CarteProgramme key={p.id} p={p} />
          ))}
        </div>
      </section>
    </section>
  );
}

function Volume({ p }: { p: Programme }) {
  const v = classer(volumeHebdo(p, PAR_ID));
  if (v.length === 0) return <p class="ui-note">Ajoutez des exercices pour voir le volume par muscle.</p>;
  const max = Math.max(REPERES_VOLUME.decroissant + 4, ...v.map(([, n]) => n));
  return (
    <div class="empile">
      <ul class="barres">
        {v.map(([m, n]) => (
          <BarreDonnee
            key={m}
            libelle={LIBELLES_MUSCLE[m]}
            valeur={n}
            max={max}
            texte={`${nombre(n)} série${n >= 2 ? 's' : ''}`}
            reperes={[REPERES_VOLUME.minimum, REPERES_VOLUME.croissance, REPERES_VOLUME.decroissant]}
          />
        ))}
      </ul>
      <p class="ui-note">
        Séries par semaine : directes comptées 1, indirectes 0,5. Repères tracés : 4 au minimum, 10 et plus pour la prise de muscle, rendements décroissants au-delà de 20 environ [15] [16].
        {v[0] && ` ${LIBELLES_MUSCLE[v[0][0]]} : ${TEXTES_VOLUME[lireVolume(v[0][1])].toLowerCase()}`}
      </p>
      <Frequence p={p} />
    </div>
  );
}

/** Fréquence des grands muscles et, pour un programme personnel, plus de deux exercices pour un muscle (spec 014). */
function Frequence({ p }: { p: Programme }) {
  const f = fourchetteFrequence(frequenceParMuscle(p, PAR_ID));
  const trop = p.origine === 'perso' ? depassements(p, PAR_ID) : [];
  const fois = (n: number) => nombre(n);
  return (
    <>
      {f && (
        <p class="ui-note" data-frequence>
          <strong>Chaque grand muscle : {f[0] === f[1] ? fois(f[0]) : `${fois(f[0])} à ${fois(f[1])}`} fois par semaine.</strong> Au moins deux fois est le
          repère ; à volume égal, la fréquence aide surtout la force et le geste, pas la prise de muscle [16] [17].
        </p>
      )}
      {trop.length > 0 && (
        <div class="encart encart--adapter" role="note">
          <Icone nom="alerte" />
          <div>
            <strong>
              Plus de deux exercices pour : {trop.map(([m, n]) => `${LIBELLES_MUSCLE[m].toLowerCase()} (${n})`).join(', ')}.
            </strong>
            <span>Deux exercices par muscle, repris d’une séance à l’autre, s’apprennent mieux et laissent voir les progrès. Ce n’est qu’un conseil.</span>
          </div>
        </div>
      )}
    </>
  );
}

export function LigneModele({ l }: { l: ExerciceModele }) {
  const ex = PAR_ID.get(l.exerciceId);
  if (!ex) return null;
  const absent = !faisableOuVariante(ex, contexte.value.materiel);
  const variante = varianteAFaire(ex, contexte.value.materiel);
  const sante = avisSante(ex, profil.value.sante).niveau;
  const unite = ex.mesure === 'duree' ? 's' : '';
  return (
    <li>
      <a class="ligne" href={ancre.exercice(ex.id)}>
        {l.superset && (
          <span class="superset" title={`Superset ${l.superset}`}>
            {l.superset}
          </span>
        )}
        <span class="ligne__texte">
          <span class="ligne__titre">{ex.nom}</span>
          <span class="ligne__sous chiffres">
            {l.series} × {fourchette(l.repetitions)}
            {unite && ` ${unite}`}
            {ex.unilateral ? ' par côté' : ''}
            {l.repos !== undefined && l.repos > 0 ? ` · repos ${duree(l.repos)}` : ''}
            {absent ? ' · matériel absent' : ''}
            {variante ? ` · en variante : ${variante.nom}` : ex.declinaisons?.length ? ` · ${pluriel(ex.declinaisons.length, 'variante')}` : ''}
          </span>
          {sante && sante !== 'privilegier' && <PastilleSante niveau={sante} />}
        </span>
        <Icone nom="droite" />
      </a>
    </li>
  );
}

function Detail({ p }: { p: Programme }) {
  const [confirmer, setConfirmer] = useState(false);
  const actif = profil.value.programmeActif === p.id;
  const { manquants, sante } = pointsDuProgramme(p, PAR_ID, contexte.value);
  const choisir = async () => {
    await majProfil({ programmeActif: p.id, prochaineSeance: 0 });
    annoncer(`« ${p.nom} » est votre programme.`);
  };
  const adapter = async () => {
    const { programme, remplacements } = adapterProgramme(p, PAR_ID, EXERCICES, contexte.value);
    const copie: Programme = { ...sansNum(programme), id: nouvelId(), origine: 'perso', nom: `${p.nom} (adapté)`, modele: p.modele ?? p.id, creeLe: Date.now() };
    await enregistrerProgramme(copie);
    if (actif || !profil.value.programmeActif) await majProfil({ programmeActif: copie.id, prochaineSeance: 0 });
    const faits = remplacements.filter((r) => r.apres).length;
    annoncer(`${pluriel(faits, 'exercice remplacé', 'exercices remplacés')} : relisez-les, chacun reste modifiable.`);
    aller(ancre.programme(copie.id));
  };
  const copier = async () => {
    const copie: Programme = { ...sansNum(structuredClone(p)), id: nouvelId(), origine: 'perso', nom: `${p.nom} (copie)`, modele: p.modele ?? p.id, creeLe: Date.now() };
    await enregistrerProgramme(copie);
    aller(ancre.modifierProgramme(copie.id));
  };
  return (
    <article class="vue">
      <Retour href="#programmes">Programmes</Retour>
      <header class="entete">
        <p class="surtitre">{p.origine === 'fourni' ? 'Programme de Fonte' : 'Mon programme'}</p>
        <h1 tabIndex={-1}>{p.nom}</h1>
        {p.description && <p>{p.description}</p>}
      </header>
      <dl class="definition carte">
        <dt>Rythme</dt>
        <dd>{p.parSemaine} séances par semaine</dd>
        <dt>Durée</dt>
        <dd>environ {p.duree} min</dd>
        <dt>Niveau</dt>
        <dd>{LIBELLES_NIVEAU_EXERCICE[p.niveau]}</dd>
        <dt>Matériel</dt>
        <dd>{p.materielTexte}</dd>
      </dl>
      {(manquants > 0 || sante > 0) && (
        <div class="encart encart--adapter">
          <Icone nom="alerte" />
          <div>
            <strong>
              {manquants > 0 && `${pluriel(manquants, 'exercice demande', 'exercices demandent')} un matériel que vous n’avez pas`}
              {manquants > 0 && sante > 0 && ' ; '}
              {sante > 0 && `${pluriel(sante, 'exercice')} à éviter pour votre santé`}.
            </strong>
            <span>« Adapter à mon matériel » les remplace par la meilleure alternative du même muscle ; vous gardez la main sur chaque choix.</span>
          </div>
        </div>
      )}
      <div class="actions">
        {actif ? (
          <span class="ui-btn ui-btn--secondary" aria-disabled="true">
            <Icone nom="coche" />
            Programme actif
          </span>
        ) : (
          <button type="button" class="ui-btn" onClick={() => void choisir()}>
            <Icone nom="coche" />
            Choisir ce programme
          </button>
        )}
        {(manquants > 0 || sante > 0) && (
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => void adapter()}>
            <Icone nom="echanger" />
            Adapter à mon matériel
          </button>
        )}
        {p.origine === 'fourni' ? (
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => void copier()}>
            <Icone nom="copier" />
            Copier et modifier
          </button>
        ) : (
          <>
            <a class="ui-btn ui-btn--outline" href={ancre.modifierProgramme(p.id)}>
              <Icone nom="crayon" />
              Modifier
            </a>
            <button type="button" class="ui-btn ui-btn--ghost" onClick={() => setConfirmer(true)}>
              <Icone nom="poubelle" />
              Supprimer
            </button>
          </>
        )}
      </div>
      <div class="deux-colonnes">
        <div class="empile" style={{ gap: '16px' }}>
          {p.seances.map((s) => (
            <section key={s.id} class="carte" aria-labelledby={`titre-${s.id}`}>
              <div class="carte__entete">
                <h2 id={`titre-${s.id}`}>{s.nom}</h2>
                <button
                  type="button"
                  class="ui-btn ui-btn--sm"
                  disabled={s.exercices.length === 0}
                  onClick={async () => {
                    if (seanceEnCours.value) {
                      annoncer('Une séance est déjà en cours.');
                      aller('#seance');
                      return;
                    }
                    await demarrerDuProgramme(p, s);
                    aller('#seance');
                  }}
                >
                  <Icone nom="lecture" classe="petite" />
                  Démarrer
                </button>
              </div>
              {s.exercices.length ? (
                <ul class="liste">
                  {s.exercices.map((l) => (
                    <LigneModele key={l.cle} l={l} />
                  ))}
                </ul>
              ) : (
                <p class="ui-note">Séance vide.</p>
              )}
            </section>
          ))}
        </div>
        <div class="empile" style={{ gap: '16px' }}>
          <section class="carte" aria-labelledby="titre-volume">
            <h2 id="titre-volume">Volume par semaine</h2>
            <Volume p={p} />
          </section>
          {p.sources.length > 0 && (
            <section class="carte" aria-labelledby="titre-sources-prog">
              <h2 id="titre-sources-prog">Sources</h2>
              <ListeSources cles={p.sources} />
            </section>
          )}
        </div>
      </div>
      {confirmer && (
        <Confirmation
          titre="Supprimer ce programme ?"
          texte="Les séances déjà faites restent dans votre historique."
          action="Supprimer"
          onNon={() => setConfirmer(false)}
          onOui={async () => {
            setConfirmer(false);
            await supprimerProgramme(p.id);
            annoncer('Programme supprimé.', {
              libelle: 'Annuler',
              faire: () => enregistrerProgramme(p),
            });
            aller('#programmes');
          }}
        />
      )}
      <Identifiant libelle="Programme" id={p.id} num={p.num} />
    </article>
  );
}

const REGLES: Record<RegleProgression, string> = {
  double: 'Double progression (charge)',
  variante: 'Variante plus difficile',
  elastique: 'Élastique suivant',
  duree: 'Durée (+5 s)',
  aucune: 'Aucune',
};

function EditeurLigne({
  l,
  index,
  total,
  onMaj,
  onDeplacer,
  onRetirer,
  onRemplacer,
}: {
  l: ExerciceModele;
  index: number;
  total: number;
  onMaj: (m: Partial<ExerciceModele>) => void;
  onDeplacer: (sens: -1 | 1) => void;
  onRetirer: () => void;
  onRemplacer: () => void;
}) {
  const ex = PAR_ID.get(l.exerciceId);
  if (!ex) return null;
  const id = `l-${l.cle}`;
  const unite = ex.mesure === 'duree' ? 'secondes' : 'répétitions';
  return (
    <li class="carte" style={{ gap: '10px' }}>
      <div class="carte__entete">
        <div class="ligne__texte">
          <a class="ligne__titre" href={ancre.exercice(ex.id)}>
            {ex.nom}
          </a>
          <span class="ligne__sous">{ex.unilateral ? 'Par côté' : ' '}</span>
        </div>
        <div class="ligne-flex" style={{ gap: '2px' }}>
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Monter « ${ex.nom} »`} disabled={index === 0} onClick={() => onDeplacer(-1)}>
            <Icone nom="haut" />
          </button>
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Descendre « ${ex.nom} »`} disabled={index === total - 1} onClick={() => onDeplacer(1)}>
            <Icone nom="bas" />
          </button>
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Remplacer « ${ex.nom} »`} onClick={onRemplacer}>
            <Icone nom="echanger" />
          </button>
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Retirer « ${ex.nom} »`} onClick={onRetirer}>
            <Icone nom="poubelle" />
          </button>
        </div>
      </div>
      <div class="grille-2 large">
        <div class="ui-field">
          <span class="ui-label">Séries</span>
          <Compteur libelle="Séries" valeur={l.series} min={1} max={10} onChange={(v) => onMaj({ series: v })} />
        </div>
        <div class="ui-field">
          <span class="ui-label" id={`${id}-reps`}>
            {unite.charAt(0).toUpperCase() + unite.slice(1)}
          </span>
          <div class="ligne-flex" role="group" aria-labelledby={`${id}-reps`}>
            <input
              class="ui-input"
              style={{ width: '64px' }}
              inputMode="numeric"
              aria-label="Minimum"
              value={l.repetitions[0]}
              onChange={(e) => {
                const v = Math.max(1, Math.round(Number(e.currentTarget.value) || 1));
                onMaj({ repetitions: [v, Math.max(v, l.repetitions[1])] });
              }}
            />
            <span class="attenue">à</span>
            <input
              class="ui-input"
              style={{ width: '64px' }}
              inputMode="numeric"
              aria-label="Maximum"
              value={l.repetitions[1]}
              onChange={(e) => {
                const v = Math.max(1, Math.round(Number(e.currentTarget.value) || 1));
                onMaj({ repetitions: [Math.min(v, l.repetitions[0]), v] });
              }}
            />
          </div>
        </div>
        <div class="ui-field">
          <label class="ui-label" for={`${id}-repos`}>
            Repos
          </label>
          <select
            id={`${id}-repos`}
            class="ui-select"
            value={l.repos === undefined ? '' : String(l.repos)}
            onChange={(e) => {
              const v = e.currentTarget.value;
              onMaj(v === '' ? { repos: undefined as unknown as number } : { repos: Number(v) });
            }}
          >
            <option value="">Par défaut</option>
            {[0, 30, 45, 60, 90, 120, 150, 180, 240].map((s) => (
              <option key={s} value={s}>
                {s === 0 ? 'Aucun' : duree(s)}
              </option>
            ))}
          </select>
        </div>
        <div class="ui-field">
          <label class="ui-label" for={`${id}-superset`}>
            Superset
          </label>
          <select
            id={`${id}-superset`}
            class="ui-select"
            value={l.superset ?? ''}
            onChange={(e) => {
              const v = e.currentTarget.value;
              onMaj({ superset: (v || undefined) as unknown as string });
            }}
          >
            <option value="">Aucun</option>
            {['A', 'B', 'C', 'D'].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <div class="ui-field">
          <label class="ui-label" for={`${id}-rir`}>
            Effort visé (RIR)
          </label>
          <select id={`${id}-rir`} class="ui-select" value={String(l.rir)} onChange={(e) => onMaj({ rir: Number(e.currentTarget.value) })}>
            {[0, 1, 2, 3, 4].map((r) => (
              <option key={r} value={r}>
                {r} en réserve
              </option>
            ))}
          </select>
        </div>
        <div class="ui-field">
          <label class="ui-label" for={`${id}-prog`}>
            Progression
          </label>
          <select id={`${id}-prog`} class="ui-select" value={l.progression} onChange={(e) => onMaj({ progression: e.currentTarget.value as RegleProgression })}>
            {Object.entries(REGLES).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
    </li>
  );
}

function Editeur({ p }: { p: Programme }) {
  const [ajout, setAjout] = useState<string | null>(null);
  const [remplacement, setRemplacement] = useState<{ seance: string; cle: string } | null>(null);
  const sauver = (suivant: Programme) => void enregistrerProgramme(suivant);
  const majSeance = (id: string, f: (s: SeanceModele) => SeanceModele) => sauver({ ...p, seances: p.seances.map((s) => (s.id === id ? f(s) : s)) });
  const majLigne = (sid: string, cle: string, m: Partial<ExerciceModele>) =>
    majSeance(sid, (s) => ({
      ...s,
      exercices: s.exercices.map((l) => {
        if (l.cle !== cle) return l;
        const suivant = Object.fromEntries(Object.entries({ ...l, ...m }).filter(([, v]) => v !== undefined));
        return suivant as unknown as ExerciceModele;
      }),
    }));
  const remplacant = remplacement ? p.seances.find((s) => s.id === remplacement.seance)?.exercices.find((l) => l.cle === remplacement.cle) : undefined;
  const exRemplace = remplacant ? PAR_ID.get(remplacant.exerciceId) : undefined;
  return (
    <article class="vue vue--etroite">
      <Retour href={ancre.programme(p.id)}>Voir le programme</Retour>
      <header class="entete">
        <p class="surtitre">Modifier · enregistré à chaque changement</p>
        <h1 tabIndex={-1}>{p.nom}</h1>
      </header>
      <section class="carte" aria-labelledby="titre-general">
        <h2 id="titre-general">Général</h2>
        <div class="ui-field">
          <label class="ui-label" for="prog-nom">
            Nom
          </label>
          <input id="prog-nom" class="ui-input" value={p.nom} onChange={(e) => sauver({ ...p, nom: e.currentTarget.value.trim() || 'Mon programme' })} />
        </div>
        <div class="ui-field">
          <label class="ui-label" for="prog-description">
            Description
          </label>
          <textarea id="prog-description" class="ui-textarea" rows={2} value={p.description} onChange={(e) => sauver({ ...p, description: e.currentTarget.value })} />
        </div>
        <div class="grille-2">
          <div class="ui-field">
            <span class="ui-label">Séances par semaine</span>
            <Compteur libelle="Séances par semaine" valeur={p.parSemaine} min={1} max={7} onChange={(v) => sauver({ ...p, parSemaine: v })} />
          </div>
          <div class="ui-field">
            <span class="ui-label">Durée (min)</span>
            <Compteur libelle="Durée" valeur={p.duree} min={10} max={120} pas={5} onChange={(v) => sauver({ ...p, duree: v })} />
          </div>
        </div>
      </section>
      {p.seances.map((s, si) => (
        <section key={s.id} class="section" aria-labelledby={`titre-ed-${s.id}`}>
          <div class="section__titre">
            <h2 id={`titre-ed-${s.id}`}>{s.nom}</h2>
            {p.seances.length > 1 && (
              <button
                type="button"
                class="ui-btn ui-btn--ghost ui-btn--sm"
                onClick={() => {
                  sauver({ ...p, seances: p.seances.filter((x) => x.id !== s.id) });
                  annoncer(`« ${s.nom} » retirée.`, { libelle: 'Annuler', faire: () => enregistrerProgramme(p) });
                }}
              >
                <Icone nom="poubelle" classe="petite" />
                Retirer la séance
              </button>
            )}
          </div>
          <div class="carte" style={{ gap: '4px', padding: '4px 0' }}>
            <div class="reglage">
              <label for={`nom-${s.id}`}>Nom de la séance</label>
              <input id={`nom-${s.id}`} class="ui-input" value={s.nom} onChange={(e) => majSeance(s.id, (x) => ({ ...x, nom: e.currentTarget.value.trim() || `Séance ${si + 1}` }))} />
            </div>
            <Interrupteur
              id={`ech-${s.id}`}
              libelle="Échauffement automatique"
              coche={s.echauffement === 'auto'}
              onChange={(v) => majSeance(s.id, (x) => ({ ...x, echauffement: v ? 'auto' : 'aucun' }))}
            />
            <Interrupteur
              id={`eti-${s.id}`}
              libelle="Étirements en fin de séance"
              coche={s.etirements === 'auto'}
              onChange={(v) => majSeance(s.id, (x) => ({ ...x, etirements: v ? 'auto' : 'aucun' }))}
            />
          </div>
          <ul class="empile" style={{ listStyle: 'none' }}>
            {s.exercices.map((l, i) => (
              <EditeurLigne
                key={l.cle}
                l={l}
                index={i}
                total={s.exercices.length}
                onMaj={(m) => majLigne(s.id, l.cle, m)}
                onRemplacer={() => setRemplacement({ seance: s.id, cle: l.cle })}
                onDeplacer={(sens) =>
                  majSeance(s.id, (x) => {
                    const ex = [...x.exercices];
                    const [m] = ex.splice(i, 1);
                    if (m) ex.splice(i + sens, 0, m);
                    return { ...x, exercices: ex };
                  })
                }
                onRetirer={() => {
                  majSeance(s.id, (x) => ({ ...x, exercices: x.exercices.filter((y) => y.cle !== l.cle) }));
                  annoncer('Exercice retiré.', { libelle: 'Annuler', faire: () => enregistrerProgramme(p) });
                }}
              />
            ))}
          </ul>
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => setAjout(s.id)}>
            <Icone nom="plus" />
            Ajouter un exercice
          </button>
        </section>
      ))}
      <button
        type="button"
        class="ui-btn ui-btn--secondary"
        onClick={() =>
          sauver({
            ...p,
            seances: [...p.seances, { id: nouvelId(), nom: `Séance ${String.fromCharCode(65 + p.seances.length)}`, exercices: [], echauffement: 'auto', etirements: 'auto' }],
          })
        }
      >
        <Icone nom="plus" />
        Ajouter une séance
      </button>
      <section class="carte" aria-labelledby="titre-volume-ed">
        <h2 id="titre-volume-ed">Volume par semaine</h2>
        <Volume p={p} />
      </section>
      {ajout && (
        <ChoixExercice
          titre="Ajouter un exercice"
          onFermer={() => setAjout(null)}
          onChoisir={(id) => {
            const ex = PAR_ID.get(id);
            if (ex)
              majSeance(ajout, (x) => ({
                ...x,
                exercices: [
                  ...x.exercices,
                  {
                    cle: nouvelId(),
                    exerciceId: id,
                    series: ex.type === 'force' || ex.type === 'gainage' ? 3 : 1,
                    repetitions: ex.repetitions,
                    rir: 2,
                    progression: regleParDefaut(ex),
                  },
                ],
              }));
            setAjout(null);
            annoncer(`« ${ex?.nom ?? id} » ajouté.`);
          }}
        />
      )}
      {remplacement && exRemplace && (
        <ChoixRemplacement
          ex={exRemplace}
          onFermer={() => setRemplacement(null)}
          onChoisir={(id) => {
            const ex = PAR_ID.get(id);
            if (ex) majLigne(remplacement.seance, remplacement.cle, { exerciceId: id, repetitions: ex.repetitions, progression: regleParDefaut(ex) });
            setRemplacement(null);
          }}
        />
      )}
    </article>
  );
}

export function Programmes({ id, modifier }: { id: string | undefined; modifier: boolean }) {
  if (id === 'sur-mesure') return <SurMesure />;
  const p = id ? programmes.value.find((x) => x.id === id) : undefined;
  if (id && !p)
    return (
      <section class="vue">
        <Retour href="#programmes">Programmes</Retour>
        <h1 tabIndex={-1}>Programme introuvable</h1>
      </section>
    );
  if (p && modifier && p.origine === 'perso') return <Editeur p={p} />;
  if (p) return <Detail p={p} />;
  return <Liste />;
}
