# 012 : mannequins de pose dans la fiche, retouche et export pour les photos

Statut : demandée par l’utilisateur le 6 décembre 2026 (« inclus les mannequins de pose dans le code de l’appli pour Fonte et propose de les retoucher » ; même éditeur qu’Acro et Braise : pivoter les membres autour d’une articulation fixe, déplacer et tourner la personne, ordre des calques, tous les membres et articulations, tête tournée devant ou derrière, amplitudes maximales, vue profil, face ou dessus, équipements modifiables, déplaçables et enlevables : élastiques, banc, tapis…), codée le 8 décembre 2026.

## Besoin
Voir dans l’appli le mannequin qui guide la photo d’un exercice, le corriger quand la pose est fausse, puis exporter les mannequins corrigés pour régénérer les photos en local.

## Comportement
- **Données** : `python outils/photos/exporter_mannequins.py` écrit `src/donnees/mannequins.json` depuis `poses.py` (121 mannequins, repère 1024 × 768 de `mannequin.py`, sol à 712). Chaque mannequin garde ses articulations (tête, cou, épaules, bassin, et pour chaque côté coude, poignet, main, genou, cheville, pied ; de face, épaules et hanches gauche et droite), ses accessoires et sa vue ; s’y ajoutent l’ordre de dessin et le côté du ventre (`avant`), déduit des pieds, coudes et genoux et vérifié sur une planche.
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

## Hors périmètre
- Pas d’IA dans l’appli, rien n’est envoyé. Pas de 3D : la vue de face ou de dessus ne se déduit pas de la vue de profil.
- Le report dans `poses.py` reste manuel.

## Tests
- Vitest : les 121 mannequins se lisent ; chaque geste garde les longueurs et l’articulation du dessus ; amplitudes ; calques ; vues ; accessoires ; fichier exporté relu par l’import, fichier abîmé refusé.
- Playwright (320, 390, 820, 1440 px, clair et sombre) : retoucher, enregistrer, voir « Retouché », exporter depuis le Profil ; axe-core sans violation.
