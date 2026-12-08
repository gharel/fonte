// Convertit les silhouettes de react-native-body-highlighter (MIT, © 2022 ELABBASSI Hicham)
// en un fichier JSON de chemins SVG bruts : src/donnees/carte-musculaire.json.
// Usage : node outils/carte-musculaire/convertir.mjs <dossier contenant bodyFront.ts, bodyBack.ts…>
// Les cadres (viewBox) sont mesurés dans Chromium (getBBox), d'où Playwright.
import { readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const dossier = resolve(process.argv[2] ?? '.');
const fichiers = {
  face: 'bodyFront.ts',
  dos: 'bodyBack.ts',
  faceF: 'bodyFemaleFront.ts',
  dosF: 'bodyFemaleBack.ts',
};

/** Lit un fichier TypeScript de données sans l'exécuter : on extrait chaque objet { slug, path }. */
function lire(nom) {
  const texte = readFileSync(join(dossier, nom), 'utf8');
  const parties = [];
  const reSlug = /slug:\s*"([a-z-]+)"/g;
  let m;
  const positions = [];
  while ((m = reSlug.exec(texte))) positions.push({ slug: m[1], debut: m.index });
  positions.forEach((p, i) => {
    const fin = i + 1 < positions.length ? positions[i + 1].debut : texte.length;
    const bloc = texte.slice(p.debut, fin);
    const chemins = [...bloc.matchAll(/"([Mm][^"]+)"/g)].map((x) => x[1]);
    parties.push({ slug: p.slug, d: chemins });
  });
  return parties;
}

const vues = {};
for (const [cle, nom] of Object.entries(fichiers)) vues[cle] = { parties: lire(nom) };

// Mesure des cadres dans Chromium
// Playwright du projet (devDependencies), navigateur sans son.
const { chromium } = await import('@playwright/test');
const navigateur = await chromium.launch({ args: ['--mute-audio'] });
const page = await navigateur.newPage();
for (const vue of Object.values(vues)) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" id="s"><g id="g">${vue.parties
    .flatMap((p) => p.d.map((d) => `<path d="${d}"/>`))
    .join('')}</g></svg>`;
  await page.setContent(svg);
  const b = await page.evaluate(() => {
    const r = document.getElementById('g').getBBox();
    return { x: r.x, y: r.y, w: r.width, h: r.height };
  });
  const marge = 6;
  vue.viewBox = [b.x - marge, b.y - marge, b.w + 2 * marge, b.h + 2 * marge].map((n) => Math.round(n)).join(' ');
}
await navigateur.close();

const sortie = resolve('src/donnees/carte-musculaire.json');
writeFileSync(
  sortie,
  JSON.stringify(
    {
      source: 'react-native-body-highlighter, licence MIT, © 2022 ELABBASSI Hicham',
      vues,
    },
    null,
    0,
  ),
);
for (const [cle, v] of Object.entries(vues)) console.log(cle, v.viewBox, v.parties.map((p) => p.slug).join(','));
