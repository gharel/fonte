// Captures PNG de la maquette (clair et sombre), pour la relire et l’envoyer.
// Usage : node outils/capturer-maquette.mjs <dossier de sortie>
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

// Playwright du projet (devDependencies), navigateur sans son.
const { chromium } = await import('@playwright/test');
const sortie = resolve(process.argv[2] ?? '.');
const adresse = pathToFileURL(resolve('maquette/index.html')).href;
const navigateur = await chromium.launch({ args: ['--mute-audio'] });
for (const theme of ['light', 'dark']) {
  const page = await navigateur.newPage({ viewport: { width: 2200, height: 2100 }, deviceScaleFactor: 1 });
  const erreurs = [];
  page.on('pageerror', (e) => erreurs.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erreurs.push(m.text()));
  await page.goto(adresse);
  await page.evaluate((t) => (document.documentElement.dataset.theme = t), theme);
  await page.waitForTimeout(300);
  const cadres = await page.$$('.cadre');
  // Deux planches de cinq téléphones, plus lisibles sur un téléphone
  for (const [i, groupe] of [cadres.slice(0, 5), cadres.slice(5)].entries()) {
    const boites = await Promise.all(groupe.map((c) => c.boundingBox()));
    const x = Math.min(...boites.map((b) => b.x)) - 16;
    const y = Math.min(...boites.map((b) => b.y)) - 16;
    const x2 = Math.max(...boites.map((b) => b.x + b.width)) + 16;
    const y2 = Math.max(...boites.map((b) => b.y + b.height)) + 16;
    await page.screenshot({ path: `${sortie}/maquette-${theme === 'light' ? 'clair' : 'sombre'}-${i + 1}.png`, clip: { x, y, width: x2 - x, height: y2 - y } });
  }
  if (erreurs.length) console.log(theme, erreurs);
  await page.close();
}
await navigateur.close();
console.log('ok');
