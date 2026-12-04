# 002 : statistiques et tonnage

## Besoin
Voir le volume soulevé (tonnage) semaine après semaine et par style de mouvement (pompes et poussées, tirages, squats, fentes…), en comptant le poids du corps : une pompe soulève environ 64 % du poids du corps.

## Comportement
- Profil : champ « Poids du corps » (kg, de 30 à 250, au dixième), facultatif. Il sert seulement au tonnage ; il est inclus dans la sauvegarde.
- Tonnage d’une série de travail validée = (charges + part du poids du corps × poids du corps) × répétitions × 2 si l’exercice est unilatéral (répétitions saisies par côté).
- Charges : la charge saisie ; comptée deux fois pour les exercices à deux haltères ou deux kettlebells (la charge saisie est celle d’un haltère, ce que la séance rappelle).
- Part du poids du corps : table `src/donnees/tonnage.ts`, avec son origine : **mesure** [48a] (pompe 0,64, sur les genoux 0,49, déclinée 0,70), **segments** [48c] (tractions et dips 0,95, squats et fentes 0,88, sur une jambe 0,94, mollets debout 0,97), **estimation** de Fonte [48d] (tractions australiennes 0,55 à 0,70, pont fessier et hip thrust 0,4, pompe inclinée 0,5 et murale 0,3, variantes de pompes 0,64 à 0,75). La page dit que ce sont des estimations, utiles pour se comparer à soi-même.
- Ne comptent pas : séries d’échauffement, exercices en durée, exercices aux élastiques (résistance inconnue en kilos), gainage et abdominaux, exercices exclus de la table (part trop variable). Ils restent comptés en séries.
- Sans poids du corps renseigné : seules les charges comptent, et la page invite à le saisir.
- Le poids du corps actuel s’applique à tout l’historique (simplification dite sur la page).
- Progrès, onglet **Statistiques** (`#progres/statistiques` ; `#progres/muscles` y mène aussi) :
  - totaux des 4 dernières semaines : tonnage, séries, répétitions, séances ;
  - tonnage par semaine sur 12 semaines (histogramme, chiffres lisibles sans la couleur) ;
  - par style de mouvement (libellés de `LIBELLES_MOUVEMENT`) : tonnage et séries des 4 dernières semaines, du plus grand au plus petit ;
  - exercices au plus gros tonnage sur 4 semaines (5 au plus, lien vers leur détail) ;
  - volume par muscle de la semaine (carte et liste existantes).

## Hors périmètre
- Historique du poids du corps, courbe de poids.
- Tonnage en livres.
- Travail mécanique (distance parcourue) : le tonnage ne tient pas compte de l’amplitude.

## Tests
- Domaine (`tests/domaine/tonnage.test.ts`) : pompe à 70 kg × 10 = 448 kg ; développé aux haltères 2 × 20 kg × 10 = 400 kg ; fente bulgare aux haltères unilatérale ; goblet squat (charge + 0,88 du poids) ; sans poids du corps ; élastique, durée et échauffement exclus ; regroupements par semaine et par mouvement ; série non faite ignorée.
- Données : chaque exercice de force au poids du corps mesuré en répétitions figure dans la table (part ou exclusion explicite) ; chaque identifiant de la table existe ; chaque exercice « aux haltères » est classé (deux charges ou une).
- E2E : l’onglet Statistiques s’affiche sans débordement de 320 à 1440 px, clair et sombre, sans violation axe.

## Sources
- [48a] [48b] [48c] [48d] ; volume par muscle [15] [16].
