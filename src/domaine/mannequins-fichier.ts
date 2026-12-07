// Fichier des mannequins retouchés (spec 012) : lu par outils/photos/mannequin.py et generer.py (--retouches).
import { mannequinValide, type Mannequin } from './mannequin';
import type { MannequinRetouche } from './modele';

export interface FichierMannequins {
  application: 'fonte';
  type: 'mannequins-retouches';
  version: 1;
  date: string;
  mannequins: { exercice: string; nom: string; date: string; mannequin: Mannequin }[];
}

export function fichierMannequins(liste: Iterable<MannequinRetouche>, noms: (id: string) => string, date = new Date()): FichierMannequins {
  return {
    application: 'fonte',
    type: 'mannequins-retouches',
    version: 1,
    date: date.toISOString(),
    mannequins: [...liste].sort((a, b) => a.exerciceId.localeCompare(b.exerciceId)).map((m) => ({ exercice: m.exerciceId, nom: noms(m.exerciceId), date: m.date, mannequin: m.mannequin })),
  };
}

/** Lit un fichier exporté : les mannequins d’exercices connus et valides ; erreur si ce n’est pas un export de Fonte. */
export function lireFichierMannequins(texte: string, exercices: ReadonlySet<string>): MannequinRetouche[] {
  const f = JSON.parse(texte) as Partial<FichierMannequins>;
  if (f.application !== 'fonte' || f.type !== 'mannequins-retouches' || f.version !== 1 || !Array.isArray(f.mannequins)) throw new Error('fichier');
  return f.mannequins
    .filter((m) => m && typeof m.exercice === 'string' && exercices.has(m.exercice) && mannequinValide(m.mannequin))
    .map((m) => ({ exerciceId: m.exercice, mannequin: m.mannequin, date: typeof m.date === 'string' ? m.date : new Date().toISOString() }));
}
