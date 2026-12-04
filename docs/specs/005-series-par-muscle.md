# 005 : séries par muscle, ce qui est vraiment fait

## Besoin
Vérifier que l’on fait réellement environ 10 séries par muscle et par semaine [15] [51], et savoir quoi changer quand ce n’est pas le cas : des séances manquées, ou un programme qui en prévoit trop peu.

## Comportement
- Statistiques, nouvelle carte « Séries par semaine, moyenne sur 4 semaines », pour les muscles visés par Fonte (pectoraux, grand dorsal, épaules côté et arrière, quadriceps, ischio-jambiers, fessiers, biceps, triceps, mollets, abdominaux ; cibles du programme sur mesure : 10, 6 pour mollets et épaules arrière, 4 pour les abdominaux).
- **Fait** : séries de travail validées des 28 derniers jours (directes 1, indirectes 0,5 [16]), divisées par le nombre de semaines. Si la première série date de moins de 28 jours, la moyenne porte sur les semaines écoulées depuis (une au moins), et la carte le dit (« moyenne sur 2 semaines »).
- **Prévu** : le volume hebdomadaire du programme actif, s’il y en a un.
- Chaque muscle : une barre (fait), les repères 4, 10 et 20, le texte « 6,5 par semaine · prévu 10 · cible 10 ».
- Muscles triés du plus loin de sa cible au plus proche ; un muscle à sa cible ou au-dessus est marqué « au repère » (texte, pas seulement couleur).
- Constat en tête de carte : « 7 muscles sur 11 à leur cible. » Puis, pour les muscles sous la cible :
  - prévu à la cible ou plus, mais fait en dessous : « Le programme le prévoit : ce sont des séances manquées ou écourtées. » ;
  - prévu sous la cible : « Le programme en prévoit moins : ajoutez un exercice ou une série dans l’éditeur », avec un lien vers l’édition du programme actif (un programme fourni se copie d’abord, comme aujourd’hui).
- Aucune série depuis 28 jours : « Aucune série de musculation depuis le … ».
- Sans reproche ni note : une indication, comme le reste de Fonte.

## Hors périmètre
- Modifier le programme automatiquement.
- Historique au-delà de 4 semaines (la courbe de tonnage le donne déjà).

## Tests
- Domaine (`tests/domaine/series-muscle.test.ts`) : moyenne sur 4 semaines pleines ; historique plus court (moyenne sur les semaines écoulées, une au moins) ; échauffements et séries non faites ignorés ; prévu tiré du programme ; diagnostic « séances » ou « programme » ; tri par écart à la cible ; aucun muscle à la cible quand rien n’est fait.
- E2E : Statistiques avec les données de test : la carte, le constat et au moins un muscle.

## Sources
- Volume [15] [16] [51] ; repère minimal [23] ; séries indirectes [16].
