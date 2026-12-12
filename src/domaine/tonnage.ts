// Tonnage : charges et part du poids du corps soulevées (docs/specs/002-statistiques.md) [48a] [48c] [48d].
import { DEUX_CHARGES, PART_CORPS, VARIANTES_CHARGEES, type PartCorps, type RegleVariante } from '../donnees/tonnage';
import { ajouterJours, debutSemaine } from './calendrier';
import type { Serie } from './modele';
import type { Exercice, Mouvement } from './types';

/** Part du poids du corps soulevée par l’exercice, ou null s’il n’en compte pas. */
export function partCorps(ex: Exercice): PartCorps | null {
  if (ex.charge === 'elastique' || ex.mesure === 'duree') return null;
  return PART_CORPS[ex.id] ?? null;
}

/** Nombre de charges tenues : 2 pour les exercices à deux haltères (la charge saisie est celle d’une main). */
export const nombreCharges = (ex: Exercice): 1 | 2 => (DEUX_CHARGES.has(ex.id) ? 2 : 1);

/** Déclinaison sur laquelle la série a été faite (saisie en séance, ou ancien exercice devenu déclinaison). */
export function varianteDeSerie(serie: Pick<Serie, 'variante' | 'exerciceOrigine'>, ex: Exercice): string | undefined {
  const id = serie.variante ?? serie.exerciceOrigine;
  return id !== undefined && (ex.declinaisons ?? []).some((d) => d.id === id) ? id : undefined;
}

/** Règle de charge d’une variante, ou undefined si elle se fait sans charge. */
export const regleVariante = (id: string | undefined): RegleVariante | undefined => (id === undefined ? undefined : VARIANTES_CHARGEES[id]);

/** Tonnage d’une série en kg, ou null si elle ne compte pas (échauffement, durée, élastique, gainage…). */
export function tonnageSerie(serie: Serie, ex: Exercice, poidsCorps: number | undefined): number | null {
  if (!serie.faite || serie.type === 'echauffement') return null;
  if (ex.type !== 'force' || ex.mesure !== 'repetitions' || ex.charge === 'elastique' || ex.charge === 'aucune') return null;
  const reps = serie.repetitions ?? 0;
  if (reps <= 0) return null;
  const regle = regleVariante(varianteDeSerie(serie, ex));
  if (regle) {
    const corpsV = regle.part && poidsCorps ? regle.part.part * poidsCorps : 0;
    const chargesV = serie.charge ? serie.charge * (regle.deux ? 2 : 1) : 0;
    if (corpsV + chargesV <= 0) return null;
    return (corpsV + chargesV) * reps * (regle.unilateral ? 2 : 1);
  }
  const part = partCorps(ex);
  const corps = part && poidsCorps ? part.part * poidsCorps : 0;
  const charges = ex.charge === 'externe' && serie.charge ? serie.charge * nombreCharges(ex) : 0;
  if (corps + charges <= 0) return null;
  return (corps + charges) * reps * (ex.unilateral ? 2 : 1);
}

export interface Cumul {
  /** kg */
  tonnage: number;
  series: number;
  repetitions: number;
}

export interface BilanTonnage {
  total: Cumul & { seances: number; nonComptees: number };
  /** Du plus gros tonnage au plus petit, puis du plus grand nombre de séries. */
  parMouvement: [Mouvement, Cumul][];
  parExercice: [string, Cumul][];
}

const vide = (): Cumul => ({ tonnage: 0, series: 0, repetitions: 0 });

function cumuler(c: Cumul, t: number | null, s: Serie): void {
  c.tonnage += t ?? 0;
  c.series += 1;
  c.repetitions += s.repetitions ?? 0;
}

const arrondir = (c: Cumul): Cumul => ({ ...c, tonnage: Math.round(c.tonnage) });

/** Séries de travail validées entre deux dates (ms), regroupées. */
export function bilanTonnage(
  series: readonly Serie[],
  parId: ReadonlyMap<string, Exercice>,
  poidsCorps: number | undefined,
  depuis: number,
  jusqua = Number.POSITIVE_INFINITY,
): BilanTonnage {
  const total = vide();
  let nonComptees = 0;
  const seances = new Set<string>();
  const parMouvement = new Map<Mouvement, Cumul>();
  const parExercice = new Map<string, Cumul>();
  for (const s of series) {
    if (!s.faite || s.type === 'echauffement' || s.horodatage < depuis || s.horodatage >= jusqua) continue;
    const ex = parId.get(s.exerciceId);
    if (!ex || (ex.type !== 'force' && ex.type !== 'gainage')) continue;
    const t = tonnageSerie(s, ex, poidsCorps);
    if (t === null) nonComptees++;
    seances.add(s.seanceId);
    cumuler(total, t, s);
    const m = parMouvement.get(ex.mouvement) ?? vide();
    cumuler(m, t, s);
    parMouvement.set(ex.mouvement, m);
    const e = parExercice.get(ex.id) ?? vide();
    cumuler(e, t, s);
    parExercice.set(ex.id, e);
  }
  const trier = <K>(m: Map<K, Cumul>): [K, Cumul][] =>
    [...m].map(([k, c]): [K, Cumul] => [k, arrondir(c)]).sort((a, b) => b[1].tonnage - a[1].tonnage || b[1].series - a[1].series);
  return {
    total: { ...arrondir(total), seances: seances.size, nonComptees },
    parMouvement: trier(parMouvement),
    parExercice: trier(parExercice).filter(([, c]) => c.tonnage > 0),
  };
}

/** Tonnage des n dernières semaines (du lundi au dimanche), de la plus ancienne à la plus récente. */
export function tonnageParSemaine(
  series: readonly Serie[],
  parId: ReadonlyMap<string, Exercice>,
  poidsCorps: number | undefined,
  n: number,
  maintenant: number,
): { debut: number; tonnage: number; series: number }[] {
  const courante = debutSemaine(maintenant);
  return Array.from({ length: n }, (_, i) => {
    const debut = ajouterJours(courante, -7 * (n - 1 - i));
    const { total } = bilanTonnage(series, parId, poidsCorps, debut, ajouterJours(debut, 7));
    return { debut, tonnage: total.tonnage, series: total.series };
  });
}
