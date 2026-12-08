# Planches de relecture : 12 candidates par planche, légendées, dans planches/.
# python outils/photos/planche.py <nom> <id-graine> [<id-graine> ...]  (ou « tout » : toutes les candidates de brut/)
import os
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ICI = Path(__file__).parent
W, H, M, T, COLS = 480, 360, 10, 26, 3
police = ImageFont.truetype(str(Path(os.environ.get('WINDIR', r'C:\Windows')) / 'Fonts' / 'segoeui.ttf'), 17)


def planche(nom: str, cles: list[str]) -> list[Path]:
    (ICI / 'planches').mkdir(exist_ok=True)
    sorties = []
    for n in range(0, len(cles), 12):
        lot = cles[n : n + 12]
        lignes = (len(lot) + COLS - 1) // COLS
        p = Image.new('RGB', (M + COLS * (W + M), M + lignes * (H + T + M)), (250, 250, 250))
        d = ImageDraw.Draw(p)
        for i, cle in enumerate(lot):
            x, y = M + (i % COLS) * (W + M), M + (i // COLS) * (H + T + M)
            d.text((x, y), f'{n + i + 1}. {cle}', fill=(20, 20, 20), font=police)
            im = Image.open(ICI / 'brut' / f'{cle}.png').convert('RGB').resize((W, H), Image.LANCZOS)
            p.paste(im, (x, y + T))
        s = ICI / 'planches' / f'{nom}-{n // 12 + 1:02d}.png'
        p.save(s)
        sorties.append(s)
    return sorties


if __name__ == '__main__':
    nom, *cles = sys.argv[1:]
    if cles == ['tout']:
        cles = sorted(f.stem for f in (ICI / 'brut').glob('*.png'))
    for s in planche(nom, cles):
        print(s)
