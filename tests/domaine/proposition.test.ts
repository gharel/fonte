import { describe, expect, it } from 'vitest';
import { PAR_ID } from '../../src/donnees/exercices';
import { PROGRAMMES_FOURNIS } from '../../src/donnees/programmes';
import { profilDefaut, type Profil, type ProblemeDeclare } from '../../src/domaine/modele';
import { proposerProgrammes } from '../../src/domaine/proposition';
import type { Materiel } from '../../src/domaine/types';

function proposer(modif: Partial<Profil>) {
  const p = { ...profilDefaut(), ...modif };
  const ctx = { materiel: new Set<Materiel>([...p.materiel, 'tapis', 'chaise', 'mur']), sante: p.sante, notesPerso: new Map<string, number>() };
  return proposerProgrammes(PROGRAMMES_FOURNIS, p, PAR_ID, ctx).map((x) => x.programme.id);
}

const dos: ProblemeDeclare = { id: 'lombalgie', etat: 'en-cours', comportement: 'avertir' };

describe('proposition de programme', () => {
  it('débutant sans matériel : Découverte en premier', () => {
    expect(proposer({})[0]).toBe('decouverte');
  });

  it('haltères et banc : le programme haltères et banc', () => {
    expect(proposer({ materiel: ['halteres', 'banc'], seancesParSemaine: 3 })[0]).toBe('halteres-banc');
  });

  it('mal de dos : Dos solide dans les deux premiers', () => {
    expect(proposer({ sante: [dos], seancesParSemaine: 3 }).slice(0, 2)).toContain('dos-solide');
  });

  it('objectif mobilité : le programme Mobilité', () => {
    expect(proposer({ objectif: 'mobilite' })[0]).toBe('mobilite');
  });

  it('65 ans et plus : le programme dédié', () => {
    expect(proposer({ sante: [{ id: 'senior', etat: 'en-cours', comportement: 'avertir' }] })[0]).toBe('senior');
  });

  it('débutant : jamais la calisthénie avancée en tête', () => {
    expect(proposer({ materiel: ['barre-traction', 'anneaux', 'barres-dips'] })[0]).not.toBe('calisthenie');
  });

  it('avancé équipé pour la calisthénie : elle est proposée', () => {
    expect(proposer({ niveau: 3, seancesParSemaine: 4, materiel: ['barre-traction', 'anneaux', 'barres-dips'] }).slice(0, 2)).toContain('calisthenie');
  });

  it('classement déterministe et complet', () => {
    const a = proposer({ materiel: ['elastique', 'ancrage-porte'] });
    expect(a).toEqual(proposer({ materiel: ['elastique', 'ancrage-porte'] }));
    expect(a).toHaveLength(PROGRAMMES_FOURNIS.length);
  });
});
