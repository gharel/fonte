import { describe, expect, it } from 'vitest';
import { PAR_ID } from '../../src/donnees/exercices';
import type { Serie } from '../../src/domaine/modele';
import { bilanTonnage, tonnageParSemaine, tonnageSerie } from '../../src/domaine/tonnage';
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
    expect(tonnageSerie(serie('pompe', { repetitions: 10 }), ex('pompe'), 70)).toBeCloseTo(448);
  });
  it('deux haltères : la charge saisie compte deux fois', () => {
    expect(tonnageSerie(serie('developpe-couche-halteres', { charge: 20, repetitions: 10 }), ex('developpe-couche-halteres'), 70)).toBe(400);
  });
  it('charge et poids du corps ensemble : goblet squat', () => {
    expect(tonnageSerie(serie('goblet-squat', { charge: 20, repetitions: 10 }), ex('goblet-squat'), 70)).toBeCloseTo(816);
  });
  it('unilatéral : répétitions par côté, deux côtés', () => {
    // (12 + 0,88 × 70) × 8 × 2
    expect(tonnageSerie(serie('fente-bulgare', { charge: 12, repetitions: 8 }), ex('fente-bulgare'), 70)).toBeCloseTo(985.6);
  });
  it('sans poids du corps : seules les charges comptent', () => {
    expect(tonnageSerie(serie('pompe', { repetitions: 10 }), ex('pompe'), undefined)).toBeNull();
    expect(tonnageSerie(serie('goblet-squat', { charge: 20, repetitions: 10 }), ex('goblet-squat'), undefined)).toBe(200);
  });
  it('ne comptent pas : élastique, durée, échauffement, série non faite, abdominaux', () => {
    expect(tonnageSerie(serie('dislocations-epaule-elastique', { repetitions: 15 }), ex('dislocations-epaule-elastique'), 70)).toBeNull();
    expect(tonnageSerie(serie('planche', { duree: 40 }), ex('planche'), 70)).toBeNull();
    expect(tonnageSerie(serie('pompe', { repetitions: 10, type: 'echauffement' }), ex('pompe'), 70)).toBeNull();
    expect(tonnageSerie(serie('pompe', { repetitions: 10, faite: false }), ex('pompe'), 70)).toBeNull();
    expect(tonnageSerie(serie('dead-bug', { repetitions: 15 }), ex('dead-bug'), 70)).toBeNull();
  });
});

describe('bilans', () => {
  const series = [
    serie('pompe', { repetitions: 10, seanceId: 'a' }),
    serie('pompe', { repetitions: 10, seanceId: 'a' }),
    serie('developpe-couche-halteres', { charge: 20, repetitions: 10, seanceId: 'b' }),
    serie('traction-pronation', { repetitions: 5, seanceId: 'b' }),
    serie('planche', { duree: 40, seanceId: 'b' }),
    serie('pompe', { repetitions: 8, type: 'echauffement', seanceId: 'b' }),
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
    expect(b.parMouvement.map(([m]) => m)).toEqual(['pousser-horizontal', 'tirer-vertical', 'gainage']);
    expect(b.parMouvement[0]?.[1].series).toBe(3);
  });
  it('par exercice : seulement ceux qui ont un tonnage', () => {
    const b = bilanTonnage(series, PAR_ID, 70, 0);
    expect(b.parExercice.map(([id]) => id)).toEqual(['pompe', 'developpe-couche-halteres', 'traction-pronation']);
  });
  it('par semaine : de la plus ancienne à la plus récente', () => {
    const s = tonnageParSemaine(series, PAR_ID, 70, 3, new Date(2026, 11, 9, 12).getTime());
    expect(s).toHaveLength(3);
    expect(s[2]?.tonnage).toBe(0);
    expect(s[1]?.series).toBe(5);
  });
});
