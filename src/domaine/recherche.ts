// Recherche et filtres de la bibliothèque (docs/PLAN.md § 5.3).
import { faisable } from './materiel';
import type { ProblemeDeclare } from './modele';
import { notation, ORDRE_TIERS } from './notation';
import { avisSante } from './sante';
import { normaliser } from './texte';
import type { Exercice, Materiel, Mouvement, Muscle, Tier, TypeExercice } from './types';

/** Facette : selon le profil, tout, ou un choix précis (spec 007). */
export type Portee = 'moi' | 'tout' | 'choix';

export interface Filtres {
  texte: string;
  /** Raccourci du sélecteur d’exercice en séance : vrai = matériel du profil, faux = tout. */
  monMateriel: boolean;
  materiel: Portee;
  materielChoisi: readonly Materiel[];
  sante: Portee;
  /** Identifiants de problèmes, comptés « en cours ». */
  santeChoisie: readonly string[];
  muscle: Muscle | null;
  type: TypeExercice | null;
  mouvement: Mouvement | null;
  niveau: 1 | 2 | 3 | null;
  tier: Tier | null;
}

export const FILTRES_VIDES: Filtres = {
  texte: '',
  monMateriel: true,
  materiel: 'moi',
  materielChoisi: [],
  sante: 'moi',
  santeChoisie: [],
  muscle: null,
  type: null,
  mouvement: null,
  niveau: null,
  tier: null,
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
    t = normaliser([ex.nom, ...ex.alias, ...(ex.declinaisons ?? []).map((d) => d.nom)].join(' | '));
    indexTexte.set(ex, t);
  }
  return t;
}

/** Tous les mots de la requête doivent se trouver dans le nom, un alias ou une déclinaison (« hip trust » trouve « hip thrust » par l’alias). */
export function correspond(ex: Exercice, requete: string): boolean {
  const mots = normaliser(requete).split(' ').filter(Boolean);
  if (mots.length === 0) return true;
  // Un numéro seul (« 37 » ou « n° 37 ») trouve l’exercice de ce numéro.
  const numero = /^(?:n°?\s*)?(\d+)$/.exec(requete.trim().toLowerCase());
  if (numero && ex.num === Number(numero[1])) return true;
  const t = texteDe(ex);
  const compact = t.replace(/ /g, '');
  return mots.every((m) => t.includes(m) || compact.includes(m));
}

/** Matériel qui borne la liste, ou null pour tout montrer. */
export function materielRetenu(f: Filtres, ctx: Contexte): ReadonlySet<Materiel> | null {
  if (f.materiel === 'tout' || !f.monMateriel) return null;
  return f.materiel === 'choix' ? new Set(f.materielChoisi) : ctx.materiel;
}

/** Problèmes de santé dont les exercices « à éviter » sont masqués. */
export function santeRetenue(f: Filtres, ctx: Contexte): readonly ProblemeDeclare[] {
  if (f.sante === 'tout') return [];
  if (f.sante === 'moi') return ctx.sante;
  return f.santeChoisie.map((id) => ({ id, etat: 'en-cours', comportement: 'avertir' }));
}

export function filtrer(exercices: readonly Exercice[], f: Filtres, ctx: Contexte): Exercice[] {
  return exercices.filter((ex) => {
    if (f.type && ex.type !== f.type) return false;
    if (f.mouvement && ex.mouvement !== f.mouvement) return false;
    if (f.niveau && ex.niveau !== f.niveau) return false;
    if (f.muscle && !ex.muscles.principaux.includes(f.muscle) && !ex.muscles.secondaires.includes(f.muscle)) return false;
    const materiel = materielRetenu(f, ctx);
    // Une déclinaison faisable suffit à montrer l’exercice dans la bibliothèque (spec 013).
    if (materiel && !faisable(ex, materiel) && !(ex.declinaisons ?? []).some((d) => faisable(d, materiel))) return false;
    if (f.tier && notation(ex, ctx.notesPerso.get(ex.id))?.tier !== f.tier) return false;
    const sante = santeRetenue(f, ctx);
    if (sante.length && avisSante(ex, sante).niveau === 'eviter') return false;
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

/** Ordre de la liste : note (tier puis score, par défaut), numéro de l’exercice ou nom. */
export type Ordre = 'note' | 'numero' | 'nom';
export const ORDRES: readonly Ordre[] = ['note', 'numero', 'nom'];

export function ordonner(exercices: readonly Exercice[], ordre: Ordre, notesPerso: ReadonlyMap<string, number>): Exercice[] {
  if (ordre === 'numero') return [...exercices].sort((a, b) => a.num - b.num || a.nom.localeCompare(b.nom, 'fr'));
  if (ordre === 'nom') return [...exercices].sort((a, b) => a.nom.localeCompare(b.nom, 'fr') || a.num - b.num);
  return trier(exercices, notesPerso);
}

/** Exercices voisins d’une fiche dans la liste affichée (balayage d’une fiche à l’autre). */
export function voisins<T extends { id: string }>(liste: readonly T[], id: string): { precedent: T | undefined; suivant: T | undefined } {
  const i = liste.findIndex((x) => x.id === id);
  if (i < 0) return { precedent: undefined, suivant: undefined };
  return { precedent: liste[i - 1], suivant: liste[i + 1] };
}
