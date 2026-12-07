// Export et import des données (ADR 0002) : JSON versionné (format 1) et CSV des séries.
import { PROBLEME_PAR_ID } from '../donnees/sante';
import { mannequinValide } from './mannequin';
import { profilDefaut, REGLAGES_DEFAUT, type MannequinRetouche, type NotePerso, type Profil, type Programme, type Seance, type Serie } from './modele';
import { MATERIELS, type Exercice } from './types';

export const FORMAT = 1;

export interface Sauvegarde {
  format: typeof FORMAT;
  application: 'fonte';
  exporteLe: string;
  profil: Profil;
  programmes: Programme[];
  seances: Seance[];
  series: Serie[];
  notesPerso: NotePerso[];
  /** Mannequins retouchés (spec 012), facultatif : les sauvegardes plus anciennes n’en ont pas. */
  mannequins?: MannequinRetouche[];
}

export function creerSauvegarde(d: Omit<Sauvegarde, 'format' | 'application' | 'exporteLe'>, maintenant: number): Sauvegarde {
  return { format: FORMAT, application: 'fonte', exporteLe: new Date(maintenant).toISOString(), ...d };
}

type Resultat = { ok: true; donnees: Sauvegarde } | { ok: false; erreur: string };

const estObjet = (x: unknown): x is Record<string, unknown> => typeof x === 'object' && x !== null && !Array.isArray(x);
const estTexte = (x: unknown): x is string => typeof x === 'string' && x.length > 0;
const estNombre = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);
const nombreOu = (x: unknown) => x === undefined || estNombre(x);

function verifierProgramme(p: unknown): string | null {
  if (!estObjet(p) || !estTexte(p.id) || !estTexte(p.nom) || !Array.isArray(p.seances)) return 'un programme est incomplet';
  for (const s of p.seances) {
    if (!estObjet(s) || !estTexte(s.id) || typeof s.nom !== 'string' || !Array.isArray(s.exercices)) return `une séance du programme « ${p.nom} » est incomplète`;
    for (const l of s.exercices) {
      if (!estObjet(l) || !estTexte(l.cle) || !estTexte(l.exerciceId) || !estNombre(l.series)) return `un exercice du programme « ${p.nom} » est incomplet`;
      if (!Array.isArray(l.repetitions) || l.repetitions.length !== 2 || !l.repetitions.every(estNombre)) return `une fourchette du programme « ${p.nom} » est invalide`;
    }
  }
  return null;
}

/** Vérifie un fichier importé avant d’écrire quoi que ce soit : au moindre doute, il est refusé. */
export function lireSauvegarde(x: unknown): Resultat {
  if (!estObjet(x)) return { ok: false, erreur: 'Ce fichier n’est pas une sauvegarde de Fonte.' };
  if (x.application !== 'fonte') return { ok: false, erreur: 'Ce fichier ne vient pas de Fonte.' };
  if (x.format !== FORMAT) return { ok: false, erreur: `Format de sauvegarde inconnu (${String(x.format)}) : mettez Fonte à jour.` };
  const { profil, programmes, seances, series, notesPerso } = x;
  if (!estObjet(profil) || profil.id !== 'profil') return { ok: false, erreur: 'Le profil manque ou est invalide.' };
  if (!Array.isArray(profil.materiel) || !profil.materiel.every((m) => (MATERIELS as readonly unknown[]).includes(m)))
    return { ok: false, erreur: 'La liste du matériel est invalide.' };
  if (!Array.isArray(profil.sante) || !profil.sante.every((p) => estObjet(p) && estTexte(p.id) && PROBLEME_PAR_ID.has(p.id)))
    return { ok: false, erreur: 'La liste des problèmes de santé est invalide.' };
  if (!Array.isArray(programmes) || !Array.isArray(seances) || !Array.isArray(series) || !Array.isArray(notesPerso))
    return { ok: false, erreur: 'Une partie de la sauvegarde manque (programmes, séances, séries ou notes).' };
  for (const p of programmes) {
    const e = verifierProgramme(p);
    if (e) return { ok: false, erreur: `Sauvegarde refusée : ${e}.` };
  }
  const idsSeances = new Set<string>();
  for (const s of seances) {
    if (!estObjet(s) || !estTexte(s.id) || !estNombre(s.debut) || (s.etat !== 'en-cours' && s.etat !== 'finie') || !Array.isArray(s.lignes))
      return { ok: false, erreur: 'Sauvegarde refusée : une séance est incomplète.' };
    idsSeances.add(s.id);
  }
  for (const s of series) {
    if (!estObjet(s) || !estTexte(s.id) || !estTexte(s.seanceId) || !estTexte(s.exerciceId) || !estNombre(s.horodatage))
      return { ok: false, erreur: 'Sauvegarde refusée : une série est incomplète.' };
    if (!nombreOu(s.charge) || !nombreOu(s.repetitions) || !nombreOu(s.duree) || !nombreOu(s.rir))
      return { ok: false, erreur: 'Sauvegarde refusée : une série contient une valeur qui n’est pas un nombre.' };
    if (!idsSeances.has(s.seanceId)) return { ok: false, erreur: 'Sauvegarde refusée : une série renvoie à une séance absente.' };
  }
  for (const n of notesPerso)
    if (!estObjet(n) || !estTexte(n.exerciceId) || !estNombre(n.note) || n.note < 0 || n.note > 10)
      return { ok: false, erreur: 'Sauvegarde refusée : une note personnelle est invalide.' };

  const mannequins = x.mannequins === undefined ? [] : x.mannequins;
  if (!Array.isArray(mannequins) || !mannequins.every((m) => estObjet(m) && estTexte(m.exerciceId) && typeof m.date === 'string' && mannequinValide(m.mannequin)))
    return { ok: false, erreur: 'Sauvegarde refusée : un mannequin retouché est invalide.' };

  // Réglages ajoutés plus tard : les valeurs manquantes reprennent le défaut.
  const base = profilDefaut();
  const p = profil as unknown as Profil;
  const profilComplet: Profil = { ...base, ...p, reglages: { ...REGLAGES_DEFAUT, ...(estObjet(p.reglages) ? p.reglages : {}) } };
  // Poids du corps facultatif : une valeur hors bornes est ignorée plutôt que de refuser la sauvegarde.
  if (p.poidsCorps !== undefined && !(estNombre(p.poidsCorps) && p.poidsCorps >= 30 && p.poidsCorps <= 250)) delete profilComplet.poidsCorps;
  return {
    ok: true,
    donnees: {
      format: FORMAT,
      application: 'fonte',
      exporteLe: typeof x.exporteLe === 'string' ? x.exporteLe : '',
      profil: profilComplet,
      programmes: programmes as Programme[],
      seances: seances as Seance[],
      series: series as Serie[],
      notesPerso: notesPerso as NotePerso[],
      ...(x.mannequins === undefined ? {} : { mannequins: mannequins as MannequinRetouche[] }),
    },
  };
}

const champCsv = (v: string | number | undefined) => {
  if (v === undefined) return '';
  const t = typeof v === 'number' ? String(v).replace('.', ',') : v;
  return /[";\n]/.test(t) ? `"${t.replace(/"/g, '""')}"` : t;
};

/** Séries en CSV (séparateur point-virgule, virgule décimale) : s’ouvre tel quel dans un tableur français. */
export function seriesEnCsv(series: readonly Serie[], seances: readonly Seance[], parId: ReadonlyMap<string, Exercice>): string {
  const nomSeance = new Map(seances.map((s) => [s.id, s.nom]));
  const lignes = [['date', 'heure', 'séance', 'exercice', 'type', 'charge (kg)', 'répétitions', 'durée (s)', 'RIR'].join(';')];
  for (const s of [...series].filter((x) => x.faite).sort((a, b) => a.horodatage - b.horodatage)) {
    const d = new Date(s.horodatage);
    lignes.push(
      [
        d.toLocaleDateString('fr-FR'),
        d.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        nomSeance.get(s.seanceId) ?? '',
        parId.get(s.exerciceId)?.nom ?? s.exerciceId,
        s.type,
        s.charge,
        s.repetitions,
        s.duree,
        s.rir,
      ]
        .map(champCsv)
        .join(';'),
    );
  }
  return `\uFEFF${lignes.join('\r\n')}\r\n`;
}
