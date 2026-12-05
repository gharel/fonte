// Séance courte du jour (docs/specs/004-seance-courte.md).
import { describe, expect, it } from 'vitest';
import { PAR_ID } from '../../src/donnees/exercices';
import { PROGRAMMES_FOURNIS } from '../../src/donnees/programmes';
import { dureeSeance } from '../../src/domaine/generateur';
import { REGLAGES_DEFAUT, type SeanceModele } from '../../src/domaine/modele';
import { estPolyArticulaire } from '../../src/domaine/repos';
import { minutesProposees, raccourcirSeance } from '../../src/domaine/seance-courte';
import { groupeMusculaire, sansMuscleCommun } from '../../src/domaine/supersets';

const SOUPLESSE = new Set(['mobilite', 'etirements-dos-hanches']);
const seances = PROGRAMMES_FOURNIS.filter((p) => !SOUPLESSE.has(p.id)).flatMap((p) => p.seances.map((s) => ({ p, s })));
const ex = (id: string) => {
  const e = PAR_ID.get(id);
  if (!e) throw new Error(id);
  return e;
};

describe('séance courte', () => {
  it('temps proposés : 45, 30 et 20 min, seulement sous la durée complète', () => {
    expect(minutesProposees(60)).toEqual([45, 30, 20]);
    expect(minutesProposees(40)).toEqual([30, 20]);
    expect(minutesProposees(20)).toEqual([]);
  });

  it('sans effet quand le temps suffit', () => {
    for (const { s } of seances) {
      const complete = dureeSeance(s, PAR_ID, REGLAGES_DEFAUT);
      const r = raccourcirSeance(s, complete + 5, PAR_ID, REGLAGES_DEFAUT);
      expect(r.modele).toEqual(s);
      expect(r.retires).toEqual([]);
      expect(r.complete).toBe(complete);
    }
  });

  it('tient dans le temps choisi, garde l’ordre et les 3 séries, retire l’isolation avant les poly-articulaires', () => {
    for (const { p, s } of seances)
      for (const minutes of minutesProposees(dureeSeance(s, PAR_ID, REGLAGES_DEFAUT))) {
        const cas = `${p.id} ${s.nom} ${minutes}`;
        const r = raccourcirSeance(s, minutes, PAR_ID, REGLAGES_DEFAUT);
        expect(r.modele.exercices.length, cas).toBeGreaterThan(0);
        if (r.modele.exercices.length > 1) expect(r.minutes, cas).toBeLessThanOrEqual(minutes);
        expect(r.depasse, cas).toBe(r.minutes > minutes);
        expect(r.minutes, cas).toBe(dureeSeance(r.modele, PAR_ID, REGLAGES_DEFAUT));
        // Ordre d’origine conservé, un exercice apparié rejoignant son partenaire ; séries intactes.
        const cles = s.exercices.map((l) => l.cle);
        const gardees = r.modele.exercices.map((l) => l.cle);
        const tetes = r.modele.exercices.filter((l, i) => !l.superset || r.modele.exercices[i - 1]?.superset !== l.superset).map((l) => cles.indexOf(l.cle));
        expect(tetes, cas).toEqual([...tetes].sort((a, b) => a - b));
        for (const l of r.modele.exercices) expect(l.series, cas).toBe(s.exercices.find((x) => x.cle === l.cle)?.series);
        // Retirés = la différence, et aucun poly-articulaire retiré tant qu’une isolation reste.
        expect(r.retires.sort(), cas).toEqual(s.exercices.filter((l) => !gardees.includes(l.cle)).map((l) => l.cle).sort());
        const polyRetire = r.retires.some((c) => estPolyArticulaire(ex(s.exercices.find((l) => l.cle === c)?.exerciceId ?? '')));
        const isolationGardee = r.modele.exercices.some((l) => ex(l.exerciceId).type === 'force' && !estPolyArticulaire(ex(l.exerciceId)));
        expect(polyRetire && isolationGardee, cas).toBe(false);
        // Retour au calme retiré dès qu’il faut raccourcir.
        expect(r.modele.etirements, cas).toBe('aucun');
      }
  });

  it('supersets : deux groupes différents, ou aucun muscle commun, et jamais seul', () => {
    for (const { s } of seances)
      for (const minutes of [30, 20]) {
        const r = raccourcirSeance(s, minutes, PAR_ID, REGLAGES_DEFAUT);
        const lettres = new Map<string, string[]>();
        for (const l of r.modele.exercices) if (l.superset) lettres.set(l.superset, [...(lettres.get(l.superset) ?? []), l.cle]);
        for (const [lettre, cles] of lettres) {
          expect(cles.length, `${s.nom} ${lettre}`).toBeGreaterThanOrEqual(2);
          // Côte à côte, pour l’écran de séance.
          const indices = cles.map((c) => r.modele.exercices.findIndex((l) => l.cle === c));
          expect(Math.max(...indices) - Math.min(...indices), `${s.nom} ${lettre}`).toBe(cles.length - 1);
          const origine = cles.map((c) => s.exercices.find((l) => l.cle === c));
          const prevu = origine.every((l) => l?.superset && l.superset === origine[0]?.superset);
          const [a, b] = origine.map((l) => ex(l?.exerciceId ?? ''));
          if (!prevu && a && b) expect(groupeMusculaire(a) !== groupeMusculaire(b) || sansMuscleCommun(a, b), `${a.id} + ${b.id}`).toBe(true);
        }
      }
  });

  it('déterministe', () => {
    const s = PROGRAMMES_FOURNIS.find((p) => p.id === 'full-body')?.seances[0] as SeanceModele;
    expect(raccourcirSeance(s, 30, PAR_ID, REGLAGES_DEFAUT)).toEqual(raccourcirSeance(s, 30, PAR_ID, REGLAGES_DEFAUT));
  });
});
