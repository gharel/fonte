// Données de l’utilisateur (IndexedDB) et programmes. Référence : docs/PLAN.md § 8, § 9, § 11, § 12.
import type { Mannequin } from './mannequin';
import type { Materiel } from './types';

export type EtatProbleme = 'en-cours' | 'ancien';
export type Comportement = 'avertir' | 'remplacer';

export interface ProblemeDeclare {
  id: string;
  etat: EtatProbleme;
  comportement: Comportement;
}

export type Objectif = 'muscle' | 'force' | 'forme' | 'mobilite';

export interface Reglages {
  unite: 'kg' | 'lb';
  /** Repos par défaut, en secondes [19a] [19b]. */
  reposPoly: number;
  reposIsolation: number;
  reposGainage: number;
  reposSuperset: number;
  minuteurAuto: boolean;
  son: boolean;
  /** Volume du son, de 0 à 1. */
  volume: number;
  vibration: boolean;
  notification: boolean;
  ecranAllume: boolean;
  echauffementAuto: boolean;
  etirementsAuto: boolean;
  effort: 'rir' | 'rpe';
  silhouette: 'homme' | 'femme';
}

export interface Profil {
  id: 'profil';
  materiel: Materiel[];
  /** Plus petit palier de charge, en kg (haltères réglables : 2 kg par défaut). */
  pasCharge: number;
  /** Résistances d’élastiques possédées, de la plus légère à la plus lourde. */
  elastiques: string[];
  sante: ProblemeDeclare[];
  objectif: Objectif;
  niveau: 1 | 2 | 3;
  seancesParSemaine: number;
  /** Poids du corps en kg, facultatif : sert seulement au tonnage des exercices au poids du corps [48a]. */
  poidsCorps?: number;
  reglages: Reglages;
  accueilFait: boolean;
  programmeActif?: string;
  /** Prochaine séance du programme actif (indice dans sa liste). */
  prochaineSeance?: number;
  derniereSauvegarde?: number;
}

export type RegleProgression = 'double' | 'variante' | 'elastique' | 'duree' | 'aucune';

export interface ExerciceModele {
  /** Identifiant de la ligne dans la séance (deux lignes peuvent viser le même exercice). */
  cle: string;
  exerciceId: string;
  series: number;
  /** Répétitions, ou secondes si l’exercice se mesure en durée. */
  repetitions: [number, number];
  rir: number;
  /** Repos en secondes ; sinon le défaut des réglages. */
  repos?: number;
  /** Lettre de superset : les lignes qui la partagent s’enchaînent. */
  superset?: string;
  progression: RegleProgression;
}

export interface SeanceModele {
  id: string;
  nom: string;
  exercices: ExerciceModele[];
  echauffement: 'auto' | 'aucun';
  etirements: 'auto' | 'aucun';
}

export interface Programme {
  id: string;
  nom: string;
  description: string;
  origine: 'fourni' | 'perso';
  seances: SeanceModele[];
  parSemaine: number;
  /** Durée indicative d’une séance, en minutes. */
  duree: number;
  niveau: 1 | 2 | 3;
  /** Matériel attendu, en clair. */
  materielTexte: string;
  sources: string[];
  /** Programme fourni dont celui-ci est la copie. */
  modele?: string;
  creeLe?: number;
}

export type Phase = 'echauffement' | 'exercices' | 'retour' | 'bilan';

export interface LigneSeance extends ExerciceModele {
  /** Exercice prévu au départ, quand il a été remplacé. */
  remplaceDe?: string;
  note?: string;
}

export interface ElementGuide {
  exerciceId: string;
  /** Secondes si l’exercice se mesure en durée, sinon répétitions. */
  quantite: number;
}

export interface Seance {
  id: string;
  nom: string;
  programmeId?: string;
  modeleId?: string;
  debut: number;
  fin?: number;
  etat: 'en-cours' | 'finie';
  phase: Phase;
  lignes: LigneSeance[];
  echauffement: ElementGuide[];
  retour: ElementGuide[];
  /** Ligne affichée pendant la phase « exercices ». */
  courante: number;
  /** Heure de fin du repos en cours (ms), s’il y en a un. */
  finRepos?: number;
  dureeRepos?: number;
  notes: string;
  ressenti?: 'facile' | 'juste' | 'dur';
  douleur?: { niveau: number; lieu: string };
}

export type TypeSerie = 'echauffement' | 'travail' | 'degressive';

export interface Serie {
  id: string;
  seanceId: string;
  cle: string;
  exerciceId: string;
  /** Exercice retiré de la bibliothèque sur lequel la série a été faite (spec 013). */
  exerciceOrigine?: string;
  /** Déclinaison faite à la place de l’exercice (variante), pour sa charge et son historique. */
  variante?: string;
  ordre: number;
  type: TypeSerie;
  charge?: number;
  repetitions?: number;
  duree?: number;
  rir?: number;
  cote?: 'gauche' | 'droite';
  faite: boolean;
  horodatage: number;
}

export interface NotePerso {
  exerciceId: string;
  note: number;
}

/** Mannequin de pose retouché dans la fiche d’un exercice (spec 012). */
export interface MannequinRetouche {
  exerciceId: string;
  mannequin: Mannequin;
  /** Date de la retouche, ISO. */
  date: string;
}

export const REGLAGES_DEFAUT: Reglages = {
  unite: 'kg',
  reposPoly: 150,
  reposIsolation: 90,
  reposGainage: 60,
  reposSuperset: 90,
  minuteurAuto: true,
  son: true,
  volume: 0.6,
  vibration: true,
  notification: false,
  ecranAllume: true,
  echauffementAuto: true,
  etirementsAuto: true,
  effort: 'rir',
  silhouette: 'homme',
};

export function profilDefaut(): Profil {
  return {
    id: 'profil',
    materiel: [],
    pasCharge: 2,
    elastiques: ['Légère', 'Moyenne', 'Forte'],
    sante: [],
    objectif: 'forme',
    niveau: 1,
    seancesParSemaine: 2,
    reglages: { ...REGLAGES_DEFAUT },
    accueilFait: false,
  };
}

export function nouvelId(): string {
  return globalThis.crypto.randomUUID();
}
