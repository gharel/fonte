# Photos des exercices (spec 006, ADR 0005) : génère les candidates manquantes dans brut/<id>-<graine>.png.
# python outils/photos/generer.py [graine ...] [--ids id1,id2] [--retouches fichier.json] ; Invoke doit écouter sur 127.0.0.1:9191.
# --retouches : mannequins retouchés dans l’appli (Profil, Mannequins retouchés, spec 012) ; seuls leurs exercices sont générés,
# avec le mannequin retouché comme référence, dans brut/<id>-retouche-<graine>.png.
# La personne, la tenue, le fond et le style sont fixés ici une fois pour toutes ; la pose vient de invites/*.json.
# « reference » (facultatif) : <id>-<graine> d'une photo retenue à modifier, pour les poses que le texte seul rate.
# « mannequin » (facultatif) : la pose dessinée dans poses.py sert de référence (le plus fiable pour les poses difficiles).
import json, sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))
from invoke import generer  # noqa: E402

ICI = Path(__file__).parent
BRUT = ICI / 'brut'

STYLE = 'Realistic sports photography, one person only, full body visible with feet and hands in frame, sharp focus, natural skin, no logos, no text, no watermark, no mirror.'
HOMME = 'a fit man in his thirties with short dark hair, wearing a plain charcoal grey t-shirt, plain black training shorts and plain grey sneakers, all clothes and shoes completely unbranded without any logo or swoosh'
DECOR = 'Seamless plain very light grey studio background and light grey floor, soft even daylight from the side, subtle floor shadow.'
VUES = {'profil': 'Seen from the side.', 'face': 'Seen from the front.', 'trois-quarts': 'Seen from a three-quarter front angle.',
        'dos': 'Seen from directly behind, his back to the camera.',
        'dessus': 'Seen from directly above, the camera pointing straight down at him lying on the mat.'}


def invites() -> dict[str, dict]:
    tout: dict[str, dict] = {}
    for f in sorted((ICI / 'invites').glob('*.json')):
        tout.update(json.loads(f.read_text(encoding='utf-8')))
    return tout


def invite(entree: dict) -> str:
    if entree.get('mannequin'):
        # Mannequin de pose (mannequin.py) en référence : la pose et le cadre viennent du dessin, le rendu de l'invite.
        return (f"Turn <ref_image_0> into a realistic sports photograph: replace the flat cartoon mannequin with {HOMME}, "
                f"in exactly the same body position, same joint angles and same place in the frame: he is {entree['pose'].rstrip('.')}. "
                f"Keep the equipment where it is, rendered realistically. {VUES[entree['vue']]} {DECOR} {STYLE}")
    if entree.get('reference'):
        # Édition d'une photo déjà retenue : même homme, même cadre, seule la pose change.
        return (f"Edit <ref_image_0>: keep exactly the same man, face, hair, clothes, sneakers, light grey studio background, lighting and photo style. "
                f"Change only his pose and equipment: he is {entree['pose'].rstrip('.')}. {VUES[entree['vue']]} {STYLE}")
    return f"{STYLE} Photo of {HOMME}, {entree['pose'].rstrip('.')}. {VUES[entree['vue']]} {DECOR}"


RETOUCHES: dict[str, dict] = {}


def reference(id_: str, entree: dict) -> str | None:
    if entree.get('mannequin'):
        from mannequin import chemin, dessiner
        from poses import POSES
        return str(dessiner(RETOUCHES.get(id_) or POSES[id_], chemin(id_)))
    return str(BRUT / f"{entree['reference']}.png") if entree.get('reference') else None


if __name__ == '__main__':
    args = sys.argv[1:]
    ids = None
    if '--ids' in args:
        i = args.index('--ids')
        ids = set(args[i + 1].split(','))
        del args[i : i + 2]
    suffixe = ''
    if '--retouches' in args:
        from mannequin import retouches
        i = args.index('--retouches')
        RETOUCHES.update(retouches(args[i + 1]))
        del args[i : i + 2]
        ids = set(RETOUCHES) if ids is None else ids & set(RETOUCHES)
        suffixe = '-retouche'
    graines = [int(a) for a in args] or [11]
    BRUT.mkdir(exist_ok=True)
    for id_, e in invites().items():
        if ids is not None and id_ not in ids:
            continue
        if id_ in RETOUCHES:
            # La vue et la pose viennent du mannequin retouché.
            e = e | {'mannequin': True, 'vue': RETOUCHES[id_].get('vue', e['vue'])}
        for g in graines:
            sortie = BRUT / f'{id_}{suffixe}-{g}.png'
            if not sortie.exists():
                generer(str(sortie), invite(e), g, reference=reference(id_, e))
