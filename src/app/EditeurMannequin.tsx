// Éditeur d’un mannequin de pose (spec 012) : pivoter chaque articulation autour de celle du dessus, déplacer et tourner
// la personne, tourner la tête, ordre des calques, vue, accessoires (ajouter, déplacer, taille, retirer).
import { useMemo, useRef, useState } from 'preact/hooks';
import {
  ajouterAccessoire,
  boite,
  cadre,
  deboutDepuis,
  borner,
  changerVue,
  contient,
  deplacerAccessoire,
  deplacerCalque,
  horsLimites,
  inverserAvant,
  NOMS_ACCESSOIRE,
  nouvelAccessoire,
  peutRetourner,
  peutTourner,
  pivoter,
  poignees,
  pt,
  remplacerAccessoire,
  retirerAccessoire,
  retournerAccessoire,
  retournerTete,
  tirerPoignee,
  tournerAccessoire,
  tournerPersonne,
  TYPES_ACCESSOIRE,
  VUES_EDITABLES,
  type Calque,
  type Jointure,
  type Mannequin,
  type Partie,
  type Pt,
  type TypeAccessoire,
  type Vue,
} from '../domaine/mannequin';
import { Icone } from './icones';
import { Scene } from './Mannequin';

const NOM_VUE: Record<Vue, string> = { profil: 'Profil', face: 'Face', 'trois-quarts': 'Trois-quarts', dessus: 'Dessus' };
const NOM_PARTIE: Record<Partie, string> = { bras_l: 'Bras éloigné', jambe_l: 'Jambe éloignée', buste: 'Buste et tête', jambe_p: 'Jambe proche', bras_p: 'Bras proche' };
const NOM_JOINTURE: Record<string, string> = { hanche: 'hanche', genou: 'genou', cheville: 'cheville', epaule: 'épaule', coude: 'coude', poignet: 'poignet' };

function nomArticulation(a: string, vue: Vue): string {
  const base: Record<string, string> = {
    hanche: 'bassin (déplace la personne)', epaule: 'épaules', cou: 'cou', tete: 'tête', coude: 'coude', poignet: 'poignet', main: 'main',
    genou: 'genou', cheville: 'cheville', pied: 'pointe du pied',
  };
  const m = /^(.*)_([pl])$/.exec(a);
  if (!m) return base[a] ?? a;
  const deFace = vue === 'face' || vue === 'dessus';
  const cote = deFace ? (m[2] === 'p' ? 'à gauche' : 'à droite') : m[2] === 'p' ? 'proche' : 'éloigné';
  const nom = m[1] === 'epaule' ? 'épaule' : m[1] === 'hanche' ? 'hanche' : base[m[1] ?? ''] ?? m[1] ?? '';
  const feminin = ['main', 'cheville', 'épaule', 'hanche', 'pointe du pied'].includes(nom);
  return `${nom} ${cote === 'éloigné' && feminin ? 'éloignée' : cote}`;
}
const nomJointure = (j: Jointure) => (j === 'cou' ? 'cou' : `${NOM_JOINTURE[j.slice(0, -2)]} ${j.endsWith('_p') ? 'proche' : 'éloigné'}`);

interface Historique {
  passe: Mannequin[];
  present: Mannequin;
  futur: Mannequin[];
}

export default function EditeurMannequin({ depart, nom, retouche, onEnregistrer, onAnnuler, onOrigine }: {
  depart: Mannequin;
  nom: string;
  retouche: boolean;
  onEnregistrer: (m: Mannequin) => void;
  onAnnuler: () => void;
  onOrigine: (() => void) | null;
}) {
  const [h, setH] = useState<Historique>({ passe: [], present: depart, futur: [] });
  const [art, setArt] = useState('genou_p');
  const [objet, setObjet] = useState<number | null>(null);
  const [ajout, setAjout] = useState<TypeAccessoire>('tapis');
  const [annonce, setAnnonce] = useState('');
  // Cadre du dessin, fixé à l’ouverture pour que rien ne bouge pendant un geste ; « Recadrer » le recalcule.
  const [vb, setVb] = useState(() => cadre(depart));
  const svg = useRef<SVGSVGElement>(null);
  const glisse = useRef<{ avant: Mannequin; objet?: { i: number; depart: Pt; poignee: number | null } } | null>(null);
  const m = h.present;
  const articulations = useMemo(() => Object.keys(m.articulations), [m.articulations]);

  const valider = (avant: Mannequin, apres: Mannequin) => setH((x) => ({ passe: [...x.passe.slice(-49), avant], present: apres, futur: [] }));
  const changer = (f: (x: Mannequin) => Mannequin) => valider(m, f(m));
  const annuler = () => setH((x) => (x.passe.length ? { passe: x.passe.slice(0, -1), present: x.passe[x.passe.length - 1] ?? x.present, futur: [x.present, ...x.futur] } : x));
  const retablir = () => setH((x) => (x.futur.length ? { passe: [...x.passe, x.present], present: x.futur[0] ?? x.present, futur: x.futur.slice(1) } : x));
  /** Un geste sur une articulation : les jointures qu’il change restent dans leurs bornes. */
  const bouger = (x: Mannequin, a: string, vers: Pt) => borner(x, pivoter(x, a, vers));
  const tourner = (d: number) => changer((x) => tournerPersonne(x, d));

  const versPoint = (ev: PointerEvent): Pt | null => {
    const c = svg.current?.getScreenCTM();
    if (!c) return null;
    const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(c.inverse());
    return [q.x, q.y];
  };

  const surAppui = (ev: PointerEvent) => {
    const ici = versPoint(ev);
    if (!ici) return;
    svg.current?.focus();
    // Une poignée de l’accessoire choisi d’abord.
    const sel = objet !== null ? m.objets[objet] : undefined;
    if (sel && objet !== null) {
      const n = poignees(sel).findIndex((p) => Math.hypot(p[0] - ici[0], p[1] - ici[1]) <= 28);
      if (n >= 0) {
        if (objet !== null) glisse.current = { avant: m, objet: { i: objet, depart: ici, poignee: n } };
        svg.current?.setPointerCapture(ev.pointerId);
        return;
      }
    }
    // L’articulation la plus proche.
    let mieux: string | null = null;
    let d = 36;
    for (const a of articulations) {
      const p = pt(m.articulations, a);
      const e = Math.hypot(p[0] - ici[0], p[1] - ici[1]);
      if (e <= d) {
        d = e;
        mieux = a;
      }
    }
    if (mieux) {
      setArt(mieux);
      setObjet(null);
      glisse.current = { avant: m };
      svg.current?.setPointerCapture(ev.pointerId);
      ev.preventDefault();
      return;
    }
    // Sinon l’accessoire du dessus sous le doigt.
    let i = -1;
    for (const c of m.ordre) if (c.startsWith('o:') && contient(m.objets[Number(c.slice(2))] ?? ['tapis', 0, 0, 0], ici)) i = Number(c.slice(2));
    setObjet(i >= 0 ? i : null);
    if (i >= 0) {
      glisse.current = { avant: m, objet: { i, depart: ici, poignee: null } };
      svg.current?.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    }
  };
  const surGlisse = (ev: PointerEvent) => {
    const g = glisse.current;
    if (!g) return;
    const ici = versPoint(ev);
    if (!ici) return;
    if (g.objet) {
      const { i, depart: d0, poignee } = g.objet;
      const o0 = g.avant.objets[i];
      if (!o0) return;
      const o = poignee !== null ? tirerPoignee(o0, poignee, ici) : deplacerAccessoire(o0, ici[0] - d0[0], ici[1] - d0[1]);
      setH((x) => ({ ...x, present: remplacerAccessoire(x.present, i, o) }));
      return;
    }
    setH((x) => ({ ...x, present: bouger(x.present, art, ici) }));
  };
  const surLache = () => {
    const g = glisse.current;
    glisse.current = null;
    if (g && g.avant !== m) valider(g.avant, m);
  };

  const retirer = (i: number) => {
    changer((x) => retirerAccessoire(x, i));
    setObjet(null);
  };
  const surTouche = (ev: KeyboardEvent) => {
    const k = ev.key.toLowerCase();
    if ((ev.ctrlKey || ev.metaKey) && k === 'z') {
      ev.preventDefault();
      if (ev.shiftKey) retablir();
      else annuler();
      return;
    }
    if ((ev.ctrlKey || ev.metaKey) && k === 'y') {
      ev.preventDefault();
      retablir();
      return;
    }
    if (k === 'r' && !ev.ctrlKey && !ev.metaKey && !ev.altKey) {
      ev.preventDefault();
      tourner(ev.shiftKey ? -15 : 15);
      return;
    }
    if (objet !== null && (ev.key === 'Delete' || ev.key === 'Backspace')) {
      ev.preventDefault();
      retirer(objet);
      return;
    }
    if (ev.key === 'Escape') {
      setObjet(null);
      return;
    }
    const n = ev.shiftKey ? 20 : 4;
    const d: Record<string, Pt> = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
    const v = d[ev.key];
    if (!v) return;
    ev.preventDefault();
    const sel0 = objet !== null ? m.objets[objet] : undefined;
    if (objet !== null && sel0) {
      changer((x) => remplacerAccessoire(x, objet, deplacerAccessoire(x.objets[objet] ?? sel0, v[0], v[1])));
      return;
    }
    const p = pt(m.articulations, art);
    const apres = bouger(m, art, [p[0] + v[0], p[1] + v[1]]);
    valider(m, apres);
    const q = pt(apres.articulations, art);
    setAnnonce(`${nomArticulation(art, m.vue)} : ${Math.round(q[0])}, ${Math.round(q[1])}`);
  };

  const ajouter = () => {
    const apres = ajouterAccessoire(m, nouvelAccessoire(ajout));
    valider(m, apres);
    setObjet(apres.objets.length - 1);
  };

  const nomCalque = (c: Calque) => (c.startsWith('o:') ? NOMS_ACCESSOIRE[m.objets[Number(c.slice(2))]?.[0] ?? 'tapis'] : NOM_PARTIE[c as Partie]);
  const hors = horsLimites(m);
  const sel = objet !== null ? m.objets[objet] : undefined;
  const choisi = m.articulations[art];
  const vues = m.vue === 'trois-quarts' ? [...VUES_EDITABLES, 'trois-quarts' as const] : VUES_EDITABLES;
  const partieDe = (a: string): Partie => (/^(coude|poignet|main|epaule)_/.test(a) ? `bras_${a.slice(-1)}` : /^(genou|cheville|pied|hanche)_/.test(a) ? `jambe_${a.slice(-1)}` : 'buste') as Partie;

  return (
    <div class="editeur-mannequin">
      <div class="editeur-mannequin__barre">
        <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" disabled={!h.passe.length} onClick={annuler}>Annuler le geste</button>
        <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" disabled={!h.futur.length} onClick={retablir}>Rétablir</button>
        <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => { const d = deboutDepuis(m); valider(m, d); setObjet(null); setVb(cadre(d)); }}><Icone nom="personne" />Défaut</button>
        <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setVb(cadre(m))}>Recadrer</button>
      </div>
      <fieldset class="champ-groupe">
        <legend class="ui-label">Vue</legend>
        <div class="ui-tabs ui-tabs--block ui-tabs--serre">
          {vues.map((v) => (
            <button key={v} type="button" class="ui-tabs__trigger" aria-pressed={m.vue === v} onClick={() => { const d = changerVue(m, v); valider(m, d); setObjet(null); setVb(cadre(d)); }}>{NOM_VUE[v]}</button>
          ))}
        </div>
      </fieldset>

      {/* Ordinateur : le dessin à gauche, toujours visible ; les réglages à droite. */}
      <div class="editeur-mannequin__gauche">
      <div class="editeur-mannequin__dessin">
        <svg ref={svg} viewBox={vb.join(' ')} tabindex={0} role="application" aria-roledescription="éditeur de mannequin" aria-describedby="aide-mannequin"
          aria-label={`Mannequin de ${nom}, ${sel ? NOMS_ACCESSOIRE[sel[0]] : nomArticulation(art, m.vue)} choisi`}
          onPointerDown={surAppui} onPointerMove={surGlisse} onPointerUp={surLache} onPointerCancel={surLache} onKeyDown={surTouche}>
          <Scene m={m} vb={vb} />
          {articulations.map((a) => {
            const p = pt(m.articulations, a);
            return <circle key={a} cx={p[0]} cy={p[1]} r={a === 'hanche' ? 11 : 8} class="editeur-mannequin__point" />;
          })}
          {hors.map(({ j, bout }) => {
            const p = pt(m.articulations, bout);
            return <circle key={j} cx={p[0]} cy={p[1]} r="22" class="editeur-mannequin__hors" />;
          })}
          {!sel && choisi && <circle cx={choisi[0]} cy={choisi[1]} r="17" class="editeur-mannequin__choix" />}
          {sel && (() => {
            const [x0, y0, x1, y1] = boite(sel);
            return (
              <g class="editeur-mannequin__objet">
                <rect x={x0 - 6} y={y0 - 6} width={x1 - x0 + 12} height={y1 - y0 + 12} rx="8" />
                {poignees(sel).map((p, n) => <rect key={n} x={p[0] - 12} y={p[1] - 12} width="24" height="24" rx="4" class="editeur-mannequin__poignee" />)}
              </g>
            );
          })()}
        </svg>
      </div>
      <p id="aide-mannequin" class="ui-note">Faites glisser une articulation : le segment tourne autour de l’articulation du dessus, qui reste fixe. Le bassin déplace la personne. Au clavier : flèches (Maj : plus loin), R et Maj+R pour tourner, Suppr pour retirer un accessoire.</p>
      <p class="visuellement-cache" role="status">{annonce}</p>
      {hors.length > 0 && <p class="encart encart--eviter"><Icone nom="alerte" /><span>Au-delà de l’amplitude : {hors.map((x) => `${nomJointure(x.j)} (${x.angle}°)`).join(', ')}.</span></p>}
      </div>

      <div class="editeur-mannequin__droite">
      <section class="editeur-mannequin__bloc" aria-labelledby="titre-mq-personne">
        <h3 id="titre-mq-personne">Personne</h3>
        <label class="ui-label" for="mq-articulation">Articulation</label>
        <select id="mq-articulation" class="ui-select" value={art} onChange={(e) => { setArt(e.currentTarget.value); setObjet(null); }}>
          {articulations.map((a) => <option key={a} value={a}>{nomArticulation(a, m.vue)}</option>)}
        </select>
        <div class="actions">
          <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tourner(-15)}><Icone nom="rotation" />Tourner à gauche</button>
          <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tourner(15)}><Icone nom="rotation" />Tourner à droite</button>
          {m.vue !== 'face' && m.vue !== 'dessus' && (
            <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer(retournerTete)}>{m.regard ? 'Tourner la tête vers l’avant' : 'Tourner la tête vers l’arrière'}</button>
          )}
          <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => changer(inverserAvant)}>Le ventre est de l’autre côté</button>
        </div>
      </section>

      <section class="editeur-mannequin__bloc" aria-labelledby="titre-mq-calques">
        <h3 id="titre-mq-calques">Calques, du dessus vers le dessous</h3>
        <ol class="editeur-mannequin__calques">
          {[...m.ordre.keys()].reverse().map((i) => {
            const c = m.ordre[i] ?? 'buste';
            const o = c.startsWith('o:') ? Number(c.slice(2)) : null;
            const actif = o !== null ? objet === o : objet === null && partieDe(art) === c;
            return (
              <li key={c} class={actif ? 'actif' : undefined}>
                <button type="button" class="editeur-mannequin__nom" onClick={() => setObjet(o)}>{nomCalque(c)}</button>
                <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Monter : ${nomCalque(c)}`} disabled={i === m.ordre.length - 1} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, 1) }))}><Icone nom="haut" /></button>
                <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Descendre : ${nomCalque(c)}`} disabled={i === 0} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, -1) }))}><Icone nom="bas" /></button>
                {o !== null && <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Retirer : ${nomCalque(c)}`} onClick={() => retirer(o)}><Icone nom="poubelle" /></button>}
              </li>
            );
          })}
        </ol>
      </section>

      <section class="editeur-mannequin__bloc" aria-labelledby="titre-mq-accessoires">
        <h3 id="titre-mq-accessoires">Accessoires</h3>
        <label class="ui-label" for="mq-ajout">Ajouter</label>
        <div class="editeur-mannequin__ajout">
          <select id="mq-ajout" class="ui-select" value={ajout} onChange={(e) => setAjout(e.currentTarget.value as TypeAccessoire)}>
            {TYPES_ACCESSOIRE.map((t) => <option key={t} value={t}>{NOMS_ACCESSOIRE[t]}</option>)}
          </select>
          <button type="button" class="ui-btn ui-btn--outline" onClick={ajouter}><Icone nom="plus" />Ajouter</button>
        </div>
        {sel && (
          <div class="actions">
            {peutTourner(sel) && <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer((x) => remplacerAccessoire(x, objet ?? 0, tournerAccessoire(sel, 15)))}><Icone nom="rotation" />Tourner l’haltère</button>}
            {peutRetourner(sel) && <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer((x) => remplacerAccessoire(x, objet ?? 0, retournerAccessoire(sel)))}><Icone nom="echanger" />Retourner</button>}
            <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => objet !== null && retirer(objet)}><Icone nom="poubelle" />Retirer : {NOMS_ACCESSOIRE[sel[0]]}</button>
          </div>
        )}
        <p class="ui-note">Touchez un accessoire pour le choisir et le faire glisser ; les poignées carrées règlent sa taille ou les points d’un élastique. Sa place dans les calques dit s’il est devant ou derrière.</p>
      </section>

      <div class="actions">
        <button type="button" class="ui-btn" onClick={() => onEnregistrer(m)}>Enregistrer</button>
        <button type="button" class="ui-btn ui-btn--ghost" onClick={onAnnuler}>Annuler</button>
        {retouche && onOrigine && <button type="button" class="ui-btn ui-btn--ghost" onClick={onOrigine}>Revenir au mannequin d’origine</button>}
      </div>
      </div>
    </div>
  );
}
