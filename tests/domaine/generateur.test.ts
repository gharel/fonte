import { describe, expect, it } from 'vitest';
import { EXERCICES, PAR_ID } from '../../src/donnees/exercices';
import {
  CIBLES_VOLUME,
  conseillerType,
  couverture,
  genererProgramme,
  raisonIndisponible,
  preferences,
  TOLERANCE_COUVERTURE,
  TOLERANCE_FREQUENCE,
  TOLERANCE_TEMPS,
  TYPES_PROGRAMME,
  type Demande,
} from '../../src/domaine/generateur';
import { depassements } from '../../src/domaine/frequence';
import { faisableOuVariante } from '../../src/domaine/materiel';
import { REGLAGES_DEFAUT, type ProblemeDeclare } from '../../src/domaine/modele';
import { aRemplacer } from '../../src/domaine/sante';
import type { Materiel } from '../../src/domaine/types';

const contexte = (materiel: Materiel[], sante: ProblemeDeclare[] = []) => ({
  materiel: new Set<Materiel>([...materiel, 'tapis', 'chaise', 'mur']),
  sante,
  notesPerso: new Map<string, number>(),
});
const generer = (d: Partial<Demande>, materiel: Materiel[] = ['halteres', 'banc'], sante: ProblemeDeclare[] = []) =>
  genererProgramme({ niveau: 2, seances: 3, minutes: 60, charges: 'lourdes', type: 'full', ...d }, EXERCICES, contexte(materiel, sante), REGLAGES_DEFAUT, {
    id: 'test',
    maintenant: 0,
  });

describe('type de programme', () => {
  const ouverts = (niveau: 1 | 2 | 3, seances: number) => TYPES_PROGRAMME.filter((t) => raisonIndisponible(t, niveau, seances) === null);

  it('types ouverts selon l’expérience et les séances [50]', () => {
    expect(ouverts(1, 1)).toEqual(['full']);
    expect(ouverts(1, 3)).toEqual(['full', 'half']);
    expect(ouverts(1, 6)).toEqual(['full', 'half']);
    expect(ouverts(2, 2)).toEqual(['full', 'half']);
    expect(ouverts(2, 3)).toEqual(['full', 'half', 'ppl']);
    expect(ouverts(2, 6)).toEqual(['full', 'half', 'ppl']);
    expect(ouverts(3, 3)).toEqual(['full', 'half', 'ppl']);
    expect(ouverts(3, 4)).toEqual(['full', 'half', 'ppl', 'split']);
    expect(raisonIndisponible('ppl', 1, 4)).toBe('Dès 6 mois de pratique régulière');
    expect(raisonIndisponible('split', 2, 5)).toBe('Pour les pratiquants avancés');
    expect(raisonIndisponible('split', 3, 3)).toBe('À partir de 4 séances par semaine');
  });

  const conseiller = (d: Omit<Demande, 'type'>, materiel: Materiel[]) => conseillerType(d, EXERCICES, contexte(materiel), REGLAGES_DEFAUT, { id: 'test', maintenant: 0 });
  const grille: [Omit<Demande, 'type'>, Materiel[]][] = [];
  for (const materiel of [[], ['halteres', 'banc', 'barre-traction', 'elastique', 'ancrage-porte']] as Materiel[][])
    for (const niveau of [1, 2, 3] as const)
      for (let seances = 1; seances <= 6; seances++)
        for (const minutes of [20, 30, 45, 60, 90]) grille.push([{ niveau, seances, minutes, charges: 'lourdes' }, materiel]);

  it('conseil : la meilleure couverture à 3 points près, le plus court à 10 % près, le plus fréquent, puis l’expérience', () => {
    for (const [d, materiel] of grille) {
      const c = conseiller(d, materiel);
      const cas = JSON.stringify({ ...d, materiel });
      expect(c.types.map((t) => t.type), cas).toEqual(ouverts(d.niveau, d.seances));
      const meilleure = Math.max(...c.types.map((t) => t.couverture));
      const proches = c.types.filter((t) => t.couverture >= meilleure - TOLERANCE_COUVERTURE);
      const choisi = c.types.find((t) => t.type === c.conseille);
      expect(choisi, cas).toBeDefined();
      if (!choisi) continue;
      expect(proches, cas).toContain(choisi);
      const plusCourt = Math.min(...proches.map((t) => t.minutesSemaine));
      const finalistes = proches.filter((t) => t.minutesSemaine <= plusCourt * (1 + TOLERANCE_TEMPS));
      expect(finalistes, cas).toContain(choisi);
      const plusFrequent = Math.max(...finalistes.map((t) => t.frequence));
      const frequents = finalistes.filter((t) => t.frequence >= plusFrequent - TOLERANCE_FREQUENCE);
      expect(frequents, cas).toContain(choisi);
      const ordre = preferences(d.niveau);
      for (const f of frequents) expect(ordre.indexOf(choisi.type), cas).toBeLessThanOrEqual(ordre.indexOf(f.type));
      expect(c.pourquoi.length, cas).toBeGreaterThan(20);
      for (const t of c.types) {
        expect(t.couverture).toBeGreaterThan(0);
        expect(t.couverture).toBeLessThanOrEqual(1);
        expect(t.couverture).toBe(couverture(t.resultat.volume));
      }
    }
  });

  it('jamais plus de deux exercices différents par muscle sur la semaine (spec 014)', () => {
    for (const [d, materiel] of grille)
      for (const t of conseiller(d, materiel).types) expect(depassements(t.resultat.programme, PAR_ID), `${t.type} ${JSON.stringify(d)}`).toEqual([]);
  });

  it('le temps par séance change le conseil', () => {
    const materiel: Materiel[] = ['halteres', 'banc', 'barre-traction', 'elastique', 'ancrage-porte'];
    let change = false;
    for (let seances = 3; seances <= 6; seances++) {
      const conseils = new Set([20, 30, 45, 60, 90].map((minutes) => conseiller({ niveau: 3, seances, minutes, charges: 'lourdes' }, materiel).conseille));
      if (conseils.size > 1) change = true;
    }
    expect(change).toBe(true);
  });

  it('le split reste ouvert à un avancé, à 10 points de couverture du meilleur type', () => {
    // Bibliothèque resserrée (spec 013) : un exercice par geste, donc moins de variété pour les séances d’un seul groupe ;
    // le split n’est plus conseillé de lui-même, mais reste proposé et proche des autres types.
    const materiel: Materiel[] = ['halteres', 'banc', 'barre-traction', 'elastique', 'ancrage-porte'];
    for (const [d] of grille.filter(([d, m]) => d.niveau === 3 && d.seances >= 5 && d.minutes >= 60 && m.length > 0)) {
      const c = conseiller(d, materiel);
      const split = c.types.find((t) => t.type === 'split');
      expect(split).toBeDefined();
      expect(split?.couverture ?? 0).toBeGreaterThanOrEqual(Math.max(...c.types.map((t) => t.couverture)) - 0.1);
    }
  });

  it('à séries et temps proches : le plus simple pour un débutant, le plus spécialisé pour un avancé [50]', () => {
    expect(preferences(1)[0]).toBe('full');
    expect(preferences(2)[0]).toBe('full');
    expect(preferences(3)[0]).toBe('split');
  });

  it('déterministe', () => {
    const d = { niveau: 2 as const, seances: 4, minutes: 45, charges: 'lourdes' as const };
    expect(conseiller(d, ['halteres', 'banc'])).toEqual(conseiller(d, ['halteres', 'banc']));
  });
});

describe('programme généré', () => {
  const cas: [Partial<Demande>, Materiel[]][] = [];
  for (const type of TYPES_PROGRAMME)
    for (const [seances, minutes] of [
      [4, 30],
      [5, 60],
      [6, 90],
    ] as const)
      for (const materiel of [[], ['halteres', 'banc', 'barre-traction'], ['elastique', 'ancrage-porte']] as Materiel[][])
        cas.push([{ type, seances, minutes, niveau: 3, charges: minutes === 90 ? 'legeres' : 'lourdes' }, materiel]);

  it('3 séries, fourchette demandée, matériel et niveau respectés, durée annoncée', () => {
    for (const [d, materiel] of cas) {
      const r = generer(d, materiel);
      const ctx = contexte(materiel);
      expect(r.programme.seances.length, JSON.stringify(d)).toBeGreaterThan(0);
      for (const s of r.programme.seances) {
        expect(s.exercices.length, `${s.nom} ${JSON.stringify(d)}`).toBeGreaterThan(0);
        for (const l of s.exercices) {
          const ex = PAR_ID.get(l.exerciceId);
          expect(ex).toBeDefined();
          if (!ex) continue;
          expect(l.series).toBe(3);
          expect(faisableOuVariante(ex, ctx.materiel), ex.id).toBe(true);
          expect(ex.niveau).toBeLessThanOrEqual((d.niveau ?? 2) + 1);
          if (ex.type === 'force' && ex.charge === 'externe' && ex.mouvement !== 'tronc-flexion' && ex.mouvement !== 'tronc-rotation')
            expect(l.repetitions).toEqual(d.charges === 'legeres' ? [12, 20] : [6, 12]);
        }
      }
      for (const t of r.durees.filter((x) => x.minutes > (d.minutes ?? 60))) expect(r.messages.join(' ')).toContain(t.nom);
    }
  });

  it('haltères et banc, 3 × 60 min : chaque grand muscle entre 8 et 16 séries par semaine, dans le temps', () => {
    const r = generer({}, ['halteres', 'banc', 'banc-inclinable']);
    for (const v of r.volume.filter((x) => x.cible === 10)) {
      expect(v.series, v.muscle).toBeGreaterThanOrEqual(8);
      expect(v.series, v.muscle).toBeLessThanOrEqual(16);
    }
    expect(r.durees.every((d) => d.minutes <= 60)).toBe(true);
  });

  it('court : pas de volume superflu quand tous les muscles sont servis', () => {
    const r = generer({ type: 'half', seances: 4, minutes: 75 }, ['halteres', 'banc', 'barre-traction']);
    expect(r.volume.filter((x) => x.cible === 10).every((x) => x.series <= 16)).toBe(true);
    expect(r.programme.seances.reduce((n, s) => n + s.exercices.length, 0)).toBeLessThanOrEqual(24);
  });

  it('supersets : deux groupes différents, ou aucun muscle commun [23] [51]', () => {
    const groupe = (m: string) =>
      ['pectoraux', 'deltoide-anterieur', 'deltoide-lateral', 'triceps'].includes(m)
        ? 'pousser'
        : ['deltoide-posterieur', 'coiffe', 'biceps', 'avant-bras', 'trapezes', 'grand-dorsal', 'haut-du-dos'].includes(m)
          ? 'tirer'
          : ['lombaires', 'abdominaux', 'obliques', 'cou'].includes(m)
            ? 'tronc'
            : 'bas';
    let paires = 0;
    for (const type of ['ppl', 'split'] as const)
      for (const minutes of [20, 30, 45]) {
        const r = generer({ type, seances: 5, minutes, niveau: 3 }, ['halteres', 'banc', 'barre-traction', 'elastique', 'ancrage-porte']);
        for (const s of r.programme.seances) {
          const lettres = new Set(s.exercices.flatMap((l) => (l.superset ? [l.superset] : [])));
          for (const lettre of lettres) {
            const [a, b] = s.exercices.filter((l) => l.superset === lettre).map((l) => PAR_ID.get(l.exerciceId));
            expect(a && b, `${s.nom} ${lettre}`).toBeTruthy();
            if (!a || !b) continue;
            paires++;
            const ma = new Set([...a.muscles.principaux, ...a.muscles.secondaires]);
            const communs = [...b.muscles.principaux, ...b.muscles.secondaires].filter((m) => ma.has(m));
            const autresGroupes = groupe(a.muscles.principaux[0] ?? '') !== groupe(b.muscles.principaux[0] ?? '');
            expect(autresGroupes || communs.length === 0, `${a.id} + ${b.id}`).toBe(true);
          }
        }
      }
    // Les séances d’un seul groupe (poussée, dos, jambes) s’enchaînent aussi par paires quand le temps manque.
    expect(paires).toBeGreaterThan(5);
  });

  it('peu de temps : supersets et message honnête', () => {
    const r = generer({ seances: 2, minutes: 20 }, ['halteres']);
    expect(r.programme.seances.some((s) => s.exercices.some((l) => l.superset))).toBe(true);
    expect(r.messages.some((m) => m.includes('Sous le repère'))).toBe(true);
  });

  it('santé : aucun exercice à remplacer pour les problèmes déclarés', () => {
    const sante: ProblemeDeclare[] = [
      { id: 'lombalgie', etat: 'en-cours', comportement: 'remplacer' },
      { id: 'epaule', etat: 'en-cours', comportement: 'remplacer' },
    ];
    const r = generer({ type: 'half', seances: 4 }, ['halteres', 'banc', 'barre-traction'], sante);
    for (const s of r.programme.seances)
      for (const l of s.exercices) {
        const ex = PAR_ID.get(l.exerciceId);
        expect(ex && aRemplacer(ex, sante), l.exerciceId).toBe(false);
      }
  });

  it('sans matériel : un programme quand même, et les muscles sans exercice signalés', () => {
    const r = generer({ niveau: 1, seances: 2, minutes: 30 }, []);
    expect(r.programme.seances).toHaveLength(2);
    expect(r.messages.some((m) => m.startsWith('Aucun exercice possible'))).toBe(true);
  });

  it('séances types selon le type et le nombre de séances', () => {
    expect(generer({ type: 'full', seances: 1 }).programme.seances).toHaveLength(1);
    expect(generer({ type: 'half', seances: 2 }).programme.seances).toHaveLength(2);
    expect(generer({ type: 'half', seances: 4 }).programme.seances).toHaveLength(4);
    expect(generer({ type: 'ppl', seances: 6 }).programme.seances).toHaveLength(6);
    expect(generer({ type: 'split', seances: 5, niveau: 3 }).programme.seances.map((s) => s.nom)).toEqual(['Poitrine', 'Dos', 'Jambes', 'Épaules', 'Bras']);
  });

  it('programme personnel complet et déterministe', () => {
    const a = generer({ type: 'ppl', seances: 5 }, ['halteres', 'banc', 'barre-traction']);
    const b = generer({ type: 'ppl', seances: 5 }, ['halteres', 'banc', 'barre-traction']);
    expect(a).toEqual(b);
    expect(a.programme.origine).toBe('perso');
    expect(a.programme.parSemaine).toBe(5);
    expect(a.programme.nom).toContain('Sur mesure');
    const cles = a.programme.seances.flatMap((s) => s.exercices.map((l) => l.cle));
    expect(new Set(cles).size).toBe(cles.length);
  });

  it('cibles : 10 séries pour les grands muscles [15]', () => {
    expect(CIBLES_VOLUME.get('pectoraux')).toBe(10);
    expect(CIBLES_VOLUME.get('quadriceps')).toBe(10);
  });
});
