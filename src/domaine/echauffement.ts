// Échauffement et retour au calme composés pour une séance (docs/PLAN.md § 9.1) [27] [28a] [30].
import { faisable } from './materiel';
import type { ElementGuide, ProblemeDeclare } from './modele';
import { avisSante } from './sante';
import type { Exercice, Materiel, Muscle, Zone } from './types';

export interface SerieApproche {
  pourcent: number;
  repetitions: number;
  charge: number;
}

const APPROCHE: [number, number][] = [
  [0.5, 8],
  [0.7, 4],
  [0.85, 2],
];

/** Séries d’approche du premier exercice d’un muscle : 50 % × 8, 70 % × 4, 85 % × 2, arrondies au palier. */
export function seriesApproche(chargeTravail: number, pas: number): SerieApproche[] {
  if (!(chargeTravail > 0) || !(pas > 0) || chargeTravail < pas * 3) return [];
  const resultat: SerieApproche[] = [];
  for (const [p, r] of APPROCHE) {
    const charge = Math.round((chargeTravail * p) / pas) * pas;
    if (charge <= 0 || charge >= chargeTravail) continue;
    if (resultat.some((s) => s.charge === charge)) continue;
    resultat.push({ pourcent: Math.round(p * 100), repetitions: r, charge: Math.round(charge * 100) / 100 });
  }
  return resultat;
}

interface Choix {
  materiel: ReadonlySet<Materiel>;
  sante: readonly ProblemeDeclare[];
}

const convient = (ex: Exercice, c: Choix) => faisable(ex, c.materiel) && avisSante(ex, c.sante).niveau !== 'eviter' && avisSante(ex, c.sante).niveau !== 'adapter';

const milieu = ([a, b]: readonly [number, number]) => Math.round((a + b) / 2);

/** Activité générale (2 min), puis mobilité des articulations de la séance (4 mouvements au plus) : 5 à 8 min. */
export function composerEchauffement(seance: readonly Exercice[], bibliotheque: readonly Exercice[], c: Choix): ElementGuide[] {
  const elements: ElementGuide[] = [];
  const general = ['jumping-jack', 'montees-genoux', 'marche-rapide-sur-place']
    .map((id) => bibliotheque.find((e) => e.id === id))
    .find((e): e is Exercice => e !== undefined && convient(e, c));
  if (general) elements.push({ exerciceId: general.id, quantite: general.mesure === 'duree' ? 120 : milieu(general.repetitions) });

  const frequence = new Map<Zone, number>();
  for (const ex of seance) for (const z of ex.zones) if (z !== 'corps-entier') frequence.set(z, (frequence.get(z) ?? 0) + 1);
  const zones = [...frequence].sort((a, b) => b[1] - a[1]).map(([z]) => z);
  const candidats = bibliotheque.filter(
    (e) => (e.type === 'echauffement' || e.type === 'mobilite') && e.id !== general?.id && e.mouvement !== 'cardio' && convient(e, c),
  );
  const couvertes = new Set<Zone>();
  for (const z of zones) {
    if (elements.length >= 5) break;
    if (couvertes.has(z)) continue;
    const choix = candidats
      .filter((e) => e.zones.includes(z) && !elements.some((el) => el.exerciceId === e.id))
      .sort((a, b) => b.zones.filter((x) => zones.includes(x)).length - a.zones.filter((x) => zones.includes(x)).length)[0];
    if (!choix) continue;
    choix.zones.forEach((x) => couvertes.add(x));
    elements.push({ exerciceId: choix.id, quantite: milieu(choix.repetitions) });
  }
  return elements;
}

/** Étirements des muscles les plus travaillés : 5 au plus, 2 × 20 à 30 s, pour la souplesse et le confort. */
export function composerRetourAuCalme(
  seance: readonly { exercice: Exercice; series: number }[],
  bibliotheque: readonly Exercice[],
  c: Choix,
): ElementGuide[] {
  const poids = new Map<Muscle, number>();
  for (const { exercice, series } of seance)
    for (const m of exercice.muscles.principaux) poids.set(m, (poids.get(m) ?? 0) + series);
  const muscles = [...poids].sort((a, b) => b[1] - a[1]).map(([m]) => m);
  const etirements = bibliotheque.filter((e) => e.type === 'etirement' && convient(e, c));
  const elements: ElementGuide[] = [];
  for (const m of muscles) {
    if (elements.length >= 5) break;
    const choix = etirements.find((e) => e.muscles.principaux[0] === m && !elements.some((el) => el.exerciceId === e.id))
      ?? etirements.find((e) => e.muscles.principaux.includes(m) && !elements.some((el) => el.exerciceId === e.id));
    if (choix) elements.push({ exerciceId: choix.id, quantite: 30 });
  }
  return elements;
}
