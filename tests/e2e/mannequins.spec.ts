// Spec 012 : mannequin de pose dans la fiche, retouche, export depuis le Profil ; clair et sombre, de 320 à 1440 px.
// Interface commune des éditeurs de schémas : Défaire et Refaire, vue dans la barre, toucher en pixels d’écran, butées
// visibles, équipements en boutons, Enregistrer désactivé sans changement, clavier, onglets et barres fixes sur téléphone.
import type { Page } from '@playwright/test';
import { chargerDonnees, debordement, elementsQuiDepassent, expect, ouvrir, TAILLES, test, theme, violationsAxe } from './outils';

// Sans animation : l’éditeur défile vers lui à l’ouverture, les positions mesurées restent justes.
test.beforeEach(async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
});

/** Centre d’une articulation à l’écran. */
const centre = (page: Page, art: string) =>
  page.evaluate((a) => {
    const c = document.querySelector(`[role="application"] [data-art="${a}"]`) as SVGCircleElement;
    const r = c.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2, rayon: r.width / 2 };
  }, art);

test('retoucher un mannequin : pivot, tête, calques, vue, équipements, export', async ({ page }) => {
  test.setTimeout(120_000);
  await ouvrir(page, '#profil');
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/goblet-squat');
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Mannequin de pose' }) });
  await expect(section.getByRole('img', { name: /Mannequin de pose/ })).toBeVisible();
  await section.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  const dessin = page.getByRole('application');
  await expect(dessin).toBeVisible();
  // Ouverture : le dessin a le focus ; rien à enregistrer tant que rien n’a changé.
  await expect(dessin).toBeFocused();
  const enregistrer = page.getByRole('button', { name: 'Enregistrer', exact: true });
  await expect(enregistrer).toBeDisabled();

  // Au clavier : l’articulation choisie pivote autour de celle du dessus ; [ et ] passent d’une articulation à l’autre.
  await page.getByLabel('Articulation').selectOption('main_p');
  await dessin.focus();
  await page.keyboard.press('Shift+ArrowUp');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(page.getByRole('status').filter({ hasText: 'Main proche' })).toHaveCount(1);
  await expect(enregistrer).toBeEnabled();
  await page.keyboard.press(']');
  await expect(page.getByLabel('Articulation')).toHaveValue('coude_l');
  await page.keyboard.press('[');
  await expect(page.getByLabel('Articulation')).toHaveValue('main_p');
  await page.keyboard.press('r');
  await page.getByRole('button', { name: 'Tourner la tête vers l’arrière' }).click();
  await expect(page.getByRole('button', { name: 'Tourner la tête vers l’avant' })).toBeVisible();

  // À la souris : appui à côté du genou (dans les 22 px), le point ne saute pas sous le pointeur, puis il pivote.
  const genou = await centre(page, 'genou_p');
  await page.mouse.move(genou.x + 10, genou.y + 10);
  await page.mouse.down();
  await page.mouse.move(genou.x + 11, genou.y + 10);
  const pendant = await centre(page, 'genou_p');
  expect(Math.hypot(pendant.x - genou.x, pendant.y - genou.y)).toBeLessThan(4);
  const boite = await dessin.boundingBox();
  if (boite) await page.mouse.move(boite.x + boite.width * 0.3, boite.y + boite.height * 0.5, { steps: 5 });
  await page.mouse.up();
  await expect(page.getByLabel('Articulation')).toHaveValue('genou_p');
  await expect(page.locator('.editeur-mannequin__etat')).toContainText(/Genou proche\s·\s*hanche\s-?\d+°/);

  // Calques : un clic choisit l’articulation du calque.
  await page.getByRole('button', { name: 'Bras éloigné', exact: true }).click();
  await expect(page.getByLabel('Articulation')).toHaveValue('coude_l');

  // Équipements : un bouton par type, l’équipement ajouté est choisi ; élastique descendu puis retiré, banc, haltère tourné.
  await page.getByRole('button', { name: 'Ajouter : Élastique' }).click();
  await expect(page.locator('.editeur-mannequin__choisi')).toContainText('Élastique choisi');
  await page.getByRole('button', { name: 'Descendre : Élastique' }).click();
  await page.getByRole('button', { name: 'Retirer : Élastique' }).first().click();
  await expect(page.getByRole('button', { name: 'Retirer : Élastique' })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ajouter : Banc' }).click();
  await expect(page.getByRole('button', { name: /Tourner l’équipement/ })).toHaveCount(0);
  await page.getByRole('button', { name: 'Ajouter : Haltère', exact: true }).click();
  await page.getByRole('button', { name: 'Tourner l’équipement de 15° à gauche' }).click();
  // R tourne l’équipement choisi quand il tourne : 15° à gauche, puis deux fois 15° à droite (−15° en tout).
  await dessin.focus();
  await page.keyboard.press('r');
  await page.keyboard.press('r');
  // Échap ne choisit plus l’équipement.
  await page.keyboard.press('Escape');
  await expect(page.locator('.editeur-mannequin__choisi')).toHaveCount(0);

  // « Défaut » : debout, de profil ; « Défaire » revient en arrière, « Refaire » le refait, Ctrl+Z le défait encore.
  await page.getByRole('button', { name: 'Défaut', exact: true }).click();
  await page.getByRole('button', { name: 'Défaire' }).click();
  await page.getByRole('button', { name: 'Refaire' }).click();
  await dessin.focus();
  await page.keyboard.press('Control+z');
  await expect(page.getByRole('button', { name: 'Refaire' })).toBeEnabled();

  // Vue de face (dans la barre du haut) puis retour en profil.
  await page.getByRole('group', { name: 'Vue' }).getByRole('button', { name: 'Face', exact: true }).click();
  await expect(page.getByLabel('Articulation').locator('option', { hasText: 'Épaule gauche' })).toHaveCount(1);
  await expect(page.getByText('Amplitudes non mesurées dans cette vue')).toBeVisible();
  await page.getByRole('button', { name: 'Profil', exact: true }).click();
  await expect(page.getByText('Amplitudes non mesurées dans cette vue')).toHaveCount(0);
  await page.getByText('Raccourcis', { exact: true }).click();
  await expect(page.getByText('Articulation précédente ou suivante')).toBeVisible();
  expect(await violationsAxe(page), 'éditeur').toEqual([]);
  await enregistrer.click();
  await expect(section.getByText('Retouché', { exact: true })).toBeVisible();
  // Fermeture : le focus revient sur le bouton qui a ouvert l’éditeur.
  await expect(section.getByRole('button', { name: 'Retoucher le mannequin' })).toBeFocused();

  // Gardé après rechargement.
  await page.reload();
  await expect(page.getByText('Retouché', { exact: true })).toBeVisible();

  // Profil : export des mannequins retouchés.
  await ouvrir(page, '#profil/mannequins');
  await expect(page.getByText('1 mannequin retouché sur cet appareil.')).toBeVisible();
  const [dl] = await Promise.all([page.waitForEvent('download'), page.getByRole('button', { name: 'Exporter les mannequins (JSON)' }).click()]);
  expect(dl.suggestedFilename()).toMatch(/^fonte-mannequins-\d{4}-\d{2}-\d{2}\.json$/);
  const chemin = await dl.path();
  const f = JSON.parse(await import('node:fs').then((fs) => fs.readFileSync(chemin, 'utf8')));
  expect(f).toMatchObject({ application: 'fonte', type: 'mannequins-retouches', version: 1 });
  expect(f.mannequins[0].exercice).toBe('goblet-squat');
  expect(f.mannequins[0].mannequin.regard).toBe(-1);
  const objets = f.mannequins[0].mannequin.objets as unknown[][];
  expect(objets.some((o) => o[0] === 'banc')).toBe(true);
  // Le goblet squat a déjà un haltère (90°) : celui ajouté est le dernier.
  expect(objets.filter((o) => o[0] === 'haltere').at(-1)?.[3]).toBe(-15);
  expect(await violationsAxe(page), 'mannequins retouchés').toEqual([]);

  // Revenir au mannequin d’origine, puis Annuler dans le message.
  await ouvrir(page, '#exercices/goblet-squat');
  await page.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  await page.getByRole('button', { name: 'Revenir au mannequin d’origine' }).click();
  await expect(page.getByText('Retouché', { exact: true })).toHaveCount(0);
  await page.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(page.getByText('Retouché', { exact: true })).toBeVisible();
});

test('mannequin remis debout : butée visible, alerte cliquable, ramener dans l’amplitude', async ({ page }) => {
  await ouvrir(page, '#profil');
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/curl-marteau');
  // Chaque exercice a son mannequin (spec 012) : on le remet debout, de profil.
  await page.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  const dessin = page.getByRole('application');
  await expect(dessin).toBeVisible();
  await page.getByRole('button', { name: 'Défaut', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Enregistrer', exact: true })).toBeEnabled();

  // Debout, regard à droite : la cheville tirée devant le genou plie celui-ci à l’envers ; le geste s’arrête et le dit.
  const cheville = await centre(page, 'cheville_p');
  const boite = await dessin.boundingBox();
  await page.mouse.move(cheville.x, cheville.y);
  await page.mouse.down();
  if (boite) await page.mouse.move(cheville.x + boite.width * 0.2, cheville.y - boite.height * 0.15, { steps: 6 });
  await expect(page.locator('.editeur-mannequin__etat')).toContainText('Amplitude atteinte : genou proche (-5°)');
  await expect(page.locator('.editeur-mannequin__butee')).toHaveCount(1);
  await expect(page.getByRole('status').filter({ hasText: 'Amplitude atteinte : genou proche' })).toHaveCount(1);
  await page.mouse.up();

  // Inverser le sens du corps met la cheville au-delà de son amplitude : l’alerte la nomme et la choisit.
  await page.getByRole('button', { name: 'Inverser le sens du corps' }).click();
  const alerte = page.locator('.editeur-mannequin__alerte');
  await expect(alerte).toContainText('Au-delà de l’amplitude');
  await alerte.getByRole('button', { name: /^Cheville proche/ }).click();
  await expect(page.getByLabel('Articulation')).toHaveValue('pied_p');
  await alerte.getByRole('button', { name: 'Ramener dans l’amplitude' }).click();
  await expect(alerte).toHaveCount(0);

  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByText('Retouché', { exact: true })).toBeVisible();
});

test('quitter avec des changements : « Rétablir » ; revenir à l’origine retire la retouche', async ({ page }) => {
  await ouvrir(page, '#profil');
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/goblet-squat');
  await page.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  await page.getByRole('button', { name: 'Tourner la tête vers l’arrière' }).click();
  await page.getByRole('button', { name: 'Annuler', exact: true }).click();
  await expect(page.getByRole('application')).toHaveCount(0);
  await expect(page.getByText('Retouches abandonnées.')).toBeVisible();
  await page.getByRole('button', { name: 'Rétablir', exact: true }).click();
  // L’éditeur revient avec les changements.
  await expect(page.getByRole('button', { name: 'Tourner la tête vers l’avant' })).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByText('Retouché', { exact: true })).toBeVisible();

  // Le même mannequin que l’origine : la retouche est retirée.
  await page.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  await page.getByRole('button', { name: 'Tourner la tête vers l’avant' }).click();
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByText('Identique au mannequin d’origine : retouche retirée.')).toBeVisible();
  await expect(page.getByText('Retouché', { exact: true })).toHaveCount(0);
});

test('téléphone : dessin fixé en haut, onglets, barre d’actions au-dessus des onglets de l’appli', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await ouvrir(page, '#profil');
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/pompe');
  await page.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  const dessin = page.getByRole('application');
  await expect(dessin).toBeVisible();
  // Un seul panneau ouvert à la fois.
  await expect(page.getByLabel('Articulation')).toBeVisible();
  await page.getByRole('tab', { name: 'Équipements' }).click();
  await expect(page.getByLabel('Articulation')).toBeHidden();
  await expect(page.getByRole('button', { name: 'Ajouter : Tapis' })).toBeVisible();
  // Le dessin tient dans 42 % de la hauteur et reste visible quand la page défile.
  const avant = await dessin.boundingBox();
  expect(avant?.height ?? 999).toBeLessThanOrEqual(844 * 0.42 + 1);
  await page.mouse.wheel(0, 600);
  await expect.poll(async () => (await dessin.boundingBox())?.y ?? -1).toBeGreaterThanOrEqual(50);
  // Barre d’actions au-dessus des onglets de l’appli.
  const actions = await page.locator('.editeur-mannequin__actions').boundingBox();
  const nav = await page.locator('.navigation').boundingBox();
  expect((actions?.y ?? 0) + (actions?.height ?? 0)).toBeLessThanOrEqual((nav?.y ?? 0) + 1);
  // Points lisibles quelle que soit la taille du dessin (au moins 4 px de rayon, 6 px au doigt).
  const bassin = await centre(page, 'hanche');
  expect(bassin.rayon).toBeGreaterThanOrEqual(4);
});

for (const t of ['light', 'dark'] as const) {
  test(`éditeur sans débordement ni violation, de 320 à 1440 px (${t})`, async ({ page }) => {
    test.setTimeout(120_000);
    await ouvrir(page, '#profil');
    await theme(page, t);
    await chargerDonnees(page);
    for (const taille of TAILLES) {
      await page.setViewportSize(taille);
      await ouvrir(page, '#exercices/pompe');
      await page.getByRole('button', { name: 'Retoucher le mannequin' }).click();
      await expect(page.getByRole('application')).toBeVisible();
      expect(await debordement(page), `${taille.width} px`).toBeLessThanOrEqual(0);
      expect(await elementsQuiDepassent(page), `${taille.width} px`).toEqual([]);
      if (taille.width === 390) {
        expect(await violationsAxe(page)).toEqual([]);
        await page.getByRole('tab', { name: 'Équipements' }).click();
        expect(await debordement(page), `${taille.width} px, équipements`).toBeLessThanOrEqual(0);
        expect(await violationsAxe(page)).toEqual([]);
      }
      await page.getByRole('button', { name: 'Annuler', exact: true }).click();
    }
    await ouvrir(page, '#profil/mannequins');
    expect(await violationsAxe(page)).toEqual([]);
  });
}
