// Carte du corps (face et dos) : silhouettes de react-native-body-highlighter (licence MIT, © 2022 ELABBASSI Hicham).
import carte from '../donnees/carte-musculaire.json';
import { LIBELLES_MUSCLE } from '../domaine/libelles';
import { nombre } from '../domaine/texte';
import type { Muscle } from '../domaine/types';
import { profil } from './etat';

type Vue = 'face' | 'dos';
interface Partie {
  slug: string;
  d: string[];
}
const VUES = carte.vues as Record<'face' | 'dos' | 'faceF' | 'dosF', { parties: Partie[]; viewBox: string }>;

/** Muscles de Fonte vers les zones du dessin. */
const ZONES: Record<Muscle, [Vue, string][]> = {
  pectoraux: [['face', 'chest']],
  'deltoide-anterieur': [['face', 'deltoids']],
  'deltoide-lateral': [['face', 'deltoids'], ['dos', 'deltoids']],
  'deltoide-posterieur': [['dos', 'deltoids']],
  coiffe: [['dos', 'deltoids']],
  biceps: [['face', 'biceps']],
  triceps: [['face', 'triceps'], ['dos', 'triceps']],
  'avant-bras': [['face', 'forearm'], ['dos', 'forearm']],
  trapezes: [['face', 'trapezius'], ['dos', 'trapezius']],
  'grand-dorsal': [['dos', 'upper-back']],
  'haut-du-dos': [['dos', 'upper-back']],
  lombaires: [['dos', 'lower-back']],
  abdominaux: [['face', 'abs']],
  obliques: [['face', 'obliques']],
  fessiers: [['dos', 'gluteal']],
  'moyen-fessier': [['dos', 'gluteal']],
  quadriceps: [['face', 'quadriceps']],
  'ischio-jambiers': [['dos', 'hamstring']],
  adducteurs: [['face', 'adductors'], ['dos', 'adductors']],
  'flechisseurs-hanche': [['face', 'quadriceps']], // Pas de zone propre dans le dessin : le haut de la cuisse.
  mollets: [['face', 'calves'], ['dos', 'calves']],
  tibial: [['face', 'tibialis']],
  cou: [['face', 'neck'], ['dos', 'neck']],
};

function zonesDe(muscles: readonly Muscle[], vue: Vue): Set<string> {
  const s = new Set<string>();
  for (const m of muscles) for (const [v, slug] of ZONES[m]) if (v === vue) s.add(slug);
  return s;
}

function Silhouette({ vue, classe, intensite }: { vue: Vue; classe: (slug: string) => string; intensite?: (slug: string) => number | undefined }) {
  const femme = profil.value.reglages.silhouette === 'femme';
  const v = VUES[femme ? (vue === 'face' ? 'faceF' : 'dosF') : vue];
  return (
    <figure>
      <svg viewBox={v.viewBox} aria-hidden="true" focusable="false">
        {v.parties
          .filter((p) => p.slug !== 'hair')
          .map((p) => {
            const i = intensite?.(p.slug);
            const style = i !== undefined ? { fill: `color-mix(in oklab, var(--primary) ${Math.round(15 + i * 85)}%, var(--carte-silhouette))`, stroke: 'var(--carte-contour)' } : undefined;
            return p.d.map((d, k) => <path key={`${p.slug}-${k}`} d={d} class={i === undefined ? classe(p.slug) : ''} style={style} />);
          })}
      </svg>
      <figcaption>{vue === 'face' ? 'Face' : 'Dos'}</figcaption>
    </figure>
  );
}

/** Muscles principaux et secondaires d’un exercice. Texte de remplacement : la liste des muscles. */
export function CarteMuscles({ principaux, secondaires }: { principaux: readonly Muscle[]; secondaires: readonly Muscle[] }) {
  const classe = (vue: Vue) => {
    const p = zonesDe(principaux, vue);
    const s = zonesDe(secondaires, vue);
    return (slug: string) => (p.has(slug) ? 'principal' : s.has(slug) ? 'secondaire' : '');
  };
  return (
    <div class="empile">
      <div class="corps" role="img" aria-label={`Muscles principaux : ${principaux.map((m) => LIBELLES_MUSCLE[m]).join(', ') || 'aucun'}. Secondaires : ${secondaires.map((m) => LIBELLES_MUSCLE[m]).join(', ') || 'aucun'}.`}>
        <Silhouette vue="face" classe={classe('face')} />
        <Silhouette vue="dos" classe={classe('dos')} />
      </div>
      <ul class="legende">
        <li>
          <i style={{ background: 'var(--carte-principal)' }} />
          Principaux
        </li>
        <li>
          <i style={{ background: 'var(--carte-secondaire)' }} />
          Secondaires
        </li>
      </ul>
    </div>
  );
}

/** Volume par muscle : intensité de la couleur de marque ; les chiffres sont toujours écrits à côté. */
export function CarteVolume({ volume }: { volume: ReadonlyMap<Muscle, number> }) {
  const max = Math.max(1, ...volume.values());
  const intensite = (vue: Vue) => (slug: string) => {
    let v = 0;
    for (const [m, n] of volume) if (ZONES[m].some(([vv, s]) => vv === vue && s === slug)) v = Math.max(v, n);
    return v > 0 ? v / max : undefined;
  };
  const resume = [...volume].filter(([, n]) => n > 0).map(([m, n]) => `${LIBELLES_MUSCLE[m]} ${nombre(n)}`).join(', ');
  return (
    <div class="corps" role="img" aria-label={`Séries par muscle : ${resume || 'aucune'}.`}>
      <Silhouette vue="face" classe={() => ''} intensite={intensite('face')} />
      <Silhouette vue="dos" classe={() => ''} intensite={intensite('dos')} />
    </div>
  );
}
