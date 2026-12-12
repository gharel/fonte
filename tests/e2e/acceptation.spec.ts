// Critères d’acceptation de la v1 (docs/PLAN.md § 16).
import type { Page } from '@playwright/test';
import { chargerDonnees, expect, ouvrir, test } from './outils';

/** Passe le repos s’il est affiché (le panneau fixe couvre le bas de l’écran). */
async function passerRepos(page: Page) {
  const passer = page.getByRole('button', { name: 'Passer', exact: true });
  // Le repos peut finir seul entre les deux appels : le bouton disparaît alors, ce n’est pas une erreur.
  if (await passer.isVisible()) await passer.click({ timeout: 3000 }).catch(() => undefined);
}

test('critère 1 : débutant sans matériel, mal de dos ancien, séance complète retrouvée dans Progrès', async ({ page }) => {
  test.setTimeout(90_000);
  await ouvrir(page);
  await page.waitForURL(/#accueil/);
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('checkbox', { name: 'Mal de dos (lombalgie commune)' }).check();
  await page.getByLabel('État').selectOption('ancien');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.getByRole('heading', { name: 'Full body, 45 minutes' })).toBeVisible();
  await page.getByRole('button', { name: 'Choisir ce programme' }).first().click();
  await page.waitForURL(/#aujourdhui/);
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await page.waitForURL(/#seance/);

  // Échauffement guidé jusqu’au bout.
  await expect(page.getByText(/Échauffement\s·\s1\ssur/)).toBeVisible();
  while (await page.getByRole('button', { name: 'Suivant', exact: true }).isVisible()) await page.getByRole('button', { name: 'Suivant', exact: true }).click();
  await page.getByRole('button', { name: 'Commencer la séance' }).click();

  // Chaque exercice : toutes les séries validées ; le minuteur se lance (après la paire pour un superset).
  let exercices = 0;
  let minuteurs = 0;
  let validees = 0;
  const faites = page.getByRole('button', { name: /série \d+ : annuler la validation$/ });
  for (;;) {
    await expect(page.getByText(/^Exercice\s\d+/)).toBeVisible();
    for (;;) {
      await passerRepos(page);
      const valider = page.getByRole('button', { name: /série \d+ : valider$/ }).first();
      if (!(await valider.isVisible())) break;
      const avant = await faites.count();
      await valider.click();
      await expect(faites).toHaveCount(avant + 1);
      validees++;
      if (await page.getByRole('timer').isVisible()) minuteurs++;
    }
    exercices++;
    await passerRepos(page);
    const titre = await page.getByText(/^Exercice\s\d+/).first().innerText();
    if (await page.getByRole('button', { name: 'Exercice suivant' }).isVisible()) {
      await page.getByRole('button', { name: 'Exercice suivant' }).click();
      // Attendre l’écran suivant : sinon la boucle relit l’ancien et saute une paire.
      await expect(page.getByText(/^Exercice\s\d+/).first()).not.toHaveText(titre);
    } else break;
  }
  // Full body adapté sans matériel : 6 exercices de 3 séries, en trois paires, tous en répétitions.
  expect(exercices).toBe(3);
  expect(validees).toBe(18);
  expect(minuteurs).toBeGreaterThan(0);
  await page.getByRole('button', { name: 'Étirements' }).click();

  // Retour au calme guidé.
  await expect(page.getByText(/Retour au calme\s·\s1\ssur/)).toBeVisible();
  while (await page.getByRole('button', { name: 'Suivant', exact: true }).isVisible()) await page.getByRole('button', { name: 'Suivant', exact: true }).click();
  await page.getByRole('button', { name: 'Terminer', exact: true }).last().click();
  await expect(page.getByRole('heading', { name: 'Bilan' })).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer la séance' }).click();
  await page.waitForURL(/#progres\/seance\//);
  await ouvrir(page, '#progres');
  await expect(page.getByRole('link', { name: /Full body/ })).toHaveCount(1);
  // Programme d’une seule séance : la prochaine est la même.
  await ouvrir(page, '#aujourdhui');
  await expect(page.getByRole('heading', { name: 'Full body 45 minutes' })).toBeVisible();
});

test('critère 3 : le minuteur donne le bon temps après 2 minutes en arrière-plan', async ({ page }) => {
  await page.clock.install();
  await chargerDonnees(page);
  await ouvrir(page, '#aujourdhui');
  await page.getByRole('button', { name: 'Démarrer' }).first().click();
  await page.waitForURL(/#seance/);
  await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
  // Half body haut commence par un superset : le repos (1 min 30) part après la paire.
  await page.getByRole('button', { name: /série 1 : valider$/ }).first().click();
  await page.getByRole('button', { name: /série 1 : valider$/ }).first().click();
  await expect(page.getByRole('timer')).toHaveText('1:30');
  await page.clock.fastForward('01:00');
  await expect(page.getByRole('timer')).toHaveText(/^0:(29|30)$/);
  await page.clock.fastForward('00:35');
  await expect(page.getByRole('timer')).toHaveCount(0);
});

test('critère 6 : l’export JSON réimporté dans un navigateur vierge restitue tout', async ({ page, browser }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#profil/sauvegarde');
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tout sauvegarder (JSON)' }).click();
  const chemin = await (await telechargement).path();

  const vierge = await browser.newContext();
  const autre = await vierge.newPage();
  await autre.goto('./#profil/sauvegarde');
  await autre.locator('#fichier-import').setInputFiles(chemin);
  await expect(autre.getByRole('dialog')).toContainText('18 séances');
  await autre.getByRole('button', { name: 'Remplacer', exact: true }).click();
  await autre.waitForURL(/#aujourdhui/);
  await expect(autre.getByText('Prochaine séance')).toBeVisible();
  await autre.goto('./#progres');
  await expect(autre.getByRole('link', { name: /Half body (haut|bas)/ })).toHaveCount(18);
  await autre.goto('./#profil');
  await expect(autre.getByText('Mal de dos')).toBeVisible();
  await vierge.close();
});

test('critère 7 : hors ligne, l’application s’ouvre et fonctionne', async ({ page, context }) => {
  await ouvrir(page);
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await page.reload();
  await expect(page.locator('main h1')).toHaveCount(1);
  await context.setOffline(true);
  await page.reload();
  await page.getByRole('button', { name: 'Passer l’accueil' }).click();
  // L’appli rejoint Aujourd’hui une fois le profil enregistré : attendre avant de changer d’ancre.
  await expect(page.locator('main h1')).toHaveText('Aujourd’hui');
  await ouvrir(page, '#exercices/pompe-deficit');
  await expect(page.locator('main h1')).toHaveText('Pompe en déficit');
  await ouvrir(page, '#progres');
  await expect(page.locator('main h1')).toHaveText('Progrès');
  await context.setOffline(false);
});
