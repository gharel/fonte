// Libellés affichés des listes du domaine.
import type { Atout, Contrainte, Mouvement, Muscle, Tier, TypeExercice, Zone } from './types';

export const LIBELLES_MUSCLE: Record<Muscle, string> = {
  pectoraux: 'Pectoraux',
  'deltoide-anterieur': 'Épaules (avant)',
  'deltoide-lateral': 'Épaules (côté)',
  'deltoide-posterieur': 'Épaules (arrière)',
  coiffe: 'Coiffe des rotateurs',
  biceps: 'Biceps',
  triceps: 'Triceps',
  'avant-bras': 'Avant-bras',
  trapezes: 'Trapèzes',
  'grand-dorsal': 'Grand dorsal',
  'haut-du-dos': 'Haut du dos',
  lombaires: 'Lombaires',
  abdominaux: 'Abdominaux',
  obliques: 'Obliques',
  fessiers: 'Fessiers',
  'moyen-fessier': 'Abducteurs (moyen fessier)',
  quadriceps: 'Quadriceps',
  'ischio-jambiers': 'Ischio-jambiers',
  adducteurs: 'Adducteurs',
  'flechisseurs-hanche': 'Fléchisseurs de hanche (psoas)',
  mollets: 'Mollets',
  tibial: 'Tibial',
  cou: 'Cou',
};

/** Groupes pour les filtres et le volume : moins de lignes qu’en muscles fins. */
export const GROUPES_MUSCLES: { titre: string; muscles: Muscle[] }[] = [
  { titre: 'Haut du corps, poussée', muscles: ['pectoraux', 'deltoide-anterieur', 'deltoide-lateral', 'triceps'] },
  { titre: 'Haut du corps, tirage', muscles: ['grand-dorsal', 'haut-du-dos', 'deltoide-posterieur', 'trapezes', 'biceps', 'avant-bras', 'coiffe'] },
  { titre: 'Tronc', muscles: ['abdominaux', 'obliques', 'lombaires', 'cou'] },
  { titre: 'Bas du corps', muscles: ['quadriceps', 'fessiers', 'moyen-fessier', 'adducteurs', 'flechisseurs-hanche', 'ischio-jambiers', 'mollets', 'tibial'] },
];

export const LIBELLES_TYPE: Record<TypeExercice, string> = {
  force: 'Force',
  gainage: 'Gainage',
  echauffement: 'Échauffement',
  mobilite: 'Mobilité',
  etirement: 'Étirement',
};

export const LIBELLES_MOUVEMENT: Record<Mouvement, string> = {
  'pousser-horizontal': 'Pousser devant',
  'pousser-vertical': 'Pousser en haut',
  'tirer-horizontal': 'Tirer vers soi',
  'tirer-vertical': 'Tirer d’en haut',
  squat: 'Squat',
  charniere: 'Charnière de hanche',
  fente: 'Fente',
  pont: 'Pont et hip thrust',
  'isolation-bras': 'Bras',
  'isolation-epaules': 'Épaules',
  'isolation-jambes': 'Jambes',
  mollets: 'Mollets',
  gainage: 'Gainage',
  'tronc-flexion': 'Flexion du tronc',
  'tronc-rotation': 'Rotation du tronc',
  porter: 'Porter',
  'corps-entier': 'Corps entier',
  cardio: 'Cardio',
  mobilite: 'Mobilité',
  etirement: 'Étirement',
};

export const LIBELLES_ZONE: Record<Zone, string> = {
  nuque: 'Nuque',
  epaules: 'Épaules',
  coudes: 'Coudes',
  poignets: 'Poignets',
  thoracique: 'Haut du dos',
  lombaires: 'Bas du dos',
  hanches: 'Hanches',
  genoux: 'Genoux',
  chevilles: 'Chevilles',
  'corps-entier': 'Corps entier',
};

export const LIBELLES_CONTRAINTE: Record<Contrainte, string> = {
  'flexion-lombaire-chargee': 'Flexion du dos sous charge',
  'charge-axiale': 'Charge sur la colonne',
  'torsion-chargee': 'Torsion sous charge',
  impact: 'Impacts',
  'apnee-probable': 'Blocage de la respiration probable',
  'tete-en-bas': 'Tête en bas',
  'sur-le-dos': 'Allongé sur le dos',
  'pression-abdominale': 'Forte pression abdominale',
  'epaule-au-dessus-tete': 'Bras au-dessus de la tête',
  'epaule-extension-extreme': 'Épaule en extension extrême',
  'epaule-rotation-interne-elevation': 'Élévation en rotation interne',
  'derriere-nuque': 'Derrière la nuque',
  suspension: 'Suspension',
  'appui-poignets': 'Appui sur les poignets',
  'prise-pronation': 'Prise en pronation',
  'flexion-profonde-genou': 'Genou très fléchi sous charge',
  'genou-en-avant-charge': 'Genou loin devant sous charge',
  'hanche-amplitude-extreme': 'Hanche en amplitude extrême',
  'equilibre-requis': 'Équilibre requis',
  'chute-possible': 'Chute possible',
  'excentrique-intense': 'Excentrique intense',
};

export const LIBELLES_ATOUT: Record<Atout, string> = {
  'charniere-hanche': 'Charnière de hanche',
  'anti-extension': 'Gainage anti-cambrure',
  'anti-rotation': 'Gainage anti-rotation',
  'anti-flexion-laterale': 'Gainage latéral',
  'extension-dos': 'Extension du dos',
  'rotation-externe-epaule': 'Rotation externe de l’épaule',
  'stabilisation-omoplate': 'Muscles de l’omoplate',
  isometrique: 'Isométrique',
  'isometrique-genou': 'Isométrique du genou',
  'mollets-lents': 'Mollets lents et lourds',
  'squat-lent': 'Squat lent et lourd',
  'excentrique-poignet': 'Excentrique du poignet',
  equilibre: 'Équilibre',
  'renfo-fessiers': 'Renforcement des fessiers',
  'faible-impact': 'Sans impact',
  'mise-en-charge': 'Mise en charge',
  fonctionnel: 'Geste du quotidien',
};

export const LIBELLES_NIVEAU_EXERCICE: Record<1 | 2 | 3, string> = {
  1: 'Débutant',
  2: 'Intermédiaire',
  3: 'Avancé',
};

export const SENS_TIER: Record<Tier, string> = {
  S: 'Excellent choix',
  A: 'Très bon',
  B: 'Bon',
  C: 'Utile, avec des limites',
  D: 'Mieux vaut une alternative',
};
