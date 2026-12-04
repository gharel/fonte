import { useState } from 'preact/hooks';
import { annoncer } from '../app/annonces';
import { datesEntrainement, PAR_ID, profil, programmeActif, programmes, seanceEnCours, seancesFinies } from '../app/etat';
import { Icone } from '../app/icones';
import { aller, ancre } from '../app/routage';
import { demarrerDuProgramme, demarrerGuidee, lignesDuModele } from '../app/seance-etat';
import { dateLongue, debutSemaine, joursSemaine, memeJour, NOMS_JOURS_COURTS, semainesTenues } from '../domaine/calendrier';
import { dureeSeance } from '../domaine/generateur';
import { minutesProposees, raccourcirSeance } from '../domaine/seance-courte';
import { pluriel } from '../domaine/texte';

const JOUR = 86_400_000;

function ProchaineSeance() {
  const prog = programmeActif.value;
  const [occupe, setOccupe] = useState(false);
  const [temps, setTemps] = useState<number | null>(null);
  if (!prog)
    return (
      <section class="carte carte--accent" aria-labelledby="titre-prochaine">
        <div class="carte__entete">
          <div class="empile" style={{ gap: '4px' }}>
            <h2 id="titre-prochaine">Choisissez un programme</h2>
            <p class="ui-note">Fonte vous en propose onze, du corps entier sans matériel à la calisthénie avancée ; chacun s’adapte à votre matériel et à votre santé.</p>
          </div>
        </div>
        <div class="actions">
          <a class="ui-btn" href="#programmes">
            <Icone nom="programme" />
            Voir les programmes
          </a>
        </div>
      </section>
    );
  const i = Math.min(profil.value.prochaineSeance ?? 0, prog.seances.length - 1);
  const prevu = prog.seances[i];
  if (!prevu) return null;
  // Échauffement et retour au calme comptés seulement s’ils sont prévus dans les réglages.
  const r = profil.value.reglages;
  const effectif = { ...prevu, echauffement: r.echauffementAuto ? prevu.echauffement : 'aucun', etirements: r.etirementsAuto ? prevu.etirements : 'aucun' } as const;
  const complete = dureeSeance(effectif, PAR_ID, r);
  const proposes = minutesProposees(complete);
  const courte = temps !== null && proposes.includes(temps) ? raccourcirSeance(effectif, temps, PAR_ID, r) : null;
  const modele = courte ? courte.modele : prevu;
  const lignes = lignesDuModele(modele);
  const remplaces = lignes.filter((l) => l.remplaceDe).length;
  const noms = lignes.map((l) => PAR_ID.get(l.exerciceId)?.nom ?? l.exerciceId);
  const retires = courte ? courte.retires.map((cle) => PAR_ID.get(prevu.exercices.find((l) => l.cle === cle)?.exerciceId ?? '')?.nom ?? cle) : [];
  return (
    <section class="carte carte--accent" aria-labelledby="titre-prochaine">
      <div class="carte__entete">
        <div class="empile" style={{ gap: '4px' }}>
          <p class="surtitre">Prochaine séance · {prog.nom}</p>
          <h2 id="titre-prochaine">{modele.nom}</h2>
          <p class="ui-note">
            {pluriel(lignes.length, 'exercice')} · environ {courte ? courte.minutes : complete} min
          </p>
        </div>
      </div>
      {proposes.length > 0 && (
        <fieldset class="champ-groupe">
          <legend class="ui-label">Temps disponible aujourd’hui</legend>
          <div class="ui-tabs ui-tabs--block ui-tabs--serre">
            <button type="button" class="ui-tabs__trigger" aria-pressed={!courte} onClick={() => setTemps(null)}>
              Complète
            </button>
            {proposes.map((m) => (
              <button key={m} type="button" class="ui-tabs__trigger chiffres" aria-pressed={courte !== null && temps === m} aria-label={`${m} minutes`} onClick={() => setTemps(m)}>
                {m} min
              </button>
            ))}
          </div>
        </fieldset>
      )}
      <ul class="consignes" style={{ listStyle: 'disc' }}>
        {noms.slice(0, 5).map((n, k) => (
          <li key={k}>{n}</li>
        ))}
        {noms.length > 5 && <li>et {pluriel(noms.length - 5, 'autre')}</li>}
      </ul>
      {courte && (
        <p class="ui-note">
          {retires.length > 0 ? `Retirés aujourd’hui : ${retires.join(', ')}. ` : ''}
          {courte.modele.exercices.some((l) => l.superset) && 'Exercices enchaînés par paires, repos après la paire. '}
          {courte.depasse ? `Même ainsi, environ ${courte.minutes} min : au-delà des ${temps} min. ` : ''}
          Le programme ne change pas [23] [51].
        </p>
      )}
      {remplaces > 0 && (
        <p class="encart encart--info">
          <Icone nom="echanger" />
          <span>{remplaces === 1 ? 'Un exercice est remplacé' : `${remplaces} exercices sont remplacés`} pour tenir compte de votre santé.</span>
        </p>
      )}
      <div class="actions">
        <button
          type="button"
          class="ui-btn ui-btn--lg"
          disabled={occupe || seanceEnCours.value !== undefined}
          onClick={async () => {
            setOccupe(true);
            await demarrerDuProgramme(prog, modele);
            aller('#seance');
          }}
        >
          <Icone nom="lecture" />
          Démarrer
        </button>
        <a class="ui-btn ui-btn--outline ui-btn--lg" href={ancre.programme(prog.id)}>
          Voir le programme
        </a>
      </div>
    </section>
  );
}

function Semaine() {
  const maintenant = Date.now();
  const dates = datesEntrainement.value;
  const jours = joursSemaine(maintenant);
  const cetteSemaine = dates.filter((d) => d >= debutSemaine(maintenant)).length;
  const objectif = profil.value.seancesParSemaine;
  const tenues = semainesTenues(dates, objectif, maintenant);
  return (
    <section class="carte" aria-labelledby="titre-semaine">
      <div class="carte__entete">
        <h2 id="titre-semaine">Cette semaine</h2>
        <span class="chiffres attenue petit">
          {cetteSemaine} sur {objectif}
        </span>
      </div>
      <ol class="semaine">
        {jours.map((j, k) => {
          const fait = dates.some((d) => memeJour(d, j));
          const aujourdhui = memeJour(j, maintenant);
          const nom = new Date(j).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric' });
          return (
            <li key={j}>
              <span aria-hidden="true">{NOMS_JOURS_COURTS[k]}</span>
              <span class={`jour${fait ? ' fait' : ''}${aujourdhui ? ' aujourdhui' : ''}`} aria-label={`${nom}${fait ? ', séance faite' : ''}${aujourdhui ? ', aujourd’hui' : ''}`}>
                {new Date(j).getDate()}
              </span>
            </li>
          );
        })}
      </ol>
      <p class="ui-note">
        {tenues >= 2
          ? `${tenues} semaines d’affilée à votre rythme.`
          : `Repère de l’OMS : renforcer tous les grands groupes musculaires au moins deux fois par semaine.`}
      </p>
    </section>
  );
}

function Raccourcis() {
  const mobilite = programmes.value.find((p) => p.id === 'mobilite');
  const lancer = async (f: () => Promise<unknown>) => {
    if (seanceEnCours.value) {
      annoncer('Une séance est déjà en cours : terminez-la ou abandonnez-la d’abord.');
      aller('#seance');
      return;
    }
    await f();
    aller('#seance');
  };
  return (
    <section class="section" aria-labelledby="titre-raccourcis">
      <h2 id="titre-raccourcis">Raccourcis</h2>
      <div class="grille-2 large">
        <button type="button" class="tuile" onClick={() => void lancer(() => demarrerGuidee('echauffement'))}>
          <Icone nom="flamme" />
          <span class="tuile__titre">Échauffement seul</span>
          <span class="tuile__sous">5 à 8 min, guidé</span>
        </button>
        <button
          type="button"
          class="tuile"
          onClick={() => {
            const m = mobilite?.seances[0];
            if (mobilite && m) void lancer(() => demarrerDuProgramme(mobilite, m));
          }}
        >
          <Icone nom="rotation" />
          <span class="tuile__titre">Mobilité 10 min</span>
          <span class="tuile__sous">Colonne, hanches, épaules</span>
        </button>
        <button type="button" class="tuile" onClick={() => void lancer(() => demarrerGuidee('etirements'))}>
          <Icone nom="etirement" />
          <span class="tuile__titre">Étirements</span>
          <span class="tuile__sous">Corps entier, 2 × 30 s</span>
        </button>
        <button type="button" class="tuile" onClick={() => void lancer(() => demarrerGuidee('libre'))}>
          <Icone nom="plus" />
          <span class="tuile__titre">Séance libre</span>
          <span class="tuile__sous">Vos exercices, à la volée</span>
        </button>
      </div>
    </section>
  );
}

function RappelSauvegarde() {
  const derniere = profil.value.derniereSauvegarde;
  const nb = seancesFinies.value.length;
  if (nb < 3 || (derniere && Date.now() - derniere < 30 * JOUR)) return null;
  return (
    <p class="encart encart--info">
      <Icone nom="telecharger" />
      <span>
        {derniere ? 'Dernière sauvegarde il y a plus de 30 jours.' : 'Vos séances ne sont que sur cet appareil.'}{' '}
        <a href="#profil/sauvegarde">Exporter une sauvegarde</a>
      </span>
    </p>
  );
}

export function Aujourdhui() {
  const enCours = seanceEnCours.value;
  return (
    <section class="vue">
      <header class="entete">
        <p class="surtitre">{dateLongue(Date.now()).replace(/^./, (c) => c.toUpperCase())}</p>
        <h1 tabIndex={-1}>Aujourd’hui</h1>
      </header>
      {enCours && (
        <a class="carte carte--accent" href="#seance">
          <div class="carte__entete">
            <div class="empile" style={{ gap: '4px' }}>
              <p class="surtitre">Séance en cours</p>
              <h2>{enCours.nom}</h2>
            </div>
            <span class="ui-btn">
              <Icone nom="lecture" />
              Reprendre
            </span>
          </div>
        </a>
      )}
      <div class="deux-colonnes">
        <ProchaineSeance />
        <Semaine />
      </div>
      <Raccourcis />
      <RappelSauvegarde />
    </section>
  );
}
