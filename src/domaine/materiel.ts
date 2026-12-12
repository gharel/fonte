// Matériel : libellés, et disponibilité d’un exercice selon ce que l’on possède.
import type { Declinaison, Exercice, Materiel } from './types';

export const LIBELLES_MATERIEL: Record<Materiel, string> = {
  halteres: 'Haltères',
  kettlebell: 'Kettlebell',
  barre: 'Barre',
  disque: 'Disques',
  banc: 'Banc plat',
  'banc-inclinable': 'Banc inclinable',
  elastique: 'Élastiques',
  'mini-bande': 'Mini-bandes',
  'ancrage-porte': 'Ancrage de porte',
  poulie: 'Poulie',
  'barre-traction': 'Barre de traction',
  'barres-dips': 'Barres de dips',
  parallettes: 'Parallettes',
  anneaux: 'Anneaux',
  sangles: 'Sangles de suspension',
  step: 'Step ou marche',
  'swiss-ball': 'Swiss ball',
  rouleau: 'Rouleau de massage',
  tapis: 'Tapis',
  chaise: 'Chaise solide',
  mur: 'Mur',
};

/** Ce que tout le monde a chez soi : jamais demandé. */
export const TOUJOURS_LA: readonly Materiel[] = ['tapis', 'chaise', 'mur'];

/** Ordre et regroupement de l’écran « Matériel ». */
export const GROUPES_MATERIEL: { titre: string; materiel: Materiel[] }[] = [
  { titre: 'Charges', materiel: ['halteres', 'kettlebell'] },
  { titre: 'Bancs et appuis', materiel: ['banc', 'step', 'parallettes', 'barres-dips'] },
  { titre: 'Élastiques et poulie', materiel: ['elastique', 'mini-bande', 'ancrage-porte', 'poulie'] },
  { titre: 'Suspension', materiel: ['barre-traction', 'anneaux', 'sangles'] },
];

/** Un exercice est faisable si l’une de ses combinaisons de matériel est complète. */
export function faisable(ex: Pick<Exercice, 'materiel'>, possede: ReadonlySet<Materiel>): boolean {
  return ex.materiel.some((combo) => combo.every((m) => TOUJOURS_LA.includes(m) || possede.has(m)));
}

/**
 * La déclinaison à faire quand l’exercice lui-même ne l’est pas avec ce matériel : la première faisable.
 * undefined si l’exercice est faisable tel quel, ou si rien ne l’est.
 */
export function varianteAFaire(ex: Pick<Exercice, 'materiel' | 'declinaisons'>, possede: ReadonlySet<Materiel>): Declinaison | undefined {
  if (faisable(ex, possede)) return undefined;
  return (ex.declinaisons ?? []).find((d) => faisable(d, possede));
}

/** Faisable tel quel ou par l’une de ses déclinaisons : les programmes proposent alors la déclinaison. */
export function faisableOuVariante(ex: Pick<Exercice, 'materiel' | 'declinaisons'>, possede: ReadonlySet<Materiel>): boolean {
  return faisable(ex, possede) || varianteAFaire(ex, possede) !== undefined;
}

/** Combinaison en clair : « Haltères et banc plat ». */
export function texteMateriel(combo: readonly Materiel[]): string {
  const utiles = combo.filter((m) => m !== 'tapis');
  if (utiles.length === 0) return 'Aucun matériel';
  const noms = utiles.map((m) => LIBELLES_MATERIEL[m].toLowerCase());
  const texte = noms.length === 1 ? (noms[0] ?? '') : `${noms.slice(0, -1).join(', ')} et ${noms.at(-1) ?? ''}`;
  return texte.charAt(0).toUpperCase() + texte.slice(1);
}
