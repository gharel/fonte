import { useState } from 'preact/hooks';
import { filtrer, FILTRES_VIDES, trier } from '../domaine/recherche';
import { alternatives } from '../domaine/remplacements';
import { nombre } from '../domaine/texte';
import type { Exercice, TypeExercice } from '../domaine/types';
import { PastilleSante, PastilleTier, sousTitre } from './composants';
import { Dialogue } from './Dialogue';
import { contexte, EXERCICES, profil } from './etat';
import { Icone } from './icones';
import { avisSante } from '../domaine/sante';
import { notation } from '../domaine/notation';

function Ligne({ ex, onChoisir, note }: { ex: Exercice; onChoisir: (id: string) => void; note?: string }) {
  const n = notation(ex, contexte.value.notesPerso.get(ex.id));
  const sante = avisSante(ex, profil.value.sante).niveau;
  return (
    <li>
      <button type="button" class="ligne" onClick={() => onChoisir(ex.id)}>
        <PastilleTier tier={n?.tier ?? null} titre={n ? `Tier ${n.tier}, ${nombre(n.score)} sur 10` : undefined} />
        <span class="ligne__texte">
          <span class="ligne__titre">{ex.nom}</span>
          <span class="ligne__sous">{note ?? sousTitre(ex)}</span>
          {sante && <PastilleSante niveau={sante} />}
        </span>
        <Icone nom="plus" />
      </button>
    </li>
  );
}

/** Choisir un exercice à ajouter : recherche dans la bibliothèque, matériel possédé par défaut. */
export function ChoixExercice({ titre, onChoisir, onFermer, types }: { titre: string; onChoisir: (id: string) => void; onFermer: () => void; types?: TypeExercice[] }) {
  const [texte, setTexte] = useState('');
  const [tout, setTout] = useState(false);
  const liste = trier(
    filtrer(EXERCICES, { ...FILTRES_VIDES, texte, monMateriel: !tout, sante: 'tout' }, contexte.value).filter((e) => !types || types.includes(e.type)),
    contexte.value.notesPerso,
  ).slice(0, 80);
  return (
    <Dialogue id="titre-choix-exercice" titre={titre} onFermer={onFermer}>
      <div class="champ-recherche">
        <Icone nom="loupe" />
        <label class="visuellement-cache" for="choix-recherche">
          Rechercher
        </label>
        <input id="choix-recherche" class="ui-input" type="search" placeholder="Rechercher un exercice" value={texte} onInput={(e) => setTexte(e.currentTarget.value)} />
      </div>
      <label class="case">
        <input type="checkbox" checked={!tout} onChange={(e) => setTout(!e.currentTarget.checked)} />
        Seulement avec mon matériel
      </label>
      {liste.length === 0 ? (
        <p class="ui-note">Aucun exercice ne correspond.</p>
      ) : (
        <ul class="liste">
          {liste.map((e) => (
            <Ligne key={e.id} ex={e} onChoisir={onChoisir} />
          ))}
        </ul>
      )}
    </Dialogue>
  );
}

/** Remplacer un exercice : alternatives compatibles (matériel, santé), même mouvement puis meilleure note. */
export function ChoixRemplacement({ ex, onChoisir, onFermer }: { ex: Exercice; onChoisir: (id: string) => void; onFermer: () => void }) {
  const alt = alternatives(ex, EXERCICES, contexte.value).slice(0, 25);
  return (
    <Dialogue id="titre-remplacement" surtitre={`Remplacer « ${ex.nom} »`} titre="Alternatives" onFermer={onFermer}>
      <p class="ui-note">Même muscle cible, avec votre matériel et compatibles avec votre santé : le même mouvement d’abord, puis la meilleure note.</p>
      {alt.length === 0 ? (
        <p class="ui-note">Aucune alternative avec votre matériel.</p>
      ) : (
        <ul class="liste">
          {alt.map((a) => (
            <Ligne key={a.exercice.id} ex={a.exercice} onChoisir={onChoisir} note={`${a.memeMouvement ? 'Même mouvement' : 'Autre mouvement'} · ${sousTitre(a.exercice)}`} />
          ))}
        </ul>
      )}
    </Dialogue>
  );
}
