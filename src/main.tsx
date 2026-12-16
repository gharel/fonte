import '@fontsource-variable/inter';
import './styles/socle-shadcn.css';
import './styles/fonte.css';
import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { Coque, prechargerEcrans } from './app/Coque';
import { effect } from '@preact/signals';
import { demarrerEtat, pret, route } from './app/etat';
import { demarrerInstallation } from './app/installation';
import { lireAncre } from './app/routage';
import { demarrerHorloge } from './app/seance-etat';
import { demarrerTypographie } from './app/typographie-dom';

const montage = document.getElementById('app');
if (!montage) throw new Error('Point de montage #app introuvable');

demarrerInstallation();
route.value = lireAncre(location.hash);
addEventListener('hashchange', () => {
  route.value = lireAncre(location.hash);
});

render(<Coque />, montage);

// Écran de lancement (index.html) : retiré en fondu dès que les données sont chargées, au plus tard après 10 s.
// Montré au moins 1,2 s depuis l’ouverture (les données de Fonte se chargent en un instant : sans ce délai, il
// ne ferait que clignoter) ; pas d’attente pour les tests automatisés.
const lancement = document.getElementById('lancement');
const DUREE_MINIMUM = navigator.webdriver ? 0 : 1200;
function retirerLancement() {
  if (!lancement?.isConnected || lancement.dataset['fin']) return;
  const reste = DUREE_MINIMUM - performance.now();
  if (reste > 0) {
    setTimeout(retirerLancement, reste);
    return;
  }
  lancement.dataset['fin'] = '1';
  lancement.setAttribute('aria-hidden', 'true');
  lancement.classList.add('fini');
  setTimeout(() => lancement.remove(), 300);
}
effect(() => {
  if (pret.value) retirerLancement();
});
setTimeout(retirerLancement, 10_000);
demarrerTypographie(montage);
void demarrerEtat().then(() => {
  demarrerHorloge();
  setTimeout(prechargerEcrans, 0);
});

// Hors ligne : tout le site est mis en cache ; une nouvelle version s’installe d’elle-même et recharge la page,
// sans réafficher l’écran de lancement (seulement pour une mise à jour, pas pour la première installation).
if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    try {
      sessionStorage.setItem('fonte:maj', '1');
    } catch {
      // Stockage bloqué : l’écran de lancement s’affichera, sans gravité.
    }
  });
}
registerSW({ immediate: true });
// Ancien cache des grandes photos, aux adresses sans empreinte : il gardait les photos refaites dans leur ancienne version.
if ('caches' in window) void caches.delete('fonte-photos').catch(() => undefined);
