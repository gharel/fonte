// Programme sur mesure (docs/specs/003-programme-sur-mesure.md) : quelques réponses, un aperçu en direct, puis l’enregistrement.
import { useMemo, useState } from 'preact/hooks';
import { annoncer } from '../app/annonces';
import { BarreDonnee, Compteur, Retour } from '../app/composants';
import { contexte, enregistrerProgramme, EXERCICES, majProfil, profil } from '../app/etat';
import { Icone } from '../app/icones';
import { aller, ancre } from '../app/routage';
import {
  conseillerType,
  DETAILS_TYPE_PROGRAMME,
  FOURCHETTES,
  LIBELLES_TYPE_PROGRAMME,
  MINUTES_POSSIBLES,
  raisonIndisponible,
  TYPES_PROGRAMME,
  type StyleCharges,
  type TypeProgramme,
} from '../domaine/generateur';
import { LIBELLES_MUSCLE } from '../domaine/libelles';
import { nouvelId } from '../domaine/modele';
import { dureeLongue, nombre, pluriel } from '../domaine/texte';
import { REPERES_VOLUME } from '../domaine/volume';
import { LigneModele } from './Programmes';

const CHARGES: { id: StyleCharges; titre: string; detail: string }[] = [
  { id: 'lourdes', titre: 'Lourdes', detail: 'Plus de force, des séries plus courtes.' },
  { id: 'legeres', titre: 'Légères', detail: 'Autant de muscle si vous finissez près de l’échec, moins de charge sur les articulations.' },
];

const POURQUOI: Record<TypeProgramme, string> = {
  full: 'Chaque muscle travaille à chaque séance : le plus simple, conseillé aux débutants [50].',
  half: 'Chaque muscle revient deux fois par semaine dès 4 séances, avec des séances plus courtes [50].',
  ppl: 'Des séances par famille de mouvements ; chaque muscle revient deux fois par semaine à 6 séances.',
  split: 'Plus de séries par muscle et par séance, chaque muscle une fois par semaine ; l’usage des pratiquants avancés [50].',
};

const pourcent = (x: number) => `${Math.round(x * 100)}\u00a0%`;

export function SurMesure() {
  const p = profil.value;
  const [niveau, setNiveau] = useState<1 | 2 | 3>(p.niveau);
  const [seances, setSeances] = useState(Math.min(6, Math.max(1, p.seancesParSemaine)));
  const [minutes, setMinutes] = useState(45);
  const [charges, setCharges] = useState<StyleCharges>('lourdes');
  const [choix, setChoix] = useState<TypeProgramme | null>(null);
  const [activer, setActiver] = useState(true);
  const [id] = useState(() => nouvelId());
  const ctx = contexte.value;
  const conseil = useMemo(
    () => conseillerType({ niveau, seances, minutes, charges }, EXERCICES, ctx, p.reglages, { id, maintenant: 0 }),
    [niveau, seances, minutes, charges, ctx, p.reglages, id],
  );
  const conseille = conseil.conseille;
  const choisi = conseil.types.find((t) => t.type === choix) ?? conseil.types.find((t) => t.type === conseille);
  if (!choisi) throw new Error('aucun type ouvert');
  const type = choisi.type;
  const r = choisi.resultat;
  const maxVolume = Math.max(REPERES_VOLUME.decroissant + 4, ...r.volume.map((v) => v.series));

  const enregistrer = async () => {
    const programme = { ...r.programme, creeLe: Date.now() };
    await enregistrerProgramme(programme);
    if (activer) await majProfil({ programmeActif: programme.id, prochaineSeance: 0, seancesParSemaine: seances });
    annoncer(activer ? `« ${programme.nom} » est votre programme.` : 'Programme enregistré dans Mes programmes.');
    aller(ancre.programme(programme.id));
  };

  return (
    <section class="vue vue--etroite">
      <Retour href="#programmes">Programmes</Retour>
      <header class="entete">
        <h1 tabIndex={-1}>Programme sur mesure</h1>
        <p class="ui-note">
          Quatre réponses : Fonte compose le programme le plus court qui reste équilibré, avec votre matériel et votre santé. 3 séries par exercice, autour de 10 séries par muscle et par semaine [15] [51], les exercices les mieux notés de la tier list. Le type conseillé dépend de votre expérience, de vos séances et de votre temps.
        </p>
      </header>

      <div class="carte empile">
        <div class="ui-field">
          <label class="ui-label" for="sm-niveau">
            Expérience
          </label>
          <select id="sm-niveau" class="ui-select" value={String(niveau)} onChange={(e) => setNiveau(Number(e.currentTarget.value) as 1 | 2 | 3)}>
            <option value="1">Débutant : moins de 6 mois de pratique régulière</option>
            <option value="2">Intermédiaire : 6 mois à 2 ans</option>
            <option value="3">Avancé : plus de 2 ans</option>
          </select>
        </div>
        <div class="reglage" style={{ padding: 0 }}>
          <span>
            Séances par semaine
            <small>Ce que vous pouvez tenir dans la durée.</small>
          </span>
          <Compteur libelle="Séances par semaine" valeur={seances} min={1} max={6} onChange={setSeances} />
        </div>
        <fieldset class="champ-groupe">
          <legend class="ui-label">Temps par séance, en minutes</legend>
          <div class="ui-tabs ui-tabs--block ui-tabs--serre">
            {MINUTES_POSSIBLES.map((m) => (
              <button key={m} type="button" class="ui-tabs__trigger chiffres" aria-pressed={minutes === m} aria-label={`${m} minutes`} onClick={() => setMinutes(m)}>
                {m}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset class="champ-groupe">
          <legend class="ui-label">Charges</legend>
          <div class="choix">
            {CHARGES.map((c) => (
              <button key={c.id} type="button" aria-pressed={charges === c.id} onClick={() => setCharges(c.id)}>
                <span class="choix__titre">
                  {charges === c.id && <Icone nom="coche" classe="petite" />}
                  {c.titre}
                  <span class="chiffres attenue">
                    {FOURCHETTES[c.id][0]} à {FOURCHETTES[c.id][1]} répétitions
                  </span>
                </span>
                <span class="choix__detail">{c.detail}</span>
              </button>
            ))}
          </div>
          <p class="ui-note">Même prise de muscle dans les deux cas, la force progresse un peu plus en lourd [18a] [18b].</p>
        </fieldset>
      </div>

      <section class="section" aria-labelledby="titre-type">
        <h2 id="titre-type">Type de programme</h2>
        <div class="choix" role="group" aria-labelledby="titre-type">
          {TYPES_PROGRAMME.map((t) => {
            const raison = raisonIndisponible(t, niveau, seances);
            const comparaison = conseil.types.find((x) => x.type === t);
            return (
              <button key={t} type="button" aria-pressed={type === t} disabled={!comparaison} onClick={() => setChoix(t)}>
                <span class="choix__titre">
                  {type === t && <Icone nom="coche" classe="petite" />}
                  {LIBELLES_TYPE_PROGRAMME[t]}
                  {t === conseille && <span class="etiquette">Conseillé</span>}
                </span>
                <span class="choix__detail">{raison ?? DETAILS_TYPE_PROGRAMME[t]}</span>
                {comparaison && (
                  <span class="choix__detail chiffres">
                    {pourcent(comparaison.couverture)} des séries visées · environ {dureeLongue(comparaison.minutesSemaine * 60_000)} par semaine
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p class="ui-note">
          <strong>Conseillé : {LIBELLES_TYPE_PROGRAMME[conseille].toLowerCase()}.</strong> {conseil.pourquoi}
        </p>
        <p class="ui-note">
          {type !== conseille && `${POURQUOI[type]} `}À volume égal, split et corps entier donnent les mêmes résultats [49] ; la fréquence compte surtout pour la force [16]. Le bon type est celui que vous tiendrez.
        </p>
      </section>

      <section class="section" aria-labelledby="titre-apercu">
        <h2 id="titre-apercu">Votre programme</h2>
        <p class="ui-note">
          {r.programme.nom} · {pluriel(seances, 'séance')} par semaine · {r.programme.materielTexte}
        </p>
        {r.messages.map((m) => (
          <div key={m} class="ui-alert" role="note">
            <Icone nom="info" />
            <p class="ui-alert__description">{m}</p>
          </div>
        ))}
        <div class="grille">
          {r.programme.seances.map((s, i) => (
            <section key={s.id} class="carte" aria-labelledby={`titre-sm-${s.id}`}>
              <div class="carte__entete">
                <h3 id={`titre-sm-${s.id}`} class="carte__titre">
                  {s.nom}
                </h3>
                <span class="etiquette chiffres">environ {r.durees[i]?.minutes ?? minutes} min</span>
              </div>
              <ol class="liste">
                {s.exercices.map((l) => (
                  <LigneModele key={l.cle} l={l} />
                ))}
              </ol>
            </section>
          ))}
        </div>
        <section class="carte" aria-labelledby="titre-sm-volume">
          <h3 id="titre-sm-volume" class="carte__titre">
            Séries par muscle et par semaine
          </h3>
          <ul class="barres">
            {r.volume.map((v) => (
              <BarreDonnee
                key={v.muscle}
                libelle={LIBELLES_MUSCLE[v.muscle]}
                valeur={v.series}
                max={maxVolume}
                texte={`${nombre(v.series)} sur ${v.cible}`}
                reperes={[REPERES_VOLUME.minimum, REPERES_VOLUME.croissance, REPERES_VOLUME.decroissant]}
              />
            ))}
          </ul>
          <p class="ui-note">Directes comptées 1, indirectes 0,5. Repères tracés : 4, 10 et 20 séries [15] [16].</p>
        </section>
      </section>

      <div class="carte empile">
        <label class="case">
          <input type="checkbox" checked={activer} onChange={(e) => setActiver(e.currentTarget.checked)} />
          En faire mon programme actif
        </label>
        <div class="actions">
          <button type="button" class="ui-btn" onClick={() => void enregistrer()}>
            <Icone nom="coche" />
            Enregistrer ce programme
          </button>
        </div>
        <p class="ui-note">Il rejoint Mes programmes : séances, exercices et séries restent modifiables.</p>
      </div>
    </section>
  );
}
