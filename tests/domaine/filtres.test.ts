// Filtres de la bibliothèque : facettes matériel et santé, muscles (docs/specs/007-filtres-bibliotheque.md).
import { describe, expect, it } from 'vitest';
import { EXERCICES } from '../../src/donnees/exercices';
import type { ProblemeDeclare } from '../../src/domaine/modele';
import { filtrer, FILTRES_VIDES, type Contexte, type Filtres } from '../../src/domaine/recherche';
import { MUSCLES, type Materiel } from '../../src/domaine/types';
import { LIBELLES_MUSCLE } from '../../src/domaine/libelles';

const epaule: ProblemeDeclare = { id: 'epaule', etat: 'en-cours', comportement: 'avertir' };
const ctx = (materiel: Materiel[] = [], sante: ProblemeDeclare[] = []): Contexte => ({ materiel: new Set(materiel), sante, notesPerso: new Map() });
const ids = (f: Partial<Filtres>, c: Contexte = ctx()) => new Set(filtrer(EXERCICES, { ...FILTRES_VIDES, ...f }, c).map((e) => e.id));

describe('facette matériel', () => {
  it('par défaut, le matériel du profil', () => {
    expect(ids({}).has('ecarte-halteres')).toBe(false);
    expect(ids({}, ctx(['halteres'])).has('ecarte-halteres')).toBe(true);
  });

  it('« Tout » montre toute la bibliothèque', () => {
    expect(ids({ materiel: 'tout' }).size).toBe(EXERCICES.length);
  });

  it('« Choisir » ignore le profil ; rien de choisi = sans matériel', () => {
    const choix = ids({ materiel: 'choix', materielChoisi: ['halteres'] }, ctx(['poulie']));
    expect(choix.has('ecarte-halteres')).toBe(true);
    expect(choix.has('traction-pronation')).toBe(false);
    const vide = ids({ materiel: 'choix', materielChoisi: [] }, ctx(['halteres']));
    expect(vide.has('squat')).toBe(true);
    expect(vide.has('ecarte-halteres')).toBe(false);
  });
});

describe('déclinaisons (spec 013)', () => {
  it('une déclinaison faisable montre l’exercice ; la recherche trouve son nom', () => {
    const poulie = ids({}, ctx(['poulie']));
    expect(poulie.has('kickback-haltere')).toBe(true);
    expect(poulie.has('curl-poignet-haltere')).toBe(false);
    expect(ids({ materiel: 'tout', texte: 'face pull' }).has('oiseau-halteres')).toBe(true);
  });
});

describe('facette santé', () => {
  it('par défaut, la santé déclarée masque les exercices « à éviter »', () => {
    expect(ids({ materiel: 'tout' }, ctx([], [epaule])).has('extension-triceps-nuque-haltere')).toBe(false);
    expect(ids({ materiel: 'tout' }).has('extension-triceps-nuque-haltere')).toBe(true);
  });

  it('« Toute » ne masque rien, « Choisir » suit le choix et non le profil', () => {
    expect(ids({ materiel: 'tout', sante: 'tout' }, ctx([], [epaule])).has('extension-triceps-nuque-haltere')).toBe(true);
    expect(ids({ materiel: 'tout', sante: 'choix', santeChoisie: ['epaule'] }).has('extension-triceps-nuque-haltere')).toBe(false);
    expect(ids({ materiel: 'tout', sante: 'choix', santeChoisie: [] }, ctx([], [epaule])).has('extension-triceps-nuque-haltere')).toBe(true);
  });

  it('le sélecteur de séance garde son raccourci « tout le matériel »', () => {
    expect(ids({ monMateriel: false }).size).toBe(EXERCICES.length);
  });
});

describe('muscles', () => {
  it('abducteurs et fléchisseurs de hanche sont nommés pour être trouvés', () => {
    expect(LIBELLES_MUSCLE['moyen-fessier']).toMatch(/^Abducteurs/);
    expect(ids({ materiel: 'tout', muscle: 'moyen-fessier' }).has('abduction-allonge')).toBe(true);
    expect(ids({ materiel: 'tout', muscle: 'flechisseurs-hanche' }).has('etirement-psoas-fente')).toBe(true);
  });

  it('chaque muscle a au moins un exercice où il est principal', () => {
    for (const m of MUSCLES) expect(EXERCICES.some((e) => e.muscles.principaux.includes(m)), m).toBe(true);
  });
});
