import { cpSync, readFileSync } from 'node:fs';
import preact from '@preact/preset-vite';
import { defineConfig, type Plugin } from 'vite';
import { VitePWA } from 'vite-plugin-pwa';

/** La maquette reste en ligne sous /fonte/maquette/ : référence visuelle. */
function copierMaquette(): Plugin {
  return {
    name: 'copier-maquette',
    apply: 'build',
    closeBundle() {
      cpSync('maquette', 'dist/maquette', { recursive: true });
    },
  };
}

// Publié sous https://gharel.github.io/fonte/ : même chemin pour le build et son aperçu (tests e2e).
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? '/fonte/' : '/',
  build: { chunkSizeWarningLimit: 700 },
  define: { __VERSION_FONTE__: JSON.stringify((JSON.parse(readFileSync('package.json', 'utf8')) as { version: string }).version) },
  plugins: [
    preact(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: false,
      pwaAssets: { config: true, overrideManifestIcons: true, injectThemeColor: false },
      manifest: {
        name: 'Fonte',
        short_name: 'Fonte',
        description: 'Musculation à la maison : séances, programmes, minuteur de repos, exercices notés et précautions de santé.',
        lang: 'fr',
        start_url: './',
        scope: './',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#ffffff',
        shortcuts: [
          { name: 'Séance du jour', short_name: 'Séance', url: './#aujourdhui' },
          { name: 'Exercices', short_name: 'Exercices', url: './#exercices' },
          { name: 'Progrès', short_name: 'Progrès', url: './#progres' },
        ],
      },
      workbox: {
        // Vignettes des exercices dans l’appli installée ; grandes photos mises en cache à la première lecture (ADR 0005),
        // sous une adresse qui porte leur empreinte (src/donnees/photos.ts).
        globPatterns: ['**/*.{js,css,html,svg,png,ico,woff2}', 'photos/vignettes/*.webp'],
        runtimeCaching: [
          {
            urlPattern: ({ url }) => /\/photos\/[^/]+\.webp$/.test(url.pathname),
            handler: 'CacheFirst',
            options: { cacheName: 'fonte-photos-2', expiration: { maxEntries: 400 } },
          },
        ],
        // Polices : seuls les sous-ensembles latins servent au français.
        globIgnores: ['maquette/**', '**/*vietnamese*', '**/*cyrillic*', '**/*greek*'],
        navigateFallbackDenylist: [/\/maquette\//],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
    copierMaquette(),
  ],
}));
