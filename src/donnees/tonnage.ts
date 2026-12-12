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
  pompe: m(0.64),
  // Pousser en haut.
  'pike-push-up': e(0.7),
  'dips-barres': s(0.95),
  // Tractions : le corps moins les mains et les avant-bras [48c].
  'traction-pronation': s(0.95),
  // Tirages horizontaux : symétriques des pompes mains surélevées ou pieds surélevés [48a] [48d].
  'traction-australienne': e(0.55),
  // Squats et fentes : le corps moins les pieds et les jambes [48c] ; sur une jambe, l’autre jambe monte aussi.
  'fente-laterale': s(0.88),
  'fente-bulgare': s(0.88),
  squat: s(0.88),
  // Ponts : le bassin monte, le tronc et les cuisses pivotent [48d].
  'hip-thrust-unilateral': e(0.4),
  // Mollets debout : le corps moins les pieds [48c].
  'mollets-marche': s(0.97),
  // Exclus : part trop variable, segment léger, gainage et abdominaux.
  'nordic-curl': null,
  'nordic-inverse': null,
  'releve-tibial': null,
  'abduction-allonge': null,
  'bird-dog': null,
  'dead-bug': null,
  superman: null,
  'releve-jambes-suspendu': null,
  'dragon-flag': null,
  // Assistance de l’élastique inconnue en kilos.
};

/** Exercices à deux haltères ou deux kettlebells : la charge saisie est celle d’une main. */
export const DEUX_CHARGES: ReadonlySet<string> = new Set([
  'ecarte-halteres',
  'shrug-halteres',
  'elevations-laterales-halteres',
  'oiseau-halteres',
  'curl-halteres',
  'souleve-terre-roumain-halteres',
  'marche-fermier',
]);

/**
 * Déclinaisons avec charge (variantes) : la charge se saisit dans la séance. part = poids du corps soulevé
 * comme pour l’exercice d’origine ; deux = deux haltères (la charge saisie est celle d’une main) ;
 * unilateral = répétitions par côté.
 */
export interface RegleVariante {
  part?: PartCorps;
  deux?: true;
  unilateral?: true;
}
export const VARIANTES_CHARGEES: Readonly<Record<string, RegleVariante>> = {
  'developpe-couche-halteres': { deux: true },
  'developpe-militaire-debout-halteres': { deux: true },
  'rowing-unilateral-haltere': { unilateral: true },
  'rowing-buste-penche-halteres': { deux: true },
  'goblet-squat': { part: s(0.88) },
  'cossack-squat-goblet': { part: s(0.88), unilateral: true },
  'fente-bulgare-halteres': { part: s(0.88), deux: true, unilateral: true },
  'hip-thrust-haltere': { part: e(0.4) },
  'mollets-debout-haltere': { part: s(0.97) },
  'leg-curl-haltere': {},
  'souleve-terre-sumo-haltere': {},
  'souleve-terre-roumain-unilateral': { unilateral: true },
  'curl-marteau': { deux: true },
  'curl-concentre': { unilateral: true },
  'extension-triceps-allonge-halteres': { deux: true },
  'elevation-laterale-penchee-haltere': { unilateral: true },
  'y-raise-halteres': { deux: true },
};

/** Exercices « aux haltères » qui ne soulèvent qu’un haltère à la fois. */
export const UNE_CHARGE_MALGRE_LE_NOM: ReadonlySet<string> = new Set<string>([]);
