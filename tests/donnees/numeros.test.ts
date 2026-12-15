import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../../src/donnees/exercices';
import { PROGRAMMES_FOURNIS } from '../../src/donnees/programmes';
import { PROBLEMES } from '../../src/donnees/sante';
import { numeroter, prochainNum } from '../../src/domaine/modele';
import { correspond } from '../../src/domaine/recherche';

const series: [string, { num?: number }[]][] = [
  ['exercices', EXERCICES],
  ['programmes fournis', PROGRAMMES_FOURNIS],
  ['fiches santé', PROBLEMES],
];

describe('numéros uniques et stables', () => {
  for (const [nom, items] of series) {
    it(`${nom} : un entier positif écrit dans les données, unique`, () => {
      const nums = items.map((x) => x.num);
      expect(nums.every((n) => Number.isInteger(n) && (n as number) >= 1)).toBe(true);
      expect(new Set(nums).size).toBe(items.length);
    });
  }

  it('numeroter garde les numéros existants et numérote le reste par date, max + 1', () => {
    const r = numeroter([{ id: 'c', d: 30 }, { id: 'a', d: 10 }, { id: 'z', d: 5, num: 4 }, { id: 'b', d: 20 }] as { id: string; d: number; num?: number }[], (x) => x.d);
    expect(Object.fromEntries(r.map((x) => [x.id, x.num]))).toEqual({ a: 5, b: 6, c: 7, z: 4 });
    expect(prochainNum(r)).toBe(8);
    expect(prochainNum([])).toBe(1);
  });

  it('la recherche trouve un exercice par son numéro', () => {
    const ex = EXERCICES.find((e) => e.num === 37) ?? EXERCICES[0];
    if (!ex) throw new Error('aucun exercice');
    expect(correspond(ex, String(ex.num))).toBe(true);
    expect(correspond(ex, `n° ${ex.num}`)).toBe(true);
  });
});
