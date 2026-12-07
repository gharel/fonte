// Base locale IndexedDB (Dexie), nom « fonte » (ADR 0002). Seules les données de l’utilisateur y sont.
import Dexie, { type EntityTable } from 'dexie';
import type { MannequinRetouche, NotePerso, Profil, Programme, Seance, Serie } from '../domaine/modele';
import type { Sauvegarde } from '../domaine/sauvegarde';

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
  }

  /** Remplace tout par le contenu d’une sauvegarde déjà vérifiée, en une seule transaction. */
  async restaurer(d: Sauvegarde): Promise<void> {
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
