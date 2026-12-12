import AxeBuilder from '@axe-core/playwright';
import { test as base, expect, type Page } from '@playwright/test';
import { sauvegardeDeTest } from './donnees';

/** Échoue sur toute erreur JavaScript ou console pendant le test. */
export const test = base.extend<{ erreurs: string[] }>({
  erreurs: [
    async ({ page }, use) => {
      const erreurs: string[] = [];
      page.on('pageerror', (e) => erreurs.push(e.message));
      page.on('console', (m) => {
        if (m.type() === 'error') erreurs.push(m.text());
      });
      await use(erreurs);
      expect(erreurs, 'erreurs dans la console').toEqual([]);
    },
    { auto: true },
  ],
});
export { expect };

export const ECRANS = [
  { ancre: '#aujourdhui', titre: 'Aujourd’hui' },
  { ancre: '#exercices', titre: 'Exercices' },
  { ancre: '#exercices/oiseau-halteres', titre: 'Oiseau aux haltères buste penché' },
  { ancre: '#programmes', titre: 'Programmes' },
  { ancre: '#programmes/half-body', titre: /Half body/ },
  { ancre: '#programmes/half-body/modifier', titre: /Modifier|Half body/ },
  { ancre: '#progres', titre: 'Progrès' },
  { ancre: '#progres/statistiques', titre: 'Progrès' },
  { ancre: '#programmes/sur-mesure', titre: 'Programme sur mesure' },
  { ancre: '#progres/exercice/pompe-deficit', titre: /Pompe/ },
  { ancre: '#progres/seance/seance-4', titre: /.+/ },
  { ancre: '#profil', titre: 'Profil' },
  { ancre: '#profil/sante', titre: 'Santé' },
  { ancre: '#profil/reglages', titre: 'Réglages' },
  { ancre: '#profil/methode', titre: 'Méthode de notation' },
  { ancre: '#sante/lombalgie', titre: /Mal de dos/ },
] as const;

export const TAILLES = [
  { width: 320, height: 640 },
  { width: 390, height: 844 },
  { width: 820, height: 1180 },
  { width: 1440, height: 900 },
] as const;

/** Ouvre l’application sur une ancre et attend l’écran. */
export async function ouvrir(page: Page, ancre = ''): Promise<void> {
  await page.goto(`./${ancre}`);
  await expect(page.locator('main h1')).toHaveCount(1);
  // L’écran de lancement disparaît en fondu (300 ms) : axe le lirait à demi transparent.
  await expect(page.locator('#lancement')).toHaveCount(0);
}

/** Charge six semaines de données par l’import de sauvegarde (le chemin de l’utilisateur). */
export async function chargerDonnees(page: Page): Promise<void> {
  await ouvrir(page, '#profil/sauvegarde');
  await page.locator('#fichier-import').setInputFiles({
    name: 'fonte-sauvegarde.json',
    mimeType: 'application/json',
    buffer: Buffer.from(JSON.stringify(sauvegardeDeTest())),
  });
  await page.getByRole('button', { name: 'Remplacer', exact: true }).click();
  await expect(page.locator('main h1')).not.toHaveText('Sauvegarde', { timeout: 15_000 });
}

export async function theme(page: Page, t: 'light' | 'dark'): Promise<void> {
  await page.evaluate((v) => {
    localStorage.setItem('skazy-outils:theme', v);
    document.documentElement.dataset.theme = v;
  }, t);
}

export async function violationsAxe(page: Page): Promise<string[]> {
  const resultat = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa']).analyze();
  return resultat.violations.map((v) => `${v.id} : ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

export function debordement(page: Page): Promise<number> {
  return page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
}

/** Éléments visibles qui dépassent à droite de la fenêtre (texte trop long, grille trop large). */
export function elementsQuiDepassent(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const largeur = document.documentElement.clientWidth;
    const trouves: string[] = [];
    for (const el of document.querySelectorAll<HTMLElement>('main *')) {
      const r = el.getBoundingClientRect();
      if (r.width === 0 || r.right <= largeur + 1) continue;
      // Rangée qui défile volontairement (filtres sur téléphone) : rien ne déborde de la page.
      if (el.closest('.visuellement-cache, dialog:not([open]), .defile-x')) continue;
      const nom = typeof el.className === 'string' && el.className ? `.${el.className.split(' ')[0]}` : '';
      trouves.push(`${el.tagName.toLowerCase()}${nom} (${Math.round(r.right - largeur)} px)`);
    }
    return trouves.slice(0, 8);
  });
}
