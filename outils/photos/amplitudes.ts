// Contrôle des amplitudes des poses de poses.py (et lots), comme l'appli, sans écrire mannequins.json.
// npx vite-node outils/photos/amplitudes.ts -- id [id ...]   (sans id : tous ; à lancer depuis la racine du dépôt)
import { execFileSync } from 'node:child_process';
import { horsLimites, type Mannequin } from '../../src/domaine/mannequin';
const ids = process.argv.slice(2).filter((a) => a !== '--');
const py = `import sys,json;sys.path.insert(0,'outils/photos');from exporter_mannequins import exporter;d=exporter();ids=${JSON.stringify(ids)};print(json.dumps({k:v for k,v in d.items() if not ids or k in ids}))`;
const out = execFileSync('python', ['-c', py], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
const d = JSON.parse(out.trim().split('\n').pop()!) as Record<string, Mannequin>;
let n = 0;
for (const [id, m] of Object.entries(d)) {
  const h = horsLimites(m);
  if (h.length) { n++; console.log(`${id} : ${h.map((x) => `${x.j} ${x.angle}°`).join(', ')}`); }
  else if (ids.length) console.log(`${id} : ok`);
}
console.log(`${n} hors amplitude sur ${Object.keys(d).length}`);
