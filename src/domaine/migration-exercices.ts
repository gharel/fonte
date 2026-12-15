// Migration des données de l’utilisateur vers la bibliothèque resserrée (spec 013) : chaque exercice retiré est
// remplacé par l’exercice gardé qui le reprend. Une série migrée garde l’ancien identifiant (exerciceOrigine).
import type { ElementGuide, MannequinRetouche, NotePerso, Programme, Seance, Serie } from './modele';
import { numeroter } from './modele';

/** Ancien identifiant → identifiant gardé. */
export type TableRetires = Readonly<Record<string, { vers: string }>>;

export interface DonneesMigrables {
  programmes: Programme[];
  seances: Seance[];
  series: Serie[];
  notesPerso: NotePerso[];
  mannequins?: MannequinRetouche[];
}

const versDe = (table: TableRetires, id: string): string => (Object.hasOwn(table, id) ? (table[id]?.vers ?? id) : id);

export function migrerProgramme(p: Programme, table: TableRetires): Programme {
  return { ...p, seances: p.seances.map((s) => ({ ...s, exercices: s.exercices.map((l) => ({ ...l, exerciceId: versDe(table, l.exerciceId) })) })) };
}

function migrerGuide(g: ElementGuide, table: TableRetires): ElementGuide {
  return { ...g, exerciceId: versDe(table, g.exerciceId) };
}

export function migrerSeance(s: Seance, table: TableRetires): Seance {
  return {
    ...s,
    lignes: s.lignes.map((l) => {
      const ligne = { ...l, exerciceId: versDe(table, l.exerciceId) };
      if (l.remplaceDe !== undefined) ligne.remplaceDe = versDe(table, l.remplaceDe);
      return ligne;
    }),
    echauffement: s.echauffement.map((g) => migrerGuide(g, table)),
    retour: s.retour.map((g) => migrerGuide(g, table)),
  };
}

export function migrerSerie(s: Serie, table: TableRetires): Serie {
  const vers = versDe(table, s.exerciceId);
  return vers === s.exerciceId ? s : { ...s, exerciceId: vers, exerciceOrigine: s.exerciceOrigine ?? s.exerciceId };
}

/** Vrai si l’objet cite un exercice retiré : sert à ne réécrire que ce qui change. */
export const citeUnRetire = (x: unknown, table: TableRetires): boolean => {
  const texte = JSON.stringify(x);
  return Object.keys(table).some((id) => texte.includes(`"${id}"`));
};

export function migrerDonnees<T extends DonneesMigrables>(d: T, table: TableRetires): T {
  const garde = (id: string) => !Object.hasOwn(table, id);
  const sortie: T = {
    ...d,
    programmes: numeroter(d.programmes.map((p) => migrerProgramme(p, table)), (p) => p.creeLe ?? 0),
    seances: numeroter(d.seances.map((s) => migrerSeance(s, table)), (s) => s.debut),
    series: d.series.map((s) => migrerSerie(s, table)),
    notesPerso: d.notesPerso.filter((n) => garde(n.exerciceId)),
  };
  if (d.mannequins) sortie.mannequins = d.mannequins.filter((m) => garde(m.exerciceId));
  return sortie;
}
