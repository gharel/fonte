import type { Exercice } from '../../domaine/types';

export const ELASTIQUES_POULIE_SUSPENSION: Exercice[] = [
  // ───────────── Élastiques ─────────────
  // ───────────── Mini-bandes ─────────────
  // ───────────── Poulie ─────────────
  // ───────────── Anneaux, sangles, swiss-ball, banc, barre ─────────────
  {
    id: 'extension-dos-banc',
    nom: 'Extension du dos sur banc',
    alias: ['hyperextension', 'back extension', 'extension lombaire sur banc'],
    type: 'force',
    mouvement: 'charniere',
    materiel: [['banc']],
    muscles: { principaux: ['lombaires'], secondaires: ['fessiers', 'ischio-jambiers'] },
    zones: ['lombaires', 'hanches'],
    niveau: 2,
    mesure: 'repetitions',
    unilateral: false,
    charge: 'corps',
    repetitions: [10, 20],
    consignes: [
      'Allongez-vous face au banc, les os des hanches au bord, le haut du corps dans le vide. Calez les chevilles sous un meuble lourd ou demandez à quelqu’un de les maintenir.',
      'Croisez les bras devant la poitrine et descendez le buste en pliant aux hanches, dos plat.',
      'Remontez jusqu’à aligner le buste avec les jambes, sans chercher à cambrer au-delà.',
      'Marquez une pause d’une seconde en haut en serrant les fessiers.',
    ],
    erreurs: [
      'Remonter au-delà de l’alignement en creusant le bas du dos.',
      'Descendre en arrondissant le dos.',
      'Balancer le buste avec un élan.',
    ],
    respiration: 'Expirez en remontant.',
    note: {
      etirement: 3,
      stabilite: 4,
      progression: 3,
      amplitude: 4,
      securite: 4,
      commentaire:
        'Les extenseurs du dos sont chargés étirés, au poids du corps. L’endurance de ces muscles fait partie des recommandations pour l’ostéoporose [38b] ; la progression se fait par la position des bras et un lest léger.',
    },
    plusFacile: ['superman'],
    plusDifficile: [],
    contraintes: [],
    atouts: ['extension-dos', 'charniere-hanche'],
    sources: ['38b'],
  },
];
