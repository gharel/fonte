import { effect, signal } from '@preact/signals';
import { useEffect } from 'preact/hooks';
import type { ComponentChildren } from 'preact';
import { contexte, EXERCICES, PAR_ID } from '../app/etat';
import { Icone, type NomIcone } from '../app/icones';
import { LigneExercice } from '../app/composants';
import { ancre } from '../app/routage';
import { GROUPES_MUSCLES, LIBELLES_MOUVEMENT, LIBELLES_MUSCLE, LIBELLES_TYPE, SENS_TIER } from '../domaine/libelles';
import { ORDRE_TIERS } from '../domaine/notation';
import { GROUPES_MATERIEL, LIBELLES_MATERIEL } from '../domaine/materiel';
import { filtrer, FILTRES_VIDES, ordonner, ORDRES, parTier, voisins, type Filtres, type Ordre, type Portee } from '../domaine/recherche';
import { pluriel } from '../domaine/texte';
import { MOUVEMENTS, TYPES, type Exercice, type Mouvement, type Tier, type TypeExercice } from '../domaine/types';
import { PROBLEMES } from '../donnees/sante';
import { FicheExercice } from './Fiche';
import { FAMILLES } from './Profil';

/** Filtres, vue et tri gardés d’une visite à l’autre de l’onglet, et pendant la session si la page est rechargée. */
const CLE_FILTRES = 'fonte:filtres-exercices';

interface Garde {
  filtres: Filtres;
  vue: 'liste' | 'tiers';
  ordre: Ordre;
}

function filtresGardes(): Garde {
  try {
    const g = JSON.parse(sessionStorage.getItem(CLE_FILTRES) ?? 'null') as { filtres?: Partial<Filtres>; vue?: string; ordre?: string } | null;
    return {
      filtres: { ...FILTRES_VIDES, ...(g?.filtres ?? {}) },
      vue: g?.vue === 'tiers' ? 'tiers' : 'liste',
      ordre: ORDRES.find((o) => o === g?.ordre) ?? 'note',
    };
  } catch {
    return { filtres: { ...FILTRES_VIDES }, vue: 'liste', ordre: 'note' };
  }
}

const garde: Garde = typeof sessionStorage === 'undefined' ? { filtres: { ...FILTRES_VIDES }, vue: 'liste', ordre: 'note' } : filtresGardes();
const filtres = signal<Filtres>(garde.filtres);
const vue = signal<'liste' | 'tiers'>(garde.vue);
const ordre = signal<Ordre>(garde.ordre);
effect(() => {
  try {
    sessionStorage.setItem(CLE_FILTRES, JSON.stringify({ filtres: filtres.value, vue: vue.value, ordre: ordre.value }));
  } catch {
    // Stockage indisponible : les filtres restent gardés en mémoire.
  }
});

function maj(modif: Partial<Filtres>) {
  filtres.value = { ...filtres.value, ...modif };
}

const PORTEES: { id: Portee; materiel: string; sante: string }[] = [
  { id: 'moi', materiel: 'Le mien', sante: 'La mienne' },
  { id: 'tout', materiel: 'Tout', sante: 'Toute' },
  { id: 'choix', materiel: 'Choisir', sante: 'Choisir' },
];

/** Espace insécable (typographie française) sans caractère invisible dans le source. */
const INS = String.fromCharCode(160);

function basculer<T>(liste: readonly T[], x: T): T[] {
  return liste.includes(x) ? liste.filter((y) => y !== x) : [...liste, x];
}

/** Filtre ouvert (un seul à la fois) et position de son panneau sous la barre. */
const ouvert = signal<{ id: string; gauche: number } | null>(null);

function fermer(rendreFocus = false) {
  const id = ouvert.value?.id;
  ouvert.value = null;
  if (rendreFocus && id) document.getElementById(`pilule-${id}`)?.focus();
}

/** Pilule de filtre et son panneau déroulant (spec 007, barre compacte). */
function Deroulant(props: {
  id: string;
  icone: NomIcone;
  libelle: string;
  valeur: string | null;
  actif: boolean;
  nombre: number;
  rendu: 'pilule' | 'panneau';
  children: ComponentChildren;
}) {
  const { id, icone, libelle, valeur, actif, nombre, rendu, children } = props;
  const est = ouvert.value?.id === id;
  if (rendu === 'panneau') {
    return est ? (
      <div class="panneau-filtre" id={`panneau-${id}`} role="group" aria-label={libelle} style={{ left: `${ouvert.value?.gauche ?? 0}px` }}>
        {children}
        <div class="panneau-filtre__pied">
          <button type="button" class="ui-btn ui-btn--sm" onClick={() => fermer(true)}>
            {nombre === 0 ? 'Fermer' : nombre > 1 ? `Voir les ${nombre}${INS}exercices` : 'Voir l’exercice'}
          </button>
        </div>
      </div>
    ) : null;
  }
  return (
    <button
      type="button"
      id={`pilule-${id}`}
      class={`pilule-filtre${actif ? ' pilule-filtre--actif' : ''}`}
      aria-expanded={est}
      aria-controls={est ? `panneau-${id}` : undefined}
      onClick={(e) => {
        if (est) return fermer();
        const bouton = e.currentTarget;
        const zone = bouton.closest('.zone-filtres') as HTMLElement | null;
        const total = zone?.clientWidth ?? 0;
        const x = bouton.getBoundingClientRect().left - (zone?.getBoundingClientRect().left ?? 0);
        ouvert.value = {
          id,
          gauche: Math.round(Math.max(0, Math.min(x, total - Math.min(total, 440)))),
        };
        bouton.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      }}
    >
      <Icone nom={icone} classe="petite" />
      <span>
        {libelle}
        {valeur && (
          <>
            {`${INS}: `}
            <strong>{valeur}</strong>
          </>
        )}
      </span>
      <Icone nom="bas" classe="petite pilule-filtre__fleche" />
    </button>
  );
}

/** Groupe de pastilles à choix unique ; « Tous » remet à zéro. */
function ChoixUnique<T extends string | number>(props: {
  titre?: string;
  options: readonly { valeur: T | null; libelle: string }[];
  actuel: T | null;
  onChange: (v: T | null) => void;
}) {
  return (
    <div class="empile" style={{ gap: '6px' }}>
      {props.titre && <p class="panneau-filtre__titre">{props.titre}</p>}
      <div class="puces" role="group" aria-label={props.titre ?? 'Choix'}>
        {props.options.map((o) => (
          <button
            key={String(o.valeur)}
            type="button"
            class="puce"
            aria-pressed={props.actuel === o.valeur}
            onClick={() => {
              props.onChange(o.valeur);
              fermer(true);
            }}
          >
            {o.libelle}
          </button>
        ))}
      </div>
    </div>
  );
}

function Portees({ cle, valeur, onChange }: { cle: 'materiel' | 'sante'; valeur: Portee; onChange: (p: Portee) => void }) {
  return (
    <div class="ui-tabs ui-tabs--serre ui-tabs--plein" role="group" aria-label="Portée">
      {PORTEES.map((p) => (
        <button key={p.id} type="button" class="ui-tabs__trigger" aria-pressed={valeur === p.id} onClick={() => onChange(p.id)}>
          {p[cle]}
        </button>
      ))}
    </div>
  );
}

function portee(x: Portee, n: number, moi: string, tout: string): string {
  return x === 'moi' ? moi : x === 'tout' ? tout : n === 0 ? 'à choisir' : `${n}${INS}choisi${n > 1 ? 's' : ''}`;
}

function Filtres({ nombre }: { nombre: number }) {
  const f = filtres.value;
  useEffect(() => {
    if (!ouvert.value) return;
    const dehors = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.('.zone-filtres')) fermer();
    };
    document.addEventListener('pointerdown', dehors);
    return () => {
      document.removeEventListener('pointerdown', dehors);
    };
  }, [ouvert.value?.id]);
  const valeurNiveau = f.tier ? `Tier ${f.tier}` : f.niveau ? (['Débutant', 'Intermédiaire', 'Avancé'][f.niveau - 1] ?? null) : null;
  const deroulants = (rendu: 'pilule' | 'panneau') => (
    <>
      <Deroulant
        id="materiel"
        icone="haltere"
        libelle="Matériel"
        valeur={portee(f.materiel, f.materielChoisi.length, 'le mien', 'tout')}
        actif={f.materiel !== 'moi'}
        nombre={nombre}
        rendu={rendu}
      >
        <Portees
          cle="materiel"
          valeur={f.materiel}
          onChange={(materiel) =>
            maj(materiel === 'choix' && !f.materielChoisi.length ? { materiel, materielChoisi: [...contexte.value.materiel] } : { materiel })
          }
        />
        {f.materiel === 'choix' &&
          GROUPES_MATERIEL.map((g) => (
            <div key={g.titre} class="empile" style={{ gap: '6px' }}>
              <p class="panneau-filtre__titre">{g.titre}</p>
              <div class="puces" role="group" aria-label={g.titre}>
                {g.materiel.map((m) => (
                  <button
                    key={m}
                    type="button"
                    class="puce"
                    aria-pressed={f.materielChoisi.includes(m)}
                    onClick={() => maj({ materielChoisi: basculer(f.materielChoisi, m) })}
                  >
                    {LIBELLES_MATERIEL[m]}
                  </button>
                ))}
              </div>
            </div>
          ))}
      </Deroulant>
      <Deroulant
        id="sante"
        icone="coeur"
        libelle="Santé"
        valeur={portee(f.sante, f.santeChoisie.length, 'la mienne', 'toute')}
        actif={f.sante !== 'moi'}
        nombre={nombre}
        rendu={rendu}
      >
        <Portees
          cle="sante"
          valeur={f.sante}
          onChange={(sante) => maj(sante === 'choix' && !f.santeChoisie.length ? { sante, santeChoisie: contexte.value.sante.map((x) => x.id) } : { sante })}
        />
        {f.sante === 'choix' &&
          FAMILLES.map((fa) => (
            <div key={fa.id} class="empile" style={{ gap: '6px' }}>
              <p class="panneau-filtre__titre">{fa.titre}</p>
              <div class="puces" role="group" aria-label={fa.titre}>
                {PROBLEMES.filter((p) => p.famille === fa.id).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    class="puce"
                    aria-pressed={f.santeChoisie.includes(p.id)}
                    onClick={() => maj({ santeChoisie: basculer(f.santeChoisie, p.id) })}
                  >
                    {p.court}
                  </button>
                ))}
              </div>
            </div>
          ))}
      </Deroulant>
      <Deroulant
        id="muscle"
        icone="cible"
        libelle="Muscle"
        valeur={f.muscle ? LIBELLES_MUSCLE[f.muscle] : null}
        actif={f.muscle !== null}
        nombre={nombre}
        rendu={rendu}
      >
        <ChoixUnique options={[{ valeur: null, libelle: 'Tous les muscles' }]} actuel={f.muscle} onChange={(muscle) => maj({ muscle })} />
        {GROUPES_MUSCLES.map((g) => (
          <ChoixUnique
            key={g.titre}
            titre={g.titre}
            options={g.muscles.map((m) => ({
              valeur: m,
              libelle: LIBELLES_MUSCLE[m],
            }))}
            actuel={f.muscle}
            onChange={(muscle) => maj({ muscle })}
          />
        ))}
      </Deroulant>
      <Deroulant id="type" icone="flamme" libelle="Type" valeur={f.type ? LIBELLES_TYPE[f.type] : null} actif={f.type !== null} nombre={nombre} rendu={rendu}>
        <ChoixUnique
          options={[{ valeur: null, libelle: 'Tous les types' }, ...TYPES.map((t) => ({ valeur: t, libelle: LIBELLES_TYPE[t] }))]}
          actuel={f.type}
          onChange={(type) => maj({ type: type as TypeExercice | null })}
        />
      </Deroulant>
      <Deroulant
        id="mouvement"
        icone="rotation"
        libelle="Mouvement"
        valeur={f.mouvement ? LIBELLES_MOUVEMENT[f.mouvement] : null}
        actif={f.mouvement !== null}
        nombre={nombre}
        rendu={rendu}
      >
        <ChoixUnique
          options={[
            { valeur: null, libelle: 'Tous les mouvements' },
            ...MOUVEMENTS.map((m) => ({
              valeur: m,
              libelle: LIBELLES_MOUVEMENT[m],
            })),
          ]}
          actuel={f.mouvement}
          onChange={(mouvement) => maj({ mouvement: mouvement as Mouvement | null })}
        />
      </Deroulant>
      <Deroulant id="niveau" icone="niveaux" libelle="Niveau" valeur={valeurNiveau} actif={valeurNiveau !== null} nombre={nombre} rendu={rendu}>
        <ChoixUnique
          options={[{ valeur: null, libelle: 'Tous les niveaux' }]}
          actuel={f.tier || f.niveau ? -1 : null}
          onChange={() => maj({ niveau: null, tier: null })}
        />
        <ChoixUnique
          titre="Niveau"
          options={[
            { valeur: 1, libelle: 'Débutant' },
            { valeur: 2, libelle: 'Intermédiaire' },
            { valeur: 3, libelle: 'Avancé' },
          ]}
          actuel={f.tier ? null : f.niveau}
          onChange={(niveau) => maj({ niveau: niveau as 1 | 2 | 3 | null, tier: null })}
        />
        <ChoixUnique
          titre="Tier"
          options={ORDRE_TIERS.map((t) => ({
            valeur: t,
            libelle: `Tier ${t}`,
          }))}
          actuel={f.tier}
          onChange={(tier) => maj({ tier: tier as Tier | null, niveau: null })}
        />
      </Deroulant>
    </>
  );
  return (
    <div class="empile" style={{ gap: '12px' }}>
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
      <div
        class="zone-filtres"
        onKeyDown={(e) => {
          if (e.key === 'Escape' && ouvert.value) fermer(true);
        }}
      >
        <div class="barre-filtres defile-x" role="group" aria-label="Filtres">
          {deroulants('pilule')}
        </div>
        {deroulants('panneau')}
      </div>
    </div>
  );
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

const LIBELLES_ORDRE: Record<Ordre, string> = { note: 'Note', numero: 'Numéro', nom: 'Nom' };

/** Choix du tri de la liste (la tier list garde son ordre). */
function Tri() {
  return (
    <div class="tri" role="group" aria-labelledby="titre-tri">
      <span id="titre-tri" class="ui-note">
        Trier par
      </span>
      <div class="ui-tabs ui-tabs--serre">
        {ORDRES.map((o) => (
          <button key={o} type="button" class="ui-tabs__trigger" aria-pressed={ordre.value === o} onClick={() => (ordre.value = o)}>
            {LIBELLES_ORDRE[o]}
          </button>
        ))}
      </div>
    </div>
  );
}

/** Exercices dans l’ordre où l’écran les montre : liste triée, ou tier list lue de haut en bas. */
function listeAffichee(): Exercice[] {
  const ctx = contexte.value;
  const liste = filtrer(EXERCICES, filtres.value, ctx);
  if (vue.value === 'tiers') return [...parTier(liste, ctx.notesPerso).values()].flat();
  return ordonner(liste, ordre.value, ctx.notesPerso);
}

/** Voisins d’une fiche : ceux de la liste affichée, ou de toute la bibliothèque si la fiche n’y est pas (ouverte d’ailleurs). */
function voisinsDe(id: string) {
  let liste = listeAffichee();
  if (!liste.some((e) => e.id === id)) liste = ordonner(EXERCICES, vue.value === 'tiers' ? 'note' : ordre.value, contexte.value.notesPerso);
  return voisins(liste, id);
}

export function Exercices({ id }: { id: string | undefined }) {
  if (id) {
    const ex = PAR_ID.get(id);
    if (ex) return <FicheExercice key={ex.id} ex={ex} voisins={voisinsDe(ex.id)} />;
  }
  const liste = ordonner(filtrer(EXERCICES, filtres.value, contexte.value), ordre.value, contexte.value.notesPerso);
  const notes = liste.filter((e) => e.note).length;
  return (
    <section class="vue">
      <header class="entete entete--ligne">
        <div class="entete">
          <h1 tabIndex={-1}>Exercices</h1>
          <p class="ui-note">
            {pluriel(EXERCICES.length, 'exercice')}, notés en tier list. <a href="#profil/methode">Méthode</a>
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
      <Filtres nombre={liste.length} />
      <div class="ligne-compte">
        <p class="compte" role="status">
          {liste.length === 0
            ? 'Aucun exercice ne correspond.'
            : vue.value === 'tiers'
              ? `${pluriel(notes, 'exercice noté', 'exercices notés')} (l’échauffement, la mobilité et les étirements ne sont pas notés)`
              : pluriel(liste.length, 'exercice')}
          {liste.length === 0 && filtres.value.materiel !== 'tout' && (
            <>
              {' '}
              <button type="button" class="ui-btn ui-btn--link" onClick={() => maj({ materiel: 'tout' })}>
                Voir aussi le matériel que vous n’avez pas
              </button>
            </>
          )}
        </p>
        <div class="ligne-compte__actions">
          {vue.value === 'liste' && liste.length > 1 && <Tri />}
          {modifies(filtres.value) && (
            <button type="button" class="ui-btn ui-btn--ghost ui-btn--sm" onClick={() => (filtres.value = { ...FILTRES_VIDES })}>
              <Icone nom="croix" classe="petite" />
              Tout effacer
            </button>
          )}
        </div>
      </div>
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
