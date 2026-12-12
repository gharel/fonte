import { describe, expect, it } from 'vitest';
import { PAR_ID } from '../../src/donnees/exercices';
import type { Serie } from '../../src/domaine/modele';
import { bilanTonnage, tonnageParSemaine, tonnageSerie, varianteDeSerie } from '../../src/domaine/tonnage';
import type { Exercice } from '../../src/domaine/types';

const ex = (id: string): Exercice => {
  const e = PAR_ID.get(id);
  if (!e) throw new Error(id);
  return e;
};
let n = 0;
const serie = (exerciceId: string, o: Partial<Serie> = {}): Serie => ({
  id: `s${String(++n)}`,
  seanceId: 'a',
  cle: 'c',
  exerciceId,
  ordre: 1,
  type: 'travail',
  faite: true,
  horodatage: new Date(2026, 11, 2, 10).getTime(),
  ...o,
});

describe('tonnage d’une série', () => {
  it('pompe : 64 % du poids du corps [48a]', () => {
    expect(tonnageSerie(serie('pompe-deficit', { repetitions: 10 }), ex('pompe-deficit'), 70)).toBeCloseTo(448);
  });
  it('deux haltères : la charge saisie compte deux fois', () => {
    expect(tonnageSerie(serie('ecarte-halteres', { charge: 20, repetitions: 10 }), ex('ecarte-halteres'), 70)).toBe(400);
  });
  it('au poids du corps : la part du corps seule (88 % pour le squat)', () => {
    expect(tonnageSerie(serie('squat', { repetitions: 10 }), ex('squat'), 70)).toBeCloseTo(616);
  });
  it('unilatéral : répétitions par côté, deux côtés', () => {
    // (12 + 0,88 × 70) × 8 × 2
    expect(tonnageSerie(serie('fente-bulgare', { charge: 12, repetitions: 8 }), ex('fente-bulgare'), 70)).toBeCloseTo(985.6);
  });
  it('sans poids du corps : seules les charges comptent', () => {
    expect(tonnageSerie(serie('pompe-deficit', { repetitions: 10 }), ex('pompe-deficit'), undefined)).toBeNull();
    expect(tonnageSerie(serie('ecarte-halteres', { charge: 20, repetitions: 10 }), ex('ecarte-halteres'), undefined)).toBe(400);
  });
  it('ne comptent pas : élastique, durée, échauffement, série non faite, abdominaux', () => {
    expect(tonnageSerie(serie('dislocations-epaule-elastique', { repetitions: 15 }), ex('dislocations-epaule-elastique'), 70)).toBeNull();
    expect(tonnageSerie(serie('planche', { duree: 40 }), ex('planche'), 70)).toBeNull();
    expect(tonnageSerie(serie('pompe-deficit', { repetitions: 10, type: 'echauffement' }), ex('pompe-deficit'), 70)).toBeNull();
    expect(tonnageSerie(serie('pompe-deficit', { repetitions: 10, faite: false }), ex('pompe-deficit'), 70)).toBeNull();
    expect(tonnageSerie(serie('dead-bug', { repetitions: 15 }), ex('dead-bug'), 70)).toBeNull();
  });
});

describe('bilans', () => {
  const series = [
    serie('pompe-deficit', { repetitions: 10, seanceId: 'a' }),
    serie('pompe-deficit', { repetitions: 10, seanceId: 'a' }),
    serie('ecarte-halteres', { charge: 20, repetitions: 10, seanceId: 'b' }),
    serie('traction-pronation', { repetitions: 5, seanceId: 'b' }),
    serie('planche', { duree: 40, seanceId: 'b' }),
    serie('pompe-deficit', { repetitions: 8, type: 'echauffement', seanceId: 'b' }),
  ];
  it('totaux, séries non comptées et séances', () => {
    const b = bilanTonnage(series, PAR_ID, 70, 0);
    expect(b.total.tonnage).toBe(Math.round(448 * 2 + 400 + 0.95 * 70 * 5));
    expect(b.total.series).toBe(5);
    expect(b.total.nonComptees).toBe(1);
    expect(b.total.seances).toBe(2);
  });
  it('par mouvement, du plus lourd au plus léger', () => {
    const b = bilanTonnage(series, PAR_ID, 70, 0);
    expect(b.parMouvement.map(([m]) => m)).toEqual(['pousser-horizontal', 'isolation-bras', 'tirer-vertical', 'gainage']);
    expect(b.parMouvement[0]?.[1].series).toBe(2);
  });
  it('par exercice : seulement ceux qui ont un tonnage', () => {
    const b = bilanTonnage(series, PAR_ID, 70, 0);
    expect(b.parExercice.map(([id]) => id)).toEqual(['pompe-deficit', 'ecarte-halteres', 'traction-pronation']);
  });
  it('par semaine : de la plus ancienne à la plus récente', () => {
    const s = tonnageParSemaine(series, PAR_ID, 70, 3, new Date(2026, 11, 9, 12).getTime());
    expect(s).toHaveLength(3);
    expect(s[2]?.tonnage).toBe(0);
    expect(s[1]?.series).toBe(5);
  });
});

describe('variantes avec charge (spec 013)', () => {
  it('développé aux haltères fait à la place des pompes : deux haltères, sans le poids du corps', () => {
    expect(tonnageSerie(serie('pompe-deficit', { charge: 16, repetitions: 10, variante: 'developpe-couche-halteres' }), ex('pompe-deficit'), 70)).toBe(320);
  });
  it('goblet squat : la charge et la part du corps', () => {
    expect(tonnageSerie(serie('squat', { charge: 20, repetitions: 10, variante: 'goblet-squat' }), ex('squat'), 70)).toBeCloseTo(816);
  });
  it('rowing à un bras : répétitions par côté', () => {
    expect(tonnageSerie(serie('traction-australienne', { charge: 20, repetitions: 10, variante: 'rowing-unilateral-haltere' }), ex('traction-australienne'), 70)).toBe(400);
  });
  it('une ancienne série migrée garde sa variante (exerciceOrigine)', () => {
    expect(varianteDeSerie({ exerciceOrigine: 'goblet-squat' }, ex('squat'))).toBe('goblet-squat');
    expect(varianteDeSerie({ exerciceOrigine: 'squat-echauffement' }, ex('squat'))).toBeUndefined();
    expect(tonnageSerie(serie('squat', { charge: 20, repetitions: 10, exerciceOrigine: 'goblet-squat' }), ex('squat'), 70)).toBeCloseTo(816);
  });
  it('une variante sans charge garde le calcul de l’exercice', () => {
    expect(tonnageSerie(serie('pompe-deficit', { repetitions: 10, variante: 'pompe-diamant' }), ex('pompe-deficit'), 70)).toBeCloseTo(448);
  });
});
