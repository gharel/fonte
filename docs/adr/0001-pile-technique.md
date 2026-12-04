# ADR 0001 : pile technique

Date : 2026-12-04. Statut : accepté.

## Contexte

Fonte est une application web installable, hors ligne, sans serveur, avec beaucoup d’écrans interactifs (séance en cours, éditeur de programme, bibliothèque filtrée, graphiques) et des données qui grossissent avec les années (séries).

## Décision

Vite, TypeScript strict, Preact et `@preact/signals`, Dexie (IndexedDB), `vite-plugin-pwa` (Workbox), Inter auto-hébergée, Vitest, Playwright et axe-core. C’est la pile de Fournée et de Hometastic.

## Conséquences

- Composants légers (Preact) et état réactif simple (signals) ; pas de React ni de Tailwind : le socle shadcn des applis perso est en CSS pur.
- IndexedDB plutôt que localStorage : les séries d’années d’entraînement dépassent la limite de 5 Mo.
- Graphiques en SVG écrits à la main (courbes simples), sans bibliothèque.
