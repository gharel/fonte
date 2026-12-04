# 003 : programme sur mesure

Version 2 du 5 décembre 2026 : le type conseillé dépend aussi du temps par séance, l’expérience ouvre les types (corps entier, haut/bas, PPL, split) et le split peut être conseillé.

## Besoin
Créer en quelques réponses le programme **le plus court** qui reste équilibré et efficace : 3 séries par exercice, 6 à 12 répétitions en charges lourdes ou 12 à 20 en charges légères, environ 10 séries par muscle et par semaine. Fonte demande l’expérience, le nombre de séances possibles par semaine et le temps disponible par séance, puis conseille le type de programme (corps entier, haut/bas, PPL ou split) qui tient le mieux ces repères dans ce temps.

## Comportement
- Questions : expérience (débutant : moins de 6 mois ; intermédiaire : 6 mois à 2 ans ; avancé : plus de 2 ans), séances par semaine (1 à 6), minutes par séance (20, 30, 45, 60, 75, 90), charges (lourdes 6-12 ou légères 12-20), type de programme. Les réponses du profil pré-remplissent l’expérience et les séances.
- **Types ouverts selon l’expérience et les séances** [50] :
  - corps entier : toujours ;
  - haut/bas : dès 2 séances ;
  - PPL (pousser, tirer, jambes) : dès 3 séances, à partir d’intermédiaire ;
  - split (un ou deux groupes musculaires par séance) : dès 4 séances, pour les avancés.
  - Un type fermé reste visible, désactivé, avec sa raison (« À partir de 4 séances par semaine », « Dès 6 mois de pratique régulière », « Pour les pratiquants avancés »).
- **Type conseillé, calculé** : Fonte compose chaque type ouvert avec les mêmes réponses, puis compare :
  1. la **couverture** : somme, sur les muscles visés, des séries prévues plafonnées à la cible, divisée par la somme des cibles ;
  2. parmi les types à 3 points au plus de la meilleure couverture, le **temps par semaine** le plus court (durée moyenne des séances types × séances par semaine) ;
  3. à égalité, le plus simple : corps entier, haut/bas, PPL, split.
  Le type conseillé est présélectionné ; chaque carte de type affiche sa couverture et son temps par semaine (« 97 % des séries visées · environ 3 h 05 par semaine »). Une phrase dit pourquoi le conseillé l’emporte. À volume égal, split et corps entier donnent les mêmes résultats [49] ; la fréquence compte surtout pour la force [16] : le bon type est celui qui place le volume dans le temps disponible et que l’on tiendra.
- Séances types : corps entier A/B ; haut/bas (2 ou 4 séances types) ; PPL (3, ou 6 séances types à 6 séances) ; split (4 : poitrine et triceps, dos et biceps, jambes, épaules et abdominaux ; 5 et plus : poitrine, dos, jambes, épaules, bras). Les séances types tournent dans l’ordre, comme les programmes fournis.
- Chaque séance type est une suite de blocs (muscle cible et schéma de mouvement), poly-articulaires d’abord. Pour chaque bloc, Fonte prend l’exercice faisable avec le matériel, sans avis « à éviter » ni remplacement d’office pour la santé, de niveau au plus un cran au-dessus, à la meilleure note de la tier list (note personnelle comprise) ; un niveau au-dessus coûte des points ; un exercice pas encore pris ailleurs passe devant s’il est presque aussi bien noté (variété) ; jamais deux fois le même exercice dans une séance ; le tier D seulement s’il n’y a rien d’autre.
- Lignes : **3 séries par exercice**, fourchette choisie (6-12 ou 12-20 ; les élastiques restent en 12-20 [18a] ; gainage en durée 20-45 s), abdominaux en répétitions 10-20, RIR 2 (1 pour le gainage), progression par défaut de l’exercice. Un muscle reçoit ainsi 3 à 12 séries par séance selon le type.
- Volume hebdomadaire (séries directes 1, indirectes 0,5 [16]) visé : 10 pour pectoraux, grand dorsal, épaules (côté), quadriceps, ischio-jambiers, fessiers, biceps et triceps [15] [51] ; 6 pour mollets et épaules (arrière), 4 pour les abdominaux [23].
- **Court** : une ligne de complément est retirée si tous les muscles qu’elle travaille restent au moins à 9 séries sans elle (cible moins 1 pour les petits muscles).
- **Temps** : durée estimée = 5 min d’échauffement + séries (environ 3,5 s par répétition, 20 s au moins, unilatéral × 2) + repos des réglages + 30 s par exercice + 3 min de retour au calme si les étirements sont prévus (séances de plus de 30 min). À 45 min ou moins, ou si une séance dépasse le temps, les exercices s’enchaînent par paires (supersets), repos après la paire : d’abord deux groupes différents (pousser, tirer, bas du corps, tronc ; agoniste et antagoniste [23]), sinon deux exercices sans aucun muscle commun, principal ou secondaire (par exemple élévations latérales et extension des triceps un jour de poussée) : la structure des séries ne change pas les résultats de façon constante [51]. Si une séance dépasse encore le temps, Fonte retire d’abord les compléments les moins utiles.
- **Manque** : tant qu’un muscle est sous 8 séries (cible moins 2) et que le temps le permet, Fonte ajoute un exercice pour ce muscle dans la séance type la plus courte qui le travaille déjà.
- Aperçu avant d’enregistrer : séances et exercices, durée estimée par séance, séries par muscle et par semaine face au repère de 10, messages honnêtes (muscles sous le repère, matériel manquant, durée dépassée, supersets).
- Enregistrer crée un programme personnel (modifiable comme les autres) et peut le rendre actif. Entrées : écran Programmes (« Composer mon programme ») et fin de l’accueil.
- Déterministe : les mêmes réponses et le même matériel donnent le même programme et le même conseil.

## Hors périmètre
- Périodisation (semaines de décharge, cycles).
- Programme fondé sur l’historique réel (points faibles mesurés).
- Choix exercice par exercice pendant l’assistant (l’éditeur de programme le permet ensuite).
- Moins de 3 séries par exercice pour raccourcir : la demande fixe 3 séries.

## Tests
- Domaine (`tests/domaine/generateur.test.ts`) :
  - types ouverts selon l’expérience et les séances, avec la raison ;
  - le conseil est le type ouvert à 3 points au plus de la meilleure couverture qui demande le moins de temps par semaine, pour toute une grille d’expériences, de séances, de minutes et de matériels ;
  - le temps par séance change le conseil pour au moins un nombre de séances ;
  - le split peut être conseillé à un avancé ;
  - supersets : deux groupes différents, ou aucun muscle commun ;
  - 3 séries et fourchette respectées ; matériel et santé respectés (aucun exercice infaisable ni « à éviter ») ; niveau au plus +1 ; durée estimée sous le temps demandé (sauf message) ; volume des muscles principaux entre 8 et 14 avec 3 séances de 60 min et des haltères ; sans matériel, programme possible ; résultat identique à chaque appel.
- E2E : parcours de l’assistant jusqu’au programme actif, un seul type conseillé, présélectionné, couverture affichée ; affichage 320 à 1440 px, clair et sombre, axe.

## Sources
- Volume [15] [16] [51] ; fréquence [16] [17] ; charges [18a] [18b] ; repos [19a] [19b] ; temps et supersets [23] [51] ; split ou corps entier [49] ; types selon l’expérience [50] ; tier list (ADR 0003).
