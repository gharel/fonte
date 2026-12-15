// Types du domaine de Fonte. Référence : docs/PLAN.md § 12.

export const MUSCLES = [
  'pectoraux',
  'deltoide-anterieur',
  'deltoide-lateral',
  'deltoide-posterieur',
  'coiffe',
  'biceps',
  'triceps',
  'avant-bras',
  'trapezes',
  'grand-dorsal',
  'haut-du-dos',
  'lombaires',
  'abdominaux',
  'obliques',
  'fessiers',
  'moyen-fessier',
  'quadriceps',
  'ischio-jambiers',
  'adducteurs',
  'flechisseurs-hanche',
  'mollets',
  'tibial',
  'cou',
] as const;
export type Muscle = (typeof MUSCLES)[number];

export const MATERIELS = [
  'halteres',
  'kettlebell',
  'barre',
  'banc',
  'banc-inclinable',
  'elastique',
  'mini-bande',
  'poulie',
  'barre-traction',
  'barres-dips',
  'anneaux',
  'sangles',
  'parallettes',
  'step',
  'swiss-ball',
  'rouleau',
  'tapis',
  'chaise',
  'mur',
  'ancrage-porte',
  'disque',
] as const;
export type Materiel = (typeof MATERIELS)[number];

export const TYPES = ['force', 'gainage', 'echauffement', 'mobilite', 'etirement'] as const;
export type TypeExercice = (typeof TYPES)[number];

export const MOUVEMENTS = [
  'pousser-horizontal',
  'pousser-vertical',
  'tirer-horizontal',
  'tirer-vertical',
  'squat',
  'charniere',
  'fente',
  'pont',
  'isolation-bras',
  'isolation-epaules',
  'isolation-jambes',
  'mollets',
  'gainage',
  'tronc-flexion',
  'tronc-rotation',
  'porter',
  'corps-entier',
  'cardio',
  'mobilite',
  'etirement',
] as const;
export type Mouvement = (typeof MOUVEMENTS)[number];

export const ZONES = [
  'nuque',
  'epaules',
  'coudes',
  'poignets',
  'thoracique',
  'lombaires',
  'hanches',
  'genoux',
  'chevilles',
  'corps-entier',
] as const;
export type Zone = (typeof ZONES)[number];

/** Contraintes articulaires ou générales, lues par les règles de santé (src/donnees/sante.ts). */
export const CONTRAINTES = [
  'flexion-lombaire-chargee',
  'charge-axiale',
  'torsion-chargee',
  'impact',
  'apnee-probable',
  'tete-en-bas',
  'sur-le-dos',
  'pression-abdominale',
  'epaule-au-dessus-tete',
  'epaule-extension-extreme',
  'epaule-rotation-interne-elevation',
  'derriere-nuque',
  'suspension',
  'appui-poignets',
  'prise-pronation',
  'flexion-profonde-genou',
  'genou-en-avant-charge',
  'hanche-amplitude-extreme',
  'equilibre-requis',
  'chute-possible',
  'excentrique-intense',
] as const;
export type Contrainte = (typeof CONTRAINTES)[number];

/** Atouts : ce qu’une règle de santé peut faire « privilégier ». */
export const ATOUTS = [
  'charniere-hanche',
  'anti-extension',
  'anti-rotation',
  'anti-flexion-laterale',
  'extension-dos',
  'rotation-externe-epaule',
  'stabilisation-omoplate',
  'isometrique',
  'isometrique-genou',
  'mollets-lents',
  'squat-lent',
  'excentrique-poignet',
  'equilibre',
  'renfo-fessiers',
  'faible-impact',
  'mise-en-charge',
  'fonctionnel',
] as const;
export type Atout = (typeof ATOUTS)[number];

export type Note05 = 0 | 1 | 2 | 3 | 4 | 5;

export interface NoteExercice {
  /** Charge forte quand le muscle cible est allongé, amplitude qui y va. */
  etirement: Note05;
  /** On peut approcher l’échec sans que l’équilibre ou la prise limite. */
  stabilite: Note05;
  /** Paliers de difficulté fins (charge, élastique, variante). */
  progression: Note05;
  /** Amplitude complète du muscle cible utilisable. */
  amplitude: Note05;
  /** Contrainte articulaire, technique exigée, risque à l’échec sans pareur. */
  securite: Note05;
  /** Une à deux phrases qui justifient la note. */
  commentaire: string;
}

export interface Declinaison {
  /** Identifiant de l’ancien exercice, gardé dans RETIRES pour l’historique. */
  id: string;
  nom: string;
  materiel: Materiel[][];
  consignes: string[];
}

export interface Exercice {
  id: string;
  /** Numéro unique et stable (1..N), écrit dans les données : jamais recalculé. */
  num: number;
  nom: string;
  alias: string[];
  type: TypeExercice;
  mouvement: Mouvement;
  /** Combinaisons de matériel, une seule suffit ; [] dans la liste = au poids du corps. */
  materiel: Materiel[][];
  muscles: { principaux: Muscle[]; secondaires: Muscle[] };
  /** Zones mobilisées (échauffement, mobilité, étirement) ou sollicitées (force). */
  zones: Zone[];
  niveau: 1 | 2 | 3;
  mesure: 'repetitions' | 'duree';
  unilateral: boolean;
  charge: 'externe' | 'corps' | 'elastique' | 'aucune';
  /** Fourchette conseillée : répétitions, ou secondes si mesure = duree. */
  repetitions: [number, number];
  /** Repos conseillé en secondes ; sinon le défaut du type. */
  repos?: number;
  consignes: string[];
  erreurs: string[];
  respiration?: string;
  note?: NoteExercice;
  /** Versions poulie, élastique ou mini-bande d’un ancien exercice, montrées dans la fiche (spec 013). */
  declinaisons?: Declinaison[];
  plusFacile: string[];
  plusDifficile: string[];
  contraintes: Contrainte[];
  atouts: Atout[];
  /** Clés de docs/RECHERCHE.md (« 1 », « A8 », « 47a »…). */
  sources: string[];
}

export type Tier = 'S' | 'A' | 'B' | 'C' | 'D';
