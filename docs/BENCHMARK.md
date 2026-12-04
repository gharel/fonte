# Benchmark : application web de musculation à la maison (PWA, hors ligne, données sur l'appareil, en français)

Date des consultations : 2026-12-04. Tout ce qui n'a pas pu être vérifié est marqué « non vérifié ».

## Limites de la recherche (à lire d'abord)

- **Reddit n'a pas pu être lu** (r/fitness, r/bodyweightfitness, r/homegym, r/Hevy…). Les outils de lecture web refusent reddit.com, le filtre de recherche par domaine est refusé, et un essai d'accès direct à l'API de recherche de Reddit a été bloqué par le système (je n'ai pas contourné). **Aucun fil Reddit n'a été lu directement** : les mentions « Reddit » ci-dessous sont de seconde main (compilations de blogs, miroir du wiki de r/bodyweightfitness). À refaire à la main si les avis Reddit sont décisifs.
- Les avis cités viennent surtout des flux publics de l'App Store (les 50 avis les plus récents par pays), de Trustpilot, du forum Freeletics et d'agrégateurs (justuseapp.com, seconde main). Les pages Google Play (fiches et « Data safety ») n'étaient pas lisibles : tout ce qui vient de Google Play est « non vérifié » sauf mention d'un extrait de recherche.
- Plusieurs pages d'aide officielles (help.hevyapp.com, help.fitbod.me, help.rpstrength.com) renvoient 403 : je ne m'appuie alors que sur des extraits de moteur de recherche, signalés « (extrait de recherche) ».
- La plupart des prix lus sont ceux de la fiche App Store (US, parfois FR) du 2026-12-04. **Les prix varient d'un store et d'une date à l'autre** (des fiches listent plusieurs tarifs pour la même appli). Les fiches de confidentialité App Store sont déclaratives (non vérifiées par Apple).
- Beaucoup de comparatifs trouvés sont rédigés par des concurrents ou des affiliés : à traiter comme peu fiables (signalés).

---

# Partie 1 : applications existantes

## Tableau de synthèse

| Appli | Journal de charges | Minuteur de repos | Échauffement auto | RPE/RIR | Progression auto | Blessures/douleurs | Hors ligne | Compte obligatoire | Prix (relevé) |
|---|---|---|---|---|---|---|---|---|---|
| Hevy | oui | oui (par exercice) | calculateur, option | RPE | Trainer (Pro) | partiel (Trainer, Pro) | « offline with sync » (fiche) | semble oui | gratuit limité ; Pro ≈ 23,99 $/an (US) |
| Strong | oui | oui | calculateur (Pro, blog tiers) | RPE | non | non trouvé | non vérifié | semble oui | gratuit limité ; ≈ 29,99 $/an (US) |
| StrengthLog | oui | oui, réglable | suggestions avant record | RPE/RIR (Premium) | linéaire gratuit, double/triple Premium | non trouvé | partiel | **oui** | Premium 109 $/an (US) |
| Liftosaur | oui | oui, scriptable | `warmup:` scriptable | RPE | oui, gratuit, scriptable | non trouvé | PWA, « pas parfait » | non | tout gratuit ; Premium 39,99 $/an |
| wger | oui | non documenté | non documenté | RiR (règles) | oui (règles) | non trouvé | partiel (v2.6+) | serveur requis | gratuit, auto-hébergeable |
| Fitbod | oui | oui | oui (option) | RiR | oui (algorithme) | **oui (la plus complète)** | oui | oui | pas de gratuit ; ≈ 79,99-95,99 $/an |
| Boostcamp | oui | oui, auto-start | modèles | RPE/RIR | Pro | partiel (questionnaire Pro) | oui (depuis 03/2024) | implicite | gratuit ; Pro 59,99 $/an |
| JEFIT | oui | oui, auto-start | étiquette manuelle | RPE global | Elite | partiel | partiel | oui | gratuit + pubs ; Elite 69,99 $/an |
| Alpha Progression | oui | oui | calculateur (Pro) | RIR | Pro | non automatique | oui (saisie) | non (App Store) | gratuit ; Pro 79,99 $/an |
| RP Hypertrophy | oui | **non, volontaire** | non vérifié | RIR | oui (coaching) | partiel (douleur articulaire) | non vérifié | oui | 299,99 $/an |
| Calisteniapp | oui | durée libre | échauffement perso | RPE (programme lesté) | routines EVO | non (déconseillée) | partiel | non vérifié | Pro 69,99 €/an |
| Thenx | oui | non vérifié | non vérifié | non vérifié | arbres de niveaux | non vérifié | non (streaming) | non vérifié | ≈ 99,99-119,99 €/an |
| Freeletics | séance guidée | intégré | oui (dans la séance) | non vérifié | coach IA | non (courbatures seulement) | instable | non vérifié | 34,99-99,99 € (durées 3 à 12 mois) |
| Nike Training Club | **non** (nb de séances) | n/a | oui (dans la séance) | non | non | non | non vérifié | compte Membre Nike | gratuit (constaté) |
| Pliability | n/a | n/a | non explicite | n/a | programmes | **par zone douloureuse** (contenu) | oui | oui | 22,99 €/mois, 199,99 €/an (App Store FR) |
| GOWOD | n/a | n/a | « Activation » | n/a | profil personnalisé | non | **non** | non vérifié | 10,99 €/mois, 98,99 €/an (App Store FR) |

---

## 1. Hevy

- **Journal** : poids, reps, durée, RPE ; affiche la dernière séance ; séries d'échauffement, drop set, échec libellées. [App Store US](https://apps.apple.com/us/app/hevy-workout-tracker-gym-log/id1458862350)
- **Minuteur** : activé par exercice, démarre à la validation d'une série, notification à zéro ; durée par défaut réglable (Profil > Réglages > Entraînements), volume réglable. [Page officielle](https://www.hevyapp.com/features/workout-rest-timer/). Vibration et minuteur écran verrouillé : non vérifié (une Live Activity iOS existe).
- **Échauffement** : calculateur dans les réglages, séries prédéfinies ajoutables depuis le menu de l'exercice (si l'option est activée). **Supersets** : groupes de plus de deux exercices, minuteur propre à chacun. **RPE** : à activer dans les réglages, absent à la construction de la routine. [Page officielle](https://www.hevyapp.com/features/exercise-programming-options/)
- **Progression automatique** : pas dans le logger ; seulement « Hevy Trainer » (Pro). **Programmes** : bibliothèque de routines, création de routines et dossiers. [Fonctions](https://www.hevyapp.com/features/)
- **Bibliothèque** : 400+ exercices, filtres matériel et muscle, vidéos ; exercices perso (limite gratuite non officielle, blog tiers : https://aitoolsbakery.com/?p=18424).
- **Santé** : Hevy Trainer propose un onglet « Injuries » ; le programme **remplace** les exercices à risque ou les **signale** par un avertissement ; mention « not medical advice » ; retirer la blessure restaure les exercices. [Page officielle](https://www.hevyapp.com/features/workout-plan-generator/). Pas de suivi de douleur dans le logger (notes libres).
- **Mobilité/étirements** : seulement le calculateur d'échauffement (rien d'autre trouvé).
- **Hors ligne** : « offline use with sync » (fiche App Store) ; pas de doc officielle explicite.
- **Prix** : App Store US Pro 2,99-3,99 $/mois, 23,99 $/an, 74,99 $ à vie ; App Store FR 3,49-4,49 €/mois, 26,49 €/an, 89,99 € à vie. [FR](https://apps.apple.com/fr/app/hevy-suivi-dentra%C3%AEnement/id1458862350). Limites gratuites (4 routines, 7 exercices perso, 3 mois de stats) : blog tiers.
- **Confidentialité** : fiche déclarative (achats, e-mail, nom, contacts, usage liés à l'identité). Compte semble requis ; un avis 1 étoile du 2026-12-02 se plaint d'un consentement obligatoire aux données de santé.
- **Avis (App Store)** : loué pour le gratuit généreux, minuteur, supersets, appli montre ; reproché : 4 routines en gratuit, fil social envahissant, clavier moins intuitif après mise à jour, consentement santé imposé. Note ≈ 4,9/5 (~107 000 avis US). [flux FR](https://itunes.apple.com/fr/rss/customerreviews/page=1/id=1458862350/sortby=mostrecent/json), [flux US](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1458862350/sortby=mostrecent/json)

## 2. Strong

- **Journal** : supersets, RPE (échelle 6-10), séries d'échauffement, drop sets, échec ; minuteur automatique ; appli montre complète ; export CSV. [App Store US](https://apps.apple.com/us/app/strong-workout-tracker-gym-log/id464254577), [site](https://www.strong.app/)
- Calculateur d'échauffement réservé à PRO ; pas de progression auto (volume et 1RM estimé seulement) ; création de gabarits, pas de programmes fournis relevés ; bibliothèque ≈ 250 exercices (source partisane : comparatif de Hevy). Réglages fins du minuteur : non vérifié. [Blog tiers](https://www.sensai.fit/blog/strong-app-review-2026)
- **Santé** : rien trouvé. **Hors ligne** : non vérifié.
- **Prix** (App Store US) : PRO 4,99 $/mois, 29,99 $/an (une ligne à 23,99 $), 99,99 $ à vie ; gratuit limité à 3 gabarits.
- **Confidentialité** : santé/fitness, achats, e-mail, identifiants liés à l'identité ; compte nécessaire pour la synchro (déduit).
- **Avis** : loué pour « pas de pubs, journal simple », export complet ; reproché : synchro montre peu fiable, rapport d'« historique de 4-5 ans disparu » (2026-09-24), fonctions retirées, paywall sur les graphiques, pas de plages de reps dans les gabarits. [flux US](https://itunes.apple.com/us/rss/customerreviews/page=1/id=464254577/sortby=mostrecent/json)

## 3. StrengthLog

- Gratuit : séances illimitées sans pub, 600+ exercices avec instructions/vidéos/muscles, exercices perso, minuteur, progression linéaire, calendrier, Apple Watch/Wear OS ; limité à 5 programmes/gabarits. Premium : progression double/triple, % du 1RM et RPE/RIR, stats avancées, serveur MCP. [Site](https://www.strengthlog.com/)
- Minuteur : auto-start, son, durée par exercice, ±30 s. [Aide](https://help.strengthlog.com/help-article/how-to-use-the-timer). Échauffement : suggestions avant un record à partir d'un 1RM estimé (gratuit). Filtres par muscle (carte du corps) et matériel.
- **Santé** : rien trouvé. **Hors ligne** : on s'entraîne hors ligne mais la séance n'est sauvegardée qu'au retour du réseau (site).
- **Prix** (App Store US) : Premium 16,90 $/mois, 109 $/an, essai 14 jours (autres fiches : prix différents).
- **Confidentialité** : compte **obligatoire** ; collecte étendue (identité, contact, mensurations, journaux, photos…) ; hébergeurs en partie hors UE ; pas d'export intégré (e-mail). [Politique](https://www.strengthlog.com/app-terms-privacy/)
- **Avis** : loué pour le gratuit, les vidéos ; reproché (sept.-oct. 2026, après la v9) : refonte pénible, limite de 5 gabarits, programmes modifiés sur le web non synchronisés, minuteur cassé sous iOS 27. [flux US](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1434229662/sortby=mostrecent/json)

## 4. Liftosaur (open source)

- **Licence** : AGPL-3.0 (LICENSE standard du 19 novembre 2007, sans clause ajoutée). [LICENSE](https://raw.githubusercontent.com/astashov/liftosaur/master/LICENSE), [dépôt](https://github.com/astashov/liftosaur)
- **PWA / hors ligne** : le README dit « mobile-first PWA » avec service worker ; un blog tiers évoque une réécriture native en 2026 (non tranché). Sans compte, les données restent sur l'appareil (politique de confidentialité, via recherche). Le blog du développeur admet que le hors-ligne n'est « pas parfait ». [Blog](https://liftosaur.com/blog/posts/offline-mode-in-liftosaur)
- **Programmes en Liftoscript** (une ligne par exercice), p. ex. `Squat / 1x5 @8, 3x8 75% 90s / warmup: 1x5 50%, 1x3 80% / progress: lp(5lb)` : RPE `@8`, % du 1RM, minuteur `90s`, échauffements, supersets, progressions `lp`/`dp`/`sum` et scripts. [Doc](https://www.liftosaur.com/docs/liftoscript). 61 programmes intégrés (5/3/1, GZCLP, Starting Strength…).
- Calculateur de disques, graphiques, import/export. Bibliothèque : taille non trouvée. Minuteur gratuit ; push et Live Activity en Premium.
- **Santé** : non trouvé. **Prix** : tout gratuit ; Premium 4,99 $/mois, 39,99 $/an, 99,99 $ à vie (graphiques, Watch, notifications, API). [App Store](https://apps.apple.com/us/app/liftosaur-scriptable-workouts/id1661880849)
- **Avis** : loué pour la flexibilité, le développeur réactif, le paiement à vie ; reproché : courbe d'apprentissage, création de programme plus difficile après mise à jour (2026-10-12), totaux de volume faux, synchro Apple Health. [flux US](https://itunes.apple.com/us/rss/customerreviews/page=1/id=1661880849/sortby=mostrecent/json)
- Enseignement : modèle de référence pour décrire programmes et progressions sous forme de données ; mais jugé complexe.

## 5. wger (open source)

- Application web Django + API REST : routines avec progression automatique (ajout fixe, pourcentage ou RiR, règles modifiables sur le web), supersets, suivi du poids, nutrition, photos. [Dépôt](https://github.com/wger-project/wger), [manuel des routines](https://wger.readthedocs.io/en/latest/manual/routines.html). RPE, minuteur, échauffement auto : non documentés.
- **Données mesurées par moi sur l'API publique** (voir partie 2) : 979 exercices, 584 avec traduction française, 12 types de matériel, 15 muscles nommés, 402 images, 176 vidéos.
- Appli mobile Flutter (besoin d'un serveur) ; mode hors ligne ajouté au backend en 2.6 (SQLite locale + PowerSync) mais routines exclues. [Releases](https://github.com/wger-project/wger/releases). Pas de PWA documentée. Gratuit ; auto-hébergement Docker (pile de plusieurs services). **Santé** : non trouvé.
- **Avis** : un seul avis App Store trouvé (3 étoiles, 2026-07-10) : apprécie vie privée et auto-hébergement, signale erreurs de journal ; un blog trouve la saisie « étrange » (reps saisies au plan puis au journal). [Blog](https://cleberg.net/blog/self-hosting-wger/)

## 6. Fitbod

- Séances générées par algorithme (niveau, objectif, matériel), éditables ; 1 000+ exercices avec vidéos ; pas de programme multi-semaines ni de saisie des maxima (charges « devinées »). [App Store](https://apps.apple.com/us/app/fitbod-workout-fitness-plans/id1041517543), [test Garage Gym Reviews, MAJ 25/09/2026](https://www.garagegymreviews.com/fitbod-review)
- Minuteur par exercice, durée modifiable, notification ; le son demande l'appli ouverte (extrait de recherche d'aide : https://help.fitbod.me/hc/en-us/articles/360006340194). Échauffements automatiques optionnels, étirements/mobilité en début ou fin de séance (80+ exercices). [Blog](https://fitbod.me/blog/warmup-cooldown/). Supersets oui. **RiR** après chaque série ; règles exactes non publiées.
- **Santé : oui, la plus complète** : My Plan > Injuries/Limitations (texte libre ou questions), exercices exclus et alternatives, liste « Current Injuries » avec date, zone marquable « récupérée », exclusions « souples », « Don't Recommend Again », mention « ne diagnostique pas ». [Aide (extrait de recherche)](https://help.fitbod.me/hc/en-us/articles/37629269518103). Un avis signale des exercices inadaptés encore proposés.
- **Hors ligne** : oui, données sur l'appareil et synchro ensuite (aide, extrait de recherche).
- **Prix** (App Store US) : 12,99-15,99 $/mois, 79,99-95,99 $/an, essai ; pas de gratuit.
- **Confidentialité** : compte requis ; fiche : usage utilisé pour le pistage. Export CSV : outil tiers seulement (non confirmé officiellement).
- **Avis** : App Store ≈ 4,8/5 (~292 000) ; Trustpilot 3,2/5 (39 avis) : essai converti en abonnement annuel sans remboursement, algorithme jugé défaillant. [Trustpilot](https://www.trustpilot.com/review/fitbod.me). Reddit (seconde main, source d'un concurrent donc biaisée) : bugs, suggestions illogiques. [Dr. Muscle](https://dr-muscle.com/fitbod-review-reddit/)

## 7. Boostcamp

- Catalogue de programmes (« 11 000+ » App Store, « 14 000+ » site, ~130 de coachs), journal et constructeur gratuits. [Prix/offre](https://www.boostcamp.app/is-boostcamp-free) (MAJ 15/10/2026)
- Minuteur gratuit : auto-start, durée par défaut ou par exercice, écran verrouillé/Dynamic Island. Échauffement : modèles personnalisables + calculateur de disques (pas d'automatisme complet). Supersets/dropsets oui. RPE/RIR journalisés. « Auto Progression » et plan IA : Pro. Filtre matériel gratuit ; 3 exercices perso en gratuit. [Fonctions](https://www.boostcamp.app/features)
- **Santé** : partiel. Questionnaire blessures à la création du plan Pro ; « Swap Exercise » (douleur citée comme raison de remplacer) avec phrase « Persistent pain is a reason to see a qualified professional ». [Swap](https://www.boostcamp.app/features/swap-exercises)
- **Hors ligne** : oui depuis mars 2024 (réponse du développeur à un avis de perte de saisies).
- **Prix** : gratuit ; Pro 14,99 $/mois ou 59,99 $/an, essai 7 jours (page officielle).
- **Confidentialité** : fiche App Store : identifiants utilisés pour le pistage ; Google Play : incohérences (non vérifié).
- **Avis** : App Store ≈ 4,9/5 (~11 000) ; loué : « set it and forget it » ; reproché : gel après séance, entrées perdues sans connexion (2023), séance non enregistrée. Un avis Google Play : échange d'exercices verrouillé (contradictoire avec un test BarBend). [App Store](https://apps.apple.com/us/app/boostcamp-gym-workout-fitness/id1529354455)

## 8. JEFIT

- 1 400+ exercices (vidéos/animations), filtres muscle/matériel/type ; exercices perso 7 en gratuit. [FAQ](https://www.jefit.com/support/faq), [Elite](https://www.jefit.com/elite)
- Minuteur auto après chaque série, défaut réglable, temps par exercice ou série, ±15 s, Live Activity (FAQ, extrait de recherche). Échauffement : étiquette manuelle par série. Supersets oui. **RPE global à la séance**, pas de RIR par série.
- Progression : « Load Progression » et « Adaptive Plan » en Elite. Gratuit : 2 plans conservés, 14 jours de stats.
- **Santé** : partiel (questionnaire de l'Adaptive Plan ; effet non expliqué).
- **Hors ligne** : partiel ; avis de séances non synchronisées perdues, appli qui ne démarre pas sans connexion préalable.
- **Prix** : gratuit avec pubs ; Elite 12,99 $/mois, 69,99 $/an. Interface en français annoncée par l'App Store.
- **Confidentialité** : compte requis ; export gratuit (Jefit.com > Réglages > Data Controls). Fuite de données évoquée sur Trustpilot (5 avis seulement, non vérifiable).
- **Avis** : ≈ 4,8/5 (~48 000) ; loué : suivi, personnalisation ; reproché : bugs, mises à jour qui compliquent l'interface, minuteur de montre gelé, première série non enregistrée, pubs. Un utilisateur demande un stockage local d'abord. [App Store](https://apps.apple.com/us/app/jefit-workout-planner-gym-log/id449810000), [JustUseApp](https://justuseapp.com/en/app/449810000/jefit-workout-planner-gym-log/reviews), [test GGR](https://www.garagegymreviews.com/equipment/jefit)

## 9. Alpha Progression

- 795 exercices avec vidéo ; filtres muscle/matériel/type ; exercices perso ; liste blanche/noire ; profils de salle avec poids disponibles. [Guide](https://alphaprogression.com/en/blog/alpha-progression-guide), [llms.txt](https://alphaprogression.com/llms.txt)
- Minuteur : démarre en fin de série, durées distinctes polyarticulaire/isolation, ou par exercice, écran verrouillé. Calculateur d'échauffement (Pro). Supersets/dropsets oui. **RIR** optionnel par série (demi-valeurs), pas de RPE. Progression Pro : poids/reps/RIR cibles par série, mésocycles, décharges.
- **Évaluations d'exercices intégrées (Pro)** : « How suitable is this exercise for building the target muscle? » (amplitude, stabilité, aptitude à charger le muscle) ; l'éditeur précise qu'aucun exercice n'est « universellement parfait » ; méthode de calcul non expliquée ; aucune dimension sécurité/blessure.
- **Santé** : pas de questionnaire blessures ; filtrage manuel. Mobilité : « no mobility routines » (test Fitness Drum). [Comparatif avec Gravl](https://alphaprogression.com/en/blog/alpha-progression-vs-gravl)
- **Hors ligne** : oui pour la saisie, générateurs en ligne ; compte non obligatoire (App Store). **Prix** : gratuit (saisie illimitée, export CSV, sans pub) ; Pro 12,99 $/mois, 79,99 $/an, essai 14 jours sur l'annuel. [App Store](https://apps.apple.com/us/app/gym-workout-alpha-progression/id1462277793)
- **Avis** : ≈ 4,9/5 App Store (~2 400 US) ; loué : remplace le carnet, base d'exercices ; Google Play (extrait de recherche) : interface confuse pour supprimer une série, peu de machines.

## 10. RP Hypertrophy

- Coaching hypertrophie (Mike Israetel) : plan ajusté chaque semaine selon pump, courbatures, charge ; 45+ modèles, « Meso Builder », 250+ vidéos. [App Store](https://apps.apple.com/us/app/rp-hypertrophy/id1555614554)
- **Pas de minuteur de repos, par choix** (aide officielle, extrait de recherche : https://help.rpstrength.com/hc/en-us/articles/30805293312407-Why-is-there-no-rest-timer). Pas de poids proposé pour un exercice jamais fait (l'utilisateur choisit selon la cible de RIR).
- **Santé** : partiel ; retour « douleur articulaire » qui réduit volume/charge à la séance suivante (extrait de recherche d'un guide RP) ; pas d'écran de remplacement automatique trouvé.
- Hors ligne et export : non vérifié (appli décrite comme web par des tests). **Prix** : 34,99 $/mois, 299,99 $/an (App Store US). Anglais seulement. Compte requis.
- **Avis** : ≈ 4,4/5 (346) ; reproché : prix, lundi de début imposé, pas de minuteur ; critiques de concurrent (jargon MV/MEV/MRV, pas d'option maison ni poids du corps) : seconde main.

## 11. Calisteniapp

- « 700+ exercices », 40+ programmes, tutoriels de skills, routines « EVO » adaptatives (test initial puis réajustement), carte musculaire, défis. [App Store FR](https://apps.apple.com/fr/app/calisteniapp/id1265489771). Filtres niveau/matériel/muscle. [Aide](https://help.calisteniapp.com/en/docs/explore). Éditeur de séances (3 perso en gratuit). Échauffement personnalisable et étirements de fin (notes de version).
- **Santé** : la FAQ **déconseille** l'appli en cas de blessure, grossesse, condition médicale ou plus de 65 ans. [Site](https://calisteniapp.com)
- **Prix** (site) : 0 € ; Pro 9,99 €/mois, 69,99 €/an, essai 7 jours. Hors ligne : « offline workouts plus rapides » (v25.8.0), étendue non vérifiée.
- **Avis** : loué : programmes techniques ; reproché : exercices non remplaçables en séance, pas d'alternative si le matériel manque, tout payant pour débutant, écart de facturation, affichage orange sur noir illisible dehors. Note ≈ 4,7 (313).

## 12. Thenx

- Séances quotidiennes personnalisées, programmes, tutoriels de skills, records, mobilité ; le site annonce 1000+ exercices et séances. [App Store FR](https://apps.apple.com/fr/app/thenx/id1192413645), [site](https://www.thenx.com/app). Création de programme, RPE, minuteur réglable : non vérifié. Anglais seulement.
- **Hors ligne** : aucune mention officielle ; avis : « le serveur se déconnecte ». **Prix** : divergent (App Store FR 99,99-119,99 €/an ; site 19,99 $/mois, 119,99 $/an).
- **Avis** : plantages, pas de minuteur automatique avec son, résiliation difficile ; un francophone ne peut pas l'utiliser (anglais). [JustUseApp](https://justuseapp.com/en/app/1192413645/thenx/reviews)
- Caliverse : 500+ exercices, 40+ plans, interface en anglais seulement, 58 notes (4,9) ; peu d'infos, non détaillée. [App Store FR](https://apps.apple.com/fr/app/caliverse-bodyweight-fitness/id1472004214)

## 13. Freeletics

- Coach IA qui adapte chaque séance ; 700+ exercices, « workout builder » ; version gratuite : 34 séances HIIT au poids du corps. [App Store FR](https://apps.apple.com/fr/app/freeletics-fitness-coach/id654810212). Échauffement et retour au calme dans chaque séance. Journal de charges, supersets, RPE : non vérifié.
- **Santé** : les « Limitations » servent aux **courbatures**, pas aux blessures ; en cas de douleur articulaire ou blessure : s'arrêter et voir un médecin. [Blog officiel](https://www.freeletics.com/en/blog/posts/limitations-feature/). Forum (mars 2023) : « designed to train injury free athletes », pas d'option blessure ; « major flaw » (2025). [Forum](https://forum.freeletics.com/t/injury-accomodations/6264)
- **Hors ligne** : non confirmé ; fils « Offline mode gone » (2024-09-26), « not working » (2025-01-14). [Forum](https://forum.freeletics.com/t/training-journey-offline/7840)
- **Prix** (App Store FR) : 34,99-99,99 € selon durée (3/6/12 mois). **Avis** : Trustpilot 2,3/5 (3 113), renouvellements sans préavis, refus de remboursement ; répétitif ; trop HIIT pour des pratiquants de musculation. [Trustpilot](https://www.trustpilot.com/review/freeletics.com)

## 14. Nike Training Club

- Gratuit (constaté le 2026-12-04 : « plus de 200 séances gratuites » ; l'ancien contenu Premium est gratuit pour les Membres Nike). [Nike FR](https://www.nike.com/fr/ntc-app). Force, cardio/HIIT, yoga, mobilité ; 5 à 50 min ; programmes de 4 à 6 semaines.
- Filtres muscle/durée/type/matériel. **Pas de journal de charges** : « You can't track individual stats to see your progress over time » (test GGR, MAJ 13/05/2025) ; surcharge progressive notée 3/5. [GGR](https://www.garagegymreviews.com/nike-training-club-review)
- **Santé** : aucune fonction ; un avis (2020) demande des séances adaptées aux problèmes de santé (genou). [App Store FR](https://apps.apple.com/fr/app/nike-training-club-fitness/id301521403)
- **Confidentialité** : fiche très large (suivi inter-apps, localisation, données sensibles) ; classée parmi les plus gourmandes par Surfshark (2026-01-13). [Surfshark](https://surfshark.com/research/chart/fitness-apps-privacy)

## 15. Pliability et GOWOD (mobilité)

- **Pliability** : 1 700+ routines (App Store) / « 2000+ » (site), test de mobilité de 3 minutes, programmes 2-4 semaines, séances ≤ 15 min, « Relief + Recovery » **par zone** (nuque, épaules, dos, hanches, genoux, chevilles, poignets), routines liées aux objectifs de force, création de programme. [App Store FR](https://apps.apple.com/fr/app/romwod/id1175346453), [site](https://www.pliability.com). Rythme lent, peu adapté aux échauffements dynamiques (test d'affilié). Ne remplace pas un kiné. **Hors ligne : oui**. **Prix** : essai 7 jours ; 22,99 €/mois, 199,99 €/an (FR) ; anciens tests 17,95-19,99 $/mois. Anglais seulement. **Avis** : essai converti en 152,95 € sans remboursement ; demande de version française (21/12/2025).
- **GOWOD** : test de mobilité gratuit, protocoles Activation (échauffement), Récupération, Flow quotidien, 50+ sports. [App Store FR](https://apps.apple.com/fr/app/gowod/id1227834875). Pas de hors ligne (avis 2019). 10,99 €/mois, 98,99 €/an. Confidentialité déclarée très limitée.

## 16. Référence de contenu : « Recommended Routine » de r/bodyweightfitness

(lue via un miroir du wiki, pas sur Reddit : https://redditbwf.github.io/wiki/recommended_routine.html)

- Échauffement 5-10 min (bande d'épaule, squat sky reaches, poignets, dead bugs) ; 3 séances full-body/semaine de 40-60 min ; paires traction+squat, dips+charnière, rowing+pompes en 3×5-8, puis triplet de gainage 3×8-12 ; repos 90 s (paires) et 60 s (triplet) ; arrêt à 1 rep de l'échec.
- Progression par niveau : variante la plus dure faisable en 3×5-8 ; à 3×8 propres on monte d'un niveau et on repart à 3×5 ; tenues jusqu'à 30 s sur 3 séries.
- Applis qui l'intègrent : **Bodyweight Fitness** (RR, étirements, mobilité, minuteur réglable, journal reps/tenues, hors ligne, sans compte, « aucune donnée collectée » déclaré ; 4,99 $ ou abonnement) [App Store](https://apps.apple.com/us/app/bodyweight-fitness/id1018863605) ; **Fitloop** (arbres de progression changeables en séance, échauffement/superset loguables, export) [App Store](https://apps.apple.com/us/app/-/id1474941254) ; Liftosaur (programme RR : https://www.liftosaur.com/programs/recommended-routine). Ce que les gens utilisent sur Reddit : non vérifié.

---

## Tendances transversales (avec sources ci-dessus)

1. **Santé/blessures : espace presque vide.** Seuls Fitbod (complet) et Hevy Trainer (Pro) gèrent des blessures (exclure ou avertir, « pas un avis médical », réversible). Boostcamp et JEFIT posent la question seulement à la génération d'un plan payant ; Freeletics et Calisteniapp déconseillent l'usage en cas de vraie blessure ; NTC, Strong, StrengthLog, Liftosaur, wger : rien trouvé (« non trouvé » ne prouve pas l'absence).
2. **Le logger local-first est rare.** Compte et cloud quasi systématiques (StrengthLog obligatoire, Hevy/Strong/Fitbod semblent requis) ; seuls Liftosaur, Alpha Progression (App Store), Bodyweight Fitness fonctionnent sans compte. Les avis montrent le risque de la synchro cloud d'abord : historique « disparu » (Strong), séances non synchronisées perdues (JEFIT), saisies perdues sans connexion (Boostcamp 2023). Un utilisateur JEFIT demande explicitement un stockage local d'abord.
3. **Confidentialité faible dans le secteur** : toutes les fiches App Store déclarent des identifiants et souvent du pistage ; aucune offre « 100 % sur l'appareil, sans compte, sans pistage » n'est apparue hors Bodyweight Fitness (déclaratif).
4. **Freemium qui se resserre** : limites gratuites citées comme motif de départ (4 routines Hevy, 3 gabarits Strong, 5 gabarits StrengthLog, 3 séances perso Calisteniapp) ; l'achat unique « à vie » est salué (Hevy, Liftosaur). Facturation et renouvellements sans préavis = première plainte (Freeletics Trustpilot 2,3/5, Pliability, Fitbod, Calisteniapp).
5. **Minuteur de repos** : auto-start, durée par exercice et lecture écran verrouillé sont la norme ; le point faible est le son/la notification en arrière-plan (aide Fitbod : il faut l'appli ouverte pour entendre l'alarme ; plaintes Thenx, JEFIT, StrengthLog sous iOS 27). RP assume ne pas en avoir.
6. **Progression automatique** = différenciateur ; absente de Strong, payante ailleurs, gratuite et scriptable chez Liftosaur (mais courbe d'apprentissage).
7. **Poids du corps et matériel domestique mal servis** : les loggers sont orientés salle ; des utilisateurs de Strong demandent des exercices au poids du corps ; wger n'a que 12 types de matériel ; Calisteniapp : « pas d'alternative si le matériel manque » ; les applis de calisthénie sont faibles en journal (NTC, Thenx).
8. **Échauffement/mobilité en briques séparées** (GOWOD, Pliability, Fitbod en option) ; seule la Recommended Routine relie un échauffement court à une séance de force.
9. **Langue** : Thenx, Pliability, Caliverse, RP en anglais seulement ; utilisateurs francophones qui le disent (App Store FR). Français confirmé : JEFIT (App Store), wger (584 traductions), NTC et Calisteniapp (pages FR).
10. **Stabilité > fonctions** : refontes qui cassent l'interface (StrengthLog v9, Liftosaur, JEFIT), synchro montre (Strong, Hevy).

---

# Santé, tier list, cadre réglementaire (pistes pour les fonctions voulues)

## Gestion des blessures par les concurrents (modèles à imiter)

- Fitbod et Hevy distinguent **exclure** (remplacer) et **avertir** ; mention « pas un avis médical » ; exclusions réversibles (blessure « guérie ») ; Fitbod garde l'exclusion « souple ». Sources : [Fitbod](https://help.fitbod.me/hc/en-us/articles/37629269518103) (extrait), [Hevy](https://www.hevyapp.com/features/workout-plan-generator/).
- Boostcamp : « Persistent pain is a reason to see a qualified professional ». Freeletics : ne pas utiliser la limitation pour une vraie blessure.

## Notation des exercices « tier list » : ce qui existe

- **Jeff Nippard** : tier lists vidéo par muscle ; critères rapportés : étirement en position longue, confort (« shouldn't cause pain », profil de résistance régulier), facilité de progression ; la sécurité n'apparaît que pour les cas F (ex. guillotine press). Opinion de coach appuyée sur la littérature, pas un protocole publié ; vidéos non lues (comptes rendus : [BarBend](https://barbend.com/news/jeff-nippard-ranks-chest-exercises-for-hypertrophy/)).
- **Renaissance Periodization** : ratio stimulus/fatigue (SFR), cadre de coach non validé scientifiquement. [RP](https://rpstrength.com/blogs/articles/complete-hypertrophy-training-guide), [Outlift](https://outlift.com/stimulus-to-fatigue-ratio)
- **Stronger By Science** : critères (muscle facteur limitant, chargeable 5-50 reps, stable, charge en position allongée, peu fatigant) avec réserves explicites (« wiggle room »). [Article](https://www.strongerbyscience.com/exercise-selection/)
- **Alpha Progression** : seule appli trouvée avec évaluations intégrées (Pro), sans méthode publiée ni sécurité.
- Constat : les notes existantes mesurent la **stimulation**, pas la **sécurité par pathologie** ni l'**accessibilité matériel**. Un tier maison devrait séparer clairement : (a) note d'efficacité (opinion sourcée), (b) compatibilité santé (règle par pathologie), (c) matériel requis.

## Principes de santé sourcés (pour avertissements génériques, pas de conseil personnel)

- **Lombalgie** : l'activité physique est « le principal traitement » de la lombalgie commune chronique, contre-indications rares hors post-opératoire ([HAS, fiche patient 2024](https://www.has-sante.fr/upload/docs/application/pdf/2024-12/ap_fiche_lombalgie.pdf)) ; ne pas rester au repos, bouger sans forcer ([ameli](https://www.ameli.fr/assure/sante/themes/lombalgie-aigue/traitement-prevention)) ; drapeaux rouges (douleur nocturne/au repos, troubles sphinctériens ou déficit moteur, fièvre, antécédent de cancer, traumatisme, début <20 ou >55 ans) : consulter ([HAS 2019](https://www.has-sante.fr/upload/docs/application/pdf/2019-04/fm_lombalgie_v2_2.pdf)).
- **Sciatique** : poursuivre les activités supportables sans forcer, éviter les mouvements qui provoquent la douleur, urgence en cas de paralysie/baisse de force, perte de sensibilité du périnée, troubles urinaires/sphinctériens ([ameli](https://www.ameli.fr/assure/sante/themes/sciatique/que-faire-quand-consulter), [NHS](https://www.nhs.uk/conditions/sciatica/)). « Charges lourdes à éviter » : seulement une source de télé-consultation, **non vérifié**.
- **Épaule** : rester actif, éviter ce qui aggrave, ne pas improviser d'exercices intenses ni de charges lourdes, consulter si pas d'amélioration en 2 semaines ou douleur après chute ([NHS](https://www.nhs.uk/conditions/shoulder-pain/), [ameli](https://www.ameli.fr/assure/sante/themes/epaule-douloureuse/traitement-medical)). Quels exercices précis éviter (développé militaire, élévations au-dessus de la tête) : **non vérifié** (aucune source officielle grand public).
- **Genou** : gonarthrose : activité physique adaptée en première intention ; « poussée congestive » (douleur brutale, nocturne, gonflement, chaleur) = contre-indication temporaire ([HAS 2022](https://has-sante.fr/upload/docs/application/pdf/2022-08/fiche_aps_arthroses_vf.pdf)) ; urgence si genou bloqué, ne supportant pas la charge, très gonflé ([NHS](https://www.nhs.uk/conditions/knee-pain/)). Profondeur de squat à éviter pour le syndrome fémoro-patellaire : **non vérifié**.
- **Hypertension** : l'exercice statique avec blocage ventilatoire élève nettement la tension ; un renforcement modéré des grands groupes n'est pas contre-indiqué ; HTA confirmée (≥ 140/90) : consulter avant un programme intense ; HTA sévère non contrôlée (≥ 180/110 au repos) : avis médical avant toute activité modérée à intense ; seuils de contre-indication à l'effort chez l'hypertendu non équilibré (≥ 200/115 absolue, ≥ 180/105 relative) ([HAS, référentiel 2018](https://www.has-sante.fr/upload/docs/application/pdf/2018-10/ref_aps_hta_vf.pdf) ; les symboles « ≥ » ont été perdus à l'extraction du PDF, **à revérifier** sur le document). Prudence avec les charges maximales, expirer pendant l'effort ([Harvard Health](https://www.harvardhealth.org/heart-health/strength-training-and-blood-pressure)) ; Valsalva à éviter (ACSM, extrait de recherche, page en 403).
- Inserm, SFR, AHA, Mayo Clinic, Cleveland Clinic : rien lu directement (non vérifié).

## Cadre réglementaire

- Le guide MDCG 2019-11 rév. 1 (juin 2025) définit un logiciel dispositif médical par la finalité médicale revendiquée (diagnostic, prévention, suivi, traitement d'une maladie ou blessure) et dit que les « wellness or fitness apps » n'en sont pas ; les parcours diagnostiques ou thérapeutiques **génériques** ne ciblent pas un patient individuel. [Guide](https://health.ec.europa.eu/document/download/b45335c5-1679-4c71-a91c-fc7a4d37f12b_en)
- Lecture (mon interprétation, non une position officielle) : des avertissements génériques restent plausiblement dans le périmètre bien-être ; annoncer soulager/traiter une pathologie ou adapter individuellement un parcours à partir d'une pathologie déclarée rapproche de la qualification dispositif médical. Statut exact : **non vérifié**, à faire valider.

---

# Partie 2 : ressources réutilisables (licences vérifiées)

## A. Bases d'exercices

| Base | Contenu | Licence du texte/données | Licence des images | Statut |
|---|---|---|---|---|
| **free-exercise-db** (yuhonas) | 876 exercices (JSON, 17 muscles primaires, 13 valeurs de matériel dont « body only » 111, « bands » 20, « kettlebells » 56, 123 étirements) ; 2 images JPG par exercice ; anglais | **Unlicense (domaine public)** : [LICENSE.md](https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/LICENSE.md) | **Provenance inconnue de l'auteur lui-même** : « I actually have no idea where the images are from or if they are royalty free so usage would be at your own risk » ([issue #2](https://github.com/yuhonas/free-exercise-db/issues/2)). Indices que ce sont des images copyrightées (scrapées) : voir exercises.json. Issue #13 (ouverte) : certaines semblent venir d'ExRx.net ; l'auteur envisage de les remplacer par des espaces réservés ([issue #13](https://github.com/yuhonas/free-exercise-db/issues/13)). | **Texte : exploitable à vos risques (voir ci-dessous) ; images : NE PAS utiliser** |
| **exercises.json** (wrkout, source de la précédente) | JSON, 2 images par exercice | Unlicense (LICENSE.md, API GitHub : `unlicense`) | CONTRIBUTING.md : images « scraped off the internet, therefore I do not own the copyright » et « advise against using them in commercial projects » (cité dans [issue #305](https://github.com/wrkout/exercises.json/issues/305)) ; reverse-search évoquant bodybuilding.com ; l'auteur vend désormais une base payante (wrkout.xyz) | **images : NE PAS utiliser** |
| **wger** (base d'exercices) | 979 exercices (API publique, mesuré le 2026-12-04) ; **584 avec traduction française** (570 avec description) ; 12 types de matériel (poids du corps 295, haltères 156, câble 109, barre 81, banc 54, **barre de traction 31**, élastique 21, kettlebell 18, SZ-bar 18, banc incliné 18, tapis 16, swiss ball 3) ; 15 muscles ; 176 vidéos | **Par exercice** : CC-BY-SA 4 (821), CC-BY-SA 3 (132), CC0 (26) ; 95 sans auteur indiqué. Le code est AGPL-3.0 ([LICENSE.txt](https://api.github.com/repos/wger-project/wger/license)). README : « Exercise/Ingredient Data: Creative Commons (see individual entries) ». Licences listées par l'API : [/api/v2/license/](https://wger.de/api/v2/license/) | **402 images** (290 exercices illustrés) ; licence par image : CC-BY-SA 4 (308), CC-BY-SA 3 (88), CC0 (6) ; 104 sans auteur renseigné ; 46 marquées « générées par IA » ; 83 attribuées à Everkinetic | **Utilisable avec attribution et partage à l'identique (ShareAlike)** ; lacunes : peu de couverture matériel (pas d'anneaux, pas de poulie spécifique…), pas de niveau de difficulté |
| **Everkinetic** (data) | 293 exercices (JSON), illustrations (SVG tension/relaxation et PNG), anglais ; matériel : barbell 70, dumbbell 67, body 32, cable 22… | **CC BY-SA 4.0** (LICENSE.md du dépôt, API GitHub : `cc-by-sa-4.0`) : [dépôt](https://github.com/everkinetic/data) | Illustrations CC BY-SA 4.0 (même dépôt). Un dérivé tiers le confirme ([Baroknolia/oefen-exercise-art](https://github.com/Baroknolia/oefen-exercise-art)) | **Licence claire**, attribution + ShareAlike ; pas de PNG des dessins relu image par image |
| **ExerciseDB** (api) | annonce 11 000+ exercices, 15 000+ vidéos, 20 000+ images, 5 000+ GIF | **Code : AGPL-3.0** ; licence des données/médias : **non précisée** dans le README | **non vérifié / non précisée** ; service sur API (RapidAPI), usage hors ligne incertain | **À éviter** sans clarification |
| **RepDB / exercise-dataset** | 708 exercices, images 512 px (créées pour RepDB, « not scraped »), muscles, matériel, MET, instructions EN/DE/ES ; **français réservé aux offres payantes** | Édition gratuite : usage libre y compris commercial **avec attribution visible** « Exercise data by RepDB (repdb.co) » ; **pas de redistribution en tant que jeu de données** ; **pas de dérivation par IA générative** ; code du viewer MIT ([README](https://github.com/RepDB/exercise-dataset)) | Mêmes conditions que le texte | Licence propriétaire à lire en détail ; **servir les fichiers depuis un site public pourrait être une redistribution** (ambigu, non vérifié) |

Provenance des images : *free-exercise-db* et *exercises.json* : **incertaine et probablement copyrightée** (aveu de l'auteur) ; *wger* : photos/dessins contribués avec licence par image ; *Everkinetic* : dessins originaux de Greg Priday sous CC BY-SA ; *RepDB* : œuvre originale.

**Recommandation** : partir de **wger** (français, licences par exercice et par image, matériel dont barre de traction) et d'**Everkinetic** (illustrations propres), en respectant l'attribution et le ShareAlike ; ne **pas** embarquer les images de free-exercise-db / exercises.json ; utiliser les textes de free-exercise-db avec prudence (Unlicense, mais les descriptions copient peut-être des sources tierces : une discussion de l'issue #13 n'a trouvé aucune preuve de plagiat des descriptions, vérification non exhaustive). Aucune des bases ouvertes ne couvre bien les anneaux, les élastiques en détail, ni les étirements/mobilité (free-exercise-db : 123 étirements mais images douteuses) : **prévoir un travail d'écriture et d'illustration maison**, notamment les traductions françaises des instructions.

## B. Schémas anatomiques SVG (face et dos)

| Ressource | Licence (source primaire) | Zones séparées par muscle ? | Utilisable en SVG brut hors React ? |
|---|---|---|---|
| **react-native-body-highlighter** (HichamELBSI) | **MIT** (LICENSE, © 2022 ELABBASSI Hicham) : https://github.com/HichamELBSI/react-native-body-highlighter | **Oui** : `assets/bodyFront.ts`, `bodyBack.ts`, `bodyFemaleFront.ts`, `bodyFemaleBack.ts`, chemins SVG « path » par muscle avec côtés `left`/`right` séparés. Muscles : trapèzes, triceps, avant-bras, adducteurs, mollets, cou, deltoïdes, mains, pieds, tête, chevilles, tibial, obliques, pectoraux, biceps, abdos, quadriceps, genoux, abducteurs, haut du dos, bas du dos, ischio-jambiers, fessiers. | **Oui, extractable** : les données sont des chaînes `d="M…"` dans des fichiers TypeScript ; il faut un petit script pour les convertir en `<path>`. Homme et femme, face et dos. **Origine du dessin non précisée** par l'auteur (la licence MIT couvre ce dépôt, pas un éventuel auteur original) : à noter comme risque faible. |
| **react-body-highlighter** (giavinh79) | **MIT** | Oui mais **grossier** : polygones à peu de points (`svgPoints`), muscles : trapèze, haut/bas du dos, pectoraux, biceps, triceps, avant-bras, deltoïdes avant/arrière, abdos, obliques, adducteurs, ischios, quadriceps, abducteurs, mollets, fessiers, tête, cou ; le README dit que les polygones viennent du paquet React Native ci-dessus. | Oui (polygones extractables), rendu plus anguleux. |
| **Wikimedia Commons « Muscular system.svg » / « Muscular system-back.svg »** (Termininja), utilisés par wger | **CC BY-SA 3.0** (métadonnées Commons ; wger/core/static/images/muscles/SOURCES renvoie vers ces fichiers) : https://commons.wikimedia.org/wiki/File:Muscular_system.svg | Les SVG de base sont des dessins de corps entier ; wger en a tiré **16 superpositions SVG par muscle** (`main/muscle-N.svg`, `secondary/…`), faciles à colorer. | **Oui, SVG brut** ; style anatomique réaliste (moins « interface »). Obligations : attribution + ShareAlike pour l'adaptation. |
| Autres (non étudiés en détail) | MuscleMap (SwiftUI, MIT), react-muscle-highlighter (MIT), react-native-body-parts-anatomy (MIT, 317 fragments / 23 groupes) | oui | provenance des dessins non vérifiée |

**Meilleure ressource retenue : react-native-body-highlighter (MIT)**, chemins vectoriels propres par muscle, côtés gauche/droite séparés, deux morphologies, face et dos, extractables en SVG brut. Alternative sous licence copyleft : les superpositions SVG de wger (CC BY-SA 3.0 pour le dessin Commons).

## C. Icônes : Lucide

- **Licence** : ISC (LICENSE du dépôt, © 2026 Lucide Icons and Contributors) ; une partie des icônes dérivée de Feather est sous MIT (© Cole Bemis). [LICENSE](https://raw.githubusercontent.com/lucide-icons/lucide/main/LICENSE). Les mentions de copyright doivent être conservées.
- 2 181 icônes (dépôt, 2026-12-04). Utiles trouvées : `dumbbell`, `timer`, `timer-reset`, `timer-off`, `hourglass`, `alarm-clock`, `weight`, `biceps-flexed`, `flame`, `trophy`, `medal`, `award`, `crown`, `podium`, `gauge`, `activity`, `heart-pulse`, `bandage`, `bone`, `bone-fracture`, `stethoscope`, `pill`, `person`, `person-arms-spread`, `person-running`, `footprints`, `bed`, `moon`, `battery-*`, `zap`, `target`, `calendar-*`, `chart-*`, `trending-up`, `list-checks`, `list-ordered`, `clipboard-list`, `notebook-pen`, `rotate-ccw`, `repeat`, `play`, `pause`, `wifi-off`, `download`, `hard-drive`, `database`, `shield`, `shield-check`, `layers`, `stretch-horizontal`, `stretch-vertical`, `hand-fist`, `thermometer`, `bell`, `vibrate`, `volume-2`, `smartphone`.
- **Manquent** : kettlebell, anneaux, élastique, barre de traction, banc, poulie, étirement/yoga (pas d'icône de posture), « muscle » ; `history` et `triangle-alert` introuvables sous ces noms (icônes d'alerte renommées en `*-exclamation-point`, ex. `circle-exclamation-point` ; à vérifier au moment du codage). **Prévoir un jeu d'icônes matériel maison** (une seule couleur).

---

# Ce qu'on en retient

1. **Journal de charges local-first, sans compte, hors ligne** : c'est la vraie lacune du marché (compte quasi partout, pertes de données signalées chez Strong, JEFIT, Boostcamp). Données dans IndexedDB, export/import JSON et CSV dès la v1, sauvegarde manuelle (pas de cloud imposé).
2. **Minuteur de repos fiable** : auto-start à la validation d'une série, durée par défaut + par exercice, ±15/30 s, son, vibration, notification ; prévoir la limite des PWA en arrière-plan/écran verrouillé (le son exige l'appli ouverte même chez Fitbod) et un rappel visuel plein écran. À tester sur iPhone et Android.
3. **Séries d'échauffement calculées** à partir de la première charge de travail (pas de série d'échauffement comptée dans le volume) ; et **séance en trois blocs** : échauffement/mobilité, corps de séance, retour au calme/étirements, ce que presque aucun logger ne fait (Fitbod en option, GOWOD/Pliability à part).
4. **Supersets/circuits, RIR (et RPE au choix)** par série, notes de séance ; ne pas imposer le jargon (RP : MV/MEV/MRV jugé opaque).
5. **Progression automatique simple et lisible** (double progression : monter la charge quand toutes les séries atteignent le haut de la fourchette ; arbre de variantes pour le poids du corps comme la Recommended Routine : 3×8 propres puis niveau suivant) ; données de programme **déclaratives** (JSON) inspirées de Liftoscript mais sans script à écrire (Liftosaur jugé complexe).
6. **Créateur de programme gratuit et sans limite** (les limites gratuites de 3-5 gabarits sont citées comme motif de départ) ; pas de paywall sur graphiques ni export.
7. **Bibliothèque : filtrer par matériel possédé** (poids du corps, élastiques, haltères, banc, poulie, barre de traction, anneaux, kettlebell), avec profil « mon matériel » et **alternatives automatiques sans matériel** (plainte Calisteniapp, Strong, wger limité à 12 types). Base de départ : wger (français) + Everkinetic ; **jamais** les images de free-exercise-db / exercises.json ; prévoir attribution CC BY-SA dans un écran « Crédits ».
8. **Schéma des muscles** : react-native-body-highlighter (MIT) extrait en SVG brut, face/dos, muscles sélectionnables pour filtre et pour « muscles travaillés cette semaine » ; vérifier la parité de la liste de muscles avec la taxonomie choisie (par ex. pas de muscle « rhomboïdes »/« coiffe »).
9. **Santé : séparer « note de l'exercice » et « compatibilité santé »**. Déclaration de problèmes (dos, sciatique, épaule, genou, hypertension) à l'onboarding, réversible (« guéri »), avec deux comportements comme Hevy/Fitbod : **remplacer** ou **avertir** ; mention « pas un avis médical », drapeaux rouges sourcés (HAS, ameli, NHS) et renvoi vers un médecin. Chaque règle d'exclusion doit avoir une source ou être étiquetée « non vérifié ».
10. **Hypertension** : avertir sur le blocage de la respiration et les efforts statiques/charges maximales, rappeler le seuil de tension au repos avant l'effort (≥ 180/110 : avis médical, à revérifier sur le PDF HAS) ; ne jamais conclure sur l'état de santé de l'utilisateur.
11. **Réglementaire** : rester dans le « bien-être » (conseils génériques, pas de promesse de traiter ou soulager, pas de diagnostic) ; une adaptation individualisée selon une pathologie déclarée est la zone grise (MDCG 2019-11) : faire valider (non vérifié).
12. **Tier list** : proposer S/A/B/C **par objectif** (hypertrophie, force, mobilité) avec critères affichés et sourcés (étirement en position longue, stabilité, progression de charge, confort, fatigue), en assumant « opinion éditoriale, pas donnée scientifique » ; ne pas mélanger avec la sécurité par pathologie ; permettre à l'utilisateur de surcharger sa propre note.
13. **Mobilité/étirements comme argument** : routines courtes par zone (épaules, hanches, dos, chevilles), échauffement type Recommended Routine, intégrés à la séance ; aucune appli de force n'offre cela de façon native, et Pliability/GOWOD sont payantes, en anglais, en ligne seulement ou sans hors ligne (GOWOD).
14. **Français natif** : Thenx, Pliability, Caliverse, RP en anglais seulement et des francophones le disent ; seules 570 descriptions françaises exploitables chez wger, le reste à écrire/relire.
15. **Pièges à éviter** : compte obligatoire, pubs, paywall sur la saisie, limites de gabarits ; mises à jour qui cassent l'interface (StrengthLog v9) ; pertes de séance (sauvegarde locale à chaque série, reprise après fermeture) ; algorithme opaque (Fitbod) ; promesses médicales ; images sans licence claire ; icônes d'équipement absentes de Lucide (prévoir un jeu maison).

## Ce qui reste non vérifié (récapitulatif)

- Avis Reddit directs (aucun fil lu) ; avis Google Play et fiches « Data safety » ; pages d'aide Hevy/Fitbod/RP lues seulement par extraits.
- Provenance exacte des images de free-exercise-db (probablement ExRx.net ou bodybuilding.com, indices non prouvés) ; licence des données et médias d'ExerciseDB ; provenance du dessin des corps de react-native-body-highlighter.
- Hors ligne réel de Hevy, Strong, RP, NTC, Thenx ; auto-start et vibration du minuteur de plusieurs applis ; offres de prix en euros de la plupart des applis (relevés surtout en USD).
- Statut réglementaire exact de l'appli (dispositif médical ou non) ; sens exact des seuils de tension du PDF HAS (symboles perdus à l'extraction) ; exercices précis à éviter pour l'épaule et le genou (aucune source officielle grand public trouvée).
