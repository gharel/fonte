import { signal } from '@preact/signals';
import { contexte, EXERCICES, PAR_ID } from '../app/etat';
import { Icone } from '../app/icones';
import { LigneExercice } from '../app/composants';
import { ancre } from '../app/routage';
import { GROUPES_MUSCLES, LIBELLES_MOUVEMENT, LIBELLES_MUSCLE, LIBELLES_TYPE, SENS_TIER } from '../domaine/libelles';
import { ORDRE_TIERS } from '../domaine/notation';
import { filtrer, FILTRES_VIDES, parTier, trier, type Filtres } from '../domaine/recherche';
import { pluriel } from '../domaine/texte';
import { MOUVEMENTS, TYPES, type Mouvement, type Muscle, type Tier, type TypeExercice } from '../domaine/types';
import { FicheExercice } from './Fiche';

/** Filtres gardés d’une visite à l’autre de l’onglet. */
const filtres = signal<Filtres>({ ...FILTRES_VIDES });
const vue = signal<'liste' | 'tiers'>('liste');

function maj(modif: Partial<Filtres>) {
  filtres.value = { ...filtres.value, ...modif };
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
      <div class="puces" role="group" aria-label="Filtres rapides">
        <button type="button" class="puce" aria-pressed={f.monMateriel} onClick={() => maj({ monMateriel: !f.monMateriel })}>
          <Icone nom="haltere" classe="petite" />
          Mon matériel
        </button>
        <button type="button" class="puce" aria-pressed={f.compatibleSante} onClick={() => maj({ compatibleSante: !f.compatibleSante })}>
          <Icone nom="coeur" classe="petite" />
          Compatible avec ma santé
        </button>
      </div>
      <div class="grille-2 large">
        <div class="ui-field">
          <label class="ui-label" for="filtre-muscle">
            Muscle
          </label>
          <select id="filtre-muscle" class="ui-select" value={f.muscle ?? ''} onChange={(e) => maj({ muscle: (e.currentTarget.value || null) as Muscle | null })}>
            <option value="">Tous</option>
            {GROUPES_MUSCLES.map((g) => (
              <optgroup key={g.titre} label={g.titre}>
                {g.muscles.map((m) => (
                  <option key={m} value={m}>
                    {LIBELLES_MUSCLE[m]}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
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
      <p class="ui-note" role="status">
        {liste.length === 0
          ? 'Aucun exercice ne correspond.'
          : vue.value === 'tiers'
            ? `${pluriel(notes, 'exercice noté', 'exercices notés')} (l’échauffement, la mobilité et les étirements ne sont pas notés).`
            : pluriel(liste.length, 'exercice')}
        {liste.length === 0 && filtres.value.monMateriel && (
          <>
            {' '}
            <button type="button" class="ui-btn ui-btn--link" onClick={() => maj({ monMateriel: false })}>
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
