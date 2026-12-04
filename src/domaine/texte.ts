// Outils de texte : recherche insensible aux accents, nombres et durées à la française.

/** Minuscules, sans accents, apostrophes et tirets unifiés : « Hip-thrust » et « hip trust » se rapprochent. */
export function normaliser(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[’'`]/g, ' ')
    .replace(/[-_/]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Nombre à la française : virgule décimale, au plus une décimale utile. */
export function nombre(n: number, decimales = 1): string {
  const arrondi = Math.round(n * 10 ** decimales) / 10 ** decimales;
  return String(arrondi).replace('.', ',');
}

/** Durée en secondes : « 45 s », « 1 min 30 », « 2 min ». */
export function duree(secondes: number): string {
  const s = Math.max(0, Math.round(secondes));
  if (s < 60) return `${s} s`;
  const m = Math.floor(s / 60);
  const r = s % 60;
  return r ? `${m} min ${String(r).padStart(2, '0')}` : `${m} min`;
}

/** Compte à rebours : « 2:05 ». */
export function chrono(secondes: number): string {
  const s = Math.max(0, Math.ceil(secondes));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

/** Durée d’une séance : « 52 min », « 1 h 05 ». */
export function dureeLongue(ms: number): string {
  const minutes = Math.max(0, Math.round(ms / 60000));
  if (minutes < 60) return `${minutes} min`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, '0')}`;
}

/** « 1 série », « 3 séries », « 1,5 série ». */
export function pluriel(n: number, singulier: string, forme = `${singulier}s`): string {
  return `${nombre(n)} ${Math.abs(n) >= 2 ? forme : singulier}`;
}

/** Fourchette : « 8 à 12 », ou « 10 » si les bornes sont égales. */
export function fourchette([a, b]: readonly [number, number]): string {
  return a === b ? `${a}` : `${a} à ${b}`;
}
