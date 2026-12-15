import { NOMS_COURTS } from '../../src/donnees/noms-courts';
import { VARIANTES_CHARGEES } from '../../src/donnees/tonnage';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXERCICES, PAR_ID } from '../../src/donnees/exercices';
import { PROGRAMMES_FOURNIS } from '../../src/donnees/programmes';
import { PROBLEMES } from '../../src/donnees/sante';
import { SOURCES } from '../../src/donnees/sources';
import { dureeSeance } from '../../src/domaine/generateur';
import { depassements, frequenceGroupe, frequenceParMuscle, GRANDS_MUSCLES } from '../../src/domaine/frequence';
import { REGLAGES_DEFAUT } from '../../src/domaine/modele';
import { DEUX_CHARGES, PART_CORPS, UNE_CHARGE_MALGRE_LE_NOM } from '../../src/donnees/tonnage';
import { ATOUTS, CONTRAINTES, MUSCLES, type Exercice, type Muscle } from '../../src/domaine/types';
import { ZONES_APPROCHEES, ZONES_MUSCLE } from '../../src/donnees/carte-zones';
import { notation } from '../../src/domaine/notation';
import { groupeMusculaire, sansMuscleCommun } from '../../src/domaine/supersets';
import carte from '../../src/donnees/carte-musculaire.json';

describe('santé', () => {
  it('21 problèmes, identifiants uniques, règles et sources valides', () => {
    expect(PROBLEMES.length).toBe(21);
    expect(new Set(PROBLEMES.map((p) => p.id)).size).toBe(PROBLEMES.length);
    const etiquettes = new Set<string>([...CONTRAINTES, ...ATOUTS]);
    for (const p of PROBLEMES) {
      for (const r of p.regles) expect(etiquettes.has(r.etiquette), `${p.id} : ${r.etiquette}`).toBe(true);
      for (const s of p.sources) expect(s in SOURCES, `${p.id} : source ${s}`).toBe(true);
      expect(p.consulter.length, `${p.id} : signes qui imposent de consulter`).toBeGreaterThan(0);
      expect(p.recherche.length).toBeGreaterThan(0);
    }
  });

  it('chaque règle touche au moins un exercice de la bibliothèque', () => {
    // Spec 013 : plus aucun exercice gardé ne charge la flexion ou la torsion du dos, ni l’élévation en rotation
    // interne ; le pistol squat, seul exercice à risque de chute, est une variante du squat. Ces règles restent pour un exercice qui reviendrait.
    const enSommeil = ['flexion-lombaire-chargee', 'torsion-chargee', 'epaule-rotation-interne-elevation', 'chute-possible'];
    for (const p of PROBLEMES)
      for (const r of p.regles.filter((x) => !enSommeil.includes(x.etiquette))) {
        const touche = EXERCICES.some((e) => (e.contraintes as string[]).includes(r.etiquette) || (e.atouts as string[]).includes(r.etiquette));
        expect(touche, `${p.id} : ${r.etiquette}`).toBe(true);
      }
  });

  it('textes sans apostrophe droite ni tiret long', () => {
    const t = JSON.stringify(PROBLEMES);
    expect(t).not.toMatch(/'/);
    expect(t).not.toMatch(/[—–]/);
  });
});

describe('programmes fournis', () => {
  it('six programmes, exercices existants, clés uniques par séance', () => {
    expect(PROGRAMMES_FOURNIS.map((p) => p.id)).toEqual(['etirements-dos-hanches', 'full-body', 'half-body', 'ppl', 'calisthenie', 'mobilite']);
    for (const p of PROGRAMMES_FOURNIS) {
      for (const s of p.sources) expect(s in SOURCES, `${p.id} : source ${s}`).toBe(true);
      for (const s of p.seances) {
        expect(new Set(s.exercices.map((l) => l.cle)).size).toBe(s.exercices.length);
        for (const l of s.exercices) {
          expect(PAR_ID.has(l.exerciceId)).toBe(true);
          expect(l.repetitions[0]).toBeLessThanOrEqual(l.repetitions[1]);
        }
      }
    }
  });
});

describe('sources', () => {
  it('chaque source correspond à un titre de docs/RECHERCHE.md', () => {
    const doc = readFileSync('docs/RECHERCHE.md', 'utf8').replace(/'/g, '’');
    for (const cle of Object.keys(SOURCES)) expect(doc, cle).toMatch(new RegExp(`^#{3,4} ${cle}\\. `, 'm'));
  });
});

describe('carte des muscles', () => {
  it('chaque muscle de Fonte a une zone sur la carte', () => {
    const vues = carte.vues as Record<string, { parties: { slug: string }[] }>;
    const slugs = new Set(Object.values(vues).flatMap((v) => v.parties.map((p) => p.slug)));
    for (const m of MUSCLES) expect(m).toBeTypeOf('string');
    for (const s of ['chest', 'deltoids', 'biceps', 'triceps', 'abs', 'quadriceps', 'hamstring', 'gluteal', 'calves', 'upper-back', 'lower-back'])
      expect(slugs.has(s), s).toBe(true);
  });

  it('chaque muscle allume une zone qui existe dans sa vue ; une zone partagée est dite approchée', () => {
    const vues = carte.vues as Record<string, { parties: { slug: string }[] }>;
    const utilisees = new Map<string, Muscle[]>();
    for (const m of MUSCLES) {
      expect(ZONES_MUSCLE[m].length, m).toBeGreaterThan(0);
      for (const [vue, slug] of ZONES_MUSCLE[m]) {
        expect((vues[vue]?.parties ?? []).some((p) => p.slug === slug), `${m} : ${vue}/${slug}`).toBe(true);
        utilisees.set(`${vue}/${slug}`, [...(utilisees.get(`${vue}/${slug}`) ?? []), m]);
      }
    }
    // Les trois chefs du deltoïde n’ont qu’une zone par vue ; les autres zones partagées sont dites approchées sous la carte.
    const tolerees = new Set(['face/deltoids', 'dos/deltoids', 'face/quadriceps', 'dos/gluteal', 'dos/upper-back']);
    for (const [zone, muscles] of utilisees) if (muscles.length > 1) expect(tolerees.has(zone), zone).toBe(true);
    for (const m of ['coiffe', 'moyen-fessier', 'flechisseurs-hanche', 'grand-dorsal', 'haut-du-dos'] as Muscle[])
      expect(ZONES_APPROCHEES[m]?.trim(), m).toBeTruthy();
  });
});

describe('tonnage', () => {
  it('chaque exercice de force au poids du corps, en répétitions, a sa part du poids du corps ou une exclusion', () => {
    const manquants = EXERCICES.filter((e) => e.type === 'force' && e.charge === 'corps' && e.mesure === 'repetitions' && !(e.id in PART_CORPS)).map((e) => e.id);
    expect(manquants).toEqual([]);
  });
  it('identifiants existants et parts entre 0 et 1', () => {
    for (const [id, p] of Object.entries(PART_CORPS)) {
      expect(PAR_ID.has(id), id).toBe(true);
      if (p) expect(p.part > 0 && p.part <= 1, id).toBe(true);
    }
  });
  it('exercices à deux charges : existants, chargés ; chaque exercice « aux haltères » est classé', () => {
    for (const id of DEUX_CHARGES) expect(PAR_ID.get(id)?.charge, id).toBe('externe');
    const nonClasses = EXERCICES.filter(
      (e) => e.charge === 'externe' && /aux (haltères|kettlebells)/.test(e.nom) && !DEUX_CHARGES.has(e.id) && !UNE_CHARGE_MALGRE_LE_NOM.has(e.id),
    ).map((e) => e.id);
    expect(nonClasses).toEqual([]);
  });
});

describe('programmes fournis : 3 séries, durée annoncée réaliste', () => {
  it('chaque exercice de force ou de gainage a 3 séries (mobilité exceptée)', () => {
    for (const p of PROGRAMMES_FOURNIS.filter((x) => x.id !== 'mobilite' && x.id !== 'etirements-dos-hanches'))
      for (const s of p.seances) for (const l of s.exercices) expect(l.series, `${p.id} ${l.exerciceId}`).toBe(3);
  });
  it('programmes de renforcement : exercices de la tier list S, A ou B seulement', () => {
    for (const p of PROGRAMMES_FOURNIS)
      for (const s of p.seances)
        for (const l of s.exercices) {
          const n = notation(PAR_ID.get(l.exerciceId) as Exercice);
          if (n) expect(['S', 'A', 'B'], `${p.id} ${l.exerciceId}`).toContain(n.tier);
        }
  });
  it('les supersets fournis réunissent deux groupes différents, sinon aucun muscle commun', () => {
    for (const p of PROGRAMMES_FOURNIS)
      for (const s of p.seances) {
        const groupes = new Map<string, Exercice[]>();
        for (const l of s.exercices) if (l.superset) groupes.set(l.superset, [...(groupes.get(l.superset) ?? []), PAR_ID.get(l.exerciceId) as Exercice]);
        for (const [cle, [a, b]] of groupes) {
          expect(b, `${s.id} ${cle}`).toBeDefined();
          if (a && b) expect(groupeMusculaire(a) !== groupeMusculaire(b) || sansMuscleCommun(a, b), `${s.id} ${cle}`).toBe(true);
        }
      }
  });
  it('deux exercices au plus par muscle ; chaque grand muscle au moins deux fois par semaine, push pull legs excepté (spec 014)', () => {
    for (const p of PROGRAMMES_FOURNIS) {
      expect(depassements(p, PAR_ID), p.id).toEqual([]);
      if (p.id === 'ppl') continue;
      const f = frequenceParMuscle(p, PAR_ID);
      if (f.size === 0) continue;
      for (const g of GRANDS_MUSCLES) expect(frequenceGroupe(f, g), `${p.id} ${g.join('/')}`).toBeGreaterThanOrEqual(2);
    }
  });
  it('durée annoncée à 10 minutes près de l’estimation de chaque séance', () => {
    for (const p of PROGRAMMES_FOURNIS)
      for (const s of p.seances) expect(Math.abs(dureeSeance(s, PAR_ID, REGLAGES_DEFAUT) - p.duree), `${p.id} ${s.nom}`).toBeLessThanOrEqual(10);
  });
});

describe('variantes avec charge', () => {
  it('chaque règle vise une déclinaison existante', () => {
    const ids = new Set(EXERCICES.flatMap((e) => (e.declinaisons ?? []).map((d) => d.id)));
    for (const id of Object.keys(VARIANTES_CHARGEES)) expect(ids.has(id), id).toBe(true);
  });
});

describe('noms courts du menu « Je fais »', () => {
  it('chaque exercice à variantes et chaque variante en a un, de 28 caractères au plus', () => {
    for (const e of EXERCICES.filter((x) => (x.declinaisons ?? []).length > 0))
      for (const id of [e.id, ...(e.declinaisons ?? []).map((d) => d.id)]) {
        const court = NOMS_COURTS[id];
        expect(court, id).toBeDefined();
        expect((court ?? '').length, id).toBeLessThanOrEqual(28);
      }
  });
});
