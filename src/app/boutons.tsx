import { useEffect, useRef, useState } from 'preact/hooks';
import { Dialogue } from './Dialogue';
import { Icone } from './icones';
import { installationPossible, installer, plateforme } from './installation';
import { CLE_THEME, ICONES_THEME, NOMS_THEME, appliquerTheme, enregistrerTheme, etatDuTheme, lireTheme, themeSuivant, type Theme } from './theme';

/** Thème à trois états (système, clair, sombre), partagé avec les autres outils. */
export function BoutonTheme() {
  const [theme, setTheme] = useState<Theme>(() => lireTheme());
  useEffect(() => appliquerTheme(theme), [theme]);
  useEffect(() => {
    const relire = () => setTheme(lireTheme());
    const surStockage = (e: StorageEvent) => {
      if (e.key === CLE_THEME || e.key === null) relire();
    };
    const surRetour = (e: PageTransitionEvent) => {
      if (e.persisted) relire();
    };
    addEventListener('storage', surStockage);
    addEventListener('pageshow', surRetour);
    return () => {
      removeEventListener('storage', surStockage);
      removeEventListener('pageshow', surRetour);
    };
  }, []);
  const etat = etatDuTheme(theme);
  return (
    <button
      type="button"
      class="ui-btn ui-btn--ghost ui-btn--icon"
      aria-label={NOMS_THEME[etat]}
      title={NOMS_THEME[etat]}
      onClick={() => {
        const suivant = themeSuivant(theme);
        enregistrerTheme(suivant);
        setTheme(suivant);
      }}
    >
      <Icone nom={ICONES_THEME[etat]} />
    </button>
  );
}

function AideInstallation({ onFermer }: { onFermer: () => void }) {
  return (
    <Dialogue
      id="titre-installation"
      surtitre="Sur l’écran d’accueil"
      titre="Installer Fonte"
      onFermer={onFermer}
      pied={
        <button type="button" class="ui-btn" onClick={onFermer}>
          Compris
        </button>
      }
    >
      {plateforme === 'ios' ? (
        <>
          <p>Sur iPhone, l’installation passe par le menu Partager du navigateur :</p>
          <ol class="etapes-installation">
            <li>
              <Icone nom="partager" />
              <span>
                Touchez <strong>Partager</strong> : en bas de l’écran dans Safari, dans la barre d’adresse ou le menu dans Brave, Chrome ou Firefox.
              </span>
            </li>
            <li>
              <Icone nom="plus" />
              <span>
                Choisissez <strong>« Sur l’écran d’accueil »</strong>.
              </span>
            </li>
            <li>
              <Icone nom="coche" />
              <span>
                Touchez <strong>Ajouter</strong> : Fonte s’ouvre en plein écran, même hors ligne.
              </span>
            </li>
          </ol>
          <p class="ui-note">
            Sur iPhone, l’application installée garde ses données à part du navigateur : exportez votre sauvegarde (Profil) avant de passer de l’un à l’autre.
          </p>
        </>
      ) : (
        <ol class="etapes-installation">
          <li>
            <Icone nom="menu" />
            <span>
              Ouvrez le <strong>menu</strong> du navigateur (les trois points).
            </span>
          </li>
          <li>
            <Icone nom="plus" />
            <span>
              Choisissez <strong>« Installer l’application »</strong> ou <strong>« Ajouter à l’écran d’accueil »</strong>.
            </span>
          </li>
          <li>
            <Icone nom="coche" />
            <span>Confirmez : Fonte rejoint vos applications et fonctionne hors ligne.</span>
          </li>
        </ol>
      )}
    </Dialogue>
  );
}

/** « Installer » : la fenêtre du navigateur si elle existe, sinon la marche à suivre (iPhone notamment). */
export function BoutonInstaller() {
  const [aide, setAide] = useState(false);
  const bouton = useRef<HTMLButtonElement>(null);
  if (!installationPossible() && !aide) return null;
  return (
    <>
      {installationPossible() && (
        <button
          ref={bouton}
          type="button"
          class="ui-btn ui-btn--outline ui-btn--sm"
          onClick={async () => {
            if (!(await installer())) setAide(true);
          }}
        >
          <Icone nom="installer" />
          Installer
        </button>
      )}
      {aide && <AideInstallation onFermer={() => setAide(false)} />}
    </>
  );
}
