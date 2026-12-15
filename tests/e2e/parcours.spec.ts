import { chargerDonnees, expect, ouvrir, test, violationsAxe } from './outils';

test('premier lancement : accueil en quatre étapes puis programme proposé', async ({ page }) => {
  await ouvrir(page);
  await page.waitForURL(/#accueil/);
  await expect(page.locator('main h1')).toHaveText('Votre matériel');
  await page.getByLabel('Haltères').check();
  await page.getByLabel('Banc plat').check();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.locator('main h1')).toHaveText('Votre santé');
  await page.getByRole('checkbox', { name: 'Mal de dos (lombalgie commune)' }).check();
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.locator('main h1')).toHaveText('Votre objectif');
  await page.getByRole('button', { name: 'Suivant' }).click();
  await expect(page.locator('main h1')).toHaveText('Votre programme');
  await expect(page.getByText('Le plus adapté')).toBeVisible();
  await page.getByRole('button', { name: 'Choisir ce programme' }).first().click();
  await page.waitForURL(/#aujourdhui/);
  await expect(page.getByText('Prochaine séance')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Démarrer' })).toBeVisible();
  // Le choix est gardé.
  await page.reload();
  await expect(page.locator('main h1')).toHaveText('Aujourd’hui');
});

test('séance complète : série validée, repos, bilan, historique', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#aujourdhui');
  await page.getByRole('button', { name: 'Démarrer' }).first().click();
  await page.waitForURL(/#seance/);
  await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
  const valider = page.getByRole('button', { name: /série 1 : valider$/ }).first();
  // La séance commence par un superset : le repos part après la paire.
  await valider.click();
  await valider.click();
  // Repos lancé seul, réglable.
  const minuteur = page.getByRole('timer');
  await expect(minuteur).toBeVisible();
  const avant = await minuteur.textContent();
  await page.getByRole('button', { name: '+15 s' }).click();
  await expect(minuteur).not.toHaveText(avant ?? '');
  // Reprise après rechargement : la série validée et le repos sont toujours là.
  await page.reload();
  await expect(page.getByRole('button', { name: /série 1 : annuler la validation$/ }).first()).toBeVisible();
  await expect(page.getByRole('timer')).toBeVisible();
  await page.getByRole('button', { name: 'Passer', exact: true }).click();
  await expect(page.getByRole('timer')).toHaveCount(0);
  // Fin de séance.
  await page.getByRole('button', { name: 'Terminer', exact: true }).click();
  await expect(page.getByRole('heading', { name: 'Bilan' })).toBeVisible();
  await page.getByRole('button', { name: 'Juste' }).click();
  await page.getByRole('button', { name: 'Enregistrer la séance' }).click();
  await page.waitForURL(/#progres\/seance\//);
  await expect(page.getByText(/^2\sséries$/).first()).toBeVisible();
  // Plus de séance en cours : pas de mini-lecteur.
  await ouvrir(page, '#progres');
  await expect(page.locator('.lecteur')).toHaveCount(0);
});

test('séance libre : ajouter un exercice et valider une tenue chronométrée', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#aujourdhui');
  await page.getByRole('button', { name: /Séance libre/ }).click();
  await page.waitForURL(/#seance/);
  await page.getByRole('button', { name: 'Ajouter un exercice' }).click();
  await page.getByRole('searchbox', { name: 'Rechercher' }).fill('planche');
  await page.getByRole('dialog').getByRole('button').filter({ has: page.locator('.ligne__titre', { hasText: /^Planche sur les avant-bras$/ }) }).click();
  await expect(page.locator('main h2').filter({ hasText: 'Planche sur les avant-bras' }).first()).toBeVisible();
  await page.getByRole('button', { name: /série 1 : valider$/ }).first().click();
  await expect(page.getByRole('button', { name: /série 1 : annuler la validation$/ }).first()).toBeVisible();
});

test('abandon d’une séance : confirmation puis retour à Aujourd’hui', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#aujourdhui');
  await page.getByRole('button', { name: /Échauffement seul/ }).click();
  await page.waitForURL(/#seance/);
  await expect(page.getByText(/Échauffement\s·\s1\ssur/)).toBeVisible();
  await page.getByRole('button', { name: 'Abandonner', exact: true }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Abandonner' }).click();
  await page.waitForURL(/#aujourdhui/);
  await expect(page.locator('.lecteur')).toHaveCount(0);
});

test('santé : un problème déclaré change la fiche et les filtres', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#profil/sante');
  await page.getByRole('checkbox', { name: 'Épaule douloureuse' }).check();
  await ouvrir(page, '#exercices/extension-triceps-nuque-haltere');
  await expect(page.getByText('À éviter').first()).toBeVisible();
  await ouvrir(page, '#exercices');
  // Par défaut, la santé déclarée filtre la bibliothèque (spec 007).
  await page.getByRole('searchbox', { name: 'Rechercher un exercice' }).fill('extension triceps tete');
  await expect(page.locator('main').getByRole('status')).toHaveText(/Aucun exercice ne correspond/);
  await page.getByRole('button', { name: /^Santé\s:\sla mienne$/ }).click();
  await page.getByRole('group', { name: 'Santé' }).getByRole('button', { name: 'Toute' }).click();
  await expect(page.getByRole('button', { name: /^Santé\s:\stoute$/ })).toHaveAttribute('aria-expanded', 'true');
  await expect(page.getByRole('link', { name: /Extension des triceps au-dessus de la tête/ })).toBeVisible();
  await ouvrir(page, '#sante/epaule');
  await expect(page.getByText('Fonte ne remplace pas l’avis d’un professionnel de santé.').first()).toBeVisible();
  await expect(page.getByText('Consultez sans attendre si')).toBeVisible();
});

test('exercices : choisir un matériel absent du profil', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#exercices');
  await page.getByRole('searchbox', { name: 'Rechercher un exercice' }).fill('pushdown');
  await page.getByRole('button', { name: /^Matériel\s:\sle mien$/ }).click();
  await page.getByRole('group', { name: 'Matériel' }).getByRole('button', { name: 'Choisir' }).click();
  await page.getByRole('button', { name: 'Poulie', exact: true }).click();
  await page.getByRole('button', { name: /^Voir (les \d+\sexercices|l’exercice)$/ }).click();
  await expect(page.getByRole('group', { name: 'Matériel' })).toHaveCount(0);
  // La poulie n’est plus qu’une déclinaison : la recherche mène à l’exercice aux haltères (spec 013).
  await expect(page.getByRole('link', { name: /Kickback des triceps à l’haltère/ }).first()).toBeVisible();
  await expect(page.getByRole('button', { name: /^Matériel\s:\s\d+\schoisis?$/ })).toBeVisible();
  await page.getByRole('button', { name: 'Tout effacer' }).click();
  await expect(page.getByRole('button', { name: /^Matériel\s:\sle mien$/ })).toBeVisible();
  // Un choix unique ferme le panneau ; Échap aussi.
  await page.getByRole('button', { name: /^Muscle$/ }).click();
  await page.getByRole('button', { name: 'Triceps', exact: true }).click();
  await expect(page.getByRole('button', { name: /^Muscle\s:\sTriceps$/ })).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('group', { name: 'Muscle' })).toHaveCount(0);
});

test('fiche : les déclinaisons poulie et élastique (spec 013)', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/oiseau-halteres');
  await expect(page.getByRole('heading', { name: 'Variantes', exact: true })).toBeVisible();
  await page.getByText('Face pull à la poulie', { exact: true }).click();
  await expect(page.locator('details.declinaison[open] ol li').first()).toBeVisible();
});

test('exercices : recherche, tier list et note personnelle', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#exercices');
  await page.getByRole('button', { name: /^Matériel\s:\sle mien$/ }).click();
  await page.getByRole('group', { name: 'Matériel' }).getByRole('button', { name: 'Tout' }).click();
  await page.getByRole('searchbox', { name: 'Rechercher un exercice' }).fill('fente bulgare');
  await expect(page.getByRole('link', { name: /Fente bulgare au poids du corps/ })).toBeVisible();
  await page.getByRole('button', { name: 'Tier list' }).click();
  await expect(page.getByLabel('Tier A')).toBeVisible();
  await page.getByRole('link', { name: 'Fente bulgare au poids du corps' }).click();
  await expect(page.locator('main h1')).toHaveText('Fente bulgare au poids du corps');
  await page.getByText('Ma note', { exact: true }).click();
  await page.getByLabel('Ma note sur 10').fill('6');
  await page.getByRole('button', { name: 'Enregistrer' }).click();
  await expect(page.getByText(/votre note \(Fonte\s:\s8,4\)/)).toBeVisible();
});

test('programme personnel : création, ajout d’un exercice, volume', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#programmes');
  await page.getByRole('button', { name: 'Programme vide' }).click();
  await page.waitForURL(/\/modifier$/);
  await page.getByLabel('Nom', { exact: true }).fill('Mon haut du corps');
  await page.getByRole('button', { name: 'Ajouter un exercice' }).first().click();
  await page.getByRole('searchbox', { name: 'Rechercher' }).fill('dips');
  await page.getByLabel('Seulement avec mon matériel').uncheck();
  await page.getByRole('dialog').getByRole('button').filter({ has: page.locator('.ligne__titre', { hasText: /^Dips aux barres parallèles$/ }) }).click();
  await expect(page.getByRole('button', { name: 'Retirer « Dips aux barres parallèles »' })).toBeVisible();
  await ouvrir(page, '#programmes');
  await expect(page.getByRole('heading', { name: 'Mes programmes' })).toBeVisible();
  await expect(page.getByText('Mon haut du corps')).toBeVisible();
});

test('programmes : fréquence par muscle, et avertissement au-delà de deux exercices par muscle (spec 014)', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#programmes/full-body');
  await expect(page.locator('[data-frequence]')).toContainText('Chaque grand muscle : 3 fois par semaine.');
  await expect(page.getByText('Plus de deux exercices pour')).toHaveCount(0);
  await ouvrir(page, '#programmes');
  await page.getByRole('button', { name: 'Programme vide' }).click();
  await page.waitForURL(/\/modifier$/);
  for (const [recherche, nom] of [
    ['dips', 'Dips aux barres parallèles'],
    ['pompe en', 'Pompe en déficit'],
    ['écarté', 'Écarté au sol aux haltères'],
  ] as [string, string][]) {
    await page.getByRole('button', { name: 'Ajouter un exercice' }).first().click();
    await page.getByRole('searchbox', { name: 'Rechercher' }).fill(recherche);
    const seul = page.getByLabel('Seulement avec mon matériel');
    if (await seul.isChecked()) await seul.uncheck();
    await page.getByRole('dialog').getByRole('button').filter({ has: page.locator('.ligne__titre', { hasText: new RegExp(`^${nom}$`) }) }).click();
    await expect(page.getByRole('button', { name: `Retirer « ${nom} »` })).toBeVisible();
  }
  await expect(page.getByText('Plus de deux exercices pour : pectoraux (3).')).toBeVisible();
  expect(await violationsAxe(page)).toEqual([]);
});

test('sauvegarde : un fichier invalide est refusé sans rien changer', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#profil/sauvegarde');
  await page.locator('#fichier-import').setInputFiles({ name: 'faux.json', mimeType: 'application/json', buffer: Buffer.from('{"application":"autre"}') });
  await expect(page.getByRole('alert')).toContainText('Ce fichier ne vient pas de Fonte');
  await ouvrir(page, '#progres');
  await expect(page.getByRole('link', { name: /Half body/ }).first()).toBeVisible();
  // Export JSON.
  await ouvrir(page, '#profil/sauvegarde');
  const telechargement = page.waitForEvent('download');
  await page.getByRole('button', { name: 'Tout sauvegarder (JSON)' }).click();
  const fichier = await telechargement;
  expect(fichier.suggestedFilename()).toMatch(/^fonte-sauvegarde-\d{4}-\d{2}-\d{2}\.json$/);
});

test('tout effacer : retour à l’accueil', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#profil/sauvegarde');
  await page.getByRole('button', { name: 'Tout effacer' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Tout effacer' }).click();
  await page.waitForURL(/#accueil/);
  await ouvrir(page, '#progres');
  await expect(page.getByText('Aucune séance enregistrée pour l’instant.')).toBeVisible();
});

test('fiche exercice : lien pour proposer une correction sur GitHub', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#exercices/squat');
  const lien = page.getByRole('link', { name: 'Proposer une correction sur GitHub' });
  await expect(lien).toHaveAttribute('href', /^https:\/\/github\.com\/gharel\/fonte\/issues\/new\?title=Correction/);
  await expect(lien).toHaveAttribute('href', /squat/);
});

test('fiche : carte du corps, zone approchée nommée et échauffement avec muscles principaux', async ({ page }) => {
  await ouvrir(page, '#exercices/rotation-externe-allonge-haltere');
  await expect(page.getByText(/Zone approchée, le dessin n’ayant pas de zone propre\s:\sCoiffe des rotateurs sur les deltoïdes/)).toBeVisible();
  await ouvrir(page, '#exercices/jumping-jack');
  await expect(page.locator('.corps path.principal').first()).toBeVisible();
  await expect(page.getByText('Aucun en particulier')).toHaveCount(0);
});

test('écran de lancement : icône et nom, puis retiré une fois les données chargées', async ({ page }) => {
  await page.goto('./');
  const lancement = page.locator('#lancement');
  await expect(lancement.getByText('Fonte')).toBeAttached();
  await expect(lancement).toHaveCount(0, { timeout: 10_000 });
  await expect(page.locator('main h1')).toBeVisible();
});

test('séance : faire une variante avec charge et saisir la charge (spec 013)', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#aujourdhui');
  await page.getByRole('button', { name: 'Démarrer' }).click();
  await page.waitForURL(/#seance/);
  await page.getByRole('button', { name: 'Passer l’échauffement' }).click();
  const choix = page.getByLabel('Je fais').first();
  // Half body : la séance commence par la pompe en déficit (développé aux haltères) ou le squat (goblet squat).
  const valeurs = await choix.locator('option').evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value));
  const avecCharge = valeurs.find((v) => v === 'developpe-couche-halteres' || v === 'goblet-squat');
  expect(avecCharge).toBeTruthy();
  await choix.selectOption(avecCharge ?? '');
  const bloc = page.locator('section.carte--exercice').first();
  const kg = bloc.getByRole('textbox', { name: /série 1 : charge en kg/ });
  await kg.fill('16');
  await bloc.getByRole('button', { name: /série 1 : valider$/ }).click();
  await expect(kg).toBeDisabled();
  await expect(kg).toHaveValue('16');
  await expect(choix).toHaveValue(avecCharge ?? '');
  expect(await violationsAxe(page)).toEqual([]);
});

test('bibliothèque : le retour depuis une fiche garde les filtres et la position', async ({ page }) => {
  await chargerDonnees(page);
  await ouvrir(page, '#exercices');
  await page.locator('#pilule-materiel').click();
  await page.locator('#panneau-materiel').getByRole('button', { name: 'Tout' }).click();
  await page.locator('#panneau-materiel .panneau-filtre__pied button').click();
  await page.getByLabel('Rechercher un exercice').fill('e');
  const liens = page.locator('main a[href^="#exercices/"]');
  const n = await liens.count();
  const cible = liens.nth(Math.min(12, n - 1));
  await cible.scrollIntoViewIfNeeded();
  const avant = await page.evaluate(() => scrollY);
  expect(avant).toBeGreaterThan(200);
  await cible.click();
  await page.waitForURL(/#exercices\/.+/);
  await page.getByRole('link', { name: 'Retour' }).click();
  await page.waitForURL(/#exercices$/);
  await expect(page.getByLabel('Rechercher un exercice')).toHaveValue('e');
  await expect(page.locator('#pilule-materiel')).toHaveClass(/pilule-filtre--actif/);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(avant - 40);
});

test('les fiches détail affichent leur numéro d’identification', async ({ page }) => {
  for (const [route, texte] of [
    ['#exercices/squat', 'Exercice n° 7 · squat'],
    ['#programmes/full-body', 'Programme n° 2 · full-body'],
    ['#sante/lombalgie', 'Fiche santé n° 1 · lombalgie'],
  ] as [string, string][]) {
    await ouvrir(page, route);
    await expect(page.getByTestId('identifiant')).toHaveText(texte);
  }
});
