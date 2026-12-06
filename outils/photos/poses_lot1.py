# Lot 1
from poses import SOL_T, corps, d, face, maj  # noqa: F401
from math import acos, atan2, cos, degrees, hypot, radians, sin, sqrt


def _ik(a, b, l1, l2, sens=1):
    """Articulation du milieu (coude, genou) entre a et b, segments l1 puis l2 ; sens (+1 / -1) = côté du pli."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    dist = min(hypot(dx, dy), l1 + l2 - 0.01)
    k = degrees(acos((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)))
    return d(a, degrees(atan2(dx, dy)) + sens * k, l1)


def _s3(p, v, l):
    """Point 3D : p + l fois le vecteur v normalisé."""
    n = sqrt(sum(c * c for c in v))
    return tuple(p[i] + l * v[i] / n for i in range(3))


def _ik3(a, b, l1, l2, pole):
    """Articulation du milieu en 3D entre a et b (segments l1, l2), pliée du côté du vecteur pole."""
    v = [b[i] - a[i] for i in range(3)]
    dist = min(sqrt(sum(c * c for c in v)), l1 + l2 - 0.01)
    u = [c / sqrt(sum(c * c for c in v)) for c in v]
    x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = sqrt(max(l1 * l1 - x * x, 0))
    pp = sum(pole[i] * u[i] for i in range(3))
    q = [pole[i] - pp * u[i] for i in range(3)]
    nq = sqrt(sum(c * c for c in q))
    return tuple(a[i] + x * u[i] + h * q[i] / nq for i in range(3))


def _p3(pts, lacet=0, tangage=0, o=(512, 712)):
    """Projette des points 3D (x = devant la personne, y = haut, z = côté droit de la personne ; 290 px/m).
    lacet 0 = profil (regard vers la droite de l'image), 90 = de face ; tangage : appareil surélevé, le proche descend."""
    cl, sl, ct, st = cos(radians(lacet)), sin(radians(lacet)), cos(radians(tangage)), sin(radians(tangage))
    out = {}
    for k, (x, y, z) in pts.items():
        u, prof = x * cl - z * sl, x * sl + z * cl
        out[k] = (round(o[0] + u), round(o[1] - (y * ct - prof * st)))
    return out


POSES_LOT: dict[str, dict] = {}


# --- Goblet squat : bas du mouvement, haltère vertical collé au sternum, coudes entre les genoux -------------------
def _goblet():
    j = {'cheville_p': (500, 702), 'pied_p': (562, 708), 'cheville_l': (494, 700), 'pied_l': (556, 706)}
    j['genou_p'] = d(j['cheville_p'], 145, 130)
    j['genou_l'] = d(j['cheville_l'], 145, 130)
    j['hanche'] = d(j['genou_p'], -80, 130)
    j['epaule'] = d(j['hanche'], 155, 150)
    j['cou'] = d(j['epaule'], 155, 22)
    j['tete'] = d(j['cou'], 165, 42)
    for c, dx in (('p', 0), ('l', -6)):
        po = (566 + dx, 506)
        j[f'coude_{c}'] = _ik(j['epaule'], po, 95, 80, -1)
        j[f'poignet_{c}'] = po
        j[f'main_{c}'] = (564 + dx, 478)
    return j


POSES_LOT['goblet-squat'] = {'devant': [('haltere', 568, 522, 90)], 'articulations': _goblet()}


# --- Pistol squat assisté : appui sur la jambe gauche (au fond), jambe droite tendue devant, pied levé, anneaux -------
def _pistol():
    j = {'cheville_p': (470, 702), 'pied_p': (532, 708)}                     # jambe d'appui côté appareil
    j['genou_p'] = d(j['cheville_p'], 142, 130)
    j['hanche'] = d(j['genou_p'], -105, 130)
    j['genou_l'] = d(j['hanche'], 84, 130)                                    # jambe libre tendue, pied levé
    j['cheville_l'] = d(j['genou_l'], 84, 130)
    j['pied_l'] = d(j['cheville_l'], 168, 62)
    j['epaule'] = d(j['hanche'], 140, 150)
    j['cou'] = d(j['epaule'], 140, 22)
    j['tete'] = d(j['cou'], 158, 42)
    for c, (px, py) in (('p', (690, 474)), ('l', (674, 468))):
        j[f'main_{c}'] = (px, py)
        j[f'poignet_{c}'] = (px - 28, py + 6)
        j[f'coude_{c}'] = _ik(j['epaule'], j[f'poignet_{c}'], 95, 80, -1)
    return j


POSES_LOT['pistol-squat-assiste'] = {'derriere': [('anneaux', 674, 468, 20)], 'devant': [('anneaux', 690, 474, 20)],
                                      'articulations': _pistol()}


# --- Bird dog : genou droit et main gauche au sol, bras droit tendu devant, jambe gauche tendue derrière -------------
def _bird_dog():
    h, e = (515, 556), (659, 514)
    j = {'hanche': h, 'epaule': e, 'cou': d(e, 106, 22)}
    j['tete'] = d(j['cou'], 104, 42)
    j |= {'coude_l': (657, 609), 'poignet_l': (656, 689), 'main_l': (694, 696)}           # appui
    j['coude_p'] = d(e, 93, 95)
    j['poignet_p'] = d(j['coude_p'], 93, 80)
    j['main_p'] = d(j['poignet_p'], 93, 40)
    j |= {'genou_p': (517, 686), 'cheville_p': (388, 690), 'pied_p': (327, 694)}           # appui
    j['genou_l'] = d(h, -91, 130)
    j['cheville_l'] = d(j['genou_l'], -91, 130)
    j['pied_l'] = d(j['cheville_l'], -12, 62)
    return j


POSES_LOT['bird-dog'] = {'derriere': [('tapis', 150, 880, SOL_T)], 'articulations': _bird_dog()}


# --- Curl poulie basse bras derrière : dos à la poulie, coude droit en arrière du buste, câble tendu jusqu'à la main --
def _curl_derriere():
    j = corps((500, 446), 172, 174, bp=(-40, 24), bl=(10, 14), jp=(14, 2, 88), jl=(-12, -6, 86))
    j['main_p'] = d(j['poignet_p'], 24, 34)
    return j


_jc = _curl_derriere()
POSES_LOT['curl-poulie-derriere'] = {'derriere': [('poulie', 80, 160)],
                                      'devant': [('cable', [(110, 690), (_jc['main_p'][0] - 4, _jc['main_p'][1] - 6)])],
                                      'articulations': _jc}


# --- Squat sauté : en l'air au sommet du saut, corps tendu, bras lancés vers le haut, pieds bien décollés -------------
POSES_LOT['squat-saute'] = {'articulations': corps((510, 330), 178, 176, bp=(128, 134), bl=(124, 130), jp=(4, -2, 22), jl=(-2, -6, 16))}


# --- Traction scapulaire : suspendu bras tendus, épaules abaissées loin des oreilles, poitrine sortie ----------------
def _traction_scap():
    j = face(cx=512, hy=384, bp=(-166, -166), bl=(166, 166), jp=(4, 4), jl=(-4, -4), tete=(0, -10))
    for c in 'pl':
        ch = j[f'cheville_{c}']
        j[f'pied_{c}'] = (ch[0] + (-3 if c == 'p' else 3), ch[1] + 28)
    return j


POSES_LOT['traction-scapulaire'] = {'vue': 'face', 'derriere': [('barre', 28, 40, 990)], 'articulations': _traction_scap()}


# --- Épaulé à la kettlebell : position de réception (rack), de face ; kettlebell posée sur le dos de l'avant-bras droit -
def _epaule_kb():
    j = face(cx=512, hy=444, bp=(4, 176), bl=(10, 6), jp=(-6, -2), jl=(6, 2), tete=(0, -2))
    e = j['epaule_p']
    j['coude_p'] = (e[0] + 6, e[1] + 86)
    j['poignet_p'] = (e[0] + 26, e[1] + 16)
    j['main_p'] = (e[0] + 30, e[1] - 8)
    return j


_jk = _epaule_kb()
_kb = (_jk['epaule_p'][0] - 4, _jk['epaule_p'][1] + 30)
POSES_LOT['epaule-kettlebell'] = {'vue': 'face', 'devant': [
    ('ballon', _kb[0], _kb[1], 29),
    ('cable', [(_kb[0] - 16, _kb[1] - 22), (_kb[0] - 2, _jk['main_p'][1] - 2), (_jk['main_p'][0] + 6, _jk['main_p'][1] + 4), (_kb[0] + 18, _kb[1] - 22)])],
    'articulations': _jk}


# --- Leg curl à l'haltère : à plat ventre sur le banc, cuisses plaquées, genoux à 90°, haltère vertical entre les pieds -
def _leg_curl():
    e, h = (650, 538), (500, 542)
    j = {'epaule': e, 'hanche': h, 'cou': d(e, 92, 22)}
    j['tete'] = d(j['cou'], 92, 42)
    for c, dx in (('p', 0), ('l', -6)):
        g = (370 + dx, 558 + dx // 3)
        j[f'genou_{c}'] = g
        j[f'cheville_{c}'] = (g[0] + 2, g[1] - 130)
        j[f'pied_{c}'] = (g[0] - 60, g[1] - 128)
        j[f'coude_{c}'] = (658 + dx, 633)
        j[f'poignet_{c}'] = (720 + dx, 588)
        j[f'main_{c}'] = (746 + dx, 586)
    return j


POSES_LOT['leg-curl-haltere'] = {'derriere': [('banc', 360, 750, 582)], 'devant': [('haltere', 342, 443, 90)], 'articulations': _leg_curl()}


# --- Pompe en poirier contre le mur : ventre face au mur, mains à 20 cm du mur, bas du mouvement, crâne près du tapis ---
def _poirier():
    j = {}
    for c, dx in (('p', 0), ('l', -7)):
        j[f'poignet_{c}'] = (684 + dx, 688)
        j[f'main_{c}'] = (722 + dx, 696)
    e = (708, 572)
    j |= {'epaule': e, 'cou': (710, 594), 'tete': (714, 636)}
    for c, dx in (('p', 0), ('l', -7)):
        j[f'coude_{c}'] = _ik((e[0] + dx, e[1]), j[f'poignet_{c}'], 95, 80, -1)
    j['hanche'] = d(e, 175, 150)
    for c, dx in (('p', 0), ('l', -7)):
        h = (j['hanche'][0] + dx, j['hanche'][1])
        j[f'genou_{c}'] = d(h, 176, 130)
        j[f'cheville_{c}'] = d(j[f'genou_{c}'], 176, 130)
        j[f'pied_{c}'] = d(j[f'cheville_{c}'], 172, 62)
    return j


POSES_LOT['pompe-poirier-mur'] = {'derriere': [('mur', 764, 'd'), ('tapis', 520, 720, SOL_T)], 'articulations': _poirier()}


# --- Étirement des pectoraux à la porte (trois-quarts) : pied droit avancé, buste passé dans l'ouverture,
#     coudes à hauteur d'épaules restés en arrière contre les montants, avant-bras verticaux --------------------------
def _pecs_porte():
    p = {'hanche': (0, 268, 0), 'hanche_p': (0, 268, 26), 'hanche_l': (0, 268, -26)}
    p['epaule'] = _s3(p['hanche'], (sin(radians(9)), cos(radians(9)), 0), 150)
    e = p['epaule']
    p['cou'] = _s3(e, (sin(radians(9)), cos(radians(9)), 0), 22)
    p['tete'] = _s3(p['cou'], (0.08, 1, 0), 42)
    for c, s_ in (('p', 1), ('l', -1)):
        p[f'epaule_{c}'] = (e[0], e[1], s_ * 48)
        p[f'coude_{c}'] = (e[0] - 60, e[1] - 4, s_ * 120)
        p[f'poignet_{c}'] = (e[0] - 60, e[1] + 76, s_ * 120)
        p[f'main_{c}'] = (e[0] - 58, e[1] + 114, s_ * 118)
    p['cheville_l'], p['pied_l'] = (66, 22, -32), (126, 6, -38)
    p['cheville_p'], p['pied_p'] = (-80, 26, 30), (-22, 4, 32)
    for c in 'pl':
        p[f'genou_{c}'] = _ik3(p[f'hanche_{c}'], p[f'cheville_{c}'], 130, 130, (1, 0, 0))
    return p


_P_PORTE = _pecs_porte()
_jpp = _p3(_P_PORTE, 35, 4, (512, 712))
_xmp = _p3({'a': (_P_PORTE['coude_p'][0], 0, 132), 'b': (_P_PORTE['coude_l'][0], 0, -132)}, 35, 0, (512, 712))
POSES_LOT['etirement-pectoraux-porte'] = {'vue': 'trois-quarts', 'derriere': [('mur', _xmp['a'][0], 'g'), ('mur', _xmp['b'][0], 'd')],
                                          'articulations': _jpp}


# --- Hanches 90/90 (de face, tourné de 25° vers la gauche, appareil un peu haut) : cuisse droite devant, tibia droit en
#     travers devant le bassin ; cuisse gauche sur le côté, tibia gauche vers l'arrière ; buste droit, mains au sol ------
def _h9090():
    p = {'hanche': (0, 30, 0), 'hanche_p': (0, 30, 26), 'hanche_l': (0, 30, -26)}
    p['genou_p'] = (129, 17, 26)
    p['cheville_p'] = (129, 17, -104)
    p['pied_p'] = (139, 12, -165)
    p['genou_l'] = (0, 17, -156)
    p['cheville_l'] = (-130, 17, -156)
    p['pied_l'] = (-191, 12, -162)
    e = (0, 180, 0)
    p |= {'epaule': e, 'epaule_p': (0, 180, 48), 'epaule_l': (0, 180, -48), 'cou': (0, 202, 0), 'tete': (4, 244, 0)}
    for c, main, pole in (('p', (-6, 6, 112), (-1, 0, 1)), ('l', (-64, 6, -84), (-1, 0, -1))):
        es = p[f'epaule_{c}']
        po = _s3(main, [es[i] - main[i] for i in range(3)], 34)
        p[f'main_{c}'], p[f'poignet_{c}'] = main, po
        p[f'coude_{c}'] = _ik3(es, po, 95, 80, pole)
    return p


_j9 = _p3(_h9090(), 130, 26, (540, 650))
_j9['epaule'] = _j9.pop('epaule_l')  # buste en capsule : la cuisse avant reste visible sous le short
POSES_LOT['hanches-90-90'] = {'vue': 'trois-quarts', 'derriere': [('tapis', 250, 800, SOL_T)], 'largeur': 92, 'articulations': _j9}


# --- Oiseau sur banc incliné (trois-quarts avant) : poitrine sur le dossier à 45°, menton au-dessus du bord, bras
#     ouverts jusqu'à l'horizontale, coudes à peine fléchis, un haltère dans chaque main ; pieds au sol ----------------
_LACET_O, _TANG_O, _O_O = 45, 0, (470, 712)


def _oiseau():
    t = (cos(radians(45)), sin(radians(45)), 0)
    h = (0, 262, 0)
    p = {'hanche': h, 'hanche_p': (0, 262, 26), 'hanche_l': (0, 262, -26)}
    e = _s3(h, t, 150)
    p['epaule'] = e
    p['cou'] = _s3(e, t, 22)
    p['tete'] = _s3(p['cou'], (0.55, 0.83, 0), 42)
    for c, s_ in (('p', 1), ('l', -1)):
        es = (e[0], e[1], s_ * 48)
        p[f'epaule_{c}'] = es
        p[f'coude_{c}'] = _s3(es, (0.1, -0.03, s_ * 1), 95)
        p[f'poignet_{c}'] = _s3(p[f'coude_{c}'], (0.3, 0, s_ * 1), 80)
        p[f'main_{c}'] = _s3(p[f'poignet_{c}'], (0.3, 0, s_ * 1), 26)
        p[f'cheville_{c}'] = (-94, 24, s_ * 30)
        p[f'pied_{c}'] = _s3(p[f'cheville_{c}'], (0.92, -0.38, 0), 62)
        p[f'genou_{c}'] = _ik3(p[f'hanche_{c}'], p[f'cheville_{c}'], 130, 130, (1, 0, 0))
    # dossier (ligne médiane du coussin) et pieds du banc, à part
    n = (cos(radians(45)), -sin(radians(45)), 0)
    haut = tuple(e[i] + 53 * n[i] - 16 * t[i] for i in range(3))
    bas = tuple(h[i] + 53 * n[i] - 70 * t[i] for i in range(3))
    return p, {'haut': haut, 'bas': bas, 'pied_banc': (bas[0], 0, 0), 'jambe': (haut[0] - 30, 0, 0),
               'jambe_h': (haut[0] - 30, haut[1] - 30, 0), 'assise': (bas[0] - 120, bas[1], 0)}


def _planche_inclinee(a, b, long=26, pas=3):
    """Coussin incliné dessiné en barres horizontales serrées, de a à b (points 2D)."""
    n = max(1, int(hypot(b[0] - a[0], b[1] - a[1]) / pas))
    out = []
    for k in range(n + 1):
        x, y = a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n
        out.append(('barre', round(y), round(x - long / 2), round(x + long / 2)))
    return out


_po, _bo = _oiseau()
_jo = _p3(_po, _LACET_O, _TANG_O, _O_O)
_jo['epaule'] = _jo.pop('epaule_l')  # buste en capsule, incliné comme le dossier
_b2 = _p3(_bo, _LACET_O, _TANG_O, _O_O)
POSES_LOT['oiseau-banc-incline'] = {
    'vue': 'trois-quarts', 'largeur': 88,
    'derriere': _planche_inclinee(_b2['bas'], _b2['haut']) + [
        ('barres-dips', _b2['bas'][0], _b2['bas'][0], _b2['bas'][1]), ('barres-dips', _b2['jambe'][0], _b2['jambe'][0], _b2['jambe_h'][1]),
        ('barre', 704, _b2['bas'][0] - 40, _b2['jambe'][0] + 40)],
    'devant': [('haltere', _jo['main_p'][0], _jo['main_p'][1], 0), ('haltere', _jo['main_l'][0], _jo['main_l'][1], 0)],
    'articulations': _jo}


# --- Rotations du tronc debout (de face) : bassin presque de face, épaules tournées de 60° vers la gauche, bras
#     relâchés qui suivent : main droite devant la hanche gauche, main gauche partie derrière -------------------------
def _rot_tronc():
    a, b = radians(65), radians(18)

    def rot(x, z, ang):
        return x * cos(ang) + z * sin(ang), -x * sin(ang) + z * cos(ang)

    p = {'hanche': (0, 268, 0), 'epaule': (0, 418, 0), 'cou': (0, 440, 0), 'tete': (8, 482, -10)}
    for c, s_ in (('p', 1), ('l', -1)):
        x, z = rot(0, s_ * 48, a)
        p[f'epaule_{c}'] = (x, 418, z)
        x, z = rot(0, s_ * 26, b)
        p[f'hanche_{c}'] = (x, 268, z)
        p[f'cheville_{c}'] = (2, 24, s_ * 30)
        p[f'pied_{c}'] = (62, 10, s_ * 34)
        p[f'genou_{c}'] = _ik3(p[f'hanche_{c}'], p[f'cheville_{c}'], 130, 130, (1, 0, 0))
    p['poignet_p'], p['main_p'] = (62, 340, -34), (52, 330, -66)
    p['coude_p'] = _ik3(p['epaule_p'], p['poignet_p'], 95, 80, (0.6, -0.4, 1))
    p['poignet_l'], p['main_l'] = (-96, 336, -150), (-104, 322, -184)
    p['coude_l'] = _ik3(p['epaule_l'], p['poignet_l'], 95, 80, (-0.3, -1, 0))
    return p


POSES_LOT['rotations-tronc-debout'] = {'vue': 'face', 'articulations': _p3(_rot_tronc(), 90, 6, (512, 712))}


# --- Gainage latéral sur les genoux (de face) : couché sur le côté gauche, coude sous l'épaule, bassin levé dans
#     l'alignement épaule-hanche-genou, buste ouvert vers l'appareil, main droite sur la hanche -----------------------
def _gainage_lat():
    th = radians(25.4)
    o = (660, 547.6)
    a, n = (cos(th), -sin(th)), (-sin(th), -cos(th))

    def pt(s_, k):
        return (round(o[0] + s_ * a[0] + k * n[0]), round(o[1] + s_ * a[1] + k * n[1]))

    j = {'epaule': pt(0, -48), 'epaule_p': pt(0, 48), 'cou': pt(22, 0), 'tete': pt(64, 0), 'hanche': pt(-150, 0),
         'hanche_p': pt(-150, 26), 'hanche_l': pt(-150, -26), 'genou_p': pt(-280, 18), 'genou_l': pt(-280, -18)}
    for c in 'pl':
        g = j[f'genou_{c}']
        j[f'cheville_{c}'] = (g[0] - 18, g[1] - 30)
        j[f'pied_{c}'] = (g[0] - 30, g[1] - 44)
    e = j['epaule']
    j['coude_l'] = (e[0], e[1] + 95)
    j['poignet_l'] = (e[0] + 56, e[1] + 108)
    j['main_l'] = (e[0] + 82, e[1] + 114)
    hp = j['hanche_p']
    j['main_p'] = (hp[0] + 14, hp[1] - 16)
    j['poignet_p'] = (hp[0] + 40, hp[1] - 24)
    j['coude_p'] = _ik(j['epaule_p'], j['poignet_p'], 95, 80, -1)
    return j


POSES_LOT['gainage-lateral-genoux'] = {'vue': 'face', 'derriere': [('tapis', 200, 900, SOL_T)], 'largeur': 96, 'articulations': _gainage_lat()}


# --- Cat-camel, position du chat : à quatre pattes, dos arrondi vers le plafond, menton rentré, tête relâchée ----------
#     Le buste est une capsule courte et large (cou -> hanche) pour dessiner le dos rond ; bras et jambes partent des
#     vraies articulations (epaule_p / epaule, hanche_p / hanche_l).
def _cat():
    j = {'cou': (676, 524), 'hanche': (570, 532), 'epaule': (674, 517), 'epaule_p': (680, 515),
         'hanche_p': (518, 558), 'hanche_l': (512, 558)}
    for c, dx in (('p', 0), ('l', -6)):
        e = j['epaule_p'] if c == 'p' else j['epaule']
        j |= {f'coude_{c}': (e[0], e[1] + 95), f'poignet_{c}': (e[0], e[1] + 175), f'main_{c}': (e[0] + 36, e[1] + 181)}
        h = j[f'hanche_{c}']
        j |= {f'genou_{c}': (h[0], h[1] + 130), f'cheville_{c}': (h[0] - 130, h[1] + 132), f'pied_{c}': (h[0] - 192, h[1] + 136)}
    j['tete'] = (718, 572)
    return j


POSES_LOT['cat-camel'] = {'derriere': [('tapis', 150, 880, SOL_T)], 'largeur': 114, 'articulations': _cat()}


# --- Extension thoracique sur rouleau : sur le dos, un seul rouleau en travers sous les omoplates, bassin au sol,
#     genoux fléchis pieds à plat, bras croisés sur la poitrine, haut du dos et tête qui partent en arrière -------------
def _ext_thoracique():
    h = (448, 662)
    e = d(h, 113, 150)
    u = (sin(radians(113)), cos(radians(113)))
    nrm = (cos(radians(113)), -sin(radians(113)))  # normale au buste, vers le plafond
    j = {'hanche': h, 'epaule': e, 'cou': d(e, 100, 22)}
    j['tete'] = d(j['cou'], 50, 42)
    for c, k in (('p', 0), ('l', 6)):
        co = (round(e[0] - 52 * u[0] + 40 * nrm[0]) + k, round(e[1] - 52 * u[1] + 40 * nrm[1]))
        po = (round(e[0] + 8 * u[0] + 30 * nrm[0]) + k, round(e[1] + 8 * u[1] + 30 * nrm[1]))
        j |= {f'coude_{c}': co, f'poignet_{c}': po, f'main_{c}': (po[0] + 12, po[1] - 4)}
        j[f'cheville_{c}'] = (330 - k, 690)
        j[f'genou_{c}'] = _ik(h, j[f'cheville_{c}'], 130, 130, -1)
        j[f'pied_{c}'] = (268 - k, 694)
    return j


_jt = _ext_thoracique()
_rx = round(_jt['hanche'][0] + 0.8 * (_jt['epaule'][0] - _jt['hanche'][0]))
POSES_LOT['extension-thoracique-rouleau'] = {'derriere': [('tapis', 150, 880, SOL_T), ('ballon', _rx, SOL_T - 23, 23)],
                                              'articulations': _jt}
