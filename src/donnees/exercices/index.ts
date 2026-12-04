import type { Exercice } from '../../domaine/types';
import { CHARGES_LIBRES } from './charges-libres';
import { ECHAUFFEMENT_MOBILITE_ETIREMENTS } from './echauffement-mobilite-etirements';
import { ELASTIQUES_POULIE_SUSPENSION } from './elastiques-poulie-suspension';
import { POIDS_DU_CORPS } from './poids-du-corps';

export const EXERCICES: Exercice[] = [
  ...POIDS_DU_CORPS,
  ...CHARGES_LIBRES,
  ...ELASTIQUES_POULIE_SUSPENSION,
  ...ECHAUFFEMENT_MOBILITE_ETIREMENTS,
];

export const PAR_ID: ReadonlyMap<string, Exercice> = new Map(EXERCICES.map((e) => [e.id, e]));

export function exercice(id: string): Exercice {
  const e = PAR_ID.get(id);
  if (!e) throw new Error(`Exercice inconnu : ${id}`);
  return e;
}
