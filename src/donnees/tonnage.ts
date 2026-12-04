// Tonnage : part du poids du corps soulevée et exercices à deux charges (docs/specs/002-statistiques.md).
// Origines : « mesure » [48a], « segments » [48c] (masse des segments d’après Dempster), « estimation » de Fonte [48d].

export type OriginePart = 'mesure' | 'segments' | 'estimation';

export interface PartCorps {
  /** Part du poids du corps soulevée à chaque répétition (0 à 1). */
  part: number;
  origine: OriginePart;
}

const m = (part: number): PartCorps => ({ part, origine: 'mesure' });
const s = (part: number): PartCorps => ({ part, origine: 'segments' });
const e = (part: number): PartCorps => ({ part, origine: 'estimation' });

/**
 * Exercices où le corps se déplace avec la charge. `null` = exclu du tonnage (part trop variable,
 * gainage, abdominaux) : la série compte seulement en nombre.
 */
export const PART_CORPS: Readonly<Record<string, PartCorps | null>> = {
  // Pompes [48a] : mesures directes ; variantes non mesurées estimées.
  'pompe-murale': e(0.3),
  'pompe-inclinee': e(0.5),
  'pompe-genoux': m(0.49),
  pompe: m(0.64),
  'pompe-large': e(0.64),
  'pompe-diamant': e(0.64),
  'pompe-declinee': m(0.7),
  'pompe-deficit': e(0.64),
  'pompe-archer': e(0.64),
  'pompe-pseudo-planche': e(0.75),
  'pompe-anneaux': e(0.64),
  // Pousser en haut.
  'pike-push-up': e(0.7),
  'pike-push-up-sureleve': e(0.8),
  'pompe-poirier-mur': s(0.95),
  'dips-banc': e(0.6),
  'dips-barres': s(0.95),
  'dips-anneaux': s(0.95),
  // Tractions : le corps moins les mains et les avant-bras [48c].
  'traction-scapulaire': null,
  'traction-negative': s(0.95),
  'traction-pronation': s(0.95),
  'traction-supination': s(0.95),
  'traction-neutre': s(0.95),
  'traction-archer': s(0.95),
  'muscle-up': s(0.95),
  // Tirages horizontaux : symétriques des pompes mains surélevées ou pieds surélevés [48a] [48d].
  'traction-australienne': e(0.55),
  'traction-australienne-pieds-sureleves': e(0.7),
  'rowing-anneaux': e(0.55),
  // Squats et fentes : le corps moins les pieds et les jambes [48c] ; sur une jambe, l’autre jambe monte aussi.
  'squat-poids-du-corps': s(0.88),
  'assis-debout-chaise': s(0.88),
  'squat-saute': s(0.88),
  'sissy-squat': s(0.88),
  'pistol-squat-assiste': e(0.7),
  'pistol-squat': s(0.94),
  'shrimp-squat': s(0.94),
  'fente-avant': s(0.88),
  'fente-arriere': s(0.88),
  'fente-laterale': s(0.88),
  'fente-marchee': s(0.88),
  'fente-bulgare': s(0.88),
  'montee-sur-marche': s(0.94),
  'goblet-squat': s(0.88),
  'squat-barre': s(0.88),
  'cossack-squat-goblet': s(0.88),
  'fente-bulgare-halteres': s(0.88),
  'fente-arriere-halteres': s(0.88),
  'fente-marchee-halteres': s(0.88),
  'montee-sur-banc-halteres': s(0.94),
  // Ponts : le bassin monte, le tronc et les cuisses pivotent [48d].
  'pont-fessier': e(0.4),
  'pont-fessier-unilateral': e(0.4),
  'hip-thrust-unilateral': e(0.4),
  'hip-thrust-haltere': e(0.4),
  'hip-thrust-barre': e(0.4),
  // Mollets debout : le corps moins les pieds [48c].
  'mollets-marche': s(0.97),
  'mollets-marche-unilateral': s(0.97),
  'mollets-debout-haltere': s(0.97),
  // Exclus : part trop variable, segment léger, gainage et abdominaux.
  'nordic-curl': null,
  'nordic-inverse': null,
  'glissade-ischio': null,
  'leg-curl-swiss-ball': null,
  'leg-curl-anneaux': null,
  'releve-tibial': null,
  'abduction-allonge': null,
  'extension-dos-banc': null,
  'curl-anneaux': null,
  'extension-triceps-anneaux': null,
  'ecarte-anneaux': null,
  'rollout-anneaux': null,
  'bird-dog': null,
  'dead-bug': null,
  superman: null,
  crunch: null,
  'crunch-inverse': null,
  'releve-genoux-suspendu': null,
  'releve-jambes-suspendu': null,
  'releve-jambes-banc': null,
  'dragon-flag': null,
  burpee: null,
  // Assistance de l’élastique inconnue en kilos.
  'traction-assistee-elastique': null,
  'dips-assistes-elastique': null,
};

/** Exercices à deux haltères ou deux kettlebells : la charge saisie est celle d’une main. */
export const DEUX_CHARGES: ReadonlySet<string> = new Set([
  'developpe-couche-halteres',
  'developpe-incline-halteres',
  'developpe-sol-halteres',
  'ecarte-halteres',
  'ecarte-incline-halteres',
  'rowing-buste-penche-halteres',
  'rowing-poitrine-appuyee-halteres',
  'shrug-halteres',
  'developpe-militaire-assis-halteres',
  'developpe-militaire-debout-halteres',
  'developpe-arnold',
  'elevations-laterales-halteres',
  'elevations-frontales-halteres',
  'oiseau-halteres',
  'oiseau-banc-incline',
  'y-raise-banc-incline',
  'rowing-menton-halteres',
  'curl-halteres',
  'curl-incline-halteres',
  'curl-marteau',
  'curl-araignee',
  'extension-triceps-allonge-halteres',
  'souleve-terre-roumain-halteres',
  'mollets-assis-halteres',
  'fente-bulgare-halteres',
  'fente-arriere-halteres',
  'fente-marchee-halteres',
  'montee-sur-banc-halteres',
  'marche-fermier',
]);

/** Exercices « aux haltères » qui ne soulèvent qu’un haltère à la fois. */
export const UNE_CHARGE_MALGRE_LE_NOM: ReadonlySet<string> = new Set(['rowing-renegat']);
