// Dessin d’un mannequin de pose (spec 012), au même rendu que outils/photos/mannequin.py : ce que l’on voit dans la
// fiche est la référence donnée à l’IA locale pour la photo.
import type { JSX } from 'preact';
import { cadre, cap, HAUTEUR, LARGEUR, nez, pt, SOL, type Accessoire, type Calque, type Mannequin, type Pt } from '../domaine/mannequin';

const rgb = (c: number[]) => `rgb(${c.join(' ')})`;
const PEAU = rgb([198, 150, 120]);
const PEAU_L = rgb([178, 132, 104]);
const TSHIRT = rgb([76, 78, 82]);
const SHORT = rgb([30, 30, 32]);
const BASKET = rgb([160, 161, 166]);
const CHEVEUX = rgb([36, 30, 26]);
const MUR = rgb([233, 233, 230]);
const SOLC = rgb([216, 216, 212]);
const NOIR = rgb([24, 24, 26]);
const BOIS = rgb([120, 78, 44]);
const BLEU = rgb([120, 180, 210]);
const ACIER = rgb([150, 152, 158]);
const GRIS = rgb([110, 112, 118]);
const HORIZON = 600;

const membre = (a: Pt, b: Pt, larg: number, coul: string) => <line x1={a[0]} y1={a[1]} x2={b[0]} y2={b[1]} stroke={coul} stroke-width={larg} stroke-linecap="round" />;
const entre = (a: Pt, b: Pt, f: number): Pt => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];

function jambe(j: Record<string, Pt>, c: 'p' | 'l', peau: string) {
  const h = j[`hanche_${c}`] ?? pt(j, 'hanche');
  const g = pt(j, `genou_${c}`);
  const ch = pt(j, `cheville_${c}`);
  const mi = entre(h, g, 0.55);
  return <g>{membre(mi, g, 40, peau)}{membre(g, ch, 34, peau)}{membre(h, mi, 50, SHORT)}{membre(ch, pt(j, `pied_${c}`), 26, BASKET)}</g>;
}

function bras(j: Record<string, Pt>, c: 'p' | 'l', peau: string) {
  const e = j[`epaule_${c}`] ?? pt(j, 'epaule');
  const co = pt(j, `coude_${c}`);
  const po = pt(j, `poignet_${c}`);
  const mi = entre(e, co, 0.35);
  const m = j[`main_${c}`];
  return <g>{membre(mi, co, 30, peau)}{membre(co, po, 26, peau)}{membre(e, mi, 36, TSHIRT)}{m && membre(po, m, 22, peau)}</g>;
}

/** Tronc de profil : les bouts arrondis rentrés vers l’intérieur, pour ne dépasser ni au-dessus des épaules ni sous le bassin. */
function troncProfil(cou: Pt, hanche: Pt, larg: number) {
  const l = Math.hypot(hanche[0] - cou[0], hanche[1] - cou[1]) || 1;
  const r = Math.min((larg / 2) * 0.75, l * 0.3) / l;
  return membre(entre(cou, hanche, r), entre(hanche, cou, r), larg, TSHIRT);
}

function buste(m: Mannequin) {
  const j = m.articulations;
  const [x, y] = pt(j, 'tete');
  const n = nez(m);
  const ep = j.epaule_p;
  const el = j.epaule_l;
  let tronc: JSX.Element;
  if (ep && el) {
    const hp = j.hanche_p ?? pt(j, 'hanche');
    const hl = j.hanche_l ?? pt(j, 'hanche');
    tronc = (
      <g>
        <polygon points={`${ep[0] - 14},${ep[1] - 8} ${el[0] + 14},${el[1] - 8} ${hl[0] + 18},${hl[1]} ${hp[0] - 18},${hp[1]}`} fill={TSHIRT} />
        <polygon points={`${hp[0] - 22},${hp[1] - 30} ${hl[0] + 22},${hl[1] - 30} ${hl[0] + 26},${hl[1] + 40} ${hp[0] - 26},${hp[1] + 40}`} fill={SHORT} />
      </g>
    );
  } else tronc = troncProfil(pt(j, 'cou'), pt(j, 'hanche'), m.largeur ?? 84);
  return (
    <g>
      {tronc}
      {membre(pt(j, 'cou'), pt(j, 'tete'), 26, PEAU)}
      {n && <path d={`M${x + (n[0] - x) * 0.5 - (n[1] - y) * 0.22} ${y + (n[1] - y) * 0.5 + (n[0] - x) * 0.22}L${n[0]} ${n[1]}L${x + (n[0] - x) * 0.5 + (n[1] - y) * 0.22} ${y + (n[1] - y) * 0.5 - (n[0] - x) * 0.22}Z`} fill={PEAU} stroke={PEAU} stroke-width="8" stroke-linejoin="round" />}
      <ellipse cx={x} cy={y} rx="34" ry="40" fill={PEAU} />
      {/* Cheveux sur le crâne, dans l’axe du cou vers la tête : couché sur le dos, le visage regarde le plafond. */}
      <path d={`M${x - 36} ${y - 7}A36 37 0 0 1 ${x + 36} ${y - 7}Z`} fill={CHEVEUX} transform={`rotate(${r1(cap(pt(j, 'cou'), pt(j, 'tete')) + 90)} ${x} ${y})`} />
    </g>
  );
}

const r1 = (v: number) => Math.round(v * 10) / 10;
const n = (v: unknown) => (typeof v === 'number' ? v : 0);

export function accessoire(o: Accessoire): JSX.Element {
  const [t, ...v] = o;
  const [a = 0, b = 0, c = 0] = v.map(n);
  switch (t) {
    case 'barre': return <line x1={b} y1={a} x2={c} y2={a} stroke={NOIR} stroke-width="14" />;
    case 'poignees': return <line x1={a} y1={b - 60} x2={a} y2={b} stroke={NOIR} stroke-width="12" />;
    case 'barre-bout': return <g><line x1={a + 14} y1={b - 160} x2={a + 14} y2={SOL} stroke={GRIS} stroke-width="18" /><circle cx={a} cy={b} r="12" fill={NOIR} /></g>;
    case 'tapis': return <polygon points={`${a + 30},${c - 22} ${b + 30},${c - 22} ${b},${c + 8} ${a},${c + 8}`} fill="rgb(40 40 42)" />;
    case 'banc': return <g fill={NOIR}><rect x={a} y={c} width={b - a} height="22" />{[a + 20, b - 32].map((x) => <rect key={x} x={x} y={c + 22} width="12" height={SOL - c - 22} />)}</g>;
    case 'marche': return <rect x={a} y={c} width={b - a} height={SOL - c} fill={NOIR} />;
    case 'anneaux': {
      const haut = v[3] === undefined ? a : n(v[3]);
      return <g><line x1={haut} y1="0" x2={a} y2={b - c} stroke={NOIR} stroke-width="8" /><circle cx={a} cy={b} r={c - 4.5} fill="none" stroke="rgb(196 160 112)" stroke-width="9" /></g>;
    }
    case 'barres-dips': return <g stroke={NOIR}><line x1={a} y1={c} x2={b} y2={c} stroke-width="14" />{[a, b].map((x) => <line key={x} x1={x} y1={c} x2={x} y2={SOL} stroke-width="12" />)}</g>;
    case 'haltere': {
      const ux = Math.cos((c * Math.PI) / 180);
      const uy = -Math.sin((c * Math.PI) / 180);
      return (
        <g>
          <line x1={a - 24 * ux} y1={b - 24 * uy} x2={a + 24 * ux} y2={b + 24 * uy} stroke={ACIER} stroke-width="10" />
          {[-1, 1].map((s) => <line key={s} x1={a + s * 36 * ux - 10 * ux} y1={b + s * 36 * uy - 10 * uy} x2={a + s * 36 * ux + 10 * ux} y2={b + s * 36 * uy + 10 * uy} stroke={NOIR} stroke-width="34" />)}
        </g>
      );
    }
    case 'haltere-bout': return <polygon points={[0, 1, 2, 3, 4, 5].map((k) => `${a + 24 * Math.cos((k * Math.PI) / 3 - Math.PI / 2)},${b + 24 * Math.sin((k * Math.PI) / 3 - Math.PI / 2)}`).join(' ')} fill={NOIR} />;
    case 'disque': return <g><circle cx={a} cy={b} r="64" fill={NOIR} /><circle cx={a} cy={b} r="9" fill={ACIER} /></g>;
    case 'barre-face': return <g><line x1={b - 40} y1={a} x2={c + 40} y2={a} stroke={ACIER} stroke-width="10" />{[b, c].map((x) => <rect key={x} x={x - 14} y={a - 64} width="28" height="128" fill={NOIR} />)}</g>;
    case 'ballon': return <circle cx={a} cy={b} r={c} fill="rgb(150 152 156)" />;
    case 'chaise': {
      const xd = v[3] === 'g' ? a + 4 : b - 14;
      return <g fill={BOIS}><rect x={a} y={c} width={b - a} height="14" />{[a + 4, b - 14].map((x) => <rect key={x} x={x} y={c + 14} width="10" height={SOL - c - 14} />)}<rect x={xd} y={c - 170} width="10" height="170" /></g>;
    }
    case 'mur': {
      const d = v[1] === 'd';
      return <g><rect x={d ? a : 0} y="0" width={d ? LARGEUR - a : a} height={SOL} fill="rgb(244 244 242)" /><line x1={a} y1="0" x2={a} y2={SOL} stroke="rgb(200 200 196)" stroke-width="3" /></g>;
    }
    case 'porte': return <rect x={a} y="140" width={b - a} height={HORIZON - 140} fill="rgb(246 246 244)" stroke="rgb(205 205 200)" stroke-width="4" />;
    case 'elastique':
    case 'cable': {
      const pts = (v[0] as Pt[]).map((p) => p.join(',')).join(' ');
      return <polyline points={pts} fill="none" stroke={t === 'elastique' ? BLEU : 'rgb(60 60 62)'} stroke-width={t === 'elastique' ? 12 : 4} stroke-linejoin="round" stroke-linecap="round" />;
    }
    case 'poulie': return <g><rect x={a} y="110" width={b - a} height={SOL - 110} fill={ACIER} /><rect x={a + 14} y="380" width={b - a - 28} height="260" fill={NOIR} />{[130, 690].map((y) => <ellipse key={y} cx={a + 24} cy={y} rx="14" ry="14" fill={NOIR} />)}</g>;
    case 'plan-incline': {
      const l = n(v[4]) / 2 + 7;
      return <polygon points={`${a - l},${b - 7} ${a + l},${b - 7} ${c + l},${n(v[3]) + 7} ${c - l},${n(v[3]) + 7}`} fill={NOIR} />;
    }
    case 'canape': return <g><rect x={a} y="520" width={b - a} height={SOL - 520} fill="rgb(128 128 132)" /><rect x={a} y="420" width="60" height={SOL - 420} fill="rgb(118 118 122)" /></g>;
  }
}

export function calque(m: Mannequin, c: Calque): JSX.Element | null {
  const j = m.articulations;
  switch (c) {
    case 'bras_l': return bras(j, 'l', PEAU_L);
    case 'jambe_l': return jambe(j, 'l', PEAU_L);
    case 'buste': return buste(m);
    case 'jambe_p': return jambe(j, 'p', PEAU);
    case 'bras_p': return bras(j, 'p', PEAU);
    default: {
      const o = m.objets[Number(c.slice(2))];
      return o ? accessoire(o) : null;
    }
  }
}

/** Fond (mur, sol, ombre) puis les calques dans l’ordre. */
export function Scene({ m, vb = [0, 0, LARGEUR, HAUTEUR] }: { m: Mannequin; vb?: [number, number, number, number] }) {
  const xs = Object.values(m.articulations).map((p) => p[0]);
  return (
    <>
      {/* Mur et sol limités au cadre affiché. */}
      <rect x={vb[0]} y={vb[1]} width={vb[2]} height={vb[3]} fill={m.sol ? SOLC : MUR} />
      {!m.sol && <rect x={vb[0]} y={HORIZON} width={vb[2]} height={Math.max(vb[1] + vb[3] - HORIZON, 0)} fill={SOLC} />}
      {!m.sol && <ellipse cx={(Math.min(...xs) + Math.max(...xs)) / 2} cy="718" rx={(Math.max(...xs) - Math.min(...xs)) / 2 + 20} ry="12" fill="rgb(150 150 146)" opacity=".35" />}
      {m.ordre.map((c) => <g key={c}>{calque(m, c)}</g>)}
    </>
  );
}

export function DessinMannequin({ m, titre }: { m: Mannequin; titre: string }) {
  return (
    <svg class="mannequin" viewBox={cadre(m).join(' ')} role="img" aria-label={titre}>
      <Scene m={m} vb={cadre(m)} />
    </svg>
  );
}
