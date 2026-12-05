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
      // Objectif et santé : la mobilité et les étirements complètent un programme de renforcement.
      const souple = p.id === 'mobilite' || p.id === 'etirements-dos-hanches';
      if (souple) {
        if (profil.objectif === 'mobilite') {
          score += p.id === 'mobilite' ? 5 : 4;
          raisons.push('Pour la mobilité');
        } else score -= 8;
      }
      if (p.id === 'etirements-dos-hanches' && [...sante].some((x) => DOS.has(x))) {
        score += 3;
        raisons.push('Pensé pour le dos et les hanches');
      }
      if (profil.objectif === 'forme' && p.id === 'full-body') score += 1;
      if ((profil.objectif === 'muscle' || profil.objectif === 'force') && (p.id === 'half-body' || p.id === 'ppl')) score += 1;
      // Matériel spécifique possédé : le programme qui l’exploite.
      if (p.id === 'calisthenie' && profil.niveau >= 2 && a('barre-traction') && (a('barres-dips') || a('anneaux'))) score += 1.5;
      if ((p.id === 'full-body' || p.id === 'half-body') && a('halteres') && a('banc')) score += 1;
      // Le plus simple d’abord quand rien ne départage : une séance, tout le corps.
      if (p.id === 'full-body') score += 0.5;
      return { programme: p, score: Math.round(score * 100) / 100, manquants, raisons };
    })
    .sort((x, y) => y.score - x.score || x.programme.id.localeCompare(y.programme.id));
}
