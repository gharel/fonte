# Report des mannequins retouchés dans l'appli (spec 012) : l'export de Profil, Mannequins retouchés, rejoint
# retouches.json, lu en dernier par poses.py. Les retouches deviennent les mannequins d'origine de l'appli (après
# exporter_mannequins.py) et les références des photos (generer.py) ; plus rien à recopier à la main dans poses.py.
# python outils/photos/reporter_retouches.py fonte-mannequins-AAAA-MM-JJ.json [id ...]   (sans id : tout le fichier)
# python outils/photos/reporter_retouches.py --retirer id [...]                         (rend la pose de poses.py)
import json
import sys
from pathlib import Path

ICI = Path(__file__).parent
FICHIER = ICI / 'retouches.json'
CLES = ('vue', 'avant', 'regard', 'articulations', 'objets', 'ordre', 'largeur')


def lire() -> dict[str, dict]:
    return json.loads(FICHIER.read_text(encoding='utf-8')) if FICHIER.exists() else {}


def ecrire(d: dict[str, dict]) -> None:
    FICHIER.write_text(json.dumps(dict(sorted(d.items())), ensure_ascii=False, indent=1) + '\n', encoding='utf-8', newline='\n')


def nettoyer(m: dict) -> dict:
    """Garde les champs du format de l'appli, dans un ordre stable ; refuse un mannequin incomplet."""
    if not isinstance(m.get('articulations'), dict) or not isinstance(m.get('objets'), list) or not isinstance(m.get('ordre'), list):
        raise ValueError('mannequin incomplet')
    if m.get('vue') not in ('profil', 'face', 'trois-quarts', 'dessus') or m.get('avant') not in (1, -1):
        raise ValueError('vue ou côté du ventre inconnu')
    return {k: m[k] for k in CLES if k in m}


if __name__ == '__main__':
    sys.path.insert(0, str(ICI))
    args = sys.argv[1:]
    d = lire()
    if args[:1] == ['--retirer']:
        for id_ in args[1:]:
            print(f"{id_} : {'retiré' if d.pop(id_, None) else 'absent'}")
        ecrire(d)
        raise SystemExit(0)
    if not args:
        raise SystemExit(__doc__ or 'usage : reporter_retouches.py fichier.json [id ...]')
    from mannequin import retouches  # noqa: E402

    recus = retouches(args[0])
    ids = args[1:] or sorted(recus)
    for id_ in ids:
        if id_ not in recus:
            raise SystemExit(f'{id_} : absent du fichier')
        d[id_] = nettoyer(recus[id_])
        print(f'{id_} : reporté')
    ecrire(d)
    print(f'{len(ids)} mannequin(s) reporté(s) dans {FICHIER.name} ; lancer exporter_mannequins.py puis npm test.')
