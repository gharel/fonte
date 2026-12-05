// Supersets : quels exercices s’enchaînent par paires sans se gêner [23] [51].
import type { Exercice, Muscle } from './types';

export type GroupeMusculaire = 'pousser' | 'tirer' | 'bas' | 'tronc';

export const GROUPE_DU_MUSCLE: Record<Muscle, GroupeMusculaire> = {
  pectoraux: 'pousser',
  'deltoide-anterieur': 'pousser',
  'deltoide-lateral': 'pousser',
  triceps: 'pousser',
  'deltoide-posterieur': 'tirer',
  coiffe: 'tirer',
  biceps: 'tirer',
  'avant-bras': 'tirer',
  trapezes: 'tirer',
  'grand-dorsal': 'tirer',
  'haut-du-dos': 'tirer',
  lombaires: 'tronc',
  abdominaux: 'tronc',
  obliques: 'tronc',
  cou: 'tronc',
  fessiers: 'bas',
  'moyen-fessier': 'bas',
  quadriceps: 'bas',
  'ischio-jambiers': 'bas',
  adducteurs: 'bas',
  'flechisseurs-hanche': 'bas',
  mollets: 'bas',
  tibial: 'bas',
};

/** Groupe d’un exercice : celui de son premier muscle principal. */
export const groupeMusculaire = (ex: Exercice): GroupeMusculaire => GROUPE_DU_MUSCLE[ex.muscles.principaux[0] ?? 'abdominaux'];

const musclesTouches = (ex: Exercice) => new Set([...ex.muscles.principaux, ...ex.muscles.secondaires]);

/** Aucun muscle commun, principal ou secondaire : les deux exercices ne se gênent pas [51]. */
export function sansMuscleCommun(a: Exercice, b: Exercice): boolean {
  const ma = musclesTouches(a);
  return ![...musclesTouches(b)].some((m) => ma.has(m));
}

/**
 * Paires dans l’ordre : chaque élément est apparié au suivant d’un autre groupe (agoniste et antagoniste,
 * haut et bas [23]), sinon au suivant sans muscle commun [51] ; un élément sans partenaire reste seul.
 */
export function apparier<T>(elements: readonly T[], exercice: (t: T) => Exercice): [T, T | null][] {
  const paires: [T, T | null][] = [];
  const pris = new Set<number>();
  elements.forEach((a, i) => {
    if (pris.has(i)) return;
    pris.add(i);
    const ea = exercice(a);
    const reste = elements.map((e, j) => ({ e, j })).filter(({ j }) => j > i && !pris.has(j));
    const b = reste.find(({ e }) => groupeMusculaire(exercice(e)) !== groupeMusculaire(ea)) ?? reste.find(({ e }) => sansMuscleCommun(exercice(e), ea));
    if (b) pris.add(b.j);
    paires.push([a, b ? b.e : null]);
  });
  return paires;
}
