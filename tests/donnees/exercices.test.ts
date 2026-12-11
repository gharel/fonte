import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../../src/donnees/exercices';
import { CHARGES_LIBRES } from '../../src/donnees/exercices/charges-libres';
import { ECHAUFFEMENT_MOBILITE_ETIREMENTS } from '../../src/donnees/exercices/echauffement-mobilite-etirements';
import { ELASTIQUES_POULIE_SUSPENSION } from '../../src/donnees/exercices/elastiques-poulie-suspension';
import { POIDS_DU_CORPS } from '../../src/donnees/exercices/poids-du-corps';
import { RETIRES } from '../../src/donnees/exercices/retires';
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
  return [e.nom, ...e.alias, ...e.consignes, ...e.erreurs, e.respiration ?? '', e.note?.commentaire ?? '', ...(e.declinaisons ?? []).flatMap((d) => [d.nom, ...d.consignes])];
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
  if (e.muscles.principaux.length === 0) p.push('aucun muscle principal');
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
    // Spec 013 : une progression plus facile ou plus dure est un autre exercice ou une déclinaison  ; ces trois-là n’en ont pas.
    const sans = EXERCICES.filter(
      (e) => (e.type === 'force' || e.type === 'gainage') && e.charge === 'corps' && e.plusFacile.length + e.plusDifficile.length + (e.declinaisons?.length ?? 0) === 0,
    );
    expect(sans.map((e) => e.id).sort()).toEqual(['dead-bug', 'pistol-squat', 'releve-tibial']);
  });

  it('bibliothèque resserrée (spec 013) : 5 exercices de force ou de gainage au plus par premier muscle principal', () => {
    const parMuscle = new Map<string, string[]>();
    for (const e of EXERCICES.filter((x) => x.type === 'force' || x.type === 'gainage')) {
      const m = e.muscles.principaux[0] ?? '';
      parMuscle.set(m, [...(parMuscle.get(m) ?? []), e.id]);
    }
    for (const [m, ids] of parMuscle) expect(ids.length, `${m} : ${ids.join(', ')}`).toBeLessThanOrEqual(5);
    expect(EXERCICES.length).toBe(94);
  });

  it('les exercices imposés sont gardés', () => {
    const imposes = ['pompe', 'dips-barres', 'traction-pronation', 'traction-australienne', 'hip-thrust-unilateral', 'fente-bulgare', 'pistol-squat', 'curl-halteres', 'curl-marteau', 'dragon-flag', 'mountain-climber'];
    for (const id of imposes) expect(IDS.has(id), id).toBe(true);
  });

  it('exercices retirés : aucun dans la bibliothèque, remplaçant existant, déclinaisons rangées sous lui', () => {
    for (const [id, r] of Object.entries(RETIRES)) {
      expect(IDS.has(id), id).toBe(false);
      expect(IDS.has(r.vers), `${id} → ${r.vers}`).toBe(true);
      const sous = EXERCICES.find((e) => e.id === r.vers)?.declinaisons?.some((d) => d.id === id) ?? false;
      expect(sous, `${id} en déclinaison de ${r.vers}`).toBe(r.declinaison);
    }
    for (const e of EXERCICES)
      for (const d of e.declinaisons ?? []) {
        expect(RETIRES[d.id]?.vers, d.id).toBe(e.id);
        expect(d.consignes.length, d.id).toBeGreaterThan(0);
        for (const combo of d.materiel) for (const m of combo) expect(MATERIELS, d.id).toContain(m);
      }
  });
});
