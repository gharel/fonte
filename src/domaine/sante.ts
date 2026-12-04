// Compatibilité d’un exercice avec les problèmes de santé déclarés (ADR 0004).
import { PROBLEME_PAR_ID, type NiveauSante, type ProblemeSante, type RegleSante } from '../donnees/sante';
import type { ProblemeDeclare } from './modele';
import type { Exercice } from './types';

export interface AvisProbleme {
  probleme: ProblemeSante;
  niveau: NiveauSante;
  textes: string[];
}

export interface AvisSante {
  /** Niveau retenu : à éviter l’emporte sur à adapter, qui l’emporte sur à privilégier. */
  niveau: NiveauSante | null;
  /** Du plus grave au moins grave. */
  avis: AvisProbleme[];
}

const GRAVITE: Record<NiveauSante, number> = { privilegier: 0, adapter: 1, eviter: 2 };

export const LIBELLES_NIVEAU: Record<NiveauSante, string> = {
  privilegier: 'À privilégier',
  adapter: 'À adapter',
  eviter: 'À éviter',
};

function niveauRegle(regle: RegleSante, declare: ProblemeDeclare, durable: boolean): NiveauSante {
  if (declare.etat === 'en-cours' || durable) return regle.enCours ?? regle.niveau;
  // Problème ancien, à surveiller : « à éviter » devient « à adapter ».
  return regle.niveau === 'eviter' ? 'adapter' : regle.niveau;
}

export function avisSante(ex: Exercice, declares: readonly ProblemeDeclare[]): AvisSante {
  const etiquettes = new Set<string>([...ex.contraintes, ...ex.atouts]);
  const avis: AvisProbleme[] = [];
  for (const declare of declares) {
    const probleme = PROBLEME_PAR_ID.get(declare.id);
    if (!probleme) continue;
    let pire: NiveauSante | null = null;
    let textes: string[] = [];
    for (const regle of probleme.regles) {
      if (!etiquettes.has(regle.etiquette)) continue;
      const n = niveauRegle(regle, declare, probleme.durable === true);
      // Pour un même problème, seul le niveau le plus grave parle : jamais « à privilégier » et « à éviter » ensemble.
      if (pire === null || GRAVITE[n] > GRAVITE[pire]) {
        pire = n;
        textes = [];
      }
      if (n === pire) textes.push(regle.texte);
    }
    if (pire) avis.push({ probleme, niveau: pire, textes });
  }
  avis.sort((a, b) => GRAVITE[b.niveau] - GRAVITE[a.niveau]);
  return { niveau: avis[0]?.niveau ?? null, avis };
}

/** Exercice à remplacer d’office : « à éviter », ou « à adapter » pour un problème réglé sur « remplacer ». */
export function aRemplacer(ex: Exercice, declares: readonly ProblemeDeclare[]): boolean {
  return avisSante(ex, declares).avis.some((a) => {
    const d = declares.find((p) => p.id === a.probleme.id);
    return a.niveau === 'eviter' || (a.niveau === 'adapter' && d?.comportement === 'remplacer');
  });
}
