// Spec 012 : mannequin de pose dans la fiche, retouche, export depuis le Profil ; clair et sombre, de 320 à 1440 px.
import { chargerDonnees, debordement, elementsQuiDepassent, expect, ouvrir, TAILLES, test, theme, violationsAxe } from './outils';

test('retoucher un mannequin : pivot, tête, calques, vue, accessoires, export', async ({ page }) => {
  test.setTimeout(120_000);
  await ouvrir(page, '#profil');
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/goblet-squat');
  const section = page.locator('section', { has: page.getByRole('heading', { name: 'Mannequin de pose' }) });
  await expect(section.getByRole('img', { name: /Mannequin de pose/ })).toBeVisible();
  await section.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  const dessin = page.getByRole('application');
  await expect(dessin).toBeVisible();

  // Au clavier : l’articulation choisie pivote autour de celle du dessus.
  await page.getByLabel('Articulation').selectOption('main_p');
  await dessin.focus();
  await page.keyboard.press('Shift+ArrowUp');
  await page.keyboard.press('Shift+ArrowUp');
  await expect(page.getByRole('status').filter({ hasText: 'main proche' })).toHaveCount(1);
  await page.keyboard.press('r');
  await page.getByRole('button', { name: 'Tourner la tête vers l’arrière' }).click();
  await expect(page.getByRole('button', { name: 'Tourner la tête vers l’avant' })).toBeVisible();

  // À la souris : faire glisser le genou proche.
  const boite = await dessin.boundingBox();
  const genou = await page.evaluate(() => {
    const svg = document.querySelector('[role="application"]') as SVGSVGElement;
    const c = [...svg.querySelectorAll('.editeur-mannequin__point')][13] as SVGCircleElement;
    const r = c.getBoundingClientRect();
    return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
  });
  if (boite) {
    await page.mouse.move(genou.x, genou.y);
    await page.mouse.down();
    await page.mouse.move(boite.x + boite.width * 0.3, boite.y + boite.height * 0.5, { steps: 5 });
    await page.mouse.up();
  }

  // Accessoires : un élastique, monté puis retiré ; un banc.
  await page.getByLabel('Ajouter').selectOption('elastique');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Retirer : Élastique' }).first()).toBeVisible();
  await page.getByRole('button', { name: 'Descendre : Élastique' }).click();
  await page.getByRole('button', { name: 'Retirer : Élastique' }).first().click();
  await page.getByLabel('Ajouter').selectOption('banc');
  await page.getByRole('button', { name: 'Ajouter', exact: true }).click();

  // « Défaut » : debout, de profil ; « Annuler le geste » revient en arrière.
  await page.getByRole('button', { name: 'Défaut', exact: true }).click();
  await page.getByRole('button', { name: 'Annuler le geste' }).click();

  // Vue de face puis retour en profil.
  await page.getByRole('button', { name: 'Face', exact: true }).click();
  await expect(page.getByLabel('Articulation').locator('option', { hasText: 'épaule à gauche' })).toHaveCount(1);
  await page.getByRole('button', { name: 'Profil', exact: true }).click();
  expect(await violationsAxe(page), 'éditeur').toEqual([]);
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(section.getByText('Retouché', { exact: true })).toBeVisible();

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
  expect(f.mannequins[0].mannequin.objets.some((o: unknown[]) => o[0] === 'banc')).toBe(true);
  expect(await violationsAxe(page), 'mannequins retouchés').toEqual([]);

  // Revenir au mannequin d’origine.
  await ouvrir(page, '#exercices/goblet-squat');
  await page.getByRole('button', { name: 'Retoucher le mannequin' }).click();
  await page.getByRole('button', { name: 'Revenir au mannequin d’origine' }).click();
  await expect(page.getByText('Retouché', { exact: true })).toHaveCount(0);
});

test('créer un mannequin pour un exercice qui n’en a pas', async ({ page }) => {
  await ouvrir(page, '#profil');
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/curl-marteau');
  await page.getByRole('button', { name: 'Créer un mannequin' }).click();
  await expect(page.getByRole('application')).toBeVisible();
  await page.getByRole('button', { name: 'Enregistrer', exact: true }).click();
  await expect(page.getByText('Retouché', { exact: true })).toBeVisible();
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
      if (taille.width === 390) expect(await violationsAxe(page)).toEqual([]);
      await page.getByRole('button', { name: 'Annuler', exact: true }).click();
    }
    await ouvrir(page, '#profil/mannequins');
    expect(await violationsAxe(page)).toEqual([]);
  });
}
