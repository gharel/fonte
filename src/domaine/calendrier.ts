// Semaines, mois et régularité (docs/PLAN.md § 10). Heure locale ; la semaine commence le lundi.

const JOUR = 86_400_000;

export function debutJour(t: number): number {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

export function debutSemaine(t: number): number {
  const d = new Date(debutJour(t));
  const decalage = (d.getDay() + 6) % 7;
  d.setDate(d.getDate() - decalage);
  return d.getTime();
}

export function ajouterJours(t: number, n: number): number {
  const d = new Date(t);
  d.setDate(d.getDate() + n);
  return d.getTime();
}

/** Les 7 jours de la semaine de t (lundi à dimanche). */
export function joursSemaine(t: number): number[] {
  const debut = debutSemaine(t);
  return Array.from({ length: 7 }, (_, i) => ajouterJours(debut, i));
}

/** Grille d’un mois : semaines complètes, du lundi au dimanche (jours hors du mois inclus). */
export function grilleMois(annee: number, mois: number): number[] {
  const premier = new Date(annee, mois, 1).getTime();
  const dernier = new Date(annee, mois + 1, 0).getTime();
  const debut = debutSemaine(premier);
  const fin = ajouterJours(debutSemaine(dernier), 6);
  const jours: number[] = [];
  for (let t = debut; t <= fin; t = ajouterJours(t, 1)) jours.push(t);
  return jours;
}

export const memeJour = (a: number, b: number): boolean => debutJour(a) === debutJour(b);

/** Séances comptées par semaine, sur les n dernières semaines (la plus ancienne d’abord, la courante en dernier). */
export function seancesParSemaine(dates: readonly number[], n: number, maintenant: number): { debut: number; nombre: number }[] {
  const courante = debutSemaine(maintenant);
  return Array.from({ length: n }, (_, i) => {
    const debut = ajouterJours(courante, -7 * (n - 1 - i));
    const fin = ajouterJours(debut, 7);
    return { debut, nombre: dates.filter((d) => d >= debut && d < fin).length };
  });
}

/**
 * Semaines tenues d’affilée : objectif atteint chaque semaine, en remontant depuis la semaine dernière
 * (la semaine courante compte si l’objectif y est déjà atteint).
 */
export function semainesTenues(dates: readonly number[], objectif: number, maintenant: number): number {
  if (objectif <= 0) return 0;
  const compte = (debut: number) => dates.filter((d) => d >= debut && d < ajouterJours(debut, 7)).length;
  let debut = debutSemaine(maintenant);
  let serie = compte(debut) >= objectif ? 1 : 0;
  for (let i = 0; i < 520; i++) {
    debut = ajouterJours(debut, -7);
    if (compte(debut) >= objectif) serie++;
    else break;
  }
  return serie;
}

export const NOMS_JOURS_COURTS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
export const NOMS_JOURS = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];

export function dateLongue(t: number): string {
  return new Date(t).toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
}

export function dateCourte(t: number): string {
  return new Date(t).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
}

export function moisAnnee(annee: number, mois: number): string {
  const t = new Date(annee, mois, 1).toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

export { JOUR };
