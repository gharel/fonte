// Chiffres clés d’Aujourd’hui (docs/specs/008-interface-visuelle.md).
import { describe, expect, it } from 'vitest';
import { chiffresRecents } from '../../src/domaine/force';
import type { Serie } from '../../src/domaine/modele';

const J = 86_400_000;
const T = 100 * J;
const serie = (seanceId: string, jour: number, charge: number, faite = true): Serie => ({
  id: `${seanceId}-${charge}-${jour}`, seanceId, cle: 'a', exerciceId: 'goblet-squat', ordre: 0, type: 'travail' as Serie['type'], charge, repetitions: 8, faite, horodatage: T - jour * J,
});

describe('chiffres clés', () => {
  it('séries faites des 7 derniers jours, échauffement et séries non faites exclues', () => {
    const s = [serie('a', 1, 20), serie('a', 1, 21), serie('b', 8, 20), serie('a', 1, 22, false)];
    expect(chiffresRecents(s, T).series7j).toBe(2);
  });

  it('un record compte quand une séance des 28 derniers jours bat l’historique d’avant', () => {
    const s = [serie('ancienne', 40, 20), serie('recente', 3, 24), serie('egale', 10, 20)];
    expect(chiffresRecents(s, T).records28j).toBeGreaterThanOrEqual(1);
    expect(chiffresRecents([serie('seule', 3, 24)], T).records28j).toBe(0);
  });
});
