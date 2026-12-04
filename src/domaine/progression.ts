// Suggestion de la séance suivante selon la règle de progression (docs/PLAN.md § 8.2).
import type { ExerciceModele, Serie } from './modele';
import type { Exercice } from './types';

export interface Suggestion {
  /** Charge proposée (kg), si l’exercice est chargé et qu’on la connaît. */
  charge?: number;
  /** Répétitions, ou secondes pour un exercice en durée. */
  quantite: number;
  /** Variante plus difficile proposée à la place. */
  variante?: string;
  /** Phrase courte qui explique la proposition, ou null s’il n’y a rien de neuf. */
  message: string | null;
}

const quantiteDe = (s: Serie, ex: Exercice) => (ex.mesure === 'duree' ? (s.duree ?? 0) : (s.repetitions ?? 0));

/** Séries de travail validées de la dernière séance où l’exercice a été fait. */
export function dernieresSeries(series: readonly Serie[], exerciceId: string): Serie[] {
  const faites = series.filter((s) => s.exerciceId === exerciceId && s.faite && s.type === 'travail');
  if (faites.length === 0) return [];
  const derniere = faites.reduce((a, b) => (b.horodatage > a.horodatage ? b : a)).seanceId;
  return faites.filter((s) => s.seanceId === derniere).sort((a, b) => a.ordre - b.ordre);
}

export function suggerer(ligne: ExerciceModele, ex: Exercice, precedentes: readonly Serie[], pas: number): Suggestion {
  const [bas, haut] = ligne.repetitions;
  if (precedentes.length === 0) return { quantite: bas, message: null };

  const quantites = precedentes.map((s) => quantiteDe(s, ex));
  const charges = precedentes.map((s) => s.charge).filter((c): c is number => c !== undefined);
  const charge = charges.length ? Math.max(...charges) : undefined;
  const assez = precedentes.length >= ligne.series;
  const toutesEnHaut = assez && quantites.every((q) => q >= haut);
  const auRir = precedentes.every((s) => s.rir === undefined || s.rir >= ligne.rir);
  const plusFaible = Math.min(...quantites);
  const avecCharge = (s: Suggestion): Suggestion => (charge === undefined ? s : { ...s, charge });

  switch (ligne.progression) {
    case 'double': {
      if (toutesEnHaut && auRir && charge !== undefined) {
        const suivante = Math.round((charge + pas) * 100) / 100;
        return { charge: suivante, quantite: bas, message: `Toutes les séries au haut de la fourchette : passez à ${String(suivante).replace('.', ',')} kg.` };
      }
      return avecCharge({ quantite: Math.min(haut, Math.max(bas, plusFaible + 1)), message: null });
    }
    case 'variante': {
      const variante = ex.plusDifficile[0];
      if (toutesEnHaut && variante)
        return avecCharge({ quantite: bas, variante, message: 'Toutes les séries au haut de la fourchette : essayez la variante plus difficile.' });
      return avecCharge({ quantite: Math.min(haut, Math.max(bas, plusFaible + 1)), message: null });
    }
    case 'elastique': {
      if (toutesEnHaut) return { quantite: bas, message: 'Toutes les séries au haut de la fourchette : prenez l’élastique suivant.' };
      return { quantite: Math.min(haut, Math.max(bas, plusFaible + 1)), message: null };
    }
    case 'duree': {
      const plafond = Math.max(haut, 60);
      const variante = ex.plusDifficile[0];
      if (assez && plusFaible >= plafond && variante)
        return { quantite: bas, variante, message: 'Tenue de 60 s atteinte : passez à la variante plus difficile.' };
      const cible = Math.min(plafond, Math.max(bas, plusFaible + 5));
      return avecCharge({ quantite: cible, message: cible > plusFaible ? `+${cible - plusFaible} s par rapport à la dernière fois.` : null });
    }
    case 'aucune':
      return avecCharge({ quantite: Math.max(bas, Math.min(haut, plusFaible)), message: null });
  }
}

/** Règle par défaut selon l’exercice. */
export function regleParDefaut(ex: Exercice): ExerciceModele['progression'] {
  if (ex.type !== 'force' && ex.type !== 'gainage') return 'aucune';
  if (ex.mesure === 'duree') return 'duree';
  if (ex.charge === 'elastique') return 'elastique';
  if (ex.charge === 'corps') return 'variante';
  return 'double';
}
