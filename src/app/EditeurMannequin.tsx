// Éditeur d’un mannequin de pose (spec 012) : pivoter chaque articulation autour de celle du dessus, déplacer et tourner
// la personne, tourner la tête, ordre des calques, vue, équipements (ajouter, déplacer, taille, tourner, retirer).
// Interface commune aux éditeurs de schémas (perso/docs/editeurs-schemas-ux.md) : barre Défaire, Refaire, vue, Défaut,
// Recadrer ; sur téléphone, dessin fixé en haut, onglets et barre d’actions en bas ; toucher mesuré en pixels d’écran.
import { useEffect, useMemo, useRef, useState } from 'preact/hooks';
import {
  ajouterAccessoire,
  amplitudesMesurees,
  angleDe,
  angleDuGeste,
  ARTICULATION_DU_CALQUE,
  boite,
  bornerAvecButee,
  boutDe,
  cadre,
  changerVue,
  contient,
  deboutDepuis,
  deplacerAccessoire,
  deplacerCalque,
  horsLimites,
  inverserAvant,
  majuscule,
  memeMannequin,
  nomArticulation,
  nomJointure,
  NOMS_ACCESSOIRE,
  NOMS_PARTIE,
  nouvelAccessoire,
  partieDe,
  peutRetourner,
  peutTourner,
  pivoter,
  poignees,
  pt,
  ramenerDansAmplitude,
  remplacerAccessoire,
  retirerAccessoire,
  retournerAccessoire,
  retournerTete,
  sommetDe,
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
const ONGLETS = [
  ['personne', 'Personne'],
  ['calques', 'Calques'],
  ['equipements', 'Équipements'],
  ['options', 'Options'],
] as const;
type Onglet = (typeof ONGLETS)[number][0];
/** Ordre des articulations, de la tête aux pieds (liste, touches [ et ]). */
const ORDRE = ['tete', 'cou', 'epaule', 'epaule_p', 'epaule_l', 'coude_p', 'poignet_p', 'main_p', 'coude_l', 'poignet_l', 'main_l', 'hanche', 'hanche_p', 'hanche_l', 'genou_p', 'cheville_p', 'pied_p', 'genou_l', 'cheville_l', 'pied_l'];
const rang = (a: string) => {
  const i = ORDRE.indexOf(a);
  return i < 0 ? ORDRE.length : i;
};
/** Rayon du toucher, en pixels d’écran, quelle que soit la taille du dessin. */
const TOUCHER_PX = 22;
const ecart = (p: Pt, q: Pt) => Math.hypot(p[0] - q[0], p[1] - q[1]);

interface Historique {
  passe: Mannequin[];
  present: Mannequin;
  futur: Mannequin[];
}
interface Glisse {
  avant: Mannequin;
  /** Écart entre le doigt et le point au moment de l’appui : le point ne saute pas sous le doigt. */
  decalage: Pt;
  art: string;
  objet?: { i: number; depart: Pt; poignee: number | null };
}

export interface ProprietesEditeur {
  depart: Mannequin;
  /** Mannequin enregistré (retouche ou origine), pour savoir si quelque chose a changé ; null s’il n’y en a pas. */
  reference: Mannequin | null;
  nom: string;
  retouche: boolean;
  onEnregistrer: (m: Mannequin) => void;
  onAnnuler: (m: Mannequin, change: boolean) => void;
  onOrigine: (() => void) | null;
}

export default function EditeurMannequin({ depart, reference, nom, retouche, onEnregistrer, onAnnuler, onOrigine }: ProprietesEditeur) {
  const [h, setH] = useState<Historique>({ passe: [], present: depart, futur: [] });
  const [art, setArt] = useState('genou_p');
  const [objet, setObjet] = useState<number | null>(null);
  const [annonce, setAnnonce] = useState('');
  const [butee, setButee] = useState<{ j: Jointure; angle: number; n: number } | null>(null);
  const [onglet, setOnglet] = useState<Onglet>('personne');
  // Cadre du dessin, fixé à l’ouverture pour que rien ne bouge pendant un geste ; « Recadrer » le recalcule.
  const [vb, setVb] = useState(() => cadre(depart));
  // Pixels d’écran par unité du dessin : points et poignées gardent une taille lisible au doigt.
  const [echelle, setEchelle] = useState(0.5);
  const racine = useRef<HTMLDivElement>(null);
  const svg = useRef<SVGSVGElement>(null);
  const glisse = useRef<Glisse | null>(null);
  const derniereButee = useRef<Jointure | null>(null);
  const m = h.present;
  const present = useRef(m);
  present.current = m;
  const doigt = useMemo(() => typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches, []);
  const articulations = useMemo(() => Object.keys(m.articulations).sort((a, b) => rang(a) - rang(b)), [m.articulations]);

  // Ouverture : l’éditeur vient sous les yeux, le dessin prend le focus.
  useEffect(() => {
    const reduit = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
    racine.current?.scrollIntoView({ block: 'start', behavior: reduit ? 'auto' : 'smooth' });
    svg.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    const el = svg.current;
    if (!el) return;
    const maj = () => {
      const w = el.getBoundingClientRect().width;
      if (w > 0) setEchelle(w / vb[2]);
    };
    maj();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(maj);
    ro.observe(el);
    return () => ro.disconnect();
  }, [vb]);
  // Le message de butée s’efface seul.
  useEffect(() => {
    if (!butee) return;
    const t = setTimeout(() => setButee(null), 2500);
    return () => clearTimeout(t);
  }, [butee]);

  /** Taille de n pixels d’écran, en unités du dessin. */
  const px = (n: number) => n / echelle;

  const valider = (avant: Mannequin, apres: Mannequin) => {
    present.current = apres;
    setH((x) => ({ passe: [...x.passe.slice(-49), avant], present: apres, futur: [] }));
  };
  const changer = (f: (x: Mannequin) => Mannequin) => valider(present.current, f(present.current));
  const poser = (x: Mannequin) => {
    present.current = x;
    setH((y) => ({ ...y, present: x }));
  };
  const defaire = () => setH((x) => (x.passe.length ? { passe: x.passe.slice(0, -1), present: x.passe[x.passe.length - 1] ?? x.present, futur: [x.present, ...x.futur] } : x));
  const refaire = () => setH((x) => (x.futur.length ? { passe: [...x.passe, x.present], present: x.futur[0] ?? x.present, futur: x.futur.slice(1) } : x));
  const tourner = (d: number) => changer((x) => tournerPersonne(x, d));
  const choisirArt = (a: string) => {
    setArt(a);
    setObjet(null);
  };

  /** Butée : message dans la ligne d’état, halo rouge bref, annonce pour les lecteurs d’écran (une fois par jointure). */
  const signalerButee = (j: Jointure, x: Mannequin) => {
    const angle = Math.round(angleDe(x, j) ?? 0);
    setButee({ j, angle, n: performance.now() });
    if (derniereButee.current !== j) setAnnonce(`Amplitude atteinte : ${nomJointure(j)} (${angle}°)`);
    derniereButee.current = j;
  };
  /** Un geste sur une articulation : les jointures qu’il change restent dans leurs bornes. */
  const bouger = (x: Mannequin, a: string, vers: Pt) => {
    const r = bornerAvecButee(x, pivoter(x, a, vers));
    if (r.butee) signalerButee(r.butee, r.m);
    return r.m;
  };

  const versPoint = (ev: PointerEvent): Pt | null => {
    const c = svg.current?.getScreenCTM();
    if (!c) return null;
    const q = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(c.inverse());
    return [q.x, q.y];
  };

  const surAppui = (ev: PointerEvent) => {
    const el = svg.current;
    const c = el?.getScreenCTM();
    const ici = versPoint(ev);
    if (!el || !c || !ici) return;
    el.focus({ preventScroll: true });
    derniereButee.current = null;
    // Tolérance de 22 px d’écran, convertie en unités du dessin.
    const tol = TOUCHER_PX / (Math.hypot(c.a, c.b) || 1);
    const x = present.current;
    const saisir = (g: Glisse) => {
      glisse.current = g;
      el.setPointerCapture(ev.pointerId);
      ev.preventDefault();
    };
    // L’équipement choisi d’abord : une de ses poignées, sinon l’équipement lui-même.
    const sel = objet !== null ? x.objets[objet] : undefined;
    if (sel && objet !== null) {
      let n = -1;
      let d = tol;
      poignees(sel).forEach((p, k) => {
        const e = ecart(p, ici);
        if (e <= d) {
          d = e;
          n = k;
        }
      });
      const p = poignees(sel)[n];
      if (p) return saisir({ avant: x, decalage: [p[0] - ici[0], p[1] - ici[1]], art, objet: { i: objet, depart: ici, poignee: n } });
      if (contient(sel, ici, 0)) return saisir({ avant: x, decalage: [0, 0], art, objet: { i: objet, depart: ici, poignee: null } });
    }
    // L’articulation la plus proche, dans les 22 px.
    let mieux: string | null = null;
    let d = tol;
    // À égalité, la première de la liste (le côté proche avant l’éloigné).
    for (const a of articulations) {
      const e = ecart(pt(x.articulations, a), ici);
      if (e < d) {
        d = e;
        mieux = a;
      }
    }
    if (mieux) {
      const p = pt(x.articulations, mieux);
      choisirArt(mieux);
      return saisir({ avant: x, decalage: [p[0] - ici[0], p[1] - ici[1]], art: mieux });
    }
    // Sinon l’équipement du dessus sous le doigt.
    let i = -1;
    for (const k of x.ordre) {
      const o = k.startsWith('o:') ? x.objets[Number(k.slice(2))] : undefined;
      if (o && contient(o, ici)) i = Number(k.slice(2));
    }
    setObjet(i >= 0 ? i : null);
    if (i >= 0) saisir({ avant: x, decalage: [0, 0], art, objet: { i, depart: ici, poignee: null } });
  };
  const surGlisse = (ev: PointerEvent) => {
    const g = glisse.current;
    const ici = versPoint(ev);
    if (!g || !ici) return;
    const vers: Pt = [ici[0] + g.decalage[0], ici[1] + g.decalage[1]];
    if (g.objet) {
      const { i, depart: d0, poignee } = g.objet;
      const o0 = g.avant.objets[i];
      if (!o0) return;
      const o = poignee !== null ? tirerPoignee(o0, poignee, vers) : deplacerAccessoire(o0, ici[0] - d0[0], ici[1] - d0[1]);
      poser(remplacerAccessoire(present.current, i, o));
      return;
    }
    poser(bouger(present.current, g.art, vers));
  };
  const surLache = () => {
    const g = glisse.current;
    glisse.current = null;
    derniereButee.current = null;
    if (g && g.avant !== present.current) valider(g.avant, present.current);
  };

  const retirer = (i: number) => {
    changer((x) => retirerAccessoire(x, i));
    setObjet(null);
  };
  const tournerObjet = (i: number, d: number) => changer((x) => {
    const o = x.objets[i];
    return o ? remplacerAccessoire(x, i, tournerAccessoire(o, d)) : x;
  });
  const ajouter = (t: TypeAccessoire) => {
    const apres = ajouterAccessoire(present.current, nouvelAccessoire(t));
    valider(present.current, apres);
    setObjet(apres.objets.length - 1);
    setAnnonce(`${NOMS_ACCESSOIRE[t]} ajouté et choisi.`);
    // Téléphone : ses actions (Tourner, Retourner, Retirer) remontent sous le dessin fixé en haut.
    requestAnimationFrame(() => {
      const el = racine.current?.querySelector('.editeur-mannequin__choisi');
      const dessous = racine.current?.querySelector('.editeur-mannequin__gauche')?.getBoundingClientRect().bottom ?? 0;
      if (!el || !matchMedia('(max-width: 1099px)').matches) return;
      const haut = el.getBoundingClientRect().top;
      if (haut < dessous + 8) window.scrollBy({ top: haut - dessous - 8 });
    });
  };

  const sel = objet !== null ? m.objets[objet] : undefined;
  const geste = angleDuGeste(m, art);
  const mesurees = amplitudesMesurees(m);
  const etatArticulation = `${nomArticulation(art, m.vue)}${geste ? ` · ${geste.nom} ${geste.angle}°` : ''}`;

  // Ctrl+Z, Ctrl+Maj+Z et Ctrl+Y partout dans l’éditeur ; le reste quand le dessin a le focus.
  const surToucheEditeur = (ev: KeyboardEvent) => {
    if (!(ev.ctrlKey || ev.metaKey)) return;
    const k = ev.key.toLowerCase();
    if (k === 'z') {
      ev.preventDefault();
      if (ev.shiftKey) refaire();
      else defaire();
    } else if (k === 'y') {
      ev.preventDefault();
      refaire();
    }
  };
  const surTouche = (ev: KeyboardEvent) => {
    if (ev.ctrlKey || ev.metaKey) return;
    const k = ev.key.toLowerCase();
    if (k === 'r' && !ev.altKey) {
      ev.preventDefault();
      const d = ev.shiftKey ? -15 : 15;
      // R tourne l’équipement choisi quand il tourne (sens des aiguilles d’une montre), sinon la personne.
      if (sel && objet !== null && peutTourner(sel)) tournerObjet(objet, -d);
      else tourner(d);
      return;
    }
    if (objet !== null && (ev.key === 'Delete' || ev.key === 'Backspace')) {
      ev.preventDefault();
      retirer(objet);
      return;
    }
    if (ev.key === 'Escape') {
      if (objet !== null) {
        ev.preventDefault();
        setObjet(null);
      }
      return;
    }
    if (ev.key === '[' || ev.key === ']') {
      ev.preventDefault();
      const i = articulations.indexOf(art);
      const n = articulations.length;
      const suivante = articulations[(i + (ev.key === ']' ? 1 : -1) + n) % n] ?? art;
      choisirArt(suivante);
      setAnnonce(nomArticulation(suivante, m.vue));
      return;
    }
    // Flèches : 1 % du cadre, 5 % avec Maj.
    const n = vb[2] * (ev.shiftKey ? 0.05 : 0.01);
    const d: Record<string, Pt> = { ArrowLeft: [-n, 0], ArrowRight: [n, 0], ArrowUp: [0, -n], ArrowDown: [0, n] };
    const v = d[ev.key];
    if (!v) return;
    ev.preventDefault();
    const x = present.current;
    const o0 = objet !== null ? x.objets[objet] : undefined;
    if (objet !== null && o0) {
      changer((y) => remplacerAccessoire(y, objet, deplacerAccessoire(o0, v[0], v[1])));
      return;
    }
    derniereButee.current = null;
    const p = pt(x.articulations, art);
    const apres = bouger(x, art, [p[0] + v[0], p[1] + v[1]]);
    valider(x, apres);
    // Sans butée, l’annonce dit l’articulation et son angle.
    if (derniereButee.current === null) {
      const g = angleDuGeste(apres, art);
      setAnnonce(`${nomArticulation(art, apres.vue)}${g ? ` · ${g.nom} ${g.angle}°` : ''}`);
    }
  };

  const nomCalque = (c: Calque) => (c.startsWith('o:') ? NOMS_ACCESSOIRE[m.objets[Number(c.slice(2))]?.[0] ?? 'tapis'] : NOMS_PARTIE[c as Partie]);
  const hors = horsLimites(m);
  const choisi = m.articulations[art];
  const vues = m.vue === 'trois-quarts' ? [...VUES_EDITABLES, 'trois-quarts' as const] : VUES_EDITABLES;
  const change = !memeMannequin(m, reference ?? depart);
  const peutEnregistrer = !reference || change;
  const rPoint = (a: string) => Math.max(a === 'hanche' ? 11 : 8, px(doigt ? 6 : 4) * (a === 'hanche' ? 1.3 : 1));
  const cotePoignee = Math.max(24, px(doigt ? 16 : 12));
  const panneau = (id: Onglet) => ({
    id: `mq-panneau-${id}`,
    role: 'tabpanel' as const,
    'aria-labelledby': `mq-onglet-${id}`,
    class: `editeur-mannequin__bloc${onglet === id ? ' est-ouvert' : ''}`,
  });

  return (
    <div class="editeur-mannequin" ref={racine} onKeyDown={surToucheEditeur}>
      <div class="editeur-mannequin__barre">
        <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" aria-label="Défaire" title="Défaire (Ctrl+Z)" disabled={!h.passe.length} onClick={defaire}>
          <Icone nom="defaire" />
          <span class="editeur-mannequin__libelle">Défaire</span>
        </button>
        <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" aria-label="Refaire" title="Refaire (Ctrl+Maj+Z)" disabled={!h.futur.length} onClick={refaire}>
          <Icone nom="refaire" />
          <span class="editeur-mannequin__libelle">Refaire</span>
        </button>
        <div class="ui-tabs ui-tabs--serre editeur-mannequin__vues" role="group" aria-label="Vue">
          {vues.map((v) => (
            <button key={v} type="button" class="ui-tabs__trigger" aria-pressed={m.vue === v} onClick={() => { const d = changerVue(m, v); valider(m, d); setObjet(null); setVb(cadre(d)); }}>{NOM_VUE[v]}</button>
          ))}
        </div>
        <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => { const d = deboutDepuis(m); valider(m, d); setObjet(null); setVb(cadre(d)); }}><Icone nom="personne" />Défaut</button>
        <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => setVb(cadre(m))}>Recadrer</button>
      </div>

      {/* Ordinateur : le dessin à gauche, toujours visible ; téléphone : fixé en haut de l’écran. */}
      <div class="editeur-mannequin__gauche">
        <div class="editeur-mannequin__dessin">
          <svg ref={svg} viewBox={vb.join(' ')} tabindex={0} role="application" aria-roledescription="éditeur de mannequin" aria-describedby="aide-mannequin"
            aria-label={`Mannequin de ${nom}, ${sel ? NOMS_ACCESSOIRE[sel[0]] : nomArticulation(art, m.vue)} choisi`}
            onPointerDown={surAppui} onPointerMove={surGlisse} onPointerUp={surLache} onPointerCancel={surLache} onKeyDown={surTouche}>
            <Scene m={m} vb={vb} />
            {articulations.map((a) => {
              const p = pt(m.articulations, a);
              return <circle key={a} data-art={a} cx={p[0]} cy={p[1]} r={rPoint(a)} class="editeur-mannequin__point" style={{ strokeWidth: px(1.5) }} />;
            })}
            {hors.map(({ j }) => {
              const p = pt(m.articulations, sommetDe(j));
              return <circle key={j} cx={p[0]} cy={p[1]} r={Math.max(22, px(12))} class="editeur-mannequin__hors" />;
            })}
            {!sel && choisi && <circle cx={choisi[0]} cy={choisi[1]} r={Math.max(17, rPoint(art) + px(5))} class="editeur-mannequin__choix" />}
            {butee && (() => {
              const p = pt(m.articulations, sommetDe(butee.j));
              return <circle key={butee.n} cx={p[0]} cy={p[1]} r={Math.max(26, px(16))} class="editeur-mannequin__butee" />;
            })()}
            {sel && (() => {
              const [x0, y0, x1, y1] = boite(sel);
              return (
                <g class="editeur-mannequin__objet">
                  <rect x={x0 - 6} y={y0 - 6} width={x1 - x0 + 12} height={y1 - y0 + 12} rx="8" />
                  {poignees(sel).map((p, n) => <rect key={n} x={p[0] - cotePoignee / 2} y={p[1] - cotePoignee / 2} width={cotePoignee} height={cotePoignee} rx="4" class="editeur-mannequin__poignee" />)}
                </g>
              );
            })()}
          </svg>
        </div>
        <p class="editeur-mannequin__etat">
          {butee ? (
            <span class="editeur-mannequin__etat-butee"><Icone nom="alerte" />Amplitude atteinte : {nomJointure(butee.j)} ({butee.angle}°)</span>
          ) : (
            <span>{sel ? `${NOMS_ACCESSOIRE[sel[0]]} choisi` : etatArticulation}</span>
          )}
          {!mesurees && <span class="attenue"> · Amplitudes non mesurées dans cette vue</span>}
        </p>
        <p class="visuellement-cache" role="status" aria-live="polite">{annonce}</p>
      </div>

      <div class="editeur-mannequin__droite">
        <div class="ui-tabs ui-tabs--block ui-tabs--serre editeur-mannequin__onglets" role="tablist" aria-label="Réglages du mannequin">
          {ONGLETS.map(([id, libelle]) => (
            <button key={id} type="button" role="tab" id={`mq-onglet-${id}`} class="ui-tabs__trigger" aria-selected={onglet === id} aria-controls={`mq-panneau-${id}`} tabindex={onglet === id ? 0 : -1}
              onClick={() => setOnglet(id)}
              onKeyDown={(ev) => {
                const i = ONGLETS.findIndex((o) => o[0] === id);
                const s = ev.key === 'ArrowRight' ? 1 : ev.key === 'ArrowLeft' ? -1 : 0;
                if (!s) return;
                ev.preventDefault();
                const suivant = ONGLETS[(i + s + ONGLETS.length) % ONGLETS.length]?.[0] ?? id;
                setOnglet(suivant);
                document.getElementById(`mq-onglet-${suivant}`)?.focus();
              }}>{libelle}</button>
          ))}
        </div>

        <section {...panneau('personne')}>
          <h3>Personne</h3>
          <label class="ui-label" for="mq-articulation">Articulation</label>
          <select id="mq-articulation" class="ui-select" value={art} onChange={(e) => choisirArt(e.currentTarget.value)}>
            {articulations.map((a) => <option key={a} value={a}>{nomArticulation(a, m.vue)}</option>)}
          </select>
          {hors.length > 0 && (
            <div class="encart encart--eviter editeur-mannequin__alerte">
              <Icone nom="alerte" />
              <div>
                <p>Au-delà de l’amplitude, touchez pour choisir :</p>
                <ul class="editeur-mannequin__hors-liste">
                  {hors.map((x) => (
                    <li key={x.j}><button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => choisirArt(boutDe(x.j))}>{majuscule(nomJointure(x.j))} ({x.angle}°)</button></li>
                  ))}
                </ul>
                <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer(ramenerDansAmplitude)}>Ramener dans l’amplitude</button>
              </div>
            </div>
          )}
          <div class="actions">
            <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tourner(-15)}><Icone nom="rotation" />Tourner de 15° à gauche</button>
            <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tourner(15)}><Icone nom="rotation" />Tourner de 15° à droite</button>
            {m.vue !== 'face' && m.vue !== 'dessus' && (
              <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer(retournerTete)}>{m.regard ? 'Tourner la tête vers l’avant' : 'Tourner la tête vers l’arrière'}</button>
            )}
          </div>
        </section>

        <section {...panneau('calques')}>
          <h3>Calques, du dessus vers le dessous</h3>
          <ol class="editeur-mannequin__calques">
            {[...m.ordre.keys()].reverse().map((i) => {
              const c = m.ordre[i] ?? 'buste';
              const o = c.startsWith('o:') ? Number(c.slice(2)) : null;
              const actif = o !== null ? objet === o : objet === null && partieDe(art) === c;
              return (
                <li key={c} class={actif ? 'actif' : undefined}>
                  <button type="button" class="editeur-mannequin__nom" aria-pressed={actif}
                    onClick={() => (o !== null ? setObjet(o) : choisirArt(ARTICULATION_DU_CALQUE[c as Partie]))}>{nomCalque(c)}</button>
                  <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Monter : ${nomCalque(c)}`} disabled={i === m.ordre.length - 1} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, 1) }))}><Icone nom="haut" /></button>
                  <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Descendre : ${nomCalque(c)}`} disabled={i === 0} onClick={() => changer((x) => ({ ...x, ordre: deplacerCalque(x.ordre, i, -1) }))}><Icone nom="bas" /></button>
                  {o !== null && <button type="button" class="ui-btn ui-btn--ghost ui-btn--icon" aria-label={`Retirer : ${nomCalque(c)}`} onClick={() => retirer(o)}><Icone nom="poubelle" /></button>}
                </li>
              );
            })}
          </ol>
        </section>

        <section {...panneau('equipements')}>
          <h3>Équipements</h3>
          {sel && objet !== null && (
            <div class="editeur-mannequin__choisi">
              <p><strong>{NOMS_ACCESSOIRE[sel[0]]}</strong> choisi</p>
              <div class="actions">
                {peutTourner(sel) && (
                  <>
                    <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tournerObjet(objet, 15)}><Icone nom="rotation" />Tourner l’équipement de 15° à gauche</button>
                    <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => tournerObjet(objet, -15)}><Icone nom="rotation" />Tourner l’équipement de 15° à droite</button>
                  </>
                )}
                {peutRetourner(sel) && <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer((x) => remplacerAccessoire(x, objet, retournerAccessoire(sel)))}><Icone nom="echanger" />Retourner</button>}
                <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => retirer(objet)}><Icone nom="poubelle" />Retirer : {NOMS_ACCESSOIRE[sel[0]]}</button>
              </div>
            </div>
          )}
          <p class="ui-label" id="mq-ajouter">Ajouter</p>
          <div class="editeur-mannequin__types" role="group" aria-labelledby="mq-ajouter">
            {TYPES_ACCESSOIRE.map((t) => (
              <button key={t} type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => ajouter(t)}>
                <Icone nom="plus" />
                <span class="visuellement-cache">Ajouter : </span>
                {NOMS_ACCESSOIRE[t]}
              </button>
            ))}
          </div>
          <p class="ui-note">Touchez un équipement pour le choisir et le faire glisser ; les poignées carrées règlent sa taille ou les points d’un élastique. Sa place dans les calques dit s’il est devant ou derrière.</p>
        </section>

        <section {...panneau('options')}>
          <h3>Options</h3>
          <div class="actions">
            <button type="button" class="ui-btn ui-btn--outline ui-btn--sm" onClick={() => changer(inverserAvant)}><Icone nom="echanger" />Inverser le sens du corps</button>
          </div>
          <p id="aide-mannequin" class="ui-note">Faites glisser une articulation : le segment tourne autour de l’articulation du dessus, qui reste fixe. Le bassin déplace la personne. « Inverser le sens du corps » met le ventre de l’autre côté quand le mannequin est mal orienté.</p>
          <details class="editeur-mannequin__raccourcis">
            <summary>Raccourcis</summary>
            <dl>
              <dt>Flèches</dt><dd>Déplacer l’articulation ou l’équipement choisi (Maj : cinq fois plus loin)</dd>
              <dt>[ et ]</dt><dd>Articulation précédente ou suivante</dd>
              <dt>R, Maj+R</dt><dd>Tourner de 15° l’équipement choisi s’il tourne, sinon la personne</dd>
              <dt>Suppr</dt><dd>Retirer l’équipement choisi</dd>
              <dt>Échap</dt><dd>Ne plus choisir l’équipement</dd>
              <dt>Ctrl+Z</dt><dd>Défaire</dd>
              <dt>Ctrl+Maj+Z, Ctrl+Y</dt><dd>Refaire</dd>
            </dl>
          </details>
        </section>

        <div class="editeur-mannequin__actions">
          <button type="button" class="ui-btn" disabled={!peutEnregistrer} onClick={() => onEnregistrer(m)}>Enregistrer</button>
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => onAnnuler(m, change)}>Annuler</button>
          {retouche && onOrigine && (
            <button type="button" class="ui-btn ui-btn--ghost" onClick={onOrigine}>
              <span class="editeur-mannequin__court" aria-hidden="true">Origine</span>
              <span class="editeur-mannequin__long">Revenir au mannequin d’origine</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
