import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../../src/donnees/exercices';
import { CHARGES_LIBRES } from '../../src/donnees/exercices/charges-libres';
import { ECHAUFFEMENT_MOBILITE_ETIREMENTS } from '../../src/donnees/exercices/echauffement-mobilite-etirements';
import { ELASTIQUES_POULIE_SUSPENSION } from '../../src/donnees/exercices/elastiques-poulie-suspension';
import { POIDS_DU_CORPS } from '../../src/donnees/exercices/poids-du-corps';
import { SOURCES } from '../../src/donnees/sources';
import { ATOUTS, CONTRAINTES, MATERIELS, MOUVEMENTS, MUSCLES, TYPES, ZONES, type Exercice } from '../../src/domaine/types';

const FICHIERS: [string, Exercice[]][] = [
  ['poids-du-corps', POIDS_DU_CORPS],
  ['charges-libres', CHARGES_LIBRES],
  ['elastiques-poulie-suspension', ELASTIQUES_POULIE_SUSPENSION],
  ['echauffement-mobilite-etirements', ECHAUFFEMENT_MOBILITE_ETIREMENTS],
];
const IDS = new Set(EXERCICES.map((e) => e.id));

function textes(e: Exercice): string[] {
  return [e.nom, ...e.alias, ...e.consignes, ...e.erreurs, e.respiration ?? '', e.note?.commentaire ?? ''];
}

/** Liste des problèmes d’un exercice ; vide si tout va bien. */
function problemes(e: Exercice): string[] {
  const p: string[] = [];
  const dans = <T extends string>(liste: readonly T[], v: string, quoi: string) => {
    if (!liste.includes(v as T)) p.push(`${quoi} inconnu : ${v}`);
  };
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) p.push('identifiant pas en kebab-case');
  dans(TYPES, e.type, 'type');
  dans(MOUVEMENTS, e.mouvement, 'mouvement');
  if (!Array.isArray(e.materiel) || e.materiel.length === 0) p.push('materiel vide (poids du corps : [[]])');
  e.materiel.flat().forEach((m) => dans(MATERIELS, m, 'matériel'));
  if (e.muscles.principaux.length === 0 && e.type !== 'echauffement') p.push('aucun muscle principal');
  [...e.muscles.principaux, ...e.muscles.secondaires].forEach((m) => dans(MUSCLES, m, 'muscle'));
  e.zones.forEach((z) => dans(ZONES, z, 'zone'));
  e.contraintes.forEach((c) => dans(CONTRAINTES, c, 'contrainte'));
  e.atouts.forEach((a) => dans(ATOUTS, a, 'atout'));
  e.sources.forEach((s) => {
    if (!(s in SOURCES)) p.push(`source inconnue : ${s}`);
  });
  [...e.plusFacile, ...e.plusDifficile].forEach((id) => {
    if (!IDS.has(id)) p.push(`variante inconnue : ${id}`);
    if (id === e.id) p.push('variante qui renvoie à lui-même');
  });
  const [a, b] = e.repetitions;
  if (!(a > 0 && b >= a)) p.push(`fourchette invalide : ${a}-${b}`);
  const noteAttendue = e.type === 'force' || e.type === 'gainage';
  if (noteAttendue) {
    if (!e.note) p.push('note manquante');
    else {
      for (const c of ['etirement', 'stabilite', 'progression', 'amplitude', 'securite'] as const) {
        const v = e.note[c];
        if (!Number.isInteger(v) || v < 0 || v > 5) p.push(`critère ${c} hors de 0 à 5`);
      }
      if (e.note.commentaire.trim().length < 10) p.push('commentaire de note trop court');
    }
    if (e.consignes.length < 3) p.push('moins de 3 consignes');
    if (e.erreurs.length < 2) p.push('moins de 2 erreurs');
  } else {
    if (e.note) p.push('note interdite hors force et gainage');
    if (e.consignes.length < 2) p.push('moins de 2 consignes');
  }
  for (const t of textes(e)) {
    if (t.includes("'")) p.push(`apostrophe droite : « ${t} »`);
    if (/[—–]/.test(t)) p.push(`tiret long : « ${t} »`);
    if (/\s-\s/.test(t)) p.push(`tiret isolé : « ${t} »`);
  }
  return p;
}

describe('bibliothèque d’exercices', () => {
  for (const [fichier, liste] of FICHIERS) {
    it(`${fichier} : chaque exercice est valide`, () => {
      const erreurs = liste.flatMap((e) => problemes(e).map((m) => `${e.id} : ${m}`));
      expect(erreurs).toEqual([]);
    });
  }

  it('identifiants et noms uniques', () => {
    const doublons = (vals: string[]) => vals.filter((v, i) => vals.indexOf(v) !== i);
    expect(doublons(EXERCICES.map((e) => e.id))).toEqual([]);
    expect(doublons(EXERCICES.map((e) => e.nom.toLowerCase()))).toEqual([]);
  });

  // Audit du 6 décembre 2026 (docs/specs/010-audit-exercices.md).
  it('chaque exercice cite au moins une source', () => {
    expect(EXERCICES.filter((e) => e.sources.length === 0).map((e) => e.id)).toEqual([]);
  });

  it('chaque exercice de force ou de gainage a une consigne de respiration', () => {
    const sans = EXERCICES.filter((e) => (e.type === 'force' || e.type === 'gainage') && !e.respiration?.trim());
    expect(sans.map((e) => e.id)).toEqual([]);
  });

  it('un exercice au poids du corps a une variante plus facile ou plus difficile', () => {
    // Le relevé tibial est le seul exercice de son muscle ; les exercices chargés progressent par la charge.
    const sans = EXERCICES.filter(
      (e) => (e.type === 'force' || e.type === 'gainage') && e.charge === 'corps' && e.plusFacile.length + e.plusDifficile.length === 0,
    );
    expect(sans.map((e) => e.id)).toEqual(['releve-tibial']);
  });

  it('au moins 200 exercices', () => {
    expect(EXERCICES.length).toBeGreaterThanOrEqual(200);
  });
});
