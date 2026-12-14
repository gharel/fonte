# Mannequins de pose (spec 006, ADR 0005) : silhouette simple, dessinée d'après des articulations, donnée en image
# de référence à l'édition FLUX (« transforme ce mannequin en photo réaliste ») pour les poses que le texte seul rate.
# python outils/photos/mannequin.py <id> [...] | tout  ->  mannequins/<id>.png (hors Git, reproductible)
# python outils/photos/mannequin.py --retouches fonte-mannequins-AAAA-MM-JJ.json [id ...]  ->  mannequins retouchés dans l'appli
# Repère : 1024 x 768, sol des pieds vers y = 712. En profil, regard vers la droite ; « p » = membre côté appareil.
# De face, « p » = côté gauche de l'image (bras droit de l'homme), avec epaule_p/epaule_l et hanche_p/hanche_l.
import sys
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter

ICI = Path(__file__).parent
W, H = 1024, 768
HORIZON = 600  # bas du mur
PEAU, PEAU_L = (198, 150, 120), (178, 132, 104)
TSHIRT, SHORT, BASKET, CHEVEUX = (76, 78, 82), (30, 30, 32), (160, 161, 166), (36, 30, 26)
MUR, SOL, NOIR, BOIS = (233, 233, 230), (216, 216, 212), (24, 24, 26), (120, 78, 44)
BLEU, ACIER, GRIS = (120, 180, 210), (150, 152, 158), (110, 112, 118)


def _membre(d, a, b, larg, coul):
    d.line([a, b], fill=coul, width=larg)
    for x, y in (a, b):
        d.ellipse([x - larg / 2, y - larg / 2, x + larg / 2, y + larg / 2], fill=coul)


def _jambe(d, j, c, peau):
    h = j.get(f'hanche_{c}', j['hanche'])
    g, ch, pi = j[f'genou_{c}'], j[f'cheville_{c}'], j[f'pied_{c}']
    mi = (h[0] + (g[0] - h[0]) * 0.55, h[1] + (g[1] - h[1]) * 0.55)
    _membre(d, mi, g, 40, peau)
    _membre(d, g, ch, 34, peau)
    _membre(d, h, mi, 50, SHORT)
    _membre(d, ch, pi, 26, BASKET)


def _bras(d, j, c, peau):
    e = j.get(f'epaule_{c}', j['epaule'])
    co, po = j[f'coude_{c}'], j[f'poignet_{c}']
    mi = (e[0] + (co[0] - e[0]) * 0.35, e[1] + (co[1] - e[1]) * 0.35)
    _membre(d, mi, co, 30, peau)
    _membre(d, co, po, 26, peau)
    _membre(d, e, mi, 36, TSHIRT)
    m = j.get(f'main_{c}')
    if m:
        _membre(d, po, m, 22, peau)


def _haltere(d, x, y, angle):
    """Haltère vu de côté (angle 0 = horizontal, 90 = vertical)."""
    from math import cos, radians, sin
    ux, uy = cos(radians(angle)), -sin(radians(angle))
    d.line([(x - 24 * ux, y - 24 * uy), (x + 24 * ux, y + 24 * uy)], fill=ACIER, width=10)
    for s in (-1, 1):
        cx, cy = x + s * 36 * ux, y + s * 36 * uy
        d.line([(cx - 10 * ux, cy - 10 * uy), (cx + 10 * ux, cy + 10 * uy)], fill=NOIR, width=34)


def accessoires(d, liste):
    for a in liste:
        t, *v = a
        if t == 'barre':  # barre de traction : y, x1, x2
            y, x1, x2 = v
            d.line([(x1, y), (x2, y)], fill=NOIR, width=14)
        elif t == 'poignees':  # poignées parallèles sous la barre : x, y du bas
            x, y = v
            d.line([(x, y - 60), (x, y)], fill=NOIR, width=12)
        elif t == 'barre-bout':  # barre vue en bout posée en haut d'un montant : x, y
            x, y = v
            d.line([(x + 14, y - 12), (x + 14, 712)], fill=GRIS, width=18)
            d.ellipse([x - 12, y - 12, x + 12, y + 12], fill=NOIR)
        elif t == 'tapis':  # x1, x2, y du dessus
            x1, x2, y = v
            d.polygon([(x1 + 30, y - 22), (x2 + 30, y - 22), (x2, y + 8), (x1, y + 8)], fill=(40, 40, 42))
        elif t == 'banc':  # x1, x2, y du dessus
            x1, x2, y = v
            d.rectangle([x1, y, x2, y + 22], fill=NOIR)
            for x in (x1 + 20, x2 - 32):
                d.rectangle([x, y + 22, x + 12, 712], fill=NOIR)
        elif t == 'marche':  # x1, x2, y du dessus
            x1, x2, y = v
            d.rectangle([x1, y, x2, 712], fill=NOIR)
        elif t == 'anneaux':  # x, y, rayon[, x de l'attache en haut]
            x, y, r, *haut = v
            d.line([(haut[0] if haut else x, 0), (x, y - r)], fill=NOIR, width=8)
            d.ellipse([x - r, y - r, x + r, y + r], outline=(196, 160, 112), width=9)
        elif t == 'barres-dips':  # x1, x2, y
            x1, x2, y = v
            d.line([(x1, y), (x2, y)], fill=NOIR, width=14)
            for x in (x1, x2):
                d.line([(x, y), (x, 712)], fill=NOIR, width=12)
        elif t == 'haltere':  # x, y, angle
            _haltere(d, *v)
        elif t == 'haltere-bout':  # haltère vu en bout : x, y
            x, y = v
            d.regular_polygon((x, y, 24), 6, fill=NOIR)
        elif t == 'disque':  # barre chargée vue de profil : x, y
            x, y = v
            d.ellipse([x - 64, y - 64, x + 64, y + 64], fill=NOIR)
            d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=ACIER)
        elif t == 'barre-face':  # barre chargée vue de face : y, x1, x2
            y, x1, x2 = v
            d.line([(x1 - 40, y), (x2 + 40, y)], fill=ACIER, width=10)
            for x in (x1, x2):
                d.rectangle([x - 14, y - 64, x + 14, y + 64], fill=NOIR)
        elif t == 'ballon':  # x, y, rayon
            x, y, r = v
            d.ellipse([x - r, y - r, x + r, y + r], fill=(150, 152, 156))
        elif t == 'chaise':  # x1, x2, y de l'assise, côté du dossier
            x1, x2, y, cote = v
            d.rectangle([x1, y, x2, y + 14], fill=BOIS)
            for x in (x1 + 4, x2 - 14):
                d.rectangle([x, y + 14, x + 10, 712], fill=BOIS)
            xd = x1 + 4 if cote == 'g' else x2 - 14
            d.rectangle([xd, y - 170, xd + 10, y], fill=BOIS)
        elif t == 'mur':  # mur de côté : x, côté
            x, cote = v
            d.rectangle([x, 0, W, 712] if cote == 'd' else [0, 0, x, 712], fill=(244, 244, 242))
            d.line([(x, 0), (x, 712)], fill=(200, 200, 196), width=3)
        elif t == 'porte':  # porte au mur du fond : x1, x2
            x1, x2 = v
            d.rectangle([x1, 140, x2, HORIZON], fill=(246, 246, 244), outline=(205, 205, 200), width=4)
        elif t == 'elastique':  # liste de points
            d.line(v[0], fill=BLEU, width=12, joint='curve')
        elif t == 'cable':  # liste de points
            d.line(v[0], fill=(60, 60, 62), width=4)
        elif t == 'poulie':  # colonne de poulie : x1, x2
            x1, x2 = v
            d.rectangle([x1, 110, x2, 712], fill=ACIER)
            d.rectangle([x1 + 14, 380, x2 - 14, 640], fill=NOIR)
            for y in (130, 690):
                d.ellipse([x1 + 10, y - 14, x1 + 38, y + 14], fill=NOIR)
        elif t == 'plan-incline':  # dossier ou coussin incliné : x1, y1, x2, y2, largeur
            x1, y1, x2, y2, larg = v
            d.polygon([(x1 - larg / 2 - 7, y1 - 7), (x1 + larg / 2 + 7, y1 - 7), (x2 + larg / 2 + 7, y2 + 7), (x2 - larg / 2 - 7, y2 + 7)], fill=NOIR)
        elif t == 'canape':  # x1, x2
            x1, x2 = v
            d.rectangle([x1, 520, x2, 712], fill=(128, 128, 132))
            d.rectangle([x1, 420, x1 + 60, 712], fill=(118, 118, 122))


def _nez(d, pose, j):
    """Nez (mannequins retouchés dans l'appli, spec 012) : devant le visage, du côté du ventre ou dans le dos."""
    from math import atan2, cos, radians, sin, degrees
    if 'avant' not in pose or pose.get('vue', 'profil') in ('face', 'dessus'):
        return
    (x, y), (cx, cy) = j['tete'], j['cou']
    a = radians(degrees(atan2(y - cy, x - cx)) + pose['avant'] * pose.get('regard', 1) * 90)
    nx, ny = x + 42 * cos(a), y + 42 * sin(a)
    mx, my = x + (nx - x) * 0.5, y + (ny - y) * 0.5
    px, py = -(ny - y) * 0.22, (nx - x) * 0.22
    d.polygon([(mx + px, my + py), (nx, ny), (mx - px, my - py)], fill=PEAU, outline=PEAU, width=8)


def _buste(d, pose, j):
    if 'epaule_p' in j and 'epaule_l' in j:  # de face : buste en trapèze
        ep, el, hp, hl = j['epaule_p'], j['epaule_l'], j.get('hanche_p', j['hanche']), j.get('hanche_l', j['hanche'])
        d.polygon([(ep[0] - 14, ep[1] - 8), (el[0] + 14, el[1] - 8), (hl[0] + 18, hl[1]), (hp[0] - 18, hp[1])], fill=TSHIRT)
        d.polygon([(hp[0] - 22, hp[1] - 30), (hl[0] + 22, hl[1] - 30), (hl[0] + 26, hl[1] + 40), (hp[0] - 26, hp[1] + 40)], fill=SHORT)
    else:
        # Bouts arrondis rentrés : le tronc ne dépasse ni au-dessus des épaules ni sous le bassin.
        (cx, cy), (hx, hy), larg = j['cou'], j['hanche'], pose.get('largeur', 84)
        l = max(((hx - cx) ** 2 + (hy - cy) ** 2) ** 0.5, 1)
        r = min(larg / 2 * 0.75, l * 0.3) / l
        _membre(d, (cx + (hx - cx) * r, cy + (hy - cy) * r), (hx + (cx - hx) * r, hy + (cy - hy) * r), larg, TSHIRT)
    _membre(d, j['cou'], j['tete'], 26, PEAU)
    _nez(d, pose, j)
    x, y = j['tete']
    d.ellipse([x - 34, y - 40, x + 34, y + 40], fill=PEAU)
    # Cheveux sur le crâne, dans l'axe du cou vers la tête (comme l'appli) : couché sur le dos, le visage regarde le plafond.
    from math import atan2, cos, radians, sin
    cx, cy = j['cou']
    r = atan2(y - cy, x - cx) + radians(90)
    demi = [(36 * cos(radians(a)), -7 + 37 * sin(radians(a))) for a in range(180, 361, 6)]
    d.polygon([(x + u * cos(r) - v * sin(r), y + u * sin(r) + v * cos(r)) for u, v in demi], fill=CHEVEUX)
    if pose.get('dos'):  # vu de dos : l'arrière du crâne est couvert de cheveux
        d.ellipse([x - 34, y - 40, x + 34, y + 28], fill=CHEVEUX)


def dessiner(pose: dict, sortie: Path) -> Path:
    im = Image.new('RGB', (W, H), MUR)
    d = ImageDraw.Draw(im)
    # Vue de dessus (« sol ») : tout le fond est le sol, sans ombre portée.
    d.rectangle([0, 0 if pose.get('sol') else HORIZON, W, H], fill=SOL)
    j = {k: tuple(v) for k, v in pose['articulations'].items()}
    if not pose.get('sol'):
        ombre = Image.new('L', (W, H), 0)
        xs = [p[0] for p in j.values()]
        ImageDraw.Draw(ombre).ellipse([min(xs) - 20, 706, max(xs) + 20, 730], fill=70)
        im.paste((150, 150, 146), (0, 0), ombre.filter(ImageFilter.GaussianBlur(10)))
    # Mannequin retouché dans l'appli (spec 012) : accessoires et parties dans l'ordre des calques.
    ordre = pose.get('ordre') or ([f'o:{i}' for i in range(len(pose.get('derriere', [])))] + ['bras_l', 'jambe_l', 'buste', 'jambe_p', 'bras_p']
                                  + [f'o:{len(pose.get("derriere", [])) + i}' for i in range(len(pose.get('devant', [])))])
    objets = pose.get('objets') or (pose.get('derriere', []) + pose.get('devant', []))
    for c in ordre:
        if c.startswith('o:'):
            accessoires(d, [tuple(objets[int(c[2:])])])
        elif c == 'buste':
            _buste(d, pose, j)
        else:
            (_bras if c.startswith('bras') else _jambe)(d, j, c[-1], pose.get('couleurs', {}).get(c) or (PEAU if c.endswith('_p') else PEAU_L))
    sortie.parent.mkdir(exist_ok=True)
    im.filter(ImageFilter.GaussianBlur(1.2)).save(sortie)
    return sortie


def retouches(fichier: str) -> dict[str, dict]:
    """Mannequins retouchés exportés depuis l'appli (Profil, Mannequins retouchés), par exercice."""
    import json
    f = json.loads(Path(fichier).read_text(encoding='utf-8'))
    if f.get('application') != 'fonte' or f.get('type') != 'mannequins-retouches':
        raise SystemExit(f'{fichier} : ce n’est pas un export de mannequins de Fonte.')
    return {m['exercice']: m['mannequin'] for m in f['mannequins']}


def chemin(id_: str) -> Path:
    return ICI / 'mannequins' / f'{id_}.png'


if __name__ == '__main__':
    sys.path.insert(0, str(ICI))
    from poses import POSES  # noqa: E402

    args = sys.argv[1:]
    poses = dict(POSES)
    if '--retouches' in args:
        i = args.index('--retouches')
        r = retouches(args[i + 1])
        del args[i : i + 2]
        poses |= r
        args = args or list(r)
    ids = list(poses) if args == ['tout'] else args
    for id_ in ids:
        print(dessiner(poses[id_], chemin(id_)))
