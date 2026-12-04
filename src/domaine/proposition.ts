// Programme proposé à la fin de l’accueil (docs/PLAN.md § 8.1) : matériel, santé, objectif, niveau et rythme.
import type { Profil, Programme } from './modele';
import type { Contexte } from './recherche';
import { pointsDuProgramme } from './remplacements';
import type { Exercice } from './types';

export interface Proposition {
  programme: Programme;
  score: number;
  /** Exercices sans le matériel voulu : la copie adaptée les remplace. */
  manquants: number;
  raisons: string[];
}

const DOS = new Set(['lombalgie', 'sciatique']);

/** Programmes fournis classés du plus adapté au moins adapté (déterministe). */
export function proposerProgrammes(
  programmes: readonly Programme[],
  profil: Pick<Profil, 'objectif' | 'niveau' | 'seancesParSemaine' | 'sante' | 'materiel'>,
  parId: ReadonlyMap<string, Exercice>,
  ctx: Contexte,
): Proposition[] {
  const sante = new Set(profil.sante.map((d) => d.id));
  const a = (m: Profil['materiel'][number]) => profil.materiel.includes(m);
  return programmes
    .filter((p) => p.origine === 'fourni')
    .map((p) => {
      const { manquants, sante: aEviter } = pointsDuProgramme(p, parId, ctx);
      const raisons: string[] = [];
      let score = 0;
      const total = p.seances.reduce((n, s) => n + s.exercices.length, 0) || 1;
      // Matériel : un programme presque entièrement faisable passe devant.
      score -= (manquants / total) * 6;
      if (manquants === 0) raisons.push('Faisable avec votre matériel');
      score -= (aEviter / total) * 4;
      // Niveau : un cran au-dessus reste possible, deux non.
      const ecart = p.niveau - profil.niveau;
      score -= ecart > 0 ? ecart * 2.5 : -ecart * 0.8;
      if (ecart === 0) raisons.push('À votre niveau');
      // Rythme.
      score -= Math.abs(p.parSemaine - profil.seancesParSemaine) * 0.6;
      if (p.parSemaine === profil.seancesParSemaine) raisons.push(`${p.parSemaine} séances par semaine, comme prévu`);
      // Objectif et santé.
      if (p.id === 'mobilite') {
        if (profil.objectif === 'mobilite') {
          score += 5;
          raisons.push('Pour la mobilité');
        } else score -= 4;
      }
      if (p.id === 'dos-solide' && [...sante].some((x) => DOS.has(x))) {
        score += 4;
        raisons.push('Pensé pour le dos');
      }
      if (p.id === 'senior') {
        if (sante.has('senior')) {
          score += 5;
          raisons.push('Pensé pour 65 ans et plus');
        } else score -= 2;
      }
      if (profil.objectif === 'force' && (p.id === 'haut-bas' || p.id === 'halteres-banc' || p.id === 'kettlebell')) score += 1;
      if (profil.objectif === 'muscle' && (p.id === 'haut-bas' || p.id === 'halteres-banc' || p.id === 'elastiques' || p.id === 'poids-du-corps')) score += 1;
      // Matériel spécifique possédé : le programme qui l’exploite.
      if (p.id === 'kettlebell' && a('kettlebell')) score += 1.5;
      if (p.id === 'elastiques' && a('elastique') && !a('halteres')) score += 1.5;
      if (p.id === 'calisthenie' && a('barre-traction') && (a('anneaux') || a('barres-dips'))) score += 1;
      if (p.id === 'halteres-banc' && a('halteres') && a('banc')) score += 1.5;
      if (p.id === 'decouverte' && profil.materiel.length === 0) score += 1.5;
      // Express : un dépannage pour les jours pressés, rarement un premier programme.
      if (p.id === 'express') score -= 1;
      return { programme: p, score: Math.round(score * 100) / 100, manquants, raisons };
    })
    .sort((x, y) => y.score - x.score || x.programme.id.localeCompare(y.programme.id));
}
