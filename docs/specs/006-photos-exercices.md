# 006 : photos des exercices

Version 1.1 du 5 décembre 2026 (poses difficiles par mannequin). Décision technique : ADR 0005.

## Besoin

Voir d’un coup d’œil la position à prendre pour chaque exercice, en complément des consignes écrites, dans la bibliothèque, sur la fiche et pendant la séance.

## Comportement

- **Une photo par exercice**, à la position clé : le bas d’un squat ou d’une pompe, le haut d’un tirage, le point le plus bas d’une fente, la position tenue d’un gainage ou d’un étirement, le moment le plus parlant d’un exercice d’échauffement ou de mobilité.
- **Même cadre pour toutes** : un homme d’une trentaine d’années, t-shirt gris anthracite, short noir, baskets grises, fond studio gris clair uni, vue de profil (de face ou de trois quarts quand le mouvement se lit mieux ainsi), corps entier visible. Matériel conforme à la première combinaison de l’exercice, sur tapis noir pour les exercices au sol.
- **Photos générées par IA en local pour Fonte** (ADR 0005), jamais reprises d’une autre source. Pour les poses que la description seule ne rend pas (suspension à la barre, gainage au sol, poulie, élastique…), un **mannequin de pose** dessiné pour Fonte sert de guide : la photo garde ses angles et son cadre. Chaque photo est **relue une à une** avant publication : posture conforme aux consignes, aucune des erreurs fréquentes de la fiche, matériel juste, anatomie sans défaut (mains, pieds, nombre de membres), aucun texte ni logo. Une photo refusée n’est pas publiée : l’exercice reste sans photo plutôt qu’avec une photo fausse.
- **Fiche d’exercice** : la photo en tête, sous le titre, en 4:3, pleine largeur de la colonne, avec la légende « Position clé. Photo générée par IA pour Fonte. ». Texte alternatif : « {nom de l’exercice}, position clé ».
- **Liste des exercices** : vignette 4:3 de 64 × 48 px à gauche de chaque ligne, après la pastille de tier ; décorative (`alt=""`), le nom est écrit à côté.
- **Séance en cours** : vignette de 96 × 72 px à côté du nom de l’exercice, qui mène à la fiche comme le nom ; décorative. Dans l’échauffement et le retour au calme guidés, la photo en grand (360 px au plus) au-dessus du nom, sans légende.
- Sans photo relue, rien ne s’affiche à sa place (pas de cadre vide).
- **Poids et hors ligne** : photo 960 × 720 px et vignette 240 × 180 px en WebP. Les vignettes font partie de l’application installée (disponibles hors ligne) ; les grandes photos sont chargées à la demande (`loading="lazy"`) puis gardées en cache pour un usage hors ligne. Hors ligne, une grande photo jamais vue ne s’affiche pas (pas d’image cassée) ; une photo qui ne se charge pas est masquée.
- **Crédits** (Profil, À propos) : « Photos des exercices : générées en local avec FLUX.3 Klein (Black Forest Labs) pour Fonte, relues une à une. »

## Hors périmètre

- Photo d’une femme (réglage « silhouette »), deux positions (départ et arrivée), vidéos, animations : à reconsidérer après usage.
- Décor intérieur (salon) : écarté au profit du fond studio, plus lisible et homogène.

## Tests

- Données : chaque identifiant de `src/donnees/photos.json` est un exercice de la bibliothèque ; chaque photo et chaque vignette existe dans `public/photos/`, au bon format (WebP, 960 × 720 et 240 × 180) ; aucune photo sans relecture enregistrée.
- E2E : la fiche d’un exercice avec photo affiche l’image chargée, son texte alternatif et sa légende ; la liste affiche des vignettes ; la séance affiche la vignette de l’exercice en cours ; 320 px sans défilement horizontal, clair et sombre, axe sans violation.

## Sources

- Pas de réglage scientifique. Les consignes et erreurs fréquentes de chaque exercice (déjà sourcées) servent de grille de relecture.
