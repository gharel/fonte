import { useRef, useState } from 'preact/hooks';
import { RechercheMaj } from '../app/MiseAJour';
import { bip, demanderNotifications, preparerSon } from '../app/alarme';
import { annoncer } from '../app/annonces';
import { Compteur, Interrupteur, ListeSources, MentionSante, Retour } from '../app/composants';
import { Confirmation } from '../app/Dialogue';
import { effacerMannequins, importerMannequins, majProfil, mannequins, notesPerso, PAR_ID, profil, programmesPerso, recharger, seanceEnCours, seances, series } from '../app/etat';
import { Icone, type NomIcone } from '../app/icones';
import { aller, ancre, type PageProfil } from '../app/routage';
import { dateLongue } from '../domaine/calendrier';
import { GROUPES_MATERIEL, LIBELLES_MATERIEL } from '../domaine/materiel';
import type { Objectif, ProblemeDeclare, Reglages } from '../domaine/modele';
import { CRITERES, LIBELLES_CRITERES, POIDS, SEUILS } from '../domaine/notation';
import { fichierMannequins, lireFichierMannequins } from '../domaine/mannequins-fichier';
import { creerSauvegarde, lireSauvegarde, seriesEnCsv, type Sauvegarde } from '../domaine/sauvegarde';
import { duree, nombre, pluriel } from '../domaine/texte';
import type { Materiel } from '../domaine/types';
import { base } from '../donnees/base';
import { PROBLEMES, type ProblemeSante } from '../donnees/sante';
import { SOURCES } from '../donnees/sources';

export const LIBELLES_OBJECTIF: Record<Objectif, string> = {
  muscle: 'Prendre du muscle',
  force: 'Gagner en force',
  forme: 'Forme et santé',
  mobilite: 'Mobilité',
};

export const FAMILLES: { id: ProblemeSante['famille']; titre: string }[] = [
  { id: 'dos', titre: 'Dos et nuque' },
  { id: 'articulations', titre: 'Articulations' },
  { id: 'tendons', titre: 'Tendons' },
  { id: 'general', titre: 'Santé générale' },
  { id: 'femmes', titre: 'Grossesse et après' },
];

/* ---------- Objectif, niveau, rythme (aussi utilisé par l’accueil) ---------- */
export function ChampsObjectif() {
  const p = profil.value;
  return (
    <div class="empile">
      <div class="ui-field">
        <label class="ui-label" for="objectif">
          Objectif
        </label>
        <select id="objectif" class="ui-select" value={p.objectif} onChange={(e) => void majProfil({ objectif: e.currentTarget.value as Objectif })}>
          {(Object.keys(LIBELLES_OBJECTIF) as Objectif[]).map((o) => (
            <option key={o} value={o}>
              {LIBELLES_OBJECTIF[o]}
            </option>
          ))}
        </select>
      </div>
      <div class="ui-field">
        <label class="ui-label" for="niveau">
          Niveau
        </label>
        <select id="niveau" class="ui-select" value={String(p.niveau)} onChange={(e) => void majProfil({ niveau: Number(e.currentTarget.value) as 1 | 2 | 3 })}>
          <option value="1">Débutant : moins de 6 mois de pratique régulière</option>
          <option value="2">Intermédiaire : 6 mois à 2 ans</option>
          <option value="3">Avancé : plus de 2 ans</option>
        </select>
      </div>
      <div class="reglage" style={{ padding: 0 }}>
        <span>
          Séances par semaine
          <small>L’OMS recommande le renforcement au moins 2 jours par semaine [26a].</small>
        </span>
        <Compteur libelle="Séances par semaine" valeur={p.seancesParSemaine} min={1} max={7} onChange={(v) => void majProfil({ seancesParSemaine: v })} />
      </div>
      <ChampPoids />
    </div>
  );
}

/** Poids du corps, facultatif : il ne sert qu’au tonnage des exercices au poids du corps (Progrès, Statistiques) [48a]. */
export function ChampPoids() {
  const p = profil.value;
  return (
    <div class="ui-field">
      <label class="ui-label" for="poids-corps">
        Poids du corps (kg), facultatif
      </label>
      <input
        id="poids-corps"
        class="ui-input"
        type="number"
        inputMode="decimal"
        min={30}
        max={250}
        step={0.1}
        autoComplete="off"
        aria-describedby="aide-poids"
        value={p.poidsCorps ?? ''}
        onChange={(e) => {
          const v = Number(e.currentTarget.value.replace(',', '.'));
          void majProfil({ poidsCorps: e.currentTarget.value.trim() && v >= 30 && v <= 250 ? Math.round(v * 10) / 10 : undefined });
        }}
      />
      <small id="aide-poids" class="ui-note">
        Seulement pour les statistiques : une pompe soulève environ 64 % du poids du corps. Il reste sur cet appareil.
      </small>
    </div>
  );
}

/* ---------- Matériel ---------- */
export function ChampsMateriel() {
  const p = profil.value;
  const basculer = (m: Materiel, oui: boolean) => {
    const suivant = oui ? [...new Set([...p.materiel, m])] : p.materiel.filter((x) => x !== m);
    void majProfil({ materiel: suivant });
  };
  return (
    <div class="empile" style={{ gap: '16px' }}>
      {GROUPES_MATERIEL.map((g) => (
        <fieldset key={g.titre} class="carte" style={{ margin: 0 }}>
          <legend class="ui-label" style={{ float: 'left', marginBottom: '4px' }}>
            {g.titre}
          </legend>
          <div style={{ clear: 'both' }}>
            {g.materiel.map((m) => (
              <label key={m} class="case">
                <input type="checkbox" checked={p.materiel.includes(m)} onChange={(e) => basculer(m, e.currentTarget.checked)} />
                {LIBELLES_MATERIEL[m]}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      <p class="ui-note">Un tapis, une chaise solide et un mur sont toujours comptés.</p>
    </div>
  );
}

function Elastiques() {
  const liste = profil.value.elastiques;
  const maj = (l: string[]) => void majProfil({ elastiques: l });
  return (
    <section class="carte" aria-labelledby="titre-elastiques">
      <h2 id="titre-elastiques">Résistances d’élastiques</h2>
      <p class="ui-note">De la plus légère à la plus lourde : la progression « élastique » propose la suivante.</p>
      <ol class="empile" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
        {liste.map((nom, i) => (
          <li key={i} class="ligne-flex" style={{ flexWrap: 'nowrap' }}>
            <label class="visuellement-cache" for={`elastique-${i}`}>
              Résistance {i + 1}
            </label>
            <input
              id={`elastique-${i}`}
              class="ui-input"
              value={nom}
              onChange={(e) => maj(liste.map((x, k) => (k === i ? e.currentTarget.value.trim() || x : x)))}
            />
            <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Retirer la résistance ${nom}`} disabled={liste.length <= 1} onClick={() => maj(liste.filter((_, k) => k !== i))}>
              <Icone nom="croix" />
            </button>
          </li>
        ))}
      </ol>
      <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" style={{ alignSelf: 'flex-start' }} onClick={() => maj([...liste, `Résistance ${liste.length + 1}`])}>
        <Icone nom="plus" classe="petite" />
        Ajouter une résistance
      </button>
    </section>
  );
}

function PageMateriel() {
  const p = profil.value;
  return (
    <section class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Matériel</h1>
        <p class="ui-note">La bibliothèque et les programmes s’adaptent à ce que vous avez.</p>
      </header>
      <ChampsMateriel />
      {(p.materiel.includes('halteres') || p.materiel.includes('kettlebell') || p.materiel.includes('barre')) && (
        <div class="carte reglage">
          <span>
            Plus petit palier de charge
            <small>Haltères réglables : souvent 2 kg (1 kg par haltère).</small>
          </span>
          <Compteur libelle="Palier de charge" valeur={p.pasCharge} min={0.5} max={10} pas={0.5} format={(v) => `${nombre(v)} kg`} onChange={(v) => void majProfil({ pasCharge: v })} />
        </div>
      )}
      {(p.materiel.includes('elastique') || p.materiel.includes('mini-bande')) && <Elastiques />}
    </section>
  );
}

/* ---------- Santé ---------- */
export function ChampsSante() {
  const declares = profil.value.sante;
  const maj = (l: ProblemeDeclare[]) => void majProfil({ sante: l });
  return (
    <div class="empile" style={{ gap: '16px' }}>
      {FAMILLES.map((f) => (
        <fieldset key={f.id} class="carte" style={{ margin: 0 }}>
          <legend class="ui-label" style={{ float: 'left', marginBottom: '4px' }}>
            {f.titre}
          </legend>
          <div class="empile" style={{ clear: 'both', gap: '4px' }}>
            {PROBLEMES.filter((p) => p.famille === f.id).map((p) => {
              const d = declares.find((x) => x.id === p.id);
              return (
                <div key={p.id} class="empile" style={{ gap: '6px' }}>
                  <div class="ligne-flex" style={{ flexWrap: 'nowrap', justifyContent: 'space-between' }}>
                    <label class="case" style={{ flex: 1 }}>
                      <input
                        type="checkbox"
                        checked={!!d}
                        onChange={(e) =>
                          maj(e.currentTarget.checked ? [...declares, { id: p.id, etat: 'en-cours', comportement: 'avertir' }] : declares.filter((x) => x.id !== p.id))
                        }
                      />
                      {p.nom}
                    </label>
                    <a class="ui-btn ui-btn--ghost ui-btn--sm" href={ancre.sante(p.id)} aria-label={`Fiche santé : ${p.nom}`}>
                      Fiche
                    </a>
                  </div>
                  {d && (
                    <div class="grille-2" style={{ paddingLeft: '28px', paddingBottom: '8px' }}>
                      {!p.durable && (
                        <div class="ui-field">
                          <label class="ui-label" for={`etat-${p.id}`}>
                            État
                          </label>
                          <select
                            id={`etat-${p.id}`}
                            class="ui-select"
                            value={d.etat}
                            onChange={(e) => maj(declares.map((x) => (x.id === p.id ? { ...x, etat: e.currentTarget.value as ProblemeDeclare['etat'] } : x)))}
                          >
                            <option value="en-cours">En cours</option>
                            <option value="ancien">Ancien</option>
                          </select>
                        </div>
                      )}
                      <div class="ui-field">
                        <label class="ui-label" for={`comportement-${p.id}`}>
                          Exercices à éviter
                        </label>
                        <select
                          id={`comportement-${p.id}`}
                          class="ui-select"
                          value={d.comportement}
                          onChange={(e) => maj(declares.map((x) => (x.id === p.id ? { ...x, comportement: e.currentTarget.value as ProblemeDeclare['comportement'] } : x)))}
                        >
                          <option value="avertir">M’avertir</option>
                          <option value="remplacer">Les remplacer</option>
                        </select>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </fieldset>
      ))}
    </div>
  );
}

function PageSante() {
  return (
    <section class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Santé</h1>
        <p class="ui-note">
          Fonte signale les exercices à privilégier, à adapter ou à éviter. « Les remplacer » propose une alternative compatible quand une séance démarre. Rien n’est envoyé : tout reste sur cet appareil.
        </p>
      </header>
      <MentionSante />
      <ChampsSante />
    </section>
  );
}

/* ---------- Réglages ---------- */
function PageReglages() {
  const r = profil.value.reglages;
  const maj = (m: Partial<Reglages>) => void majProfil({ reglages: { ...r, ...m } });
  const repos = (cle: 'reposPoly' | 'reposIsolation' | 'reposGainage' | 'reposSuperset', libelle: string, aide: string) => (
    <div class="reglage">
      <span>
        {libelle}
        <small>{aide}</small>
      </span>
      <Compteur libelle={libelle} valeur={r[cle]} min={15} max={420} pas={15} format={duree} onChange={(v) => maj({ [cle]: v })} />
    </div>
  );
  return (
    <section class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Réglages</h1>
      </header>
      <section class="carte" style={{ padding: '6px 0' }} aria-labelledby="titre-repos">
        <h2 id="titre-repos" style={{ padding: '8px 14px 0' }}>
          Repos par défaut
        </h2>
        {repos('reposPoly', 'Poly-articulaires', 'Squat, tirages, développés : 2 min 30 conseillées [19a] [19b].')}
        {repos('reposIsolation', 'Isolation', 'Curl, extensions, élévations : 1 min 30.')}
        {repos('reposGainage', 'Gainage et tenues', '1 min.')}
        {repos('reposSuperset', 'Après un superset', '1 min 30.')}
        <Interrupteur id="minuteur-auto" libelle="Lancer le repos à chaque série validée" coche={r.minuteurAuto} onChange={(v) => maj({ minuteurAuto: v })} />
      </section>
      <section class="carte" style={{ padding: '6px 0' }} aria-labelledby="titre-signal">
        <h2 id="titre-signal" style={{ padding: '8px 14px 0' }}>
          Fin du repos
        </h2>
        <Interrupteur id="son" libelle="Son" coche={r.son} onChange={(v) => maj({ son: v })} />
        {r.son && (
          <div class="reglage">
            <label for="volume">Volume</label>
            <input
              id="volume"
              type="range"
              min={0.1}
              max={1}
              step={0.1}
              value={r.volume}
              style={{ accentColor: 'var(--primary)', flex: 1 }}
              onChange={(e) => maj({ volume: Number(e.currentTarget.value) })}
            />
            <button
              type="button"
              class="ui-btn ui-btn--outline ui-btn--sm"
              onClick={() => {
                preparerSon();
                bip(r.volume, 2);
              }}
            >
              <Icone nom="son" classe="petite" />
              Tester
            </button>
          </div>
        )}
        <Interrupteur id="vibration" libelle="Vibration" aide="Là où le navigateur la permet (pas sur iPhone)." coche={r.vibration} onChange={(v) => maj({ vibration: v })} />
        <Interrupteur
          id="notification"
          libelle="Notification"
          aide="Utile écran éteint, surtout si Fonte est installée."
          coche={r.notification}
          onChange={async (v) => {
            if (v && !(await demanderNotifications())) {
              annoncer('Les notifications sont refusées par le navigateur.');
              return;
            }
            maj({ notification: v });
          }}
        />
        <Interrupteur id="ecran" libelle="Garder l’écran allumé pendant la séance" coche={r.ecranAllume} onChange={(v) => maj({ ecranAllume: v })} />
      </section>
      <section class="carte" style={{ padding: '6px 0' }} aria-labelledby="titre-seance-reglages">
        <h2 id="titre-seance-reglages" style={{ padding: '8px 14px 0' }}>
          Séance
        </h2>
        <Interrupteur id="echauffement-auto" libelle="Échauffement au début" aide="Cardio léger puis mobilité des zones travaillées [27]." coche={r.echauffementAuto} onChange={(v) => maj({ echauffementAuto: v })} />
        <Interrupteur id="etirements-auto" libelle="Étirements à la fin" aide="Pour la souplesse et le confort, pas contre les courbatures [30]." coche={r.etirementsAuto} onChange={(v) => maj({ etirementsAuto: v })} />
        <div class="reglage">
          <label for="effort">
            Mesure de l’effort
            <small>RIR : répétitions en réserve. RPE : effort sur 10 (10 = échec) [21].</small>
          </label>
          <select id="effort" class="ui-select" value={r.effort} onChange={(e) => maj({ effort: e.currentTarget.value as Reglages['effort'] })}>
            <option value="rir">RIR</option>
            <option value="rpe">RPE</option>
          </select>
        </div>
        <div class="reglage">
          <label for="silhouette">Silhouette de la carte des muscles</label>
          <select id="silhouette" class="ui-select" value={r.silhouette} onChange={(e) => maj({ silhouette: e.currentTarget.value as Reglages['silhouette'] })}>
            <option value="homme">Homme</option>
            <option value="femme">Femme</option>
          </select>
        </div>
      </section>
      <section class="carte" aria-labelledby="titre-version">
        <h2 id="titre-version">Version</h2>
        <RechercheMaj />
      </section>
    </section>
  );
}

/* ---------- Sauvegarde ---------- */
function telecharger(nom: string, contenu: string, type: string) {
  const url = URL.createObjectURL(new Blob([contenu], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = nom;
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const jourIso = () => new Date().toISOString().slice(0, 10);

function PageSauvegarde() {
  const fichier = useRef<HTMLInputElement>(null);
  const [erreur, setErreur] = useState('');
  const [aImporter, setAImporter] = useState<Sauvegarde | null>(null);
  const [effacer, setEffacer] = useState(false);
  const derniere = profil.value.derniereSauvegarde;
  const exporter = async () => {
    const d = creerSauvegarde(
      {
        profil: profil.value,
        programmes: programmesPerso.value,
        seances: seances.value,
        series: series.value,
        notesPerso: [...notesPerso.value].map(([exerciceId, note]) => ({ exerciceId, note })),
        mannequins: [...mannequins.value.values()],
      },
      Date.now(),
    );
    telecharger(`fonte-sauvegarde-${jourIso()}.json`, JSON.stringify(d, null, 1), 'application/json');
    await majProfil({ derniereSauvegarde: Date.now() });
    annoncer('Sauvegarde téléchargée.');
  };
  const lire = async (f: File) => {
    setErreur('');
    let brut: unknown;
    try {
      brut = JSON.parse(await f.text());
    } catch {
      setErreur('Ce fichier n’est pas un JSON lisible : rien n’a été modifié.');
      return;
    }
    const r = lireSauvegarde(brut);
    if (!r.ok) setErreur(`${r.erreur} Rien n’a été modifié.`);
    else setAImporter(r.donnees);
  };
  return (
    <section class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Sauvegarde</h1>
        <p class="ui-note">Vos données restent sur cet appareil. Exportez-les de temps en temps pour les garder ou les passer sur un autre appareil.</p>
      </header>
      <section class="carte" aria-labelledby="titre-exporter">
        <h2 id="titre-exporter">Exporter</h2>
        <p class="ui-note">{derniere ? `Dernière sauvegarde : ${dateLongue(derniere)}.` : 'Aucune sauvegarde pour l’instant.'}</p>
        <div class="actions">
          <button type="button" class="ui-btn" onClick={() => void exporter()}>
            <Icone nom="telecharger" />
            Tout sauvegarder (JSON)
          </button>
          <button
            type="button"
            class="ui-btn ui-btn--outline"
            disabled={series.value.length === 0}
            onClick={() => {
              telecharger(`fonte-series-${jourIso()}.csv`, seriesEnCsv(series.value, seances.value, PAR_ID), 'text/csv;charset=utf-8');
              annoncer('Séries exportées.');
            }}
          >
            <Icone nom="telecharger" />
            Séries pour tableur (CSV)
          </button>
        </div>
      </section>
      <section class="carte" aria-labelledby="titre-importer">
        <h2 id="titre-importer">Importer</h2>
        <p class="ui-note">Remplace toutes les données de cet appareil par celles d’une sauvegarde de Fonte. Un fichier invalide est refusé sans rien modifier.</p>
        <input
          ref={fichier}
          type="file"
          accept="application/json,.json"
          class="visuellement-cache"
          id="fichier-import"
          tabIndex={-1}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void lire(f);
          }}
        />
        <button type="button" class="ui-btn ui-btn--outline" style={{ alignSelf: 'flex-start' }} disabled={!!seanceEnCours.value} onClick={() => fichier.current?.click()}>
          <Icone nom="televerser" />
          Choisir un fichier
        </button>
        {seanceEnCours.value && <p class="ui-note">Terminez ou abandonnez la séance en cours avant d’importer.</p>}
        {erreur && (
          <p class="encart encart--eviter" role="alert">
            <Icone nom="alerte" />
            <span>{erreur}</span>
          </p>
        )}
      </section>
      <section class="carte" aria-labelledby="titre-effacer">
        <h2 id="titre-effacer">Tout effacer</h2>
        <p class="ui-note">Profil, programmes personnels, séances, séries et notes. Pensez à exporter avant.</p>
        <button type="button" class="ui-btn ui-btn--destructive" style={{ alignSelf: 'flex-start' }} onClick={() => setEffacer(true)}>
          <Icone nom="poubelle" />
          Tout effacer
        </button>
      </section>
      {aImporter && (
        <Confirmation
          titre="Remplacer vos données ?"
          texte={`La sauvegarde du ${dateLongue(Date.parse(aImporter.exporteLe))} contient ${pluriel(aImporter.seances.length, 'séance')}, ${pluriel(aImporter.series.length, 'série')} et ${pluriel(aImporter.programmes.length, 'programme personnel', 'programmes personnels')}. Les données actuelles de cet appareil seront remplacées.`}
          action="Remplacer"
          destructive
          onNon={() => setAImporter(null)}
          onOui={async () => {
            const d = aImporter;
            setAImporter(null);
            await base.restaurer(d);
            await recharger();
            annoncer('Sauvegarde importée.');
            aller('#aujourdhui');
          }}
        />
      )}
      {effacer && (
        <Confirmation
          titre="Tout effacer ?"
          texte="Toutes vos données seront supprimées de cet appareil. C’est définitif."
          action="Tout effacer"
          destructive
          onNon={() => setEffacer(false)}
          onOui={async () => {
            setEffacer(false);
            await base.toutEffacer();
            await recharger();
            annoncer('Données effacées.');
            aller('#accueil');
          }}
        />
      )}
    </section>
  );
}

/* ---------- Mannequins retouchés (spec 012) ---------- */
function PageMannequins() {
  const fichier = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [effacer, setEffacer] = useState(false);
  const n = mannequins.value.size;
  const lire = async (f: File) => {
    try {
      const liste = lireFichierMannequins(await f.text(), new Set(PAR_ID.keys()));
      await importerMannequins(liste);
      setMessage(liste.length ? `${pluriel(liste.length, 'mannequin importé', 'mannequins importés')}.` : 'Aucun mannequin lisible dans ce fichier : rien n’a été modifié.');
    } catch {
      setMessage('Ce fichier n’est pas un export de mannequins de Fonte : rien n’a été modifié.');
    }
  };
  return (
    <section class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Mannequins retouchés</h1>
        <p class="ui-note">Les mannequins de pose guident la génération des photos des exercices. Retouchez-les depuis la fiche d’un exercice, puis exportez-les ici pour régénérer les photos.</p>
      </header>
      <section class="carte" aria-labelledby="titre-mq-exporter">
        <h2 id="titre-mq-exporter">Exporter</h2>
        <p class="ui-note">{n ? `${pluriel(n, 'mannequin retouché', 'mannequins retouchés')} sur cet appareil.` : 'Aucun mannequin retouché pour l’instant.'}</p>
        <div class="actions">
          <button
            type="button"
            class="ui-btn"
            disabled={n === 0}
            onClick={() => {
              const f = fichierMannequins(mannequins.value.values(), (id) => PAR_ID.get(id)?.nom ?? id);
              telecharger(`fonte-mannequins-${jourIso()}.json`, JSON.stringify(f, null, 1), 'application/json');
              annoncer('Mannequins exportés.');
            }}
          >
            <Icone nom="telecharger" />
            Exporter les mannequins (JSON)
          </button>
        </div>
        <p class="ui-note">Dans le dépôt : <code>python outils/photos/generer.py --retouches fichier.json</code> régénère leurs photos.</p>
      </section>
      <section class="carte" aria-labelledby="titre-mq-importer">
        <h2 id="titre-mq-importer">Importer</h2>
        <p class="ui-note">Ajoute les mannequins d’un export ; un mannequin déjà retouché sur cet appareil est remplacé.</p>
        <input
          ref={fichier}
          type="file"
          accept="application/json,.json"
          class="visuellement-cache"
          id="fichier-mannequins"
          aria-label="Fichier de mannequins à importer"
          tabIndex={-1}
          onChange={(e) => {
            const f = e.currentTarget.files?.[0];
            e.currentTarget.value = '';
            if (f) void lire(f);
          }}
        />
        <button type="button" class="ui-btn ui-btn--outline" style={{ alignSelf: 'flex-start' }} onClick={() => fichier.current?.click()}>
          <Icone nom="televerser" />
          Choisir un fichier
        </button>
        {message && <p class="ui-note" role="status">{message}</p>}
      </section>
      {n > 0 && (
        <section class="carte" aria-labelledby="titre-mq-effacer">
          <h2 id="titre-mq-effacer">Tout effacer</h2>
          <p class="ui-note">Chaque exercice retrouve son mannequin d’origine.</p>
          <button type="button" class="ui-btn ui-btn--destructive" style={{ alignSelf: 'flex-start' }} onClick={() => setEffacer(true)}>
            <Icone nom="poubelle" />
            Effacer les mannequins retouchés
          </button>
        </section>
      )}
      {effacer && (
        <Confirmation
          titre="Effacer les mannequins retouchés ?"
          texte={`${pluriel(n, 'mannequin retouché', 'mannequins retouchés')} seront supprimés de cet appareil.`}
          action="Effacer"
          destructive
          onNon={() => setEffacer(false)}
          onOui={async () => {
            setEffacer(false);
            await effacerMannequins();
            annoncer('Mannequins effacés.');
          }}
        />
      )}
    </section>
  );
}

/* ---------- Méthode, sources, à propos ---------- */
function PageMethode() {
  const total = Object.values(POIDS).reduce((a, b) => a + b, 0);
  return (
    <article class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Méthode de notation</h1>
        <p class="ui-note">Seuls les exercices de force et de gainage sont notés ; l’échauffement, la mobilité et les étirements ne le sont pas.</p>
      </header>
      <section class="carte" aria-labelledby="titre-criteres">
        <h2 id="titre-criteres">Cinq critères, de 0 à 5</h2>
        <dl class="definition">
          {CRITERES.map((c) => (
            <>
              <dt key={`t${c}`}>{LIBELLES_CRITERES[c]}</dt>
              <dd key={`d${c}`} class="chiffres">
                {Math.round((POIDS[c] / total) * 100)} %
              </dd>
            </>
          ))}
        </dl>
        <ul class="consignes">
          <li>Étirement sous charge : le muscle cible est-il chargé fortement en position allongée ?</li>
          <li>Stabilité : peut-on approcher l’échec sans que l’équilibre ou la prise lâche avant le muscle ?</li>
          <li>Progression : peut-on augmenter la difficulté par petits paliers ?</li>
          <li>Amplitude : l’amplitude complète du muscle est-elle utilisable ?</li>
          <li>Bénéfice/risque : contrainte articulaire, technique exigée, risque d’un échec sans pareur.</li>
        </ul>
      </section>
      <section class="carte" aria-labelledby="titre-tiers">
        <h2 id="titre-tiers">Tiers</h2>
        <p>Score sur 10 : somme pondérée des critères.</p>
        <div class="puces">
          {SEUILS.map(([t, s]) => (
            <span key={t} class="ligne-flex" style={{ gap: '6px' }}>
              <span class={`tier tier--${t}`}>{t}</span>
              <span class="petit chiffres">{s > 0 ? `${nombre(s)} et plus` : 'en dessous'}</span>
            </span>
          ))}
        </div>
        <p class="ui-note">Chaque note se remplace par la vôtre depuis la fiche (« Ma note ») sans perdre celle de Fonte.</p>
      </section>
      <section class="carte" aria-labelledby="titre-preuves">
        <h2 id="titre-preuves">Ce que disent les études</h2>
        <p>
          L’étirement pèse le plus, sans tout décider. Plusieurs essais montrent un avantage net à charger le muscle en position allongée : extension des triceps bras au-dessus de la tête [1], leg curl
          assis [2], mollets debout [4] [5], excentrique en position allongée [A8].
        </p>
        <p>
          Ailleurs, l’avantage disparaît : le hip thrust vaut le squat pour les fessiers [13], le curl incliné ne surpasse pas toujours le curl pupitre [12b] [12c], et chez des pratiquants entraînés, les
          partielles en position allongée valent l’amplitude complète [A1] [A2] [A4]. La preuve est donc modérée et dépend du muscle.
        </p>
        <p class="ui-note">Volume, proximité de l’échec et régularité comptent davantage que le choix d’un exercice [15] [16] [20a].</p>
      </section>
      <section class="carte" aria-labelledby="titre-progression-methode">
        <h2 id="titre-progression-methode">Progression en séance</h2>
        <ul class="consignes">
          <li>Double progression : quand toutes les séries atteignent le haut de la fourchette avec les répétitions en réserve visées, la charge monte d’un palier.</li>
          <li>Poids du corps : quand le haut de la fourchette est atteint, Fonte propose la variante plus difficile.</li>
          <li>Tenues : 5 s de plus à chaque fois, jusqu’à 60 s, puis la variante plus difficile.</li>
          <li>Effort visé : 1 à 3 répétitions en réserve [20a] [20b] ; estimation moins fiable en débutant.</li>
        </ul>
      </section>
      <a class="ui-btn ui-btn--outline" href="#profil/sources" style={{ alignSelf: 'flex-start' }}>
        Toutes les sources
      </a>
    </article>
  );
}

function PageSources() {
  return (
    <article class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Sources</h1>
        <p class="ui-note">Les numéros entre crochets renvoient à cette liste. Les études ont été lues et résumées pour Fonte ; une preuve faible est signalée comme telle.</p>
      </header>
      <div class="carte">
        <ListeSources cles={Object.keys(SOURCES)} />
      </div>
    </article>
  );
}

function PageAPropos() {
  return (
    <article class="vue vue--etroite">
      <Retour href="#profil">Profil</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>À propos</h1>
        <p class="ui-note chiffres">Fonte {__VERSION_FONTE__}</p>
      </header>
      <section class="carte">
        <p>Musculation à la maison : séances guidées, journal des séries, minuteur de repos, programmes, exercices notés et précautions de santé.</p>
        <p class="ligne-flex" style={{ flexWrap: 'nowrap', alignItems: 'flex-start' }}>
          <Icone nom="cadenas" />
          <span>Vos données restent sur cet appareil. Pas de compte, pas de publicité, aucune mesure d’audience.</span>
        </p>
        <MentionSante />
      </section>
      <section class="carte" aria-labelledby="titre-credits">
        <h2 id="titre-credits">Crédits et licences</h2>
        <ul class="consignes">
          <li>Carte des muscles : d’après react-native-body-highlighter, licence MIT, © 2022 ELABBASSI Hicham.</li>
          <li>Icônes : Lucide, licence ISC.</li>
          <li>Police : Inter, licence SIL Open Font License 1.1.</li>
          <li>Bibliothèques : Preact (MIT), Dexie (Apache 2.0), Workbox (MIT).</li>
          <li>Textes des exercices, notes et fiches santé : écrits pour Fonte.</li>
          <li>Photos des exercices : générées en local avec FLUX.3 Klein (Black Forest Labs) pour Fonte, relues une à une.</li>
        </ul>
      </section>
      <div class="actions">
        <a class="ui-btn ui-btn--outline" href="#profil/methode">
          Méthode de notation
        </a>
        <a class="ui-btn ui-btn--outline" href="#profil/sources">
          Sources
        </a>
      </div>
    </article>
  );
}

/* ---------- Accueil du profil ---------- */
function Lien({ href, icone, titre, sous }: { href: string; icone: NomIcone; titre: string; sous: string }) {
  return (
    <li>
      <a class="ligne" href={href}>
        <Icone nom={icone} />
        <span class="ligne__texte">
          <span class="ligne__titre">{titre}</span>
          <span class="ligne__sous">{sous}</span>
        </span>
        <Icone nom="droite" />
      </a>
    </li>
  );
}

export function Profil({ page }: { page: PageProfil | undefined }) {
  switch (page) {
    case 'materiel':
      return <PageMateriel />;
    case 'sante':
      return <PageSante />;
    case 'reglages':
      return <PageReglages />;
    case 'sauvegarde':
      return <PageSauvegarde />;
    case 'mannequins':
      return <PageMannequins />;
    case 'methode':
      return <PageMethode />;
    case 'sources':
      return <PageSources />;
    case 'apropos':
      return <PageAPropos />;
    default:
      break;
  }
  const p = profil.value;
  const r = p.reglages;
  const materiel = p.materiel.map((m, i) => (i === 0 ? LIBELLES_MATERIEL[m] : LIBELLES_MATERIEL[m].charAt(0).toLowerCase() + LIBELLES_MATERIEL[m].slice(1)));
  const sante = p.sante.map((d) => PROBLEMES.find((x) => x.id === d.id)?.court ?? d.id);
  return (
    <section class="vue vue--etroite">
      <header class="entete">
        <h1 tabIndex={-1}>Profil</h1>
      </header>
      <section class="carte" aria-labelledby="titre-objectif">
        <h2 id="titre-objectif">Objectif et rythme</h2>
        <ChampsObjectif />
      </section>
      <ul class="liste">
        <Lien href={ancre.profil('materiel')} icone="haltere" titre="Matériel" sous={materiel.length ? materiel.join(', ') : 'Poids du corps seulement'} />
        <Lien href={ancre.profil('sante')} icone="coeur" titre="Santé" sous={sante.length ? sante.join(', ') : 'Aucun problème déclaré'} />
        <Lien href={ancre.profil('reglages')} icone="reglages" titre="Réglages" sous={`Repos ${duree(r.reposPoly)} et ${duree(r.reposIsolation)} · son ${r.son ? 'activé' : 'coupé'} · ${r.effort.toUpperCase()}`} />
        <Lien
          href={ancre.profil('sauvegarde')}
          icone="telecharger"
          titre="Sauvegarde"
          sous={p.derniereSauvegarde ? `Dernière le ${dateLongue(p.derniereSauvegarde)}` : 'Export, import, tout effacer'}
        />
        <Lien
          href={ancre.profil('mannequins')}
          icone="personne"
          titre="Mannequins retouchés"
          sous={mannequins.value.size ? pluriel(mannequins.value.size, 'mannequin retouché', 'mannequins retouchés') : 'Export pour régénérer les photos'}
        />
        <Lien href={ancre.profil('methode')} icone="niveaux" titre="Méthode de notation" sous="Cinq critères, tiers et études" />
        <Lien href={ancre.profil('sources')} icone="livre" titre="Sources" sous={pluriel(Object.keys(SOURCES).length, 'étude ou recommandation', 'études et recommandations')} />
        <Lien href={ancre.profil('apropos')} icone="info" titre="À propos" sous="Confidentialité, crédits et licences" />
      </ul>
    </section>
  );
}
