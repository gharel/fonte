# 012 : mannequins de pose dans la fiche, retouche et export pour les photos

Statut : demandée par l’utilisateur le 6 décembre 2026 (« inclus les mannequins de pose dans le code de l’appli pour Fonte et propose de les retoucher » ; même éditeur qu’Acro et Braise : pivoter les membres autour d’une articulation fixe, déplacer et tourner la personne, ordre des calques, tous les membres et articulations, tête tournée devant ou derrière, amplitudes maximales, vue profil, face ou dessus, équipements modifiables, déplaçables et enlevables : élastiques, banc, tapis…), codée le 8 décembre 2026.

## Besoin
Voir dans l’appli le mannequin qui guide la photo d’un exercice, le corriger quand la pose est fausse, puis exporter les mannequins corrigés pour régénérer les photos en local.

## Comportement
- **Données** : `python outils/photos/exporter_mannequins.py` écrit `src/donnees/mannequins.json` depuis `poses.py` (229 mannequins, un par exercice, repère 1024 × 768 de `mannequin.py`, sol à 712). Chaque mannequin garde ses articulations (tête, cou, épaules, bassin, et pour chaque côté coude, poignet, main, genou, cheville, pied ; de face, épaules et hanches gauche et droite), ses accessoires et sa vue ; s’y ajoutent l’ordre de dessin et le côté du ventre (`avant`), déduit des pieds, coudes et genoux et vérifié sur une planche.
- **Fiche d’un exercice** : section « Mannequin de pose » sous les consignes, dessin au même rendu que `mannequin.py` (même couleurs, membre éloigné plus sombre). Bouton « Retoucher le mannequin » ; sans mannequin, « Créer un mannequin » part d’une personne debout. Un mannequin retouché porte « Retouché » et « Revenir au mannequin d’origine ».
- **Pivoter** : faire glisser une articulation fait tourner le segment qui y mène autour de l’articulation du dessus, qui reste fixe ; tout ce qui suit tourne avec (genou : la cuisse autour de la hanche ; poignet : l’avant-bras autour du coude ; main, pied…). Les longueurs ne changent jamais. Le bassin déplace toute la personne ; deux boutons la tournent de 15° (R et Maj+R).
- **Tête** : un bouton la tourne vers l’avant ou vers l’arrière (le nez change de côté) ; un autre dit de quel côté est le ventre quand le mannequin est mal orienté.
- **Amplitudes** (vue de profil) : hanche −100° à 175°, genou −5° à 165°, cheville 0° à 125° (entre tibia et pied), épaule −80° à 200°, coude −10° à 160°, poignet −95° à 95°, cou −75° à 65°. Un geste ne les dépasse jamais ; une articulation déjà au-delà est cerclée et nommée.
- **Calques** : bras éloigné, jambe éloignée, buste et tête, jambe proche, bras proche, et chaque accessoire, du dessus vers le dessous ; monter ou descendre chaque ligne.
- **Vue** : profil, face ou dessus (trois-quarts gardé pour les mannequins qui l’ont déjà). Passer en face ajoute épaules et hanches gauche et droite ; revenir en profil les retire. C’est un point de départ, à ajuster.
- **Équipements** : tapis, banc, marche, chaise, mur, barre de traction, barres à dips, anneaux, haltère, haltère vu en bout, barre chargée, ballon, élastique, câble, poulie, canapé, porte. On les ajoute, les choisit, les fait glisser, règle leur taille par la poignée, tourne l’haltère, retourne la chaise et le mur, déplace chaque point d’un élastique ou d’un câble, les retire (bouton ou Suppr).
- **Stockage** : table `mannequins` de la base locale ; compris dans la sauvegarde complète (champ facultatif, le format reste 1).
- **Profil, page « Mannequins retouchés »** : le nombre, Exporter (`fonte-mannequins-AAAA-MM-JJ.json`), Importer, Tout effacer (confirmé).
- **Dans le dépôt** : `python outils/photos/mannequin.py --retouches <fichier>` dessine les mannequins retouchés ; `python outils/photos/generer.py --retouches <fichier>` régénère leurs photos en prenant le mannequin retouché comme référence.

## Interface commune (8 décembre 2026)
Application de l’analyse UX des trois éditeurs de schémas (`perso/docs/editeurs-schemas-ux.md`, points 1 à 12). Point 12, le 8 décembre 2026 : historique des gestes, passage de l’écran au dessin, toucher de 22 px, point le plus proche, décalage du doigt et butées annoncées une fois par geste viennent de `src/app/editeur-schema.ts`, copie identique du maître `perso/socle/editeur-schema.ts`, partagé avec Acro et Braise (test : `tests/domaine/editeur-schema.test.ts`).
- **Barre du haut** : « Défaire » et « Refaire » (icônes seules sous 360 px), la vue Profil, Face ou Dessus en onglets, « Défaut », « Recadrer ». « Annuler » ne sert plus qu’à quitter.
- **Téléphone et tablette (sous 1100 px)** : dessin fixé en haut (42 % de la hauteur au plus, proportions gardées), ligne d’état dessous (« Genou proche · hanche 112° »), onglets Personne, Calques, Équipements, Options, un seul ouvert ; barre Enregistrer, Annuler, « Revenir au mannequin d’origine » collée en bas, au-dessus des onglets de l’appli. Ordinateur : deux colonnes, barre d’actions collée en bas de la colonne de droite.
- **Toucher** : tolérance de 22 px d’écran (via `getScreenCTM`), points d’au moins 4 px de rayon (6 px au doigt), poignées d’au moins 12 px (16 px au doigt) ; l’écart entre le doigt et le point est gardé pendant le glissement.
- **Butées** : « Amplitude atteinte : genou proche (−5°) » dans la ligne d’état, halo rouge bref, annonce pour les lecteurs d’écran ; la liste « Au-delà de l’amplitude » choisit l’articulation à faire glisser, « Ramener dans l’amplitude » corrige tout ; de face, de dessus ou de trois-quarts, « Amplitudes non mesurées dans cette vue ».
- **Vocabulaire** : « Équipements », casse de phrase (« Bassin (déplace la personne) », « Épaule gauche » de face), « Tourner de 15° à gauche », « Tourner l’équipement de 15° à droite », « Inverser le sens du corps ».
- **Calques** : un clic sur un calque de la personne choisit son articulation (bras : coude, jambe : genou, buste : bassin), sur un équipement le choisit.
- **Équipements** : un bouton « + Type » par équipement ; l’équipement ajouté est choisi ; Tourner (s’il tourne), Retourner, Retirer selon le choix ; R tourne l’équipement choisi s’il tourne, sinon la personne.
- **Enregistrer** : désactivé tant que rien n’a changé ; un mannequin redevenu celui d’origine retire la retouche ; quitter avec des changements affiche « Retouches abandonnées » avec « Rétablir » ; « Revenir au mannequin d’origine » propose « Annuler ».
- **Clavier** : flèches de 1 % du cadre (5 % avec Maj), `[` et `]`, Échap, Suppr, R et Maj+R, Ctrl+Z, Ctrl+Maj+Z et Ctrl+Y ; liste « Raccourcis » repliée dans Options.
- **Ouverture et fermeture** : défilement vers l’éditeur et focus sur le dessin ; à la fermeture, focus rendu à « Retoucher le mannequin ».
- **Couleurs du dessin** : jetons `--mq-point`, `--mq-trait`, `--mq-choix`, `--mq-butee` (la scène reste claire dans les deux thèmes).

## Un mannequin par exercice (8 décembre 2026)
- Les 107 exercices qui n’en avaient pas reçoivent leur mannequin (`outils/photos/poses_lot6a.py` à `poses_lot6d.py` : échauffements et étirements, charges libres, élastiques, poulie et anneaux, poids du corps), dessiné en position clé d’après les consignes, relu sur planches ; développé incliné à 30°, étirement des quadriceps cuisse verticale, écarté aux anneaux de profil. « Créer un mannequin » ne sert plus que pour un exercice ajouté sans pose.
- Poses à relire de plus près avant d’en tirer une photo : balanciers de jambes (mur évoqué), cercles de hanches et rotations (mouvement seulement suggéré), rouleaux (dessinés comme un ballon), squat et soulevé de terre à la barre (le disque cache une partie du corps), Y-raise (le Y ne se voit pas de profil), pont fessier avec mini-bande (écartement des genoux invisible de profil).

## Aucun mannequin hors amplitude (8 décembre 2026)
- 63 mannequins s’ouvraient avec une alerte d’amplitude (coudes ou genoux pliés à l’envers, pieds retournés, bras au-delà de 200°). Ils sont repris à la source (`poses.py` et ses lots), sans changer de position clé : pli dans le bon sens, pointe du pied redressée, matériel tenu qui suit la main. Inverser le côté du ventre n’en corrigeait aucun ; « Ramener dans l’amplitude » appliqué tel quel détachait les haltères des mains, d’où la reprise à la main, relue sur planches avant et après.
- Trois poses redessinées : pompe déficit (avant-bras verticaux sur des poignées, poitrine sous les mains), pompe inclinée (pointes des pieds au sol), étirement des releveurs du pied (genou arrière poussé vers l’avant).
- Contrôle : `npx vite-node outils/photos/amplitudes.ts [id …]` mesure les poses comme l’appli sans écrire `mannequins.json` ; test : aucun mannequin exporté ne s’ouvre hors amplitude.

## Hors périmètre
- Pas d’IA dans l’appli, rien n’est envoyé. Pas de 3D : la vue de face ou de dessus ne se déduit pas de la vue de profil.
- Report automatique (8 décembre 2026) : `python outils/photos/reporter_retouches.py fonte-mannequins-*.json [id …]` range les mannequins exportés de l’appli dans `outils/photos/retouches.json`, lu en dernier par `poses.py` ; `exporter_mannequins.py` les reprend tels quels (format de l’appli), ils deviennent les mannequins d’origine et les références des photos. `--retirer id` rend la pose de `poses.py`. Test : chaque retouche reportée est valide et déjà exportée.

## Tests
- Vitest : un mannequin par exercice de la bibliothèque, tous lisibles ; chaque geste garde les longueurs et l’articulation du dessus ; amplitudes ; calques ; vues ; accessoires ; fichier exporté relu par l’import, fichier abîmé refusé.
- Playwright (320, 390, 820, 1440 px, clair et sombre) : retoucher, enregistrer, voir « Retouché », exporter depuis le Profil ; axe-core sans violation. Interface commune : point qui ne saute pas, butée affichée et annoncée, alerte cliquable et « Ramener dans l’amplitude », équipements en boutons, R sur l’haltère, Enregistrer désactivé sans changement, « Rétablir » après Annuler, retouche retirée si identique à l’origine, focus à l’ouverture et à la fermeture, téléphone (dessin fixé, onglets, barre d’actions au-dessus des onglets de l’appli).
- Vitest : butée nommée, « Ramener dans l’amplitude » sur tous les mannequins, noms en casse de phrase, calque vers articulation, comparaison de mannequins.
