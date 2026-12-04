import '@fontsource-variable/inter';
import './styles/socle-shadcn.css';
import './styles/fonte.css';
import { render } from 'preact';
import { registerSW } from 'virtual:pwa-register';
import { Coque, prechargerEcrans } from './app/Coque';
import { demarrerEtat, route } from './app/etat';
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
demarrerTypographie(montage);
void demarrerEtat().then(() => {
  demarrerHorloge();
  setTimeout(prechargerEcrans, 0);
});

// Hors ligne : tout le site est mis en cache ; une nouvelle version s’installe d’elle-même.
registerSW({ immediate: true });
