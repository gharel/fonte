# 001 : bibliothèque d’exercices

## Besoin
Environ 220 exercices en français, écrits pour Fonte, qui couvrent le poids du corps, les haltères, le banc, les élastiques, la poulie, la barre de traction, les anneaux et sangles, la kettlebell, la barre, et les blocs d’échauffement, de mobilité et d’étirement.

## Format
Type `Exercice` de `src/domaine/types.ts`. Quatre fichiers dans `src/donnees/exercices/` :

| Fichier | Contenu | Nombre visé |
|---|---|---|
| `poids-du-corps.ts` | calisthénie et poids du corps, gainage, sauts | 60 |
| `charges-libres.ts` | haltères, kettlebell, barre et disques (banc compris) | 60 |
| `elastiques-poulie-suspension.ts` | élastiques, mini-bandes, poulie, anneaux, sangles, barre de traction (hors tractions de base), banc seul | 50 |
| `echauffement-mobilite-etirements.ts` | échauffement, mobilité, étirements | 50 |

## Règles d’écriture
- Texte original, en français, au vouvoiement, phrases courtes. Apostrophe ’ (jamais '), guillemets « », pas de tiret cadratin ni demi-cadratin, pas d’emoji.
- `nom` : casse de phrase, précis (« Extension des triceps au-dessus de la tête à l’haltère »). `alias` : noms courants, y compris anglais (« overhead extension », « RDL »), sans accents nécessaires à la recherche.
- `consignes` : 3 à 5 phrases (2 au moins pour l’échauffement, la mobilité et l’étirement). `erreurs` : 2 ou 3 pour la force et le gainage, 1 au moins sinon. `respiration` si utile.
- `materiel` : liste de combinaisons possibles ; `[[]]` = poids du corps sans rien ; `[['halteres', 'banc'], ['halteres', 'chaise']]` = haltères et banc, ou haltères et chaise. Le tapis n’est jamais requis.
- `muscles.principaux` : le muscle cible en premier (c’est lui que la note évalue). `zones` : articulations sollicitées.
- `repetitions` : fourchette conseillée (répétitions, ou secondes si `mesure: 'duree'`). Défauts [18a] [18b] : 8-12 poly-articulaire, 10-20 isolation, 15-30 élastique, 20-45 s gainage, 30-60 s étirement, 30-120 s échauffement en durée.
- `repos` seulement s’il diffère du défaut (150 s poly-articulaire, 90 s isolation, 60 s gainage, 0 pour échauffement, mobilité et étirement).
- `plusFacile` / `plusDifficile` : identifiants d’exercices existants (tous fichiers confondus), pour former des arbres de progression.
- `contraintes` et `atouts` : étiquettes de `types.ts` (liste et sens ci-dessous) ; c’est ce que lisent les règles de santé.
- `sources` : clés de `src/donnees/sources.ts` réellement pertinentes (souvent vide).

## Note (force et gainage seulement)
Cinq critères de 0 à 5, évalués pour le **premier muscle principal** (ADR 0003) : `etirement` (charge forte quand le muscle cible est allongé et amplitude qui y va), `stabilite` (on peut approcher l’échec sans que l’équilibre ou la prise limite), `progression` (paliers fins), `amplitude` (amplitude complète utilisable), `securite` (contrainte articulaire, technique, risque à l’échec sans pareur). Score = (3 E + 2 S + 2 P + A + 2 B) / 5 ; S ≥ 8,5, A ≥ 7,5, B ≥ 6, C ≥ 4,5, D en dessous. Ne jamais écrire le tier : il est calculé.

Repères (pour la cohérence entre fichiers) :

| Exercice | E S P A B | Score | Tier |
|---|---|---|---|
| Pompes en déficit | 5 5 4 5 4 | 9,2 | S |
| Dips aux barres | 5 5 4 5 3 | 8,8 | S |
| Extension des triceps au-dessus de la tête | 5 4 5 5 4 | 9,2 | S |
| Fente bulgare aux haltères | 5 4 5 5 4 | 9,2 | S |
| Soulevé de terre roumain aux haltères | 5 4 5 5 4 | 9,2 | S |
| Mollets debout sur une marche | 5 4 4 5 5 | 9,2 | S |
| Tractions en pronation | 4 4 4 5 4 | 8,2 | A |
| Pompes | 4 5 3 4 5 | 8,4 | A |
| Hip thrust | 2 5 5 3 5 | 7,8 | A (égal au squat pour les fessiers [13]) |
| Élévations latérales aux haltères | 2 4 4 4 5 | 7,2 | B |
| Élévation latérale à la poulie derrière le corps | 4 4 4 5 5 | 8,6 | S |
| Nordic | 4 3 2 4 3 | 6,4 | B (prévention [32a] dite dans le commentaire) |
| Crunch | 1 4 2 2 4 | 5,0 | C |
| Planche | 1 5 2 1 5 | 5,6 | C |
| Kickback à l’élastique | 0 3 2 1 5 | 4,2 | D |
| Rowing menton | 1 4 4 3 0 | 4,4 | D [42b] |

Nuances imposées par la recherche : curl incliné et curl pupitre à note proche [12b] [12c] ; squat profond meilleur pour fessiers et adducteurs, pas pour les quadriceps [8] ; leg curl hanche fléchie au-dessus du leg curl allongé [2] ; mollets debout au-dessus des mollets assis pour le gastrocnémien [5] ; élastique : tension faible en position allongée, donc `etirement` bas sauf montage qui charge l’étirement.

## Sens des étiquettes
Contraintes : `flexion-lombaire-chargee` (enroulement du dos sous charge : crunch lesté, sit-up, jefferson curl), `charge-axiale` (charge lourde sur la colonne : squat et fentes lourds, développé debout, port lourd), `torsion-chargee`, `impact` (sauts, réceptions, corde), `apnee-probable` (efforts lourds poly-articulaires, tenues isométriques intenses), `tete-en-bas`, `sur-le-dos` (allongé sur le dos), `pression-abdominale` (forte poussée abdominale : relevés de jambes, dragon flag, planche longue), `epaule-au-dessus-tete`, `epaule-extension-extreme` (dips, pompes en déficit profond, écarté très bas), `epaule-rotation-interne-elevation` (rowing menton), `derriere-nuque`, `suspension`, `appui-poignets` (appui paumes à plat, poignet en extension), `prise-pronation`, `flexion-profonde-genou` (genou très fléchi sous charge), `genou-en-avant-charge` (genou loin devant le pied sous charge : sissy squat, leg extension), `hanche-amplitude-extreme`, `equilibre-requis`, `chute-possible`, `excentrique-intense` (Nordic, négatives lentes : courbatures fortes).

Atouts : `charniere-hanche`, `anti-extension`, `anti-rotation`, `anti-flexion-laterale`, `extension-dos`, `rotation-externe-epaule`, `stabilisation-omoplate`, `isometrique`, `isometrique-genou` (chaise contre le mur, squat espagnol), `mollets-lents`, `squat-lent`, `excentrique-poignet`, `equilibre`, `renfo-fessiers`, `faible-impact`, `mise-en-charge` (charge osseuse debout), `fonctionnel` (gestes du quotidien : se lever d’une chaise, porter, monter une marche).

## Tests
`tests/donnees/exercices.test.ts` : identifiants uniques en kebab-case, noms uniques, références existantes (variantes, sources), valeurs des listes de `types.ts`, note complète pour la force et le gainage et absente ailleurs, typographie (pas de ' ni de tiret long), au moins 200 exercices au total.
