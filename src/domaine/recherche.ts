// Recherche et filtres de la bibliothèque (docs/PLAN.md § 5.3).
import { faisable } from './materiel';
import type { ProblemeDeclare } from './modele';
import { notation, ORDRE_TIERS } from './notation';
import { avisSante } from './sante';
import { normaliser } from './texte';
import type { Exercice, Materiel, Mouvement, Muscle, Tier, TypeExercice } from './types';

export interface Filtres {
  texte: string;
  monMateriel: boolean;
  muscle: Muscle | null;
  type: TypeExercice | null;
  mouvement: Mouvement | null;
  niveau: 1 | 2 | 3 | null;
  tier: Tier | null;
  /** Masquer les exercices « à éviter » pour la santé déclarée. */
  compatibleSante: boolean;
}

export const FILTRES_VIDES: Filtres = {
  texte: '',
  monMateriel: true,
  muscle: null,
  type: null,
  mouvement: null,
  niveau: null,
  tier: null,
  compatibleSante: false,
};

export interface Contexte {
  materiel: ReadonlySet<Materiel>;
  sante: readonly ProblemeDeclare[];
  notesPerso: ReadonlyMap<string, number>;
}

const indexTexte = new WeakMap<Exercice, string>();
function texteDe(ex: Exercice): string {
  let t = indexTexte.get(ex);
  if (t === undefined) {
    t = normaliser([ex.nom, ...ex.alias].join(' | '));
    indexTexte.set(ex, t);
  }
  return t;
}

/** Tous les mots de la requête doivent se trouver dans le nom ou un alias (« hip trust » trouve « hip thrust » par l’alias). */
export function correspond(ex: Exercice, requete: string): boolean {
  const mots = normaliser(requete).split(' ').filter(Boolean);
  if (mots.length === 0) return true;
  const t = texteDe(ex);
  const compact = t.replace(/ /g, '');
  return mots.every((m) => t.includes(m) || compact.includes(m));
}

export function filtrer(exercices: readonly Exercice[], f: Filtres, ctx: Contexte): Exercice[] {
  return exercices.filter((ex) => {
    if (f.type && ex.type !== f.type) return false;
    if (f.mouvement && ex.mouvement !== f.mouvement) return false;
    if (f.niveau && ex.niveau !== f.niveau) return false;
    if (f.muscle && !ex.muscles.principaux.includes(f.muscle) && !ex.muscles.secondaires.includes(f.muscle)) return false;
    if (f.monMateriel && !faisable(ex, ctx.materiel)) return false;
    if (f.tier && notation(ex, ctx.notesPerso.get(ex.id))?.tier !== f.tier) return false;
    if (f.compatibleSante && avisSante(ex, ctx.sante).niveau === 'eviter') return false;
    return correspond(ex, f.texte);
  });
}

/** Tri de la liste : tier puis score, les exercices non notés ensuite, puis le nom. */
export function trier(exercices: readonly Exercice[], notesPerso: ReadonlyMap<string, number>): Exercice[] {
  const cle = (ex: Exercice) => {
    const n = notation(ex, notesPerso.get(ex.id));
    return n ? ORDRE_TIERS.indexOf(n.tier) * 100 - n.score : 1000;
  };
  return [...exercices].sort((a, b) => cle(a) - cle(b) || a.nom.localeCompare(b.nom, 'fr'));
}

/** Vue « tier list » : exercices notés, rangés par tier. */
export function parTier(exercices: readonly Exercice[], notesPerso: ReadonlyMap<string, number>): Map<Tier, Exercice[]> {
  const groupes = new Map<Tier, Exercice[]>(ORDRE_TIERS.map((t) => [t, []]));
  for (const ex of trier(exercices, notesPerso)) {
    const n = notation(ex, notesPerso.get(ex.id));
    if (n) groupes.get(n.tier)?.push(ex);
  }
  return groupes;
}
