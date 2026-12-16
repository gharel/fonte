# Publie les photos relues (spec 006) : choix.json { id: graine } -> public/photos/<id>.webp (960 x 720)
# et public/photos/vignettes/<id>.webp (240 x 180), puis src/donnees/photos.json (liste triée des identifiants)
# et src/donnees/photos-versions.json (empreinte de chaque grande photo, dans son adresse : une photo refaite n'est jamais servie depuis l'ancien cache).
# python outils/photos/publier.py
import hashlib
import json
from pathlib import Path
from PIL import Image

ICI = Path(__file__).parent
RACINE = ICI.parent.parent
PHOTOS = RACINE / 'public' / 'photos'
VIGNETTES = PHOTOS / 'vignettes'


def recadrer(im: Image.Image, largeur: int, hauteur: int) -> Image.Image:
    """Recadre au centre en 4:3 puis réduit."""
    rapport = largeur / hauteur
    w, h = im.size
    if w / h > rapport:
        nw = round(h * rapport)
        im = im.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    elif w / h < rapport:
        nh = round(w / rapport)
        im = im.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return im.resize((largeur, hauteur), Image.LANCZOS)


if __name__ == '__main__':
    choix: dict[str, int] = json.loads((ICI / 'choix.json').read_text(encoding='utf-8'))
    VIGNETTES.mkdir(parents=True, exist_ok=True)
    for id_, graine in choix.items():
        brut = ICI / 'brut' / f'{id_}-{graine}.png'
        photo, vignette = PHOTOS / f'{id_}.webp', VIGNETTES / f'{id_}.webp'
        if brut.exists():
            im = Image.open(brut).convert('RGB')
            recadrer(im, 960, 720).save(photo, 'WEBP', quality=74, method=6)
            recadrer(im, 240, 180).save(vignette, 'WEBP', quality=72, method=6)
        elif not (photo.exists() and vignette.exists()):
            raise SystemExit(f'image brute introuvable : {brut}')
    # Photos qui ne sont plus retenues : retirées.
    for f in list(PHOTOS.glob('*.webp')) + list(VIGNETTES.glob('*.webp')):
        if f.stem not in choix:
            f.unlink()
    (RACINE / 'src' / 'donnees' / 'photos.json').write_text(json.dumps(sorted(choix), ensure_ascii=False, indent=2) + '\n', encoding='utf-8', newline='\n')
    versions = {id_: hashlib.sha256((PHOTOS / f'{id_}.webp').read_bytes()).hexdigest()[:8] for id_ in sorted(choix)}
    (RACINE / 'src' / 'donnees' / 'photos-versions.json').write_text(json.dumps(versions, indent=2) + '\n', encoding='utf-8', newline='\n')
    print(len(choix), 'photos publiées')
