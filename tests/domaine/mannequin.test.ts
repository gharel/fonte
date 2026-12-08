import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import MANNEQUINS from '../../src/donnees/mannequins.json';
import { PAR_ID } from '../../src/donnees/exercices';
import {
  ajouterAccessoire,
  amplitudesMesurees,
  angleDe,
  angleDuGeste,
  ARTICULATION_DU_CALQUE,
  borner,
  bornerAvecButee,
  boutDe,
  cadre,
  deboutDepuis,
  changerVue,
  debout,
  deplacerAccessoire,
  deplacerCalque,
  descendants,
  horsLimites,
  jointureDe,
  JOINTURES,
  LIMITES,
  mannequinValide,
  memeMannequin,
  nez,
  nomArticulation,
  nomJointure,
  nouvelAccessoire,
  parent,
  PARTIES,
  partieDe,
  pivoter,
  poignees,
  pt,
  ramenerDansAmplitude,
  retirerAccessoire,
  retournerTete,
  sommetDe,
  tirerPoignee,
  tournerPersonne,
  TYPES_ACCESSOIRE,
  type Mannequin,
  type Pt,
} from '../../src/domaine/mannequin';
import { fichierMannequins, lireFichierMannequins } from '../../src/domaine/mannequins-fichier';
import { lireSauvegarde } from '../../src/domaine/sauvegarde';

const TOUS = MANNEQUINS as unknown as Record<string, Mannequin>;
const ecart = (p: Pt, q: Pt) => Math.hypot(q[0] - p[0], q[1] - p[1]);
/** Longueur de chaque segment (articulation → articulation du dessus). */
const longueurs = (m: Mannequin) =>
  Object.fromEntries(Object.keys(m.articulations).flatMap((k) => {
    const p = parent(k, m.articulations);
    return p ? [[k, ecart(pt(m.articulations, k), pt(m.articulations, p))]] : [];
  }));

describe('mannequins de poses.py dans l’appli', () => {
  it('retouches reportées (outils/photos/retouches.json) : valides et déjà exportées dans l’appli', () => {
    const reportees = JSON.parse(readFileSync('outils/photos/retouches.json', 'utf8')) as Record<string, Mannequin>;
    for (const [id, m] of Object.entries(reportees)) {
      expect(PAR_ID.has(id), id).toBe(true);
      expect(mannequinValide(m), id).toBe(true);
      expect(TOUS[id], `${id} : lancer exporter_mannequins.py`).toEqual(m);
    }
  });

  it('un mannequin par exercice de la bibliothèque, tous valides', () => {
    expect(Object.keys(TOUS).sort()).toEqual([...PAR_ID.keys()].sort());
    for (const [id, m] of Object.entries(TOUS)) {
      expect(mannequinValide(m), id).toBe(true);
      expect(PAR_ID.has(id), id).toBe(true);
    }
  });
  it('aucun mannequin ne s’ouvre hors amplitude (contrôle : outils/photos/amplitudes.ts)', () => {
    for (const [id, m] of Object.entries(TOUS)) expect(horsLimites(m), id).toEqual([]);
  });
  it('deux bras et deux jambes complets : coude, poignet, main, genou, cheville, pied', () => {
    for (const m of Object.values(TOUS))
      for (const c of ['p', 'l']) for (const k of ['coude', 'poignet', 'main', 'genou', 'cheville', 'pied']) expect(m.articulations[`${k}_${c}`]).toBeDefined();
  });
});

describe('gestes', () => {
  const m = TOUS['goblet-squat'] ?? debout();

  it('chaque geste garde les longueurs', () => {
    const l0 = longueurs(m);
    for (const [a, vers] of [['genou_p', [100, 100]], ['cheville_l', [900, 700]], ['main_p', [0, 0]], ['epaule', [800, 300]], ['tete', [600, 100]], ['pied_p', [500, 760]]] as [string, Pt][]) {
      const l1 = longueurs(pivoter(m, a, vers));
      for (const k of Object.keys(l0)) expect(l1[k]).toBeCloseTo(l0[k] ?? 0, 0);
    }
    const t = longueurs(tournerPersonne(m, 30));
    for (const k of Object.keys(l0)) expect(t[k]).toBeCloseTo(l0[k] ?? 0, 0);
  });

  it('l’articulation du dessus reste fixe, la suite du membre suit', () => {
    const r = pivoter(m, 'cheville_p', [100, 700]);
    expect(r.articulations.genou_p).toEqual(m.articulations.genou_p);
    expect(r.articulations.hanche).toEqual(m.articulations.hanche);
    expect(r.articulations.pied_p).not.toEqual(m.articulations.pied_p);
    expect(descendants('coude_p', m.articulations)).toEqual(['coude_p', 'poignet_p', 'main_p']);
  });

  it('le bassin déplace toute la personne', () => {
    const r = pivoter(m, 'hanche', [600, 500]);
    expect(r.articulations.hanche).toEqual([600, 500]);
    expect(ecart(pt(r.articulations, 'tete'), pt(r.articulations, 'hanche'))).toBeCloseTo(ecart(pt(m.articulations, 'tete'), pt(m.articulations, 'hanche')), 0);
  });

  it('la tête se tourne vers l’arrière puis vers l’avant', () => {
    const d = debout();
    expect(nez(d)?.[0]).toBeGreaterThan(pt(d.articulations, 'tete')[0]);
    expect(nez(retournerTete(d))?.[0]).toBeLessThan(pt(d.articulations, 'tete')[0]);
    expect(retournerTete(retournerTete(d))).toEqual(d);
  });
});

describe('amplitudes', () => {
  const d = debout();
  it('debout : hanche, genou, épaule, coude et cou à zéro, cheville à 90', () => {
    expect(angleDe(d, 'hanche_p')).toBeCloseTo(0);
    expect(angleDe(d, 'genou_p')).toBeCloseTo(0);
    expect(angleDe(d, 'cheville_p')).toBeCloseTo(90);
    expect(angleDe(d, 'epaule_p')).toBeCloseTo(0);
    expect(angleDe(d, 'coude_p')).toBeCloseTo(0);
    expect(angleDe(d, 'cou')).toBeCloseTo(0);
    expect(horsLimites(d)).toEqual([]);
  });
  it('la flexion se mesure du côté du ventre', () => {
    // Cuisse levée devant (regard vers la droite) : hanche fléchie à 90°.
    const h = pt(d.articulations, 'hanche');
    expect(angleDe(pivoter(d, 'genou_p', [h[0] + 100, h[1]]), 'hanche_p')).toBeCloseTo(90, 0);
  });
  it('un geste ne dépasse jamais une amplitude', () => {
    const g = pt(d.articulations, 'genou_p');
    // Genou plié vers l’avant, à l’envers : ramené à la borne.
    const r = borner(d, pivoter(d, 'cheville_p', [g[0] + 100, g[1] + 20]));
    const v = angleDe(r, 'genou_p') ?? NaN;
    expect(v).toBeGreaterThanOrEqual(LIMITES.genou[0] - 0.5);
    expect(horsLimites(r)).toEqual([]);
  });
  it('pas de mesure de face', () => {
    expect(angleDe(changerVue(d, 'face'), 'genou_p')).toBeNull();
  });
});

describe('calques, vues, accessoires', () => {
  const d = debout();
  it('monte et descend un calque', () => {
    expect(deplacerCalque(d.ordre, 0, 1)[1]).toBe(d.ordre[0]);
    expect(deplacerCalque(d.ordre, 0, -1)).toBe(d.ordre);
  });
  it('de face : épaules et hanches des deux côtés, longueurs des membres gardées ; retour en profil', () => {
    const f = changerVue(d, 'face');
    expect(f.articulations.epaule_p).toBeDefined();
    expect(ecart(pt(f.articulations, 'epaule_p'), pt(f.articulations, 'coude_p'))).toBeCloseTo(ecart(pt(d.articulations, 'epaule'), pt(d.articulations, 'coude_p')), 0);
    expect(mannequinValide(f)).toBe(true);
    const p = changerVue(f, 'profil');
    expect(p.articulations.epaule_p).toBeUndefined();
    expect(p.articulations.coude_p).toEqual(d.articulations.coude_p);
  });
  it('chaque accessoire s’ajoute, se déplace, se règle et se retire', () => {
    for (const t of TYPES_ACCESSOIRE) {
      const a = ajouterAccessoire(d, nouvelAccessoire(t));
      expect(mannequinValide(a), t).toBe(true);
      const o = a.objets[0];
      if (!o) throw new Error(t);
      const dep = deplacerAccessoire(o, 10, 5);
      expect(dep).not.toEqual(o);
      const pg = poignees(dep);
      const p0 = pg[0];
      if (p0) expect(tirerPoignee(dep, 0, [p0[0] + 30, p0[1]])).not.toEqual(dep);
      expect(retirerAccessoire(a, 0)).toEqual(d);
    }
  });
  it('élastiques et câbles devant la personne, tapis derrière', () => {
    expect(ajouterAccessoire(d, nouvelAccessoire('elastique')).ordre.at(-1)).toBe('o:0');
    expect(ajouterAccessoire(d, nouvelAccessoire('tapis')).ordre[0]).toBe('o:0');
  });
  it('refuse un mannequin abîmé', () => {
    expect(mannequinValide({ ...d, ordre: d.ordre.slice(1) })).toBe(false);
    expect(mannequinValide({ ...d, objets: [['fusee', 1]] })).toBe(false);
    const sans = Object.fromEntries(Object.entries(d.articulations).filter(([k]) => k !== 'genou_p'));
    expect(mannequinValide({ ...d, articulations: sans })).toBe(false);
  });
});

describe('fichier des mannequins retouchés', () => {
  it('s’exporte, se relit, refuse un autre fichier', () => {
    const r = [{ exerciceId: 'goblet-squat', mannequin: debout(), date: '2026-12-08T00:00:00.000Z' }];
    const f = fichierMannequins(r, (id) => PAR_ID.get(id)?.nom ?? id);
    expect(f).toMatchObject({ application: 'fonte', type: 'mannequins-retouches', version: 1 });
    expect(f.mannequins[0]?.nom).toBe(PAR_ID.get('goblet-squat')?.nom);
    expect(lireFichierMannequins(JSON.stringify(f), new Set(PAR_ID.keys()))).toEqual(r);
    expect(lireFichierMannequins(JSON.stringify(f), new Set())).toEqual([]);
    expect(() => lireFichierMannequins('{"application":"acro"}', new Set())).toThrow();
  });
  it('la sauvegarde complète garde les mannequins et refuse un mannequin abîmé', () => {
    const base = { format: 1, application: 'fonte', exporteLe: '', profil: { id: 'profil', materiel: [], sante: [] }, programmes: [], seances: [], series: [], notesPerso: [] };
    const ok = lireSauvegarde({ ...base, mannequins: [{ exerciceId: 'goblet-squat', mannequin: debout(), date: 'x' }] });
    expect(ok.ok && ok.donnees.mannequins).toHaveLength(1);
    expect(lireSauvegarde(base).ok).toBe(true);
    expect(lireSauvegarde({ ...base, mannequins: [{ exerciceId: 'x', mannequin: {}, date: 'x' }] }).ok).toBe(false);
  });
});

describe('défaut et cadre', () => {
  it('« Défaut » remet debout, de profil, en gardant accessoires et calques', () => {
    const m = TOUS['oiseau-banc-incline'] ?? debout();
    const d = deboutDepuis(changerVue(m, 'face'));
    expect(d.vue).toBe('profil');
    expect(d.objets).toEqual(changerVue(m, 'face').objets);
    expect(d.articulations).toEqual(debout().articulations);
    expect(mannequinValide(d)).toBe(true);
  });
  it('le cadre garde tout le mannequin et le sol, en 4/3, dans le repère', () => {
    for (const [id, m] of Object.entries(TOUS)) {
      const [x, y, w, h] = cadre(m);
      expect(w / h, id).toBeCloseTo(4 / 3, 1);
      expect(x, id).toBeGreaterThanOrEqual(0);
      expect(y + h, id).toBeLessThanOrEqual(768);
      expect(y + h, id).toBeGreaterThan(712);
      // Un point hors du repère 1024 × 768 (il en existe dans poses.py) reste hors du cadre comme avant.
      for (const q of Object.values(m.articulations)) {
        const px = Math.min(Math.max(q[0], 0), 1024);
        const py = Math.min(Math.max(q[1], 0), 768);
        expect(px >= x && px <= x + w && py >= y && py <= y + h, `${id} ${q.join(',')}`).toBe(true);
      }
    }
    // Debout, le mannequin prend une bonne part du cadre : il paraît plus grand.
    expect(cadre(debout())[2]).toBeLessThan(900);
  });
});

describe('butées et ligne d’état', () => {
  const d = debout();
  const g = pt(d.articulations, 'genou_p');
  it('un geste arrêté à la borne nomme la jointure ; un geste libre, aucune', () => {
    const r = bornerAvecButee(d, pivoter(d, 'cheville_p', [g[0] + 100, g[1] + 20]));
    expect(r.butee).toBe('genou_p');
    expect(angleDe(r.m, 'genou_p')).toBeCloseTo(LIMITES.genou[0], 0);
    const h = pt(d.articulations, 'hanche');
    expect(bornerAvecButee(d, pivoter(d, 'genou_p', [h[0] + 100, h[1]])).butee).toBeNull();
  });
  it('« Ramener dans l’amplitude » remet chaque jointure dans ses bornes sans changer les longueurs', () => {
    // Genou plié à l’envers, sans borne : hors amplitude.
    const hors = pivoter(d, 'cheville_p', [g[0] + 100, g[1] + 20]);
    expect(horsLimites(hors).map((x) => x.j)).toContain('genou_p');
    const r = ramenerDansAmplitude(hors);
    expect(horsLimites(r)).toEqual([]);
    const l0 = longueurs(hors);
    const l1 = longueurs(r);
    for (const k of Object.keys(l0)) expect(l1[k]).toBeCloseTo(l0[k] ?? 0, 0);
    // Les mannequins de poses.py déjà au-delà se ramènent tous.
    for (const [id, m] of Object.entries(TOUS)) expect(horsLimites(ramenerDansAmplitude(m)), id).toEqual([]);
  });
  it('chaque jointure a un sommet et un bout dans le squelette ; le bout plie sa jointure', () => {
    for (const j of JOINTURES) {
      expect(d.articulations[sommetDe(j)], j).toBeDefined();
      expect(d.articulations[boutDe(j)], j).toBeDefined();
      expect(jointureDe(boutDe(j))).toBe(j);
    }
    expect(jointureDe('genou_p')).toBe('hanche_p');
    expect(jointureDe('tete')).toBe('cou');
    expect(jointureDe('hanche')).toBeNull();
  });
  it('ligne d’état : angle de la jointure pliée, de profil seulement', () => {
    const h = pt(d.articulations, 'hanche');
    expect(angleDuGeste(pivoter(d, 'genou_p', [h[0] + 100, h[1]]), 'genou_p')).toEqual({ nom: 'hanche', angle: 90 });
    expect(angleDuGeste(d, 'tete')).toEqual({ nom: 'cou', angle: 0 });
    expect(angleDuGeste(d, 'hanche')).toBeNull();
    expect(amplitudesMesurees(d)).toBe(true);
    const f = changerVue(d, 'face');
    expect(amplitudesMesurees(f)).toBe(false);
    expect(angleDuGeste(f, 'genou_p')).toBeNull();
  });
});

describe('noms et calques', () => {
  it('casse de phrase ; proche et éloigné de profil, gauche et droite de face', () => {
    expect(nomArticulation('hanche', 'profil')).toBe('Bassin (déplace la personne)');
    expect(nomArticulation('genou_l', 'profil')).toBe('Genou éloigné');
    expect(nomArticulation('main_l', 'profil')).toBe('Main éloignée');
    expect(nomArticulation('pied_p', 'profil')).toBe('Pointe du pied proche');
    expect(nomArticulation('epaule_p', 'face')).toBe('Épaule gauche');
    expect(nomArticulation('coude_l', 'dessus')).toBe('Coude droit');
    expect(nomArticulation('tete', 'profil')).toBe('Tête');
    expect(nomJointure('epaule_l')).toBe('épaule éloignée');
    expect(nomJointure('cou')).toBe('cou');
  });
  it('un clic sur un calque de la personne choisit une articulation de ce calque', () => {
    const d = debout();
    for (const c of PARTIES) {
      const a = ARTICULATION_DU_CALQUE[c];
      expect(d.articulations[a], c).toBeDefined();
      expect(partieDe(a)).toBe(c);
    }
  });
});

describe('même mannequin', () => {
  const d = debout();
  it('reconnaît le même dessin, quel que soit l’ordre des clés, et voit un changement', () => {
    expect(memeMannequin(d, debout())).toBe(true);
    expect(memeMannequin(retournerTete(retournerTete(d)), d)).toBe(true);
    const inverse = { ...d, articulations: Object.fromEntries(Object.entries(d.articulations).reverse()) };
    expect(memeMannequin(inverse, d)).toBe(true);
    expect(memeMannequin(pivoter(d, 'main_p', [0, 0]), d)).toBe(false);
    expect(memeMannequin(retournerTete(d), d)).toBe(false);
    expect(memeMannequin(ajouterAccessoire(d, nouvelAccessoire('tapis')), d)).toBe(false);
  });
});
