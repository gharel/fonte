// Problèmes de santé couverts (docs/PLAN.md § 7, ADR 0004) : précautions générales, jamais un soin.
import type { Atout, Contrainte } from '../domaine/types';

export type NiveauSante = 'privilegier' | 'adapter' | 'eviter';

export interface RegleSante {
  /** Étiquette d’exercice lue (contrainte ou atout). */
  etiquette: Contrainte | Atout;
  niveau: NiveauSante;
  /** Niveau plus strict quand le problème est « en cours » (sinon le même). */
  enCours?: NiveauSante;
  /** Pourquoi et comment, en une phrase. */
  texte: string;
}

export interface ProblemeSante {
  id: string;
  /** Numéro unique et stable (1..N), écrit dans les données. */
  num: number;
  nom: string;
  /** Libellé court pour les pastilles et les listes. */
  court: string;
  famille: 'dos' | 'articulations' | 'tendons' | 'general' | 'femmes';
  /** Problème durable : pas de choix « en cours » ou « ancien ». */
  durable?: boolean;
  /** Ce que dit la recherche, en deux ou trois phrases. */
  recherche: string[];
  privilegier: string[];
  adapter: string[];
  eviter: string[];
  /** Signes qui imposent de consulter. */
  consulter: string[];
  regles: RegleSante[];
  sources: string[];
}

export const MENTION_SANTE = 'Fonte ne remplace pas l’avis d’un professionnel de santé.';

export const PROBLEMES: ProblemeSante[] = [
  {
    id: 'lombalgie',
    num: 1,
    nom: 'Mal de dos (lombalgie commune)',
    court: 'Mal de dos',
    famille: 'dos',
    recherche: [
      'Rester actif fait partie du traitement : le repos au lit retarde la reprise.',
      'L’exercice réduit la douleur et l’incapacité de la lombalgie chronique ; aucun type d’exercice ne surpasse nettement les autres, le meilleur est celui que l’on fait.',
      'Le soulevé de terre progressif a été étudié chez des personnes lombalgiques, avec des résultats comparables aux exercices de contrôle moteur.',
    ],
    privilegier: [
      'Bouger chaque jour, à un niveau supportable.',
      'Gainage qui résiste au mouvement : bird dog, dead bug, gainage latéral.',
      'Charnière de hanche apprise à vide puis chargée peu à peu.',
      'Extension du dos et renforcement des fessiers.',
    ],
    adapter: [
      'Flexion du dos sous charge (crunch lesté, sit-up) : selon la tolérance.',
      'Charges lourdes sur la colonne (squat et fentes lourds) : charge réduite, amplitude tolérée.',
      'Torsion sous charge : lente et légère.',
    ],
    eviter: ['En crise : les mouvements qui reproduisent ou aggravent nettement la douleur.'],
    consulter: [
      'Perte de force dans une jambe, engourdissement du périnée, troubles urinaires ou de l’émission des selles : urgence.',
      'Douleur la nuit ou au repos qui ne cède pas, fièvre, amaigrissement inexpliqué ou antécédent de cancer.',
      'Douleur après une chute ou un choc, ou premier épisode avant 20 ans ou après 55 ans.',
    ],
    regles: [
      { etiquette: 'flexion-lombaire-chargee', niveau: 'adapter', texte: 'Enroulement du dos sous charge : à doser selon la tolérance, amplitude réduite si la douleur augmente.' },
      { etiquette: 'charge-axiale', niveau: 'adapter', texte: 'Charge lourde sur la colonne : préférez une charge modérée et une amplitude sans douleur.' },
      { etiquette: 'torsion-chargee', niveau: 'adapter', texte: 'Torsion sous charge : lente, légère, à arrêter si la douleur monte.' },
      { etiquette: 'anti-extension', niveau: 'privilegier', texte: 'Gainage qui résiste à la cambrure : bien toléré et utile au quotidien.' },
      { etiquette: 'anti-rotation', niveau: 'privilegier', texte: 'Gainage qui résiste à la rotation : renforce sans charger la colonne.' },
      { etiquette: 'anti-flexion-laterale', niveau: 'privilegier', texte: 'Gainage latéral : sollicite les muscles du tronc sans compression forte.' },
      { etiquette: 'extension-dos', niveau: 'privilegier', texte: 'Renforcement des extenseurs du dos, progressif.' },
      { etiquette: 'charniere-hanche', niveau: 'privilegier', texte: 'Charnière de hanche : apprenez-la à vide, puis chargez peu à peu.' },
    ],
    sources: ['33a', '33b', '33c', '33e', 'G1', 'G8'],
  },
  {
    id: 'sciatique',
    num: 2,
    nom: 'Sciatique, hernie discale',
    court: 'Sciatique',
    famille: 'dos',
    recherche: [
      'Rester actif est conseillé ; le repos strict n’accélère pas la guérison.',
      'L’exercice aide surtout à moyen terme ; l’effet sur la douleur aiguë est modeste.',
      'Le repère pratique : la douleur qui descend dans la jambe pendant ou après un exercice est un signal pour l’adapter.',
    ],
    privilegier: ['Marche et exercices bien tolérés.', 'Gainage sans douleur dans la jambe.'],
    adapter: [
      'Tout ce qui fait descendre la douleur dans la jambe : amplitude réduite, charge plus légère ou autre exercice.',
      'Charges lourdes sur la colonne et torsions chargées.',
    ],
    eviter: ['En crise : flexion du dos sous charge et sauts.'],
    consulter: [
      'Baisse de force ou paralysie d’une jambe, perte de sensibilité du périnée, troubles urinaires : urgence.',
      'Douleur insupportable malgré le traitement, ou qui s’aggrave nettement.',
    ],
    regles: [
      { etiquette: 'flexion-lombaire-chargee', niveau: 'adapter', enCours: 'eviter', texte: 'Enroulement du dos sous charge : il augmente la pression sur le disque ; en crise, mieux vaut s’en passer.' },
      { etiquette: 'impact', niveau: 'adapter', enCours: 'eviter', texte: 'Sauts et réceptions : à reprendre quand la douleur dans la jambe a disparu.' },
      { etiquette: 'charge-axiale', niveau: 'adapter', texte: 'Charge lourde sur la colonne : réduisez la charge, arrêtez si la douleur descend dans la jambe.' },
      { etiquette: 'torsion-chargee', niveau: 'adapter', texte: 'Torsion sous charge : légère et lente, ou remplacée.' },
      { etiquette: 'anti-extension', niveau: 'privilegier', texte: 'Gainage bien toléré en général.' },
      { etiquette: 'faible-impact', niveau: 'privilegier', texte: 'Activité sans impact : aide à rester actif.' },
    ],
    sources: ['34a', '34b', '34c', '33d', 'G2', 'G3'],
  },
  {
    id: 'cervicalgie',
    num: 3,
    nom: 'Douleur de nuque (cervicalgie)',
    court: 'Nuque',
    famille: 'dos',
    recherche: [
      'Le renforcement de la nuque, des épaules et du haut du dos réduit la douleur chronique de nuque.',
      'L’étirement seul n’a pas montré d’effet net.',
    ],
    privilegier: ['Rowing, oiseau, face pull, rentrer le menton.'],
    adapter: ['Exercices tête en bas et derrière la nuque.'],
    eviter: [],
    consulter: [
      'Engourdissement ou faiblesse dans un bras, vertiges, troubles de la vision ou de la parole : avis médical rapide.',
      'Douleur après un choc ou une chute, fièvre avec raideur de nuque : urgence.',
    ],
    regles: [
      { etiquette: 'stabilisation-omoplate', niveau: 'privilegier', texte: 'Renforcement du haut du dos : c’est ce qui a fait ses preuves pour la nuque.' },
      { etiquette: 'derriere-nuque', niveau: 'adapter', texte: 'Derrière la nuque : la tête part en avant ; préférez devant.' },
      { etiquette: 'tete-en-bas', niveau: 'adapter', texte: 'Tête en bas : charge la nuque, à doser.' },
    ],
    sources: ['43b'],
  },
  {
    id: 'epaule',
    num: 4,
    nom: 'Épaule douloureuse',
    court: 'Épaule',
    famille: 'articulations',
    recherche: [
      'Pour la douleur d’épaule dite de conflit, l’exercice fait aussi bien que la chirurgie à moyen terme.',
      'Le renforcement des rotateurs externes et des muscles de l’omoplate est le socle des programmes étudiés.',
      'Le rowing menton combine élévation et rotation interne : la position la plus contraignante pour l’épaule.',
    ],
    privilegier: ['Rotations externes, face pull, tirages, Y T W à l’élastique.'],
    adapter: ['Développé au-dessus de la tête, dips et pompes profondes : amplitude et charge selon la douleur.', 'Suspensions et tractions.'],
    eviter: ['Rowing menton.', 'Développé et tirage derrière la nuque.'],
    consulter: [
      'Pas d’amélioration après deux semaines.',
      'Douleur après une chute, bras qui ne se lève plus, déformation ou fort gonflement : avis médical rapide.',
    ],
    regles: [
      { etiquette: 'epaule-rotation-interne-elevation', niveau: 'eviter', texte: 'Élévation en rotation interne : la position qui pince le plus l’épaule ; un autre exercice fait le même travail.' },
      { etiquette: 'derriere-nuque', niveau: 'eviter', texte: 'Derrière la nuque : rotation externe forcée en élévation ; faites-le devant.' },
      { etiquette: 'epaule-au-dessus-tete', niveau: 'adapter', texte: 'Bras au-dessus de la tête : réduisez l’amplitude ou la charge, prise neutre si possible.' },
      { etiquette: 'epaule-extension-extreme', niveau: 'adapter', texte: 'Épaule en extension extrême (dips, déficit) : descendez moins bas.' },
      { etiquette: 'suspension', niveau: 'adapter', texte: 'Suspension : gardez les épaules engagées, pieds au sol si besoin.' },
      { etiquette: 'rotation-externe-epaule', niveau: 'privilegier', texte: 'Rotateurs externes : base des programmes pour l’épaule.' },
      { etiquette: 'stabilisation-omoplate', niveau: 'privilegier', texte: 'Muscles de l’omoplate : ils placent l’épaule.' },
    ],
    sources: ['42a', '42b', 'G4'],
  },
  {
    id: 'coude',
    num: 5,
    nom: 'Coude (épicondylite, « tennis elbow »)',
    court: 'Coude',
    famille: 'tendons',
    recherche: [
      'L’extension excentrique du poignet, ajoutée aux soins habituels, a nettement amélioré l’épicondylite chronique dans un essai.',
      'La douleur modérée pendant l’exercice est acceptée si elle redescend le lendemain.',
    ],
    privilegier: ['Extension du poignet en excentrique.'],
    adapter: ['Prise en pronation, curls et extensions lourds : prise neutre, charge réduite.', 'Suspensions longues.'],
    eviter: [],
    consulter: ['Gonflement important, coude bloqué, perte de force brutale ou douleur après un choc.'],
    regles: [
      { etiquette: 'excentrique-poignet', niveau: 'privilegier', texte: 'Excentrique du poignet : l’exercice étudié pour l’épicondylite.' },
      { etiquette: 'prise-pronation', niveau: 'adapter', texte: 'Prise en pronation : sollicite les extenseurs du poignet ; prise neutre si douloureux.' },
      { etiquette: 'suspension', niveau: 'adapter', texte: 'Suspension : prise neutre, durée courte.' },
    ],
    sources: ['43a'],
  },
  {
    id: 'poignet',
    num: 6,
    nom: 'Poignet douloureux',
    court: 'Poignet',
    famille: 'articulations',
    recherche: ['Pas d’étude solide sur les appuis : la pratique courante est de garder le poignet droit (poignées, poings, haltères). Preuve faible.'],
    privilegier: ['Appuis sur poignées, poings ou haltères.'],
    adapter: ['Pompes paumes à plat, planche sur les mains, dips : selon la douleur.'],
    eviter: [],
    consulter: ['Douleur après une chute sur la main, gonflement, déformation ou engourdissement des doigts.'],
    regles: [
      { etiquette: 'appui-poignets', niveau: 'adapter', texte: 'Appui poignet cassé : utilisez des poignées ou des haltères pour garder le poignet droit.' },
    ],
    sources: [],
  },
  {
    id: 'genou-avant',
    num: 7,
    nom: 'Genou, douleur à l’avant (fémoro-patellaire)',
    court: 'Genou (avant)',
    famille: 'articulations',
    recherche: [
      'Le renforcement combiné de la hanche et du genou est le traitement de référence.',
      'Avancer le genou devant les orteils déplace la charge vers le genou et l’épargne à la hanche : c’est un réglage, pas une faute.',
    ],
    privilegier: ['Renforcement des fessiers, pont, abduction, chaise contre le mur, squat partiel.'],
    adapter: ['Profondeur du squat et des fentes, sissy squat, sauts : selon la douleur.'],
    eviter: [],
    consulter: ['Genou qui se bloque, ne porte plus le poids du corps ou gonfle fortement : avis médical rapide.'],
    regles: [
      { etiquette: 'flexion-profonde-genou', niveau: 'adapter', texte: 'Genou très fléchi sous charge : descendez jusqu’où c’est indolore.' },
      { etiquette: 'genou-en-avant-charge', niveau: 'adapter', texte: 'Genou loin devant sous charge : réduisez l’amplitude ou reculez le bassin.' },
      { etiquette: 'impact', niveau: 'adapter', texte: 'Sauts : à reprendre quand les squats sont indolores.' },
      { etiquette: 'renfo-fessiers', niveau: 'privilegier', texte: 'Fessiers : ils contrôlent l’axe du genou.' },
      { etiquette: 'isometrique-genou', niveau: 'privilegier', texte: 'Tenue isométrique : souvent bien tolérée et apaisante.' },
    ],
    sources: ['37', '47a', '47b', 'G6'],
  },
  {
    id: 'gonarthrose',
    num: 8,
    nom: 'Arthrose du genou',
    court: 'Arthrose genou',
    famille: 'articulations',
    durable: true,
    recherche: [
      'L’exercice structuré est un traitement de base de l’arthrose du genou : il réduit la douleur et améliore la fonction.',
      'Pendant une poussée (genou chaud, gonflé, douloureux la nuit), on met en pause et on reprend doucement.',
    ],
    privilegier: ['Renforcement des cuisses et des fessiers, exercices fonctionnels, activité sans impact.'],
    adapter: ['Sauts, flexion profonde chargée.'],
    eviter: ['Pendant une poussée : l’exercice intense sur le genou.'],
    consulter: ['Poussée inflammatoire (genou chaud, gonflé, douleur nocturne), blocage ou dérobement.'],
    regles: [
      { etiquette: 'impact', niveau: 'adapter', texte: 'Impacts : remplacez-les par une activité sans saut.' },
      { etiquette: 'flexion-profonde-genou', niveau: 'adapter', texte: 'Flexion profonde chargée : amplitude tolérée.' },
      { etiquette: 'renfo-fessiers', niveau: 'privilegier', texte: 'Renforcement de la hanche : utile au genou.' },
      { etiquette: 'faible-impact', niveau: 'privilegier', texte: 'Sans impact : bien toléré.' },
      { etiquette: 'fonctionnel', niveau: 'privilegier', texte: 'Gestes du quotidien : l’objectif premier.' },
    ],
    sources: ['36a', '36b', 'G5'],
  },
  {
    id: 'coxarthrose',
    num: 9,
    nom: 'Arthrose de la hanche',
    court: 'Arthrose hanche',
    famille: 'articulations',
    durable: true,
    recherche: ['L’exercice est recommandé en première intention dans l’arthrose de la hanche, avec une amplitude tolérée.'],
    privilegier: ['Renforcement des fessiers, amplitude tolérée.'],
    adapter: ['Rotations et flexions extrêmes de hanche, sauts.'],
    eviter: [],
    consulter: ['Poussée inflammatoire, douleur nocturne, boiterie qui s’aggrave.'],
    regles: [
      { etiquette: 'hanche-amplitude-extreme', niveau: 'adapter', texte: 'Amplitude extrême de hanche : restez dans la zone indolore.' },
      { etiquette: 'impact', niveau: 'adapter', texte: 'Impacts : à doser.' },
      { etiquette: 'renfo-fessiers', niveau: 'privilegier', texte: 'Fessiers : soutiennent la hanche.' },
      { etiquette: 'faible-impact', niveau: 'privilegier', texte: 'Sans impact : bien toléré.' },
    ],
    sources: ['36a', 'G5'],
  },
  {
    id: 'achille',
    num: 10,
    nom: 'Tendon d’Achille (tendinopathie)',
    court: 'Achille',
    famille: 'tendons',
    recherche: [
      'Les montées sur pointes lentes et lourdes (3 s pour monter, 3 s pour descendre) donnent d’aussi bons résultats que l’excentrique pur, avec une meilleure adhésion.',
      'Une douleur modérée pendant l’exercice est acceptée si elle redescend le lendemain.',
    ],
    privilegier: ['Mollets lents et lourds, sur une marche.'],
    adapter: ['Sauts, corde à sauter, course.'],
    eviter: [],
    consulter: ['Claquement soudain à l’arrière de la cheville, impossibilité de monter sur la pointe : urgence.'],
    regles: [
      { etiquette: 'impact', niveau: 'adapter', enCours: 'eviter', texte: 'Sauts : à reprendre quand les montées sur pointes lourdes sont indolores.' },
      { etiquette: 'mollets-lents', niveau: 'privilegier', texte: 'Mollets lents et lourds : le protocole étudié.' },
    ],
    sources: ['41a'],
  },
  {
    id: 'rotulien',
    num: 11,
    nom: 'Tendon rotulien (tendinopathie)',
    court: 'Tendon rotulien',
    famille: 'tendons',
    recherche: ['Les squats lents et lourds ont donné de bons résultats durables sur la tendinopathie rotulienne.'],
    privilegier: ['Squats lents et lourds, tenues isométriques.'],
    adapter: ['Sauts et réceptions.'],
    eviter: [],
    consulter: ['Douleur brutale avec perte de l’extension du genou : urgence.'],
    regles: [
      { etiquette: 'impact', niveau: 'adapter', enCours: 'eviter', texte: 'Sauts : à reprendre progressivement.' },
      { etiquette: 'squat-lent', niveau: 'privilegier', texte: 'Squat lent et lourd : le protocole étudié.' },
      { etiquette: 'isometrique-genou', niveau: 'privilegier', texte: 'Tenue isométrique : souvent apaisante.' },
    ],
    sources: ['41b'],
  },
  {
    id: 'hypertension',
    num: 12,
    nom: 'Hypertension artérielle',
    court: 'Tension',
    famille: 'general',
    durable: true,
    recherche: [
      'Toutes les formes d’exercice baissent la pression artérielle ; l’isométrique (chaise contre le mur) a montré l’effet le plus marqué.',
      'Bloquer la respiration pendant l’effort fait monter fortement la pression : expirez pendant la poussée.',
    ],
    privilegier: ['Chaise contre le mur et tenues isométriques modérées, renforcement modéré, expiration pendant l’effort.'],
    adapter: ['Efforts avec blocage de la respiration, charges maximales, tête en bas.'],
    eviter: [],
    consulter: [
      'Tension au repos très élevée : avis médical avant tout effort intense.',
      'Douleur dans la poitrine, essoufflement inhabituel, malaise : arrêt et urgence (15 ou 112).',
    ],
    regles: [
      { etiquette: 'apnee-probable', niveau: 'adapter', texte: 'Effort avec blocage probable : charge modérée, expirez pendant la poussée.' },
      { etiquette: 'tete-en-bas', niveau: 'adapter', texte: 'Tête en bas : augmente la pression dans la tête, à limiter.' },
      { etiquette: 'isometrique-genou', niveau: 'privilegier', texte: 'Chaise contre le mur : l’isométrique a le plus d’effet sur la tension.' },
      { etiquette: 'isometrique', niveau: 'privilegier', texte: 'Tenue isométrique modérée, en respirant.' },
    ],
    sources: ['35', 'G7'],
  },
  {
    id: 'cardiaque',
    num: 13,
    nom: 'Maladie cardiovasculaire',
    court: 'Cœur',
    famille: 'general',
    durable: true,
    recherche: ['Le renforcement modéré est recommandé après feu vert médical, en respirant pendant l’effort et sans aller à l’échec.'],
    privilegier: ['Renforcement modéré, séries loin de l’échec, respiration continue.'],
    adapter: ['Efforts avec blocage de la respiration, efforts maximaux, tête en bas.'],
    eviter: [],
    consulter: [
      'Avant de commencer : feu vert de votre médecin.',
      'Douleur dans la poitrine, palpitations, essoufflement inhabituel, malaise : arrêt et urgence (15 ou 112).',
    ],
    regles: [
      { etiquette: 'apnee-probable', niveau: 'adapter', texte: 'Blocage de la respiration probable : charge modérée, expirez pendant l’effort.' },
      { etiquette: 'tete-en-bas', niveau: 'adapter', texte: 'Tête en bas : à limiter.' },
    ],
    sources: ['46'],
  },
  {
    id: 'diabete',
    num: 14,
    nom: 'Diabète',
    court: 'Diabète',
    famille: 'general',
    durable: true,
    recherche: ['Le renforcement deux à trois fois par semaine améliore le contrôle de la glycémie, seul ou avec l’endurance.'],
    privilegier: ['Renforcement régulier, deux à trois séances par semaine.'],
    adapter: ['Sauts et impacts si les pieds sont fragiles (neuropathie).'],
    eviter: [],
    consulter: [
      'Sous insuline ou sulfamides : contrôlez la glycémie avant et après, gardez du sucre à portée de main.',
      'Plaie ou douleur des pieds, troubles de la vue nouveaux : avis médical.',
    ],
    regles: [{ etiquette: 'impact', niveau: 'adapter', texte: 'Impacts : à éviter si les pieds sont insensibles ou blessés.' }],
    sources: ['39a'],
  },
  {
    id: 'osteoporose',
    num: 15,
    nom: 'Ostéoporose',
    court: 'Ostéoporose',
    famille: 'general',
    durable: true,
    recherche: [
      'Le renforcement progressif et la mise en charge sont recommandés ; un programme lourd encadré a augmenté la densité osseuse sans incident.',
      'La flexion du tronc répétée a été associée à plus de tassements vertébraux que l’extension dans une étude ancienne : on la remplace.',
    ],
    privilegier: ['Charnière de hanche, extension du dos, équilibre, renforcement debout.'],
    adapter: ['Torsion chargée, sauts, risques de chute ; charges lourdes seulement encadrées.'],
    eviter: ['Flexion du tronc chargée : crunch, sit-up, enroulement.'],
    consulter: ['Douleur de dos brutale après un effort ou une chute (tassement possible) : avis médical.'],
    regles: [
      { etiquette: 'flexion-lombaire-chargee', niveau: 'eviter', texte: 'Flexion du tronc chargée : contrainte sur l’avant des vertèbres ; un exercice de gainage la remplace.' },
      { etiquette: 'torsion-chargee', niveau: 'adapter', texte: 'Torsion chargée : à remplacer par l’anti-rotation.' },
      { etiquette: 'impact', niveau: 'adapter', texte: 'Impacts : progressifs et encadrés.' },
      { etiquette: 'chute-possible', niveau: 'adapter', texte: 'Risque de chute : appui à portée de main.' },
      { etiquette: 'charniere-hanche', niveau: 'privilegier', texte: 'Charnière de hanche : renforce sans enrouler le dos.' },
      { etiquette: 'extension-dos', niveau: 'privilegier', texte: 'Extension du dos : recommandée.' },
      { etiquette: 'equilibre', niveau: 'privilegier', texte: 'Équilibre : réduit le risque de chute.' },
      { etiquette: 'mise-en-charge', niveau: 'privilegier', texte: 'Debout, en charge : sollicite l’os.' },
    ],
    sources: ['38a', '38b', '38c'],
  },
  {
    id: 'grossesse',
    num: 16,
    nom: 'Grossesse',
    court: 'Grossesse',
    famille: 'femmes',
    durable: true,
    recherche: [
      'L’activité physique est recommandée pendant une grossesse sans complication, avec l’accord du suivi médical.',
      'Après le premier trimestre, on limite les longues positions sur le dos, les efforts avec blocage de la respiration et les risques de chute.',
    ],
    privilegier: ['Renforcement modéré, marche, mobilité.'],
    adapter: ['Allongée sur le dos, blocage de la respiration, fortes pressions abdominales, impacts, tête en bas.'],
    eviter: ['Exercices à risque de chute ou de choc sur le ventre.'],
    consulter: [
      'Saignement, perte de liquide, contractions régulières, vertige, douleur dans la poitrine ou le mollet, essoufflement avant l’effort : arrêt et avis médical.',
    ],
    regles: [
      { etiquette: 'chute-possible', niveau: 'eviter', texte: 'Risque de chute : à remplacer pendant la grossesse.' },
      { etiquette: 'sur-le-dos', niveau: 'adapter', texte: 'Sur le dos : après le premier trimestre, inclinez le buste ou passez sur le côté.' },
      { etiquette: 'apnee-probable', niveau: 'adapter', texte: 'Blocage de la respiration : charge modérée, respirez pendant l’effort.' },
      { etiquette: 'pression-abdominale', niveau: 'adapter', texte: 'Forte pression abdominale : à remplacer par un gainage doux.' },
      { etiquette: 'impact', niveau: 'adapter', texte: 'Impacts : selon le terme et le confort.' },
      { etiquette: 'tete-en-bas', niveau: 'adapter', texte: 'Tête en bas : à éviter en fin de grossesse.' },
    ],
    sources: ['40'],
  },
  {
    id: 'post-partum',
    num: 17,
    nom: 'Après l’accouchement, diastasis',
    court: 'Post-partum',
    famille: 'femmes',
    recherche: [
      'La rééducation du périnée vient d’abord ; la reprise du renforcement est progressive.',
      'Les études sur le diastasis ne permettent pas de promettre qu’un exercice le « referme » ; les résultats sont contradictoires.',
    ],
    privilegier: ['Renforcement global progressif, gainage doux, marche.'],
    adapter: ['Fortes pressions abdominales et sauts au début.'],
    eviter: [],
    consulter: ['Fuites urinaires, sensation de pesanteur, douleur ou saignement qui reprend : avis d’une sage-femme ou d’un kinésithérapeute.'],
    regles: [
      { etiquette: 'pression-abdominale', niveau: 'adapter', enCours: 'eviter', texte: 'Forte pression abdominale : après la rééducation du périnée, progressivement.' },
      { etiquette: 'impact', niveau: 'adapter', enCours: 'eviter', texte: 'Sauts : après la rééducation du périnée.' },
    ],
    sources: ['40', '40b', '40c', '40d'],
  },
  {
    id: 'hernie-inguinale',
    num: 18,
    nom: 'Hernie inguinale',
    court: 'Hernie inguinale',
    famille: 'general',
    recherche: [
      'Aucune recommandation ne fixe les exercices permis avec une hernie non opérée : l’avis médical prime.',
      'Après opération, la reprise se fait selon le confort, sans délai imposé.',
    ],
    privilegier: ['Avis médical avant de charger.'],
    adapter: ['Charges lourdes avec blocage de la respiration, fortes pressions abdominales.'],
    eviter: [],
    consulter: ['Hernie dure, douloureuse, qui ne rentre plus, avec nausées : urgence.'],
    regles: [
      { etiquette: 'apnee-probable', niveau: 'adapter', texte: 'Blocage de la respiration : augmente la pression dans le ventre.' },
      { etiquette: 'pression-abdominale', niveau: 'adapter', texte: 'Forte pression abdominale : à doser.' },
    ],
    sources: ['40e'],
  },
  {
    id: 'glaucome',
    num: 19,
    nom: 'Glaucome',
    court: 'Glaucome',
    famille: 'general',
    durable: true,
    recherche: ['Bloquer la respiration pendant un effort fait monter la pression dans l’œil chez des personnes en bonne santé ; l’effet chez les personnes atteintes n’est pas mesuré. Preuve faible.'],
    privilegier: ['Expirer pendant l’effort.'],
    adapter: ['Blocage de la respiration, tête en bas.'],
    eviter: [],
    consulter: ['Douleur de l’œil, vision floue ou halos colorés : urgence ophtalmologique.'],
    regles: [
      { etiquette: 'apnee-probable', niveau: 'adapter', texte: 'Blocage de la respiration : expirez pendant l’effort.' },
      { etiquette: 'tete-en-bas', niveau: 'adapter', texte: 'Tête en bas : augmente la pression dans l’œil.' },
    ],
    sources: ['45'],
  },
  {
    id: 'fibromyalgie',
    num: 20,
    nom: 'Fibromyalgie',
    court: 'Fibromyalgie',
    famille: 'general',
    durable: true,
    recherche: ['Le renforcement améliore la douleur et la fonction ; un départ très léger et une progression lente évitent les poussées.'],
    privilegier: ['Charges légères, peu de séries au début, progression lente.'],
    adapter: ['Excentrique intense, gros volume d’emblée.'],
    eviter: [],
    consulter: ['Symptômes nouveaux ou différents de d’habitude : avis médical.'],
    regles: [{ etiquette: 'excentrique-intense', niveau: 'adapter', texte: 'Excentrique intense : courbatures fortes, à introduire très progressivement.' }],
    sources: ['44'],
  },
  {
    id: 'senior',
    num: 21,
    nom: '65 ans et plus',
    court: '65 ans et plus',
    famille: 'general',
    durable: true,
    recherche: [
      'Le renforcement est sûr et efficace à tout âge ; il améliore la force, l’autonomie et réduit le risque de chute.',
      'L’équilibre et les gestes du quotidien sont prioritaires, avec une progression lente.',
    ],
    privilegier: ['Équilibre, exercices fonctionnels (se lever d’une chaise, monter une marche), mise en charge.'],
    adapter: ['Sauts sans préparation, exercices à risque de chute.'],
    eviter: [],
    consulter: ['Chute récente, vertiges, douleur dans la poitrine ou essoufflement inhabituel : avis médical.'],
    regles: [
      { etiquette: 'chute-possible', niveau: 'adapter', texte: 'Risque de chute : appui à portée de main.' },
      { etiquette: 'impact', niveau: 'adapter', texte: 'Sauts : seulement après une préparation.' },
      { etiquette: 'equilibre', niveau: 'privilegier', texte: 'Équilibre : réduit le risque de chute.' },
      { etiquette: 'fonctionnel', niveau: 'privilegier', texte: 'Gestes du quotidien : l’objectif premier.' },
      { etiquette: 'mise-en-charge', niveau: 'privilegier', texte: 'Debout, en charge : bon pour l’os.' },
    ],
    sources: ['39b'],
  },
];

export const PROBLEME_PAR_ID: ReadonlyMap<string, ProblemeSante> = new Map(PROBLEMES.map((p) => [p.id, p]));
