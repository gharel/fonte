// Séance courte du jour (docs/specs/004) et séries par muscle (docs/specs/005).
import { chargerDonnees, debordement, expect, ouvrir, test, violationsAxe } from './outils';

test('séance courte : 30 minutes, exercices retirés, séance démarrée avec moins d’exercices', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await chargerDonnees(page);
  await ouvrir(page, '#aujourdhui');
  // La section exacte (et non la vue qui la contient).
  const carte = page.locator('section:has(> .carte__entete #titre-prochaine)');
  const resume = carte.getByText(/^\d+\sexercices\s·\senviron\s\d+\smin$/);
  const avant = Number((await resume.textContent())?.match(/^\d+/)?.[0]);
  expect(avant).toBeGreaterThan(3);
  await expect(carte.getByRole('button', { name: 'Complète' })).toHaveAttribute('aria-pressed', 'true');
  await carte.getByRole('button', { name: '20 minutes' }).click();
  await expect(carte.getByRole('button', { name: '20 minutes' })).toHaveAttribute('aria-pressed', 'true');
  await expect(carte.getByText(/Retirés\saujourd’hui\s:/)).toBeVisible();
  await expect(carte.getByText(/Le\sprogramme\sne\schange\spas/)).toBeVisible();
  const apres = Number((await resume.textContent())?.match(/^\d+/)?.[0]);
  expect(apres).toBeLessThan(avant);
  expect(await debordement(page)).toBeLessThanOrEqual(0);
  expect(await violationsAxe(page)).toEqual([]);
  await carte.getByRole('button', { name: 'Démarrer' }).click();
  await page.waitForURL(/#seance/);
  await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
  await expect(page.getByText(new RegExp(`^Exercice 1( et 2)? sur ${apres}$`))).toBeVisible();
});

test('séries par muscle : moyenne sur 4 semaines, constat, cible et prévu', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await chargerDonnees(page);
  await ouvrir(page, '#progres/statistiques');
  const carte = page.locator('section:has(> #titre-series-muscle)');
  await expect(carte.getByRole('heading', { name: 'Séries par semaine, moyenne sur 4 semaines' })).toBeVisible();
  await expect(carte.getByText(/muscles\sà\sleur\scible/)).toBeVisible();
  await expect(carte.locator('.barre-donnee', { hasText: /sur\s10/ }).first()).toBeVisible();
  expect(await debordement(page)).toBeLessThanOrEqual(0);
});
