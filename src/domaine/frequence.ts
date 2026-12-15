// Fréquence par muscle et nombre d’exercices par muscle (docs/specs/014-frequence-et-deux-exercices.md).
// Fréquence : au moins deux fois par semaine [17] ; sans effet net sur l’hypertrophie à volume égal, utile pour la force [16].
import type { Programme } from './modele';
import type { Exercice, Muscle } from './types';

/** Grands groupes dont la fréquence est vérifiée : le dos compte le grand dorsal ou le haut du dos. */
export const GRANDS_MUSCLES: readonly (readonly Muscle[])[] = [['pectoraux'], ['grand-dorsal', 'haut-du-dos'], ['quadriceps'], ['ischio-jambiers'], ['fessiers']];

/** Fréquence d’un grand groupe : celle du muscle du groupe le plus souvent travaillé. */
export function frequenceGroupe(frequence: ReadonlyMap<Muscle, number>, groupe: readonly Muscle[]): number {
  return Math.max(0, ...groupe.map((m) => frequence.get(m) ?? 0));
}

/** Exercices différents au plus par premier muscle principal, sur la semaine. */
export const EXERCICES_PAR_MUSCLE = 2;

const travaille = (ex: Exercice | undefined): ex is Exercice => !!ex && (ex.type === 'force' || ex.type === 'gainage');

/**
 * Fois par semaine où chaque muscle est travaillé, en muscle principal ou secondaire : chaque séance type revient
 * parSemaine / nombre de séances fois par semaine. Arrondi au dixième.
 */
export function frequenceParMuscle(programme: Programme, parId: ReadonlyMap<string, Exercice>): Map<Muscle, number> {
  const facteur = programme.seances.length ? programme.parSemaine / programme.seances.length : 0;
  const total = new Map<Muscle, number>();
  for (const s of programme.seances) {
    const muscles = new Set<Muscle>();
    for (const l of s.exercices) {
      const ex = parId.get(l.exerciceId);
      if (travaille(ex)) for (const m of [...ex.muscles.principaux, ...ex.muscles.secondaires]) muscles.add(m);
    }
    for (const m of muscles) total.set(m, (total.get(m) ?? 0) + facteur);
  }
  for (const [m, n] of total) total.set(m, Math.round(n * 10) / 10);
  return total;
}

/** Exercices différents par premier muscle principal (une déclinaison compte pour l’exercice qu’elle remplace). */
export function exercicesParMuscle(programme: Programme, parId: ReadonlyMap<string, Exercice>): Map<Muscle, Set<string>> {
  const total = new Map<Muscle, Set<string>>();
  for (const s of programme.seances)
    for (const l of s.exercices) {
      const ex = parId.get(l.exerciceId);
      const m = travaille(ex) ? ex.muscles.principaux[0] : undefined;
      if (!ex || !m) continue;
      const ids = total.get(m) ?? new Set<string>();
      ids.add(ex.id);
      total.set(m, ids);
    }
  return total;
}

/** Muscles qui dépassent deux exercices différents, avec leur nombre, du plus chargé au moins chargé. */
export function depassements(programme: Programme, parId: ReadonlyMap<string, Exercice>): [Muscle, number][] {
  return [...exercicesParMuscle(programme, parId)]
    .map(([m, ids]): [Muscle, number] => [m, ids.size])
    .filter(([, n]) => n > EXERCICES_PAR_MUSCLE)
    .sort((a, b) => b[1] - a[1]);
}

/** Fréquence des grands muscles présents : la plus basse et la plus haute, ou null s’il n’y en a aucun. */
export function fourchetteFrequence(frequence: ReadonlyMap<Muscle, number>): [number, number] | null {
  const valeurs = GRANDS_MUSCLES.map((g) => frequenceGroupe(frequence, g)).filter((n) => n > 0);
  if (valeurs.length === 0) return null;
  return [Math.min(...valeurs), Math.max(...valeurs)];
}

/** Score de fréquence pour départager deux programmes : moyenne des grands muscles, plafonnée à 3 par muscle. */
export function scoreFrequence(frequence: ReadonlyMap<Muscle, number>): number {
  return Math.round((GRANDS_MUSCLES.reduce((n, g) => n + Math.min(3, frequenceGroupe(frequence, g)), 0) / GRANDS_MUSCLES.length) * 100) / 100;
}
