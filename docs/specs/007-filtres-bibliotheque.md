# 007 : filtres de la bibliothèque (muscles, matériel, santé)

## Besoin
Trouver un exercice par muscle sans chercher sous un nom savant (« abducteurs », « psoas »), et filtrer par matériel et par santé : par défaut selon mon profil, sinon tout, sinon un choix précis de matériel ou de problèmes de santé.

## Comportement
- Le moyen fessier s’affiche « Abducteurs (moyen fessier) ». Un muscle « Fléchisseurs de hanche (psoas) » est ajouté : étirements du psoas, relevés de jambes, gainages en flexion de hanche.
- Le filtre de muscle est une liste de pastilles regroupées (poussée, tirage, tronc, bas du corps), une seule active à la fois, « Tous » par défaut.
- Facette **Matériel** à trois choix : « Le mien » (défaut, matériel du profil), « Tout », « Choisir ». « Choisir » ouvre les pastilles de matériel, groupées comme l’écran Matériel ; un exercice est montré si l’une de ses combinaisons est complète avec le matériel choisi (tapis, chaise et mur toujours comptés). Aucun matériel choisi = exercices sans matériel.
- Facette **Santé** à trois choix : « La mienne » (défaut, problèmes déclarés au profil), « Toute », « Choisir ». Les exercices « à éviter » pour les problèmes retenus sont masqués ; « Choisir » ouvre les pastilles des 21 problèmes, comptés « en cours ». « La mienne » sans problème déclaré ne masque rien.
- Les filtres actifs se lisent dans le compte : « 42 exercices · matériel : le mien · santé : la mienne » ; un bouton « Tout effacer » remet les défauts.
- Le choix d’un exercice à remplacer en séance garde son comportement (mon matériel, ou tout).

## Hors périmètre
- Garder les filtres entre deux lancements de l’appli (ils restent le temps de la visite, comme avant).

## Tests
- Domaine : facettes matériel (le mien, tout, choix vide, choix), santé (la mienne, toute, choix), muscle psoas et abducteurs trouvés ; chaque muscle a au moins un exercice principal.
- E2e : la santé déclarée masque un exercice « à éviter » sans clic ; « Choisir » un matériel montre un exercice absent du profil.

## Sources
- docs/PLAN.md § 5.3 (recherche et filtres).

## Révision du 6 décembre 2026 (retour d’usage : zone « austère et mal agencée »)
- Une rangée de pilules sous la recherche : Matériel, Santé, Muscle, Type, Mouvement, Niveau. Chaque pilule écrit sa valeur (« Matériel : le mien ») et se teinte quand elle s’écarte du réglage par défaut.
- Un clic ouvre un panneau sous la rangée (un seul à la fois) ; Échap, un clic dehors ou « Voir les N exercices » le ferment. Un choix unique (muscle, type, mouvement, niveau) ferme le panneau.
- « Choisir » part de votre matériel ou de votre santé déclarés ; sans choix, la pilule dit « à choisir ».
- Sur téléphone, la rangée tient sur une ligne qui défile au doigt.
- Le compte d’exercices et « Tout effacer » sont sur une même ligne.
