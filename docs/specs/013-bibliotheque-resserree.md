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
- **Sans banc** (demande du même jour : « évite les exercices avec banc, privilégie les versions debout ») : développé militaire assis, oiseau sur banc incliné, curl incliné, curl pupitre, mollets assis et extension du dos sur banc retirés au profit de leur équivalent debout ou au sol ; rowing à un bras, kickback, curl concentré et élévation en Y debout, buste penché ; élévation latérale penchée contre un mur ; développé, écarté, extension des triceps et pullover au sol ; poignets debout à une table. Seuls la fente bulgare, le hip thrust à une jambe et le dragon flag (imposés) gardent un banc ou une chaise. 117 exercices. Programmes : exercices S à B.
- Tractions australiennes : couché sur le dos, le visage regarde le plafond ; dans tous les schémas, les cheveux suivent l’axe du cou vers la tête (le crâne).
- **Un geste, un exercice** (demande du 12 décembre 2026 : « mollets avec haltère, mollets sur marche, mollet à une jambe… sois logique et optimisé ») : 24 variantes deviennent des déclinaisons de l’exercice gardé, avec leurs consignes et la mention « (plus facile) » ou « (plus difficile) ». Mollets sur une marche (à une jambe, avec haltère) ; pompe (diamant, en déficit, pseudo-planche) ; dips aux barres (sur banc) ; pompe en pic (pieds surélevés) ; traction en pronation (supination) ; suspension à la barre (traction scapulaire) ; traction australienne (pieds surélevés) ; hip thrust à une jambe (pont fessier, hip thrust à l’haltère) ; soulevé de terre roumain (à une jambe, sumo) ; curl aux haltères (concentré) ; extension des triceps au-dessus de la tête (allongé au sol) ; élévations latérales (penchée contre un mur) ; oiseau (élévation en Y) ; marche du fermier (valise) ; rowing à un bras (buste penché à deux haltères) ; nordic curl (glissade, leg curl à l’haltère) ; fente latérale (squat cosaque). Le kickback reste un exercice : c’est l’alternative pour une épaule douloureuse. 94 exercices dont 43 de force ou de gainage ; Dexie version 5. Le split reste proposé aux avancés mais n’est plus conseillé de lui-même (moins de variété par groupe).
- **Poids du corps d’abord** (demande du 12 décembre 2026 : « jumping jack et jumping jack sans saut… plusieurs variantes de squat, n’en garde qu’une… privilégie le poids du corps ») : le squat au poids du corps devient l’exercice (ancien squat d’échauffement), avec en déclinaisons le goblet squat (avec charge), le squat profond tenu et le pistol squat ; la pompe garde le développé au sol aux haltères, la pompe en pic le développé militaire debout, la traction australienne le rowing à un bras. Fusionnés aussi : jumping jack (sans saut), montées de genoux (marche rapide), balanciers de jambe (latéraux), cercles de bras (cercles d’épaules), rotations thoraciques (livre ouvert), figure 4 (pigeon), papillon (grenouille), étirement des mollets (soléaire, genou au mur), curl aux haltères (marteau). Retirés : les trois exercices au rouleau. La chaise murale reste un exercice : les fiches santé du genou et de la tension la privilégient. 75 exercices dont 38 de force ou de gainage ; Dexie version 6. Le matériel que plus aucun exercice ne demande (barre, disques, banc inclinable, swiss ball, rouleau) n’est plus proposé.
- **Plus de tier S** (demande du 12 décembre 2026 : « il ne reste plus que 4 exercices S tier ») : la pompe en déficit (S 9,2) devient l’exercice, la pompe au sol sa déclinaison « (plus facile) », sans matériel ; l’élévation latérale penchée contre un mur (A 7,8) devient l’exercice, les élévations latérales debout sa déclinaison. Les programmes les proposent, la pompe au sol en variante sans parallettes ni haltères. Écartés : le curl à la poulie bras derrière le corps (poulie) et le leg curl assis à l’élastique (B). Dexie version 7.
- **Variantes dans les programmes** : un exercice compte comme faisable si lui-même ou l’une de ses déclinaisons l’est. Le générateur et « Adapter à mon matériel » le gardent alors ; la ligne de programme dit « en variante : … » ou le nombre de variantes ; la séance l’annonce (« Avec votre matériel : … ») et déplie la liste des variantes avec leurs consignes. Charge des variantes (même jour) : en séance, le menu « Je fais » choisit l’exercice ou l’une de ses variantes (par défaut celle des séries déjà faites, puis celle qu’impose le matériel, puis la dernière faite) ; chaque série garde sa variante ; une variante avec charge ouvre la saisie des kilos, propose la charge de sa dernière fois et compte dans le tonnage selon sa règle (deux haltères, part du poids du corps, par côté). Les séries faites avant la fusion sur un ancien exercice (goblet squat, développé…) gardent leur charge par `exerciceOrigine`.
