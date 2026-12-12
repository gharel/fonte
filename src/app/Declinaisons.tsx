// Variantes d’un exercice (déclinaisons, spec 013) : une ligne repliable par variante, avec ses consignes.
import { faisable, texteMateriel } from '../domaine/materiel';
import type { Declinaison, Materiel } from '../domaine/types';

export function ListeDeclinaisons({ declinaisons, possede }: { declinaisons: readonly Declinaison[]; possede: ReadonlySet<Materiel> }) {
  return (
    <>
      {declinaisons.map((d) => (
        <details key={d.id} class="declinaison">
          <summary>
            <span class="declinaison__nom">{d.nom}</span>
            <span class="ui-note">
              {d.materiel.map(texteMateriel).join(' ou ')}
              {faisable(d, possede) ? '' : ' · matériel à prévoir'}
            </span>
          </summary>
          <ol class="consignes">
            {d.consignes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ol>
        </details>
      ))}
    </>
  );
}
