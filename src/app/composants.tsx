// Composants communs : tier, pastilles santé, barres, lignes d’exercice, encarts santé, sources.
import type { ComponentChildren } from 'preact';
import { SOURCES } from '../donnees/sources';
import { MENTION_SANTE, type NiveauSante } from '../donnees/sante';
import { LIBELLES_MUSCLE, LIBELLES_TYPE } from '../domaine/libelles';
import { texteMateriel } from '../domaine/materiel';
import { notation } from '../domaine/notation';
import { avisSante, LIBELLES_NIVEAU, type AvisSante } from '../domaine/sante';
import { nombre } from '../domaine/texte';
import type { Exercice, Tier } from '../domaine/types';
import { contexte, profil } from './etat';
import { Icone, type NomIcone } from './icones';
import { ancre } from './routage';

export function PastilleTier({ tier, grand = false, titre }: { tier: Tier | null; grand?: boolean; titre?: string | undefined }) {
  if (!tier)
    return (
      <span class={`tier tier--vide${grand ? ' tier--lg' : ''}`} title="Non noté" aria-label="Non noté">
        –
      </span>
    );
  const t = titre ?? `Tier ${tier}`;
  return (
    <span class={`tier tier--${tier}${grand ? ' tier--lg' : ''}`} title={t} aria-label={t}>
      {tier}
    </span>
  );
}

const ICONES_NIVEAU: Record<NiveauSante, NomIcone> = { privilegier: 'valide', adapter: 'alerte', eviter: 'interdit' };

export function PastilleSante({ niveau }: { niveau: NiveauSante }) {
  return (
    <span class={`sante sante--${niveau}`}>
      <Icone nom={ICONES_NIVEAU[niveau]} classe="petite" />
      {LIBELLES_NIVEAU[niveau]}
    </span>
  );
}

export function Retour({ href, children }: { href: string; children: ComponentChildren }) {
  return (
    <a class="retour" href={href}>
      <Icone nom="gauche" />
      {children}
    </a>
  );
}

export function BarreDonnee({
  libelle,
  valeur,
  max,
  texte,
  reperes = [],
}: {
  libelle: ComponentChildren;
  valeur: number;
  max: number;
  texte: string;
  reperes?: number[];
}) {
  const pct = (v: number) => `${Math.max(0, Math.min(100, (v / max) * 100))}%`;
  return (
    <li class="barre-donnee">
      <span>{libelle}</span>
      <span class="chiffres attenue">{texte}</span>
      <span class="barre-donnee__piste" aria-hidden="true">
        <span class="barre-donnee__plein" style={{ width: pct(valeur) }} />
        {reperes.map((r) => (
          <span key={r} class="barre-donnee__repere" style={{ left: pct(r) }} />
        ))}
      </span>
    </li>
  );
}

/** Sous-titre d’une ligne d’exercice : muscles principaux et matériel le plus simple. */
export function sousTitre(ex: Exercice): string {
  const muscles = ex.muscles.principaux.slice(0, 2).map((m) => LIBELLES_MUSCLE[m]);
  const type = ex.type === 'force' || ex.type === 'gainage' ? '' : `${LIBELLES_TYPE[ex.type]} · `;
  const combo = ex.materiel[0] ?? [];
  return `${type}${muscles.join(', ') || 'Corps entier'} · ${texteMateriel(combo)}`;
}

/** Une ligne de liste : tier, nom, muscles et matériel, avis santé. */
export function LigneExercice({ ex, href, apres }: { ex: Exercice; href?: string; apres?: ComponentChildren }) {
  const n = notation(ex, contexte.value.notesPerso.get(ex.id));
  const sante = avisSante(ex, profil.value.sante);
  return (
    <a class="ligne" href={href ?? ancre.exercice(ex.id)}>
      <PastilleTier tier={n?.tier ?? null} titre={n ? `Tier ${n.tier}, ${nombre(n.score)} sur 10` : undefined} />
      <span class="ligne__texte">
        <span class="ligne__titre">{ex.nom}</span>
        <span class="ligne__sous">{sousTitre(ex)}</span>
        {sante.niveau && <PastilleSante niveau={sante.niveau} />}
      </span>
      {apres}
      <Icone nom="droite" />
    </a>
  );
}

/** Encarts santé d’un exercice pour les problèmes déclarés. */
export function EncartsSante({ avis, compact = false }: { avis: AvisSante; compact?: boolean }) {
  if (avis.avis.length === 0) return null;
  return (
    <div class="empile">
      {avis.avis.map((a) => (
        <div key={a.probleme.id} class={`encart encart--${a.niveau}`}>
          <Icone nom={ICONES_NIVEAU[a.niveau]} />
          <div>
            <strong>
              {a.probleme.court} : {LIBELLES_NIVEAU[a.niveau].toLowerCase()}
            </strong>
            {(compact ? a.textes.slice(0, 1) : a.textes).map((t) => (
              <span key={t}>{t}</span>
            ))}
            {!compact && <a href={ancre.sante(a.probleme.id)}>Fiche « {a.probleme.court} »</a>}
          </div>
        </div>
      ))}
      {!compact && <MentionSante />}
    </div>
  );
}

export function MentionSante() {
  return (
    <p class="mention">
      <Icone nom="info" classe="petite" />
      {MENTION_SANTE}
    </p>
  );
}

/** Renvois vers les sources : [12b] [A8]. */
export function Refs({ cles }: { cles: readonly string[] }) {
  if (cles.length === 0) return null;
  return (
    <>
      {cles.map((c) => (
        <a key={c} class="ref" href={`#profil/sources`} title={SOURCES[c] ?? c}>
          [{c}]
        </a>
      ))}
    </>
  );
}

export function ListeSources({ cles }: { cles: readonly string[] }) {
  if (cles.length === 0) return null;
  return (
    <ul class="sources">
      {cles.map((c) => (
        <li key={c}>
          <span class="cle">{c}</span>
          <span>{SOURCES[c] ?? 'Source inconnue'}</span>
        </li>
      ))}
    </ul>
  );
}

/** Interrupteur du socle (case à cocher stylée), avec son libellé. */
export function Interrupteur({
  id,
  libelle,
  aide,
  coche,
  onChange,
}: {
  id: string;
  libelle: string;
  aide?: string;
  coche: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <div class="reglage">
      <label for={id}>
        {libelle}
        {aide && <small>{aide}</small>}
      </label>
      <input id={id} type="checkbox" role="switch" class="ui-switch" checked={coche} onChange={(e) => onChange(e.currentTarget.checked)} />
    </div>
  );
}

/** Champ numérique avec −/+ (séries, secondes…). */
export function Compteur({
  valeur,
  min,
  max,
  pas = 1,
  libelle,
  onChange,
  format = (v) => String(v),
}: {
  valeur: number;
  min: number;
  max: number;
  pas?: number;
  libelle: string;
  onChange: (v: number) => void;
  format?: (v: number) => string;
}) {
  const borne = (v: number) => Math.max(min, Math.min(max, Math.round(v * 100) / 100));
  return (
    <span class="compteur" role="group" aria-label={libelle}>
      <button type="button" aria-label={`${libelle} : moins`} disabled={valeur <= min} onClick={() => onChange(borne(valeur - pas))}>
        <Icone nom="moins" classe="petite" />
      </button>
      <output aria-live="polite">{format(valeur)}</output>
      <button type="button" aria-label={`${libelle} : plus`} disabled={valeur >= max} onClick={() => onChange(borne(valeur + pas))}>
        <Icone nom="plus" classe="petite" />
      </button>
    </span>
  );
}
