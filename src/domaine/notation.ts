// Note des exercices (ADR 0003) : cinq critères de 0 à 5, pondérés, score sur 10, tier calculé.
import type { Exercice, NoteExercice, Tier } from './types';

export const POIDS = {
  etirement: 3,
  stabilite: 2,
  progression: 2,
  amplitude: 1,
  securite: 2,
} as const;

export type Critere = keyof typeof POIDS;
export const CRITERES: Critere[] = ['etirement', 'stabilite', 'progression', 'amplitude', 'securite'];

export const LIBELLES_CRITERES: Record<Critere, string> = {
  etirement: 'Étirement sous charge',
  stabilite: 'Stabilité',
  progression: 'Progression',
  amplitude: 'Amplitude',
  securite: 'Bénéfice/risque',
};

const TOTAL_POIDS = Object.values(POIDS).reduce((a, b) => a + b, 0);

/** Score sur 10, arrondi au dixième. */
export function score(note: Pick<NoteExercice, Critere>): number {
  const somme = CRITERES.reduce((s, c) => s + note[c] * POIDS[c], 0);
  return Math.round((somme / (TOTAL_POIDS * 5)) * 100) / 10;
}

export const SEUILS: [Tier, number][] = [
  ['S', 8.5],
  ['A', 7.5],
  ['B', 6],
  ['C', 4.5],
  ['D', 0],
];

export function tierDe(s: number): Tier {
  for (const [t, seuil] of SEUILS) if (s >= seuil) return t;
  return 'D';
}

export interface Notation {
  score: number;
  tier: Tier;
  /** La note posée par l’utilisateur remplace celle de Fonte pour le tri. */
  perso: boolean;
}

/** Notation affichée : la note personnelle (sur 10) prime si elle existe. */
export function notation(ex: Exercice, notePerso?: number): Notation | undefined {
  if (notePerso !== undefined) {
    const s = Math.max(0, Math.min(10, Math.round(notePerso * 10) / 10));
    return { score: s, tier: tierDe(s), perso: true };
  }
  if (!ex.note) return undefined;
  const s = score(ex.note);
  return { score: s, tier: tierDe(s), perso: false };
}

export const ORDRE_TIERS: Tier[] = ['S', 'A', 'B', 'C', 'D'];
