# ADR 0004 : santé, un outil de bien-être

Date : 2026-12-04. Statut : accepté.

## Contexte

L’utilisateur veut des exercices à éviter ou à privilégier selon des problèmes de santé (dos, sciatique, épaule, genou, tension…). Une appli qui prétend traiter une maladie ou adapte un parcours de soin à un patient se rapproche d’un dispositif médical (guide MDCG 2019-11, benchmark « Cadre réglementaire »).

## Décision

Fonte donne des **précautions générales** : pour chaque problème, des étiquettes d’exercices à privilégier, à adapter ou à éviter, avec le pourquoi et la source, les signes qui imposent de consulter et la mention « Fonte ne remplace pas l’avis d’un professionnel de santé. » L’utilisateur choisit d’être averti ou de voir des remplacements proposés. Aucun diagnostic, aucune promesse de soulager ou de soigner.

## Conséquences

- Les règles sont des données (`src/donnees/sante.ts`) testées, chacune avec une source ou la mention « preuve faible ».
- Le vocabulaire suit « Ce que Fonte ne dira jamais » (`RECHERCHE.md`).
