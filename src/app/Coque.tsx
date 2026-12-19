import { useEffect, useLayoutEffect, useRef } from 'preact/hooks';
import { chrono } from '../domaine/texte';
import { restant } from '../domaine/repos';
import { aLaDemande } from './aLaDemande';
import { Annonces } from './annonces';
import { BoutonInstaller, BoutonTheme, LienPerso } from './boutons';
import { pret, PAR_ID, profil, route, seanceEnCours } from './etat';
import { allerEnHaut } from './fiches';
import { Icone, SpriteIcones } from './icones';
import { BandeauMaj } from './MiseAJour';
import { ONGLETS, ongletDe, type Route } from './routage';
import { maintenant } from './seance-etat';

const Aujourdhui = aLaDemande(() => import('../ecrans/Aujourdhui').then((m) => m.Aujourdhui), 'Aujourd’hui');
const Exercices = aLaDemande<{ id: string | undefined }>(() => import('../ecrans/Exercices').then((m) => m.Exercices), 'Exercices');
const Programmes = aLaDemande<{ id: string | undefined; modifier: boolean }>(() => import('../ecrans/Programmes').then((m) => m.Programmes), 'Programmes');
const Progres = aLaDemande<{ route: Extract<Route, { ecran: 'progres' }> }>(() => import('../ecrans/Progres').then((m) => m.Progres), 'Progrès');
const Profil = aLaDemande<{ page: Extract<Route, { ecran: 'profil' }>['page'] }>(() => import('../ecrans/Profil').then((m) => m.Profil), 'Profil');
const Sante = aLaDemande<{ id: string }>(() => import('../ecrans/Sante').then((m) => m.FicheSante), 'Santé');
const Seance = aLaDemande(() => import('../ecrans/Seance').then((m) => m.Seance), 'Séance');
const Accueil = aLaDemande(() => import('../ecrans/Accueil').then((m) => m.Accueil), 'Bienvenue');

/** Après le premier affichage, les écrans se chargent en tâche de fond : la navigation reste instantanée. */
export function prechargerEcrans(): void {
  for (const e of [Aujourdhui, Exercices, Programmes, Progres, Profil, Seance, Sante, Accueil]) void e.precharger();
}

function Ecran({ r }: { r: Route }) {
  switch (r.ecran) {
    case 'aujourdhui':
      return <Aujourdhui />;
    case 'exercices':
      return <Exercices id={r.id} />;
    case 'programmes':
      return <Programmes id={r.id} modifier={r.modifier === true} />;
    case 'progres':
      return <Progres route={r} />;
    case 'profil':
      return <Profil page={r.page} />;
    case 'sante':
      return <Sante id={r.id} />;
    case 'seance':
      return <Seance />;
    case 'accueil':
      return <Accueil />;
  }
}

function Marque({ classe }: { classe: string }) {
  return (
    <a class={classe} href="#aujourdhui">
      <img src={`${import.meta.env.BASE_URL}icones/fonte.svg`} alt="" width="28" height="28" />
      <span>
        <strong>Fonte</strong>
        <small>Musculation à la maison</small>
      </span>
    </a>
  );
}

/** Mini-lecteur : la séance en cours reste à un toucher, avec le repos qui défile. */
function Lecteur() {
  const s = seanceEnCours.value;
  if (!s || route.value.ecran === 'seance') return null;
  const ligne = s.lignes[s.courante];
  const ex = ligne ? PAR_ID.get(ligne.exerciceId) : undefined;
  const reste = s.finRepos ? restant(s.finRepos, maintenant.value) : 0;
  return (
    <a class="lecteur" href="#seance">
      <span class="lecteur__icone" aria-hidden="true">
        <Icone nom={reste > 0 ? 'minuteur' : 'lecture'} />
      </span>
      <span class="lecteur__texte">
        <strong>{s.nom}</strong>
        <span class="attenue">
          {reste > 0 ? `Repos ${chrono(reste)}` : s.phase === 'exercices' && ex ? ex.nom : 'Reprendre la séance'}
        </span>
      </span>
      <Icone nom="droite" />
    </a>
  );
}

const CLE_DEFILEMENT = 'fonte:defilement';
let indiceCourant = -1;
let ancreCourante = '';

function positions(): Record<string, number> {
  try {
    return JSON.parse(sessionStorage.getItem(CLE_DEFILEMENT) ?? '{}') as Record<string, number>;
  } catch {
    return {};
  }
}

function noterDefilement() {
  // Entre le changement d’ancre et l’effet qui le prend en compte, le défilement (inertie, page raccourcie)
  // appartient déjà au nouvel écran : ne jamais l’inscrire sous l’ancre de l’écran quitté.
  if (!ancreCourante || (location.hash || '#') !== ancreCourante) return;
  try {
    sessionStorage.setItem(CLE_DEFILEMENT, JSON.stringify({ ...positions(), [ancreCourante]: Math.round(scrollY) }));
  } catch {
    // Stockage indisponible : la position n’est simplement pas gardée.
  }
}

function positionGardee(): number | undefined {
  const y = positions()[location.hash || '#'];
  return y && y > 0 ? y : undefined;
}

/** Numérote les entrées de l’historique ; vrai quand on revient sur une entrée antérieure. */
function entreeHistorique(): boolean {
  ancreCourante = location.hash || '#';
  const etat = history.state as { indice?: number } | null;
  if (typeof etat?.indice !== 'number') {
    indiceCourant += 1;
    history.replaceState({ ...(etat ?? {}), indice: indiceCourant }, '');
    return false;
  }
  const retour = etat.indice < indiceCourant;
  indiceCourant = etat.indice;
  return retour;
}

export function Coque() {
  const r = route.value;
  const onglet = ongletDe(r);
  const premier = useRef(true);
  const nom = r.ecran === 'seance' ? 'Séance' : (ONGLETS.find((o) => o.id === onglet)?.nom ?? 'Fonte');

  useEffect(() => {
    document.title = `${nom}\u00a0· Fonte`;
  }, [nom]);

  // Position de défilement gardée par écran, pour la retrouver au retour arrière.
  useEffect(() => {
    // Fonte remet elle-même la position : le navigateur ne la restaure pas de son côté.
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    const noter = () => noterDefilement();
    addEventListener('scroll', noter, { passive: true });
    return () => removeEventListener('scroll', noter);
  }, []);

  // Après un changement d’écran, avant l’affichage : haut de page (inertie coupée, voir fiches.ts) ou position
  // gardée au retour arrière, et focus sur le titre sans défilement.
  useLayoutEffect(() => {
    const quittee = ancreCourante;
    const retour = entreeHistorique();
    if (premier.current) {
      premier.current = false;
      return;
    }
    // Retour d’une fiche à la liste filtrée des exercices par un lien (onglet, menu) : même position qu’au retour arrière.
    const versListe = ancreCourante === '#exercices' && quittee.startsWith('#exercices/');
    const garde = retour || versListe ? positionGardee() : undefined;
    document.querySelector<HTMLElement>('main h1')?.focus({ preventScroll: true });
    if (garde) {
      scrollTo(0, garde);
      // Une seconde fois quand la page a fini de se dessiner (images, écran chargé à la demande).
      requestAnimationFrame(() => {
        if ((location.hash || '#') === ancreCourante) scrollTo(0, garde);
      });
    } else allerEnHaut();
  }, [r]);

  // Premier lancement : trois écrans facultatifs.
  useEffect(() => {
    if (pret.value && !profil.value.accueilFait && r.ecran === 'aujourdhui') location.replace('#accueil');
  }, [pret.value, r.ecran]);

  const lecteur = seanceEnCours.value && r.ecran !== 'seance';
  return (
    <>
      <SpriteIcones />
      <a
        class="lien-evitement"
        href="#contenu"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('contenu')?.focus();
        }}
      >
        Aller au contenu
      </a>
      <div class={`app${lecteur ? ' avec-lecteur' : ''}${r.ecran === 'seance' ? ' page-seance' : ''}`}>
        <nav class="navigation" aria-label="Navigation principale">
          <Marque classe="marque nav-marque" />
          <ul>
            {ONGLETS.map((o) => (
              <li key={o.id}>
                <a href={`#${o.id}`} aria-current={o.id === onglet ? 'page' : undefined}>
                  <Icone nom={o.icone} />
                  <span>{o.nom}</span>
                </a>
              </li>
            ))}
          </ul>
          <div class="nav-pied">
            <Icone nom="cadenas" />
            <p>Vos données restent sur cet appareil, même hors ligne.</p>
          </div>
        </nav>
        <div class="colonne">
          <header class="barre">
            <Marque classe="marque" />
            <span class="barre-espace" />
            <BoutonInstaller />
            <BoutonTheme />
            <LienPerso />
          </header>
          {r.ecran !== 'seance' && <BandeauMaj />}
          <main id="contenu" tabIndex={-1}>
            {pret.value ? (
              <Ecran r={r} />
            ) : (
              <section class="vue">
                <h1 tabIndex={-1}>Fonte</h1>
                <p class="ui-note">Chargement…</p>
              </section>
            )}
          </main>
        </div>
      </div>
      <Lecteur />
      <Annonces />
    </>
  );
}
