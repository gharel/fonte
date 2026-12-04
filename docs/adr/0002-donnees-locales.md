# ADR 0002 : données locales, sans compte

Date : 2026-12-04. Statut : accepté.

## Contexte

Le benchmark montre des pertes de données liées à la synchronisation obligatoire (Strong, JEFIT, Boostcamp) et des comptes imposés partout. L’utilisateur veut une appli qui marche hors ligne.

## Décision

Toutes les données de l’utilisateur restent dans IndexedDB (base `fonte`). La bibliothèque et les programmes fournis sont dans le code. Sauvegarde à chaque série. Export JSON versionné (`format: 1`) et CSV des séries ; import JSON validé, refusé sans rien écraser s’il est invalide. Aucune télémétrie.

## Conséquences

- Changer d’appareil passe par l’export puis l’import ; rappel discret tous les 30 jours.
- Pas de synchronisation en v1 (hors périmètre, à reconsidérer).
