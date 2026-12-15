// Alternatives d’un exercice et adaptation d’un programme au matériel et à la santé (docs/PLAN.md § 8.1, § 9.2).
import { EXERCICES_PAR_MUSCLE } from './frequence';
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

/**
 * « Adapter à mon matériel » : chaque exercice absent ou à éviter remplacé par sa meilleure alternative,
 * en gardant deux exercices différents au plus par muscle cible (spec 014) : un exercice déjà au programme
 * passe devant un troisième ; s’il n’y en a pas, la meilleure alternative reste.
 */
export function adapterProgramme(
  programme: Programme,
  parId: ReadonlyMap<string, Exercice>,
  tous: readonly Exercice[],
  ctx: Contexte,
): { programme: Programme; remplacements: Remplacement[] } {
  const remplacements: Remplacement[] = [];
  /** Exercices du programme, mis à jour à chaque remplacement : clé de ligne → exercice. */
  const actuels = new Map<string, string>(programme.seances.flatMap((s) => s.exercices.map((l): [string, string] => [`${s.id}/${l.cle}`, l.exerciceId])));
  const convient = (e: Exercice, cle: string) => {
    const m = e.muscles.principaux[0];
    const autres = [...actuels].filter(([k]) => k !== cle).map(([, id]) => parId.get(id)).filter((x): x is Exercice => !!x);
    if (autres.some((x) => x.id === e.id)) return true;
    return new Set(autres.filter((x) => x.muscles.principaux[0] === m && (x.type === 'force' || x.type === 'gainage')).map((x) => x.id)).size < EXERCICES_PAR_MUSCLE;
  };
  const seances = programme.seances.map((s) => ({
    ...s,
    exercices: s.exercices.map((ligne) => {
      const ex = parId.get(ligne.exerciceId);
      if (!ex) return ligne;
      const manque = !faisableOuVariante(ex, ctx.materiel);
      const sante = !manque && aRemplacer(ex, ctx.sante);
      if (!manque && !sante) return ligne;
      const cle = `${s.id}/${ligne.cle}`;
      const liste = alternatives(ex, tous, ctx).map((a) => a.exercice);
      const choix = liste.find((e) => convient(e, cle)) ?? liste[0] ?? null;
      if (choix) actuels.set(cle, choix.id);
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
