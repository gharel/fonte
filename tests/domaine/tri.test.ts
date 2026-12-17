// Tri de la bibliothèque (note, numéro, nom) et voisins d’une fiche pour le balayage.
import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../../src/donnees/exercices';
import { ordonner, ORDRES, trier, voisins } from '../../src/domaine/recherche';

const sansNotes = new Map<string, number>();

describe('ordonner', () => {
  it('« note » garde l’ordre par tier puis score', () => {
    expect(ordonner(EXERCICES, 'note', sansNotes).map((e) => e.id)).toEqual(trier(EXERCICES, sansNotes).map((e) => e.id));
  });

  it('« numero » range par numéro croissant', () => {
    const nums = ordonner(EXERCICES, 'numero', sansNotes).map((e) => e.num);
    expect(nums).toEqual([...nums].sort((a, b) => a - b));
    expect(nums.length).toBe(EXERCICES.length);
  });

  it('« nom » range par ordre alphabétique français', () => {
    const noms = ordonner(EXERCICES, 'nom', sansNotes).map((e) => e.nom);
    expect(noms).toEqual([...noms].sort((a, b) => a.localeCompare(b, 'fr')));
  });

  it('ne modifie jamais la liste reçue et garde tous les exercices', () => {
    const avant = EXERCICES.map((e) => e.id);
    for (const o of ORDRES) expect(new Set(ordonner(EXERCICES, o, sansNotes).map((e) => e.id))).toEqual(new Set(avant));
    expect(EXERCICES.map((e) => e.id)).toEqual(avant);
  });

  it('une note personnelle change l’ordre « note », pas l’ordre « numero »', () => {
    const dernier = trier(EXERCICES, sansNotes).filter((e) => e.note).at(-1);
    if (!dernier) throw new Error('aucun exercice noté');
    const notes = new Map([[dernier.id, 10]]);
    expect(ordonner(EXERCICES, 'note', notes)[0]?.id).toBe(dernier.id);
    expect(ordonner(EXERCICES, 'numero', notes).map((e) => e.id)).toEqual(ordonner(EXERCICES, 'numero', sansNotes).map((e) => e.id));
  });
});

describe('voisins', () => {
  const liste = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  it('donne le précédent et le suivant', () => {
    expect(voisins(liste, 'b')).toEqual({ precedent: { id: 'a' }, suivant: { id: 'c' } });
  });
  it('rien avant le premier ni après le dernier', () => {
    expect(voisins(liste, 'a').precedent).toBeUndefined();
    expect(voisins(liste, 'c').suivant).toBeUndefined();
  });
  it('rien pour un exercice absent de la liste', () => {
    expect(voisins(liste, 'z')).toEqual({ precedent: undefined, suivant: undefined });
  });
});
