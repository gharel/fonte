// Repos conseillé et minuteur fondé sur l’heure de fin (docs/PLAN.md § 9.3) [19a] [19b].
import type { ExerciceModele, Reglages } from './modele';
import type { Exercice, Mouvement } from './types';

const POLY: readonly Mouvement[] = [
  'pousser-horizontal',
  'pousser-vertical',
  'tirer-horizontal',
  'tirer-vertical',
  'squat',
  'charniere',
  'fente',
  'pont',
  'porter',
  'corps-entier',
];

export const estPolyArticulaire = (ex: Exercice): boolean => POLY.includes(ex.mouvement);

/** Repos en secondes : celui de la ligne, sinon celui de l’exercice, sinon le défaut des réglages. */
export function reposConseille(ex: Exercice, ligne: Pick<ExerciceModele, 'repos' | 'superset'> | undefined, r: Reglages): number {
  if (ligne?.repos !== undefined) return ligne.repos;
  if (ex.type === 'echauffement' || ex.type === 'mobilite' || ex.type === 'etirement') return 0;
  if (ligne?.superset) return r.reposSuperset;
  if (ex.repos !== undefined) return ex.repos;
  if (ex.type === 'gainage') return r.reposGainage;
  return estPolyArticulaire(ex) ? r.reposPoly : r.reposIsolation;
}

/** Secondes restantes avant l’heure de fin : juste après une mise en veille ou un changement d’appli. */
export function restant(fin: number, maintenant: number): number {
  return Math.max(0, (fin - maintenant) / 1000);
}

/** Décale l’heure de fin (−15 s, +15 s), sans repasser sous l’instant présent. */
export function decaler(fin: number, secondes: number, maintenant: number): number {
  return Math.max(maintenant, fin + secondes * 1000);
}
