# Fonte : plan et spécifications

Application web installable (PWA) de musculation **à la maison** : séances avec échauffement et étirements, journal des séries, répétitions et charges, minuteur de repos réglable, programmes, bibliothèque d’exercices notée en « tier list », précautions par problème de santé. En français, hors ligne, sans compte : les données restent sur l’appareil.

Ce document est la référence produit. La science qui fonde chaque réglage est dans `docs/RECHERCHE.md` (numéros entre crochets, par exemple [1] pour Maeo 2023), l’analyse des applis existantes dans `docs/BENCHMARK.md`, les décisions dans `docs/adr/`.

## 1. Pour qui, pour quoi

- **Qui** : une personne qui s’entraîne chez elle, du débutant au pratiquant avancé de calisthénie, avec peu ou beaucoup de matériel (rien, élastiques, haltères, banc, barre de traction, poulie, anneaux, kettlebell…), parfois avec un problème de santé (mal de dos, sciatique, épaule, genou, tension…).
- **Le besoin** : savoir **quoi faire** (programme adapté au matériel et à la santé), **le faire bien** (consignes, échauffement, repos minuté), **voir qu’on progresse** (journal, records, volume par muscle).
- **Ce qui manque ailleurs** (benchmark) : un journal local sans compte ni abonnement, en français, qui sert aussi bien le poids du corps que les haltères, relie échauffement, force et étirements dans la même séance, et tient compte de la santé avec des règles sourcées.

## 2. Principes

1. **Fondé sur les études, honnête sur leurs limites.** Chaque réglage par défaut renvoie à `RECHERCHE.md` ; une preuve faible est dite faible. La note des exercices est une **opinion éditoriale argumentée**, pas une donnée scientifique.
2. **Bien-être, pas médecine.** Fonte donne des précautions générales et renvoie vers un professionnel ; il ne diagnostique pas, ne soigne pas, ne promet rien (§ 10).
3. **Local d’abord.** IndexedDB, aucun compte, aucune requête réseau après le chargement, export et import en un geste.
4. **Rapide en séance.** Une série se valide en un toucher ; tout est prérempli depuis la dernière fois.
5. **Le matériel décide.** On déclare son matériel une fois ; la bibliothèque, les programmes et les remplacements s’y adaptent.
6. **Sobre.** Socle shadcn des applis perso (`perso/design.md`), une couleur de marque, aucune animation gratuite.

## 3. Identité

| Élément | Valeur |
|---|---|
| Nom | **Fonte** (« faire de la fonte ») |
| Dossier, dépôt | `www/fonte`, `gharel/fonte` (créé après validation) |
| Adresse | https://gharel.github.io/fonte/ |
| Icône | haltère classique en biais, blanche sur tuile de la marque (planche du 4 décembre 2026, n° 2) |
| Marque | bleu franc, teinte 250 : `--marque: oklch(0.5 0.14 250)` (#0465af), `--marque-sombre: oklch(0.8 0.104 250)` (#89c3fe) |
| Police | Inter (socle) |

Écart assumé à `perso/design.md` § 3.2 : la teinte 250 est à 12° du bleu nuit de Hometastic (règle des 25°), choix de l’utilisateur le 4 décembre 2026 ; la différence de clarté (#0465af contre #22416a) les distingue.

## 4. Navigation et écrans

Cinq onglets en bas sur téléphone, barre latérale dès 900 px (`perso/design.md` § 7) :

| Onglet | Rôle |
|---|---|
| **Aujourd’hui** | Prochaine séance du programme et sa durée, séance courte du jour, démarrer, semaine en cours, raccourcis (échauffement seul, mobilité 10 min, étirements, séance libre) |
| **Exercices** | Bibliothèque : recherche, filtres, liste ou tier list ; fiche d’exercice |
| **Programmes** | Programmes fournis et personnels, programme sur mesure, éditeur, volume hebdomadaire par muscle |
| **Progrès** | Historique, records, courbes, statistiques (tonnage, volume par muscle), régularité |
| **Profil** | Matériel, santé, niveau et objectif, réglages, sauvegarde, à propos et sources |

Écrans plein écran hors onglets : **Séance en cours** (avec mini-lecteur quand on la réduit), **Fiche exercice**, **Fiche santé**, **Éditeur de séance**, **Bilan de séance**. Routage par ancre (`#exercices/pompe`), retour système respecté.

Premier lancement : trois écrans facultatifs (matériel, santé, objectif et niveau), puis proposition d’un programme. Tout est modifiable ensuite dans Profil.

## 5. Bibliothèque d’exercices

### 5.1 Contenu

**75 exercices** écrits en français pour Fonte (pas de reprise de texte d’une autre base), depuis la spec 013 du 11 décembre 2026 (229 auparavant) : 38 de force ou de gainage, au poids du corps d’abord, un par geste (les variantes plus faciles ou plus dures sont des déclinaisons), debout ou au sol plutôt que sur un banc, 5 au plus par muscle (premier muscle principal), au poids du corps ou aux haltères de préférence, et 51 d’échauffement, de mobilité et d’étirement. Les versions poulie, élastique et mini-bande sont des **déclinaisons** de l’exercice gardé (nom, matériel, consignes, sans mannequin ni photo). Les exercices retirés et leur remplaçant sont listés dans `src/donnees/exercices/retires.ts`.

| Famille | Exemples |
|---|---|
| Poids du corps et calisthénie | pompes (classique, en déficit, diamant, pseudo-planche), dips (barres, banc), tractions (pronation, supination, australiennes, scapulaires), fente bulgare, pistol, Nordic et Nordic inversé, hip thrust à une jambe, mollets sur marche, planche, gainage latéral, dragon flag, mountain climber, pike push-up |
| Haltères | développé couché, écarté, pullover, rowing unilatéral et poitrine appuyée, développé militaire, élévations latérales et oiseau, curls (classique, marteau, incliné, pupitre, concentré), extension nuque et allongée, kickback, soulevé de terre roumain et sumo, goblet squat, hip thrust, mollets, shrug, marche du fermier |
| Déclinaisons | poulie (tirage vertical et horizontal, face pull, extension au-dessus de la tête, pushdown, élévation latérale, écarté, curl allongé, pull-through, kickback fessier), élastique (développé, curl, rotations, pallof press, bûcheron, leg curl, squat), mini-bande (clamshell, marche latérale, pont) |
| Échauffement | marche rapide sur place, jumping jacks, corde fictive, rotations articulaires, squats à vide, cat-camel, world’s greatest stretch, dislocations d’épaule à l’élastique, montées de genoux |
| Mobilité | chevilles au mur, 90/90 hanches, ouverture thoracique, cossack squat, rotations de poignets, CARs d’épaule et de hanche |
| Étirements | un ou deux par grand muscle : pectoraux à la porte, grand dorsal, ischio-jambiers, fléchisseurs de hanche (fente), quadriceps, mollets, fessiers (figure 4), adducteurs, triceps, avant-bras, nuque |

### 5.2 Fiche d’un exercice

Nom et alias, type, schéma de mouvement, matériel requis (avec alternatives), muscles principaux et secondaires sur la **carte du corps** (face et dos, silhouette femme ou homme au choix), niveau (1 à 3), mesure (répétitions ou durée), unilatéral, fourchette de répétitions conseillée, repos conseillé, **consignes** (3 à 6 phrases courtes), **erreurs fréquentes**, respiration, **variantes plus faciles et plus difficiles** (arbre de progression), **note et tier** avec le détail des cinq critères et un commentaire, **précautions santé** (pour chaque problème déclaré : à privilégier, à adapter ou à éviter, avec le pourquoi et la source), sources.

Photos des exercices (spec `docs/specs/006-photos-exercices.md`, ADR 0005) : une photo par exercice à la position clé, générée en local pour Fonte (même homme, fond studio gris clair) et relue une à une ; en tête de la fiche, en vignette dans les listes et pendant la séance. Jamais d’images d’une autre appli ou d’une banque d’images ; pas de vidéo.

### 5.3 Recherche et filtres

- Recherche plein texte insensible aux accents et à la casse, sur le nom et les alias (« dips », « hip trust », « rdl »).
- Filtres combinables : **mon matériel** (activé par défaut), muscle (liste ou toucher sur la carte du corps), type, mouvement, niveau, tier, **compatible avec ma santé** (masque ou signale).
- Deux vues : **Liste** (tri par tier puis nom) et **Tier list** (lignes S, A, B, C, D par muscle).

## 6. Notation des exercices (tier list)

Décision : ADR 0003. Seuls les exercices de **force** et de **gainage** sont notés ; échauffement, mobilité et étirement ne le sont pas.

### 6.1 Cinq critères, notés de 0 à 5

| Critère | Poids | Question | Appui |
|---|---|---|---|
| **Étirement sous charge** | 30 % | Le muscle cible est-il chargé fortement **en position allongée**, et l’amplitude y va-t-elle ? | [1] [2] [4] [5] [A8] ; nuancé par [12b] [13] [A1] [A4] |
| **Stabilité** | 20 % | Peut-on aller près de l’échec sans que l’équilibre, la prise ou un autre muscle limite avant le muscle cible ? | [20a] [20b] |
| **Progression** | 20 % | Peut-on augmenter la difficulté par petits paliers (charge, élastique, variante) ? | [24c], principe de surcharge |
| **Amplitude** | 10 % | L’amplitude complète du muscle cible est-elle utilisable ? | [6] [9] [29] |
| **Rapport bénéfice/risque** | 20 % | Contrainte articulaire, technique exigée, risque en cas d’échec à la maison (sans pareur) | [42b] [47a] |

Score sur 10 = somme pondérée. Tiers : **S** ≥ 8,5 ; **A** ≥ 7,5 ; **B** ≥ 6 ; **C** ≥ 4,5 ; **D** en dessous.

L’étirement pèse le plus, comme demandé, sans dominer : les études montrent un avantage net pour quelques muscles (triceps bras au-dessus de la tête, ischio-jambiers hanche fléchie, mollets debout) et une équivalence ailleurs (hip thrust égal au squat pour les fessiers, partielles longues égales à l’amplitude complète chez les entraînés). L’écran « Méthode de notation » le dit avec ces sources.

### 6.2 Repères attendus

- **S** : fente bulgare, extension des triceps au-dessus de la tête, dips aux barres, pompes en déficit, soulevé de terre roumain, mollets debout sur marche (descente complète), pullover, sissy squat assisté, leg curl assis à la poulie ou à l’élastique buste penché, curl incliné… (le curl incliné reste A si les études contraires [12b] [12c] l’imposent).
- **D** : crunch « pour le ventre plat », rowing menton (contrainte d’épaule [42b]), kickback triceps à l’élastique (tension nulle en position allongée), mollets assis pour le gastrocnémien [5].
- Chaque note est surchargeable par l’utilisateur (« ma note ») sans perdre la note de Fonte.

## 7. Santé et précautions

Décision : ADR 0004. Fonte reste un outil de bien-être (MDCG 2019-11) : précautions **générales**, aucune adaptation présentée comme un soin.

### 7.1 Problèmes couverts

| Problème | Ce que Fonte privilégie | Ce qu’il adapte ou évite | Sources |
|---|---|---|---|
| Mal de dos (lombalgie commune) | rester actif, renforcement global, charnière de hanche progressive, gainage (bird dog, gainage latéral, dead bug) | flexion lombaire chargée et charges axiales lourdes selon la tolérance ; en crise : ce qui reproduit la douleur | [33a] [33b] [33c] [33e] |
| Sciatique, hernie discale | rester actif, exercices tolérés | tout ce qui fait **descendre** la douleur dans la jambe ; flexion lombaire chargée, sauts, charges axiales lourdes en crise | [34a] [34b] [34c] [33d] |
| Nuque (cervicalgie) | renforcement cervico-scapulaire : rowing, oiseau, face pull | étirement seul (pas d’effet attendu) | [43b] |
| Épaule douloureuse | rotations externes, face pull, tirages, Y-T-W à l’élastique | développé au-dessus de la tête, dips et pompes profondes selon la douleur ; à éviter : rowing menton, développé et tirage derrière la nuque | [42a] [42b] |
| Coude (épicondylite) | extension excentrique du poignet | prise en pronation, curls et extensions lourds ; prise neutre | [43a] |
| Poignet | appuis sur poignées ou poings | pompes paumes à plat, planche, dips selon la douleur | pratique courante, preuve faible |
| Genou, douleur à l’avant | renforcement hanche et genou, squat partiel, pont, abduction | profondeur de squat et de fente selon la douleur, sauts, sissy squat | [37] [47b] |
| Arthrose du genou | exercice structuré (traitement de base) | impacts, flexion profonde chargée ; poussée inflammatoire : pause | [36a] [36b] |
| Arthrose de la hanche | renforcement des fessiers, amplitude tolérée | rotations et flexions extrêmes | [36a] |
| Tendon d’Achille | mollets lents et lourds (3 s montée, 3 s descente) | sauts, corde | [41a] |
| Tendon rotulien | squats lents et lourds | sauts | [41b] |
| Hypertension | chaise contre le mur (isométrique), renforcement modéré, expirer pendant l’effort | apnée, charges maximales ; tension au repos très élevée : avis médical avant | [35] [46] |
| Maladie cardiovasculaire | renforcement modéré après feu vert médical | apnée, efforts maximaux ; douleur thoracique : arrêt et urgence | [46] |
| Diabète | renforcement 2 à 3 fois par semaine | glycémie et hypoglycémie (insuline), pieds (neuropathie) : impacts | [39a] |
| Ostéoporose | charnière de hanche, extension du dos, équilibre, renforcement | flexion du tronc chargée (crunch, enroulement), torsion chargée ; charges lourdes seulement encadrées | [38a] [38b] [38c] |
| Grossesse | activité poursuivie si feu vert médical | longues positions sur le dos, apnée, chutes, impacts selon le terme | [40] |
| Après l’accouchement, diastasis | renforcement global progressif, rééducation périnéale d’abord | fortes pressions abdominales et sauts au début ; aucune promesse de « refermer » | [40b] [40c] [40d] |
| Hernie inguinale | avis médical | charges lourdes avec apnée ; après opération : reprise selon le confort | [40e] |
| Glaucome | expirer pendant l’effort | apnée, tête en bas (preuve faible) | [45] |
| Fibromyalgie | départ très léger, progression lente | volume élevé d’emblée | [44] |
| 65 ans et plus | équilibre, exercices fonctionnels, progression lente | sauts sans préparation | [39b] |

### 7.2 Comment ça marche

- Chaque exercice porte des **contraintes** (flexion lombaire chargée, charge axiale, impact, apnée probable, tête en bas, sur le dos, forte pression abdominale, épaule au-dessus de la tête, extension extrême de l’épaule, élévation en rotation interne, derrière la nuque, appui sur poignet en extension, prise en pronation, flexion profonde du genou chargée…) et des **atouts** (charnière de hanche, anti-extension, rotation externe, isométrique du genou, mollets lents, équilibre…).
- Chaque problème associe à ces étiquettes un niveau : **à privilégier**, **à adapter** (avec la manière) ou **à éviter**, et un texte court.
- L’utilisateur déclare ses problèmes dans Profil, avec un état (**en cours** ou **ancien, à surveiller**) et un comportement : **avertir** (pastille et texte sur la fiche et en séance) ou **remplacer** (les programmes proposent une alternative compatible). Réversible à tout moment.
- **Fiche santé** par problème : ce que dit la recherche en trois phrases, à privilégier, à adapter, à éviter, **signes qui imposent de consulter** (drapeaux rouges sourcés HAS, ameli, NHS), sources.
- Mention permanente sur ces écrans : « Fonte ne remplace pas l’avis d’un professionnel de santé. »

## 8. Programmes

### 8.1 Programmes fournis

| Programme | Rythme | Matériel |
|---|---|---|
| Étirements dos et hanches | 10 min, jusqu’à 7 fois par semaine [A12] | aucun |
| Full body | 3 × 45 min, trois paires en superset | haltères, banc |
| Half body (haut, bas) | 4 × 30 min, haut et bas en alternance [50] | haltères, banc |
| Push, Pull, Legs | 3 à 6 × 30 min [50] | haltères, banc, barre de traction |
| Calisthénie (A, B) | 3 × 45 min, progression par variantes (modèle de la routine recommandée de r/bodyweightfitness, benchmark § 16) | barre de traction, barres ou chaises pour les dips |
| Mobilité | 20 min, 2 ou 3 fois par semaine | aucun |

Révision du 5 décembre 2026, à la demande de l’utilisateur : six programmes (neuf séances) composés des exercices les mieux notés de la tier list (S et A, B pour compléter), haltères de préférence ; chacun se copie et se modifie (« Copier et modifier ») pour faire le sien. Les anciens programmes (Découverte, Haltères et banc, Élastiques, Express, Kettlebell, Dos solide, 65 ans et plus) sont retirés ; « Adapter à mon matériel » et le programme sur mesure couvrent ces cas.

Depuis le 5 décembre 2026, chaque exercice de force y compte **3 séries**, en charges lourdes (6 à 12 répétitions) ou légères (12 à 20) [15] [18a] ; les durées annoncées sont celles que calcule Fonte (échauffement, séries, repos, retour au calme), à 10 minutes près (test de cohérence).

### 8.1 bis Programme sur mesure

Spec `docs/specs/003-programme-sur-mesure.md`. Quatre réponses : expérience, séances par semaine (1 à 6), minutes par séance (20 à 90), charges lourdes ou légères. Les types s’ouvrent selon l’expérience [50] (corps entier et haut/bas pour tous, pousser-tirer-jambes dès 6 mois, split pour les avancés) ; Fonte compose chacun et conseille celui qui place le plus de séries visées dans le temps donné, puis le plus court par semaine, puis le plus simple (ou le plus spécialisé pour un avancé) [49] [51]. Le programme retenu compte 3 séries par exercice et vise environ 10 séries par muscle et par semaine [15] [16] avec les exercices les mieux notés, compatibles avec le matériel et la santé déclarés. Supersets quand le temps manque ; volume, durée estimée et limites affichés avant d’enregistrer. Le programme rejoint « Mes programmes » et reste modifiable.

« **Adapter à mon matériel** » remplace chaque exercice absent par l’alternative la mieux notée qui travaille le même muscle avec le même mouvement, avec le matériel déclaré et compatible avec la santé déclarée ; chaque remplacement est montré et réversible.

### 8.2 Éditeur

- Un programme = des **séances** (A, B…) et un rythme (jours de la semaine ou « à la suite »).
- Une séance = des **blocs** : échauffement (auto ou manuel), exercices, étirements (auto, manuel ou aucun).
- Un exercice dans une séance = nombre de séries, fourchette de répétitions ou durée, RIR cible, repos, groupe de superset éventuel, **règle de progression** :
  - **double progression** (défaut, charge) : quand toutes les séries atteignent le haut de la fourchette au RIR cible, la charge proposée monte du plus petit palier déclaré (haltères : selon le matériel ; défaut +2 kg) ;
  - **variante** (poids du corps) : 3 séries au haut de la fourchette, alors la variante plus difficile est proposée et la fourchette repart du bas (3 × 5 à 8 → 3 × 8, puis niveau suivant) ;
  - **élastique** : résistance suivante ;
  - **durée** : +5 s par séance jusqu’à 60 s, puis variante.
- **Volume hebdomadaire par muscle** affiché en direct : séries directes comptées 1, indirectes 0,5 [16] ; repères : 4 au minimum [23], 10 et plus pour la prise de muscle [15], rendements décroissants au-delà de 20 environ [16]. Pas d’alerte rouge : une indication.
- Duplication, réordonnancement (glisser ou boutons haut/bas), suppression avec annulation.

## 9. Séance

### 9.1 Déroulé

1. **Échauffement** (5 à 8 min, sautable) : 2 à 3 min d’activité générale, mobilité dynamique des articulations de la séance, puis **séries d’approche** automatiques du premier exercice de chaque muscle : environ 50 % × 8, 70 % × 4, 85 % × 2 de la charge de travail, non comptées dans le volume [27] [28a]. Étirement statique toléré avant, moins de 60 s par muscle [28a] [28b].
2. **Exercices** : un écran par exercice (ou par superset), séries en lignes : précédent (dernière séance), charge, répétitions (ou durée), RIR, case de validation. Charge et répétitions **préremplies** (dernière séance + suggestion de progression).
3. **Retour au calme** (facultatif) : étirements des muscles travaillés, 2 × 20 à 30 s, présentés pour la souplesse et le confort, sans promesse sur les courbatures ni les blessures [30] [31] [A12].
4. **Bilan** : durée, séries, volume par muscle (carte du corps), records battus, ressenti (facile, juste, dur) et douleur éventuelle (0 à 10, avec lieu) ; une douleur notée 5 ou plus sur un problème déclaré propose de relire sa fiche santé.

### 9.1 bis Séance courte du jour

Spec `docs/specs/004-seance-courte.md`. Sur « Aujourd’hui », la prochaine séance affiche sa propre durée estimée et, si elle dépasse 20 min, « Temps disponible aujourd’hui » propose Complète, 45, 30 ou 20 min (seulement les temps plus courts que la séance). Fonte raccourcit dans cet ordre : retour au calme retiré, exercices enchaînés par paires (supersets : deux groupes différents, sinon aucun muscle commun) [23] [51], puis retrait des exercices les moins prioritaires (étirements et mobilité, gainage, isolation, en dernier les poly-articulaires ; le plus tard dans la séance d’abord). Les 3 séries par exercice et l’échauffement restent ; les exercices retirés sont nommés ; le programme ne change pas.

### 9.2 Saisie

- Valider une série = un toucher ; un second toucher l’annule ; ajouter ou retirer une série ; séries d’approche (50, 70 et 85 % de la charge) proposées sur le premier exercice d’un muscle, puis séries de travail.
- **RIR** de 0 à 5 (ou RPE de 6 à 10 au choix, échelle de Zourdos [21]) ; cible par défaut 1 à 3 [20a] [20b] ; avertissement : estimation moins fiable chez le débutant.
- Unilatéral : fourchette par côté, gauche et droite à la suite, une seule série comptée.
- Durée : compte à rebours avec bips des 3 dernières secondes.
- Remplacer un exercice en séance : alternatives compatibles (matériel, santé), meilleures notes d’abord.
- Notes libres par exercice et par séance.
- **Sauvegarde à chaque série** ; une séance interrompue reprend où elle en était, même après fermeture.

### 9.3 Minuteur de repos

- Démarre seul à la validation d’une série (désactivable).
- Durées par défaut [19a] [19b] : **2 min 30** pour un poly-articulaire, **1 min 30** pour une isolation, **1 min** pour le gainage et les tenues, **1 min 30** après un superset ; minimum conseillé 90 s pour la prise de muscle. Réglables globalement (Profil), par exercice dans un programme, et en séance (−15 s, +15 s, passer).
- Fondé sur l’**heure de fin**, pas sur un décompte : juste après une mise en veille ou un changement d’appli.
- Signal de fin : son (désactivable, volume), vibration là où le navigateur la permet (pas sur iPhone), notification si l’appli est installée et autorisée, écran qui reste allumé pendant la séance (Wake Lock, désactivable).
- Limite connue des applis web : écran verrouillé, le son ne joue pas toujours ; l’heure de fin reste juste au retour.

## 10. Progrès

- **Historique** : calendrier du mois (jours d’entraînement marqués), liste des séances, détail d’une séance, modification et suppression.
- **Par exercice** : meilleure série, **1RM estimé** (formule d’Epley, seulement pour 12 répétitions ou moins, avec la mention « estimation »), courbe dans le temps, répétitions maximales au poids du corps, durée maximale en tenue ; records (charge, répétitions, 1RM estimé, volume de séance).
- **Statistiques** (spec `docs/specs/002-statistiques.md`) : tonnage des 4 dernières semaines et par semaine, par style de mouvement, plus gros tonnages par exercice. Le tonnage d’un exercice au poids du corps compte la part du poids du corps soulevée (pompe 64 % [48a], tractions et dips 95 %, squats et fentes 88 % [48c], estimations de Fonte dites comme telles [48d]) ; il faut un poids du corps, facultatif, dans le profil.
- **Séries par muscle** (spec `docs/specs/005-series-par-muscle.md`) : séries de travail validées par semaine, en moyenne sur 4 semaines (indirectes comptées 0,5), face à la cible du programme sur mesure (10 séries, 6 pour les mollets et l’arrière des épaules, 4 pour les abdominaux) [15] [16] [51] et à ce que prévoit le programme actif. Constat sans reproche : séances manquées ou écourtées, ou programme qui en prévoit moins, avec un lien vers l’éditeur.
- **Volume par muscle** : séries par muscle sur 7 jours glissants, en barres et sur la carte du corps (intensité de la couleur de marque, chiffre toujours écrit à côté).
- **Régularité** : séances par semaine contre l’objectif (défaut 2, repère OMS [26a]), série de semaines tenues. Jamais de reproche ni de note.

## 11. Profil et réglages

- **Matériel** : cases à cocher ; haltères (charges disponibles ou réglables de… à… par pas de…), kettlebells (charges), élastiques (résistances, du plus léger au plus lourd), barre et disques, banc plat ou inclinable, poulie, barre de traction, barres de dips ou chaises, anneaux, sangles, step, swiss ball, rouleau, tapis, ancrage de porte.
- **Santé** (§ 7), **objectif** (prise de muscle, force, forme et santé, mobilité), **niveau** (débutant, intermédiaire, avancé), séances par semaine.
- **Réglages** : repos par défaut, démarrage automatique du minuteur, son et volume, vibration, notification, écran allumé, échauffement et étirements automatiques, RIR ou RPE, silhouette femme ou homme, thème (système, clair, sombre).
- **Sauvegarde** : export JSON complet versionné (`format: 1`), export CSV des séries (tableur), import JSON (refusé sans rien écraser s’il est invalide), rappel discret d’exporter tous les 30 jours, tout effacer (confirmation).
- **À propos** : méthode de notation, sources (`RECHERCHE.md` résumé), crédits et licences (carte des muscles : react-native-body-highlighter, MIT ; icônes Lucide, ISC ; Inter, OFL), « Vos données restent sur cet appareil. »

## 12. Données

Stockage IndexedDB (Dexie), base `fonte`. La bibliothèque d’exercices et les programmes fournis sont **dans le code** (versionnés, testés) ; seules les données de l’utilisateur sont en base.

```ts
type Muscle = 'pectoraux' | 'deltoide-anterieur' | 'deltoide-lateral' | 'deltoide-posterieur' | 'coiffe'
  | 'biceps' | 'triceps' | 'avant-bras' | 'trapezes' | 'grand-dorsal' | 'haut-du-dos' | 'lombaires'
  | 'abdominaux' | 'obliques' | 'fessiers' | 'moyen-fessier' | 'quadriceps' | 'ischio-jambiers'
  | 'adducteurs' | 'mollets' | 'tibial' | 'cou';

interface Exercice {
  id: string;                      // « fente-bulgare-halteres »
  nom: string; alias: string[];
  type: 'force' | 'gainage' | 'echauffement' | 'mobilite' | 'etirement';
  mouvement: Mouvement;            // pousser-horizontal, tirer-vertical, squat, charniere, fente…
  materiel: Materiel[][];          // une des combinaisons suffit ; [] = poids du corps
  muscles: { principaux: Muscle[]; secondaires: Muscle[] };
  niveau: 1 | 2 | 3;
  mesure: 'repetitions' | 'duree';
  unilateral: boolean;
  charge: 'externe' | 'corps' | 'elastique' | 'aucune';
  repetitions?: [number, number];  // ou secondes si mesure = duree
  repos?: number;                  // secondes ; sinon défaut du § 9.3
  consignes: string[]; erreurs: string[]; respiration?: string;
  note?: { etirement: N; stabilite: N; progression: N; amplitude: N; securite: N; commentaire: string };
  plusFacile: string[]; plusDifficile: string[];
  contraintes: Contrainte[]; atouts: Atout[];
  sources: string[];               // clés de RECHERCHE.md, par exemple '1', 'A8'
}

// Données de l’utilisateur (IndexedDB)
profil      { materiel, charges, sante: { id, etat, comportement }[], objectif, niveau, rythme, reglages }
programmes  { id, nom, origine: 'fourni' | 'perso', seances: SeanceModele[], rythme, actif }
seances     { id, programmeId?, modeleId?, debut, fin?, etat: 'en-cours' | 'finie', blocs, notes, ressenti, douleur? }
series      { id, seanceId, exerciceId, ordre, type: 'echauffement' | 'travail' | 'degressive', charge?, repetitions?, duree?, rir?, cote?, faite, horodatage }
notesPerso  { exerciceId, note }   // surcharge de la note de Fonte
```

Les séries sont une table à part (index par exercice et par date) : courbes et records restent rapides après des années. Migrations Dexie versionnées, testées.

## 13. Technique

Décision : ADR 0001. Vite, TypeScript strict, **Preact** et `@preact/signals`, **Dexie**, `vite-plugin-pwa` (Workbox), Inter auto-hébergée, icônes Lucide copiées en SVG (ISC) et icônes de matériel dessinées pour Fonte (une couleur). Même pile que Fournée et Hometastic.

- `src/domaine/` : logique pure et testée (notation, compatibilité santé, progression, volume, séries d’approche, 1RM, remplacements, minuteur, validation de l’import).
- `src/donnees/` : bibliothèque d’exercices, programmes fournis, problèmes de santé, carte des muscles, base Dexie.
- `src/ecrans/`, `src/app/` : interface.
- Tests : Vitest (domaine et cohérence des données : identifiants uniques, renvois existants, chaque exercice noté a ses cinq critères, chaque source existe) ; Playwright et axe-core (parcours principaux, 320, 390, 820 et 1440 px, clair et sombre, iPhone WebKit).
- Publication : GitHub Pages par Actions (actions épinglées par SHA), après validation du dépôt.

## 14. Accessibilité et qualité

WCAG 2.2 AA (axe sans violation, contraste, focus visible), cibles de 44 px au doigt, clavier complet sur ordinateur, `prefers-reduced-motion`, une seule `h1` par écran, aucune information portée par la seule couleur (tiers écrits en lettres, chiffres à côté des couleurs de la carte), typographie française (espaces insécables, guillemets « », apostrophe ’), aucun débordement à 320 px avec des données réelles, `darkreader-lock`.

## 15. Hors périmètre de la v1

Synchronisation entre appareils, montre connectée, vidéos d’exercices (les photos sont venues avec la spec 006), nutrition, IA, plusieurs utilisateurs, partage social, charges en livres (lb), séries dégressives. À reconsidérer après usage.

## 16. Critères d’acceptation de la v1

1. Un débutant sans matériel installe Fonte, déclare « aucun matériel » et « mal de dos ancien », obtient le programme Full body adapté, fait une séance complète (échauffement, 6 exercices, minuteur, étirements) et retrouve sa séance dans Progrès.
2. Une séance interrompue (onglet fermé) reprend à la série suivante.
3. Le minuteur affiche le bon temps restant après 2 minutes en arrière-plan.
4. La bibliothèque compte au moins 200 exercices, tous avec consignes et carte des muscles ; tous les exercices de force et de gainage ont une note et un tier.
5. Avec « épaule douloureuse » déclarée, le rowing menton est signalé « à éviter » et proposé en remplacement par une alternative compatible.
6. L’export JSON réimporté dans un navigateur vierge restitue tout ; un fichier modifié à la main et invalide est refusé sans rien écraser.
7. Hors ligne (mode avion), l’appli installée s’ouvre et fonctionne entièrement.
8. axe-core sans violation sur chaque écran, clair et sombre ; aucun défilement horizontal à 320 px.
