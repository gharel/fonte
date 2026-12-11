import { useState } from 'preact/hooks';
import { CarteMuscles } from '../app/CarteCorps';
import { BarreDonnee, EncartsSante, ListeSources, PastilleTier, PhotoExercice, Refs } from '../app/composants';
import { contexte, noter, PAR_ID, profil, series } from '../app/etat';
import { Icone } from '../app/icones';
import { SectionMannequin } from '../app/SectionMannequin';
import { ancre } from '../app/routage';
import { records } from '../domaine/force';
import { LIBELLES_ATOUT, LIBELLES_CONTRAINTE, LIBELLES_MOUVEMENT, LIBELLES_MUSCLE, LIBELLES_NIVEAU_EXERCICE, LIBELLES_TYPE, SENS_TIER } from '../domaine/libelles';
import { faisable, texteMateriel } from '../domaine/materiel';
import { CRITERES, LIBELLES_CRITERES, notation, score, tierDe } from '../domaine/notation';
import { reposConseille } from '../domaine/repos';
import { avisSante } from '../domaine/sante';
import { duree, fourchette, nombre } from '../domaine/texte';
import type { Exercice } from '../domaine/types';

function RetourHistorique() {
  return (
    <a
      class="retour"
      href="#exercices"
      onClick={(e) => {
        if (history.length > 1) {
          e.preventDefault();
          history.back();
        }
      }}
    >
      <Icone nom="gauche" />
      Retour
    </a>
  );
}

function MaNote({ ex }: { ex: Exercice }) {
  const perso = contexte.value.notesPerso.get(ex.id);
  const fonte = ex.note ? score(ex.note) : undefined;
  const [valeur, setValeur] = useState(String(perso ?? fonte ?? 5).replace('.', ','));
  const n = Number(valeur.replace(',', '.'));
  const valide = valeur.trim() !== '' && Number.isFinite(n) && n >= 0 && n <= 10;
  return (
    <form
      class="empile"
      onSubmit={(e) => {
        e.preventDefault();
        if (valide) void noter(ex.id, Math.round(n * 10) / 10);
      }}
    >
      <div class="ui-field">
        <label class="ui-label" for="ma-note">
          Ma note sur 10
        </label>
        <p class="ui-field__description" id="aide-ma-note">
          Elle remplace celle de Fonte pour le tri et la tier list, sans l’effacer.
        </p>
        <div class="ligne-flex">
          <input
            id="ma-note"
            class="ui-input"
            style={{ width: '96px' }}
            inputMode="decimal"
            aria-describedby="aide-ma-note"
            aria-invalid={!valide}
            value={valeur}
            onInput={(e) => setValeur(e.currentTarget.value)}
          />
          <button type="submit" class="ui-btn ui-btn--secondary" disabled={!valide}>
            Enregistrer
          </button>
          {perso !== undefined && (
            <button
              type="button"
              class="ui-btn ui-btn--ghost"
              onClick={() => {
                void noter(ex.id, null);
                setValeur(String(fonte ?? 5).replace('.', ','));
              }}
            >
              Revenir à la note de Fonte
            </button>
          )}
        </div>
        {valide && <p class="ui-note">Tier correspondant : {tierDe(Math.round(n * 10) / 10)}</p>}
      </div>
    </form>
  );
}

function Note({ ex }: { ex: Exercice }) {
  const n = notation(ex, contexte.value.notesPerso.get(ex.id));
  if (!ex.note || !n) return null;
  const fonte = score(ex.note);
  return (
    <section class="carte" aria-labelledby="titre-note">
      <div class="fiche-note">
        <PastilleTier tier={n.tier} grand />
        <div class="empile" style={{ gap: '2px' }}>
          <h2 id="titre-note">
            <span class="fiche-note__score">{nombre(n.score)}</span> <span class="attenue petit">sur 10</span>
          </h2>
          <p class="ui-note">
            {SENS_TIER[n.tier]}
            {n.perso ? ` · votre note (Fonte : ${nombre(fonte)})` : ''}
          </p>
        </div>
      </div>
      <ul class="barres" aria-label="Détail des cinq critères">
        {CRITERES.map((c) => (
          <BarreDonnee key={c} libelle={LIBELLES_CRITERES[c]} valeur={ex.note?.[c] ?? 0} max={5} texte={`${ex.note?.[c] ?? 0} sur 5`} />
        ))}
      </ul>
      <p class="petit">
        {ex.note.commentaire} <Refs cles={ex.sources} />
      </p>
      <details>
        <summary class="petit">Ma note</summary>
        <div style={{ marginTop: '10px' }}>
          <MaNote ex={ex} />
        </div>
      </details>
    </section>
  );
}

function Variantes({ titre, ids }: { titre: string; ids: string[] }) {
  const exs = ids.map((id) => PAR_ID.get(id)).filter((e): e is Exercice => e !== undefined);
  if (exs.length === 0) return null;
  return (
    <div class="empile" style={{ gap: '8px' }}>
      <h3>{titre}</h3>
      <div class="puces">
        {exs.map((e) => (
          <a key={e.id} class="puce" href={ancre.exercice(e.id)}>
            {e.nom}
          </a>
        ))}
      </div>
    </div>
  );
}

function Historique({ ex }: { ex: Exercice }) {
  const siennes = series.value.filter((s) => s.exerciceId === ex.id && s.faite && s.type !== 'echauffement');
  if (siennes.length === 0) return null;
  const r = records(siennes);
  return (
    <section class="carte" aria-labelledby="titre-historique">
      <div class="carte__entete">
        <h2 id="titre-historique">Vos records</h2>
        <a class="ui-btn ui-btn--ghost ui-btn--sm" href={ancre.progresExercice(ex.id)}>
          Courbe
          <Icone nom="droite" classe="petite" />
        </a>
      </div>
      <dl class="definition">
        {r.unRm !== undefined && (
          <>
            <dt>1RM estimé</dt>
            <dd class="chiffres">{nombre(r.unRm)} kg</dd>
          </>
        )}
        {r.charge !== undefined && (
          <>
            <dt>Charge</dt>
            <dd class="chiffres">{nombre(r.charge)} kg</dd>
          </>
        )}
        {r.repetitions !== undefined && (
          <>
            <dt>Répétitions</dt>
            <dd class="chiffres">{r.repetitions}</dd>
          </>
        )}
        {r.duree !== undefined && (
          <>
            <dt>Durée</dt>
            <dd class="chiffres">{duree(r.duree)}</dd>
          </>
        )}
        <dt>Séries faites</dt>
        <dd class="chiffres">{siennes.length}</dd>
      </dl>
    </section>
  );
}

export function FicheExercice({ ex }: { ex: Exercice }) {
  const sante = avisSante(ex, profil.value.sante);
  const repos = reposConseille(ex, undefined, profil.value.reglages);
  const possede = faisable(ex, contexte.value.materiel);
  const unite = ex.mesure === 'duree' ? 's' : 'répétitions';
  return (
    <article class="vue">
      <RetourHistorique />
      <header class="entete">
        <p class="surtitre">
          {LIBELLES_TYPE[ex.type]} · {LIBELLES_MOUVEMENT[ex.mouvement]}
        </p>
        <h1 tabIndex={-1}>{ex.nom}</h1>
        {ex.alias.length > 0 && <p class="ui-note">Aussi appelé : {ex.alias.join(', ')}</p>}
        <div class="puces" style={{ marginTop: '6px' }}>
          <span class="etiquette">{LIBELLES_NIVEAU_EXERCICE[ex.niveau]}</span>
          <span class="etiquette">
            {fourchette(ex.repetitions)} {unite}
            {ex.unilateral ? ' par côté' : ''}
          </span>
          {repos > 0 && <span class="etiquette">Repos {duree(repos)}</span>}
          {!possede && <span class="etiquette">Matériel à prévoir</span>}
        </div>
      </header>

      <PhotoExercice ex={ex} />

      {sante.avis.length > 0 && <EncartsSante avis={sante} />}

      <div class="deux-colonnes">
        <div class="empile" style={{ gap: '20px' }}>
          <Note ex={ex} />
          <section class="carte" aria-labelledby="titre-consignes">
            <h2 id="titre-consignes">Consignes</h2>
            <ol class="consignes">
              {ex.consignes.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ol>
            {ex.erreurs.length > 0 && (
              <>
                <h3>Erreurs fréquentes</h3>
                <ul class="consignes">
                  {ex.erreurs.map((c) => (
                    <li key={c}>{c}</li>
                  ))}
                </ul>
              </>
            )}
            {ex.respiration && (
              <p class="encart encart--info">
                <Icone nom="info" />
                <span>{ex.respiration}</span>
              </p>
            )}
          </section>
          {ex.declinaisons && ex.declinaisons.length > 0 && (
            <section class="carte" aria-labelledby="titre-declinaisons">
              <h2 id="titre-declinaisons">Déclinaisons</h2>
              <p class="ui-note">Le même travail avec un autre matériel.</p>
              {ex.declinaisons.map((d) => (
                <details key={d.id} class="declinaison">
                  <summary>
                    <span class="declinaison__nom">{d.nom}</span>
                    <span class="ui-note">{d.materiel.map(texteMateriel).join(' ou ')}</span>
                  </summary>
                  <ol class="consignes">
                    {d.consignes.map((c) => (
                      <li key={c}>{c}</li>
                    ))}
                  </ol>
                </details>
              ))}
            </section>
          )}
          <SectionMannequin ex={ex} />
          <section class="carte" aria-labelledby="titre-variantes">
            <h2 id="titre-variantes">Progression</h2>
            <Variantes titre="Plus facile" ids={ex.plusFacile} />
            <Variantes titre="Plus difficile" ids={ex.plusDifficile} />
            {ex.plusFacile.length + ex.plusDifficile.length === 0 && <p class="ui-note">Pas de variante répertoriée.</p>}
          </section>
        </div>
        <div class="empile" style={{ gap: '20px' }}>
          <section class="carte" aria-labelledby="titre-muscles">
            <h2 id="titre-muscles">Muscles</h2>
            <CarteMuscles principaux={ex.muscles.principaux} secondaires={ex.muscles.secondaires} />
            <dl class="definition">
              <dt>Principaux</dt>
              <dd>{ex.muscles.principaux.map((m) => LIBELLES_MUSCLE[m]).join(', ') || 'Aucun en particulier'}</dd>
              {ex.muscles.secondaires.length > 0 && (
                <>
                  <dt>Secondaires</dt>
                  <dd>{ex.muscles.secondaires.map((m) => LIBELLES_MUSCLE[m]).join(', ')}</dd>
                </>
              )}
            </dl>
          </section>
          <section class="carte" aria-labelledby="titre-materiel">
            <h2 id="titre-materiel">Matériel</h2>
            <ul class="consignes">
              {ex.materiel.map((c, k) => (
                <li key={k}>{texteMateriel(c)}</li>
              ))}
            </ul>
            {(ex.contraintes.length > 0 || ex.atouts.length > 0) && (
              <>
                <h3>Pour la santé</h3>
                <div class="puces">
                  {ex.atouts.map((a) => (
                    <span key={a} class="sante sante--privilegier">
                      {LIBELLES_ATOUT[a]}
                    </span>
                  ))}
                  {ex.contraintes.map((c) => (
                    <span key={c} class="etiquette">
                      {LIBELLES_CONTRAINTE[c]}
                    </span>
                  ))}
                </div>
                {profil.value.sante.length === 0 && (
                  <p class="ui-note">
                    <a href="#profil/sante">Déclarez un problème de santé</a> pour voir les précautions qui vous concernent.
                  </p>
                )}
              </>
            )}
          </section>
          <Historique ex={ex} />
          {ex.sources.length > 0 && (
            <section class="carte" aria-labelledby="titre-sources">
              <h2 id="titre-sources">Sources</h2>
              <ListeSources cles={ex.sources} />
            </section>
          )}
          <p class="proposer-correction">
            <a
              href={`https://github.com/gharel/fonte/issues/new?${new URLSearchParams({
                title: `Correction : ${ex.nom}`,
                body: `Exercice : ${ex.nom} (${ex.id})

Ce qui est à corriger :

Correction proposée :

Source (si possible) :
`,
              })}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <Icone nom="crayon" classe="petite" />
              Proposer une correction sur GitHub
            </a>
          </p>
        </div>
      </div>
    </article>
  );
}
