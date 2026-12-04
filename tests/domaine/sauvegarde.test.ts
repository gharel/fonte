import { describe, expect, it } from 'vitest';
import { PAR_ID } from '../../src/donnees/exercices';
import { profilDefaut, type Seance, type Serie } from '../../src/domaine/modele';
import { creerSauvegarde, lireSauvegarde, seriesEnCsv } from '../../src/domaine/sauvegarde';
import { typographier } from '../../src/domaine/typographie';

const seance: Seance = {
  id: 's1',
  nom: 'Séance A',
  debut: 1_700_000_000_000,
  fin: 1_700_000_900_000,
  etat: 'finie',
  phase: 'bilan',
  lignes: [],
  echauffement: [],
  retour: [],
  courante: 0,
  notes: '',
};
const serie: Serie = { id: 'r1', seanceId: 's1', cle: 'c', exerciceId: 'goblet-squat', ordre: 1, type: 'travail', charge: 22.5, repetitions: 10, rir: 2, faite: true, horodatage: 1_700_000_100_000 };

function sauvegarde() {
  return creerSauvegarde({ profil: profilDefaut(), programmes: [], seances: [seance], series: [serie], notesPerso: [{ exerciceId: 'crunch', note: 3 }] }, 0);
}

describe('sauvegarde', () => {
  it('un export relu donne les mêmes données', () => {
    const d = sauvegarde();
    const relu = lireSauvegarde(JSON.parse(JSON.stringify(d)));
    expect(relu.ok).toBe(true);
    if (relu.ok) expect(relu.donnees).toEqual(d);
  });

  it('refuse un fichier modifié à la main et invalide', () => {
    const d = JSON.parse(JSON.stringify(sauvegarde()));
    d.series[0].charge = 'beaucoup';
    expect(lireSauvegarde(d)).toMatchObject({ ok: false });
    expect(lireSauvegarde({ ...sauvegarde(), format: 2 })).toMatchObject({ ok: false });
    expect(lireSauvegarde({ application: 'autre' })).toMatchObject({ ok: false });
    expect(lireSauvegarde(null)).toMatchObject({ ok: false });
    const orpheline = JSON.parse(JSON.stringify(sauvegarde()));
    orpheline.series[0].seanceId = 'absente';
    expect(lireSauvegarde(orpheline)).toMatchObject({ ok: false });
    const sante = JSON.parse(JSON.stringify(sauvegarde()));
    sante.profil.sante = [{ id: 'inconnu', etat: 'en-cours', comportement: 'avertir' }];
    expect(lireSauvegarde(sante)).toMatchObject({ ok: false });
  });

  it('complète les réglages manquants d’une ancienne sauvegarde', () => {
    const d = JSON.parse(JSON.stringify(sauvegarde()));
    delete d.profil.reglages.son;
    const relu = lireSauvegarde(d);
    expect(relu.ok && relu.donnees.profil.reglages.son).toBe(true);
  });

  it('CSV pour tableur français', () => {
    const csv = seriesEnCsv([serie], [seance], PAR_ID);
    expect(csv.startsWith('﻿date;heure;séance;exercice')).toBe(true);
    expect(csv).toContain('Séance A;');
    expect(csv).toContain(';22,5;10;;2');
  });
});

describe('typographie', () => {
  const _ = ' ';
  it.each([
    ['Repos : 2 min 30', `Repos${_}: 2${_}min 30`],
    ['« Fente »', `«${_}Fente${_}»`],
    ['3 séries', `3${_}séries`],
  ])('%s', (entree, attendu) => {
    expect(typographier(entree)).toBe(attendu);
  });
});
