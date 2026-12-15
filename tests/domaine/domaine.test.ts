import { describe, expect, it } from 'vitest';
import { EXERCICES, PAR_ID } from '../../src/donnees/exercices';
import { PROGRAMME_FOURNI } from '../../src/donnees/programmes';
import { ajouterJours, debutSemaine, grilleMois, seancesParSemaine, semainesTenues } from '../../src/domaine/calendrier';
import { composerEchauffement, composerRetourAuCalme, seriesApproche } from '../../src/domaine/echauffement';
import { courbe, epley, records, recordsBattus } from '../../src/domaine/force';
import { faisable, faisableOuVariante, texteMateriel, varianteAFaire } from '../../src/domaine/materiel';
import type { ExerciceModele, ProblemeDeclare, Serie } from '../../src/domaine/modele';
import { REGLAGES_DEFAUT } from '../../src/domaine/modele';
import { notation, score, tierDe } from '../../src/domaine/notation';
import { dernieresSeries, suggerer } from '../../src/domaine/progression';
import { correspond, filtrer, FILTRES_VIDES, parTier, type Contexte } from '../../src/domaine/recherche';
import { adapterProgramme, alternatives } from '../../src/domaine/remplacements';
import { depassements } from '../../src/domaine/frequence';
import { decaler, reposConseille, restant } from '../../src/domaine/repos';
import { aRemplacer, avisSante } from '../../src/domaine/sante';
import { chrono, duree, normaliser } from '../../src/domaine/texte';
import type { Exercice, Materiel } from '../../src/domaine/types';
import { lireVolume, volumeHebdo, volumeRealise } from '../../src/domaine/volume';

const ex = (id: string): Exercice => {
  const e = PAR_ID.get(id);
  if (!e) throw new Error(id);
  return e;
};
const ctx = (materiel: Materiel[] = [], sante: ProblemeDeclare[] = []): Contexte => ({
  materiel: new Set(materiel),
  sante,
  notesPerso: new Map(),
});
const epaule: ProblemeDeclare = { id: 'epaule', etat: 'en-cours', comportement: 'avertir' };

let n = 0;
function serie(p: Partial<Serie>): Serie {
  n++;
  return { id: `s${n}`, seanceId: 'a', cle: 'c', exerciceId: 'souleve-terre-roumain-halteres', ordre: n, type: 'travail', faite: true, horodatage: n, ...p };
}

describe('notation', () => {
  it('suit les repères de la spec', () => {
    expect(score({ etirement: 5, stabilite: 5, progression: 4, amplitude: 5, securite: 4 })).toBe(9.2);
    expect(tierDe(8.5)).toBe('S');
    expect(tierDe(8.49)).toBe('A');
    expect(tierDe(4.4)).toBe('D');
    expect(notation(ex('fente-bulgare'))?.tier).toBe('A');
    expect(notation(ex('extension-triceps-nuque-haltere'))?.tier).toBe('S');
    expect(notation(ex('dips-barres'))?.tier).toBe('S');
    expect(notation(ex('kickback-haltere'))?.tier).toBe('C');
  });

  it('la note personnelle prime, bornée de 0 à 10', () => {
    expect(notation(ex('dead-bug'), 9.04)).toEqual({ score: 9, tier: 'S', perso: true });
    expect(notation(ex('dead-bug'), 14)?.score).toBe(10);
  });

  it('ne note pas les étirements', () => {
    expect(notation(ex('etirement-mollets-mur'))).toBeUndefined();
  });
});

describe('santé', () => {
  it('épaule douloureuse : extension nuque à éviter et remplacé par une alternative compatible', () => {
    const avis = avisSante(ex('extension-triceps-nuque-haltere'), [epaule]);
    expect(avis.niveau).toBe('eviter');
    expect(aRemplacer(ex('extension-triceps-nuque-haltere'), [epaule])).toBe(true);
    const alt = alternatives(ex('extension-triceps-nuque-haltere'), EXERCICES, ctx(['halteres'], [epaule]));
    expect(alt.length).toBeGreaterThan(0);
    expect(alt.every((a) => avisSante(a.exercice, [epaule]).niveau !== 'eviter')).toBe(true);
  });

  it('un problème ancien adoucit « à éviter » en « à adapter »', () => {
    expect(avisSante(ex('extension-triceps-nuque-haltere'), [{ ...epaule, etat: 'ancien' }]).niveau).toBe('adapter');
  });

  it('sciatique en cours : les sauts deviennent à éviter', () => {
    const sciatique: ProblemeDeclare = { id: 'sciatique', etat: 'en-cours', comportement: 'avertir' };
    expect(avisSante(ex('jumping-jack'), [sciatique]).niveau).toBe('eviter');
    expect(avisSante(ex('jumping-jack'), [{ ...sciatique, etat: 'ancien' }]).niveau).toBe('adapter');
  });

  it('les atouts sont « à privilégier »', () => {
    const lombalgie: ProblemeDeclare = { id: 'lombalgie', etat: 'ancien', comportement: 'avertir' };
    expect(avisSante(ex('bird-dog'), [lombalgie]).niveau).toBe('privilegier');
  });

  it('« remplacer » écarte aussi les exercices à adapter', () => {
    const genou: ProblemeDeclare = { id: 'genou-avant', etat: 'en-cours', comportement: 'remplacer' };
    expect(aRemplacer(ex('squat'), [genou])).toBe(true);
    expect(aRemplacer(ex('souleve-terre-roumain-halteres'), [{ ...genou, comportement: 'avertir' }])).toBe(false);
  });

  it('sans problème déclaré, aucun avis', () => {
    expect(avisSante(ex('extension-triceps-nuque-haltere'), [])).toEqual({ niveau: null, avis: [] });
  });
});

describe('matériel et recherche', () => {
  it('poids du corps toujours faisable ; chaise, mur et tapis ne sont jamais demandés', () => {
    expect(faisable(ex('squat'), new Set())).toBe(true);
    expect(faisable(ex('chaise-murale'), new Set())).toBe(true);
    expect(faisable(ex('traction-pronation'), new Set())).toBe(false);
    expect(faisable(ex('traction-pronation'), new Set(['barre-traction']))).toBe(true);
    expect(texteMateriel(['halteres', 'banc'])).toBe('Haltères et banc plat');
    expect(texteMateriel([])).toBe('Aucun matériel');
  });

  it('recherche sans accents ni casse, par alias', () => {
    expect(normaliser('Élévations Latérales')).toBe('elevations laterales');
    expect(correspond(ex('dips-barres'), 'DIPS')).toBe(true);
    expect(correspond(ex('souleve-terre-roumain-halteres'), 'rdl')).toBe(true);
    expect(correspond(ex('pompe-deficit'), 'traction')).toBe(false);
  });

  it('filtre mon matériel et la santé', () => {
    const sansMateriel = filtrer(EXERCICES, FILTRES_VIDES, ctx());
    expect(sansMateriel.some((e) => e.id === 'squat')).toBe(true);
    expect(sansMateriel.some((e) => e.id === 'ecarte-halteres')).toBe(false);
    const sante = filtrer(EXERCICES, { ...FILTRES_VIDES, materiel: 'tout' }, ctx([], [epaule]));
    expect(sante.some((e) => e.id === 'rowing-menton-halteres')).toBe(false);
  });

  it('tier list : chaque exercice noté une fois, S en premier', () => {
    const groupes = parTier(EXERCICES, new Map());
    const total = [...groupes.values()].reduce((s, l) => s + l.length, 0);
    expect(total).toBe(EXERCICES.filter((e) => e.note).length);
    expect([...groupes.keys()]).toEqual(['S', 'A', 'B', 'C', 'D']);
  });
});

describe('programmes et remplacements', () => {
  it('Full body sans matériel et mal de dos ancien : remplacé au poids du corps, sinon signalé', () => {
    const programme = PROGRAMME_FOURNI.get('full-body');
    if (!programme) throw new Error('full-body');
    const c = ctx([], [{ id: 'lombalgie', etat: 'ancien', comportement: 'avertir' }]);
    const { programme: adapte, remplacements } = adapterProgramme(programme, PAR_ID, EXERCICES, c);
    const restants = adapte.seances.flatMap((s) => s.exercices).filter((l) => !faisableOuVariante(ex(l.exerciceId), c.materiel));
    expect(restants.length).toBe(remplacements.filter((r) => r.apres === null).length);
    expect(restants.length).toBeLessThan(adapte.seances[0]?.exercices.length ?? 0);
  });

  it('un programme adapté aux élastiques : chaque exercice se fait, tel quel ou en variante', () => {
    const programme = PROGRAMME_FOURNI.get('ppl');
    if (!programme) throw new Error('ppl');
    const c = ctx(['elastique', 'ancrage-porte']);
    const { programme: adapte, remplacements } = adapterProgramme(programme, PAR_ID, EXERCICES, c);
    const restants = adapte.seances.flatMap((s) => s.exercices).filter((l) => !faisableOuVariante(ex(l.exerciceId), c.materiel));
    expect(restants.length).toBe(remplacements.filter((r) => r.apres === null).length);
  });

  it('adapter ne fait jamais dépasser deux exercices par muscle (spec 014)', () => {
    for (const p of PROGRAMME_FOURNI.values())
      for (const materiel of [[], ['elastique', 'ancrage-porte'], ['halteres']] as Materiel[][]) {
        const { programme: adapte } = adapterProgramme(p, PAR_ID, EXERCICES, ctx(materiel));
        expect(depassements(adapte, PAR_ID), `${p.id} ${materiel.join(',')}`).toEqual([]);
      }
  });

  it('variante à faire : la première déclinaison faisable quand l’exercice ne l’est pas', () => {
    expect(varianteAFaire(ex('squat'), new Set())).toBeUndefined();
    expect(varianteAFaire(ex('traction-australienne'), new Set(['halteres']))?.id).toBe('rowing-unilateral-haltere');
    expect(varianteAFaire(ex('curl-halteres'), new Set(['elastique']))?.id).toBe('curl-elastique');
    expect(faisableOuVariante(ex('curl-halteres'), new Set())).toBe(false);
  });

  it('volume hebdomadaire : 1 pour un muscle principal, 0,5 pour un secondaire', () => {
    const programme = PROGRAMME_FOURNI.get('half-body');
    if (!programme) throw new Error('half-body');
    const v = volumeHebdo(programme, PAR_ID);
    expect(v.get('quadriceps') ?? 0).toBeGreaterThan(4);
    expect(lireVolume(3)).toBe('faible');
    expect(lireVolume(12)).toBe('croissance');
    expect(lireVolume(25)).toBe('eleve');
  });

  it('volume réalisé : séries de travail validées seulement', () => {
    const s = [serie({ exerciceId: 'pompe-deficit', horodatage: 10 }), serie({ exerciceId: 'pompe-deficit', horodatage: 10, type: 'echauffement' }), serie({ exerciceId: 'pompe-deficit', horodatage: 10, faite: false })];
    expect(volumeRealise(s, PAR_ID, 0).get('pectoraux')).toBe(1);
  });
});

describe('progression', () => {
  const ligne: ExerciceModele = { cle: 'c', exerciceId: 'souleve-terre-roumain-halteres', series: 3, repetitions: [8, 12], rir: 2, progression: 'double' };

  it('double progression : charge augmentée quand toutes les séries touchent le haut', () => {
    const p = [12, 12, 12].map((r) => serie({ charge: 20, repetitions: r, rir: 2 }));
    expect(suggerer(ligne, ex('souleve-terre-roumain-halteres'), p, 2)).toMatchObject({ charge: 22, quantite: 8 });
  });

  it('double progression : sinon une répétition de plus, même charge', () => {
    const p = [12, 10, 9].map((r) => serie({ charge: 20, repetitions: r }));
    expect(suggerer(ligne, ex('souleve-terre-roumain-halteres'), p, 2)).toMatchObject({ charge: 20, quantite: 10, message: null });
  });

  it('variante : propose l’exercice plus difficile', () => {
    const l: ExerciceModele = { ...ligne, exerciceId: 'traction-australienne', repetitions: [5, 8], progression: 'variante' };
    const p = [8, 8, 8].map((r) => serie({ exerciceId: 'traction-australienne', repetitions: r }));
    expect(suggerer(l, ex('traction-australienne'), p, 2).variante).toBe(ex('traction-australienne').plusDifficile[0]);
  });

  it('durée : +5 s jusqu’à 60 s', () => {
    const l: ExerciceModele = { ...ligne, exerciceId: 'planche', repetitions: [20, 45], progression: 'duree' };
    const p = [30, 32, 30].map((d) => serie({ exerciceId: 'planche', duree: d }));
    expect(suggerer(l, ex('planche'), p, 2).quantite).toBe(35);
  });

  it('première fois : bas de la fourchette, sans charge', () => {
    expect(suggerer(ligne, ex('souleve-terre-roumain-halteres'), [], 2)).toEqual({ quantite: 8, message: null });
  });

  it('dernières séries : la séance la plus récente', () => {
    const s = [serie({ seanceId: 'x', horodatage: 1 }), serie({ seanceId: 'y', horodatage: 5 }), serie({ seanceId: 'y', horodatage: 6 })];
    expect(dernieresSeries(s, 'souleve-terre-roumain-halteres').map((x) => x.seanceId)).toEqual(['y', 'y']);
  });
});

describe('échauffement et retour au calme', () => {
  it('séries d’approche à 50, 70 et 85 %, arrondies au palier', () => {
    expect(seriesApproche(40, 2)).toEqual([
      { pourcent: 50, repetitions: 8, charge: 20 },
      { pourcent: 70, repetitions: 4, charge: 28 },
      { pourcent: 85, repetitions: 2, charge: 34 },
    ]);
    expect(seriesApproche(4, 2)).toEqual([]);
  });

  it('échauffement : général puis mobilité des articulations de la séance', () => {
    const seance = ['squat', 'ecarte-halteres'].map(ex);
    const e = composerEchauffement(seance, EXERCICES, { materiel: new Set(), sante: [] });
    expect(e.length).toBeGreaterThanOrEqual(3);
    expect(ex(e[0]?.exerciceId ?? '').type).toBe('echauffement');
  });

  it('échauffement sans saut si les sauts sont déconseillés', () => {
    const e = composerEchauffement([ex('pompe-deficit')], EXERCICES, { materiel: new Set(), sante: [{ id: 'achille', etat: 'en-cours', comportement: 'avertir' }] });
    expect(e.every((x) => !ex(x.exerciceId).contraintes.includes('impact'))).toBe(true);
  });

  it('retour au calme : des étirements des muscles travaillés', () => {
    const r = composerRetourAuCalme([{ exercice: ex('squat'), series: 3 }, { exercice: ex('pompe-deficit'), series: 3 }], EXERCICES, { materiel: new Set(), sante: [] });
    expect(r.length).toBeGreaterThan(0);
    expect(r.every((x) => ex(x.exerciceId).type === 'etirement')).toBe(true);
  });
});

describe('records', () => {
  it('Epley seulement de 1 à 12 répétitions', () => {
    expect(epley(100, 1)).toBe(100);
    expect(epley(100, 10)).toBe(133.3);
    expect(epley(100, 13)).toBeNull();
    expect(epley(undefined, 5)).toBeNull();
  });

  it('records et records battus', () => {
    const avant = [serie({ seanceId: 'a', charge: 20, repetitions: 10 })];
    const apres = [serie({ seanceId: 'b', charge: 22, repetitions: 10 })];
    expect(records(avant)).toMatchObject({ charge: 20, repetitions: 10 });
    expect(recordsBattus(apres, avant).map((r) => r.type)).toEqual(['unRm', 'charge']);
    expect(recordsBattus(apres, [])).toEqual([]);
    expect(courbe([...avant, ...apres]).length).toBe(2);
  });
});

describe('repos et minuteur', () => {
  it('repos par défaut selon le type', () => {
    expect(reposConseille(ex('souleve-terre-roumain-halteres'), undefined, REGLAGES_DEFAUT)).toBe(150);
    expect(reposConseille(ex('curl-halteres'), undefined, REGLAGES_DEFAUT)).toBe(90);
    expect(reposConseille(ex('planche'), undefined, REGLAGES_DEFAUT)).toBe(60);
    expect(reposConseille(ex('souleve-terre-roumain-halteres'), { superset: 'A' }, REGLAGES_DEFAUT)).toBe(90);
    expect(reposConseille(ex('souleve-terre-roumain-halteres'), { repos: 30 }, REGLAGES_DEFAUT)).toBe(30);
  });

  it('heure de fin : juste après deux minutes en arrière-plan', () => {
    const fin = 1_000_000 + 150_000;
    expect(restant(fin, 1_000_000 + 120_000)).toBe(30);
    expect(restant(fin, fin + 5000)).toBe(0);
    expect(decaler(fin, -15, 1_000_000)).toBe(fin - 15_000);
    expect(decaler(fin, -300, 1_000_000)).toBe(1_000_000);
  });

  it('affichage des durées', () => {
    expect(chrono(125)).toBe('2:05');
    expect(duree(90)).toBe('1 min 30');
    expect(duree(45)).toBe('45 s');
  });
});

describe('calendrier', () => {
  it('la semaine commence le lundi', () => {
    const jeudi = new Date(2026, 11, 3, 15).getTime();
    expect(new Date(debutSemaine(jeudi)).getDay()).toBe(1);
    expect(grilleMois(2026, 11).length % 7).toBe(0);
  });

  it('régularité : semaines tenues d’affilée', () => {
    const maintenant = new Date(2026, 11, 3, 12).getTime();
    const lundi = debutSemaine(maintenant);
    const dates = [ajouterJours(lundi, -7), ajouterJours(lundi, -5), ajouterJours(lundi, -14), ajouterJours(lundi, -12), ajouterJours(lundi, 1)];
    expect(semainesTenues(dates, 2, maintenant)).toBe(2);
    expect(seancesParSemaine(dates, 3, maintenant).map((s) => s.nombre)).toEqual([2, 2, 1]);
  });
});
