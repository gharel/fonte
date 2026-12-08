# 010 : audit des exercices, photos et schémas (fait)

## Constat (audit du 6 décembre 2026)
Relecture une à une des 218 photos publiées, chacune comparée aux consignes, aux erreurs fréquentes et au matériel de sa fiche ; contrôle automatique des données des 229 exercices ; revue de la carte du corps (schéma des muscles). Deux verdicts ont été vérifiés à la main (logo visible, barre dans l’axe du corps) et confirmés.

| Résultat | Nombre |
| --- | --- |
| Photos justes | 118 |
| Photos à refaire | 41 |
| Photos douteuses (à revoir, souvent à refaire) | 59 |
| Exercices sans photo | 11 |

## Comportement attendu
- Chaque photo à refaire est régénérée en position clé (mannequin de pose dans `outils/photos/poses.py` quand la pose est difficile), relue sur les mêmes critères, puis publiée ; tant qu’elle n’est pas juste, la photo actuelle est **retirée** de `choix.json` (sans photo relue, rien ne s’affiche).
- Chaque photo douteuse est revue par l’utilisateur sur une planche : gardée ou refaite.
- Les 11 exercices sans photo en reçoivent une.
- Nouvelles règles de génération : aucun logo sur la tenue (short et chaussures unis, consigne négative dans l’invite) ; barre toujours perpendiculaire au corps ; élastique continu de l’ancrage aux mains ; deux haltères quand le nom est au pluriel ; bras et jambe opposés visibles pour bird dog et dead bug.

## Photos à refaire (41)
| Exercice | Défaut | Mannequin prêt |
| --- | --- | --- |
| `barre-au-front` | Barre dans l’axe du corps, bras tendus |  |
| `cercles-poignets` | Mains emmêlées, doigts confus |  |
| `clamshell-mini-bande` | Pieds écartés, jambe du dessous tendue : levée de jambe |  |
| `curl-araignee` | Banc presque plat, corps allongé : pas face au dossier incliné à 45° |  |
| `curl-poulie-derriere` | Câble qui finit dans le dos, poignée qui flotte |  |
| `developpe-couche-barre` | Barre dans l’axe du corps, position impossible | oui |
| `dips-assistes-elastique` | Élastique sous les pieds non fixé, coudes peu fléchis |  |
| `ecarte-incline-halteres` | Dossier à environ 55° au lieu de 30° (erreur fréquente) |  |
| `ecarte-poulie` | Poignées des câbles dans le vide, autres poignées tenues au centre |  |
| `elevation-laterale-penchee-haltere` | Bras au-dessus de l’horizontale, buste qui bascule de côté |  |
| `etirement-dos-enfant` | Hanches loin des talons |  |
| `etirement-fessiers-figure-4` | Mains jointes sur le ventre, jambe d’appui non ramenée vers la poitrine |  |
| `etirement-grand-dorsal` | Hanches non reculées, poitrine non descendue |  |
| `etirement-ischio-jambiers` | Genou de la jambe levée fléchi (erreur fréquente) |  |
| `etirement-quadriceps-debout` | Cuisse portée vers l’avant (hanche fléchie), le quadriceps n’est pas étiré |  |
| `etirement-soleaire` | Genoux presque tendus, posture de marche |  |
| `etirement-triceps-nuque` | La main libre ne tire pas sur le coude |  |
| `extension-thoracique-rouleau` | Deux rouleaux, bassin décollé |  |
| `extension-triceps-nuque-elastique` | Bras tendus en position haute, dos cambré, bande d’un seul côté |  |
| `extension-triceps-nuque-haltere` | Position haute au lieu de basse, une main ne tient pas l’haltère |  |
| `face-pull-elastique` | Bande rigide devant la tête : ressemble à un développé nuque |  |
| `gainage-lateral` | Hanches affaissées, appui sur le poing bras tendu au lieu de l’avant-bras, tête tournée |  |
| `gainage-lateral-genoux` | Appui sur la main loin de l’épaule, buste tourné, bassin bas |  |
| `glissements-muraux` | Logo visible sur le short |  |
| `hip-thrust-haltere` | Allongé sur le banc, dos cambré, hanches non poussées, haltère mal placé |  |
| `leg-curl-haltere` | Cuisses décollées, haltère posé à plat sur les chaussures |  |
| `livre-ouvert` | Genoux décollés, buste non ouvert |  |
| `mollets-debout-haltere` | Un pied sur le step, l’autre jambe en l’air, pas de montée sur la pointe | oui |
| `muscle-up` | Barre à hauteur de hanche, ni transition ni appui au-dessus |  |
| `nordic-curl` | Pieds non ancrés, tronc plié aux hanches au lieu d’un corps gainé, canapé en fond |  |
| `oiseau-halteres` | Buste trop redressé, logos sur chaussures et short |  |
| `pallof-press-elastique` | Bande sans ancrage, mains mal formées |  |
| `pistol-squat-assiste` | Trois pieds visibles, appui ambigu |  |
| `pushdown-elastique` | Dos à l’ancrage, bande qui traverse le bassin, coudes devant |  |
| `rotations-tronc-debout` | Tronc non tourné, mains étranges, non reconnaissable |  |
| `rowing-renegat` | Logo visible sur le short |  |
| `shrug-halteres` | Épaules basses, pas d’élévation |  |
| `squat-elastique` | Bande discontinue entre mains et sol |  |
| `squat-espagnol` | Bande non reliée à l’ancrage, au-dessus des genoux |  |
| `tirage-bras-tendus-elastique` | Bande qui continue jusque sous les pieds, géométrie incohérente |  |
| `tirage-vertical-elastique` | Mains ouvertes sans tenir l’élastique, ancrage dans le dos |  |

## Photos douteuses (59)
| Exercice | Défaut | Mannequin prêt |
| --- | --- | --- |
| `abduction-allonge` | Jambe du dessus fléchie (coquille) au lieu de tendue |  |
| `assis-debout-chaise` | Position assise de départ, dos rond, bras croisés |  |
| `bird-dog` | Bras et jambe levés semblent du même côté, pas opposés |  |
| `burpee` | Simple accroupi mains au sol, non reconnaissable | oui |
| `cat-camel` | Colonne neutre : ni dos rond ni dos creux |  |
| `corde-a-sauter` | Ni corde ni poignées visibles |  |
| `curl-anneaux` | Corps presque vertical, mains devant le visage, visage masqué, inclinaison trop faible |  |
| `curl-concentre` | Coude sur le dessus de la cuisse, buste peu penché |  |
| `curl-elastique` | Mains mal formées, prise de la bande peu claire |  |
| `curl-marteau` | Prise de curl classique au lieu de paumes face à face |  |
| `curl-poignet-haltere` | À genoux, prise neutre au lieu de paume vers le haut |  |
| `dead-bug` | Bras et jambe tendus semblent du même côté, pas opposés |  |
| `developpe-incline-halteres` | Dossier à environ 45° au lieu de 30° |  |
| `ecarte-elastique-debout` | Fixation de l’élastique confuse, poings pouce levé |  |
| `ecarte-halteres` | Bras dans l’axe du corps, coudes asymétriques |  |
| `elevation-laterale-elastique` | Mains plus hautes que les épaules, coudes très pliés |  |
| `epaule-kettlebell` | Position debout neutre, ressemble à un curl |  |
| `etirement-avant-bras` | La main saisit le poignet et non les doigts |  |
| `etirement-epaule-croise` | L’autre main ne tient pas le bras, bras croisés confus |  |
| `etirement-mollets-mur` | Talon arrière qui semble décollé |  |
| `etirement-pectoraux-porte` | Pas de pas en avant, aucun étirement visible |  |
| `extension-triceps-allonge-halteres` | Un seul haltère alors que l’exercice en demande deux |  |
| `fente-bulgare-halteres` | Pied arrière sur la pointe au bord du banc au lieu du dessus du pied |  |
| `fente-marchee` | Identique à la fente avant, rien n’indique la marche |  |
| `genou-au-mur` | Ressemble à un étirement du mollet, le genou ne vise pas le mur |  |
| `glissade-ischio` | Ressemble à un pont fessier, aucun glisseur ou serviette visible |  |
| `goblet-squat` | Haltère tenu loin de la poitrine (erreur fréquente) |  |
| `hip-thrust-barre` | Barre non visible, un disque tenu contre le ventre |  |
| `kickback-elastique` | Élastique sous le pied arrière au lieu du pied avancé | oui |
| `kickback-haltere` | Genou pas sur le banc, jambe qui flotte au-dessus |  |
| `leg-curl-elastique` | Jambes enchevêtrées, élastique à la cheville non visible |  |
| `marche-valise` | Haltère tenu à la verticale par l’extrémité |  |
| `mollets-assis-halteres` | Un haltère tenu en l’air au lieu d’être posé sur le genou |  |
| `montee-sur-banc-halteres` | Jambe d’appui qui semble traverser le banc |  |
| `nordic-inverse` | Cou en hyperextension, dos cambré, hanches non poussées vers l’avant |  |
| `oiseau-banc-incline` | Coudes très fléchis, visage écrasé sur le banc |  |
| `pompe` | Position haute bras presque tendus, pas la position basse | oui |
| `pompe-deficit` | Bras presque tendus, profondeur du déficit non montrée | oui |
| `pompe-large` | Écartement des mains peu visible, bras presque tendus |  |
| `pompe-poirier-mur` | Orientation ambiguë face ou dos au mur, flexion peu lisible, mains très écartées |  |
| `pull-through-poulie` | Poulie flottante, passage de la corde peu lisible |  |
| `pullover-haltere` | Dans la longueur du banc au lieu d’en travers |  |
| `releve-jambes-banc` | Main sur le bord du banc et non derrière la tête, bassin peu décollé |  |
| `releve-jambes-suspendu` | Genoux fléchis, mains très rapprochées, tête cachée |  |
| `rotation-russe-haltere` | Un seul bras sur l’haltère, haltère au sol, dos arrondi |  |
| `rowing-assis-poulie` | Dos arrondi et épaules enroulées (erreur fréquente) |  |
| `rowing-menton-halteres` | Prise très serrée, haltères qui se touchent |  |
| `shrimp-squat` | Genou arrière loin du sol, flexion peu profonde, jambe arrière peu lisible |  |
| `souleve-terre-roumain-elastique` | Bande rigide en cadre, genoux très fléchis |  |
| `squat-profond-tenu` | Hanches au niveau des genoux, pas un squat profond |  |
| `squat-saute` | Aucun saut visible |  |
| `tirage-vertical-poulie` | Pas de coussin de cuisses, câble sans lien clair avec la poulie |  |
| `traction-assistee-elastique` | Bras à mi-course, menton loin de la barre |  |
| `traction-australienne` | Poitrine loin de la barre, tête baissée |  |
| `traction-negative` | Menton sous la barre, pieds au sol, position haute non atteinte |  |
| `traction-neutre` | Barre droite en pronation, prise neutre non lisible |  |
| `traction-pronation` | Position intermédiaire, menton sous la barre |  |
| `traction-scapulaire` | Épaules haussées, omoplates abaissées non lisibles |  |
| `traction-supination` | Prise en pronation au lieu de paumes vers le visage, menton sous la barre |  |

## Exercices sans photo (11)
`pompe-diamant`, `pompe-pseudo-planche`, `rotation-externe-allonge-haltere`, `extension-poignet-excentrique`, `elevation-laterale-poulie`, `cercles-epaules`, `rentrer-menton`, `hanches-90-90`, `rotation-lombaire-allonge`, `etirement-adducteurs-grenouille`, `etirement-releveurs-pied`

## Schémas des muscles (carte du corps)
Le dessin (react-native-body-highlighter, MIT) n’a pas de zone propre pour plusieurs muscles ; ils allument une zone voisine :
- coiffe des rotateurs → deltoïdes (dos) ; moyen fessier → fessiers ; fléchisseurs de hanche → quadriceps ; grand dorsal et haut du dos → même zone « haut du dos » ; deltoïde antérieur et latéral peu distincts.
- À faire : dessiner ou découper des zones propres (au moins moyen fessier, coiffe, psoas, grand dorsal), ou dire sous la carte « zone approchée » pour ces muscles ; test : chaque muscle a une zone et aucune zone approchée n’est muette.
- Les 5 exercices d’échauffement cardio n’avaient aucun muscle principal, donc une carte vide (corrigé le 8 décembre 2026, voir plus bas) : `marche-rapide-sur-place`, `montees-genoux`, `jumping-jack`, `jumping-jack-sans-saut`, `corde-a-sauter`.

## Données des exercices (contrôle automatique)
- **Sans source** (106, dont 75 de force) : la règle « Science » demande une entrée de docs/RECHERCHE.md pour chaque réglage. À sourcer ou à rattacher à une source générale (technique, amplitude). Liste : `pompe-large`, `pompe-archer`, `pompe-pseudo-planche`, `pike-push-up`, `pike-push-up-sureleve`, `pompe-poirier-mur`, `dips-banc`, `dips-barres`, `traction-scapulaire`, `suspension-barre`, `traction-negative`, `traction-pronation`, `traction-supination`, `traction-neutre`, `traction-archer`, `muscle-up`, `traction-australienne`, `traction-australienne-pieds-sureleves`, `assis-debout-chaise`, `squat-saute`, `fente-arriere`, `fente-laterale`, `fente-marchee`, `fente-bulgare`, `montee-sur-marche`, `pistol-squat-assiste`, `pistol-squat`, `shrimp-squat`, `chaise-murale`, `pont-fessier`, `pont-fessier-unilateral`, `releve-tibial`, `abduction-allonge`, `planche`, `planche-genoux`, `gainage-lateral`, `gainage-lateral-genoux`, `bird-dog`, `dead-bug`, `hollow-body`, `crunch-inverse`, `releve-genoux-suspendu`, `releve-jambes-suspendu`, `l-sit`, `dragon-flag`, `mountain-climber`, `burpee`, `planche-ours`, `developpe-incline-halteres`, `developpe-sol-halteres`, `pullover-haltere`, `rowing-unilateral-haltere`, `rowing-buste-penche-halteres`, `rowing-poitrine-appuyee-halteres`, `rowing-renegat`, `developpe-militaire-assis-halteres`, `developpe-militaire-debout-halteres`, `developpe-arnold`, `developpe-militaire-barre`, `elevations-laterales-halteres`, `elevation-laterale-penchee-haltere`, `elevations-frontales-halteres`, `curl-concentre`, `curl-araignee`, `curl-poignet-haltere`, `fente-bulgare-halteres`, `fente-arriere-halteres`, `fente-marchee-halteres`, `montee-sur-banc-halteres`, `cossack-squat-goblet`, `souleve-terre-sumo-haltere`, `swing-kettlebell`, `epaule-kettlebell`, `turkish-get-up`, `marche-fermier`, `marche-valise`, `rotation-russe-haltere`, `pallof-press-elastique`, `bucheron-elastique`, `traction-assistee-elastique`, `dips-assistes-elastique`, `tirage-vertical-poulie`, `rowing-assis-poulie`, `ecarte-poulie`, `dips-anneaux`, `rowing-anneaux`, `ecarte-anneaux`, `rollout-anneaux`, `front-lever-groupe`, `releve-jambes-banc`, `cat-camel`, `livre-ouvert`, `rotations-thoraciques-quadrupedie`, `extension-thoracique-rouleau`, `glissements-muraux`, `cercles-epaules`, `cercles-poignets`, `rentrer-menton`, `cercles-hanches`, `hanches-90-90`, `squat-profond-tenu`, `genou-au-mur`, `extension-allonge`, `rouleau-quadriceps`, `rouleau-mollets`, `respiration-diaphragmatique`.
- **Sans variante plus facile ni plus difficile** (32) : `releve-tibial`, `shrug-halteres`, `elevations-frontales-halteres`, `curl-poignet-haltere`, `extension-poignet-excentrique`, `mollets-assis-halteres`, `turkish-get-up`, `rotation-russe-haltere`, `tirage-bras-tendus-elastique`, `rotation-interne-elastique`, `pallof-press-elastique`, `kickback-fessier-poulie`, `cercles-poignets`, `rentrer-menton`, `genou-au-mur`, `extension-allonge`, `rouleau-quadriceps`, `rouleau-mollets`, `respiration-diaphragmatique`, `etirement-pectoraux-porte`, `etirement-grand-dorsal`, `etirement-triceps-nuque`, `etirement-epaule-croise`, `etirement-biceps-mur`, `etirement-avant-bras`, `etirement-trapezes-cou`, `etirement-dos-enfant`, `rotation-lombaire-allonge`, `etirement-ischio-jambiers`, `etirement-psoas-fente`, `etirement-quadriceps-debout`, `etirement-releveurs-pied`.
- **Force ou gainage sans consigne de respiration** (19) : `pompe-large`, `pompe-diamant`, `pompe-archer`, `pompe-pseudo-planche`, `traction-archer`, `ecarte-elastique-debout`, `tirage-vertical-elastique`, `tirage-bras-tendus-elastique`, `rotation-externe-elastique`, `rotation-interne-elastique`, `elevation-laterale-elastique`, `curl-elastique`, `kickback-elastique`, `marche-laterale-mini-bande`, `clamshell-mini-bande`, `leg-curl-elastique`, `extension-genou-terminale-elastique`, `curl-poulie-derriere`, `curl-anneaux`.

## Reprise du 6 décembre 2026
- Invites corrigées (tenue sans logo, barre perpendiculaire au corps, élastique continu, menton au-dessus de la barre, appui sur l’avant-bras, 30 réécritures ciblées), 2 à 3 graines par photo, relecture une à une puis contrôle sur planches.
- **52 nouvelles photos publiées** : `barre-au-front`, `cercles-poignets`, `corde-a-sauter`, `curl-anneaux`, `curl-araignee`, `curl-concentre`, `curl-elastique`, `curl-marteau`, `developpe-couche-barre`, `developpe-incline-halteres`, `ecarte-poulie`, `elevation-laterale-elastique`, `elevation-laterale-poulie`, `etirement-adducteurs-grenouille`, `etirement-dos-enfant`, `etirement-epaule-croise`, `etirement-fessiers-figure-4`, `etirement-grand-dorsal`, `etirement-ischio-jambiers`, `etirement-quadriceps-debout`, `etirement-releveurs-pied`, `etirement-triceps-nuque`, `extension-poignet-excentrique`, `extension-thoracique-rouleau`, `extension-triceps-allonge-halteres`, `extension-triceps-nuque-elastique`, `genou-au-mur`, `glissements-muraux`, `hip-thrust-barre`, `kickback-elastique`, `kickback-haltere`, `marche-valise`, `montee-sur-banc-halteres`, `nordic-inverse`, `pompe`, `pompe-deficit`, `pompe-pseudo-planche`, `pull-through-poulie`, `releve-jambes-banc`, `releve-jambes-suspendu`, `rotation-externe-allonge-haltere`, `rowing-assis-poulie`, `rowing-renegat`, `shrimp-squat`, `souleve-terre-roumain-elastique`, `squat-elastique`, `squat-profond-tenu`, `tirage-bras-tendus-elastique`, `tirage-vertical-elastique`, `traction-assistee-elastique`, `traction-pronation`, `traction-supination`.
- **59 photos retirées** (fausses, aucune candidate juste) ; sans photo relue, rien ne s’affiche : `abduction-allonge`, `assis-debout-chaise`, `bird-dog`, `burpee`, `cat-camel`, `clamshell-mini-bande`, `curl-poignet-haltere`, `curl-poulie-derriere`, `dead-bug`, `dips-assistes-elastique`, `ecarte-elastique-debout`, `ecarte-halteres`, `ecarte-incline-halteres`, `elevation-laterale-penchee-haltere`, `epaule-kettlebell`, `etirement-avant-bras`, `etirement-mollets-mur`, `etirement-pectoraux-porte`, `etirement-soleaire`, `extension-thoracique-rouleau`, `extension-triceps-nuque-haltere`, `face-pull-elastique`, `fente-bulgare-halteres`, `fente-marchee`, `gainage-lateral`, `gainage-lateral-genoux`, `glissade-ischio`, `goblet-squat`, `hip-thrust-barre`, `hip-thrust-haltere`, `leg-curl-elastique`, `leg-curl-haltere`, `livre-ouvert`, `mollets-assis-halteres`, `mollets-debout-haltere`, `muscle-up`, `nordic-curl`, `nordic-inverse`, `oiseau-banc-incline`, `oiseau-halteres`, `pallof-press-elastique`, `pistol-squat-assiste`, `pompe-large`, `pompe-poirier-mur`, `pullover-haltere`, `pushdown-elastique`, `rotation-russe-haltere`, `rotations-tronc-debout`, `rowing-menton-halteres`, `shrug-halteres`, `squat-espagnol`, `squat-saute`, `tirage-vertical-poulie`, `traction-australienne`, `traction-negative`, `traction-neutre`, `traction-pronation`, `traction-scapulaire`, `traction-supination`.
- **5 exercices toujours sans photo** malgré deux passes : `cercles-epaules`, `hanches-90-90`, `pompe-diamant`, `rentrer-menton`, `rotation-lombaire-allonge`.
- Bilan : 165 photos publiées sur 229 exercices.
- Suite : dessiner un mannequin de pose (`poses.py`) pour chacun des 64 exercices restants, en commençant par ceux des programmes fournis (tractions, pompe large, goblet squat, gainage latéral, shrug) ; le texte seul échoue sur ces poses.

## Mannequins de pose (6 décembre 2026)
- 64 mannequins dessinés (`outils/photos/poses_lot1.py` à `poses_lot4.py`, fusionnés dans `POSES`) ; invites réécrites d’après le dessin, `"mannequin": true` ; vue « dessus » ajoutée pour les poses allongées en rotation.
- Deux candidates par exercice (graines 22 et 91), relues une à une (sous-agents puis contrôle final sur planches).
- **40 photos publiées** : `abduction-allonge`, `assis-debout-chaise`, `bird-dog`, `burpee`, `cat-camel`, `clamshell-mini-bande`, `curl-poulie-derriere`, `dead-bug`, `dips-assistes-elastique`, `ecarte-elastique-debout`, `ecarte-halteres`, `ecarte-incline-halteres`, `elevation-laterale-penchee-haltere`, `epaule-kettlebell`, `etirement-avant-bras`, `etirement-mollets-mur`, `etirement-pectoraux-porte`, `etirement-soleaire`, `extension-thoracique-rouleau`, `fente-bulgare-halteres`, `fente-marchee`, `gainage-lateral`, `gainage-lateral-genoux`, `hip-thrust-haltere`, `leg-curl-elastique`, `leg-curl-haltere`, `mollets-debout-haltere`, `nordic-inverse`, `pallof-press-elastique`, `pistol-squat-assiste`, `pompe-poirier-mur`, `pullover-haltere`, `pushdown-elastique`, `rotation-russe-haltere`, `rotations-tronc-debout`, `shrug-halteres`, `squat-espagnol`, `squat-saute`, `traction-neutre`, `traction-pronation`.
- **24 toujours sans photo** (aucune candidate juste) : `cercles-epaules`, `curl-poignet-haltere`, `extension-triceps-nuque-haltere`, `face-pull-elastique`, `glissade-ischio`, `goblet-squat`, `hanches-90-90`, `hip-thrust-barre`, `livre-ouvert`, `mollets-assis-halteres`, `muscle-up`, `nordic-curl`, `oiseau-banc-incline`, `oiseau-halteres`, `pompe-diamant`, `pompe-large`, `rentrer-menton`, `rotation-lombaire-allonge`, `rowing-menton-halteres`, `tirage-vertical-poulie`, `traction-australienne`, `traction-negative`, `traction-scapulaire`, `traction-supination`. Causes : matériel mal rendu (barre de traction flottante ou traversant le corps, poteau au lieu d’une barre, poulie incohérente), position clé absente (homme simplement debout, haltères au ventre), vue du dessus impossible.
- Bilan : 205 photos publiées sur 229 exercices.
- Suite possible : retoucher ces 24 mannequins (barre de traction avec montants, banc de hip thrust perpendiculaire, mains en diamant de face) ou garder ces fiches sans photo.

## Données et carte corrigées (8 décembre 2026)
- **Sources** : les 106 exercices sans source citent désormais une entrée de docs/RECHERCHE.md, rattachée au réglage qu’elle fonde : force [18a] (fourchette de répétitions) et [51] (prescription, matériel indifférent), avec [24a] [24c] pour les pompes, [8] pour les squats, [13] pour les ponts fessiers, [25] pour les élastiques ; gainage [51], et [33b] pour planche, gainage latéral, bird dog et dead bug ; mobilité [27] (échauffement) et [29] (amplitude), [43b] pour rentrer le menton, [33b] pour cat-camel et extension allongée. Ce sont des sources **générales** : aucune étude ne porte sur l’exercice lui-même. Rouleau et respiration diaphragmatique n’ont qu’une source d’échauffement, faute de mieux.
- **Respiration** : les 19 exercices de force ou de gainage en ont une.
- **Variantes** : tirage bras tendus → pullover, Pallof → marche valise. Les autres restent sans palier, à dessein : exercices chargés (ils progressent par la charge), mobilité et étirements (exercices d’entrée) ; seul le relevé tibial, au poids du corps, n’a aucune variante possible (seul exercice du tibial).
- **Carte du corps** : sous la carte, « Zone approchée » nomme les muscles sans zone propre (coiffe sur les deltoïdes, moyen fessier sur les fessiers, psoas en haut de la cuisse, grand dorsal et haut du dos ensemble) ; les 5 échauffements cardio ont désormais des muscles principaux (marche rapide : quadriceps et mollets ; montées de genoux : fléchisseurs de hanche et quadriceps ; jumping jacks : deltoïde latéral et moyen fessier ; corde à sauter : mollets), si bien que chaque fiche affiche une carte renseignée (test : chaque exercice a un muscle principal). Sur téléphone, les blocs de la fiche (Progression puis Muscles) sont espacés de 20 px comme dans chaque colonne. Dessiner des zones propres reste possible plus tard.
- Tests : chaque exercice a une source ; chaque exercice de force ou de gainage a une respiration ; seul le relevé tibial, au poids du corps, est sans variante ; chaque muscle allume une zone existante, et toute zone partagée (hors deltoïdes) est dite approchée.

## Lot 5 : mannequins retouchés (8 décembre 2026)
- **Relecture des 46 photos douteuses publiées** (les 13 autres avaient été retirées) : 44 gardées ; 2 retirées puis refaites, `kickback-haltere` (jambe qui flottait au lieu du genou sur le banc) et `releve-jambes-suspendu` (barre courte qui flottait).
- **Mannequins** (`outils/photos/poses_lot5.py`) : barre de traction portée par un portique à deux montants posés au sol (de face, la barre entre ses montants ; de profil, le cadre vu de côté), plus jamais une barre qui flotte ou traverse le corps ; nouveau mannequin pour le relevé de jambes suspendu (122 mannequins dans l’appli).
- **Invites réécrites** pour 26 exercices : portique décrit, matériel nommé (banc en travers et barre chargée du hip thrust, crochet au mur du face pull vu de côté, deux mains sur l’haltère), position clé dite plus fermement.
- Phrase du portique raccourcie après la génération (limite de 80 mots par invite) : les photos publiées des tractions et du muscle-up viennent de sa version longue, à relancer avec la courte si on les refait.
- 2 graines par exercice (33 et 57), puis 81 et 99 pour 7 exercices encore faux ; relecture une à une sur planches, cas douteux agrandis.
- **21 photos publiées** : `extension-triceps-nuque-haltere`, `face-pull-elastique`, `goblet-squat`, `hip-thrust-barre`, `kickback-haltere`, `livre-ouvert`, `muscle-up`, `nordic-curl`, `oiseau-halteres`, `pompe-diamant`, `pompe-large`, `releve-jambes-suspendu`, `rentrer-menton`, `rotation-lombaire-allonge`, `rowing-menton-halteres`, `traction-australienne`, `traction-negative`, `traction-scapulaire`, `traction-supination` (19 des 24 sans photo, plus les 2 douteuses refaites).
- **7 toujours sans photo** : `cercles-epaules` et `hanches-90-90` (mouvement ou position que l’IA ne rend pas, homme simplement debout ou jambe tendue) ; `curl-poignet-haltere` (paume vers le haut, avant-bras sur la cuisse jamais rendus) ; `glissade-ischio` (serviettes à côté des talons, jamais dessous) ; `mollets-assis-halteres` (haltères tenus en l’air, jamais posés sur les genoux) ; `oiseau-banc-incline` (debout contre un pupitre au lieu d’allongé sur le banc) ; `tirage-vertical-poulie` (poignée simple au lieu de la barre large).
- Bilan : 222 photos publiées sur 229 exercices.

## Lot 6 : retouche de photos voisines (8 décembre 2026)
- Pour les 7 exercices restés sans photo, la photo n’est plus tirée du mannequin mais d’une photo déjà publiée d’une pose voisine, retouchée (« reference » dans `invites/`) : haussement d’épaules → cercles d’épaules, rowing poitrine appuyée → oiseau sur banc incliné, curl concentré → curl du poignet et mollets assis, pont fessier → glissade ischio, étirement figure 4 → hanches 90/90, rowing assis à la poulie → tirage vertical.
- Deux passes (graines 61 et 72, puis 83 et 94 avec des invites précisées), relues une à une sur planches, cas douteux agrandis.
- **2 photos publiées** : `glissade-ischio` (bassin en pont, talons sur les serviettes) et `tirage-vertical-poulie` (barre large en pronation, cuisses sous le coussin, barre devant la tête).
- **5 exercices restent sans photo, à dessein** : `cercles-epaules` (mains posées sur les épaules, ou homme simplement debout sans haussement visible), `oiseau-banc-incline` (bras tirés vers les hanches au lieu de s’ouvrir en T), `curl-poignet-haltere` (main en trop, paume jamais vers le haut), `mollets-assis-halteres` (haltères tenus en l’air, talons à plat sur le step), `hanches-90-90` (jambes croisées, jamais deux angles droits). Leur fiche garde le mannequin de pose, juste, à la place de la photo.
- Bilan : **224 photos publiées sur 229 exercices** ; chaque exercice a son mannequin (spec 012).

## Hors périmètre
- Vidéos, autres modèles que l’homme de référence, texturage 3D.

## Tests
- Données : aucune photo listée « à refaire » dans `choix.json` tant qu’elle n’a pas été régénérée (liste figée dans le test) ; chaque exercice de force a une source ; chaque muscle a une zone sur la carte.
- Relecture : planches PNG envoyées à l’utilisateur, verdict écrit dans ce fichier.

## Sources
- spec 006 (photos), ADR 0005, AGENTS.md (règles Photos et Science).
