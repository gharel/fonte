// Séance courte du jour (docs/specs/004-seance-courte.md) : la séance prévue en moins de temps, sans toucher au programme.
// Temps et supersets [23] ; structure des séries et ordre des exercices [51] ; échauffement gardé [27].
import { dureeSeance } from './generateur';
import type { ExerciceModele, Reglages, SeanceModele } from './modele';
import { estPolyArticulaire } from './repos';
import { apparier } from './supersets';
import type { Exercice } from './types';

export const MINUTES_COURTES = [45, 30, 20] as const;

/** Temps proposés : ceux qui raccourcissent vraiment la séance. */
export function minutesProposees(complete: number): number[] {
  return MINUTES_COURTES.filter((m) => m < complete);
}

export interface SeanceCourte {
  modele: SeanceModele;
  /** Clés des lignes retirées aujourd’hui, dans l’ordre de la séance. */
  retires: string[];
  /** Durée estimée de la séance courte, en minutes. */
  minutes: number;
  /** Durée estimée de la séance complète. */
  complete: number;
  /** La séance courte dépasse encore le temps choisi (il ne reste qu’un exercice). */
  depasse: boolean;
}

/** Rang de retrait : les poly-articulaires restent le plus longtemps ; gainage, mobilité et étirements partent d’abord. */
function rang(ex: Exercice | undefined): number {
  if (!ex) return 3;
  if (ex.type === 'force') return estPolyArticulaire(ex) ? 0 : 1;
  if (ex.type === 'gainage') return 2;
  return 3;
}

const LETTRES = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

function sansSuperset(l: ExerciceModele): ExerciceModele {
  const reste = { ...l };
  delete reste.superset;
  return reste;
}

/**
 * Supersets : ceux déjà prévus restent ; les autres exercices de force ou de gainage s’apparient (groupes différents,
 * sinon aucun muscle commun). Un exercice apparié rejoint son partenaire ; les lettres sont reprises dans l’ordre.
 */
function apparierLignes(lignes: readonly ExerciceModele[], parId: ReadonlyMap<string, Exercice>): ExerciceModele[] {
  const membres = new Map<string, number>();
  for (const l of lignes) if (l.superset) membres.set(l.superset, (membres.get(l.superset) ?? 0) + 1);
  const nettes = lignes.map((l) => (!l.superset || (membres.get(l.superset) ?? 0) >= 2 ? l : sansSuperset(l)));
  const seules = nettes.filter((l) => {
    const ex = parId.get(l.exerciceId);
    return !l.superset && ex !== undefined && (ex.type === 'force' || ex.type === 'gainage');
  });
  const partenaire = new Map<string, ExerciceModele>();
  const suiveurs = new Set<string>();
  for (const [a, b] of apparier(seules, (l) => parId.get(l.exerciceId) as Exercice))
    if (b) {
      partenaire.set(a.cle, b);
      suiveurs.add(b.cle);
    }
  // Unités dans l’ordre de la séance : superset prévu, nouvelle paire, ou exercice seul.
  const unites: ExerciceModele[][] = [];
  const vus = new Set<string>();
  for (const l of nettes) {
    if (vus.has(l.cle) || suiveurs.has(l.cle)) continue;
    const unite = l.superset ? nettes.filter((x) => x.superset === l.superset) : [l, ...(partenaire.has(l.cle) ? [partenaire.get(l.cle) as ExerciceModele] : [])];
    for (const x of unite) vus.add(x.cle);
    unites.push(unite);
  }
  let n = 0;
  return unites.flatMap((u) => {
    if (u.length < 2) return u.map(sansSuperset);
    const lettre = LETTRES[n++] ?? String(n);
    return u.map((l) => ({ ...l, superset: lettre }));
  });
}

/** La séance raccourcie pour tenir en `minutes`, ou la séance telle quelle si elle y tient déjà. */
export function raccourcirSeance(modele: SeanceModele, minutes: number, parId: ReadonlyMap<string, Exercice>, reglages: Reglages): SeanceCourte {
  const duree = (m: SeanceModele) => dureeSeance(m, parId, reglages);
  const complete = duree(modele);
  if (complete <= minutes) return { modele, retires: [], minutes: complete, complete, depasse: false };

  // 1. Le retour au calme, facultatif, saute.
  let m: SeanceModele = { ...modele, etirements: 'aucun' };
  // 2. Supersets.
  if (duree(m) > minutes) m = { ...m, exercices: apparierLignes(m.exercices, parId) };
  // 3. Retrait des exercices les moins prioritaires : rang le plus haut, puis le plus tard dans la séance.
  const position = new Map(modele.exercices.map((l, i) => [l.cle, i]));
  while (duree(m) > minutes && m.exercices.length > 1) {
    const victime = [...m.exercices].sort(
      (a, b) => rang(parId.get(b.exerciceId)) - rang(parId.get(a.exerciceId)) || (position.get(b.cle) ?? 0) - (position.get(a.cle) ?? 0),
    )[0];
    if (!victime) break;
    m = { ...m, exercices: apparierLignes(m.exercices.filter((l) => l.cle !== victime.cle), parId) };
  }
  const gardees = new Set(m.exercices.map((l) => l.cle));
  const finale = duree(m);
  return { modele: m, retires: modele.exercices.filter((l) => !gardees.has(l.cle)).map((l) => l.cle), minutes: finale, complete, depasse: finale > minutes };
}
