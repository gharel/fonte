// Section « Mannequin de pose » de la fiche (spec 012) : le mannequin qui guide la photo, retouchable. Les données
// (121 mannequins) et l’éditeur se chargent à la demande, pour garder le démarrage léger.
import type { ComponentType } from 'preact';
import { useEffect, useState } from 'preact/hooks';
import { debout, type Mannequin } from '../domaine/mannequin';
import type { Exercice } from '../domaine/types';
import { enregistrerMannequin, mannequins } from './etat';
import { Icone } from './icones';
import { annoncer } from './annonces';
import { DessinMannequin } from './Mannequin';

type Editeur = ComponentType<{
  depart: Mannequin;
  nom: string;
  retouche: boolean;
  onEnregistrer: (m: Mannequin) => void;
  onAnnuler: () => void;
  onOrigine: (() => void) | null;
}>;

let origines: Record<string, Mannequin> | null = null;
const chargerOrigines = async () => (origines ??= (await import('../donnees/mannequins.json')).default as unknown as Record<string, Mannequin>);
let EditeurCharge: Editeur | null = null;

export function SectionMannequin({ ex }: { ex: Exercice }) {
  const [, forcer] = useState(0);
  const [edition, setEdition] = useState(false);
  useEffect(() => {
    if (!origines) void chargerOrigines().then(() => forcer((n) => n + 1));
  }, []);
  const ouvrir = async () => {
    EditeurCharge ??= (await import('./EditeurMannequin')).default as Editeur;
    setEdition(true);
  };
  const retouche = mannequins.value.get(ex.id);
  const origine = origines?.[ex.id];
  const actuel = retouche?.mannequin ?? origine;
  if (!origines) return null;
  return (
    <section class="carte" aria-labelledby="titre-mannequin">
      <h2 id="titre-mannequin">Mannequin de pose</h2>
      {edition && EditeurCharge ? (
        <EditeurCharge
          depart={actuel ?? debout()}
          nom={ex.nom}
          retouche={!!retouche}
          onEnregistrer={(m) => {
            void enregistrerMannequin(ex.id, m).then(() => annoncer('Mannequin enregistré.'));
            setEdition(false);
          }}
          onAnnuler={() => setEdition(false)}
          onOrigine={() => {
            void enregistrerMannequin(ex.id, null).then(() => annoncer(origine ? 'Mannequin d’origine rétabli.' : 'Mannequin retiré.'));
            setEdition(false);
          }}
        />
      ) : (
        <>
          {actuel ? (
            <figure class="mannequin-figure">
              <DessinMannequin m={actuel} titre={`Mannequin de pose : ${ex.nom}`} />
              <figcaption class="ui-note">{retouche ? 'Retouché sur cet appareil. ' : ''}Sert de référence pour générer la photo de l’exercice.</figcaption>
            </figure>
          ) : (
            <p class="ui-note">Pas encore de mannequin pour cet exercice. Créez-en un pour guider sa photo.</p>
          )}
          <div class="actions">
            {retouche && <span class="etiquette">Retouché</span>}
            <button type="button" class="ui-btn ui-btn--outline" onClick={() => void ouvrir()}>
              <Icone nom="crayon" />
              {actuel ? 'Retoucher le mannequin' : 'Créer un mannequin'}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
