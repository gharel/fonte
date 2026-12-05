// Programmes fournis (docs/PLAN.md § 8.1). Fourchettes et repos : [18a] [18b] [19a] [19b] ; volume : [15] [16] [23].
// Règle commune : 3 séries par exercice ; poly-articulaires en charges lourdes (6-12), isolation et élastiques en
// charges légères (12-20) ; autour de 10 séries par muscle et par semaine pour les programmes de prise de muscle ;
// supersets de muscles différents pour tenir dans le temps. Exceptions dites dans la description du programme
// (excentriques, gestes techniques, gainage en durée, programmes santé).
import { regleParDefaut } from '../domaine/progression';
import type { ExerciceModele, Programme, SeanceModele } from '../domaine/modele';
import { PAR_ID } from './exercices';

type Ligne = [exerciceId: string, series: number, bas: number, haut: number, options?: { superset?: string; rir?: number; repos?: number }];

function seance(programme: string, id: string, nom: string, lignes: Ligne[], options: Partial<Pick<SeanceModele, 'echauffement' | 'etirements'>> = {}): SeanceModele {
  const exercices: ExerciceModele[] = lignes.map(([exerciceId, series, bas, haut, o = {}], i) => {
    const ex = PAR_ID.get(exerciceId);
    if (!ex) throw new Error(`Programme ${programme} : exercice inconnu ${exerciceId}`);
    const ligne: ExerciceModele = {
      cle: `${id}-${i + 1}`,
      exerciceId,
      series,
      repetitions: [bas, haut],
      rir: o.rir ?? (ex.type === 'force' ? 2 : 1),
      progression: regleParDefaut(ex),
    };
    if (o.superset) ligne.superset = o.superset;
    if (o.repos !== undefined) ligne.repos = o.repos;
    return ligne;
  });
  return { id, nom, exercices, echauffement: options.echauffement ?? 'auto', etirements: options.etirements ?? 'auto' };
}

/** Charges lourdes : 6 à 12 répétitions. */
const L = [6, 12] as const;
/** Charges légères : 12 à 20 répétitions. */
const G = [12, 20] as const;

export const PROGRAMMES_FOURNIS: Programme[] = [
  {
    id: 'etirements-dos-hanches',
    nom: 'Étirements dos et hanches, 10 minutes',
    description:
      'Dix minutes, tous les jours si vous le souhaitez : bas du dos, fessiers, fléchisseurs de hanche, ischio-jambiers et adducteurs. Chaque position se tient 30 à 45 secondes par côté, sans douleur ; un étirement entretient la souplesse mais ne prévient pas les blessures.',
    origine: 'fourni',
    parSemaine: 7,
    duree: 10,
    niveau: 1,
    materielTexte: 'Aucun (un tapis suffit)',
    sources: ['A12', '29'],
    seances: [
      seance(
        'etirements-dos-hanches',
        'edh',
        'Dos et hanches 10 minutes',
        [
          ['cat-camel', 1, 8, 10, { repos: 0 }],
          ['etirement-dos-enfant', 1, 30, 45, { repos: 0 }],
          ['rotation-lombaire-allonge', 1, 30, 45, { repos: 0 }],
          ['etirement-fessiers-figure-4', 1, 30, 45, { repos: 0 }],
          ['etirement-psoas-fente', 1, 30, 45, { repos: 0 }],
          ['etirement-ischio-jambiers', 1, 30, 45, { repos: 0 }],
          ['etirement-adducteurs-papillon', 1, 30, 45, { repos: 0 }],
        ],
        { echauffement: 'aucun', etirements: 'aucun' },
      ),
    ],
  },
  {
    id: 'full-body',
    nom: 'Full body, 45 minutes',
    description:
      'Tout le corps en une séance de 45 minutes, deux ou trois fois par semaine : les exercices les mieux notés de la tier list (S et A) aux haltères et au banc, enchaînés par deux. 3 séries par exercice, lourdes (6 à 12 répétitions) pour les mouvements de base, légères (12 à 20) pour l’isolation ; à trois séances, chaque grand muscle reçoit autour de 10 séries par semaine.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 45,
    niveau: 1,
    materielTexte: 'Haltères, banc',
    sources: ['15', '16', '17', '18a', '23'],
    seances: [
      seance('full-body', 'fb', 'Full body 45 minutes', [
        ['goblet-squat', 3, ...L, { superset: 'A' }],
        ['rowing-unilateral-haltere', 3, ...L, { superset: 'A' }],
        ['developpe-couche-halteres', 3, ...L, { superset: 'B' }],
        ['souleve-terre-roumain-halteres', 3, ...L, { superset: 'B' }],
        ['extension-triceps-nuque-haltere', 3, ...G, { superset: 'C' }],
        ['curl-pupitre-haltere', 3, ...G, { superset: 'C' }],
      ]),
    ],
  },
  {
    id: 'half-body',
    nom: 'Half body, haut et bas, 30 minutes',
    description:
      'Deux séances de 30 minutes, haut du corps puis bas du corps, à alterner quatre fois par semaine : chaque muscle est travaillé deux fois. Exercices S et A de la tier list aux haltères, 3 séries, en supersets de muscles différents.',
    origine: 'fourni',
    parSemaine: 4,
    duree: 30,
    niveau: 1,
    materielTexte: 'Haltères, banc',
    sources: ['15', '16', '18a', '23', '50'],
    seances: [
      seance('half-body', 'hb-haut', 'Half body haut', [
        ['developpe-couche-halteres', 3, ...L, { superset: 'A' }],
        ['rowing-unilateral-haltere', 3, ...L, { superset: 'A' }],
        ['extension-triceps-nuque-haltere', 3, ...G, { superset: 'B' }],
        ['curl-pupitre-haltere', 3, ...G, { superset: 'B' }],
      ]),
      seance('half-body', 'hb-bas', 'Half body bas', [
        ['goblet-squat', 3, ...L, { superset: 'A' }],
        ['mollets-debout-haltere', 3, ...G, { superset: 'A' }],
        ['souleve-terre-roumain-halteres', 3, ...L, { superset: 'B' }],
        ['dead-bug', 3, 8, 12, { superset: 'B' }],
      ]),
    ],
  },
  {
    id: 'ppl',
    nom: 'Push, Pull, Legs, 30 minutes',
    description:
      'Trois séances de 30 minutes : pousser (pectoraux, épaules, triceps), tirer (dos, biceps, avec gainage et épaules en superset), jambes (avec adducteurs et mollets). En rotation, trois à six fois par semaine ; à six séances, chaque muscle est travaillé deux fois. Exercices S et A de la tier list, 3 séries.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 30,
    niveau: 2,
    materielTexte: 'Haltères, banc, barre de traction',
    sources: ['15', '16', '18a', '23', '50'],
    seances: [
      seance('ppl', 'ppl-push', 'Push', [
        ['developpe-couche-halteres', 3, ...L, { superset: 'A' }],
        ['elevation-laterale-penchee-haltere', 3, ...G, { superset: 'A' }],
        ['extension-triceps-nuque-haltere', 3, ...G, { superset: 'B' }],
        ['ecarte-halteres', 3, ...G, { superset: 'B' }],
      ]),
      seance('ppl', 'ppl-pull', 'Pull', [
        ['traction-pronation', 3, ...L, { superset: 'A' }],
        ['dead-bug', 3, 8, 12, { superset: 'A' }],
        ['rowing-unilateral-haltere', 3, ...L, { superset: 'B' }],
        ['elevation-laterale-penchee-haltere', 3, ...G, { superset: 'B' }],
      ]),
      seance('ppl', 'ppl-legs', 'Legs', [
        ['fente-bulgare-halteres', 3, ...L, { superset: 'A' }],
        ['mollets-debout-haltere', 3, ...G, { superset: 'A' }],
        ['souleve-terre-roumain-halteres', 3, ...L, { superset: 'B' }],
        ['copenhague', 3, 20, 30, { superset: 'B' }],
      ]),
    ],
  },
  {
    id: 'calisthenie',
    nom: 'Calisthénie, 45 minutes',
    description:
      'Deux séances de 45 minutes au poids du corps, A et B en alternance, trois fois par semaine : tractions et dips, pompes en déficit, fentes et squats sur une jambe, en supersets tirer et jambes ou pousser. Pour qui fait déjà quelques tractions ; 3 séries de 6 à 12, et une variante plus difficile quand les trois séries atteignent 12.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 45,
    niveau: 2,
    materielTexte: 'Barre de traction, barres de dips ou deux chaises solides',
    sources: ['24c', '23', '20a', '15'],
    seances: [
      seance('calisthenie', 'cal-a', 'Calisthénie A', [
        ['traction-pronation', 3, ...L, { superset: 'A', repos: 90 }],
        ['fente-bulgare', 3, ...L, { superset: 'A', repos: 90 }],
        ['dips-barres', 3, ...L, { superset: 'B', repos: 90 }],
        ['glissade-ischio', 3, ...L, { superset: 'B', repos: 90 }],
        ['traction-australienne', 3, ...L, { superset: 'C', repos: 90 }],
        ['mollets-marche-unilateral', 3, ...G, { superset: 'C', repos: 90 }],
        ['dead-bug', 3, 8, 12, { repos: 60 }],
      ]),
      seance('calisthenie', 'cal-b', 'Calisthénie B', [
        ['traction-supination', 3, ...L, { superset: 'A', repos: 90 }],
        ['pistol-squat-assiste', 3, ...L, { superset: 'A', repos: 90 }],
        ['pompe-deficit', 3, ...L, { superset: 'B', repos: 90 }],
        ['nordic-inverse', 3, ...L, { superset: 'B', repos: 90 }],
        ['traction-australienne-pieds-sureleves', 3, ...L, { superset: 'C', repos: 90 }],
        ['pike-push-up', 3, ...L, { superset: 'C', repos: 90 }],
        ['copenhague', 3, 20, 30, { repos: 60 }],
      ]),
    ],
  },
  {
    id: 'mobilite',
    nom: 'Mobilité, 20 minutes',
    description:
      'Vingt minutes pour la colonne, les hanches, les épaules et les chevilles, deux ou trois fois par semaine ou les jours sans renforcement. La force travaillée en grande amplitude améliore aussi la souplesse ; ces mouvements entretiennent l’aisance au quotidien.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 20,
    niveau: 1,
    materielTexte: 'Aucun',
    sources: ['29', 'A12'],
    seances: [
      seance(
        'mobilite',
        'mob',
        'Mobilité 20 minutes',
        [
          ['cat-camel', 1, 8, 10, { repos: 0 }],
          ['rotations-thoraciques-quadrupedie', 1, 6, 8, { repos: 0 }],
          ['worlds-greatest-stretch', 1, 4, 6, { repos: 0 }],
          ['cercles-hanches', 1, 6, 8, { repos: 0 }],
          ['hanches-90-90', 1, 5, 8, { repos: 0 }],
          ['livre-ouvert', 1, 6, 10, { repos: 0 }],
          ['genou-au-mur', 1, 8, 12, { repos: 0 }],
          ['glissements-muraux', 1, 8, 12, { repos: 0 }],
          ['squat-profond-tenu', 1, 30, 60, { repos: 0 }],
          ['etirement-psoas-fente', 1, 30, 45, { repos: 0 }],
          ['etirement-pigeon', 1, 30, 45, { repos: 0 }],
          ['etirement-pectoraux-porte', 1, 30, 45, { repos: 0 }],
        ],
        { echauffement: 'aucun', etirements: 'aucun' },
      ),
    ],
  },
];

export const PROGRAMME_FOURNI: ReadonlyMap<string, Programme> = new Map(PROGRAMMES_FOURNIS.map((p) => [p.id, p]));
