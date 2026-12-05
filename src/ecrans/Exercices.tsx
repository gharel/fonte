import { signal } from '@preact/signals';
import type { ComponentChildren } from 'preact';
import { contexte, EXERCICES, PAR_ID } from '../app/etat';
import { Icone, type NomIcone } from '../app/icones';
import { LigneExercice } from '../app/composants';
import { ancre } from '../app/routage';
import { GROUPES_MUSCLES, LIBELLES_MOUVEMENT, LIBELLES_MUSCLE, LIBELLES_TYPE, SENS_TIER } from '../domaine/libelles';
import { ORDRE_TIERS } from '../domaine/notation';
import { GROUPES_MATERIEL, LIBELLES_MATERIEL } from '../domaine/materiel';
import { filtrer, FILTRES_VIDES, parTier, trier, type Filtres, type Portee } from '../domaine/recherche';
import { pluriel } from '../domaine/texte';
import { MOUVEMENTS, TYPES, type Mouvement, type Tier, type TypeExercice } from '../domaine/types';
import { PROBLEMES } from '../donnees/sante';
import { FicheExercice } from './Fiche';
import { FAMILLES } from './Profil';

/** Filtres gardés d’une visite à l’autre de l’onglet. */
const filtres = signal<Filtres>({ ...FILTRES_VIDES });
const vue = signal<'liste' | 'tiers'>('liste');

function maj(modif: Partial<Filtres>) {
  filtres.value = { ...filtres.value, ...modif };
}

const PORTEES: { id: Portee; materiel: string; sante: string }[] = [
  { id: 'moi', materiel: 'Le mien', sante: 'La mienne' },
  { id: 'tout', materiel: 'Tout', sante: 'Toute' },
  { id: 'choix', materiel: 'Choisir', sante: 'Choisir' },
];

function basculer<T>(liste: readonly T[], x: T): T[] {
  return liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x];
}

/** Facette à trois choix (spec 007), puis les pastilles du choix précis. */
function Facette(props: {
  titre: string;
  icone: NomIcone;
  cle: 'materiel' | 'sante';
  valeur: Portee;
  onChange: (p: Portee) => void;
  children: ComponentChildren;
}) {
  const { titre, icone, cle, valeur, onChange, children } = props;
  return (
    <div class="facette">
      <div class="facette__tete">
        <span class="facette__titre" id={`facette-${cle}`}>
          <Icone nom={icone} classe="petite" />
          {titre}
        </span>
        <div class="ui-tabs ui-tabs--serre" role="group" aria-labelledby={`facette-${cle}`}>
          {PORTEES.map((p) => (
            <button key={p.id} type="button" class="ui-tabs__trigger" aria-pressed={valeur === p.id} onClick={() => onChange(p.id)}>
              {p[cle]}
            </button>
          ))}
        </div>
      </div>
      {valeur === 'choix' && <div class="facette__choix">{children}</div>}
    </div>
  );
}

function Filtres() {
  const f = filtres.value;
  return (
    <div class="empile">
      <div class="champ-recherche">
        <Icone nom="loupe" />
        <label class="visuellement-cache" for="recherche">
          Rechercher un exercice
        </label>
        <input
          id="recherche"
          class="ui-input"
          type="search"
          placeholder="Rechercher : pompes, dips, rdl…"
          value={f.texte}
          onInput={(e) => maj({ texte: e.currentTarget.value })}
        />
      </div>
      <div class="facettes">
        <Facette titre="Matériel" icone="haltere" cle="materiel" valeur={f.materiel} onChange={(materiel) => maj({ materiel })}>
          {GROUPES_MATERIEL.map((g) => (
            <div key={g.titre} class="puces" role="group" aria-label={g.titre}>
              {g.materiel.map((m) => (
                <button key={m} type="button" class="puce" aria-pressed={f.materielChoisi.includes(m)} onClick={() => maj({ materielChoisi: basculer(f.materielChoisi, m) })}>
                  {LIBELLES_MATERIEL[m]}
                </button>
              ))}
            </div>
          ))}
        </Facette>
        <Facette titre="Santé" icone="coeur" cle="sante" valeur={f.sante} onChange={(sante) => maj({ sante })}>
          {FAMILLES.map((fa) => (
            <div key={fa.id} class="puces" role="group" aria-label={fa.titre}>
              {PROBLEMES.filter((p) => p.famille === fa.id).map((p) => (
                <button key={p.id} type="button" class="puce" aria-pressed={f.santeChoisie.includes(p.id)} onClick={() => maj({ santeChoisie: basculer(f.santeChoisie, p.id) })}>
                  {p.court}
                </button>
              ))}
            </div>
          ))}
        </Facette>
      </div>
      <details class="facette facette--repliable" open={f.muscle !== null}>
        <summary class="facette__titre">
          Muscle : {f.muscle ? LIBELLES_MUSCLE[f.muscle] : 'tous'}
        </summary>
        <div class="facette__choix" id="facette-muscle" aria-label="Muscle">
          <div class="puces" role="group" aria-label="Tous les muscles">
            <button type="button" class="puce" aria-pressed={f.muscle === null} onClick={() => maj({ muscle: null })}>
              Tous
            </button>
          </div>
          {GROUPES_MUSCLES.map((g) => (
            <div key={g.titre} class="puces" role="group" aria-label={g.titre}>
              {g.muscles.map((m) => (
                <button key={m} type="button" class="puce" aria-pressed={f.muscle === m} onClick={() => maj({ muscle: f.muscle === m ? null : m })}>
                  {LIBELLES_MUSCLE[m]}
                </button>
              ))}
            </div>
          ))}
        </div>
      </details>
      <div class="grille-3">
        <div class="ui-field">
          <label class="ui-label" for="filtre-type">
            Type
          </label>
          <select id="filtre-type" class="ui-select" value={f.type ?? ''} onChange={(e) => maj({ type: (e.currentTarget.value || null) as TypeExercice | null })}>
            <option value="">Tous</option>
            {TYPES.map((t) => (
              <option key={t} value={t}>
                {LIBELLES_TYPE[t]}
              </option>
            ))}
          </select>
        </div>
        <div class="ui-field">
          <label class="ui-label" for="filtre-mouvement">
            Mouvement
          </label>
          <select id="filtre-mouvement" class="ui-select" value={f.mouvement ?? ''} onChange={(e) => maj({ mouvement: (e.currentTarget.value || null) as Mouvement | null })}>
            <option value="">Tous</option>
            {MOUVEMENTS.map((m) => (
              <option key={m} value={m}>
                {LIBELLES_MOUVEMENT[m]}
              </option>
            ))}
          </select>
        </div>
        <div class="ui-field">
          <label class="ui-label" for="filtre-niveau">
            Niveau et tier
          </label>
          <select
            id="filtre-niveau"
            class="ui-select"
            value={f.tier ? `t${f.tier}` : f.niveau ? `n${f.niveau}` : ''}
            onChange={(e) => {
              const v = e.currentTarget.value;
              maj({ tier: v.startsWith('t') ? (v.slice(1) as Tier) : null, niveau: v.startsWith('n') ? (Number(v.slice(1)) as 1 | 2 | 3) : null });
            }}
          >
            <option value="">Tous</option>
            <optgroup label="Niveau">
              <option value="n1">Débutant</option>
              <option value="n2">Intermédiaire</option>
              <option value="n3">Avancé</option>
            </optgroup>
            <optgroup label="Tier">
              {ORDRE_TIERS.map((t) => (
                <option key={t} value={`t${t}`}>
                  Tier {t}
                </option>
              ))}
            </optgroup>
          </select>
        </div>
      </div>
    </div>
  );
}

/** Résumé des facettes pour la ligne de compte. */
function resume(f: Filtres): string {
  const p = (x: Portee, n: number, moi: string, tout: string) => (x === 'moi' ? moi : x === 'tout' ? tout : `${n}\u00a0choisi${n > 1 ? 's' : ''}`);
  return ` · matériel\u00a0: ${p(f.materiel, f.materielChoisi.length, 'le mien', 'tout')} · santé\u00a0: ${p(f.sante, f.santeChoisie.length, 'la mienne', 'toute')}`;
}

function modifies(f: Filtres): boolean {
  return JSON.stringify(f) !== JSON.stringify(FILTRES_VIDES);
}

function VueTiers({ liste }: { liste: ReturnType<typeof filtrer> }) {
  const groupes = parTier(liste, contexte.value.notesPerso);
  return (
    <ul class="liste" aria-label="Tier list">
      {[...groupes].map(([tier, exs]) => (
        <li key={tier} class="ligne-tier">
          <span class={`tier tier--${tier}`} aria-label={`Tier ${tier}`}>
            {tier}
          </span>
          <div class="empile" style={{ gap: '6px' }}>
            <span class="ligne__sous">{SENS_TIER[tier]}</span>
            {exs.length ? (
              <div class="puces">
                {exs.map((e) => (
                  <a key={e.id} class="puce" href={ancre.exercice(e.id)}>
                    {e.nom}
                  </a>
                ))}
              </div>
            ) : (
              <span class="ui-note">Aucun exercice.</span>
            )}
          </div>
        </li>
      ))}
    </ul>
  );
}

export function Exercices({ id }: { id: string | undefined }) {
  if (id) {
    const ex = PAR_ID.get(id);
    if (ex) return <FicheExercice ex={ex} />;
  }
  const liste = trier(filtrer(EXERCICES, filtres.value, contexte.value), contexte.value.notesPerso);
  const notes = liste.filter((e) => e.note).length;
  return (
    <section class="vue">
      <header class="entete entete--ligne">
        <div class="entete">
          <h1 tabIndex={-1}>Exercices</h1>
          <p class="ui-note">
            {pluriel(EXERCICES.length, 'exercice')}, notés en tier list : la note favorise la charge en position étirée.{' '}
            <a href="#profil/methode">Méthode</a>
          </p>
        </div>
        <div class="ui-tabs" role="group" aria-label="Affichage">
          <button type="button" class="ui-tabs__trigger" aria-pressed={vue.value === 'liste'} onClick={() => (vue.value = 'liste')}>
            <Icone nom="liste" classe="petite" />
            Liste
          </button>
          <button type="button" class="ui-tabs__trigger" aria-pressed={vue.value === 'tiers'} onClick={() => (vue.value = 'tiers')}>
            <Icone nom="niveaux" classe="petite" />
            Tier list
          </button>
        </div>
      </header>
      <Filtres />
      <p class="ui-note compte" role="status">
        {liste.length === 0
          ? 'Aucun exercice ne correspond.'
          : vue.value === 'tiers'
            ? `${pluriel(notes, 'exercice noté', 'exercices notés')} (l’échauffement, la mobilité et les étirements ne sont pas notés)`
            : pluriel(liste.length, 'exercice')}
        {resume(filtres.value)}
        {modifies(filtres.value) && (
          <>
            {' '}
            <button type="button" class="ui-btn ui-btn--link" onClick={() => (filtres.value = { ...FILTRES_VIDES })}>
              Tout effacer
            </button>
          </>
        )}
        {liste.length === 0 && filtres.value.materiel !== 'tout' && (
          <>
            {' '}
            <button type="button" class="ui-btn ui-btn--link" onClick={() => maj({ materiel: 'tout' })}>
              Voir aussi le matériel que vous n’avez pas
            </button>
          </>
        )}
      </p>
      {vue.value === 'tiers' ? (
        <VueTiers liste={liste} />
      ) : (
        liste.length > 0 && (
          <ul class="liste">
            {liste.map((e) => (
              <li key={e.id}>
                <LigneExercice ex={e} />
              </li>
            ))}
          </ul>
        )
      )}
    </section>
  );
}
