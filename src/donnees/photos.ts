// Photos des exercices (docs/specs/006-photos-exercices.md, ADR 0005) : générées en local, relues une à une.
// Seuls les exercices de photos.json ont une photo ; les autres n’affichent rien à la place.
import ids from './photos.json';
import versions from './photos-versions.json';

export const PHOTOS: ReadonlySet<string> = new Set(ids);

const BASE = import.meta.env.BASE_URL;
const VERSIONS: Readonly<Record<string, string>> = versions;

/** Photo de la fiche (960 × 720), ou null. L’empreinte change l’adresse d’une photo refaite : le cache ne sert jamais l’ancienne. */
export const photoExercice = (id: string): string | null => (PHOTOS.has(id) ? `${BASE}photos/${id}.webp?v=${VERSIONS[id] ?? ''}` : null);

/** Vignette des listes et de la séance (240 × 180), ou null. */
export const vignetteExercice = (id: string): string | null => (PHOTOS.has(id) ? `${BASE}photos/vignettes/${id}.webp` : null);
