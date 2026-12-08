// Muscles de Fonte vers les zones du dessin (carte-musculaire.json, react-native-body-highlighter, MIT).
import type { Muscle } from '../domaine/types';

export type VueCarte = 'face' | 'dos';

export const ZONES_MUSCLE: Record<Muscle, [VueCarte, string][]> = {
  pectoraux: [['face', 'chest']],
  'deltoide-anterieur': [['face', 'deltoids']],
  'deltoide-lateral': [['face', 'deltoids'], ['dos', 'deltoids']],
  'deltoide-posterieur': [['dos', 'deltoids']],
  coiffe: [['dos', 'deltoids']],
  biceps: [['face', 'biceps']],
  triceps: [['face', 'triceps'], ['dos', 'triceps']],
  'avant-bras': [['face', 'forearm'], ['dos', 'forearm']],
  trapezes: [['face', 'trapezius'], ['dos', 'trapezius']],
  'grand-dorsal': [['dos', 'upper-back']],
  'haut-du-dos': [['dos', 'upper-back']],
  lombaires: [['dos', 'lower-back']],
  abdominaux: [['face', 'abs']],
  obliques: [['face', 'obliques']],
  fessiers: [['dos', 'gluteal']],
  'moyen-fessier': [['dos', 'gluteal']],
  quadriceps: [['face', 'quadriceps']],
  'ischio-jambiers': [['dos', 'hamstring']],
  adducteurs: [['face', 'adductors'], ['dos', 'adductors']],
  'flechisseurs-hanche': [['face', 'quadriceps']],
  mollets: [['face', 'calves'], ['dos', 'calves']],
  tibial: [['face', 'tibialis']],
  cou: [['face', 'neck'], ['dos', 'neck']],
};

/**
 * Muscles sans zone propre dans le dessin : ils allument une zone voisine, ce que la fiche dit sous la carte
 * (audit du 6 décembre 2026, docs/specs/010-audit-exercices.md).
 */
export const ZONES_APPROCHEES: Partial<Record<Muscle, string>> = {
  coiffe: 'sur les deltoïdes',
  'moyen-fessier': 'sur les fessiers',
  'flechisseurs-hanche': 'en haut de la cuisse',
  'grand-dorsal': 'avec le haut du dos',
  'haut-du-dos': 'avec le grand dorsal',
};
