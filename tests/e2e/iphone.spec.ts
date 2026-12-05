// iPhone (WebKit) : premier lancement, séance guidée, minuteur.
import { chargerDonnees, debordement, expect, ouvrir, test } from './outils';

test('iPhone : accueil passé, échauffement guidé avec minuteur', async ({ page }) => {
  await ouvrir(page);
  await page.waitForURL(/#accueil/);
  await page.getByRole('button', { name: 'Passer l’accueil' }).click();
  await page.waitForURL(/#aujourdhui/);
  await page.getByRole('button', { name: /Échauffement seul/ }).click();
  await page.waitForURL(/#seance/);
  await expect(page.getByText(/Échauffement\s·\s1\ssur/)).toBeVisible();
  const lancer = page.getByRole('button', { name: 'Lancer le minuteur' });
  if (await lancer.count()) {
    await lancer.click();
    await expect(page.getByRole('button', { name: 'Arrêter' })).toBeVisible();
  }
  expect(await debordement(page)).toBeLessThanOrEqual(0);
});

test('iPhone : séance du programme, série validée et repos', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#aujourdhui');
  await page.getByRole('button', { name: 'Démarrer' }).first().click();
  await page.waitForURL(/#seance/);
  await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
  // Superset en tête : le repos part après la paire.
  await page.getByRole('button', { name: /série 1 : valider$/ }).first().click();
  await page.getByRole('button', { name: /série 1 : valider$/ }).first().click();
  await expect(page.getByRole('timer')).toBeVisible();
  expect(await debordement(page)).toBeLessThanOrEqual(0);
});
