// Alternatives d’un exercice et adaptation d’un programme au matériel et à la santé (docs/PLAN.md § 8.1, § 9.2).
import { faisableOuVariante } from './materiel';
import type { Programme } from './modele';
import { notation } from './notation';
import { regleParDefaut } from './progression';
import type { Contexte } from './recherche';
import { aRemplacer, avisSante } from './sante';
import type { Exercice } from './types';

export interface Alternative {
  exercice: Exercice;
  /** Même schéma de mouvement que l’exercice d’origine. */
  memeMouvement: boolean;
  score: number;
}

/**
 * Alternatives possibles avec le matériel et compatibles avec la santé : même type, même muscle cible ;
 * le même mouvement d’abord, puis la meilleure note.
 */
export function alternatives(ex: Exercice, tous: readonly Exercice[], ctx: Contexte): Alternative[] {
  const cible = ex.muscles.principaux[0];
  const memeFamille = (e: Exercice) =>
    ex.type === 'force' || ex.type === 'gainage' ? e.type === 'force' || e.type === 'gainage' : e.type === ex.type;
  return tous
    .filter(
      (e) =>
        e.id !== ex.id &&
        memeFamille(e) &&
        (cible === undefined ? e.mouvement === ex.mouvement : e.muscles.principaux.includes(cible)) &&
        faisableOuVariante(e, ctx.materiel) &&
        !aRemplacer(e, ctx.sante),
    )
    .map((e) => ({
      exercice: e,
      memeMouvement: e.mouvement === ex.mouvement,
      score: notation(e, ctx.notesPerso.get(e.id))?.score ?? 0,
    }))
    .sort(
      (a, b) =>
        Number(b.memeMouvement) - Number(a.memeMouvement) ||
        b.score - a.score ||
        Math.abs(a.exercice.niveau - ex.niveau) - Math.abs(b.exercice.niveau - ex.niveau),
    );
}

export interface Remplacement {
  seanceId: string;
  cle: string;
  avant: string;
  apres: string | null;
  raison: 'materiel' | 'sante';
}

/** « Adapter à mon matériel » : chaque exercice absent ou à éviter remplacé par sa meilleure alternative. */
export function adapterProgramme(
  programme: Programme,
  parId: ReadonlyMap<string, Exercice>,
  tous: readonly Exercice[],
  ctx: Contexte,
): { programme: Programme; remplacements: Remplacement[] } {
  const remplacements: Remplacement[] = [];
  const seances = programme.seances.map((s) => ({
    ...s,
    exercices: s.exercices.map((ligne) => {
      const ex = parId.get(ligne.exerciceId);
      if (!ex) return ligne;
      const manque = !faisableOuVariante(ex, ctx.materiel);
      const sante = !manque && aRemplacer(ex, ctx.sante);
      if (!manque && !sante) return ligne;
      const choix = alternatives(ex, tous, ctx)[0]?.exercice ?? null;
      remplacements.push({ seanceId: s.id, cle: ligne.cle, avant: ex.id, apres: choix?.id ?? null, raison: manque ? 'materiel' : 'sante' });
      if (!choix) return ligne;
      return {
        ...ligne,
        exerciceId: choix.id,
        repetitions: choix.repetitions,
        progression: ligne.progression === 'aucune' ? ligne.progression : regleParDefaut(choix),
      };
    }),
  }));
  return { programme: { ...programme, seances }, remplacements };
}

/** Exercices d’un programme qui posent question : matériel absent ou avis santé. */
export function pointsDuProgramme(programme: Programme, parId: ReadonlyMap<string, Exercice>, ctx: Contexte) {
  let manquants = 0;
  let sante = 0;
  for (const s of programme.seances)
    for (const l of s.exercices) {
      const ex = parId.get(l.exerciceId);
      if (!ex) continue;
      if (!faisableOuVariante(ex, ctx.materiel)) manquants++;
      else if (avisSante(ex, ctx.sante).niveau === 'eviter') sante++;
    }
  return { manquants, sante };
}
