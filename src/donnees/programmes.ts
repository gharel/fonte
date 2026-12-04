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
    id: 'decouverte',
    nom: 'Découverte, corps entier',
    description:
      'Deux séances courtes par semaine, sans matériel, pour apprendre les mouvements de base et atteindre le repère de l’OMS : renforcer tous les grands groupes musculaires au moins deux fois par semaine. 3 séries par exercice, enchaînées par deux.',
    origine: 'fourni',
    parSemaine: 2,
    duree: 35,
    niveau: 1,
    materielTexte: 'Aucun (une chaise et un mur suffisent)',
    sources: ['26a', '26b', '23'],
    seances: [
      seance('decouverte', 'decouverte-a', 'Séance A', [
        ['squat-poids-du-corps', 3, ...G, { superset: 'A' }],
        ['pompe-inclinee', 3, ...L, { superset: 'A' }],
        ['pont-fessier', 3, ...G, { superset: 'B' }],
        ['superman', 3, 8, 12, { superset: 'B' }],
        ['dead-bug', 3, 6, 10],
      ]),
      seance('decouverte', 'decouverte-b', 'Séance B', [
        ['fente-arriere', 3, ...L, { superset: 'A' }],
        ['pompe-genoux', 3, ...L, { superset: 'A' }],
        ['assis-debout-chaise', 3, ...G, { superset: 'B' }],
        ['bird-dog', 3, 6, 10, { superset: 'B' }],
        ['gainage-lateral-genoux', 3, 20, 30],
      ]),
    ],
  },
  {
    id: 'poids-du-corps',
    nom: 'Poids du corps, progressions',
    description:
      'Trois séances par semaine en paires tirer et pousser ou jambes, enchaînées en superset : environ 10 séries par semaine pour les grands muscles. Chaque exercice progresse par variantes : quand les trois séries atteignent 12 répétitions, Fonte propose la variante plus difficile.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 45,
    niveau: 2,
    materielTexte: 'Barre de traction, barres de dips ou deux chaises solides',
    sources: ['24c', '23', '20a', '15'],
    seances: [
      seance('poids-du-corps', 'pdc-a', 'Séance complète', [
        ['traction-pronation', 3, ...L, { superset: 'A', repos: 90 }],
        ['fente-bulgare', 3, ...L, { superset: 'A', repos: 90 }],
        ['dips-barres', 3, ...L, { superset: 'B', repos: 90 }],
        ['glissade-ischio', 3, ...L, { superset: 'B', repos: 90 }],
        ['traction-australienne', 3, ...L, { superset: 'C', repos: 90 }],
        ['pike-push-up', 3, ...L, { superset: 'C', repos: 90 }],
        ['hollow-body', 3, 15, 30, { repos: 60 }],
      ]),
    ],
  },
  {
    id: 'halteres-banc',
    nom: 'Haltères et banc, corps entier A et B',
    description:
      'Trois séances par semaine en alternant A et B : chaque muscle est travaillé deux fois par semaine, autour de 10 séries hebdomadaires. 3 séries par exercice, lourdes (6 à 12 répétitions) pour les mouvements de base, légères (12 à 20) pour l’isolation, enchaînée par deux. Les exercices choisis chargent les muscles en position étirée.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 60,
    niveau: 1,
    materielTexte: 'Haltères, banc (inclinable si possible)',
    sources: ['15', '16', '17', '18a', '1', '2'],
    seances: [
      seance('halteres-banc', 'hb-a', 'Séance A', [
        ['goblet-squat', 3, ...L],
        ['developpe-couche-halteres', 3, ...L],
        ['rowing-unilateral-haltere', 3, ...L],
        ['souleve-terre-roumain-halteres', 3, ...L, { superset: 'A' }],
        ['elevations-laterales-halteres', 3, ...G, { superset: 'A' }],
        ['extension-triceps-nuque-haltere', 3, ...G, { superset: 'B' }],
        ['curl-incline-halteres', 3, ...G, { superset: 'B' }],
      ]),
      seance('halteres-banc', 'hb-b', 'Séance B', [
        ['fente-bulgare-halteres', 3, ...L],
        ['developpe-incline-halteres', 3, ...L],
        ['rowing-buste-penche-halteres', 3, ...L, { superset: 'A' }],
        ['leg-curl-haltere', 3, ...G, { superset: 'A' }],
        ['hip-thrust-haltere', 3, ...L],
        ['elevations-laterales-halteres', 3, ...G, { superset: 'B' }],
        ['mollets-debout-haltere', 3, ...G, { superset: 'B' }],
      ]),
    ],
  },
  {
    id: 'haut-bas',
    nom: 'Haut et bas du corps',
    description:
      'Quatre séances par semaine : deux pour le haut du corps, deux pour le bas. Chaque muscle est travaillé deux fois, autour de 10 séries par semaine. 3 séries par exercice : lourdes (6 à 12) pour les mouvements de base, légères (12 à 20) pour l’isolation, en supersets.',
    origine: 'fourni',
    parSemaine: 4,
    duree: 55,
    niveau: 2,
    materielTexte: 'Haltères, banc, barre de traction',
    sources: ['15', '16', '17', '18a'],
    seances: [
      seance('haut-bas', 'hb4-haut-a', 'Haut A', [
        ['developpe-couche-halteres', 3, ...L],
        ['traction-pronation', 3, ...L, { superset: 'C' }],
        ['elevations-laterales-halteres', 3, ...G, { superset: 'C' }],
        ['developpe-militaire-assis-halteres', 3, ...L, { superset: 'A' }],
        ['rowing-unilateral-haltere', 3, ...L, { superset: 'A' }],
        ['extension-triceps-nuque-haltere', 3, ...G, { superset: 'B' }],
        ['curl-incline-halteres', 3, ...G, { superset: 'B' }],
      ]),
      seance('haut-bas', 'hb4-bas-a', 'Bas A', [
        ['goblet-squat', 3, ...L],
        ['souleve-terre-roumain-halteres', 3, ...L],
        ['fente-bulgare-halteres', 3, ...L, { superset: 'A' }],
        ['dead-bug', 3, 8, 12, { superset: 'A' }],
        ['mollets-debout-haltere', 3, ...G],
      ]),
      seance('haut-bas', 'hb4-haut-b', 'Haut B', [
        ['developpe-incline-halteres', 3, ...L],
        ['traction-supination', 3, ...L],
        ['pullover-haltere', 3, ...G, { superset: 'A' }],
        ['elevations-laterales-halteres', 3, ...G, { superset: 'A' }],
        ['extension-triceps-allonge-halteres', 3, ...G, { superset: 'B' }],
        ['curl-marteau', 3, ...G, { superset: 'B' }],
        ['oiseau-halteres', 3, ...G],
      ]),
      seance('haut-bas', 'hb4-bas-b', 'Bas B', [
        ['fente-arriere-halteres', 3, ...L],
        ['hip-thrust-haltere', 3, ...L],
        ['leg-curl-haltere', 3, ...G, { superset: 'A' }],
        ['gainage-lateral', 3, 20, 40, { superset: 'A' }],
        ['mollets-marche-unilateral', 3, ...G],
      ]),
    ],
  },
  {
    id: 'elastiques',
    nom: 'Élastiques seulement',
    description:
      'Trois séances par semaine avec des élastiques et un ancrage de porte, en supersets. Les élastiques donnent des gains de force comparables aux charges classiques ; 3 séries de 12 à 20 répétitions proches de l’échec, puis l’élastique suivant.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 50,
    niveau: 1,
    materielTexte: 'Élastiques, ancrage de porte',
    sources: ['25', '18a'],
    seances: [
      seance('elastiques', 'el-a', 'Séance A', [
        ['squat-elastique', 3, ...G, { superset: 'A' }],
        ['rowing-elastique-assis', 3, ...G, { superset: 'A' }],
        ['developpe-elastique', 3, ...G, { superset: 'B' }],
        ['souleve-terre-roumain-elastique', 3, ...G, { superset: 'B' }],
        ['elevation-laterale-elastique', 3, ...G, { superset: 'C' }],
        ['pallof-press-elastique', 3, 8, 12, { superset: 'C' }],
      ]),
      seance('elastiques', 'el-b', 'Séance B', [
        ['fente-arriere', 3, ...L, { superset: 'A' }],
        ['tirage-vertical-elastique', 3, ...G, { superset: 'A' }],
        ['pompe', 3, ...L, { superset: 'B' }],
        ['leg-curl-elastique', 3, ...G, { superset: 'B' }],
        ['extension-triceps-nuque-elastique', 3, ...G, { superset: 'C' }],
        ['curl-elastique', 3, ...G, { superset: 'C' }],
        ['face-pull-elastique', 3, ...G, { superset: 'D' }],
        ['elevation-laterale-elastique', 3, ...G, { superset: 'D' }],
      ]),
    ],
  },
  {
    id: 'express',
    nom: 'Express 35 minutes',
    description:
      'Deux ou trois séances de 35 minutes en supersets de muscles opposés : on enchaîne deux exercices puis on récupère. 3 séries par exercice ; une façon de garder un volume utile quand le temps manque.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 35,
    niveau: 1,
    materielTexte: 'Haltères (ou élastiques, avec « Adapter à mon matériel »)',
    sources: ['23'],
    seances: [
      seance(
        'express',
        'ex-a',
        'Express A',
        [
          ['developpe-couche-halteres', 3, ...L, { superset: 'A' }],
          ['rowing-buste-penche-halteres', 3, ...L, { superset: 'A' }],
          ['goblet-squat', 3, ...L, { superset: 'B' }],
          ['souleve-terre-roumain-halteres', 3, ...L, { superset: 'B' }],
          ['extension-triceps-nuque-haltere', 3, ...G, { superset: 'C' }],
          ['curl-halteres', 3, ...G, { superset: 'C' }],
        ],
        { etirements: 'aucun' },
      ),
      seance(
        'express',
        'ex-b',
        'Express B',
        [
          ['fente-arriere-halteres', 3, ...L, { superset: 'A' }],
          ['hip-thrust-haltere', 3, ...L, { superset: 'A' }],
          ['pompe', 3, ...L, { superset: 'B' }],
          ['rowing-unilateral-haltere', 3, ...L, { superset: 'B' }],
          ['elevations-laterales-halteres', 3, ...G, { superset: 'C' }],
          ['oiseau-halteres', 3, ...G, { superset: 'C' }],
        ],
        { etirements: 'aucun' },
      ),
    ],
  },
  {
    id: 'kettlebell',
    nom: 'Kettlebell',
    description:
      'Trois séances par semaine avec une ou deux kettlebells : swing et charnière de hanche, squat, tirage, développé, pompes et port de charge. 3 séries par exercice ; le relevé turc garde peu de répétitions, c’est un geste technique.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 45,
    niveau: 2,
    materielTexte: 'Une ou deux kettlebells',
    sources: ['18b', '15'],
    seances: [
      seance('kettlebell', 'kb-a', 'Séance A', [
        ['swing-kettlebell', 3, ...G],
        ['goblet-squat', 3, ...L, { superset: 'A' }],
        ['rowing-buste-penche-halteres', 3, ...L, { superset: 'A' }],
        ['developpe-militaire-debout-halteres', 3, ...L, { superset: 'B' }],
        ['souleve-terre-roumain-unilateral', 3, ...L, { superset: 'B' }],
        ['pompe', 3, ...L, { superset: 'C' }],
        ['marche-fermier', 3, 30, 45, { superset: 'C' }],
      ]),
      seance('kettlebell', 'kb-b', 'Séance B', [
        ['cossack-squat-goblet', 3, ...L, { superset: 'A' }],
        ['pompe', 3, ...L, { superset: 'A' }],
        ['rowing-unilateral-haltere', 3, ...L, { superset: 'B' }],
        ['developpe-militaire-debout-halteres', 3, ...L, { superset: 'B' }],
        ['turkish-get-up', 3, 2, 4],
        ['marche-valise', 3, 20, 40],
      ]),
    ],
  },
  {
    id: 'calisthenie',
    nom: 'Calisthénie avancée',
    description:
      'Quatre séances par semaine, en rotation : pousser, tirer, jambes. Pour qui fait déjà des tractions et des dips : variantes exigeantes et travail aux anneaux, 3 séries de 6 à 12 ; le Nordic et le dragon flag, très excentriques, restent à peu de répétitions.',
    origine: 'fourni',
    parSemaine: 4,
    duree: 50,
    niveau: 3,
    materielTexte: 'Barre de traction, barres de dips, anneaux',
    sources: ['24c', '32a', 'A8', '15'],
    seances: [
      seance('calisthenie', 'cal-pousser', 'Pousser', [
        ['dips-anneaux', 3, ...L],
        ['pompe-pseudo-planche', 3, ...L],
        ['pike-push-up-sureleve', 3, ...L],
        ['pompe-archer', 3, ...L],
      ]),
      seance('calisthenie', 'cal-tirer', 'Tirer', [
        ['traction-archer', 3, ...L],
        ['traction-pronation', 3, ...L],
        ['rowing-anneaux', 3, ...L],
        ['curl-anneaux', 3, ...G, { superset: 'A' }],
        ['releve-jambes-suspendu', 3, ...L, { superset: 'A' }],
      ]),
      seance('calisthenie', 'cal-jambes', 'Jambes', [
        ['pistol-squat', 3, ...L, { superset: 'A' }],
        ['dragon-flag', 3, 3, 6, { superset: 'A' }],
        ['shrimp-squat', 3, ...L, { superset: 'B' }],
        ['mollets-marche-unilateral', 3, ...G, { superset: 'B' }],
        ['nordic-curl', 3, 3, 6],
        ['glissade-ischio', 3, ...L],
      ]),
    ],
  },
  {
    id: 'dos-solide',
    nom: 'Dos solide',
    description:
      'Trois séances courtes par semaine pour rester actif avec un dos sensible : gainage qui résiste au mouvement, fessiers, charnière de hanche et extension du dos, enchaînés par deux. À faire hors crise aiguë ; arrêtez un exercice qui fait descendre la douleur dans la jambe.',
    origine: 'fourni',
    parSemaine: 3,
    duree: 35,
    niveau: 1,
    materielTexte: 'Aucun, élastique en option',
    sources: ['33a', '33b', '33e'],
    seances: [
      seance('dos-solide', 'dos-a', 'Séance A', [
        ['bird-dog', 3, 6, 10, { superset: 'A' }],
        ['pont-fessier', 3, ...G, { superset: 'A' }],
        ['dead-bug', 3, 6, 10, { superset: 'B' }],
        ['superman', 3, 8, 12, { superset: 'B' }],
        ['gainage-lateral-genoux', 3, 15, 30],
      ]),
      seance('dos-solide', 'dos-b', 'Séance B', [
        ['squat-poids-du-corps', 3, ...G, { superset: 'A' }],
        ['rowing-elastique-assis', 3, ...G, { superset: 'A' }],
        ['fente-arriere', 3, ...L, { superset: 'B' }],
        ['pallof-press-elastique', 3, 8, 12, { superset: 'B' }],
        ['planche-genoux', 3, 20, 30],
      ]),
    ],
  },
  {
    id: 'senior',
    nom: 'Force et équilibre, 65 ans et plus',
    description:
      'Deux à trois séances par semaine : se lever d’une chaise, monter une marche, pousser, tirer et tenir son équilibre. 3 séries de 8 à 12 répétitions, progression lente, appui à portée de main.',
    origine: 'fourni',
    parSemaine: 2,
    duree: 45,
    niveau: 1,
    materielTexte: 'Chaise, élastique, une marche',
    sources: ['39b'],
    seances: [
      seance('senior', 'sen-a', 'Séance A', [
        ['assis-debout-chaise', 3, 8, 12],
        ['montee-sur-marche', 3, 8, 12],
        ['pompe-murale', 3, 8, 12, { superset: 'A' }],
        ['rowing-elastique-assis', 3, ...G, { superset: 'A' }],
        ['mollets-marche', 3, 8, 12],
      ]),
      seance('senior', 'sen-b', 'Séance B', [
        ['squat-poids-du-corps', 3, 8, 12],
        ['pont-fessier', 3, 8, 12],
        ['developpe-militaire-elastique', 3, ...G, { superset: 'A' }],
        ['abduction-allonge', 3, 8, 12, { superset: 'A' }],
        ['bird-dog', 3, 6, 10],
      ]),
    ],
  },
  {
    id: 'mobilite',
    nom: 'Mobilité au quotidien',
    description:
      'Dix minutes par jour : colonne, hanches, épaules et chevilles. La force travaillée en grande amplitude améliore aussi la souplesse ; ces mouvements entretiennent l’aisance au quotidien.',
    origine: 'fourni',
    parSemaine: 7,
    duree: 10,
    niveau: 1,
    materielTexte: 'Aucun',
    sources: ['29', 'A12'],
    seances: [
      seance(
        'mobilite',
        'mob',
        'Mobilité 10 minutes',
        [
          ['cat-camel', 1, 8, 10, { repos: 0 }],
          ['worlds-greatest-stretch', 1, 4, 6, { repos: 0 }],
          ['hanches-90-90', 1, 5, 8, { repos: 0 }],
          ['livre-ouvert', 1, 6, 10, { repos: 0 }],
          ['genou-au-mur', 1, 8, 12, { repos: 0 }],
          ['glissements-muraux', 1, 8, 12, { repos: 0 }],
          ['squat-profond-tenu', 1, 30, 60, { repos: 0 }],
          ['etirement-psoas-fente', 1, 30, 45, { repos: 0 }],
        ],
        { echauffement: 'aucun', etirements: 'aucun' },
      ),
    ],
  },
];

export const PROGRAMME_FOURNI: ReadonlyMap<string, Programme> = new Map(PROGRAMMES_FOURNIS.map((p) => [p.id, p]));
