import { useState } from 'preact/hooks';
import { annoncer } from '../app/annonces';
import { CarteVolume } from '../app/CarteCorps';
import { BarreDonnee, Identifiant, LigneExercice, PastilleTier, Retour } from '../app/composants';
import { Confirmation, Dialogue } from '../app/Dialogue';
import { contexte, datesEntrainement, enregistrerSeance, enregistrerSerie, PAR_ID, profil, programmeActif, seancesFinies, series, supprimerSeance, supprimerSerie } from '../app/etat';
import { Icone } from '../app/icones';
import { aller, ancre, type Route } from '../app/routage';
import {
  ajouterJours,
  dateCourte,
  dateLongue,
  debutJour,
  debutSemaine,
  grilleMois,
  memeJour,
  moisAnnee,
  NOMS_JOURS_COURTS,
  seancesParSemaine,
  semainesTenues,
} from '../domaine/calendrier';
import { courbe, LIBELLES_RECORD, records, recordsBattus, texteRecord, type TypeRecord } from '../domaine/force';
import { LIBELLES_MOUVEMENT, LIBELLES_MUSCLE } from '../domaine/libelles';
import type { Seance, Serie } from '../domaine/modele';
import { notation } from '../domaine/notation';
import { duree, dureeLongue, nombre, pluriel } from '../domaine/texte';
import { bilanSeriesMuscles } from '../domaine/series-muscle';
import { bilanTonnage, tonnageParSemaine } from '../domaine/tonnage';
import type { Exercice } from '../domaine/types';
import { classer, lireVolume, REPERES_VOLUME, TEXTES_VOLUME, volumeRealise } from '../domaine/volume';

type RouteProgres = Extract<Route, { ecran: 'progres' }>;

const travail = (s: Serie) => s.faite && s.type !== 'echauffement';

function valeurRecord(type: TypeRecord, v: number): string {
  if (type === 'duree') return duree(v);
  if (type === 'repetitions') return pluriel(v, 'répétition');
  return `${nombre(v)} kg`;
}

/* ---------- Historique ---------- */
function Calendrier() {
  const aujourdhui = Date.now();
  const [curseur, setCurseur] = useState(() => {
    const d = new Date();
    return { annee: d.getFullYear(), mois: d.getMonth() };
  });
  const jours = grilleMois(curseur.annee, curseur.mois);
  const dates = seancesFinies.value.map((s) => s.debut);
  const decaler = (n: number) => {
    const d = new Date(curseur.annee, curseur.mois + n, 1);
    setCurseur({ annee: d.getFullYear(), mois: d.getMonth() });
  };
  const dansLeMois = dates.filter((d) => {
    const x = new Date(d);
    return x.getFullYear() === curseur.annee && x.getMonth() === curseur.mois;
  }).length;
  const estCeMois = new Date().getMonth() === curseur.mois && new Date().getFullYear() === curseur.annee;
  return (
    <section class="carte" aria-labelledby="titre-mois">
      <div class="carte__entete">
        <h2 id="titre-mois">{moisAnnee(curseur.annee, curseur.mois)}</h2>
        <div class="ligne-flex" style={{ gap: '4px' }}>
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Mois précédent" onClick={() => decaler(-1)}>
            <Icone nom="gauche" />
          </button>
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label="Mois suivant" disabled={estCeMois} onClick={() => decaler(1)}>
            <Icone nom="droite" />
          </button>
        </div>
      </div>
      <div class="mois" aria-hidden="true">
        {NOMS_JOURS_COURTS.map((j, i) => (
          <span key={`e${i}`} class="entete-jour">
            {j}
          </span>
        ))}
        {jours.map((j) => {
          // Jours des mois voisins : cases vides, pour une grille de semaines complètes.
          if (new Date(j).getMonth() !== curseur.mois) return <span key={j} />;
          const fait = dates.some((d) => memeJour(d, j));
          return (
            <span key={j} class={[fait ? 'fait' : '', memeJour(j, aujourdhui) ? 'aujourdhui' : ''].join(' ').trim()}>
              {new Date(j).getDate()}
            </span>
          );
        })}
      </div>
      <p class="ui-note">{dansLeMois ? `${pluriel(dansLeMois, 'séance')} ce mois-ci (jours en bleu).` : 'Aucune séance ce mois-ci.'}</p>
    </section>
  );
}

function Regularite() {
  const maintenant = Date.now();
  const objectif = profil.value.seancesParSemaine;
  const semaines = seancesParSemaine(datesEntrainement.value, 12, maintenant);
  const max = Math.max(objectif, ...semaines.map((s) => s.nombre), 1);
  const tenues = semainesTenues(datesEntrainement.value, objectif, maintenant);
  const total = semaines.reduce((n, s) => n + s.nombre, 0);
  return (
    <section class="carte" aria-labelledby="titre-regularite">
      <div class="carte__entete">
        <h2 id="titre-regularite">Régularité</h2>
        <span class="etiquette chiffres">Objectif {objectif} par semaine</span>
      </div>
      <div class="histogramme" role="img" aria-label={`${pluriel(total, 'séance')} de musculation en 12 semaines ; objectif tenu ${pluriel(tenues, 'semaine')} d’affilée.`}>
        {semaines.map((s) => (
          <div key={s.debut} title={`Semaine du ${dateCourte(s.debut)} : ${pluriel(s.nombre, 'séance')}`}>
            <span class="chiffres">{s.nombre || ''}</span>
            <span class={`colonne-barre${s.nombre < objectif ? ' sous' : ''}`} style={{ height: `${(s.nombre / max) * 80}%`, minHeight: s.nombre ? '4px' : '0' }} />
          </div>
        ))}
      </div>
      <p class="ui-note">
        12 dernières semaines, la plus récente à droite ; en clair les semaines sous l’objectif.{' '}
        {tenues > 0 ? `Objectif tenu ${pluriel(tenues, 'semaine')} d’affilée.` : 'L’OMS recommande le renforcement musculaire au moins deux jours par semaine [26a].'}
      </p>
    </section>
  );
}

function ListeSeances() {
  const liste = seancesFinies.value;
  if (liste.length === 0)
    return (
      <div class="carte">
        <p>Aucune séance enregistrée pour l’instant.</p>
        <p class="ui-note">Chaque série validée s’enregistre ici, avec vos records.</p>
        <a class="ui-btn" href="#aujourdhui" style={{ alignSelf: 'flex-start' }}>
          Démarrer une séance
        </a>
      </div>
    );
  const toutes = series.value;
  return (
    <section class="section" aria-labelledby="titre-seances">
      <h2 id="titre-seances">Séances</h2>
      <ul class="liste">
        {liste.slice(0, 200).map((s) => {
          const nb = toutes.filter((x) => x.seanceId === s.id && travail(x)).length;
          return (
            <li key={s.id}>
              <a class="ligne" href={ancre.seanceFaite(s.id)}>
                <span class="ligne__texte">
                  <span class="ligne__titre">{s.nom}</span>
                  <span class="ligne__sous">
                    {dateLongue(s.debut)}
                    {s.fin ? ` · ${dureeLongue(s.fin - s.debut)}` : ''}
                    {nb ? ` · ${pluriel(nb, 'série')}` : ''}
                  </span>
                </span>
                <Icone nom="droite" />
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/* ---------- Détail d’une séance ---------- */
function EditionSerie({ s, ex, onFermer }: { s: Serie; ex: Exercice | undefined; onFermer: () => void }) {
  const texte = (n: number | undefined) => (n === undefined ? '' : String(n).replace('.', ','));
  const [charge, setCharge] = useState(texte(s.charge));
  const [quantite, setQuantite] = useState(texte(ex?.mesure === 'duree' ? s.duree : s.repetitions));
  const [rir, setRir] = useState(texte(s.rir));
  const lire = (v: string) => {
    const n = Number(v.replace(',', '.'));
    return v.trim() === '' || !Number.isFinite(n) || n < 0 ? undefined : n;
  };
  const enDuree = ex?.mesure === 'duree';
  const enregistrer = async () => {
    const q = lire(quantite);
    if (q === undefined || q <= 0) {
      annoncer(enDuree ? 'Indiquez la durée.' : 'Indiquez le nombre de répétitions.');
      return;
    }
    const c = lire(charge);
    const r = lire(rir);
    const suivante: Serie = { ...s };
    delete suivante.charge;
    delete suivante.rir;
    delete suivante.repetitions;
    delete suivante.duree;
    if (c !== undefined) suivante.charge = c;
    if (r !== undefined) suivante.rir = Math.round(r);
    if (enDuree) suivante.duree = Math.round(q);
    else suivante.repetitions = Math.round(q);
    await enregistrerSerie(suivante);
    onFermer();
    annoncer('Série modifiée.');
  };
  return (
    <Dialogue
      id="titre-edition-serie"
      surtitre={ex?.nom ?? s.exerciceId}
      titre="Modifier la série"
      onFermer={onFermer}
      pied={
        <>
          <button type="button" class="ui-btn ui-btn--outline" onClick={onFermer}>
            Annuler
          </button>
          <button type="button" class="ui-btn" onClick={() => void enregistrer()}>
            Enregistrer
          </button>
        </>
      }
    >
      <div class="grille-2">
        {ex?.charge === 'externe' && (
          <div class="ui-field">
            <label class="ui-label" for="edition-charge">
              Charge (kg)
            </label>
            <input id="edition-charge" class="ui-input" inputMode="decimal" value={charge} onInput={(e) => setCharge(e.currentTarget.value)} />
          </div>
        )}
        <div class="ui-field">
          <label class="ui-label" for="edition-quantite">
            {enDuree ? 'Durée (s)' : 'Répétitions'}
          </label>
          <input id="edition-quantite" class="ui-input" inputMode="numeric" value={quantite} onInput={(e) => setQuantite(e.currentTarget.value)} />
        </div>
        {s.type !== 'echauffement' && (
          <div class="ui-field">
            <label class="ui-label" for="edition-rir">
              Répétitions en réserve
            </label>
            <input id="edition-rir" class="ui-input" inputMode="numeric" value={rir} onInput={(e) => setRir(e.currentTarget.value)} />
          </div>
        )}
      </div>
    </Dialogue>
  );
}

function texteSerie(s: Serie, ex: Exercice | undefined): string {
  const q = ex?.mesure === 'duree' ? duree(s.duree ?? 0) : pluriel(s.repetitions ?? 0, 'rép.', 'rép.');
  const c = s.charge !== undefined ? `${nombre(s.charge)} kg × ` : '';
  const r = s.rir !== undefined && s.type !== 'echauffement' ? ` · RIR ${s.rir}` : '';
  return `${c}${q}${r}`;
}

function DetailSeance({ id }: { id: string }) {
  const s = seancesFinies.value.find((x) => x.id === id);
  const [edition, setEdition] = useState<Serie | null>(null);
  const [suppression, setSuppression] = useState(false);
  const [notes, setNotes] = useState(s?.notes ?? '');
  if (!s)
    return (
      <section class="vue vue--etroite">
        <Retour href="#progres">Progrès</Retour>
        <h1 tabIndex={-1}>Séance introuvable</h1>
        <p class="ui-note">Elle a peut-être été supprimée.</p>
      </section>
    );
  const toutes = series.value;
  const siennes = toutes.filter((x) => x.seanceId === s.id && x.faite).sort((a, b) => a.horodatage - b.horodatage);
  const avant = toutes.filter((x) => x.seanceId !== s.id && x.horodatage < s.debut);
  const battus = recordsBattus(siennes, avant);
  const parCle = new Map<string, Serie[]>();
  for (const x of siennes) parCle.set(x.cle, [...(parCle.get(x.cle) ?? []), x]);
  const nbTravail = siennes.filter(travail).length;
  const volume = volumeRealise(siennes, PAR_ID, 0);
  return (
    <article class="vue vue--etroite">
      <Retour href="#progres">Progrès</Retour>
      <header class="entete">
        <p class="surtitre">{dateLongue(s.debut)}</p>
        <h1 tabIndex={-1}>{s.nom}</h1>
        <div class="puces" style={{ marginTop: '6px' }}>
          {s.fin && <span class="etiquette chiffres">{dureeLongue(s.fin - s.debut)}</span>}
          <span class="etiquette chiffres">{pluriel(nbTravail, 'série')}</span>
          {s.ressenti && <span class="etiquette">Ressenti : {s.ressenti}</span>}
          {s.douleur && (
            <span class="etiquette">
              Douleur {s.douleur.niveau} sur 10{s.douleur.lieu ? ` (${s.douleur.lieu})` : ''}
            </span>
          )}
        </div>
      </header>
      {battus.length > 0 && (
        <section class="carte" aria-labelledby="titre-records">
          <h2 id="titre-records" class="ligne-flex">
            <Icone nom="coupe" />
            Records battus
          </h2>
          <ul class="consignes" style={{ listStyle: 'disc' }}>
            {battus.map((r) => (
              <li key={`${r.exerciceId}-${r.type}`}>
                {PAR_ID.get(r.exerciceId)?.nom} : {texteRecord(r.type, r.valeur)}
              </li>
            ))}
          </ul>
        </section>
      )}
      {parCle.size === 0 && <p class="ui-note">Aucune série enregistrée dans cette séance.</p>}
      {[...parCle].map(([cle, liste]) => {
        const ex = PAR_ID.get(liste[0]?.exerciceId ?? '');
        return (
          <section key={cle} class="carte" aria-label={ex?.nom ?? cle}>
            <div class="carte__entete">
              <h2>{ex ? <a href={ancre.progresExercice(ex.id)}>{ex.nom}</a> : cle}</h2>
            </div>
            <ul class="liste">
              {liste.map((x, k) => (
                <li key={x.id}>
                  <div class="ligne" style={{ cursor: 'default' }}>
                    <span class="ligne__texte">
                      <span class="ligne__titre chiffres">{texteSerie(x, ex)}</span>
                      <span class="ligne__sous">{x.type === 'echauffement' ? 'Série d’approche' : `Série ${liste.filter(travail).indexOf(x) + 1 || k + 1}`}</span>
                    </span>
                    <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Modifier la série ${k + 1} de ${ex?.nom ?? ''}`} onClick={() => setEdition(x)}>
                      <Icone nom="crayon" />
                    </button>
                    <button
                      type="button"
                      class="ui-btn ui-btn--ghost ui-btn--icon"
                      aria-label={`Supprimer la série ${k + 1} de ${ex?.nom ?? ''}`}
                      onClick={async () => {
                        await supprimerSerie(x.id);
                        annoncer('Série supprimée.', { libelle: 'Annuler', faire: () => void enregistrerSerie(x) });
                      }}
                    >
                      <Icone nom="poubelle" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
      {volume.size > 0 && (
        <section class="carte" aria-labelledby="titre-muscles-seance">
          <h2 id="titre-muscles-seance">Muscles travaillés</h2>
          <CarteVolume volume={volume} />
        </section>
      )}
      <div class="ui-field carte">
        <label class="ui-label" for="notes-seance-faite">
          Notes
        </label>
        <textarea
          id="notes-seance-faite"
          class="ui-textarea"
          rows={3}
          value={notes}
          onInput={(e) => setNotes(e.currentTarget.value)}
          onBlur={() => {
            if (notes !== s.notes) void enregistrerSeance({ ...s, notes });
          }}
        />
      </div>
      <div class="actions">
        <button type="button" class="ui-btn ui-btn--outline" onClick={() => setSuppression(true)}>
          <Icone nom="poubelle" />
          Supprimer la séance
        </button>
      </div>
      {edition && <EditionSerie s={edition} ex={PAR_ID.get(edition.exerciceId)} onFermer={() => setEdition(null)} />}
      {suppression && (
        <Confirmation
          titre="Supprimer cette séance ?"
          texte={`Ses ${pluriel(siennes.length, 'série')} seront effacées.`}
          action="Supprimer"
          destructive
          onNon={() => setSuppression(false)}
          onOui={async () => {
            const sauvegarde: [Seance, Serie[]] = [s, siennes];
            setSuppression(false);
            await supprimerSeance(s.id);
            aller('#progres');
            annoncer('Séance supprimée.', {
              libelle: 'Annuler',
              faire: async () => {
                await enregistrerSeance(sauvegarde[0]);
                for (const x of sauvegarde[1]) await enregistrerSerie(x);
              },
            });
          }}
        />
      )}
      <Identifiant libelle="Séance" id={s.id} num={s.num} />
    </article>
  );
}

/* ---------- Exercices ---------- */
function VueExercices() {
  const toutes = series.value.filter(travail);
  const parExercice = new Map<string, Serie[]>();
  for (const s of toutes) parExercice.set(s.exerciceId, [...(parExercice.get(s.exerciceId) ?? []), s]);
  const liste = [...parExercice]
    .map(([id, ss]) => ({ ex: PAR_ID.get(id), ss, derniere: Math.max(...ss.map((x) => x.horodatage)) }))
    .filter((x): x is { ex: Exercice; ss: Serie[]; derniere: number } => x.ex !== undefined)
    .sort((a, b) => b.derniere - a.derniere);
  if (liste.length === 0) return <p class="ui-note">Les exercices faits apparaîtront ici, avec leur courbe de progression.</p>;
  return (
    <ul class="liste">
      {liste.map(({ ex, ss, derniere }) => {
        const r = records(ss);
        const meilleur = r.unRm !== undefined ? `1RM estimé ${nombre(r.unRm)} kg` : r.repetitions !== undefined ? `Record ${pluriel(r.repetitions, 'répétition')}` : r.duree !== undefined ? `Record ${duree(r.duree)}` : '';
        return (
          <li key={ex.id}>
            <LigneExercice ex={ex} href={ancre.progresExercice(ex.id)} apres={<span class="ligne__sous chiffres">{`${meilleur} · ${pluriel(ss.length, 'série')} · ${dateCourte(derniere)}`}</span>} />
          </li>
        );
      })}
    </ul>
  );
}

function Courbe({ points, mesure }: { points: { date: number; valeur: number }[]; mesure: TypeRecord }) {
  const L = 340;
  const H = 170;
  const g = 40;
  const b = 26;
  const valeurs = points.map((p) => p.valeur);
  let min = Math.min(...valeurs);
  let max = Math.max(...valeurs);
  if (min === max) {
    min = Math.max(0, min - 1);
    max = max + 1;
  }
  const t0 = points[0]?.date ?? 0;
  const t1 = points.at(-1)?.date ?? 1;
  const x = (t: number) => (t1 === t0 ? (g + L - 8) / 2 : g + ((t - t0) / (t1 - t0)) * (L - g - 8));
  const y = (v: number) => 8 + (1 - (v - min) / (max - min)) * (H - b - 8);
  const unite = (v: number) => (mesure === 'duree' ? duree(v) : mesure === 'repetitions' ? String(v) : `${nombre(v)}`);
  const premier = points[0];
  const dernier = points.at(-1);
  const resume =
    premier && dernier
      ? `${LIBELLES_RECORD[mesure]} : de ${valeurRecord(mesure, premier.valeur)} le ${dateCourte(premier.date)} à ${valeurRecord(mesure, dernier.valeur)} le ${dateCourte(dernier.date)}, sur ${pluriel(points.length, 'séance')}.`
      : '';
  return (
    <figure class="courbe" style={{ margin: 0 }}>
      <svg viewBox={`0 0 ${L} ${H}`} role="img" aria-label={resume}>
        <line class="axe" x1={g} y1={H - b} x2={L - 4} y2={H - b} />
        <line class="axe" x1={g} y1={8} x2={g} y2={H - b} />
        <text x={g - 6} y={y(max) + 4} text-anchor="end">
          {unite(max)}
        </text>
        <text x={g - 6} y={y(min) + 4} text-anchor="end">
          {unite(min)}
        </text>
        <text x={g} y={H - 8}>
          {dateCourte(t0)}
        </text>
        {t1 !== t0 && (
          <text x={L - 4} y={H - 8} text-anchor="end">
            {dateCourte(t1)}
          </text>
        )}
        {points.length > 1 && <polyline class="trait" points={points.map((p) => `${x(p.date)},${y(p.valeur)}`).join(' ')} />}
        {points.map((p) => (
          <circle key={p.date} class="point" cx={x(p.date)} cy={y(p.valeur)} r={3.5} />
        ))}
      </svg>
      <figcaption class="ui-note">{resume}</figcaption>
    </figure>
  );
}

function DetailExercice({ id }: { id: string }) {
  const ex = PAR_ID.get(id);
  if (!ex)
    return (
      <section class="vue vue--etroite">
        <Retour href="#progres/exercices">Progrès</Retour>
        <h1 tabIndex={-1}>Exercice introuvable</h1>
      </section>
    );
  const siennes = series.value.filter((s) => s.exerciceId === id && travail(s));
  const tous = courbe(siennes);
  // Une seule mesure par courbe : celle de la dernière séance.
  const mesure = tous.at(-1)?.mesure ?? 'repetitions';
  const points = tous.filter((p) => p.mesure === mesure).slice(-40);
  const r = records(siennes);
  const n = notation(ex, contexte.value.notesPerso.get(ex.id));
  const parSeance = new Map<string, Serie[]>();
  for (const s of [...siennes].sort((a, b) => b.horodatage - a.horodatage)) parSeance.set(s.seanceId, [...(parSeance.get(s.seanceId) ?? []), s]);
  return (
    <article class="vue vue--etroite">
      <Retour href="#progres/exercices">Progrès</Retour>
      <header class="entete entete--ligne">
        <div class="entete">
          <p class="surtitre">Progression</p>
          <h1 tabIndex={-1}>{ex.nom}</h1>
        </div>
        <PastilleTier tier={n?.tier ?? null} />
      </header>
      {siennes.length === 0 ? (
        <p class="ui-note">Pas encore de série pour cet exercice.</p>
      ) : (
        <>
          <section class="carte" aria-labelledby="titre-courbe">
            <h2 id="titre-courbe">{mesure === 'unRm' ? '1RM estimé (kg)' : LIBELLES_RECORD[mesure]}</h2>
            {points.length >= 2 ? <Courbe points={points} mesure={mesure} /> : <p class="ui-note">La courbe apparaît dès la deuxième séance.</p>}
            {mesure === 'unRm' && <p class="ui-note">Estimation d’Epley, calculée seulement de 1 à 12 répétitions : un repère de progression, pas un maximum à tester.</p>}
          </section>
          <section class="carte" aria-labelledby="titre-records-ex">
            <h2 id="titre-records-ex">Records</h2>
            <dl class="definition">
              {(['unRm', 'charge', 'repetitions', 'duree'] as const).map((t) =>
                r[t] !== undefined ? (
                  <>
                    <dt key={`t${t}`}>{LIBELLES_RECORD[t]}</dt>
                    <dd key={`d${t}`} class="chiffres">
                      {t === 'repetitions' ? (r[t] ?? 0) : valeurRecord(t, r[t] ?? 0)}
                    </dd>
                  </>
                ) : null,
              )}
              <dt>Séries faites</dt>
              <dd class="chiffres">{siennes.length}</dd>
            </dl>
          </section>
          <section class="section" aria-labelledby="titre-historique-ex">
            <h2 id="titre-historique-ex">Historique</h2>
            <ul class="liste">
              {[...parSeance].slice(0, 60).map(([sid, ss]) => {
                const seance = seancesFinies.value.find((x) => x.id === sid);
                const date = Math.min(...ss.map((x) => x.horodatage));
                return (
                  <li key={sid}>
                    <a class="ligne" href={ancre.seanceFaite(sid)}>
                      <span class="ligne__texte">
                        <span class="ligne__titre">{dateLongue(date)}</span>
                        <span class="ligne__sous chiffres">
                          {ss
                            .sort((a, b) => a.ordre - b.ordre)
                            .map((x) => texteSerie(x, ex).replace(/ · RIR \d+/, ''))
                            .join(' ; ')}
                        </span>
                        {seance && <span class="ligne__sous">{seance.nom}</span>}
                      </span>
                      <Icone nom="droite" />
                    </a>
                  </li>
                );
              })}
            </ul>
          </section>
        </>
      )}
      <a class="ui-btn ui-btn--outline" href={ancre.exercice(ex.id)} style={{ alignSelf: 'flex-start' }}>
        Fiche de l’exercice
      </a>
      <Identifiant libelle="Exercice" id={ex.id} num={ex.num} />
    </article>
  );
}

/* ---------- Statistiques ---------- */
/** Kilos lisibles : « 840 kg », « 12,4 t ». */
function kilos(kg: number): string {
  return kg >= 10_000 ? `${nombre(kg / 1000)} t` : `${Math.round(kg).toLocaleString('fr-FR')} kg`;
}

function TonnageSemaines({ poidsCorps }: { poidsCorps: number | undefined }) {
  const semaines = tonnageParSemaine(series.value, PAR_ID, poidsCorps, 12, Date.now());
  const max = Math.max(1, ...semaines.map((s) => s.tonnage));
  const total = semaines.reduce((n, s) => n + s.tonnage, 0);
  const derniere = semaines.at(-1);
  return (
    <section class="carte" aria-labelledby="titre-tonnage-semaines">
      <div class="carte__entete">
        <h2 id="titre-tonnage-semaines">Tonnage par semaine</h2>
        <span class="etiquette chiffres">en tonnes</span>
      </div>
      <div class="histogramme" role="img" aria-label={`${kilos(total)} soulevés en 12 semaines${derniere ? ` ; ${kilos(derniere.tonnage)} cette semaine` : ''}.`}>
        {semaines.map((s) => (
          <div key={s.debut} title={`Semaine du ${dateCourte(s.debut)} : ${kilos(s.tonnage)}, ${pluriel(s.series, 'série')}`}>
            <span class="chiffres">{s.tonnage ? nombre(s.tonnage / 1000) : ''}</span>
            <span class="colonne-barre" style={{ height: `${(s.tonnage / max) * 80}%`, minHeight: s.tonnage ? '4px' : '0' }} />
          </div>
        ))}
      </div>
      <p class="ui-note">12 dernières semaines, la plus récente à droite.</p>
    </section>
  );
}

function VueStatistiques() {
  const poidsCorps = profil.value.poidsCorps;
  const depuis = debutJour(ajouterJours(Date.now(), -27));
  const b = bilanTonnage(series.value, PAR_ID, poidsCorps, depuis);
  const maxMouvement = Math.max(1, ...b.parMouvement.map(([, c]) => c.tonnage));
  return (
    <div class="empile" style={{ gap: '16px' }}>
      {poidsCorps === undefined && (
        <div class="ui-alert" role="note">
          <Icone nom="info" />
          <p class="ui-alert__title">Poids du corps non renseigné</p>
          <p class="ui-alert__description">
            Les pompes, tractions et squats ne comptent dans le tonnage qu’avec votre poids. <a href="#profil">Le renseigner dans Profil</a>.
          </p>
        </div>
      )}
      <div class="deux-colonnes">
        <div class="empile" style={{ gap: '16px' }}>
          <section class="carte" aria-labelledby="titre-quatre-semaines">
            <h2 id="titre-quatre-semaines">4 dernières semaines</h2>
            {b.total.series === 0 ? (
              <p class="ui-note">Aucune série de musculation depuis le {dateCourte(depuis)}.</p>
            ) : (
              <dl class="chiffres-cles">
                <div>
                  <dt>Tonnage</dt>
                  <dd class="chiffres">{kilos(b.total.tonnage)}</dd>
                </div>
                <div>
                  <dt>Séries</dt>
                  <dd class="chiffres">{b.total.series}</dd>
                </div>
                <div>
                  <dt>Répétitions</dt>
                  <dd class="chiffres">{b.total.repetitions.toLocaleString('fr-FR')}</dd>
                </div>
                <div>
                  <dt>Séances</dt>
                  <dd class="chiffres">{b.total.seances}</dd>
                </div>
              </dl>
            )}
          </section>
          <TonnageSemaines poidsCorps={poidsCorps} />
        </div>
        <div class="empile" style={{ gap: '16px' }}>
          <section class="carte" aria-labelledby="titre-par-style">
            <h2 id="titre-par-style">Par style de mouvement</h2>
            {b.parMouvement.length === 0 ? (
              <p class="ui-note">Les styles apparaîtront après vos premières séries.</p>
            ) : (
              <ul class="barres">
                {b.parMouvement.map(([m, c]) => (
                  <BarreDonnee
                    key={m}
                    libelle={LIBELLES_MOUVEMENT[m]}
                    valeur={c.tonnage}
                    max={maxMouvement}
                    texte={c.tonnage ? `${kilos(c.tonnage)} · ${pluriel(c.series, 'série')}` : `${pluriel(c.series, 'série')}, sans tonnage`}
                  />
                ))}
              </ul>
            )}
            <p class="ui-note">4 dernières semaines, séries de travail validées.</p>
          </section>
          {b.parExercice.length > 0 && (
            <section class="section" aria-labelledby="titre-top-exercices">
              <h2 id="titre-top-exercices">Plus gros tonnage</h2>
              <ul class="liste">
                {b.parExercice.slice(0, 5).map(([id, c]) => {
                  const ex = PAR_ID.get(id);
                  return ex ? (
                    <li key={id}>
                      <a class="ligne" href={ancre.progresExercice(id)}>
                        <span class="ligne__texte">
                          <span class="ligne__titre">{ex.nom}</span>
                          <span class="ligne__sous chiffres">{`${kilos(c.tonnage)} · ${pluriel(c.series, 'série')} · ${pluriel(c.repetitions, 'répétition')}`}</span>
                        </span>
                        <Icone nom="droite" />
                      </a>
                    </li>
                  ) : null;
                })}
              </ul>
            </section>
          )}
        </div>
      </div>
      <SeriesParMuscle />
      <VueMuscles />
      <section class="carte" aria-labelledby="titre-calcul-tonnage">
        <h2 id="titre-calcul-tonnage">Comment Fonte compte</h2>
        <p class="ui-note">
          Tonnage = (charges + part du poids du corps soulevée) × répétitions ; deux côtés pour les exercices sur un bras ou une jambe, deux haltères comptent deux fois. Part du poids du corps : pompe 64 %, sur les genoux 49 %, pieds surélevés 70 % (mesures) [48a] ; tractions et dips 95 %, squats et fentes 88 %, mollets 97 % (masse des segments) [48c] ; tractions australiennes et ponts fessiers, estimations de Fonte [48d].
        </p>
        <p class="ui-note">
          Des estimations, utiles pour vous comparer à vous-même : l’amplitude n’est pas comptée et votre poids actuel s’applique à tout l’historique. Les élastiques, les exercices en durée et le gainage ne comptent qu’en séries
          {b.total.nonComptees ? ` (${pluriel(b.total.nonComptees, 'série')} sur 4 semaines)` : ''}.
        </p>
      </section>
    </div>
  );
}

/* ---------- Muscles ---------- */
/** Séries par muscle et par semaine, en moyenne sur 4 semaines, face à la cible et au programme (spec 005). */
function SeriesParMuscle() {
  const prog = programmeActif.value;
  const b = bilanSeriesMuscles(series.value, PAR_ID, prog, Date.now());
  const max = Math.max(REPERES_VOLUME.decroissant + 4, ...b.lignes.map((l) => l.fait));
  const nomMuscles = (diag: string) =>
    b.lignes
      .filter((l) => l.diagnostic === diag)
      .map((l) => LIBELLES_MUSCLE[l.muscle].toLowerCase())
      .join(', ');
  const seances = nomMuscles('seances');
  const programme = b.lignes.filter((l) => l.diagnostic === 'programme');
  const periode = b.semaines === 4 ? '4 semaines' : `${nombre(b.semaines)} semaine${b.semaines >= 2 ? 's' : ''}`;
  return (
    <section class="carte" aria-labelledby="titre-series-muscle">
      <h2 id="titre-series-muscle">Séries par semaine, moyenne sur {periode}</h2>
      {b.vide ? (
        <p class="ui-note">Aucune série de musculation depuis le {dateCourte(b.depuis)}.</p>
      ) : (
        <>
          <p>
            <strong class="chiffres">
              {b.aLaCible} sur {b.lignes.length}
            </strong>{' '}
            muscles à leur cible, à une série près.
          </p>
          <ul class="barres">
            {b.lignes.map((l) => (
              <BarreDonnee
                key={l.muscle}
                libelle={LIBELLES_MUSCLE[l.muscle]}
                valeur={l.fait}
                max={max}
                texte={`${nombre(l.fait)} sur ${l.cible}${l.atteint ? ' · au repère' : l.prevu !== null ? ` · prévu ${nombre(l.prevu)}` : ''}`}
                reperes={[REPERES_VOLUME.minimum, REPERES_VOLUME.croissance, REPERES_VOLUME.decroissant]}
              />
            ))}
          </ul>
          {seances && <p class="ui-note">Prévu par le programme mais pas fait : {seances}. Ce sont des séances manquées ou écourtées.</p>}
          {prog && programme.length > 0 && (
            <p class="ui-note">
              « {prog.nom} » en prévoit moins : {programme.map((l) => `${LIBELLES_MUSCLE[l.muscle].toLowerCase()} (${nombre(l.prevu ?? 0)})`).join(', ')}. Ajoutez un exercice ou une série{' '}
              {prog.origine === 'perso' ? <a href={ancre.modifierProgramme(prog.id)}>dans l’éditeur</a> : <a href={ancre.programme(prog.id)}>en copiant le programme</a>}.
            </p>
          )}
          {!prog && <p class="ui-note">Sans programme actif, Fonte ne peut pas comparer à ce qui est prévu.</p>}
        </>
      )}
      <p class="ui-note">
        Séries de travail validées des 28 derniers jours, par semaine : directes comptées 1, indirectes 0,5. Cibles du programme sur mesure : 10 séries, 6 pour les mollets et l’arrière des épaules, 4 pour les abdominaux [15] [16] [51].
      </p>
    </section>
  );
}

function VueMuscles() {
  const depuis = debutJour(ajouterJours(Date.now(), -6));
  const volume = volumeRealise(series.value, PAR_ID, depuis);
  const v = classer(volume);
  const max = Math.max(REPERES_VOLUME.decroissant + 4, ...v.map(([, n]) => n));
  const semaine = debutSemaine(Date.now());
  return (
    <div class="empile" style={{ gap: '16px' }}>
      <section class="carte" aria-labelledby="titre-carte-volume">
        <h2 id="titre-carte-volume">Volume par muscle, 7 derniers jours</h2>
        {v.length === 0 ? (
          <p class="ui-note">Aucune série de musculation depuis le {dateCourte(depuis)}.</p>
        ) : (
          <>
            <CarteVolume volume={volume} />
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
          </>
        )}
        <p class="ui-note">
          Séries de travail validées : directes comptées 1, indirectes 0,5. Repères : 4 au minimum, 10 et plus pour la prise de muscle, rendements décroissants au-delà de 20 environ [15] [16].
          {v[0] && ` ${LIBELLES_MUSCLE[v[0][0]]} : ${TEXTES_VOLUME[lireVolume(v[0][1])].toLowerCase()}`}
        </p>
      </section>
      <p class="ui-note">Semaine commencée le {dateLongue(semaine)}.</p>
    </div>
  );
}

const VUES = [
  { id: 'historique', nom: 'Historique', icone: 'calendrier' },
  { id: 'exercices', nom: 'Exercices', icone: 'courbe' },
  { id: 'statistiques', nom: 'Statistiques', icone: 'cible' },
] as const;

export function Progres({ route }: { route: RouteProgres }) {
  if (route.seance) return <DetailSeance key={route.seance} id={route.seance} />;
  if (route.exercice) return <DetailExercice id={route.exercice} />;
  const vue = route.vue ?? 'historique';
  return (
    <section class="vue">
      <header class="entete entete--ligne">
        <h1 tabIndex={-1}>Progrès</h1>
        <nav class="ui-tabs" aria-label="Vues des progrès">
          {VUES.map((v) => (
            <a key={v.id} class={`ui-tabs__trigger${vue === v.id ? ' est-actif' : ''}`} href={v.id === 'historique' ? '#progres' : `#progres/${v.id}`} aria-current={vue === v.id ? 'page' : undefined}>
              <Icone nom={v.icone} classe="petite" />
              {v.nom}
            </a>
          ))}
        </nav>
      </header>
      {vue === 'historique' && (
        <div class="deux-colonnes">
          <div class="empile" style={{ gap: '16px' }}>
            <Calendrier />
            <Regularite />
          </div>
          <ListeSeances />
        </div>
      )}
      {vue === 'exercices' && <VueExercices />}
      {vue === 'statistiques' && <VueStatistiques />}
    </section>
  );
}
