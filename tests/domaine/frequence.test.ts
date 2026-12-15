import { describe, expect, it } from 'vitest';
import { PAR_ID } from '../../src/donnees/exercices';
import { depassements, exercicesParMuscle, fourchetteFrequence, frequenceParMuscle, scoreFrequence } from '../../src/domaine/frequence';
import type { Programme, SeanceModele } from '../../src/domaine/modele';

const seance = (id: string, ids: string[]): SeanceModele => ({
  id,
  nom: id,
  exercices: ids.map((e, i) => ({ cle: `${id}-${i}`, exerciceId: e, series: 3, repetitions: [6, 12], rir: 2, progression: 'double' })),
  echauffement: 'auto',
  etirements: 'aucun',
});
const programme = (parSemaine: number, seances: SeanceModele[]): Programme => ({
  id: 'p',
  nom: 'p',
  description: '',
  origine: 'perso',
  seances,
  parSemaine,
  duree: 30,
  niveau: 1,
  materielTexte: '',
  sources: [],
});

describe('fréquence par muscle (spec 014)', () => {
  it('une séance unique trois fois par semaine : chaque muscle trois fois', () => {
    const f = frequenceParMuscle(programme(3, [seance('a', ['squat', 'pompe-deficit'])]), PAR_ID);
    expect(f.get('quadriceps')).toBe(3);
    expect(f.get('pectoraux')).toBe(3);
  });
  it('A et B trois fois par semaine : 1,5 pour un muscle d’une seule séance, 3 pour un muscle des deux', () => {
    const f = frequenceParMuscle(programme(3, [seance('a', ['squat', 'pompe-deficit']), seance('b', ['fente-bulgare'])]), PAR_ID);
    expect(f.get('pectoraux')).toBe(1.5);
    expect(f.get('quadriceps')).toBe(3);
  });
  it('les exercices d’étirement ne comptent pas', () => {
    expect(frequenceParMuscle(programme(3, [seance('a', ['etirement-fessiers-figure-4'])]), PAR_ID).size).toBe(0);
  });
  it('fourchette et score des grands muscles', () => {
    const f = frequenceParMuscle(programme(3, [seance('a', ['squat', 'pompe-deficit']), seance('b', ['fente-bulgare'])]), PAR_ID);
    const [bas, haut] = fourchetteFrequence(f) ?? [0, 0];
    expect(bas).toBe(1.5);
    expect(haut).toBe(3);
    expect(scoreFrequence(new Map())).toBe(0);
    expect(fourchetteFrequence(new Map())).toBeNull();
  });
});

describe('deux exercices par muscle (spec 014)', () => {
  it('compte les exercices différents par premier muscle principal ; le même exercice répété compte une fois', () => {
    const p = programme(3, [seance('a', ['squat', 'fente-bulgare']), seance('b', ['squat', 'fente-bulgare'])]);
    expect(exercicesParMuscle(p, PAR_ID).get('quadriceps')?.size).toBe(2);
    expect(depassements(p, PAR_ID)).toEqual([]);
  });
  it('signale un troisième exercice', () => {
    const p = programme(3, [seance('a', ['squat', 'fente-bulgare']), seance('b', ['nordic-inverse'])]);
    expect(depassements(p, PAR_ID)).toEqual([['quadriceps', 3]]);
  });
});
