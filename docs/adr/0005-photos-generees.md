# ADR 0005 : photos des exercices générées en local

Date : 2026-12-05. Statut : accepté.

## Contexte

L’utilisateur veut des photos des exercices. Le plan les avait mises hors de la v1 et le projet s’interdit les images d’une autre source (banques d’images, autres applis, captures de vidéos). Faire poser une personne pour 229 exercices n’est pas réaliste ici. Le poste de travail dispose d’Invoke avec FLUX.3 Klein (quantification GGUF Q4_K_M) sur une carte RTX 5080, déjà utilisé pour les illustrations d’Acro.

Un essai du 5 décembre 2026 (pompe, goblet squat, rowing un bras, planche ; studio ou salon ; homme ou femme) donne des photos réalistes et homogènes, avec des défauts de posture possibles (haltère du goblet squat tenu comme un curl). L’utilisateur a choisi le fond studio clair, un homme et une seule position, la position clé.

## Décision

- Photos générées en local avec FLUX.3 Klein (texte seul, 16 étapes, graine fixée), à partir d’une description de la position clé écrite pour chaque exercice d’après ses consignes et ses erreurs fréquentes (`outils/photos/invites/`). La personne, la tenue, le fond et le style sont fixés une fois pour toutes dans `outils/photos/generer.py`.
- Pour les poses que le texte seul rate après trois essais (64 exercices au premier passage : barre de traction, gainages au sol, poulie, élastiques, poignets), un mannequin de pose plat est dessiné d’après des articulations (`outils/photos/poses.py`, rendu par `mannequin.py`) et donné en image de référence à l’édition FLUX.3 Klein (« transforme ce mannequin en photo réaliste, même position »). Une reprise image vers image a été écartée : à force faible elle recopie le mannequin, à force forte elle perd la pose. Les mannequins sont reproductibles et restent hors du dépôt.
- Chaque photo est relue une à une ; seules les photos retenues sont publiées (`outils/photos/choix.json`, puis `src/donnees/photos.json`). Les images brutes restent hors du dépôt.
- WebP : 960 × 720 px pour la fiche, 240 × 180 px pour les vignettes. Les vignettes sont précachées par le service worker ; les grandes photos sont mises en cache à la première lecture (stratégie « cache d’abord »), sous une adresse qui porte l’empreinte du fichier (`?v=`, `src/donnees/photos-versions.json`, écrit par `publier.py`) : une photo refaite remplace l’ancienne dès la mise à jour (16 décembre 2026).
- Licence : les sorties de FLUX.3 Klein sont utilisables selon la FLUX Kommunity License v1.0, y compris commercialement sous 5 millions de dollars de chiffre d’affaires annuel ; Fonte est gratuite. Les poids du modèle ne sont pas redistribués. Crédit dans « À propos ».

## Conséquences

- Une photo peut montrer un détail faux qu’une relecture a manqué : la légende dit « Photo générée par IA », et les consignes écrites restent la référence.
- Ajouter un exercice demande une description de pose, une génération et une relecture ; sans photo relue, l’exercice s’affiche sans image.
- Le dépôt grossit d’environ 229 photos et 229 vignettes (de l’ordre de 15 Mo) ; l’application installée ne télécharge d’avance que les vignettes.
