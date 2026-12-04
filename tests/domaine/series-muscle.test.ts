// Séries par muscle, ce qui est vraiment fait (docs/specs/005-series-par-muscle.md).
import { describe, expect, it } from 'vitest';
import { PAR_ID } from '../../src/donnees/exercices';
import { CIBLES_VOLUME } from '../../src/domaine/generateur';
import type { Programme, Serie } from '../../src/domaine/modele';
import { bilanSeriesMuscles } from '../../src/domaine/series-muscle';

const JOUR = 86_400_000;
const maintenant = new Date(2026, 11, 5, 18).getTime();
let n = 0;
const serie = (exerciceId: string, ilYa: number, autre: Partial<Serie> = {}): Serie => ({
  id: `s${n++}`,
  seanceId: 'x',
  cle: 'x',
  exerciceId,
  ordre: 1,
  type: 'travail',
  faite: true,
  horodatage: maintenant - ilYa * JOUR,
  ...autre,
});
/** n séries de l’exercice, réparties sur les jours donnés (en jours avant maintenant). */
const series = (exerciceId: string, jours: number[], parJour: number) => jours.flatMap((j) => Array.from({ length: parJour }, () => serie(exerciceId, j)));

const programme = (lignes: [string, number][], parSemaine: number): Programme => ({
  id: 'p',
  nom: 'Test',
  description: '',
  origine: 'perso',
  parSemaine,
  duree: 45,
  niveau: 2,
  materielTexte: '',
  sources: [],
  creeLe: 0,
  seances: [
    {
      id: 's1',
      nom: 'A',
      echauffement: 'auto',
      etirements: 'aucun',
      exercices: lignes.map(([exerciceId, nb], i) => ({ cle: `l${i}`, exerciceId, series: nb, repetitions: [6, 12], rir: 2, progression: { type: 'double' } as never })),
    },
  ],
});

describe('séries par muscle', () => {
  it('moyenne sur 4 semaines pleines, échauffements et séries non faites ignorés', () => {
    // Développé couché aux haltères : 3 séries deux fois par semaine pendant 4 semaines, plus un historique plus ancien.
    const s = [
      ...series('developpe-couche-halteres', [1, 4, 8, 11, 15, 18, 22, 25], 3),
      ...series('developpe-couche-halteres', [40], 3),
      serie('developpe-couche-halteres', 2, { type: 'echauffement' }),
      serie('developpe-couche-halteres', 2, { faite: false }),
    ];
    const b = bilanSeriesMuscles(s, PAR_ID, undefined, maintenant);
    expect(b.semaines).toBe(4);
    expect(b.lignes.find((l) => l.muscle === 'pectoraux')?.fait).toBe(6);
    // Les triceps, muscle secondaire, comptent pour moitié.
    expect(b.lignes.find((l) => l.muscle === 'triceps')?.fait).toBe(3);
    expect(b.vide).toBe(false);
  });

  it('historique plus court : moyenne sur les semaines écoulées, une au moins', () => {
    const deux = bilanSeriesMuscles(series('goblet-squat', [0, 3, 7, 10, 13], 3), PAR_ID, undefined, maintenant);
    expect(deux.semaines).toBe(2);
    expect(deux.lignes.find((l) => l.muscle === 'quadriceps')?.fait).toBe(7.5);
    const un = bilanSeriesMuscles(series('goblet-squat', [0], 3), PAR_ID, undefined, maintenant);
    expect(un.semaines).toBe(1);
  });

  it('prévu tiré du programme actif ; diagnostic séances manquées ou programme trop léger', () => {
    // Une série ancienne : l’historique couvre 4 semaines pleines.
    const s = [...series('developpe-couche-halteres', [1, 8, 15, 22], 3), serie('developpe-couche-halteres', 40)];
    const p = programme(
      [
        ['developpe-couche-halteres', 5],
        ['curl-marteau', 2],
      ],
      2,
    );
    const b = bilanSeriesMuscles(s, PAR_ID, p, maintenant);
    const pecs = b.lignes.find((l) => l.muscle === 'pectoraux');
    expect(pecs).toMatchObject({ fait: 3, prevu: 10, cible: 10, atteint: false, diagnostic: 'seances' });
    const biceps = b.lignes.find((l) => l.muscle === 'biceps');
    expect(biceps?.prevu).toBeLessThan(9);
    expect(biceps?.diagnostic).toBe('programme');
    expect(bilanSeriesMuscles(s, PAR_ID, undefined, maintenant).lignes.every((l) => l.atteint || l.diagnostic === 'sans-programme')).toBe(true);
  });

  it('à la cible à une série près ; tri du plus loin de sa cible au plus proche', () => {
    const s = [...series('developpe-couche-halteres', [1, 4, 8, 11, 15, 18, 22, 25], 5), serie('developpe-couche-halteres', 40)]; // 10 par semaine
    const b = bilanSeriesMuscles(s, PAR_ID, undefined, maintenant);
    expect(b.lignes.find((l) => l.muscle === 'pectoraux')).toMatchObject({ fait: 10, atteint: true, diagnostic: 'ok' });
    expect(b.lignes.map((l) => l.muscle).sort()).toEqual([...CIBLES_VOLUME.keys()].sort());
    const ecarts = b.lignes.map((l) => l.cible - l.fait);
    expect(ecarts).toEqual([...ecarts].sort((x, y) => y - x));
    expect(b.aLaCible).toBe(b.lignes.filter((l) => l.atteint).length);
  });

  it('rien de fait : aucun muscle à la cible, bilan vide', () => {
    const b = bilanSeriesMuscles([serie('goblet-squat', 60)], PAR_ID, undefined, maintenant);
    expect(b.vide).toBe(true);
    expect(b.aLaCible).toBe(0);
  });
});
