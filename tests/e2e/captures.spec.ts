// Captures pour relecture visuelle : CAPTURES=1 npx playwright test captures (images dans captures/, hors Git).
import { chargerDonnees, ECRANS, ouvrir, test, theme } from './outils';

test.skip(!process.env.CAPTURES, 'captures à la demande');

const LARGEUR = Number(process.env.LARGEUR ?? 390);

for (const t of ['light', 'dark'] as const) {
  test(`captures ${t} ${LARGEUR}`, async ({ page }) => {
    test.setTimeout(120_000);
    await page.setViewportSize({ width: LARGEUR, height: 844 });
    await ouvrir(page, '#profil');
    await theme(page, t);
    await chargerDonnees(page);
    for (const e of ECRANS) {
      await ouvrir(page, e.ancre);
      await page.waitForTimeout(150);
      await page.screenshot({ path: `captures/${LARGEUR}-${t}-${e.ancre.slice(1).replaceAll('/', '_')}.png`, fullPage: true });
    }
    // Séance : démarrer la prochaine, passer l’échauffement, valider une série.
    await ouvrir(page, '#aujourdhui');
    await page.getByRole('button', { name: /Démarrer/ }).first().click();
    await page.waitForURL(/#seance/);
    await page.screenshot({ path: `captures/${LARGEUR}-${t}-seance-1-echauffement.png`, fullPage: true });
    await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
    await page.screenshot({ path: `captures/${LARGEUR}-${t}-seance-2-exercice.png`, fullPage: true });
    await page.getByRole('button', { name: /série 1 : valider/ }).first().click();
    await page.waitForTimeout(300);
    await page.screenshot({ path: `captures/${LARGEUR}-${t}-seance-3-repos.png`, fullPage: false });
    await page.getByRole('button', { name: 'Terminer', exact: true }).click();
    await page.screenshot({ path: `captures/${LARGEUR}-${t}-seance-4-bilan.png`, fullPage: true });
  });
}

test('captures accueil', async ({ page }) => {
  await page.setViewportSize({ width: LARGEUR, height: 844 });
  await ouvrir(page);
  await page.waitForURL(/#accueil/);
  for (let i = 0; i < 4; i++) {
    await page.screenshot({ path: `captures/${LARGEUR}-accueil-${i + 1}.png`, fullPage: true });
    if (i === 0) await page.getByLabel('Haltères').check();
    if (i < 3) await page.getByRole('button', { name: /Suivant|Rien à signaler/ }).click();
  }
});
