// Programme sur mesure (docs/specs/003-programme-sur-mesure.md).
// Volume [15] [16] [51] ; fréquence [16] [17] ; charges [18a] [18b] ; repos [19a] [19b] ; temps et supersets [23] [51] ;
// split ou corps entier [49] ; types selon l’expérience [50] ; deux exercices par muscle (spec 014).
import { EXERCICES_PAR_MUSCLE, frequenceParMuscle, scoreFrequence } from './frequence';
import { LIBELLES_MUSCLE } from './libelles';
import { faisable, faisableOuVariante, texteMateriel, varianteAFaire } from './materiel';
import type { ExerciceModele, Programme, Reglages, SeanceModele } from './modele';
import { notation } from './notation';
import { regleParDefaut } from './progression';
import type { Contexte } from './recherche';
import { reposConseille } from './repos';
import { aRemplacer } from './sante';
import { apparier, GROUPE_DU_MUSCLE, groupeMusculaire } from './supersets';
import { dureeLongue, pluriel } from './texte';
import type { Exercice, Materiel, Mouvement, Muscle } from './types';
import { volumeHebdo } from './volume';

export type TypeProgramme = 'full' | 'half' | 'ppl' | 'split';
export type StyleCharges = 'lourdes' | 'legeres';

export const TYPES_PROGRAMME: TypeProgramme[] = ['full', 'half', 'ppl', 'split'];

export const LIBELLES_TYPE_PROGRAMME: Record<TypeProgramme, string> = {
  full: 'Corps entier',
  half: 'Haut et bas du corps',
  ppl: 'Pousser, tirer, jambes',
  split: 'Split',
};

export const DETAILS_TYPE_PROGRAMME: Record<TypeProgramme, string> = {
  full: 'Tout le corps à chaque séance, en alternant deux séances A et B.',
  half: 'Une séance pour le haut du corps, une pour le bas.',
  ppl: 'Pectoraux, épaules et triceps ; dos et biceps ; jambes.',
  split: 'Un ou deux groupes musculaires par séance, chacun une fois par semaine.',
};

/** Le type avec son article, dans une phrase. */
const DANS_PHRASE: Record<TypeProgramme, string> = { full: 'le corps entier', half: 'le haut/bas', ppl: 'le PPL', split: 'le split' };
const APRES_DE: Record<TypeProgramme, string> = { full: 'du corps entier', half: 'du haut/bas', ppl: 'du PPL', split: 'du split' };

export const FOURCHETTES: Record<StyleCharges, [number, number]> = { lourdes: [6, 12], legeres: [12, 20] };
export const MINUTES_POSSIBLES = [20, 30, 45, 60, 75, 90] as const;
const SEANCES_MINIMUM: Record<TypeProgramme, number> = { full: 1, half: 2, ppl: 3, split: 4 };

/** Séries par semaine visées [15] [16] ; repère minimal de 4 pour les abdominaux [23]. */
export const CIBLES_VOLUME: ReadonlyMap<Muscle, number> = new Map<Muscle, number>([
  ['pectoraux', 10],
  ['grand-dorsal', 10],
  ['deltoide-lateral', 10],
  ['quadriceps', 10],
  ['ischio-jambiers', 10],
  ['fessiers', 10],
  ['biceps', 10],
  ['triceps', 10],
  ['mollets', 6],
  ['deltoide-posterieur', 6],
  ['abdominaux', 4],
]);

export interface Demande {
  niveau: 1 | 2 | 3;
  seances: number;
  minutes: number;
  charges: StyleCharges;
  type: TypeProgramme;
}

/**
 * Raison pour laquelle un type n’est pas ouvert, ou null s’il l’est : corps entier et haut/bas pour tous,
 * PPL dès l’intermédiaire, split pour les avancés [50].
 */
export function raisonIndisponible(type: TypeProgramme, niveau: 1 | 2 | 3, seances: number): string | null {
  const min = SEANCES_MINIMUM[type];
  if (seances < min) return `À partir de ${min} séances par semaine`;
  if (type === 'ppl' && niveau < 2) return 'Dès 6 mois de pratique régulière';
  if (type === 'split' && niveau < 3) return 'Pour les pratiquants avancés';
  return null;
}

// ---------------------------------------------------------------------------
// Blocs : un muscle cible (premier muscle principal de l’exercice) et des schémas de mouvement.

type CleBloc =
  | 'squat'
  | 'fente'
  | 'charniere'
  | 'pont'
  | 'curlJambe'
  | 'pecs'
  | 'pecsComplement'
  | 'developpe'
  | 'lateral'
  | 'tirageVertical'
  | 'tirageHorizontal'
  | 'arriere'
  | 'biceps'
  | 'triceps'
  | 'mollets'
  | 'abdos';

interface Bloc {
  muscles: Muscle[];
  mouvements: Mouvement[];
  tronc?: true;
}

const BLOCS: Record<CleBloc, Bloc> = {
  squat: { muscles: ['quadriceps'], mouvements: ['squat'] },
  fente: { muscles: ['quadriceps', 'fessiers'], mouvements: ['fente'] },
  charniere: { muscles: ['ischio-jambiers', 'fessiers'], mouvements: ['charniere'] },
  pont: { muscles: ['fessiers'], mouvements: ['pont'] },
  curlJambe: { muscles: ['ischio-jambiers'], mouvements: ['isolation-jambes'] },
  pecs: { muscles: ['pectoraux'], mouvements: ['pousser-horizontal', 'pousser-vertical'] },
  pecsComplement: { muscles: ['pectoraux'], mouvements: ['pousser-horizontal', 'pousser-vertical', 'isolation-bras'] },
  developpe: { muscles: ['deltoide-anterieur'], mouvements: ['pousser-vertical'] },
  lateral: { muscles: ['deltoide-lateral'], mouvements: ['isolation-epaules', 'tirer-vertical'] },
  tirageVertical: { muscles: ['grand-dorsal'], mouvements: ['tirer-vertical'] },
  tirageHorizontal: { muscles: ['grand-dorsal', 'haut-du-dos'], mouvements: ['tirer-horizontal'] },
  arriere: { muscles: ['deltoide-posterieur'], mouvements: ['isolation-epaules', 'tirer-horizontal'] },
  biceps: { muscles: ['biceps'], mouvements: ['isolation-bras'] },
  triceps: { muscles: ['triceps'], mouvements: ['isolation-bras', 'pousser-horizontal', 'pousser-vertical'] },
  mollets: { muscles: ['mollets'], mouvements: ['mollets'] },
  abdos: { muscles: ['abdominaux', 'obliques'], mouvements: ['tronc-flexion', 'gainage', 'tronc-rotation'], tronc: true },
};

/** Blocs à ajouter quand un muscle manque de volume, du plus utile au moins utile. */
const BLOCS_AJOUT: ReadonlyMap<Muscle, CleBloc[]> = new Map<Muscle, CleBloc[]>([
  ['pectoraux', ['pecsComplement']],
  ['grand-dorsal', ['tirageVertical', 'tirageHorizontal']],
  ['deltoide-lateral', ['lateral']],
  ['quadriceps', ['fente', 'squat']],
  ['ischio-jambiers', ['curlJambe', 'charniere']],
  ['fessiers', ['pont', 'fente']],
  ['biceps', ['biceps']],
  ['triceps', ['triceps']],
  ['mollets', ['mollets']],
  ['deltoide-posterieur', ['arriere']],
  ['abdominaux', ['abdos']],
]);

/** 1 = base (gardée), 2 = complément (retirée si le volume est atteint), 3 = option (la première retirée faute de temps). */
type Priorite = 1 | 2 | 3;
type Gabarit = { nom: string; blocs: [CleBloc, Priorite][] };

const HAUT_A: [CleBloc, Priorite][] = [['pecs', 1], ['tirageHorizontal', 1], ['developpe', 2], ['tirageVertical', 1], ['lateral', 2], ['triceps', 2], ['biceps', 2], ['arriere', 3]];
const HAUT_B: [CleBloc, Priorite][] = [['pecs', 1], ['tirageVertical', 1], ['pecsComplement', 2], ['tirageHorizontal', 1], ['lateral', 2], ['triceps', 2], ['biceps', 2], ['arriere', 3]];
const BAS_A: [CleBloc, Priorite][] = [['squat', 1], ['charniere', 1], ['fente', 2], ['pont', 2], ['curlJambe', 2], ['mollets', 2], ['abdos', 3]];
const BAS_B: [CleBloc, Priorite][] = [['fente', 1], ['pont', 1], ['curlJambe', 1], ['squat', 2], ['charniere', 2], ['mollets', 2], ['abdos', 3]];
const POUSSER: [CleBloc, Priorite][] = [['pecs', 1], ['developpe', 1], ['pecsComplement', 2], ['lateral', 1], ['triceps', 1], ['lateral', 3], ['triceps', 3]];
const TIRER: [CleBloc, Priorite][] = [['tirageVertical', 1], ['tirageHorizontal', 1], ['tirageVertical', 2], ['arriere', 2], ['biceps', 1], ['biceps', 3]];
const JAMBES: [CleBloc, Priorite][] = [['squat', 1], ['charniere', 1], ['fente', 2], ['curlJambe', 2], ['pont', 2], ['mollets', 2], ['abdos', 3]];

function gabarits(type: TypeProgramme, seances: number): Gabarit[] {
  switch (type) {
    case 'full': {
      const a: [CleBloc, Priorite][] = [['squat', 1], ['pecs', 1], ['tirageHorizontal', 1], ['charniere', 1], ['lateral', 2], ['triceps', 2], ['biceps', 2], ['mollets', 3], ['abdos', 3]];
      const b: [CleBloc, Priorite][] = [['fente', 1], ['pecs', 1], ['tirageVertical', 1], ['pont', 1], ['curlJambe', 2], ['lateral', 2], ['triceps', 2], ['biceps', 2], ['arriere', 3], ['abdos', 3]];
      if (seances === 1) return [{ nom: 'Corps entier', blocs: [...a.slice(0, 4), ['tirageVertical', 2], ['pont', 2], ...a.slice(4)] }];
      return [{ nom: 'Corps entier A', blocs: a }, { nom: 'Corps entier B', blocs: b }];
    }
    case 'half':
      if (seances < 4) return [{ nom: 'Haut du corps', blocs: HAUT_A }, { nom: 'Bas du corps', blocs: BAS_A }];
      return [
        { nom: 'Haut A', blocs: HAUT_A },
        { nom: 'Bas A', blocs: BAS_A },
        { nom: 'Haut B', blocs: HAUT_B },
        { nom: 'Bas B', blocs: BAS_B },
      ];
    case 'ppl':
      if (seances >= 6)
        return [
          { nom: 'Pousser A', blocs: POUSSER },
          { nom: 'Tirer A', blocs: TIRER },
          { nom: 'Jambes A', blocs: JAMBES },
          { nom: 'Pousser B', blocs: POUSSER },
          { nom: 'Tirer B', blocs: TIRER },
          { nom: 'Jambes B', blocs: JAMBES },
        ];
      return [{ nom: 'Pousser', blocs: POUSSER }, { nom: 'Tirer', blocs: TIRER }, { nom: 'Jambes', blocs: JAMBES }];
    case 'split':
      if (seances < 5)
        return [
          { nom: 'Poitrine et triceps', blocs: [['pecs', 1], ['pecs', 1], ['pecsComplement', 2], ['triceps', 1], ['triceps', 2]] },
          { nom: 'Dos et biceps', blocs: [['tirageVertical', 1], ['tirageHorizontal', 1], ['tirageVertical', 2], ['biceps', 1], ['biceps', 2]] },
          { nom: 'Jambes', blocs: JAMBES },
          { nom: 'Épaules et abdominaux', blocs: [['developpe', 1], ['lateral', 1], ['lateral', 2], ['arriere', 2], ['abdos', 2]] },
        ];
      return [
        { nom: 'Poitrine', blocs: [['pecs', 1], ['pecs', 1], ['pecsComplement', 2], ['pecsComplement', 3], ['abdos', 3]] },
        { nom: 'Dos', blocs: [['tirageVertical', 1], ['tirageHorizontal', 1], ['tirageVertical', 2], ['tirageHorizontal', 2], ['arriere', 2]] },
        { nom: 'Jambes', blocs: JAMBES },
        { nom: 'Épaules', blocs: [['developpe', 1], ['lateral', 1], ['lateral', 1], ['arriere', 2], ['lateral', 3], ['abdos', 3]] },
        { nom: 'Bras', blocs: [['biceps', 1], ['triceps', 1], ['biceps', 1], ['triceps', 1], ['biceps', 2], ['triceps', 2]] },
      ];
  }
}

// ---------------------------------------------------------------------------
// Choix des exercices.

/** Blocs de repli quand aucun exercice ne convient (matériel) : même muscle, autre schéma. */
const REPLIS: Partial<Record<CleBloc, CleBloc[]>> = {
  tirageVertical: ['tirageHorizontal'],
  tirageHorizontal: ['tirageVertical'],
  squat: ['fente'],
  fente: ['squat'],
  charniere: ['curlJambe', 'pont'],
  curlJambe: ['charniere'],
  pont: ['charniere'],
  pecs: ['pecsComplement'],
  developpe: ['lateral'],
};

interface Candidat {
  ex: Exercice;
  /** Note de la tier list, un niveau au-dessus pénalisé, charges lourdes : avantage aux exercices chargés. */
  cle: number;
}

/** Exercices possibles pour un bloc, du meilleur au moins bon ; le tier D seulement s’il n’y a rien d’autre. */
function candidats(bloc: Bloc, tous: readonly Exercice[], ctx: Contexte, demande: Pick<Demande, 'niveau' | 'charges'>): Candidat[] {
  const liste = tous
    .filter((ex) => {
      const cible = ex.muscles.principaux[0];
      if (!cible || !bloc.muscles.includes(cible) || !bloc.mouvements.includes(ex.mouvement)) return false;
      if (bloc.tronc ? ex.type !== 'force' && ex.type !== 'gainage' : ex.type !== 'force' || ex.mesure !== 'repetitions') return false;
      return ex.niveau <= demande.niveau + 1 && faisableOuVariante(ex, ctx.materiel) && !aRemplacer(ex, ctx.sante);
    })
    .map((ex) => {
      const n = notation(ex, ctx.notesPerso.get(ex.id));
      const cle = (n?.score ?? 5) - 1.5 * Math.max(0, ex.niveau - demande.niveau) + (demande.charges === 'lourdes' && ex.charge === 'externe' ? 0.6 : 0);
      return { ex, cle, d: n?.tier === 'D' };
    })
    .sort((a, b) => b.cle - a.cle || a.ex.id.localeCompare(b.ex.id));
  const sansD = liste.filter((c) => !c.d);
  return (sansD.length ? sansD : liste).map(({ ex, cle }) => ({ ex, cle }));
}

interface Ligne {
  bloc: CleBloc;
  priorite: Priorite;
  ex: Exercice;
  /** Rang d’origine dans la séance : poly-articulaires d’abord. */
  ordre: number;
}

interface SeanceTravail {
  nom: string;
  lignes: Ligne[];
  supersets: boolean;
}


/** Fourchette d’une ligne : celle demandée ; élastiques en 12-20 [18a] ; abdominaux 10-20 ; gainage 20-45 s. */
function fourchette(ex: Exercice, charges: StyleCharges): [number, number] {
  if (ex.mesure === 'duree') return [20, 45];
  if (ex.type === 'gainage' || ex.mouvement === 'tronc-flexion' || ex.mouvement === 'tronc-rotation') return [10, 20];
  if (ex.charge === 'elastique') return FOURCHETTES.legeres;
  return FOURCHETTES[charges];
}

/**
 * Lignes ordonnées, avec les lettres de superset : chaque exercice est apparié au suivant d’un autre groupe
 * (agoniste et antagoniste, haut et bas [23]), sinon au suivant sans muscle commun [51].
 */
function lignesModele(s: SeanceTravail, id: string, charges: StyleCharges): ExerciceModele[] {
  const tri = [...s.lignes].sort((a, b) => a.ordre - b.ordre);
  const paires: [Ligne, Ligne | null][] = s.supersets ? apparier(tri, (l) => l.ex) : tri.map((l) => [l, null]);
  const lettres = 'ABCDEFGHIJ';
  let n = 0;
  const lignes: ExerciceModele[] = [];
  for (const [a, b] of paires) {
    const lettre = b ? lettres[n++] : undefined;
    for (const l of b ? [a, b] : [a]) {
      const ligne: ExerciceModele = {
        cle: `${id}-${lignes.length + 1}`,
        exerciceId: l.ex.id,
        series: 3,
        repetitions: fourchette(l.ex, charges),
        rir: l.ex.type === 'force' ? 2 : 1,
        progression: regleParDefaut(l.ex),
      };
      if (lettre) ligne.superset = lettre;
      lignes.push(ligne);
    }
  }
  return lignes;
}

// ---------------------------------------------------------------------------
// Durée estimée.

/** Durée d’une série en secondes : environ 3,5 s par répétition, ou la tenue ; deux côtés pour l’unilatéral. */
function tempsSerie(ex: Exercice, l: ExerciceModele): number {
  const [bas, haut] = l.repetitions;
  const effort = ex.mesure === 'duree' ? (bas + haut) / 2 : Math.max(20, ((bas + haut) / 2) * 3.5);
  return ex.unilateral ? effort * 2 + 10 : effort;
}

/** Minutes : 5 d’échauffement, séries et repos, 30 s par exercice, 3 de retour au calme si prévu. */
export function dureeSeance(seance: Pick<SeanceModele, 'exercices' | 'echauffement' | 'etirements'>, parId: ReadonlyMap<string, Exercice>, r: Reglages): number {
  let s = (seance.echauffement === 'auto' ? 300 : 0) + (seance.etirements === 'auto' ? 180 : 0);
  const vus = new Set<string>();
  for (const l of seance.exercices) {
    const ex = parId.get(l.exerciceId);
    if (!ex) continue;
    s += 30;
    const effort = tempsSerie(ex, l);
    if (l.superset) {
      // Le repos de superset vient une fois par tour, après la paire.
      s += (effort + (vus.has(l.superset) ? 0 : r.reposSuperset)) * l.series;
      vus.add(l.superset);
    } else s += (effort + reposConseille(ex, l, r)) * l.series;
  }
  return Math.round(s / 60);
}

// ---------------------------------------------------------------------------
// Génération.

export interface ResultatGeneration {
  programme: Programme;
  /** Muscles visés : séries par semaine prévues et cible. */
  volume: { muscle: Muscle; series: number; cible: number }[];
  durees: { nom: string; minutes: number }[];
  messages: string[];
}

const nombreFr = (n: number) => String(Math.round(n * 10) / 10).replace('.', ',');

export function genererProgramme(
  demande: Demande,
  tous: readonly Exercice[],
  ctx: Contexte,
  reglages: Reglages,
  ids: { id: string; maintenant: number },
): ResultatGeneration {
  const parId = new Map(tous.map((e) => [e.id, e]));
  const etirements: SeanceModele['etirements'] = demande.minutes > 30 ? 'auto' : 'aucun';
  const introuvables = new Set<Muscle>();
  const cache = new Map<CleBloc, Candidat[]>();
  const options = (cle: CleBloc) => {
    let c = cache.get(cle);
    if (!c) {
      c = candidats(BLOCS[cle], tous, ctx, demande);
      cache.set(cle, c);
    }
    return c;
  };
  let seances: SeanceTravail[] = [];
  /**
   * Le meilleur exercice du bloc absent de la séance ; un exercice pas encore pris ailleurs dans le programme
   * passe devant s’il est presque aussi bien noté (variété sans perdre en qualité). Deux exercices différents
   * au plus par muscle cible sur la semaine : au-delà, seul un exercice déjà pris revient (spec 014).
   * Sinon, un bloc de repli. « limite » : des exercices existent, mais le muscle a déjà ses deux exercices.
   */
  const choisir = (cle: CleBloc, seance: SeanceTravail): Exercice | null | 'limite' => {
    const dansSeance = new Set(seance.lignes.map((l) => l.ex.id));
    const pris = seances.flatMap((s) => s.lignes.map((l) => l.ex));
    const ailleurs = new Set(pris.map((e) => e.id));
    const autorise = (ex: Exercice) => {
      const m = ex.muscles.principaux[0];
      return ailleurs.has(ex.id) || new Set(pris.filter((e) => e.muscles.principaux[0] === m).map((e) => e.id)).size < EXERCICES_PAR_MUSCLE;
    };
    let limite = false;
    for (const c of [cle, ...(REPLIS[cle] ?? [])]) {
      const possibles = options(c).filter((x) => !dansSeance.has(x.ex.id));
      const liste = possibles.filter((x) => autorise(x.ex));
      if (possibles.length > liste.length) limite = true;
      const meilleur = liste[0];
      if (!meilleur) continue;
      const neuf = liste.find((x) => !ailleurs.has(x.ex.id));
      return neuf && neuf.cle >= meilleur.cle - 1 ? neuf.ex : meilleur.ex;
    }
    return limite ? 'limite' : null;
  };

  // 1. Séances types et exercices.
  seances = gabarits(demande.type, demande.seances).map((g) => ({ nom: g.nom, lignes: [], supersets: demande.minutes <= 45 }));
  gabarits(demande.type, demande.seances).forEach((g, i) => {
    const s = seances[i];
    if (!s) return;
    g.blocs.forEach(([cle, priorite], ordre) => {
      const ex = choisir(cle, s);
      if (ex === 'limite') return;
      if (!ex) {
        const m = BLOCS[cle].muscles[0];
        if (m && priorite < 3) introuvables.add(m);
        return;
      }
      s.lignes.push({ bloc: cle, priorite, ex, ordre });
    });
  });

  const idSeance = (i: number) => `${ids.id}-s${i + 1}`;
  const modele = (s: SeanceTravail, i: number): SeanceModele => ({
    id: idSeance(i),
    nom: s.nom,
    exercices: lignesModele(s, idSeance(i), demande.charges),
    echauffement: 'auto',
    etirements,
  });
  const programme = (): Programme => ({
    id: ids.id,
    nom: '',
    description: '',
    origine: 'perso',
    seances: seances.map(modele),
    parSemaine: demande.seances,
    duree: demande.minutes,
    niveau: demande.niveau,
    materielTexte: '',
    sources: ['15', '16', '17', '18a', '18b', '23', '49'],
    creeLe: ids.maintenant,
  });
  const volume = () => volumeHebdo(programme(), parId);
  const duree = (s: SeanceTravail) => dureeSeance(modele(s, 0), parId, reglages);
  const touche = (ex: Exercice) => [...new Set([...ex.muscles.principaux, ...ex.muscles.secondaires])].filter((m) => CIBLES_VOLUME.has(m));
  /** Séries manquantes sous la cible si l’on retire la ligne. */
  const perteSans = (s: SeanceTravail, l: Ligne): number => {
    s.lignes = s.lignes.filter((x) => x !== l);
    const v = volume();
    s.lignes.push(l);
    return touche(l.ex).reduce((p, m) => p + Math.max(0, (CIBLES_VOLUME.get(m) ?? 0) - 1 - (v.get(m) ?? 0)), 0);
  };
  const retirables = (prioriteMin: Priorite) =>
    seances
      .flatMap((s, i) => s.lignes.map((l) => ({ s, l, i })))
      .filter(({ l }) => l.priorite >= prioriteMin)
      .sort((a, b) => b.l.priorite - a.l.priorite || b.i - a.i || b.l.ordre - a.l.ordre);

  // 2. Court : chaque complément qui ne manque à aucun muscle est retiré.
  for (const { s, l } of retirables(2)) if (perteSans(s, l) === 0) s.lignes = s.lignes.filter((x) => x !== l);

  // 3. Temps : supersets, puis retrait des lignes les moins utiles.
  for (const s of seances) {
    if (duree(s) > demande.minutes) s.supersets = true;
    while (duree(s) > demande.minutes && s.lignes.length > 1) {
      const choix = (s.lignes.some((l) => l.priorite > 1) ? s.lignes.filter((l) => l.priorite > 1) : s.lignes)
        .map((l) => ({ l, perte: perteSans(s, l) }))
        .sort((a, b) => a.perte - b.perte || b.l.priorite - a.l.priorite || b.l.ordre - a.l.ordre)[0];
      if (!choix) break;
      s.lignes = s.lignes.filter((x) => x !== choix.l);
    }
  }

  // 4. Manque : un exercice de plus pour le muscle le plus loin de sa cible, si le temps le permet.
  const bloques = new Set<Muscle>();
  for (let tour = 0; tour < 40; tour++) {
    const v = volume();
    const manque = [...CIBLES_VOLUME]
      .filter(([m, c]) => !bloques.has(m) && (v.get(m) ?? 0) < c - 2)
      .sort((a, b) => b[1] - (v.get(b[0]) ?? 0) - (a[1] - (v.get(a[0]) ?? 0)))[0];
    if (!manque) break;
    const [m] = manque;
    const g = GROUPE_DU_MUSCLE[m];
    const hote = (s: SeanceTravail) =>
      s.lignes.some((l) => l.ex.muscles.principaux.includes(m)) ? 0 : s.lignes.some((l) => groupeMusculaire(l.ex) === g) || g === 'tronc' ? 1 : 2;
    const ordreSeances = seances
      .map((s) => ({ s, rang: hote(s), d: duree(s) }))
      .filter((x) => x.rang < 2 || demande.type === 'full')
      .sort((a, b) => a.rang - b.rang || a.d - b.d);
    let ajoute = false;
    for (const { s } of ordreSeances) {
      for (const cle of BLOCS_AJOUT.get(m) ?? []) {
        const ex = choisir(cle, s);
        if (!ex || ex === 'limite') continue;
        const ligne: Ligne = { bloc: cle, priorite: 2, ex, ordre: Math.max(0, ...s.lignes.map((l) => l.ordre)) + 1 };
        s.lignes.push(ligne);
        if (duree(s) <= demande.minutes) {
          ajoute = true;
          break;
        }
        s.lignes = s.lignes.filter((x) => x !== ligne);
      }
      if (ajoute) break;
    }
    if (!ajoute) bloques.add(m);
  }

  // 5. Résultat et messages. Une séance type restée vide (aucun exercice possible) disparaît.
  if (seances.some((s) => s.lignes.length > 0)) seances = seances.filter((s) => s.lignes.length > 0);
  const final = programme();
  const v = volume();
  const durees = final.seances.map((s) => ({ nom: s.nom, minutes: dureeSeance(s, parId, reglages) }));
  const volumeCibles = [...CIBLES_VOLUME].map(([muscle, cible]) => ({ muscle, series: Math.round((v.get(muscle) ?? 0) * 10) / 10, cible }));
  const messages: string[] = [];
  const presents = new Set(seances.flatMap((s) => s.lignes.flatMap((l) => l.ex.muscles.principaux)));
  const sansExercice = [...introuvables].filter((m) => !presents.has(m));
  const sousRepere = volumeCibles.filter((x) => x.cible === 10 && x.series < 8 && !sansExercice.includes(x.muscle));
  if (sousRepere.length) {
    const liste = sousRepere.map((x) => `${LIBELLES_MUSCLE[x.muscle].toLowerCase()} à ${nombreFr(x.series)}`).join(' ; ');
    messages.push(
      `Sous le repère de 10 séries par semaine : ${liste}. ` +
        (sousRepere.some((x) => x.series < 4)
          ? 'Moins de 4, c’est un peu juste pour progresser : une séance ou du temps en plus aiderait.'
          : 'C’est déjà de quoi progresser ; une séance ou du temps en plus permettrait d’atteindre 10.'),
    );
  }
  if (sansExercice.length)
    messages.push(
      `Aucun exercice possible avec votre matériel pour : ${sansExercice.map((m) => LIBELLES_MUSCLE[m].toLowerCase()).join(', ')}. Leur travail indirect est compté.`,
    );
  for (const d of durees) if (d.minutes > demande.minutes) messages.push(`${d.nom} : environ ${d.minutes} min, au-delà des ${demande.minutes} min prévues.`);
  if (final.seances.some((s) => s.exercices.some((l) => l.superset)))
    messages.push('Pour tenir dans le temps, des exercices de groupes musculaires différents s’enchaînent en supersets : on récupère après la paire.');

  const materiel = new Set<Materiel>();
  for (const s of seances)
    for (const l of s.lignes) {
      const fait = varianteAFaire(l.ex, ctx.materiel) ?? l.ex;
      for (const m of fait.materiel.find((c) => faisable({ materiel: [c] }, ctx.materiel)) ?? []) materiel.add(m);
    }
  const [bas, haut] = FOURCHETTES[demande.charges];
  final.nom = `Sur mesure, ${LIBELLES_TYPE_PROGRAMME[demande.type].toLowerCase()}`;
  final.description = `${demande.seances} séance${demande.seances > 1 ? 's' : ''} par semaine de ${demande.minutes} minutes environ. 3 séries par exercice, de ${bas} à ${haut} répétitions (charges ${demande.charges}), autour de 10 séries par muscle et par semaine. Exercices choisis selon votre matériel, votre santé et la tier list.`;
  final.materielTexte = texteMateriel([...materiel]);
  final.duree = Math.max(...durees.map((d) => d.minutes), 0);
  return { programme: final, volume: volumeCibles, durees, messages };
}

// ---------------------------------------------------------------------------
// Conseil du type : chaque type ouvert est composé, puis comparé.

/** Écart de couverture sous lequel deux types sont jugés équivalents. */
export const TOLERANCE_COUVERTURE = 0.03;
/** Écart de temps par semaine sous lequel deux types sont jugés aussi courts (10 %). */
export const TOLERANCE_TEMPS = 0.1;
/** Écart de fréquence moyenne sous lequel deux types sont jugés aussi fréquents (spec 014). */
export const TOLERANCE_FREQUENCE = 0.25;

/**
 * Départage selon l’expérience [50] : le plus simple d’abord pour un débutant ou un intermédiaire
 * (corps entier, puis haut/bas) ; des séances plus spécialisées pour un avancé (split, PPL).
 */
export function preferences(niveau: 1 | 2 | 3): TypeProgramme[] {
  return niveau === 3 ? ['split', 'ppl', 'half', 'full'] : ['full', 'half', 'ppl', 'split'];
}

/** Part des séries visées atteinte : séries plafonnées à la cible, sur la somme des cibles (0 à 1). */
export function couverture(volume: ResultatGeneration['volume']): number {
  const cibles = volume.reduce((n, v) => n + v.cible, 0);
  if (cibles === 0) return 0;
  return Math.round((volume.reduce((n, v) => n + Math.min(v.series, v.cible), 0) / cibles) * 1000) / 1000;
}

/** Minutes par semaine : durée moyenne des séances types, autant de fois que de séances. */
export function minutesParSemaine(r: ResultatGeneration, seances: number): number {
  if (r.durees.length === 0) return 0;
  return Math.round((r.durees.reduce((n, d) => n + d.minutes, 0) / r.durees.length) * seances);
}

export interface ComparaisonType {
  type: TypeProgramme;
  couverture: number;
  minutesSemaine: number;
  /** Fois par semaine en moyenne pour les grands muscles, plafonné à 3 (spec 014). */
  frequence: number;
  resultat: ResultatGeneration;
}

export interface Conseil {
  conseille: TypeProgramme;
  /** Types ouverts, dans l’ordre de TYPES_PROGRAMME. */
  types: ComparaisonType[];
  /** Pourquoi ce type, en une phrase. */
  pourquoi: string;
}

const pourcent = (x: number) => `${Math.round(x * 100)}\u00a0%`;
const parSemaine = (minutes: number) => dureeLongue(minutes * 60_000);

/**
 * Type conseillé [49] [50] [51] : la meilleure couverture des séries visées, à 3 points près ;
 * parmi ces types, les plus courts par semaine, à 10 % près ; puis les grands muscles les plus souvent
 * travaillés, à 0,25 fois près (spec 014) ; puis l’ordre de préférence de l’expérience.
 */
export function conseillerType(
  demande: Omit<Demande, 'type'>,
  tous: readonly Exercice[],
  ctx: Contexte,
  reglages: Reglages,
  ids: { id: string; maintenant: number },
): Conseil {
  const parId = new Map(tous.map((e) => [e.id, e]));
  const types = TYPES_PROGRAMME.filter((t) => raisonIndisponible(t, demande.niveau, demande.seances) === null).map((type): ComparaisonType => {
    const resultat = genererProgramme({ ...demande, type }, tous, ctx, reglages, ids);
    return {
      type,
      couverture: couverture(resultat.volume),
      minutesSemaine: minutesParSemaine(resultat, demande.seances),
      frequence: scoreFrequence(frequenceParMuscle(resultat.programme, parId)),
      resultat,
    };
  });
  const meilleure = Math.max(...types.map((t) => t.couverture));
  const proches = types.filter((t) => t.couverture >= meilleure - TOLERANCE_COUVERTURE);
  const plusCourt = Math.min(...proches.map((t) => t.minutesSemaine));
  const finalistes = proches.filter((t) => t.minutesSemaine <= plusCourt * (1 + TOLERANCE_TEMPS));
  const plusFrequent = Math.max(...finalistes.map((t) => t.frequence));
  const frequents = finalistes.filter((t) => t.frequence >= plusFrequent - TOLERANCE_FREQUENCE);
  const ordre = preferences(demande.niveau);
  const choisi = [...frequents].sort((a, b) => ordre.indexOf(a.type) - ordre.indexOf(b.type))[0] ?? types[0];
  if (!choisi) throw new Error('aucun type ouvert');

  const contexteSeances = `Avec ${pluriel(demande.seances, 'séance')} de ${demande.minutes} minutes`;
  const loin = types.filter((t) => !proches.includes(t)).sort((a, b) => b.couverture - a.couverture)[0];
  const plusLong = proches.filter((t) => !finalistes.includes(t)).sort((a, b) => b.couverture - a.couverture)[0];
  const egal = frequents.find((t) => t !== choisi);
  const moinsFrequent = finalistes.filter((t) => !frequents.includes(t)).sort((a, b) => b.frequence - a.frequence)[0];
  let pourquoi: string;
  if (types.length === 1) pourquoi = `${contexteSeances} par semaine, c’est le seul type qui travaille tout le corps.`;
  else if (proches.length === 1 && loin)
    pourquoi = `${contexteSeances}, c’est lui qui place le plus de séries visées : ${pourcent(choisi.couverture)}, contre ${pourcent(loin.couverture)} pour ${DANS_PHRASE[loin.type]}.`;
  else if (!egal && plusLong)
    pourquoi = `Autant de séries visées que ${DANS_PHRASE[plusLong.type]} (${pourcent(choisi.couverture)} contre ${pourcent(plusLong.couverture)}), en moins de temps : environ ${parSemaine(choisi.minutesSemaine)} par semaine contre ${parSemaine(plusLong.minutesSemaine)}.`;
  else if (!egal && moinsFrequent)
    pourquoi = `Séries visées et temps proches ${APRES_DE[moinsFrequent.type]}, mais chaque grand muscle y revient plus souvent : ${nombreFr(choisi.frequence)} fois par semaine en moyenne, contre ${nombreFr(moinsFrequent.frequence)} [16] [17].`;
  else if (egal && demande.niveau === 3)
    pourquoi = `Séries visées et temps proches ${APRES_DE[egal.type]} : pour un pratiquant avancé, Fonte préfère des séances plus spécialisées, avec plus de séries par muscle et par séance [50].`;
  else if (egal) pourquoi = `Séries visées et temps proches ${APRES_DE[egal.type]} : Fonte préfère le plus simple [50].`;
  else pourquoi = `${contexteSeances}, c’est le type qui place le mieux les séries visées.`;
  return { conseille: choisi.type, types, pourquoi };
}
