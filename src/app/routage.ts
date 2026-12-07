// Routage par ancre (#exercices/pompe) : le bouton Retour du système reste juste.
import type { NomIcone } from './icones';

export const ONGLETS = [
  { id: 'aujourdhui', nom: 'Aujourd’hui', icone: 'maison' },
  { id: 'exercices', nom: 'Exercices', icone: 'haltere' },
  { id: 'programmes', nom: 'Programmes', icone: 'programme' },
  { id: 'progres', nom: 'Progrès', icone: 'courbe' },
  { id: 'profil', nom: 'Profil', icone: 'personne' },
] as const satisfies readonly { id: string; nom: string; icone: NomIcone }[];

export type Onglet = (typeof ONGLETS)[number]['id'];

export type PageProfil = 'materiel' | 'sante' | 'reglages' | 'sauvegarde' | 'mannequins' | 'apropos' | 'methode' | 'sources';

export type Route =
  | { ecran: 'aujourdhui' }
  | { ecran: 'exercices'; id?: string }
  | { ecran: 'programmes'; id?: string; modifier?: boolean }
  | { ecran: 'progres'; vue?: 'historique' | 'exercices' | 'statistiques'; seance?: string; exercice?: string }
  | { ecran: 'profil'; page?: PageProfil }
  | { ecran: 'sante'; id: string }
  | { ecran: 'seance' }
  | { ecran: 'accueil' };

const PAGES: readonly PageProfil[] = ['materiel', 'sante', 'reglages', 'sauvegarde', 'mannequins', 'apropos', 'methode', 'sources'];

export function lireAncre(ancre: string): Route {
  const [tete = '', ...reste] = ancre.replace(/^#\/?/, '').split('/').map((p) => decodeURIComponent(p));
  const [a, b] = reste;
  switch (tete) {
    case 'exercices':
      return a ? { ecran: 'exercices', id: a } : { ecran: 'exercices' };
    case 'programmes':
      if (!a) return { ecran: 'programmes' };
      return b === 'modifier' ? { ecran: 'programmes', id: a, modifier: true } : { ecran: 'programmes', id: a };
    case 'progres':
      if (a === 'seance' && b) return { ecran: 'progres', seance: b };
      if (a === 'exercice' && b) return { ecran: 'progres', exercice: b };
      if (a === 'exercices' || a === 'statistiques' || a === 'historique') return { ecran: 'progres', vue: a };
      // Ancienne vue « Muscles », intégrée aux statistiques.
      if (a === 'muscles') return { ecran: 'progres', vue: 'statistiques' };
      return { ecran: 'progres' };
    case 'profil':
      return a && (PAGES as readonly string[]).includes(a) ? { ecran: 'profil', page: a as PageProfil } : { ecran: 'profil' };
    case 'sante':
      return a ? { ecran: 'sante', id: a } : { ecran: 'profil', page: 'sante' };
    case 'seance':
      return { ecran: 'seance' };
    case 'accueil':
      return { ecran: 'accueil' };
    default:
      return { ecran: 'aujourdhui' };
  }
}

/** Onglet allumé dans la navigation pour une route. */
export function ongletDe(r: Route): Onglet | null {
  switch (r.ecran) {
    case 'sante':
      return 'profil';
    case 'seance':
    case 'accueil':
      return null;
    default:
      return r.ecran;
  }
}

export const ancre = {
  exercice: (id: string) => `#exercices/${encodeURIComponent(id)}`,
  programme: (id: string) => `#programmes/${encodeURIComponent(id)}`,
  surMesure: '#programmes/sur-mesure',
  modifierProgramme: (id: string) => `#programmes/${encodeURIComponent(id)}/modifier`,
  seanceFaite: (id: string) => `#progres/seance/${encodeURIComponent(id)}`,
  progresExercice: (id: string) => `#progres/exercice/${encodeURIComponent(id)}`,
  sante: (id: string) => `#sante/${encodeURIComponent(id)}`,
  profil: (page?: PageProfil) => (page ? `#profil/${page}` : '#profil'),
};

export function aller(a: string): void {
  if (location.hash !== a) location.hash = a;
}
