// Volume par muscle : séries directes comptées 1, indirectes 0,5 [16] (docs/PLAN.md § 8.2, § 10).
import type { Programme, Serie } from './modele';
import type { Exercice, Muscle } from './types';

export const REPERES_VOLUME = { minimum: 4, croissance: 10, decroissant: 20 } as const;

export type LectureVolume = 'faible' | 'entretien' | 'croissance' | 'eleve';

export function lireVolume(series: number): LectureVolume {
  if (series < REPERES_VOLUME.minimum) return 'faible';
  if (series < REPERES_VOLUME.croissance) return 'entretien';
  if (series <= REPERES_VOLUME.decroissant) return 'croissance';
  return 'eleve';
}

export const TEXTES_VOLUME: Record<LectureVolume, string> = {
  faible: 'Moins de 4 séries : un peu juste pour progresser.',
  entretien: 'De quoi progresser, surtout en débutant.',
  croissance: '10 séries et plus : zone habituelle pour la prise de muscle.',
  eleve: 'Au-delà de 20 environ, chaque série ajoute moins.',
};

function ajouter(total: Map<Muscle, number>, ex: Exercice, series: number): void {
  if (ex.type !== 'force' && ex.type !== 'gainage') return;
  for (const m of ex.muscles.principaux) total.set(m, (total.get(m) ?? 0) + series);
  for (const m of ex.muscles.secondaires)
    if (!ex.muscles.principaux.includes(m)) total.set(m, (total.get(m) ?? 0) + series * 0.5);
}

export function volumeLignes(
  lignes: readonly { exerciceId: string; series: number }[],
  parId: ReadonlyMap<string, Exercice>,
): Map<Muscle, number> {
  const total = new Map<Muscle, number>();
  for (const l of lignes) {
    const ex = parId.get(l.exerciceId);
    if (ex) ajouter(total, ex, l.series);
  }
  return total;
}

/** Volume hebdomadaire prévu : chaque séance revient parSemaine / nombre de séances fois par semaine. */
export function volumeHebdo(programme: Programme, parId: ReadonlyMap<string, Exercice>): Map<Muscle, number> {
  const facteur = programme.seances.length ? programme.parSemaine / programme.seances.length : 0;
  const total = new Map<Muscle, number>();
  for (const s of programme.seances)
    for (const [m, n] of volumeLignes(s.exercices, parId)) total.set(m, (total.get(m) ?? 0) + n * facteur);
  for (const [m, n] of total) total.set(m, Math.round(n * 10) / 10);
  return total;
}

/** Volume réalisé : séries de travail validées depuis une date. */
export function volumeRealise(
  series: readonly Serie[],
  parId: ReadonlyMap<string, Exercice>,
  depuis: number,
): Map<Muscle, number> {
  const total = new Map<Muscle, number>();
  for (const s of series) {
    if (!s.faite || s.type === 'echauffement' || s.horodatage < depuis) continue;
    const ex = parId.get(s.exerciceId);
    if (ex) ajouter(total, ex, 1);
  }
  return total;
}

/** Muscles triés du plus travaillé au moins travaillé. */
export function classer(volume: ReadonlyMap<Muscle, number>): [Muscle, number][] {
  return [...volume].filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]);
}
