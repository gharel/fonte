// État global (signals) et écritures en base. Les écrans lisent ces signaux ; toute écriture passe par ici.
import { computed, signal } from '@preact/signals';
import { base } from '../donnees/base';
import { EXERCICES, PAR_ID } from '../donnees/exercices';
import { PROGRAMMES_FOURNIS } from '../donnees/programmes';
import { prochainNum, profilDefaut, type MannequinRetouche, type Profil, type Programme, type Seance, type Serie } from '../domaine/modele';
import type { Contexte } from '../domaine/recherche';
import { lireAncre, type Route } from './routage';

export const route = signal<Route>(lireAncre(typeof location === 'undefined' ? '' : location.hash));
export const pret = signal(false);
export const profil = signal<Profil>(profilDefaut());
export const programmesPerso = signal<Programme[]>([]);
export const notesPerso = signal<ReadonlyMap<string, number>>(new Map());
/** Mannequins de pose retouchés (spec 012), par exercice. */
export const mannequins = signal<ReadonlyMap<string, MannequinRetouche>>(new Map());
/** Toutes les séances, la plus récente d’abord. */
export const seances = signal<Seance[]>([]);
/** Toutes les séries, dans l’ordre d’enregistrement. */
export const series = signal<Serie[]>([]);

export const contexte = computed<Contexte>(() => ({
  materiel: new Set(profil.value.materiel),
  sante: profil.value.sante,
  notesPerso: notesPerso.value,
}));

export const programmes = computed<Programme[]>(() => [...programmesPerso.value, ...PROGRAMMES_FOURNIS]);
export const programmeActif = computed(() => programmes.value.find((p) => p.id === profil.value.programmeActif));
export const seanceEnCours = computed(() => seances.value.find((s) => s.etat === 'en-cours'));
export const seancesFinies = computed(() => seances.value.filter((s) => s.etat === 'finie'));

/** Dates des séances de renforcement (avec au moins un exercice de force ou de gainage) : pour la régularité. */
export const datesEntrainement = computed(() =>
  seancesFinies.value
    .filter((s) => s.lignes.some((l) => {
      const t = PAR_ID.get(l.exerciceId)?.type;
      return t === 'force' || t === 'gainage';
    }))
    .map((s) => s.debut),
);

export { EXERCICES, PAR_ID };

const parDebut = (a: Seance, b: Seance) => b.debut - a.debut;

export async function demarrerEtat(): Promise<void> {
  const [p, progs, notes, sea, ser, mq] = await Promise.all([
    base.profil.get('profil'),
    base.programmes.toArray(),
    base.notesPerso.toArray(),
    base.seances.toArray(),
    base.series.orderBy('horodatage').toArray(),
    base.mannequins.toArray(),
  ]);
  const defaut = profilDefaut();
  profil.value = p ? { ...defaut, ...p, reglages: { ...defaut.reglages, ...p.reglages } } : defaut;
  programmesPerso.value = progs.sort((a, b) => (b.creeLe ?? 0) - (a.creeLe ?? 0));
  notesPerso.value = new Map(notes.map((n) => [n.exerciceId, n.note]));
  seances.value = sea.sort(parDebut);
  series.value = ser;
  mannequins.value = new Map(mq.map((m) => [m.exerciceId, m]));
  pret.value = true;
}

/** Modifie le profil ; une valeur undefined retire le champ (programme actif, par exemple). */
export async function majProfil(modif: { [K in keyof Profil]?: Profil[K] | undefined }): Promise<void> {
  const suivant = Object.fromEntries(Object.entries({ ...profil.value, ...modif }).filter(([, v]) => v !== undefined));
  profil.value = suivant as unknown as Profil;
  await base.profil.put(profil.value);
}

export async function enregistrerProgramme(prog: Programme): Promise<void> {
  const p = prog.num === undefined || programmesPerso.value.some((x) => x.id !== prog.id && x.num === prog.num) ? { ...prog, num: prochainNum(programmesPerso.value) } : prog;
  await base.programmes.put(p);
  programmesPerso.value = [p, ...programmesPerso.value.filter((x) => x.id !== p.id)];
}

export async function supprimerProgramme(id: string): Promise<void> {
  await base.programmes.delete(id);
  programmesPerso.value = programmesPerso.value.filter((x) => x.id !== id);
  if (profil.value.programmeActif === id) await majProfil({ programmeActif: undefined, prochaineSeance: 0 });
}

export async function noter(exerciceId: string, note: number | null): Promise<void> {
  const suivant = new Map(notesPerso.value);
  if (note === null) {
    suivant.delete(exerciceId);
    await base.notesPerso.delete(exerciceId);
  } else {
    suivant.set(exerciceId, note);
    await base.notesPerso.put({ exerciceId, note });
  }
  notesPerso.value = suivant;
}

export async function enregistrerSeance(sea: Seance): Promise<void> {
  const s = sea.num === undefined || seances.value.some((x) => x.id !== sea.id && x.num === sea.num) ? { ...sea, num: prochainNum(seances.value) } : sea;
  await base.seances.put(s);
  seances.value = [s, ...seances.value.filter((x) => x.id !== s.id)].sort(parDebut);
}

export async function enregistrerSerie(s: Serie): Promise<void> {
  await base.series.put(s);
  const reste = series.value.filter((x) => x.id !== s.id);
  series.value = [...reste, s].sort((a, b) => a.horodatage - b.horodatage);
}

export async function supprimerSerie(id: string): Promise<void> {
  await base.series.delete(id);
  series.value = series.value.filter((x) => x.id !== id);
}

export async function supprimerSeance(id: string): Promise<void> {
  await base.transaction('rw', base.seances, base.series, async () => {
    await base.seances.delete(id);
    await base.series.where('seanceId').equals(id).delete();
  });
  seances.value = seances.value.filter((x) => x.id !== id);
  series.value = series.value.filter((x) => x.seanceId !== id);
}

/** Recharge tout depuis la base (après un import ou un effacement). */
export async function recharger(): Promise<void> {
  await demarrerEtat();
}

/** Garde un mannequin retouché, ou revient au mannequin d’origine (null). */
export async function enregistrerMannequin(exerciceId: string, m: MannequinRetouche['mannequin'] | null): Promise<void> {
  const suivant = new Map(mannequins.value);
  if (m) {
    const r = { exerciceId, mannequin: m, date: new Date().toISOString() };
    await base.mannequins.put(r);
    suivant.set(exerciceId, r);
  } else {
    await base.mannequins.delete(exerciceId);
    suivant.delete(exerciceId);
  }
  mannequins.value = suivant;
}

/** Ajoute des mannequins importés (un mannequin déjà retouché est remplacé). */
export async function importerMannequins(liste: MannequinRetouche[]): Promise<void> {
  await base.mannequins.bulkPut(liste);
  mannequins.value = new Map([...mannequins.value, ...liste.map((m) => [m.exerciceId, m] as const)]);
}

export async function effacerMannequins(): Promise<void> {
  await base.mannequins.clear();
  mannequins.value = new Map();
}
