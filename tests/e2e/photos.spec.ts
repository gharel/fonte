// Photos des exercices (docs/specs/006-photos-exercices.md).
import { readFileSync } from 'node:fs';
import { chargerDonnees, debordement, expect, ouvrir, test, theme, violationsAxe } from './outils';

const ids = JSON.parse(readFileSync('src/donnees/photos.json', 'utf8')) as string[];
const exemple = ids.includes('pompe-deficit') ? 'pompe-deficit' : ids[0];

test.describe('photos des exercices', () => {
  test.skip(!exemple, 'aucune photo publiée');

  for (const t of ['light', 'dark'] as const)
    test(`fiche : photo chargée, texte alternatif et légende (${t}, 320 px)`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 700 });
      await ouvrir(page, `#exercices/${exemple}`);
      await theme(page, t);
      const photo = page.locator('figure.photo-exercice img');
      await expect(photo).toHaveAttribute('alt', /, position clé$/);
      await photo.scrollIntoViewIfNeeded();
      await expect.poll(() => photo.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBe(960);
      await expect(page.locator('figure.photo-exercice figcaption')).toHaveText('Position clé. Photo générée par IA pour Fonte.');
      expect(await debordement(page)).toBeLessThanOrEqual(0);
      expect(await violationsAxe(page)).toEqual([]);
    });

  test('liste : vignettes décoratives', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await ouvrir(page, '#exercices');
    const vignette = page.locator('a.ligne img.vignette').first();
    await expect(vignette).toBeVisible();
    await expect(vignette).toHaveAttribute('alt', '');
    await vignette.scrollIntoViewIfNeeded();
    await expect.poll(() => vignette.evaluate((i: HTMLImageElement) => i.complete && i.naturalWidth)).toBe(240);
    expect(await debordement(page)).toBeLessThanOrEqual(0);
  });

  test('séance : grande photo de l’exercice en cours', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await chargerDonnees(page);
    await ouvrir(page, '#aujourdhui');
    await page.getByRole('button', { name: 'Démarrer' }).click();
    await page.waitForURL(/#seance/);
    await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
    await expect(page.locator('.photo-seance img').first()).toBeVisible();
    expect(await debordement(page)).toBeLessThanOrEqual(0);
    expect(await violationsAxe(page)).toEqual([]);
  });
});
