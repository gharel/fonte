# AGENTS.md : Fonte (musculation à la maison)

Consignes pour les agents de code (Claude Code, Codex, Copilot…) et pour les humains qui travaillent sur ce dépôt. Le produit est décrit dans `docs/PLAN.md`, la science qui fonde les réglages dans `docs/RECHERCHE.md`, l’analyse des applis existantes dans `docs/BENCHMARK.md`, les décisions dans `docs/adr/`.

Les demandes explicites de l’utilisateur priment sur ce document.

## État du projet

Cadrage du 4 décembre 2026 : nom **Fonte**, icône haltère en biais, bleu franc (teinte 250), recherche vérifiée, plan, maquette (`maquette/index.html`). Version 0.1.0 développée localement le 5 décembre 2026 : tous les écrans, 229 exercices, 11 programmes (3 séries par exercice, durées calculées ; remplacés le même jour par 6 programmes tirés de la tier list : étirements dos et hanches, full body, half body, push pull legs, calisthénie, mobilité), 21 fiches santé ; Vitest et Playwright au vert (critères d’acceptation du plan § 16 couverts par `tests/e2e/acceptation.spec.ts`). Ajouts du même jour : **Statistiques** (tonnage avec la part du poids du corps, spec 002), **Programme sur mesure** (générateur, spec 003 v2), **Séance courte du jour** (spec 004), **Séries par muscle sur 4 semaines** (spec 005), **Photos des exercices** (spec 006, ADR 0005) et **Filtres de la bibliothèque** (muscles dont abducteurs et psoas, facettes matériel et santé, spec 007) et **Interface plus visuelle** (photos au premier plan, anneau de la semaine et chiffres clés, tiers sur les programmes, séance plein écran, surfaces teintées, spec 008). Audit du 6 décembre 2026 terminé le 8 décembre (spec 010 : 224 photos sur 229, 5 exercices gardés sans photo faute de rendu juste, leur mannequin en tient lieu ; sources générales, respirations, zones approchées dites sous la carte, muscles principaux partout). À faire : fiches santé supplémentaires (spec 009, sources à vérifier avant le code) ; voix de séance naturelle (spec 011, Fonte n’a aujourd’hui que des bips). **Mannequins de pose dans la fiche** (spec 012, 8 décembre 2026) : un mannequin par exercice (229, `poses.py` et ses lots) exporté dans `src/donnees/mannequins.json`, retouchables dans la fiche (pivot autour de l’articulation du dessus, amplitudes bornées, tête tournée, calques, vue profil, face ou dessus, accessoires), gardés dans la table Dexie `mannequins`, exportés depuis Profil, Mannequins retouchés, pour régénérer les photos. **Bibliothèque resserrée** (spec 013, 11 décembre 2026) : 123 exercices au lieu de 229, 5 de force ou de gainage au plus par muscle, au poids du corps ou aux haltères de préférence ; poulie, élastique et mini-bande en déclinaisons dans la fiche ; exercices retirés et remplaçants dans `src/donnees/exercices/retires.ts`, migration des données de l’utilisateur (Dexie version 3 et import) ; leurs poses et photos restent de côté dans `outils/photos/retires/`. **Sans banc** (même jour, après relecture des photos) : 117 exercices ; versions debout (rowing buste penché, rowing à un bras, kickback, curl concentré, élévation en Y, élévation latérale contre un mur), au sol (développé, écarté, extension des triceps, pullover) ou à une table (poignets) ; seuls la fente bulgare, le hip thrust et le dragon flag (imposés) gardent un banc ou une chaise ; Dexie version 4. **Un geste, un exercice** (même jour) : les variantes plus faciles ou plus dures (à une jambe, avec haltère, pieds surélevés, autre prise) sont des déclinaisons de l’exercice gardé, marquées « plus facile » ou « plus difficile » ; 94 exercices (43 de force ou de gainage) ; Dexie version 5. **Poids du corps d’abord** (12 décembre 2026) : squat au poids du corps, pompe, pompe en pic et traction australienne gardés, leurs versions aux haltères (goblet squat, développé au sol, développé militaire, rowing à un bras) en déclinaisons ; doublons d’échauffement, de mobilité et d’étirement fusionnés ; exercices au rouleau retirés ; 75 exercices (38 de force ou de gainage) ; Dexie version 6. **Plus de tier S** (même jour) : la pompe en déficit (S) devient l’exercice, la pompe au sol sa déclinaison « (plus facile) » ; l’élévation latérale penchée contre un mur (A) devient l’exercice, les élévations debout sa déclinaison ; Dexie version 7. **Variantes dans les programmes** : un exercice se fait tel quel ou par l’une de ses déclinaisons (`faisableOuVariante`, `varianteAFaire`) ; le générateur et « Adapter » l’acceptent, la séance dit laquelle faire et liste les variantes. **Charge des variantes** : en séance, « Je fais » choisit l’exercice ou une variante ; la série garde sa variante (`Serie.variante`, ou `exerciceOrigine` pour une série migrée), la charge se saisit pour une variante avec charge et compte dans le tonnage selon `VARIANTES_CHARGEES` (`src/donnees/tonnage.ts`) ; la suggestion de charge suit l’historique de la même variante ; le menu affiche les noms courts de `src/donnees/noms-courts.ts` (28 caractères au plus, test). **Écran de lancement** (11 décembre 2026, comme Hometastic) : icône, nom et barre d’avancement dans `index.html`, retiré en fondu par `main.tsx` quand les données sont chargées, montré au moins 1,2 s (sauf tests automatisés, `navigator.webdriver`), 10 s au plus, jamais après le rechargement d’une mise à jour (`fonte:maj`). Dépôt public `gharel/fonte` créé le 5 décembre 2026 après validation de l’utilisateur, publié sur https://gharel.github.io/fonte/.

## Le produit

Application web installable (PWA), en français, hors ligne, sans compte : séances avec échauffement et étirements, journal des séries (charge, répétitions, RIR), minuteur de repos réglable, programmes fournis et personnels avec progression, bibliothèque de 75 exercices (poids du corps d’abord, haltères en variante, barre de traction, sans banc autant que possible ; poulie, élastique et mini-bande en déclinaisons) notée en tier list, précautions par problème de santé, historique et progrès.

## Organisation

```
index.html                Page unique (thème avant affichage, darkreader-lock)
src/main.tsx              Démarrage : styles, thème, service worker, application
src/app/                  Coque, navigation par ancre, état global (signals), composants communs, icônes ; editeur-schema.ts = copie du maître perso/socle/editeur-schema.ts (code commun des éditeurs d’Acro, Braise et Fonte), ne pas la modifier ici ; fiches.ts = copie du maître perso/socle/fiches.ts (haut de page à l’ouverture d’une fiche, balayage d’une fiche à l’autre ; Acro, Braise, Fonte, Motifs), ne pas la modifier ici (vérifier avec cmp)
src/ecrans/               Un module par écran (Aujourd’hui, Exercices, Fiche, Programmes, Séance, Progrès, Profil, Santé)
src/domaine/              Logique pure et testée : notation, santé, progression, volume, tonnage, générateur de programme, supersets, séance courte, séries par muscle, échauffement, 1RM, remplacements, minuteur, import
src/donnees/              Bibliothèque (exercices/), programmes fournis, part du poids du corps par exercice (tonnage.ts), problèmes de santé, carte des muscles, base Dexie
src/styles/               socle-shadcn.css (copie du maître perso, ne pas modifier ici) puis styles de l’appli
public/icones/            Icône d’appli et icônes installables
tests/domaine/, tests/donnees/   Vitest
tests/e2e/                Playwright et axe-core : parcours, affichage (320 à 1440 px, clair et sombre), acceptation, iPhone ; données de test dans donnees.ts
outils/carte-musculaire/  Conversion des silhouettes (react-native-body-highlighter, MIT) en JSON
outils/photos/            Photos des exercices : poses (invites/), mannequins de pose (poses.py, mannequin.py), génération Invoke, planches de relecture, choix.json, publication
maquette/index.html       Maquette de référence (données fictives)
docs/                     PLAN.md, RECHERCHE.md, BENCHMARK.md, adr/, specs/
```

## Commandes

| Commande | Rôle |
| --- | --- |
| `npm ci` | Installer les dépendances |
| `npm run dev` | Développement |
| `npm test` | Tests du domaine et des données (Vitest) |
| `npm run check` | Types, lint, tests |
| `npm run build` | Construction dans `dist/` |
| `npm run test:e2e` | Construction puis Playwright (Chromium et iPhone WebKit) |
| `npm run icones` | Icônes installables depuis `public/favicon.svg` |
| `python outils/photos/exporter_mannequins.py` | Réécrit `src/donnees/mannequins.json` depuis `poses.py` (après une pose modifiée) |
| `python outils/photos/reporter_retouches.py fonte-mannequins-*.json [id …]` | Reporte des mannequins retouchés dans l’appli (`retouches.json`), puis relancer l’export ; `--retirer id` les enlève |
| `npx vite-node outils/photos/amplitudes.ts [id …]` | Contrôle les amplitudes des poses de `poses.py` comme l’appli (aucune ne doit dépasser) |
| `python outils/photos/mannequin.py --retouches fonte-mannequins-*.json` | Dessine les mannequins retouchés exportés de l’appli |
| `python outils/photos/generer.py --retouches fonte-mannequins-*.json` | Photos candidates depuis les mannequins retouchés (`brut/<id>-retouche-<graine>.png`) |
| `CAPTURES=1 LARGEUR=390 npx playwright test captures` | Captures de relecture dans `captures/` (hors Git), après `npm run build` |

## Façon de travailler

1. **Lire avant d’écrire** : `docs/PLAN.md`, la spec concernée et les fichiers touchés.
2. **Une fonctionnalité nouvelle = une spec courte** (`docs/specs/NNN-nom.md`, modèle dans `docs/specs/README.md`), puis les tests, puis le code.
3. **Une décision structurante** (dépendance, format de données, API du navigateur) = un ADR dans `docs/adr/`. Pas de nouveau paquet sans besoin concret.
4. **Logique dans `src/domaine/`** (pure, déterministe, horloge injectée) ; effets de bord aux bords (`app/`, `ecrans/`, `donnees/base.ts`).
5. **Ce fichier est la mémoire partagée du projet** : le mettre à jour quand une règle ou une commande change. `CLAUDE.md` ne fait que l’importer.
6. **Rendre compte honnêtement** : ce qui a changé, ce qui a été vérifié, ce qui ne l’a pas été.

## Règles

- **Science** : tout réglage par défaut, conseil ou note renvoie à une entrée de `docs/RECHERCHE.md` (champ `sources` des exercices, texte d’aide). Respecter « Ce que Fonte ne dira jamais ». Une preuve faible est dite faible.
- **Santé** : outil de bien-être, pas un dispositif médical (ADR 0004). Précautions générales, « à privilégier / à adapter / à éviter », jamais « interdit » ni « soigne ». Chaque fiche santé porte les signes qui imposent de consulter et la mention « Fonte ne remplace pas l’avis d’un professionnel de santé. »
- **Notation** (ADR 0003) : cinq critères de 0 à 5 (étirement sous charge 30 %, stabilité 20 %, progression 20 %, amplitude 10 %, bénéfice/risque 20 %) ; tiers S ≥ 8,5, A ≥ 7,5, B ≥ 6, C ≥ 4,5, D en dessous ; calcul dans `src/domaine/notation.ts`, jamais un tier écrit à la main.
- **Programmes** : six programmes fournis, exercices de tier S, A ou B seulement (test), au poids du corps d’abord, haltères en variante ; 3 séries par exercice de force, 6 à 12 répétitions (lourdes) ou 12 à 20 (légères) [15] [18a] ; environ 10 séries par muscle et par semaine [15] [16] ; deux exercices différents au plus par muscle cible sur la semaine, et chaque grand muscle au moins deux fois par semaine, push pull legs excepté (spec 014, `src/domaine/frequence.ts`, tests) ; la durée annoncée d’un programme fourni reste à 10 minutes près de `dureeSeance` (test de cohérence). Le générateur (`src/domaine/generateur.ts`) ouvre les types selon l’expérience [50] (PPL dès l’intermédiaire, split pour les avancés) et conseille le type qui place le plus de séries visées (à 3 points près), puis le plus court par semaine (à 10 % près), puis la fréquence moyenne des grands muscles (à 0,25 près), puis la préférence de l’expérience (le plus simple, ou le plus spécialisé pour un avancé) ; le générateur et « Adapter » ne prennent jamais un troisième exercice pour un muscle. Supersets (`src/domaine/supersets.ts`) : deux groupes différents, sinon aucun muscle commun [23] [51] ; les deux exercices d’un superset se suivent (l’écran de séance les parcourt par indice). La séance courte du jour (`seance-courte.ts`) ne modifie jamais le programme : retour au calme, puis supersets, puis retrait des exercices les moins prioritaires, 3 séries gardées.
- **Photos** (spec 006, ADR 0005) : générées en local (Invoke, FLUX.3 Klein) depuis `outils/photos/` ; même homme, même tenue, fond studio gris clair, position clé. Pose difficile : `"mannequin": true` dans `invites/` et ses articulations dans `poses.py` ; le mannequin dessiné guide l’édition ; une barre de traction est toujours portée par un portique à deux montants au sol (`poses_lot5.py`). Invoke écoute sur le port 9191, ou sur celui de `INVOKE_API` (ex. `http://127.0.0.1:9192/api`) si une autre session l’occupe. Chaque photo est relue une à une (posture conforme aux consignes, aucune erreur fréquente, matériel juste, anatomie sans défaut) avant d’entrer dans `outils/photos/choix.json` ; `python outils/photos/publier.py` écrit `public/photos/`, `src/donnees/photos.json` et `src/donnees/photos-versions.json` (empreinte dans l’adresse de la grande photo, pour que le cache ne serve jamais une ancienne version). Un exercice ajouté reçoit une pose dans `invites/`. Sans photo relue, rien ne s’affiche.
- **Tonnage** : (charges + part du poids du corps) × répétitions, deux côtés comptés pour l’unilatéral et deux haltères ; parts sourcées dans `src/donnees/tonnage.ts` ([48a] mesurée, [48c] segments, [48d] estimation dite comme telle). Élastiques, exercices en durée et gainage ne comptent qu’en séries.
- **Sans banc** : un exercice se fait debout ou au sol plutôt que sur un banc quand c’est possible (demande du 11 décembre 2026).
- **Un geste, un exercice** : deux exercices qui ne diffèrent que par la charge, un côté, l’inclinaison ou la prise n’en font qu’un ; la version plus facile ou plus dure est une déclinaison (nom suivi de « (plus facile) » ou « (plus difficile) »), avec ses consignes (demande du 12 décembre 2026). Au poids du corps d’abord : quand une version au poids du corps et une version chargée font le même travail, la première est l’exercice, la seconde une déclinaison « (avec charge) ». Un exercice distinct reste quand il sert d’alternative santé (kickback pour l’épaule, chaise murale pour le genou et la tension).
- **Bibliothèque resserrée** (spec 013) : 5 exercices de force ou de gainage au plus par premier muscle principal (test). Une version poulie, élastique ou mini-bande s’ajoute en déclinaison (`declinaisons`) d’un exercice gardé, pas en exercice. Un exercice retiré entre dans `retires.ts` avec son remplaçant, et son id dans `outils/photos/retires/ids.json` (l’export des mannequins l’ignore).
- **Exercices** : textes écrits pour Fonte, en français, au vouvoiement ; jamais copiés d’une autre base ou d’une autre appli. Pas de photo ni de vidéo d’une autre source ; jamais le nom d’une appli de référence dans le code, les commits ou les journaux.
- **Données** : IndexedDB (Dexie), base `fonte` ; export et import JSON versionnés (`format: 1`) ; un import invalide est refusé sans rien écraser ; sauvegarde à chaque série. Aucune télémétrie, aucune requête réseau hors chargement de l’application et recherche de mise à jour (`maj.ts`).
- **Socle commun des applis perso** (`perso/design.md`) : `src/styles/socle-shadcn.css` est une copie du maître `perso/socle/socle-shadcn.css`, à ne pas modifier ici. Inter, contrôles 36 px (44 px au doigt), rayons 8 / 14 / 12 px, onglets en bas sur téléphone et barre latérale dès 900 px, bouton de thème à trois états (`skazy-outils:theme`), `darkreader-lock`. Fonte ne pose que `--marque: oklch(0.5 0.14 250)` et `--marque-sombre: oklch(0.8 0.104 250)` et ses couleurs de données (tiers, carte des muscles), en jetons définis en clair et en sombre.
- **Pilules** : rayon égal à la moitié de la hauteur (22 px pour 44 px, 12 px pour une pastille), **jamais 999px**.
- **Pas d’emoji** : icônes SVG au trait (Lucide, ISC) et icônes de matériel dessinées pour Fonte, d’une seule couleur, décoratives (`aria-hidden`).
- **Français partout** : identifiants, commentaires, textes affichés, commits (Conventional Commits : `feat(seance): …`). Typographie : ’, « », espaces insécables avant `: ; ! ? » %` et entre un nombre et son unité ; pas de tiret cadratin.
- **Accessibilité** : WCAG 2.2 AA, une seule `h1` par écran, aucune information par la seule couleur (tier écrit en lettre, chiffre à côté de la couleur), cibles de 44 px, `prefers-reduced-motion`.

## Vérification

- Domaine : résultats observables et cas limites, tests déterministes.
- Données : identifiants uniques, renvois existants (variantes, sources, muscles, matériel), chaque exercice de force ou de gainage noté sur ses cinq critères.
- Interface : clair et sombre, 320, 390, 820 et 1440 px avec des données réelles, axe-core sans violation, aucune erreur console, aucun défilement horizontal ; iPhone WebKit.

## Git et publication

- Versions : à chaque publication notable, augmenter la version de `package.json`, ajouter une entrée à `CHANGELOG.md` et poser l’étiquette `vX.Y.Z` (depuis la 0.2.0).
- Dépôt public `gharel/fonte` (licence MIT), branche `main`, GitHub Pages par Actions (`.github/workflows/pages.yml` : `npm run check`, construction, publication ; actions épinglées par SHA ; `main` autorisée dans l’environnement `github-pages`). Chaque push sur `main` publie.
- Ne pas committer `node_modules/`, `dist/`, `.env`, identifiants ni réglages d’IDE. Fins de ligne LF.
- Pas de `push --force`, de `reset --hard` ni de réécriture d’historique sans demande explicite.
