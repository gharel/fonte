// Statistiques (docs/specs/002) et programme sur mesure (docs/specs/003).
import { chargerDonnees, expect, ouvrir, test } from './outils';

test('programme sur mesure : type conseillé, aperçu, enregistré et actif', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#programmes');
  await page.getByRole('link', { name: 'Composer mon programme' }).click();
  await expect(page.locator('main h1')).toHaveText('Programme sur mesure');
  // 4 séances, intermédiaire : un seul type conseillé, présélectionné ; le split reste réservé aux avancés.
  const compteur = page.getByRole('group', { name: 'Séances par semaine' }).locator('output');
  while (Number(await compteur.textContent()) < 4) await page.getByRole('button', { name: 'Séances par semaine : plus' }).click();
  while (Number(await compteur.textContent()) > 4) await page.getByRole('button', { name: 'Séances par semaine : moins' }).click();
  const types = page.getByRole('group', { name: 'Type de programme' });
  await expect(types.locator('.etiquette', { hasText: 'Conseillé' })).toHaveCount(1);
  await expect(types.getByRole('button', { pressed: true })).toContainText('Conseillé');
  await expect(types.getByRole('button', { name: /^Split/ })).toBeDisabled();
  await expect(types.getByRole('button', { name: /^Corps entier/ })).toContainText('des séries visées');
  await expect(page.locator('strong', { hasText: /^Conseillé/ })).toBeVisible();
  await page.getByRole('button', { name: '60 minutes' }).click();
  await page.getByRole('button', { name: /^Légères/ }).click();
  await types.getByRole('button', { name: /^Haut et bas du corps/ }).click();
  await expect(page.getByRole('heading', { name: 'Haut A' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Séries par muscle et par semaine' })).toBeVisible();
  // Corps entier choisi à la main, puis enregistré.
  await page.getByRole('button', { name: /^Corps entier/ }).click();
  await expect(page.getByRole('heading', { name: 'Corps entier A' })).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer ce programme' }).click();
  await page.waitForURL(/#programmes\/[0-9a-f-]{36}$/);
  await expect(page.locator('main h1')).toHaveText('Sur mesure, corps entier');
  await ouvrir(page, '#aujourdhui');
  await expect(page.getByRole('heading', { name: 'Corps entier A' })).toBeVisible();
});

test('statistiques : tonnage avec le poids du corps, par style et par semaine', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#progres/statistiques');
  await expect(page.getByRole('heading', { name: '4 dernières semaines' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Tonnage par semaine' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Par style de mouvement' })).toBeVisible();
  await expect(page.getByText('Pousser devant').first()).toBeVisible();
  await expect(page.getByText('Poids du corps non renseigné')).toHaveCount(0);
  // L’ancienne vue « Muscles » mène aux statistiques.
  await ouvrir(page, '#progres/muscles');
  await expect(page.getByRole('heading', { name: 'Volume par muscle, 7 derniers jours' })).toBeVisible();
  // Sans poids du corps : l’invitation à le renseigner.
  await ouvrir(page, '#profil');
  await page.getByLabel('Poids du corps (kg), facultatif').fill('');
  await page.getByLabel('Poids du corps (kg), facultatif').blur();
  await ouvrir(page, '#progres/statistiques');
  await expect(page.getByText('Poids du corps non renseigné')).toBeVisible();
});
