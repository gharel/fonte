# Audit et réduction de la bibliothèque : proposition du 11 décembre 2026

Brouillon à valider. Aucun code n’est modifié.

## Décisions du 11 décembre 2026 (réponses aux questions du § 4)

- **Q1** : les progressions plus faciles ou plus dures sont **retirées** ; elles ne deviennent pas des niveaux. `pistol-squat-assiste` sort du programme calisthénie, remplacé par `fente-bulgare`.
- **Q2** : les deux fentes bulgares sont **fusionnées**. `fente-bulgare` reste, avec haltères en déclinaison. `chaise-murale` prend la place libérée en quadriceps et sauve l’atout `isometrique-genou`.
- **Q3** : pallof et bûcheron deviennent des déclinaisons de `gainage-lateral`, la rotation interne une déclinaison de `rotation-externe-allonge-haltere`. `crunch-poulie` est retiré.
- **Q4** : la mini-bande est traitée comme l’élastique. Clamshell et marche latérale deviennent des déclinaisons de `abduction-allonge`.
- **Q5** : les 8 mannequins défectueux sont corrigés, puis leurs photos régénérées et relues une à une avant publication.
- **Q6** : 5 exercices au plus par muscle, partout.

**Bilan après décisions** :
- **72 exercices de force et de gainage gardés**, plus 51 exercices d’échauffement, de mobilité et d’étirement : **123 exercices au total**.
- **38 exercices deviennent des déclinaisons** et **68 sont retirés sans déclinaison** (renvoyés vers l’exercice gardé le plus proche pour la migration).
- Le moyen fessier n’a plus qu’un exercice, `abduction-allonge`, avec ses deux déclinaisons mini-bande.

## 1. Schémas (mannequins)

- **229 sur 229** exercices ont un mannequin dans `src/donnees/mannequins.json`.
- **224 sur 229** ont une photo relue. Les 5 sans photo sont `oiseau-banc-incline`, `curl-poignet-haltere`, `mollets-assis-halteres`, `cercles-epaules` et `hanches-90-90`. Leur mannequin en tient lieu.
- **Amplitudes** : 0 hors bornes sur 229 (`outils/photos/amplitudes.ts`).
- **Matériel déclaré / objets dessinés** : tout concorde. Seule exception : `epaule-kettlebell`, dessiné avec un ballon et un câble, mais il est retiré de toute façon. Le contrôle a aussi relevé 8 exercices à la barre de traction, mais c’était un faux positif : leur portique est dessiné avec l’objet « barres à dips », ce qui est voulu.
- **Relecture à l’œil** des 74 mannequins gardés (planche de relecture hors dépôt) :

| Exercice | Défaut |
| --- | --- |
| developpe-militaire-assis-halteres | Pieds et chevilles sous le sol |
| pike-push-up | Avant-bras à plat au sol, tête collée : ressemble à une pompe ratée, pas au bas d’un pike |
| pike-push-up-sureleve | Même défaut, bras presque invisibles |
| traction-pronation | Barre sans portique (règle : toujours deux montants au sol) |
| traction-australienne | Barre dessinée comme un poteau vertical ; elle devrait être une barre basse sur portique |
| rowing-poitrine-appuyee-halteres | Buste à côté du banc incliné, pas appuyé dessus |
| pont-fessier | Tête sous le niveau du tapis (mineur) |
| hanches-90-90 (mobilité, gardé) | Un pied sous le sol (vue trois-quarts) |

Les autres mannequins gardés sont cohérents avec leurs consignes.

## 2. Sélection

Règle appliquée : un exercice compte dans son **premier muscle principal**, 5 au plus par muscle. Les imposés passent en premier. Ensuite viennent le poids du corps ou les haltères, puis le tier calculé, puis la variété des gestes. Échauffement, mobilité et étirements (51) sont hors quota.

**Résultat : 74 exercices de force et de gainage gardés, 104 retirés, dont 38 deviennent des déclinaisons. Total : 125 exercices au lieu de 229.**

Notes : (P) = cité par un programme fourni, ★ = imposé.

| Muscle | Gardés | Déclinaisons rattachées (poulie, élastique) | Retirés |
| --- | --- | --- | --- |
| Pectoraux | ★ pompe, ★ dips-barres, pompe-deficit (P), developpe-couche-halteres (P), ecarte-halteres (P) | pompe ← pompe-elastique ; dips ← dips-assistes-elastique ; développé ← developpe-elastique ; écarté ← ecarte-poulie, ecarte-elastique-debout | pompe-inclinee, pompe-genoux, pompe-murale, pompe-declinee, pompe-large, pompe-archer, developpe-incline-halteres, ecarte-incline-halteres, developpe-sol-halteres, developpe-couche-barre, pompe-anneaux, dips-anneaux, ecarte-anneaux |
| Deltoïde antérieur | developpe-militaire-assis-halteres, developpe-militaire-debout-halteres, pike-push-up (P), pike-push-up-sureleve, pompe-pseudo-planche | dév. assis ← developpe-militaire-elastique | elevations-frontales-halteres, developpe-arnold, developpe-militaire-barre, pompe-poirier-mur |
| Deltoïde latéral | elevations-laterales-halteres, elevation-laterale-penchee-haltere (P) | ← elevation-laterale-poulie, elevation-laterale-elastique | rowing-menton-halteres (D) |
| Deltoïde postérieur | oiseau-halteres, oiseau-banc-incline | ← face-pull-poulie, face-pull-elastique, pull-apart-elastique | aucun |
| Coiffe | rotation-externe-allonge-haltere | ← rotation-externe-elastique | rotation-interne-elastique (sans équivalent haltères, voir Q3) |
| Biceps | ★ curl-halteres, ★ curl-marteau, curl-incline-halteres, curl-pupitre-haltere (P), curl-concentre | curl ← curl-elastique ; curl incliné ← curl-poulie-derriere | curl-araignee, curl-barre, curl-anneaux |
| Triceps | extension-triceps-nuque-haltere (P), extension-triceps-allonge-halteres, pompe-diamant, kickback-haltere, dips-banc | nuque ← extension-triceps-nuque-poulie, extension-triceps-nuque-elastique ; kickback ← pushdown-poulie, pushdown-elastique, kickback-elastique | barre-au-front, extension-triceps-anneaux |
| Avant-bras | curl-poignet-haltere, extension-poignet-excentrique, suspension-barre | aucune | aucun |
| Trapèzes | shrug-halteres, y-raise-banc-incline, marche-fermier | aucune | aucun |
| Grand dorsal | ★ traction-pronation (P), traction-supination (P), rowing-unilateral-haltere (P), rowing-poitrine-appuyee-halteres, pullover-haltere | traction ← tirage-vertical-poulie, tirage-vertical-elastique ; rowing appuyé ← rowing-assis-poulie, rowing-elastique-assis ; pullover ← tirage-bras-tendus-elastique | traction-neutre, traction-negative, traction-assistee-elastique, traction-archer, muscle-up, front-lever-groupe, rowing-buste-penche-halteres, rowing-renegat, rowing-barre, rowing-anneaux |
| Haut du dos | ★ traction-australienne (P), traction-australienne-pieds-sureleves (P), traction-scapulaire | aucune | aucun |
| Lombaires | extension-dos-banc, bird-dog, superman | aucune | aucun |
| Abdominaux | ★ dragon-flag, ★ mountain-climber, dead-bug (P), planche, releve-jambes-suspendu | aucune | planche-genoux, hollow-body, crunch, crunch-inverse, releve-genoux-suspendu, releve-jambes-banc, l-sit, planche-ours, rollout-anneaux, turkish-get-up, crunch-poulie (voir Q3) |
| Obliques | marche-valise, gainage-lateral | aucune | gainage-lateral-genoux, rotation-russe-haltere (D), pallof-press-elastique et bucheron-elastique (voir Q3) |
| Fessiers | ★ hip-thrust-unilateral, hip-thrust-haltere, souleve-terre-sumo-haltere, pont-fessier, fente-laterale | pont ← pont-fessier-mini-bande ; hip thrust ← kickback-fessier-poulie ; soulevé sumo ← pull-through-poulie | pont-fessier-unilateral, hip-thrust-barre, souleve-terre-barre, swing-kettlebell, epaule-kettlebell |
| Moyen fessier | abduction-allonge, clamshell-mini-bande, marche-laterale-mini-bande | aucune | aucun |
| Quadriceps | ★ fente-bulgare (P), fente-bulgare-halteres (P), ★ pistol-squat, goblet-squat (P), nordic-inverse (P) | goblet ← squat-elastique, squat-espagnol ; nordic inverse ← extension-genou-terminale-elastique | squat-poids-du-corps, assis-debout-chaise, pistol-squat-assiste (P), fente-avant, fente-arriere, fente-arriere-halteres, fente-marchee, fente-marchee-halteres, montee-sur-marche, montee-sur-banc-halteres, squat-barre, sissy-squat, shrimp-squat, chaise-murale, squat-saute (D), burpee (D) |
| Ischio-jambiers | souleve-terre-roumain-halteres (P), souleve-terre-roumain-unilateral, nordic-curl, glissade-ischio (P), leg-curl-haltere | SDT roumain ← souleve-terre-roumain-elastique ; leg curl ← leg-curl-elastique | leg-curl-anneaux, leg-curl-swiss-ball |
| Mollets | mollets-marche, mollets-debout-haltere (P), mollets-marche-unilateral (P), mollets-assis-halteres | aucune | aucun |
| Adducteurs | copenhague (P), cossack-squat-goblet | aucune | aucun |
| Tibial | releve-tibial | aucune | aucun |

## 3. Ce que ça casse

- **Programmes fournis** : un seul exercice cité est retiré, `pistol-squat-assiste` (calisthénie). Il serait remplacé par `fente-bulgare`, ou par `pistol-squat` avec « assisté » comme niveau (voir Q1).
- **Renvois entre exercices** (`plusFacile`, `plusDifficile`, variantes) : environ 60 liens pointent vers des exercices retirés, surtout dans `poids-du-corps.ts`. Ils seront repointés vers l’exercice gardé le plus proche.
- **Tonnage** (`tonnage.ts`) : les lignes des exercices retirés partent. Rien ne change pour les exercices gardés.
- **Tests** : `domaine.test.ts`, `filtres.test.ts`, `tonnage.test.ts` et `sauvegarde.test.ts` citent crunch, rowing-menton, squat-saute, pushdown-poulie, kickback-elastique et developpe-elastique. Ils seront réécrits avec des exercices gardés.
- **Santé** : certains « à privilégier » s’appauvrissent.
  - `isometrique-genou` passe de 2 à **0** exercice : `chaise-murale` est retiré, ce qui touche la fiche genou.
  - `anti-rotation` passe de 3 à 1, et `rotation-externe-epaule` de 4 à 1.
  - `isometrique` passe de 12 à 4, `fonctionnel` de 16 à 4.
- **Photos et mannequins** : 104 fichiers deviennent orphelins. Ils restent dans `outils/photos/` et seuls sont retirés de l’appli ceux qui sont publiés (`public/photos/`, `photos.json`, `mannequins.json`).
- **Tes données** (journal, programmes perso, notes perso, mannequins retouchés qui citent un id retiré) : une migration Dexie renvoie chaque id retiré vers l’exercice gardé ou la déclinaison qui le remplace. Elle conserve l’ancien nom dans la série pour que l’historique reste lisible, et elle s’applique aussi à l’import d’une sauvegarde ancienne.

## 4. Questions avant le code

- **Q1. Progressions plus faciles ou plus dures.** Pompe genoux, pompe inclinée, traction négative, traction assistée, pistol assisté, planche genoux, gainage latéral genoux, squat au poids du corps, assis-debout chaise, relevé de genoux suspendu. Ce sont des marches vers un exercice gardé. Je propose d’en faire des **niveaux** de l’exercice gardé (même mécanisme que les déclinaisons, avec une consigne, sans schéma obligatoire), plutôt que de les perdre. Sans eux, un débutant n’a plus d’entrée pour les pompes ou les tractions.
- **Q2. Une seule fente bulgare ?** Fusionner `fente-bulgare` et `fente-bulgare-halteres` en un exercice avec « haltères » en déclinaison libérerait une place en quadriceps, par exemple pour `chaise-murale`, ce qui sauve l’atout santé genou.
- **Q3. Sans équivalent haltères** : `rotation-interne-elastique`, `pallof-press-elastique`, `bucheron-elastique` et `crunch-poulie`. Je propose de rattacher pallof et bûcheron à `gainage-lateral` (anti-rotation), la rotation interne à `rotation-externe-allonge-haltere`, et de retirer `crunch-poulie`.
- **Q4. Mini-bande** (clamshell, marche latérale) : je l’ai gardée en exercices à part, car le moyen fessier n’a pas d’équivalent aux haltères. Faut-il la traiter comme l’élastique ?
- **Q5. Les 8 mannequins défectueux** : faut-il les corriger dans la foulée (`poses.py`, puis nouvelles photos à relire) ?
- **Q6. Le compte « par muscle »** : 5 au plus par premier muscle principal, ce qui donne 74 exercices de force. Faut-il plutôt un plafond plus bas, par exemple 3 pour les petits muscles ?
