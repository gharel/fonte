// Interface plus visuelle (docs/specs/008).
import { chargerDonnees, debordement, expect, ouvrir, test, theme as choisirTheme, violationsAxe } from './outils';

for (const theme of ['light', 'dark'] as const) {
  test(`Aujourd’hui : anneau de la semaine et trois chiffres clés (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await ouvrir(page, '#profil');
    await choisirTheme(page, theme);
    await chargerDonnees(page);
    await ouvrir(page, '#aujourdhui');
    await expect(page.getByRole('img', { name: /^\d+\sséances?\ssur\s\d+\scette\ssemaine$/ })).toBeVisible();
    await expect(page.locator('.chiffres-jour > div')).toHaveCount(3);
    await expect(page.locator('.chiffres-jour dt')).toHaveText([/semaines?\stenues?/, /séries?\ssur\s7\sjours/, /records?\ssur\s4\ssemaines/]);
    await expect(page.locator('section.carte--prochaine').getByRole('button', { name: 'Démarrer' })).toBeVisible();
    expect(await debordement(page)).toBeLessThanOrEqual(0);
    expect(await violationsAxe(page)).toEqual([]);
  });

  test(`Programmes : tiers écrits en lettres sur les cartes (${theme})`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await ouvrir(page, '#profil');
    await choisirTheme(page, theme);
    await chargerDonnees(page);
    await ouvrir(page, '#programmes');
    const carte = page.locator('.carte--programme').filter({ hasText: 'Full body' }).first();
    await expect(carte.locator('.tiers-programme')).toContainText(/[SAB]/);
    expect(await debordement(page)).toBeLessThanOrEqual(0);
    expect(await violationsAxe(page)).toEqual([]);
  });
}
