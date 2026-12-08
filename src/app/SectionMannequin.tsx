// Section « Mannequin de pose » de la fiche (spec 012) : le mannequin qui guide la photo, retouchable. Les données
// (121 mannequins) et l’éditeur se chargent à la demande, pour garder le démarrage léger.
import type { ComponentType } from 'preact';
import { useEffect, useRef, useState } from 'preact/hooks';
import { debout, memeMannequin, type Mannequin } from '../domaine/mannequin';
import type { Exercice } from '../domaine/types';
import { enregistrerMannequin, mannequins } from './etat';
import type { ProprietesEditeur } from './EditeurMannequin';
import { Icone } from './icones';
import { annoncer } from './annonces';
import { DessinMannequin } from './Mannequin';

type Editeur = ComponentType<ProprietesEditeur>;

let origines: Record<string, Mannequin> | null = null;
const chargerOrigines = async () => (origines ??= (await import('../donnees/mannequins.json')).default as unknown as Record<string, Mannequin>);
let EditeurCharge: Editeur | null = null;

export function SectionMannequin({ ex }: { ex: Exercice }) {
  const [, forcer] = useState(0);
  /** Mannequin de départ de l’éditeur ouvert, ou null quand il est fermé. */
  const [edition, setEdition] = useState<Mannequin | null>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const rendreFocus = useRef(false);
  const exCourant = useRef(ex.id);
  exCourant.current = ex.id;
  useEffect(() => {
    if (!origines) void chargerOrigines().then(() => forcer((n) => n + 1));
  }, []);
  useEffect(() => setEdition(null), [ex.id]);
  // Fermeture : le focus revient sur « Retoucher le mannequin ».
  useEffect(() => {
    if (edition || !rendreFocus.current) return;
    rendreFocus.current = false;
    bouton.current?.focus();
  }, [edition]);

  const retouche = mannequins.value.get(ex.id);
  const origine = origines?.[ex.id];
  const actuel = retouche?.mannequin ?? origine;
  const ouvrir = async (depuis: Mannequin) => {
    EditeurCharge ??= (await import('./EditeurMannequin')).default as Editeur;
    setEdition(depuis);
  };
  const fermer = () => {
    rendreFocus.current = true;
    setEdition(null);
  };
  if (!origines) return null;
  const id = ex.id;
  return (
    <section class="carte" aria-labelledby="titre-mannequin">
      <h2 id="titre-mannequin">Mannequin de pose</h2>
      {edition && EditeurCharge ? (
        <EditeurCharge
          depart={edition}
          reference={actuel ?? null}
          nom={ex.nom}
          retouche={!!retouche}
          onEnregistrer={(m) => {
            // Revenu à l’origine : la retouche est retirée plutôt que gardée en double.
            if (origine && memeMannequin(m, origine)) {
              void enregistrerMannequin(id, null).then(() => annoncer('Identique au mannequin d’origine : retouche retirée.'));
            } else void enregistrerMannequin(id, m).then(() => annoncer('Mannequin enregistré.'));
            fermer();
          }}
          onAnnuler={(m, change) => {
            fermer();
            if (change) annoncer('Retouches abandonnées.', { libelle: 'Rétablir', faire: () => (exCourant.current === id ? ouvrir(m) : undefined) });
          }}
          onOrigine={() => {
            const ancien = retouche?.mannequin;
            void enregistrerMannequin(id, null).then(() =>
              annoncer(origine ? 'Mannequin d’origine rétabli.' : 'Mannequin retiré.', ancien ? { libelle: 'Annuler', faire: () => enregistrerMannequin(id, ancien) } : undefined),
            );
            fermer();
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
            <button ref={bouton} type="button" class="ui-btn ui-btn--outline" onClick={() => void ouvrir(actuel ?? debout())}>
              <Icone nom="crayon" />
              {actuel ? 'Retoucher le mannequin' : 'Créer un mannequin'}
            </button>
          </div>
        </>
      )}
    </section>
  );
}
