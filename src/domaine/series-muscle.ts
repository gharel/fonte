// Séries par muscle, ce qui est vraiment fait (docs/specs/005-series-par-muscle.md).
// Volume [15] [16] [51] ; séries indirectes comptées 0,5 [16].
import { ajouterJours, debutJour } from './calendrier';
import { CIBLES_VOLUME } from './generateur';
import type { Programme, Serie } from './modele';
import type { Exercice, Muscle } from './types';
import { volumeHebdo, volumeRealise } from './volume';

const JOUR = 86_400_000;

/** ok : à la cible ; seances : le programme le prévoit, pas fait ; programme : il en prévoit moins ; sans-programme : aucun programme actif. */
export type Diagnostic = 'ok' | 'seances' | 'programme' | 'sans-programme';

export interface LigneMuscle {
  muscle: Muscle;
  /** Séries par semaine, en moyenne. */
  fait: number;
  /** Séries par semaine prévues par le programme actif, ou null sans programme. */
  prevu: number | null;
  cible: number;
  /** À la cible, à une série près (comme le programme sur mesure). */
  atteint: boolean;
  diagnostic: Diagnostic;
}

export interface BilanMuscles {
  /** Semaines couvertes par la moyenne : 4, ou moins si l’historique est plus court (une au moins). */
  semaines: number;
  /** Début de la période. */
  depuis: number;
  /** Du plus loin de sa cible au plus proche. */
  lignes: LigneMuscle[];
  aLaCible: number;
  /** Aucune série de travail sur la période. */
  vide: boolean;
}

const arrondi = (n: number) => Math.round(n * 10) / 10;

export function bilanSeriesMuscles(
  series: readonly Serie[],
  parId: ReadonlyMap<string, Exercice>,
  programme: Programme | undefined,
  maintenant: number,
): BilanMuscles {
  const aujourdhui = debutJour(maintenant);
  const debutPeriode = ajouterJours(aujourdhui, -27);
  const travail = series.filter((s) => s.faite && s.type !== 'echauffement' && s.horodatage <= maintenant);
  const premiere = Math.min(...travail.map((s) => s.horodatage));
  const depuis = Number.isFinite(premiere) ? Math.max(debutPeriode, debutJour(premiere)) : debutPeriode;
  const jours = Math.round((aujourdhui - depuis) / JOUR) + 1;
  const semaines = arrondi(Math.min(4, Math.max(1, jours / 7)));
  const realise = volumeRealise(travail, parId, depuis);
  const prevus = programme ? volumeHebdo(programme, parId) : null;
  const ordre = [...CIBLES_VOLUME.keys()];
  const lignes = [...CIBLES_VOLUME]
    .map(([muscle, cible]): LigneMuscle => {
      const fait = arrondi((realise.get(muscle) ?? 0) / semaines);
      const prevu = prevus ? (prevus.get(muscle) ?? 0) : null;
      const atteint = fait >= cible - 1;
      const diagnostic: Diagnostic = atteint ? 'ok' : prevu === null ? 'sans-programme' : prevu >= cible - 1 ? 'seances' : 'programme';
      return { muscle, fait, prevu, cible, atteint, diagnostic };
    })
    .sort((a, b) => b.cible - b.fait - (a.cible - a.fait) || ordre.indexOf(a.muscle) - ordre.indexOf(b.muscle));
  const vide = !travail.some((s) => s.horodatage >= depuis);
  return { semaines, depuis, lignes, aLaCible: lignes.filter((l) => l.atteint).length, vide };
}
