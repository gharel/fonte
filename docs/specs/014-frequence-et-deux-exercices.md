# 014 : chaque muscle trois fois par semaine, deux exercices par muscle

Statut : **codée** (15 décembre 2026).

## Besoin

Appliquer aux programmes les règles d’entraînement que Nico Dalam suit depuis son retour (vidéo « Musclé en 3h par semaine : ce que je fais », 31 août 2026) : chaque muscle travaillé trois fois par semaine, deux exercices par muscle au plus, trois séries par exercice, dix séries par muscle et par semaine au plus. Les deux dernières sont déjà des règles de Fonte ; cette spec ajoute les deux premières.

## Ce que dit la science (à dire tel quel)

- À volume égal, la fréquence n’a pas d’effet net sur l’hypertrophie ; elle en a un sur la force [16]. Au moins deux fois par semaine et par muscle reste le repère [17].
- Trois fois par semaine est donc un **choix pratique** (séances courtes, geste mieux appris, séries plus fraîches), pas une obligation : preuve faible, dite comme telle dans l’aide.
- Deux exercices par muscle : aucune étude ne fixe ce nombre ; c’est un choix de simplicité (apprentissage du geste, progression mesurable). Preuve faible.

## Comportement

### Fréquence

- Un programme fourni travaille chaque grand muscle (pectoraux, dos au sens du grand dorsal ou du haut du dos, quadriceps, ischio-jambiers, fessiers ; `GRANDS_MUSCLES` dans `src/domaine/frequence.ts`) **au moins deux fois par semaine**, et **trois fois** quand son nombre de séances le permet (test), sauf le push pull legs (voir plus bas).
- Le générateur (`src/domaine/generateur.ts`) calcule la fréquence par muscle de ce qu’il propose et, à volume égal, préfère le type qui atteint trois fois par semaine (après les critères actuels : séries visées, puis temps par semaine).
- **Push pull legs inchangé** (décision du 15 décembre 2026) : le programme fourni et le type du générateur restent tels quels, trois à six séances ; la règle de fréquence ne s’y applique pas.
- Une séance « travaille » un muscle quand l’un de ses exercices de force ou de gainage l’a en muscle principal ou secondaire ; chaque séance type revient parSemaine / nombre de séances fois par semaine.
- La fiche d’un programme et son éditeur affichent « Chaque grand muscle : N (à M) fois par semaine » sous le volume par semaine.
- Le conseil du type départage, après les séries visées et le temps, par la fréquence moyenne des grands muscles (plafonnée à 3, à 0,25 près), puis par la préférence de l’expérience.

### Deux exercices par muscle

- Dans un programme, un même premier muscle principal compte **au plus deux exercices différents** sur toute la semaine (les déclinaisons et variantes faites à la place comptent pour l’exercice qu’elles remplacent).
- Pour atteindre le volume, on répète les mêmes exercices d’une séance à l’autre plutôt que d’en ajouter.
- Le générateur et « Adapter » respectent cette limite ; un programme personnel modifié à la main qui la dépasse reçoit un avertissement, sans blocage.
- **Calisthénie** : le reverse Nordic de la séance B devient un Nordic curl ; les quadriceps gardent deux exercices (fente bulgare, squat) et les ischio-jambiers passent de 1,5 à 3 fois par semaine. Les autres programmes fournis respectaient déjà les deux règles.
- « Adapter » prend, parmi les alternatives, un exercice déjà au programme ou qui ne fait pas dépasser deux exercices ; sinon la meilleure alternative.

### Inchangé

- Trois séries par exercice, 6 à 12 ou 12 à 20 répétitions [15] [18a].
- Environ dix séries par muscle et par semaine [15] [16].
- La séance courte du jour (`seance-courte.ts`) ne modifie jamais le programme.

## Hors périmètre

- Méthodes d’intensification (rest-pause, séries dégressives) que Nico ajoute après trois séries : spec à part si on les veut.
- Les programmes d’étirements et de mobilité (pas de muscle « travaillé » au sens de la force).
- Le nom de Nico Dalam dans l’appli : les sources affichées restent [16] [17].

## Tests

- Domaine (`tests/domaine/frequence.test.ts`) : fréquence par muscle d’un programme ; au plus deux exercices par premier muscle principal sur la semaine .
- Données : les programmes fournis de force (hors push pull legs pour la fréquence) respectent la fréquence minimale et la limite de deux exercices ; durée annoncée toujours à 10 minutes près de `dureeSeance`.
- Générateur : à volume égal, le type à trois fois par semaine est conseillé ; jamais plus de deux exercices par muscle ; « Adapter » non plus.
- E2E : la fiche d’un programme affiche la fréquence par muscle ; l’avertissement apparaît quand un programme personnel dépasse deux exercices pour un muscle.

## Sources

- [16] Pelland et al. 2026 : volume et fréquence (pas d’effet net de la fréquence sur l’hypertrophie à volume égal, effet sur la force).
- [17] Schoenfeld, Ogborn, Krieger 2016 : au moins deux fois par semaine et par muscle.
- [15] [18a] : séries et répétitions (inchangés).
- Origine de la demande : vidéo de Nico Dalam, 31 août 2026 (non citée dans l’appli).
