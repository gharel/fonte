import { useState } from 'preact/hooks';
import { annoncer } from '../app/annonces';
import { MentionSante } from '../app/composants';
import { contexte, enregistrerProgramme, EXERCICES, majProfil, PAR_ID, profil, programmes } from '../app/etat';
import { Icone } from '../app/icones';
import { aller, ancre } from '../app/routage';
import { LIBELLES_NIVEAU_EXERCICE } from '../domaine/libelles';
import { nouvelId, sansNum, type Programme } from '../domaine/modele';
import { proposerProgrammes, type Proposition } from '../domaine/proposition';
import { adapterProgramme } from '../domaine/remplacements';
import { pluriel } from '../domaine/texte';
import { ChampsMateriel, ChampsObjectif, ChampsSante } from './Profil';

const ETAPES = [
  { titre: 'Votre matériel', aide: 'Cochez ce que vous avez chez vous. Sans rien cocher, Fonte propose du poids du corps.' },
  { titre: 'Votre santé', aide: 'Facultatif. Fonte signale les exercices à privilégier, à adapter ou à éviter. Rien ne quitte cet appareil.' },
  { titre: 'Votre objectif', aide: 'Pour choisir le programme et le rythme. Tout reste modifiable dans Profil.' },
  { titre: 'Votre programme', aide: 'Les programmes de Fonte les plus adaptés à vos réponses.' },
] as const;

async function terminer(cible: string) {
  await majProfil({ accueilFait: true });
  aller(cible);
}

function CarteProposition({ prop, premiere }: { prop: Proposition; premiere: boolean }) {
  const p = prop.programme;
  const choisir = async () => {
    let choisi: Programme = p;
    if (prop.manquants > 0) {
      const { programme } = adapterProgramme(p, PAR_ID, EXERCICES, contexte.value);
      choisi = { ...sansNum(programme), id: nouvelId(), origine: 'perso', nom: `${p.nom} (adapté)`, modele: p.id, creeLe: Date.now() };
      await enregistrerProgramme(choisi);
    }
    await majProfil({ programmeActif: choisi.id, prochaineSeance: 0, accueilFait: true });
    annoncer(`« ${choisi.nom} » est votre programme.`);
    aller('#aujourdhui');
  };
  return (
    <article class={`carte${premiere ? ' carte--accent' : ''}`} aria-labelledby={`prop-${p.id}`}>
      {premiere && <p class="surtitre">Le plus adapté</p>}
      <h2 id={`prop-${p.id}`}>{p.nom}</h2>
      <p class="ui-note">
        {p.parSemaine} × {p.duree} min par semaine · {LIBELLES_NIVEAU_EXERCICE[p.niveau]}
      </p>
      <p>{p.description}</p>
      <p class="petit">Matériel : {p.materielTexte}</p>
      {prop.raisons.length > 0 && (
        <ul class="puces" aria-label="Pourquoi ce programme">
          {prop.raisons.map((r) => (
            <li key={r} class="etiquette">
              {r}
            </li>
          ))}
        </ul>
      )}
      {prop.manquants > 0 && (
        <p class="ui-note">
          {pluriel(prop.manquants, 'exercice demande', 'exercices demandent')} du matériel que vous n’avez pas : une copie adaptée les remplace, modifiable ensuite.
        </p>
      )}
      <div class="actions">
        <button type="button" class={premiere ? 'ui-btn' : 'ui-btn ui-btn--outline'} onClick={() => void choisir()}>
          <Icone nom="coche" />
          Choisir ce programme
        </button>
        <a class="ui-btn ui-btn--ghost" href={ancre.programme(p.id)} onClick={() => void majProfil({ accueilFait: true })}>
          Voir le détail
        </a>
      </div>
    </article>
  );
}

export function Accueil() {
  const [etape, setEtape] = useState(0);
  const e = ETAPES[etape] ?? ETAPES[0];
  const p = profil.value;
  const propositions = etape === 3 ? proposerProgrammes(programmes.value, p, PAR_ID, contexte.value).slice(0, 3) : [];
  const aller_ = (n: number) => {
    setEtape(n);
    document.querySelector<HTMLElement>('main h1')?.focus();
    window.scrollTo(0, 0);
  };
  return (
    <section class="vue vue--etroite">
      <header class="entete">
        <p class="surtitre">
          Bienvenue dans Fonte · étape {etape + 1} sur {ETAPES.length}
        </p>
        <div class="etapes-accueil" aria-hidden="true">
          {ETAPES.map((_, k) => (
            <span key={k} class={k <= etape ? 'fait' : ''} />
          ))}
        </div>
        <h1 tabIndex={-1} style={{ marginTop: '8px' }}>
          {e.titre}
        </h1>
        <p class="ui-note">{e.aide}</p>
      </header>
      {etape === 0 && <ChampsMateriel />}
      {etape === 1 && (
        <>
          <MentionSante />
          <ChampsSante />
        </>
      )}
      {etape === 2 && (
        <div class="carte">
          <ChampsObjectif />
        </div>
      )}
      {etape === 3 && (
        <div class="empile" style={{ gap: '16px' }}>
          {propositions.map((x, k) => (
            <CarteProposition key={x.programme.id} prop={x} premiere={k === 0} />
          ))}
          <article class="carte" aria-labelledby="prop-sur-mesure">
            <h2 id="prop-sur-mesure">Ou un programme sur mesure</h2>
            <p>Corps entier, haut et bas, PPL ou split selon votre expérience, vos séances par semaine et votre temps : court, équilibré, 3 séries par exercice.</p>
            <div class="actions">
              <a class="ui-btn ui-btn--outline" href={ancre.surMesure} onClick={() => void majProfil({ accueilFait: true })}>
                <Icone nom="niveaux" />
                Composer mon programme
              </a>
              <a class="ui-btn ui-btn--ghost" href="#programmes" onClick={() => void majProfil({ accueilFait: true })}>
                Voir tous les programmes
              </a>
            </div>
          </article>
        </div>
      )}
      <div class="actions">
        {etape > 0 && (
          <button type="button" class="ui-btn ui-btn--outline" onClick={() => aller_(etape - 1)}>
            <Icone nom="gauche" />
            Précédent
          </button>
        )}
        {etape < 3 && (
          <button type="button" class="ui-btn" onClick={() => aller_(etape + 1)}>
            {etape === 1 && p.sante.length === 0 ? 'Rien à signaler' : 'Suivant'}
            <Icone nom="droite" />
          </button>
        )}
        <button type="button" class="ui-btn ui-btn--ghost" onClick={() => void terminer('#aujourdhui')}>
          {etape < 3 ? 'Passer l’accueil' : 'Choisir plus tard'}
        </button>
      </div>
    </section>
  );
}
