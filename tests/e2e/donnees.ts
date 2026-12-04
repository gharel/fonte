// Données réalistes pour les tests d’interface : six semaines d’entraînement sur le programme « Haltères et banc ».
import { PROGRAMME_FOURNI } from '../../src/donnees/programmes';
import { PAR_ID } from '../../src/donnees/exercices';
import { creerSauvegarde, type Sauvegarde } from '../../src/domaine/sauvegarde';
import { profilDefaut, type Seance, type Serie } from '../../src/domaine/modele';

const JOUR = 86_400_000;

export function sauvegardeDeTest(maintenant = Date.now()): Sauvegarde {
  const programme = PROGRAMME_FOURNI.get('halteres-banc');
  if (!programme) throw new Error('programme manquant');
  const seances: Seance[] = [];
  const series: Serie[] = [];
  let n = 0;
  // 3 séances par semaine pendant 6 semaines, la dernière il y a 1 jour.
  for (let semaine = 5; semaine >= 0; semaine--) {
    for (const decalage of [5, 3, 1]) {
      const modele = programme.seances[n % programme.seances.length];
      if (!modele) continue;
      const debut = maintenant - (semaine * 7 + decalage) * JOUR - 18 * 3_600_000;
      const id = `seance-${n}`;
      seances.push({
        id,
        nom: modele.nom,
        programmeId: programme.id,
        modeleId: modele.id,
        debut,
        fin: debut + 52 * 60_000,
        etat: 'finie',
        phase: 'bilan',
        lignes: modele.exercices.map((l) => ({ ...l })),
        echauffement: [],
        retour: [],
        courante: 0,
        notes: n === 4 ? 'Bonne séance, prise plus stable au rowing.' : '',
        ressenti: n % 3 === 0 ? 'dur' : 'juste',
        ...(n === 7 ? { douleur: { niveau: 3, lieu: 'Bas du dos' } } : {}),
      });
      modele.exercices.forEach((l, i) => {
        const ex = PAR_ID.get(l.exerciceId);
        if (!ex) return;
        const progression = Math.floor(n / 3);
        for (let k = 0; k < l.series; k++) {
          const charge = ex.charge === 'externe' ? 8 + 2 * Math.floor(progression / 2) + (i % 3) * 4 : undefined;
          const quantite = l.repetitions[0] + ((progression + k) % (l.repetitions[1] - l.repetitions[0] + 1));
          series.push({
            id: `${id}-${l.cle}-${k}`,
            seanceId: id,
            cle: l.cle,
            exerciceId: l.exerciceId,
            ordre: k + 1,
            type: 'travail',
            ...(charge !== undefined ? { charge } : {}),
            ...(ex.mesure === 'duree' ? { duree: quantite } : { repetitions: quantite }),
            rir: 2 - (k % 2),
            faite: true,
            horodatage: debut + (i * 6 + k * 2) * 60_000,
          });
        }
      });
      n++;
    }
  }
  const profil = {
    ...profilDefaut(),
    materiel: ['halteres', 'banc', 'banc-inclinable', 'elastique', 'ancrage-porte', 'barre-traction'] as Sauvegarde['profil']['materiel'],
    poidsCorps: 72,
    sante: [{ id: 'lombalgie', etat: 'ancien' as const, comportement: 'avertir' as const }],
    objectif: 'muscle' as const,
    niveau: 2 as const,
    seancesParSemaine: 3,
    accueilFait: true,
    programmeActif: programme.id,
    prochaineSeance: n % programme.seances.length,
  };
  return creerSauvegarde({ profil, programmes: [], seances, series, notesPerso: [{ exerciceId: 'pompe', note: 8.2 }] }, maintenant);
}
