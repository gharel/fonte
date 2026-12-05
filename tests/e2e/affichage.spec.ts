// Chaque écran, avec six semaines de données : clair et sombre, de 320 à 1440 px.
import { chargerDonnees, debordement, ECRANS, elementsQuiDepassent, expect, ouvrir, TAILLES, test, theme, violationsAxe } from './outils';

for (const t of ['light', 'dark'] as const) {
  test(`aucun débordement, de 320 à 1440 px (${t})`, async ({ page }) => {
    test.setTimeout(180_000);
    await ouvrir(page, '#profil');
    await theme(page, t);
    await chargerDonnees(page);
    for (const taille of TAILLES) {
      await page.setViewportSize(taille);
      for (const e of ECRANS) {
        await ouvrir(page, e.ancre);
        await expect(page.locator('main h1'), e.ancre).toHaveText(e.titre);
        expect(await debordement(page), `${e.ancre} à ${taille.width} px`).toBeLessThanOrEqual(0);
        expect(await elementsQuiDepassent(page), `${e.ancre} à ${taille.width} px`).toEqual([]);
      }
    }
  });

  test(`accessibilité axe (${t})`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.setViewportSize({ width: 390, height: 844 });
    await ouvrir(page, '#profil');
    await theme(page, t);
    await chargerDonnees(page);
    for (const e of ECRANS) {
      await ouvrir(page, e.ancre);
      expect(await violationsAxe(page), e.ancre).toEqual([]);
    }
    // Séance en cours, avec le repos affiché.
    await ouvrir(page, '#aujourdhui');
    await page.getByRole('button', { name: 'Démarrer' }).first().click();
    await page.waitForURL(/#seance/);
    expect(await violationsAxe(page), 'échauffement').toEqual([]);
    await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
    // Superset en tête : le repos part après la paire.
    await page.getByRole('button', { name: /série 1 : valider$/ }).first().click();
    await page.getByRole('button', { name: /série 1 : valider$/ }).first().click();
    await expect(page.getByRole('timer')).toBeVisible();
    expect(await violationsAxe(page), 'séance et repos').toEqual([]);
    expect(await debordement(page)).toBeLessThanOrEqual(0);
    await page.getByRole('button', { name: 'Terminer', exact: true }).click();
    expect(await violationsAxe(page), 'bilan').toEqual([]);
  });
}

test('accueil : accessible et sans débordement à 320 px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await ouvrir(page);
  await page.waitForURL(/#accueil/);
  for (let i = 0; i < 4; i++) {
    expect(await violationsAxe(page), `étape ${i + 1}`).toEqual([]);
    expect(await elementsQuiDepassent(page), `étape ${i + 1}`).toEqual([]);
    if (i < 3) await page.getByRole('button', { name: /Suivant|Rien à signaler/ }).click();
  }
});
