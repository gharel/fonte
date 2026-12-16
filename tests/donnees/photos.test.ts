// Photos des exercices (docs/specs/006-photos-exercices.md).
import { createHash } from 'node:crypto';
import { closeSync, existsSync, openSync, readdirSync, readFileSync, readSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXERCICES, PAR_ID } from '../../src/donnees/exercices';
import ids from '../../src/donnees/photos.json';
import versions from '../../src/donnees/photos-versions.json';
import { photoExercice } from '../../src/donnees/photos';

/** Largeur et hauteur d’un fichier WebP (VP8, VP8L ou VP8X), d’après ses 32 premiers octets. */
function tailleWebp(chemin: string): [number, number] {
  const b = Buffer.alloc(32);
  const fd = openSync(chemin, 'r');
  readSync(fd, b, 0, 32, 0);
  closeSync(fd);
  expect(b.toString('ascii', 0, 4)).toBe('RIFF');
  expect(b.toString('ascii', 8, 12)).toBe('WEBP');
  const bloc = b.toString('ascii', 12, 16);
  if (bloc === 'VP8 ') return [b.readUInt16LE(26) & 0x3fff, b.readUInt16LE(28) & 0x3fff];
  if (bloc === 'VP8L') {
    const v = b.readUInt32LE(21);
    return [(v & 0x3fff) + 1, ((v >> 14) & 0x3fff) + 1];
  }
  if (bloc === 'VP8X') return [b.readUIntLE(24, 3) + 1, b.readUIntLE(27, 3) + 1];
  throw new Error(`${chemin} : bloc ${bloc}`);
}

const invites = Object.assign(
  {},
  ...readdirSync('outils/photos/invites')
    .filter((f) => f.endsWith('.json'))
    .map((f) => JSON.parse(readFileSync(`outils/photos/invites/${f}`, 'utf8')) as Record<string, { pose: string; vue: string }>),
) as Record<string, { pose: string; vue: string }>;
const choix = JSON.parse(readFileSync('outils/photos/choix.json', 'utf8')) as Record<string, number>;

describe('photos des exercices', () => {
  it('chaque photo publiée est un exercice de la bibliothèque, sans doublon, et a été relue', () => {
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(PAR_ID.has(id), id).toBe(true);
    expect([...ids].sort()).toEqual(Object.keys(choix).sort());
  });

  it('photo 960 × 720 et vignette 240 × 180 en WebP, et rien de plus dans public/photos', () => {
    for (const id of ids) {
      expect(tailleWebp(`public/photos/${id}.webp`), id).toEqual([960, 720]);
      expect(tailleWebp(`public/photos/vignettes/${id}.webp`), id).toEqual([240, 180]);
    }
    if (existsSync('public/photos')) {
      const publiees = readdirSync('public/photos').filter((f) => f.endsWith('.webp'));
      expect(publiees.map((f) => f.replace('.webp', '')).sort()).toEqual([...ids].sort());
    }
  });

  it('l’adresse de chaque grande photo porte l’empreinte du fichier : une photo refaite n’est pas servie depuis l’ancien cache', () => {
    expect(Object.keys(versions).sort()).toEqual([...ids].sort());
    for (const id of ids) {
      const empreinte = createHash('sha256').update(readFileSync(`public/photos/${id}.webp`)).digest('hex').slice(0, 8);
      expect(photoExercice(id), id).toMatch(new RegExp(`photos/${id}\\.webp\\?v=${empreinte}$`));
    }
  });

  it('une description de pose par exercice, et aucune pour un exercice inconnu', () => {
    expect(Object.keys(invites).sort()).toEqual(EXERCICES.map((e) => e.id).sort());
    for (const [id, e] of Object.entries(invites)) {
      expect(['profil', 'face', 'trois-quarts', 'dessus', 'dos'], id).toContain(e.vue);
      const mots = e.pose.split(/\s+/).length;
      expect(mots, id).toBeGreaterThanOrEqual(15);
      expect(mots, id).toBeLessThanOrEqual(80);
    }
  });
});
