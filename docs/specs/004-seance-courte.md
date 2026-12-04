# 004 : séance courte du jour

## Besoin
Un jour où le temps manque, faire quand même la séance prévue, en 20, 30 ou 45 minutes, sans modifier le programme : mieux vaut une séance courte qu’une séance sautée [26a] [51].

## Comportement
- La carte « Prochaine séance » d’Aujourd’hui affiche la durée estimée de **cette** séance (calculée avec les réglages de repos, comme le programme sur mesure), puis un choix « Temps disponible aujourd’hui » : la séance complète, et 45, 30 ou 20 min quand c’est moins que la durée estimée.
- Raccourcir, dans l’ordre, jusqu’à tenir dans le temps choisi :
  1. le retour au calme (facultatif) saute ;
  2. les exercices s’enchaînent par paires (supersets), repos après la paire : d’abord deux groupes différents (pousser, tirer, bas du corps, tronc), sinon deux exercices sans aucun muscle commun [23] [51] ; les supersets déjà prévus restent ; un exercice apparié rejoint son partenaire, juste après lui ;
  3. les exercices les moins prioritaires sont retirés un à un : isolation, mollets et tronc avant les poly-articulaires ; à rang égal, le plus tard dans la séance d’abord (les premiers exercices comptent le plus, la force progresse mieux en début de séance [51]). Au moins un exercice reste.
- Les **3 séries** de chaque exercice gardé restent : on enlève des exercices, pas des séries. L’échauffement reste (séries d’approche comprises) [27].
- Aperçu avant de démarrer : exercices gardés, exercices retirés aujourd’hui, durée estimée ; si la séance dépasse encore le temps choisi, Fonte le dit.
- « Démarrer » lance la séance raccourcie ; elle compte comme la séance du programme (la suivante passe à la séance type suivante). Le programme n’est pas modifié.
- Déterministe : la même séance, le même temps et les mêmes réglages donnent la même séance courte.

## Hors périmètre
- Moins de séries par exercice ou séries dégressives.
- Rattraper la semaine suivante ce qui a été retiré.

## Tests
- Domaine (`tests/domaine/seance-courte.test.ts`) : sans effet si le temps suffit ; durée sous le temps choisi pour chaque séance des programmes fournis à 45, 30 et 20 min (sauf s’il ne reste qu’un exercice) ; poly-articulaires gardés avant l’isolation ; ordre d’origine gardé, un exercice apparié rejoignant son partenaire (les deux côte à côte) ; 3 séries gardées ; supersets : deux groupes différents ou aucun muscle commun ; retour au calme retiré ; exercices retirés listés ; déterministe.
- E2E : Aujourd’hui, choisir 30 min, voir les exercices retirés, démarrer : la séance compte moins d’exercices.

## Sources
- Temps et supersets [23] ; structure des séries et ordre des exercices [51] ; échauffement [27] ; régularité [26a].
