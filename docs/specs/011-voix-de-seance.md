# 011 : voix de séance naturelle (à faire)

## Constat (6 décembre 2026)
Fonte n’a pas de voix de lecture aujourd’hui : la fin du repos ne donne que des bips (`src/app/alarme.ts`), une vibration et une notification. L’utilisateur trouve les voix de synthèse « très robotiques » : si Fonte parle, la voix doit sonner naturelle.

## Besoin
Être guidé à l’oreille pendant la séance, téléphone posé, sans regarder l’écran.

## Comportement
- **Ce que dit la voix**, en phrases courtes :
  - début d’exercice : son nom, puis « 3 séries de 8 à 12 » ;
  - repos : « Repos, 1 minute 30 », puis « 10 secondes », « 3, 2, 1 » et l’exercice qui suit (« Ensuite : fente bulgare ») ;
  - une consigne clé au choix de l’utilisateur (la première consigne de la fiche), jamais toute la fiche ;
  - fin de séance : nombre de séries et durée.
- **Une voix naturelle, hors ligne** :
  - phrases fixes et nombres (0 à 300, unités, secondes) préenregistrés en fichiers audio courts (Opus), produits une fois en local par une synthèse neuronale de qualité, voix française, puis relus à l’oreille ; les phrases se composent à partir de ces morceaux ;
  - noms des 229 exercices préenregistrés de la même façon ; un exercice ajouté reçoit son fichier (test) ;
  - secours : synthèse du système (`speechSynthesis`) seulement si un fichier manque, avec la meilleure voix française locale disponible, débit 1,0.
- **Réglages** (Profil) : voix activée ou non (désactivée par défaut), volume, « consigne clé » oui ou non ; les bips restent possibles avec ou sans voix.
- La voix baisse le son des autres applis le moins possible : phrases de moins de 3 secondes.
- iPhone : l’audio est déverrouillé au toucher « Démarrer » (règle de WebKit).

## Hors périmètre
- Voix en ligne (aucune requête réseau, règle « Données »), coaching motivant ou phrases aléatoires, autres langues.

## Décisions à prendre avant le code (ADR)
- Moteur de synthèse locale et voix : licence compatible avec un dépôt public MIT et une diffusion des fichiers produits ; écoute comparée de 3 voix par l’utilisateur.
- Poids ajouté au cache hors ligne (cible : moins de 4 Mo pour toutes les phrases et les noms).

## Tests
- Domaine : la phrase composée pour un repos, un début d’exercice et une fin de séance (liste de morceaux attendue) ; chaque exercice a son fichier de nom.
- E2e : voix désactivée par défaut ; activée, la lecture est demandée au début du repos (lecteur audio simulé).
- Écoute réelle sur iPhone et Android, avec de la musique en fond.
- Tests muets : aucune voix ni aucun son quand `navigator.webdriver` est vrai (la voix de Windows passe outre `--mute-audio`), comme dans Acro, Braise, Horizon et Teatime.

## Sources
- docs/PLAN.md (séance, minuteur), spec 008 (repos qui nomme l’exercice suivant).
