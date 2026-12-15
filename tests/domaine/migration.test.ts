// Migration des données vers la bibliothèque resserrée (docs/specs/013-bibliotheque-resserree.md).
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { describe, expect, it } from 'vitest';
import { BaseFonte } from '../../src/donnees/base';
import { RETIRES } from '../../src/donnees/exercices/retires';
import { migrerDonnees } from '../../src/domaine/migration-exercices';
import type { Programme, Seance, Serie } from '../../src/domaine/modele';

const programme: Programme = {
  id: 'p1',
  nom: 'Perso',
  description: '',
  origine: 'perso',
  parSemaine: 2,
  duree: 40,
  niveau: 1,
  materielTexte: '',
  sources: [],
  seances: [
    {
      id: 's1',
      nom: 'A',
      echauffement: 'auto',
      etirements: 'auto',
      exercices: [
        { cle: 'a', exerciceId: 'curl-elastique', series: 3, repetitions: [12, 20], rir: 2, progression: 'elastique' },
        { cle: 'b', exerciceId: 'squat', series: 3, repetitions: [6, 12], rir: 2, progression: 'variante' },
      ],
    },
  ],
};
const seance: Seance = {
  id: 'se1',
  nom: 'A',
  debut: 1,
  etat: 'finie',
  phase: 'bilan',
  lignes: [{ cle: 'a', exerciceId: 'crunch', series: 3, repetitions: [10, 15], rir: 1, progression: 'variante', remplaceDe: 'pompe-genoux' }],
  echauffement: [{ exerciceId: 'squat-poids-du-corps', quantite: 10 }],
  retour: [{ exerciceId: 'etirement-mollets-mur', quantite: 30 }],
  courante: 0,
  notes: '',
};
const serie = (id: string, exerciceId: string): Serie => ({ id, seanceId: 'se1', cle: 'a', exerciceId, ordre: 1, type: 'travail', repetitions: 10, faite: true, horodatage: 1 });

describe('migration des exercices retirés', () => {
  it('remplace les identifiants partout, garde l’origine des séries, enlève notes perso et mannequins retirés', () => {
    const d = migrerDonnees(
      {
        programmes: [programme],
        seances: [seance],
        series: [serie('x1', 'face-pull-poulie'), serie('x2', 'squat')],
        notesPerso: [
          { exerciceId: 'crunch', note: 3 },
          { exerciceId: 'squat', note: 8 },
        ],
        mannequins: [{ exerciceId: 'squat-saute', mannequin: {} as never, date: 'x' }],
      },
      RETIRES,
    );
    expect(d.programmes[0]?.seances[0]?.exercices.map((l) => l.exerciceId)).toEqual(['curl-halteres', 'squat']);
    const s = d.seances[0];
    expect(s?.lignes[0]).toMatchObject({ exerciceId: 'dead-bug', remplaceDe: 'pompe-deficit' });
    expect(s?.echauffement[0]?.exerciceId).toBe('squat');
    expect(s?.retour[0]?.exerciceId).toBe('etirement-mollets-mur');
    expect(d.series[0]).toMatchObject({ exerciceId: 'oiseau-halteres', exerciceOrigine: 'face-pull-poulie' });
    expect(d.series[1]).toEqual(serie('x2', 'squat'));
    expect(d.notesPerso).toEqual([{ exerciceId: 'squat', note: 8 }]);
    expect(d.mannequins).toEqual([]);
  });

  it('la base passe en version 8 et migre les données d’une base version 2', async () => {
    const nom = 'fonte-migration-test';
    const v2 = new Dexie(nom);
    v2.version(1).stores({ profil: 'id', programmes: 'id, origine', seances: 'id, debut, etat, programmeId', series: 'id, seanceId, exerciceId, horodatage, [exerciceId+horodatage]', notesPerso: 'exerciceId' });
    v2.version(2).stores({ mannequins: 'exerciceId' });
    await v2.open();
    await v2.table('programmes').put(programme);
    await v2.table('seances').put(seance);
    await v2.table('series').bulkPut([serie('x1', 'traction-negative'), serie('x2', 'squat')]);
    await v2.table('notesPerso').bulkPut([
      { exerciceId: 'crunch', note: 3 },
      { exerciceId: 'squat', note: 8 },
    ]);
    v2.close();

    const b = new BaseFonte(nom);
    await b.open();
    expect(b.verno).toBe(8);
    expect((await b.programmes.get('p1'))?.seances[0]?.exercices[0]?.exerciceId).toBe('curl-halteres');
    expect((await b.seances.get('se1'))?.lignes[0]?.exerciceId).toBe('dead-bug');
    expect((await b.programmes.get('p1'))?.num).toBe(1);
    expect((await b.seances.get('se1'))?.num).toBe(1);
    expect(await b.series.get('x1')).toMatchObject({ exerciceId: 'traction-pronation', exerciceOrigine: 'traction-negative' });
    expect((await b.series.where('exerciceId').equals('traction-pronation').count())).toBe(1);
    expect(await b.notesPerso.toArray()).toEqual([{ exerciceId: 'squat', note: 8 }]);
    b.close();
    await Dexie.delete(nom);
  });
});
