# 013 : bibliothèque resserrée et déclinaisons

Validée le 11 décembre 2026 (audit et décisions : `docs/audit-exercices-2026-12-11.md`).

## Besoin
Une bibliothèque plus courte et plus sûre : 5 exercices de force ou de gainage au plus par muscle, au poids du corps ou aux haltères de préférence. Les versions poulie, élastique et mini-bande deviennent des déclinaisons de l’exercice gardé.

## Comportement
- Un exercice compte dans le muscle de son premier muscle principal ; 5 au plus par muscle. Les exercices d’échauffement, de mobilité et d’étirement ne changent pas.
- Exercices imposés : pompe, dips, traction, traction australienne, hip thrust à une jambe, fente bulgare, pistol squat, curl biceps, curl marteau, dragon flag, mountain climber.
- Exercices retirés : listés dans `src/donnees/exercices/retires.ts`, avec, pour chacun, l’exercice gardé qui le remplace (`vers`) et son nom d’origine.
  - Un exercice retiré **en déclinaison** apparaît dans la fiche de l’exercice gardé : nom, matériel, consignes reprises de l’ancienne fiche, sans mannequin ni photo.
  - Les autres sont retirés sans déclinaison : versions plus faciles ou plus dures, barre, kettlebell, anneaux, doublons.
- Les deux fentes bulgares sont fusionnées : `fente-bulgare` reste, avec les haltères en déclinaison ; `chaise-murale` est gardée pour l’atout santé « isométrique genou ».
- Recherche : le texte trouve aussi le nom des déclinaisons (« face pull » mène à l’oiseau). Le filtre « matériel » de la bibliothèque montre un exercice si lui ou l’une de ses déclinaisons est faisable. Le générateur et les programmes s’en tiennent au matériel de l’exercice lui-même.
- Liens « plus facile » et « plus difficile » : un renvoi vers un exercice retiré est remplacé par l’exercice gardé qui le remplace, ou enlevé si c’est l’exercice lui-même ou un doublon.
- Programmes fournis : `fente-bulgare-halteres` devient `fente-bulgare` (full body), et `pistol-squat-assiste` devient `pistol-squat` (calisthénie B).
- Données de l’utilisateur (base Dexie version 3, et import d’une sauvegarde ancienne) :
  - Chaque série, ligne de séance, élément guidé et ligne de programme qui cite un exercice retiré cite désormais son remplaçant.
  - Une série migrée garde l’ancien identifiant dans `exerciceOrigine`, pour que l’historique dise ce qui a été fait.
  - Les notes perso et les mannequins retouchés d’un exercice retiré sont supprimés (ils portaient sur un autre geste).
- Mannequins et photos : les exercices retirés sortent de `mannequins.json`, `photos.json` et `public/photos/`. Leurs poses et leurs images brutes restent dans `outils/photos/` (`retires.json` dit à l’export et à la publication de les ignorer).
- Mannequins corrigés (relus le 11 décembre 2026) : développé militaire assis, pike push-up et sa version surélevée, traction, traction australienne, rowing poitrine appuyée, pont fessier, hanches 90-90. Leurs photos sont régénérées et relues une à une avant publication.

## Hors périmètre
- Niveaux de progression rattachés à un exercice (refusé : les progressions sont retirées).
- Mannequin ou photo pour une déclinaison.

## Tests
- Données : au plus 5 exercices de force ou de gainage par premier muscle principal ; les imposés présents ; aucun renvoi (variantes, programmes, tonnage, déclinaisons) vers un exercice retiré ; chaque `vers` existe ; aucun identifiant de déclinaison ne reprend celui d’un exercice gardé.
- Domaine : la migration remplace les identifiants retirés partout, garde `exerciceOrigine`, enlève les notes perso et les mannequins retirés, laisse le reste intact ; la recherche trouve une déclinaison par son nom.
- E2E : la fiche de l’oiseau montre ses déclinaisons.

## Sources
- [15] [16] [18a] (volume, fourchettes), et ADR 0003 (notation) pour le choix des exercices gardés.

## Retouche après relecture des photos (11 décembre 2026)

- Le rowing poitrine appuyée (banc incliné) est retiré au profit du **rowing buste penché aux haltères**, debout et sans banc ; ses déclinaisons le suivent, l’élastique passe debout, buste penché. Migration : Dexie version 4 (même migration que la version 3).
- Tractions australiennes, de profil : la barre se voit en bout sur un montant du rack, plus de portique vu de face.
