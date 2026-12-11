// Séance en cours : création, séries, repos, phases, fin. Tout est enregistré à chaque geste (reprise après fermeture).
import { signal } from '@preact/signals';
import { composerEchauffement, composerRetourAuCalme } from '../domaine/echauffement';
import { nouvelId, type ElementGuide, type LigneSeance, type Phase, type Programme, type Seance, type SeanceModele, type Serie, type TypeSerie } from '../domaine/modele';
import { regleParDefaut } from '../domaine/progression';
import { alternatives } from '../domaine/remplacements';
import { decaler, reposConseille, restant } from '../domaine/repos';
import { aRemplacer } from '../domaine/sante';
import type { Exercice } from '../domaine/types';
import { garderEcranAllume, preparerSon, signalerFin } from './alarme';
import { contexte, enregistrerSeance, enregistrerSerie, EXERCICES, majProfil, PAR_ID, profil, programmeActif, seanceEnCours, supprimerSeance, supprimerSerie } from './etat';

/** Horloge partagée de l’écran de séance (mise à jour 4 fois par seconde quand il le faut). */
export const maintenant = signal(Date.now());

const exo = (id: string): Exercice | undefined => PAR_ID.get(id);
const choix = () => ({ materiel: contexte.value.materiel, sante: contexte.value.sante });

/** Lignes d’une séance de programme ; un exercice à remplacer pour la santé l’est d’office (et c’est montré). */
export function lignesDuModele(modele: SeanceModele): LigneSeance[] {
  return modele.exercices.map((l) => {
    const ex = exo(l.exerciceId);
    if (!ex || !aRemplacer(ex, profil.value.sante)) return { ...l };
    const alt = alternatives(ex, EXERCICES, contexte.value)[0]?.exercice;
    if (!alt) return { ...l };
    return { ...l, exerciceId: alt.id, remplaceDe: ex.id, repetitions: alt.repetitions, progression: regleParDefaut(alt) };
  });
}

function composer(lignes: readonly LigneSeance[], echauffement: boolean, etirements: boolean): { echauffement: ElementGuide[]; retour: ElementGuide[] } {
  const exercices = lignes.map((l) => exo(l.exerciceId)).filter((e): e is Exercice => e !== undefined);
  const forces = exercices.filter((e) => e.type === 'force' || e.type === 'gainage');
  return {
    echauffement: echauffement && forces.length ? composerEchauffement(forces, EXERCICES, choix()) : [],
    retour:
      etirements && forces.length
        ? composerRetourAuCalme(
            lignes.flatMap((l) => {
              const e = exo(l.exerciceId);
              return e && (e.type === 'force' || e.type === 'gainage') ? [{ exercice: e, series: l.series }] : [];
            }),
            EXERCICES,
            choix(),
          )
        : [],
  };
}

async function creer(s: Omit<Seance, 'id' | 'debut' | 'etat' | 'courante' | 'notes'>): Promise<Seance> {
  const seance: Seance = { ...s, id: nouvelId(), debut: Date.now(), etat: 'en-cours', courante: 0, notes: '' };
  await enregistrerSeance(seance);
  preparerSon();
  if (profil.value.reglages.ecranAllume) void garderEcranAllume(true);
  return seance;
}

export async function demarrerDuProgramme(programme: Programme, modele: SeanceModele): Promise<Seance> {
  const r = profil.value.reglages;
  const lignes = lignesDuModele(modele);
  const { echauffement, retour } = composer(lignes, r.echauffementAuto && modele.echauffement === 'auto', r.etirementsAuto && modele.etirements === 'auto');
  return creer({
    nom: programme.seances.length > 1 ? `${modele.nom} · ${programme.nom}` : programme.nom,
    programmeId: programme.id,
    modeleId: modele.id,
    phase: echauffement.length ? 'echauffement' : 'exercices',
    lignes,
    echauffement,
    retour,
  });
}

/** Séances guidées des raccourcis d’Aujourd’hui. */
export async function demarrerGuidee(type: 'echauffement' | 'etirements' | 'libre'): Promise<Seance> {
  const corpsEntier = ['goblet-squat', 'pompe', 'rowing-unilateral-haltere', 'souleve-terre-roumain-halteres', 'fente-arriere', 'developpe-militaire-debout-halteres']
    .map(exo)
    .filter((e): e is Exercice => e !== undefined);
  if (type === 'echauffement')
    return creer({ nom: 'Échauffement', phase: 'echauffement', lignes: [], echauffement: composerEchauffement(corpsEntier, EXERCICES, choix()), retour: [] });
  if (type === 'etirements')
    return creer({
      nom: 'Étirements',
      phase: 'retour',
      lignes: [],
      echauffement: [],
      retour: composerRetourAuCalme(corpsEntier.map((e) => ({ exercice: e, series: 3 })), EXERCICES, choix()),
    });
  return creer({ nom: 'Séance libre', phase: 'exercices', lignes: [], echauffement: [], retour: [] });
}

type Modif = { [K in keyof Seance]?: Seance[K] | undefined };

/** Modifie la séance en cours ; une valeur undefined retire le champ (fin du repos, par exemple). */
async function maj(modif: Modif): Promise<Seance | undefined> {
  const s = seanceEnCours.value;
  if (!s) return undefined;
  const suivant = Object.fromEntries(Object.entries({ ...s, ...modif }).filter(([, v]) => v !== undefined));
  await enregistrerSeance(suivant as unknown as Seance);
  return suivant as unknown as Seance;
}

export async function majSeance(modif: Modif): Promise<void> {
  await maj(modif);
}

export async function allerPhase(phase: Phase): Promise<void> {
  const s = seanceEnCours.value;
  if (!s) return;
  // On saute les phases vides : pas d’écran d’étirements sans étirements.
  let p = phase;
  if (p === 'exercices' && s.lignes.length === 0 && s.nom !== 'Séance libre') p = s.retour.length ? 'retour' : 'bilan';
  if (p === 'retour' && s.retour.length === 0) p = 'bilan';
  await maj({ phase: p, finRepos: undefined, dureeRepos: undefined });
  scrollTo(0, 0);
}

export async function allerA(index: number): Promise<void> {
  await maj({ courante: index });
  scrollTo(0, 0);
}

export async function majLigne(cle: string, modif: Partial<LigneSeance>): Promise<void> {
  const s = seanceEnCours.value;
  if (!s) return;
  await maj({ lignes: s.lignes.map((l) => (l.cle === cle ? { ...l, ...modif } : l)) });
}

export async function ajouterLigne(exerciceId: string): Promise<void> {
  const s = seanceEnCours.value;
  const ex = exo(exerciceId);
  if (!s || !ex) return;
  const ligne: LigneSeance = {
    cle: nouvelId(),
    exerciceId,
    series: ex.type === 'force' || ex.type === 'gainage' ? 3 : 1,
    repetitions: ex.repetitions,
    rir: 2,
    progression: regleParDefaut(ex),
  };
  await maj({ lignes: [...s.lignes, ligne], courante: s.lignes.length, phase: 'exercices' });
}

export async function retirerLigne(cle: string): Promise<void> {
  const s = seanceEnCours.value;
  if (!s) return;
  const lignes = s.lignes.filter((l) => l.cle !== cle);
  await maj({ lignes, courante: Math.min(s.courante, Math.max(0, lignes.length - 1)) });
}

export async function remplacer(cle: string, exerciceId: string): Promise<void> {
  const s = seanceEnCours.value;
  const ex = exo(exerciceId);
  const ligne = s?.lignes.find((l) => l.cle === cle);
  if (!s || !ex || !ligne) return;
  await majLigne(cle, { exerciceId, remplaceDe: ligne.remplaceDe ?? ligne.exerciceId, repetitions: ex.repetitions, progression: regleParDefaut(ex) });
}

export interface Saisie {
  type: TypeSerie;
  charge?: number;
  repetitions?: number;
  duree?: number;
  rir?: number;
}

/** Valide une série : enregistrée tout de suite, puis repos lancé (sauf au milieu d’un superset). */
export async function validerSerie(ligne: LigneSeance, ordre: number, saisie: Saisie): Promise<Serie> {
  const s = seanceEnCours.value;
  if (!s) throw new Error('Aucune séance en cours');
  preparerSon();
  const serie: Serie = { id: nouvelId(), seanceId: s.id, cle: ligne.cle, exerciceId: ligne.exerciceId, ordre, faite: true, horodatage: Date.now(), ...saisie };
  await enregistrerSerie(serie);
  const ex = exo(ligne.exerciceId);
  const r = profil.value.reglages;
  if (ex && saisie.type !== 'echauffement' && r.minuteurAuto) {
    const groupe = ligne.superset ? s.lignes.filter((l) => l.superset === ligne.superset) : [ligne];
    const dernier = groupe.at(-1)?.cle === ligne.cle;
    const secondes = dernier ? reposConseille(ex, ligne, r) : 0;
    if (secondes > 0) await lancerRepos(secondes);
  }
  return serie;
}

export async function annulerSerie(id: string): Promise<void> {
  await supprimerSerie(id);
}

export async function lancerRepos(secondes: number): Promise<void> {
  await maj({ finRepos: Date.now() + secondes * 1000, dureeRepos: secondes });
}

export async function decalerRepos(secondes: number): Promise<void> {
  const s = seanceEnCours.value;
  if (!s?.finRepos) return;
  const fin = decaler(s.finRepos, secondes, Date.now());
  await maj({ finRepos: fin, dureeRepos: Math.max(1, (s.dureeRepos ?? 0) + secondes) });
}

export async function arreterRepos(): Promise<void> {
  await maj({ finRepos: undefined, dureeRepos: undefined });
}

export async function terminer(bilan: Pick<Seance, 'ressenti' | 'douleur' | 'notes'>): Promise<Seance | undefined> {
  const s = seanceEnCours.value;
  if (!s) return undefined;
  const reste = { ...s };
  delete reste.finRepos;
  delete reste.dureeRepos;
  const finie: Seance = { ...reste, ...bilan, etat: 'finie', phase: 'bilan', fin: Date.now() };
  if (!bilan.douleur) delete finie.douleur;
  if (!bilan.ressenti) delete finie.ressenti;
  await enregistrerSeance(finie);
  void garderEcranAllume(false);
  // Prochaine séance du programme actif.
  if (s.programmeId && s.programmeId === profil.value.programmeActif && s.modeleId) {
    const prog = programmeActif.value;
    const i = prog?.seances.findIndex((m) => m.id === s.modeleId) ?? -1;
    if (prog && i >= 0) await majProfil({ prochaineSeance: (i + 1) % prog.seances.length });
  }
  return finie;
}

export async function abandonner(): Promise<void> {
  const s = seanceEnCours.value;
  if (!s) return;
  await supprimerSeance(s.id);
  void garderEcranAllume(false);
}

let signale = 0;
let horloge: ReturnType<typeof setInterval> | undefined;

/** Horloge et fin de repos : tourne tant qu’une séance est en cours, même hors de l’écran de séance. */
export function demarrerHorloge(): void {
  horloge ??= setInterval(() => {
    const s = seanceEnCours.value;
    if (!s) return;
    const t = Date.now();
    maintenant.value = t;
    if (s.finRepos && signale !== s.finRepos && restant(s.finRepos, t) <= 0) {
      signale = s.finRepos;
      const r = profil.value.reglages;
      signalerFin(r, 'Repos terminé : série suivante.');
      void arreterRepos();
    }
  }, 250);
}
