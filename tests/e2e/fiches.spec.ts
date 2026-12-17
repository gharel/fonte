// Bibliothèque → fiche : haut de page à l’ouverture, tri par numéro, fiche voisine par flèche, balayage ou bouton,
// Retour à la liste à sa position.
import type { Page } from '@playwright/test';
import { expect, ouvrir, test } from './outils';

test.use({ viewport: { width: 390, height: 844 }, hasTouch: true });

const ancres = (page: Page) => page.locator('main ul.liste a.ligne').evaluateAll((liens) => liens.map((a) => a.getAttribute('href') ?? ''));
const positionY = (page: Page) => page.evaluate(() => Math.round(scrollY));

/** Balayage horizontal simulé au doigt sur le titre de la fiche. */
async function balayer(page: Page, de: number, a: number): Promise<void> {
  await page.evaluate(
    ([x0, x1]) => {
      const cible = document.querySelector('main h1');
      if (!cible) throw new Error('pas de titre');
      const toucher = (x: number) => new Touch({ identifier: 1, target: cible, clientX: x, clientY: 300 });
      const t0 = toucher(x0);
      cible.dispatchEvent(new TouchEvent('touchstart', { bubbles: true, cancelable: true, touches: [t0], targetTouches: [t0], changedTouches: [t0] }));
      const t1 = toucher(x1);
      cible.dispatchEvent(new TouchEvent('touchend', { bubbles: true, cancelable: true, touches: [], targetTouches: [], changedTouches: [t1] }));
    },
    [de, a] as const,
  );
}

test('fiche ouverte en haut, voisines par flèche, balayage et boutons, Retour à la même place', async ({ page }) => {
  await ouvrir(page, '#exercices');
  const tri = page.getByRole('group', { name: 'Trier par' });
  await tri.getByRole('button', { name: 'Numéro' }).click();
  await expect(tri.getByRole('button', { name: 'Numéro' })).toHaveAttribute('aria-pressed', 'true');
  const liste = await ancres(page);
  expect(liste.length).toBeGreaterThan(6);

  // Défiler loin, puis ouvrir la première fiche visible.
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(100);
  const yListe = await positionY(page);
  expect(yListe).toBeGreaterThan(800);
  const i = await page.locator('main ul.liste a.ligne').evaluateAll((liens) => liens.findIndex((a) => a.getBoundingClientRect().top > 60));
  expect(i).toBeGreaterThan(0);
  expect(i).toBeLessThan(liste.length - 3);
  await page.locator('main ul.liste a.ligne').nth(i).click();
  await expect(page).toHaveURL(new RegExp(`${liste[i]}$`));
  await expect.poll(() => positionY(page)).toBe(0);
  // Rien n’emmène la fiche plus bas pendant qu’elle finit de se dessiner.
  await page.waitForTimeout(300);
  expect(await positionY(page)).toBe(0);

  // Flèche droite : exercice suivant de la liste triée, toujours en haut.
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL(new RegExp(`${liste[i + 1]}$`));
  expect(await positionY(page)).toBe(0);

  // Balayage vers la gauche : suivant.
  await balayer(page, 300, 120);
  await expect(page).toHaveURL(new RegExp(`${liste[i + 2]}$`));
  // Un mouvement trop court ne change rien.
  await balayer(page, 200, 180);
  await page.waitForTimeout(100);
  await expect(page).toHaveURL(new RegExp(`${liste[i + 2]}$`));

  // Bouton : précédent.
  await page.getByRole('button', { name: 'Exercice précédent' }).click();
  await expect(page).toHaveURL(new RegExp(`${liste[i + 1]}$`));

  // Les fiches voisines remplacent l’entrée d’historique : Retour ramène à la liste, à sa position.
  // (allerEnHaut garde la page en haut pendant trois images : Retour vient après, comme sous le doigt.)
  await page.waitForTimeout(150);
  await page.goBack();
  await expect(page).toHaveURL(/#exercices$/);
  await expect(page.locator('main h1')).toHaveText('Exercices');
  await expect.poll(() => positionY(page)).toBeGreaterThan(yListe - 5);
  expect(Math.abs((await positionY(page)) - yListe)).toBeLessThanOrEqual(5);
  await expect(tri.getByRole('button', { name: 'Numéro' })).toHaveAttribute('aria-pressed', 'true');
});

test('premier exercice par numéro : pas de précédent', async ({ page }) => {
  await ouvrir(page, '#exercices');
  await page.getByRole('group', { name: 'Trier par' }).getByRole('button', { name: 'Numéro' }).click();
  const [premier] = await ancres(page);
  await page.locator('main ul.liste a.ligne').first().click();
  await expect(page).toHaveURL(new RegExp(`${premier}$`));
  await expect(page.getByRole('button', { name: 'Exercice précédent' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Exercice suivant' })).toBeEnabled();
  await page.keyboard.press('ArrowLeft');
  await page.waitForTimeout(100);
  await expect(page).toHaveURL(new RegExp(`${premier}$`));
});
