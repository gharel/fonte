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
  it('débutant : le Full body en premier, jamais un programme d’étirements seul', () => {
    const a = proposer({});
    expect(a[0]).toBe('full-body');
    expect(proposer({ materiel: ['halteres', 'banc'], seancesParSemaine: 3 })[0]).toBe('full-body');
  });

  it('objectif muscle, quatre séances : le Half body', () => {
    expect(proposer({ objectif: 'muscle', materiel: ['halteres', 'banc'], seancesParSemaine: 4 })[0]).toBe('half-body');
  });

  it('mal de dos et objectif mobilité : les étirements dos et hanches dans les deux premiers', () => {
    expect(proposer({ objectif: 'mobilite', sante: [dos] }).slice(0, 2)).toContain('etirements-dos-hanches');
  });

  it('objectif mobilité : le programme Mobilité', () => {
    expect(proposer({ objectif: 'mobilite' })[0]).toBe('mobilite');
  });

  it('débutant : jamais la calisthénie en tête', () => {
    expect(proposer({ materiel: ['halteres', 'banc', 'barre-traction', 'anneaux', 'barres-dips'] })[0]).not.toBe('calisthenie');
  });

  it('avancé équipé pour la calisthénie : elle est proposée', () => {
    expect(proposer({ niveau: 2, seancesParSemaine: 3, materiel: ['barre-traction', 'anneaux', 'barres-dips'] }).slice(0, 2)).toContain('calisthenie');
  });

  it('classement déterministe et complet', () => {
    const a = proposer({ materiel: ['elastique', 'ancrage-porte'] });
    expect(a).toEqual(proposer({ materiel: ['elastique', 'ancrage-porte'] }));
    expect(a).toHaveLength(PROGRAMMES_FOURNIS.length);
  });
});
