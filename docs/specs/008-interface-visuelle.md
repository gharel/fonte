# 008 : interface plus visuelle

## Besoin
L’interface est jugée « austère » : beaucoup de texte, des cartes blanches, peu d’images alors que 218 exercices ont une photo. Rendre Fonte plus visuel sans changer de socle (Inter, une seule couleur de marque, pilules à rayon moitié).

## Comportement
1. **Photos au premier plan** : la prochaine séance s’ouvre sur la photo du premier exercice qui en a une, avec la mosaïque des vignettes des suivants (4 au plus) ; chaque carte de programme montre jusqu’à trois photos de ses exercices. Sans photo, la carte garde sa mise en page sans image.
2. **Un bouton, une action** : « Démarrer » est le seul grand bouton de la carte ; « Voir le programme » devient un lien. Les textes d’aide longs se replient derrière « En savoir plus » quand ils dépassent deux lignes utiles.
3. **Des chiffres plutôt que des phrases** : anneau de la semaine (séances faites sur l’objectif, écrit en chiffres), trois chiffres clés sur Aujourd’hui (semaines tenues, séries des 7 derniers jours, records des 4 dernières semaines) ; durée, niveau et matériel en pastilles sur les programmes.
4. **La tier list visible** : les cartes de programme montrent la pastille de tier de chaque exercice noté (lettre écrite, pas seulement la couleur) ; l’écran de séance montre le tier de l’exercice en cours.
5. **Séance plein écran** : grande photo de l’exercice en cours, barre de progression des exercices, champs de saisie plus hauts aux chiffres larges, série validée teintée, repos en bandeau sombre qui nomme l’exercice suivant.
6. **Surfaces teintées** : fond d’appli légèrement bleuté (teinte 250), cartes claires, pastilles bleu clair, bandeaux bleu nuit ; mêmes jetons en clair et en sombre, contrastes AA.

## Hors périmètre
- Nouvelles couleurs de marque, animations décoratives, illustrations autres que les photos relues.
- Statistiques nouvelles : les chiffres clés réutilisent les calculs existants (calendrier, records, séries).

## Tests
- E2e : Aujourd’hui montre l’anneau « n sur objectif » et trois chiffres clés ; la carte de programme montre des tiers en lettres ; axe-core sans violation à 320 px clair et sombre ; aucun débordement de 320 à 1440 px.
- Captures 320 px clair et sombre relues.

## Sources
- docs/PLAN.md § 14 (interface), spec 006 (photos), ADR 0003 (tiers).
