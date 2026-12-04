# ADR 0003 : notation des exercices (tier list)

Date : 2026-12-04. Statut : accepté.

## Contexte

L’utilisateur veut une tier list qui favorise les exercices à forte tension en position étirée (pompes, dips, extension des triceps au-dessus de la tête, fente bulgare). La recherche (`RECHERCHE.md` § 1 et 5) montre un avantage net pour quelques muscles (triceps [1], ischio-jambiers [2] [A8], mollets [5]) mais une équivalence ailleurs (hip thrust et squat [13], partielles longues et amplitude complète [A1] [A2], méta-analyse régionale [A4]) et des résultats contraires pour le biceps [12b].

## Décision

Cinq critères de 0 à 5, pondérés : étirement sous charge 30 %, stabilité 20 %, progression 20 %, amplitude 10 %, rapport bénéfice/risque 20 %. Score sur 10 ; tiers S ≥ 8,5, A ≥ 7,5, B ≥ 6, C ≥ 4,5, D en dessous. Le tier est **calculé** (`src/domaine/notation.ts`), jamais écrit à la main. Seuls les exercices de force et de gainage sont notés. L’utilisateur peut poser sa propre note sans perdre celle de Fonte.

## Conséquences

- L’étirement est le critère le plus lourd, conformément à la demande, sans dominer, conformément aux preuves.
- La note est présentée comme une opinion argumentée, avec ses critères et ses sources, et séparée de la compatibilité santé (benchmark, « Ce qu’on en retient » n° 12).
