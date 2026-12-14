# Mannequins de pose dans l'appli (spec 012) : écrit src/donnees/mannequins.json depuis poses.py, pour les afficher et
# les retoucher dans la fiche de l'exercice. À relancer après chaque changement de poses.py ou des lots.
# python outils/photos/exporter_mannequins.py
import json
import sys
from pathlib import Path

ICI = Path(__file__).parent
sys.path.insert(0, str(ICI))
from poses import POSES  # noqa: E402

SORTIE = ICI.parent.parent / 'src' / 'donnees' / 'mannequins.json'
# Exercices retirés de la bibliothèque (spec 013) : leurs poses restent ici, mais ne vont plus dans l'appli.
RETIRES = set(json.loads((ICI / 'retires' / 'ids.json').read_text(encoding='utf-8')))

# Côté du ventre, quand les membres tendus ne le disent pas (vu une à une sur la planche du 8 décembre 2026) :
# +1 = à droite du sens bassin vers épaules (debout, regard vers la droite de l'image), -1 = de l'autre côté.
AVANT: dict[str, int] = {'extension-dos-banc': 1, 'hollow-body': -1, 'hanches-90-90': 1,
                         'etirement-fessiers-figure-4': -1, 'etirement-ischio-jambiers': -1}


def _avant(j: dict) -> int:
    """Côté du ventre : les pieds pointent devant, les coudes plient vers l'avant, les genoux vers l'arrière."""
    def v(a, b):
        return (j[b][0] - j[a][0], j[b][1] - j[a][1])

    def croix(u, w):
        return u[0] * w[1] - u[1] * w[0]

    def unite(u):
        n = (u[0] ** 2 + u[1] ** 2) ** 0.5 or 1
        return (u[0] / n, u[1] / n)

    score = 0.0
    for c in 'pl':
        score += croix(unite(v(f'cheville_{c}', f'pied_{c}')), unite(v(f'genou_{c}', f'cheville_{c}')))
        score += croix(unite(v(f'coude_{c}', f'poignet_{c}')), unite(v(j.get(f'epaule_{c}') and f'epaule_{c}' or 'epaule', f'coude_{c}')))
        score -= croix(unite(v(f'genou_{c}', f'cheville_{c}')), unite(v(j.get(f'hanche_{c}') and f'hanche_{c}' or 'hanche', f'genou_{c}')))
    if abs(score) > 0.3:
        # Ventre côté rot-90 du tibia, soit rot+90 du tronc (bassin vers épaules) quand le corps est droit.
        return 1 if score > 0 else -1
    return 1


def exporter() -> dict:
    sortie = {}
    for id_, p in sorted(POSES.items()):
        if id_ in RETIRES:
            continue
        if 'objets' in p:  # retouche reportée (reporter_retouches.py) : déjà au format de l'appli
            sortie[id_] = p
            continue
        j = {k: [round(x), round(y)] for k, (x, y) in p['articulations'].items()}
        objets = [[a[0], *[list(map(list, x)) if isinstance(x, (list, tuple)) and x and isinstance(x[0], (list, tuple)) else x for x in a[1:]]]
                  for a in p.get('derriere', []) + p.get('devant', [])]
        nd = len(p.get('derriere', []))
        ordre = p.get('ordre') or [f'o:{i}' for i in range(nd)] + ['bras_l', 'jambe_l', 'buste', 'jambe_p', 'bras_p'] + [f'o:{i}' for i in range(nd, len(objets))]
        m = {'vue': p.get('vue', 'profil'), 'avant': AVANT.get(id_, _avant(p['articulations'])), 'articulations': j, 'objets': objets, 'ordre': ordre}
        if 'largeur' in p:
            m['largeur'] = p['largeur']
        if p.get('sol'):
            m['sol'] = True
        sortie[id_] = m
    return sortie


if __name__ == '__main__':
    d = exporter()
    SORTIE.write_text(json.dumps(d, ensure_ascii=False, separators=(',', ':')) + '\n', encoding='utf-8', newline='')
    print(f'{len(d)} mannequins -> {SORTIE}')
