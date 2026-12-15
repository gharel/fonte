// Base locale IndexedDB (Dexie), nom « fonte » (ADR 0002). Seules les données de l’utilisateur y sont.
import Dexie, { type EntityTable, type Transaction } from 'dexie';
import { numeroter, type MannequinRetouche, type NotePerso, type Profil, type Programme, type Seance, type Serie } from '../domaine/modele';
import { migrerDonnees, migrerProgramme, migrerSeance, migrerSerie } from '../domaine/migration-exercices';
import type { Sauvegarde } from '../domaine/sauvegarde';
import { RETIRES } from './exercices/retires';

export class BaseFonte extends Dexie {
  profil!: EntityTable<Profil, 'id'>;
  programmes!: EntityTable<Programme, 'id'>;
  seances!: EntityTable<Seance, 'id'>;
  series!: EntityTable<Serie, 'id'>;
  notesPerso!: EntityTable<NotePerso, 'exerciceId'>;
  mannequins!: EntityTable<MannequinRetouche, 'exerciceId'>;

  constructor(nom = 'fonte') {
    super(nom);
    this.version(1).stores({
      profil: 'id',
      programmes: 'id, origine',
      seances: 'id, debut, etat, programmeId',
      series: 'id, seanceId, exerciceId, horodatage, [exerciceId+horodatage]',
      notesPerso: 'exerciceId',
    });
    // Spec 012 : mannequins de pose retouchés dans la fiche.
    this.version(2).stores({ mannequins: 'exerciceId' });
    // Spec 013 : bibliothèque resserrée, les exercices retirés sont remplacés par l’exercice gardé qui les reprend.
    // Version 3 : bibliothèque resserrée (spec 013). Version 4 : sans banc. Version 5 : un geste, un exercice (les
    // variantes deviennent des déclinaisons). Version 6 : au poids du corps d’abord (squat, pompe,
    // pompe en pic, traction australienne), exercices au rouleau retirés. La même migration repasse, sans effet sur ce qui est déjà migré.
    this.version(3).stores({}).upgrade(migrerRetires);
    this.version(4).stores({}).upgrade(migrerRetires);
    this.version(5).stores({}).upgrade(migrerRetires);
    this.version(6).stores({}).upgrade(migrerRetires);
    this.version(7).stores({}).upgrade(migrerRetires);
    // Version 8 : numéro unique et stable des programmes personnels et des séances, par date de création.
    this.version(8).stores({}).upgrade(numeroterTout);
  }

  /** Remplace tout par le contenu d’une sauvegarde déjà vérifiée, en une seule transaction. */
  async restaurer(sauvegarde: Sauvegarde): Promise<void> {
    // Une sauvegarde d’avant la spec 013 peut citer des exercices retirés.
    const d = migrerDonnees(sauvegarde, RETIRES);
    await this.transaction('rw', [this.profil, this.programmes, this.seances, this.series, this.notesPerso, this.mannequins], async () => {
      await Promise.all([this.profil.clear(), this.programmes.clear(), this.seances.clear(), this.series.clear(), this.notesPerso.clear(), this.mannequins.clear()]);
      await this.profil.put(d.profil);
      await this.programmes.bulkPut(d.programmes);
      await this.seances.bulkPut(d.seances);
      await this.series.bulkPut(d.series);
      await this.notesPerso.bulkPut(d.notesPerso);
      await this.mannequins.bulkPut(d.mannequins ?? []);
    });
  }

  async toutEffacer(): Promise<void> {
    await this.transaction('rw', [this.profil, this.programmes, this.seances, this.series, this.notesPerso, this.mannequins], async () => {
      await Promise.all([this.profil.clear(), this.programmes.clear(), this.seances.clear(), this.series.clear(), this.notesPerso.clear(), this.mannequins.clear()]);
    });
  }
}

export const base = new BaseFonte();

/** Remplace partout les exercices retirés par leur remplaçant (`retires.ts`) et oublie leurs notes et mannequins. */
async function numeroterTout(tx: Transaction): Promise<void> {
  const progs = numeroter(await tx.table<Programme, string>('programmes').toArray(), (p) => p.creeLe ?? 0);
  await tx.table<Programme, string>('programmes').bulkPut(progs);
  const seances = numeroter(await tx.table<Seance, string>('seances').toArray(), (s) => s.debut);
  await tx.table<Seance, string>('seances').bulkPut(seances);
}

async function migrerRetires(tx: Transaction): Promise<void> {
  await tx.table<Programme, string>('programmes').toCollection().modify((p, ref) => {
    ref.value = migrerProgramme(p, RETIRES);
  });
  await tx.table<Seance, string>('seances').toCollection().modify((s, ref) => {
    ref.value = migrerSeance(s, RETIRES);
  });
  await tx.table<Serie, string>('series').toCollection().modify((s, ref) => {
    ref.value = migrerSerie(s, RETIRES);
  });
  const retires = Object.keys(RETIRES);
  await tx.table('notesPerso').bulkDelete(retires);
  await tx.table('mannequins').bulkDelete(retires);
}
