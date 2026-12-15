import { Identifiant, ListeSources, MentionSante, Retour } from '../app/composants';
import { EXERCICES, majProfil, profil } from '../app/etat';
import { Icone } from '../app/icones';
import { ancre } from '../app/routage';
import { notation } from '../domaine/notation';
import { avisSante } from '../domaine/sante';
import type { Exercice } from '../domaine/types';
import { PROBLEME_PAR_ID } from '../donnees/sante';

function Exemples({ titre, exs, classe }: { titre: string; exs: Exercice[]; classe: string }) {
  if (exs.length === 0) return null;
  return (
    <div class="empile" style={{ gap: '8px' }}>
      <h3>{titre}</h3>
      <div class="puces">
        {exs.map((e) => (
          <a key={e.id} class={`puce ${classe}`} href={ancre.exercice(e.id)}>
            {e.nom}
          </a>
        ))}
      </div>
    </div>
  );
}

function Liste({ titre, items, niveau, icone }: { titre: string; items: string[]; niveau: 'privilegier' | 'adapter' | 'eviter'; icone: 'valide' | 'alerte' | 'interdit' }) {
  if (items.length === 0) return null;
  return (
    <section class={`encart encart--${niveau}`} aria-label={titre}>
      <Icone nom={icone} />
      <div class="empile" style={{ gap: '6px' }}>
        <strong>{titre}</strong>
        <ul class="consignes" style={{ listStyle: 'disc' }}>
          {items.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function FicheSante({ id }: { id: string }) {
  const p = PROBLEME_PAR_ID.get(id);
  if (!p)
    return (
      <section class="vue vue--etroite">
        <Retour href="#profil/sante">Santé</Retour>
        <h1 tabIndex={-1}>Fiche introuvable</h1>
      </section>
    );
  const declare = profil.value.sante.find((d) => d.id === id);
  // Exemples : ce problème seul, en cours, sur les exercices notés (les mieux notés d’abord).
  const seul = [{ id, etat: 'en-cours' as const, comportement: 'avertir' as const }];
  const notes = EXERCICES.map((e) => ({ e, n: notation(e)?.score ?? 0, a: avisSante(e, seul).niveau })).sort((x, y) => y.n - x.n);
  const privilegier = notes.filter((x) => x.a === 'privilegier').slice(0, 10).map((x) => x.e);
  const eviter = notes.filter((x) => x.a === 'eviter').slice(0, 10).map((x) => x.e);
  return (
    <article class="vue vue--etroite">
      <Retour href="#profil/sante">Santé</Retour>
      <header class="entete">
        <p class="surtitre">Fiche santé</p>
        <h1 tabIndex={-1}>{p.nom}</h1>
      </header>
      <MentionSante />
      <div class="carte">
        {declare ? (
          <p class="ligne-flex">
            <Icone nom="coche" />
            Déclaré dans votre profil{p.durable ? '' : declare.etat === 'en-cours' ? ', en cours' : ', ancien'}.{' '}
            <a href="#profil/sante">Modifier</a>
          </p>
        ) : (
          <div class="ligne-flex" style={{ justifyContent: 'space-between' }}>
            <span class="ui-note">Non déclaré dans votre profil.</span>
            <button
              type="button"
              class="ui-btn ui-btn--outline ui-btn--sm"
              onClick={() => void majProfil({ sante: [...profil.value.sante, { id, etat: 'en-cours', comportement: 'avertir' }] })}
            >
              <Icone nom="plus" classe="petite" />
              Déclarer
            </button>
          </div>
        )}
      </div>
      <section class="carte" aria-labelledby="titre-recherche">
        <h2 id="titre-recherche">Ce que dit la recherche</h2>
        {p.recherche.map((t) => (
          <p key={t}>{t}</p>
        ))}
      </section>
      <Liste titre="À privilégier" items={p.privilegier} niveau="privilegier" icone="valide" />
      <Liste titre="À adapter" items={p.adapter} niveau="adapter" icone="alerte" />
      <Liste titre="À éviter" items={p.eviter} niveau="eviter" icone="interdit" />
      <section class="encart encart--eviter" aria-labelledby="titre-consulter">
        <Icone nom="alerte" />
        <div class="empile" style={{ gap: '6px' }}>
          <strong id="titre-consulter">Consultez sans attendre si</strong>
          <ul class="consignes" style={{ listStyle: 'disc' }}>
            {p.consulter.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>
      {(privilegier.length > 0 || eviter.length > 0) && (
        <section class="carte" aria-labelledby="titre-exemples">
          <h2 id="titre-exemples">Exemples dans la bibliothèque</h2>
          <Exemples titre="À privilégier" exs={privilegier} classe="sante--privilegier" />
          <Exemples titre="À éviter quand le problème est en cours" exs={eviter} classe="" />
          <p class="ui-note">Chaque fiche d’exercice affiche les précautions des problèmes déclarés.</p>
        </section>
      )}
      <section class="carte" aria-labelledby="titre-sources-sante">
        <h2 id="titre-sources-sante">Sources</h2>
        <ListeSources cles={p.sources} />
      </section>
      <Identifiant libelle="Fiche santé" id={p.id} num={p.num} />
    </article>
  );
}
