// 1RM estimé (Epley) et records (docs/PLAN.md § 10).
import type { Serie } from './modele';

/** 1RM estimé par la formule d’Epley, seulement de 1 à 12 répétitions (au-delà, l’estimation dérive). */
export function epley(charge: number | undefined, repetitions: number | undefined): number | null {
  if (charge === undefined || repetitions === undefined || charge <= 0 || repetitions < 1 || repetitions > 12) return null;
  if (repetitions === 1) return charge;
  return Math.round(charge * (1 + repetitions / 30) * 10) / 10;
}

export interface Records {
  charge?: number;
  repetitions?: number;
  duree?: number;
  unRm?: number;
}

const travail = (s: Serie) => s.faite && s.type !== 'echauffement';

export function records(series: readonly Serie[]): Records {
  const r: Records = {};
  for (const s of series) {
    if (!travail(s)) continue;
    if (s.charge !== undefined && s.charge > (r.charge ?? 0)) r.charge = s.charge;
    if (s.repetitions !== undefined && s.repetitions > (r.repetitions ?? 0)) r.repetitions = s.repetitions;
    if (s.duree !== undefined && s.duree > (r.duree ?? 0)) r.duree = s.duree;
    const e = epley(s.charge, s.repetitions);
    if (e !== null && e > (r.unRm ?? 0)) r.unRm = e;
  }
  return r;
}

export type TypeRecord = keyof Records;

export const LIBELLES_RECORD: Record<TypeRecord, string> = {
  charge: 'Charge',
  repetitions: 'Répétitions',
  duree: 'Durée',
  unRm: '1RM estimé',
};

/** Un record en clair : « 1RM estimé 52,5 kg », « charge de 20 kg », « 12 répétitions », « 45 s de tenue ». */
export function texteRecord(type: TypeRecord, valeur: number): string {
  const n = String(Math.round(valeur * 10) / 10).replace('.', ',');
  switch (type) {
    case 'unRm':
      return `1RM estimé ${n}\u00a0kg`;
    case 'charge':
      return `charge de ${n}\u00a0kg`;
    case 'repetitions':
      return `${n} répétition${valeur >= 2 ? 's' : ''}`;
    case 'duree':
      return `${n}\u00a0s de tenue`;
  }
}

/** Records battus par une séance, comparés à l’historique d’avant (un premier essai n’est pas un record). */
export function recordsBattus(seance: readonly Serie[], avant: readonly Serie[]): { exerciceId: string; type: TypeRecord; valeur: number }[] {
  const battus: { exerciceId: string; type: TypeRecord; valeur: number }[] = [];
  const ids = [...new Set(seance.filter(travail).map((s) => s.exerciceId))];
  for (const id of ids) {
    const historique = avant.filter((s) => s.exerciceId === id && travail(s));
    if (historique.length === 0) continue;
    const ancien = records(historique);
    const nouveau = records(seance.filter((s) => s.exerciceId === id));
    for (const type of ['unRm', 'charge', 'repetitions', 'duree'] as const) {
      // Avec une charge, plus de répétitions à une charge plus légère n’est pas un record.
      if (type === 'repetitions' && nouveau.charge !== undefined) continue;
      const n = nouveau[type];
      const a = ancien[type];
      if (n !== undefined && a !== undefined && n > a) battus.push({ exerciceId: id, type, valeur: n });
    }
  }
  return battus;
}

/** Point d’une courbe : meilleure valeur de chaque séance (1RM estimé, sinon répétitions, sinon durée). */
export function courbe(series: readonly Serie[]): { date: number; valeur: number; mesure: TypeRecord }[] {
  const parSeance = new Map<string, Serie[]>();
  for (const s of series) if (travail(s)) parSeance.set(s.seanceId, [...(parSeance.get(s.seanceId) ?? []), s]);
  const points: { date: number; valeur: number; mesure: TypeRecord }[] = [];
  for (const liste of parSeance.values()) {
    const r = records(liste);
    const date = Math.min(...liste.map((s) => s.horodatage));
    if (r.unRm !== undefined) points.push({ date, valeur: r.unRm, mesure: 'unRm' });
    else if (r.repetitions !== undefined) points.push({ date, valeur: r.repetitions, mesure: 'repetitions' });
    else if (r.duree !== undefined) points.push({ date, valeur: r.duree, mesure: 'duree' });
  }
  return points.sort((a, b) => a.date - b.date);
}

/** Chiffres clés d’Aujourd’hui (spec 008) : séries de travail des 7 derniers jours, exercices en record sur 28 jours. */
export function chiffresRecents(series: readonly Serie[], maintenant: number): { series7j: number; records28j: number } {
  const jour = 86_400_000;
  const series7j = series.filter((s) => travail(s) && s.horodatage >= maintenant - 7 * jour && s.horodatage <= maintenant).length;
  const parSeance = new Map<string, Serie[]>();
  for (const s of series) if (s.horodatage >= maintenant - 28 * jour && s.horodatage <= maintenant) parSeance.set(s.seanceId, [...(parSeance.get(s.seanceId) ?? []), s]);
  let records28j = 0;
  for (const liste of parSeance.values()) {
    const debut = Math.min(...liste.map((s) => s.horodatage));
    // Un exercice qui bat plusieurs records (charge et 1RM) compte une fois.
    records28j += new Set(recordsBattus(liste, series.filter((s) => s.horodatage < debut)).map((r) => r.exerciceId)).size;
  }
  return { series7j, records28j };
}
