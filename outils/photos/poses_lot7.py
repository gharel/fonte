# Lot 7 (11 décembre 2026) : exercices sans banc, debout ou au sol (spec 013, retouche après relecture des photos).
# Profil : regard vers la droite, sol des pieds y = 712 ; « p » = membre côté appareil (devant), « l » = membre du fond.
import copy

from poses import SOL_T, corps, d, face, maj  # noqa: F401
from poses_lot6b import bras, ik, jambe, vers  # noqa: F401

POSES_LOT: dict[str, dict] = {}
import poses_lot3  # noqa: E402
import poses_lot4  # noqa: E402
import poses_lot2  # noqa: E402
from poses import POSES as _BASE  # noqa: E402


def _buste_penche(hanche, angle, regard=-10):
    e = d(hanche, angle, 150)
    c = d(e, angle, 22)
    return {'hanche': hanche, 'epaule': e, 'cou': c, 'tete': d(c, angle + regard, 42)}


def _fente(j, hanche):
    """Debout en fente : jambe du fond (l) devant, jambe proche (p) derrière, genoux fléchis."""
    j = jambe(j, 'l', hanche, (604, 700), (666, 708), s=-1)
    return jambe(j, 'p', hanche, (392, 688), (440, 712), s=-1)


def _main_cuisse(j, s=1):
    """Main du fond posée sur la cuisse avant."""
    h, g = j['hanche'], j['genou_l']
    m = ((h[0] + g[0] * 2) // 3, (h[1] + g[1] * 2) // 3 - 14)
    return bras(j, 'l', j['epaule'], (m[0] - 22, m[1] - 4), m, s=s)


# --- Rowing à un bras, debout en fente, main libre sur la cuisse avant ; haltère au bas des côtes ----------------------
_j = _buste_penche((470, 480), 132)
_j = _fente(_j, (470, 480))
_j = _main_cuisse(_j)
_j = bras(_j, 'p', _j['epaule'], (500, 478), (504, 494), s=1)
POSES_LOT['rowing-unilateral-haltere'] = {'devant': [('haltere', 504, 494, 0)], 'articulations': _j}

# --- Kickback, debout en fente : haut du bras le long du corps, bras tendu vers l'arrière -----------------------------
_j = _buste_penche((470, 480), 132)
_j = _fente(_j, (470, 480))
_j = _main_cuisse(_j)
_e = _j['epaule']
_c = d(_e, -84, 95)
_p = d(_c, -86, 80)
_j |= {'coude_p': _c, 'poignet_p': _p, 'main_p': d(_p, -86, 30)}
POSES_LOT['kickback-haltere'] = {'devant': [('haltere-bout', *_j['main_p'])], 'articulations': _j}

# --- Curl concentré debout : buste penché, coude sous l'épaule, haltère monté vers l'épaule --------------------------
_h = (460, 500)
_h = (450, 478)
_j = _buste_penche(_h, 130)
_j = jambe(_j, 'l', _h, (530, 700), (592, 708), s=-1)
_j = jambe(_j, 'p', _h, (520, 702), (582, 710), s=-1)
_j = _main_cuisse(_j)
_e = _j['epaule']
_c = d(_e, 4, 95)
_p = d(_c, 112, 80)
_j |= {'coude_p': _c, 'poignet_p': _p, 'main_p': d(_p, 112, 30)}
POSES_LOT['curl-concentre'] = {'devant': [('haltere-bout', *_j['main_p'])], 'articulations': _j}

# --- Élévation en Y, buste penché presque à l'horizontale : bras en Y devant, à hauteur des oreilles -----------------
_h = (430, 462)
_j = _buste_penche(_h, 112, regard=-20)
_j = jambe(_j, 'l', _h, (478, 700), (540, 708), s=-1)
_j = jambe(_j, 'p', _h, (472, 702), (534, 710), s=-1)
for _c, _a in (('p', 124), ('l', 120)):
    _co = d(_j['epaule'], _a, 95)
    _po = d(_co, _a, 80)
    _j |= {f'coude_{_c}': _co, f'poignet_{_c}': _po, f'main_{_c}': d(_po, _a, 30)}
POSES_LOT['y-raise-halteres'] = {'derriere': [('haltere-bout', *_j['main_l'])], 'devant': [('haltere-bout', *_j['main_p'])], 'articulations': _j}

# --- Au sol : développé (repris du développé au sol), écarté, extension des triceps, pullover ------------------------
POSES_LOT['developpe-couche-halteres'] = copy.deepcopy(_BASE['developpe-sol-halteres'])
_JAMBES = {k: v for k, v in _BASE['developpe-sol-halteres']['articulations'].items() if k[:-2] in ('genou', 'cheville', 'pied')}
TAPIS = ('tapis', 120, 900, SOL_T)


def _au_sol(pose, dx, dy):
    """Pose couchée sur un banc reposée au sol : haut du corps décalé, jambes du développé au sol."""
    j = {k: ((v[0] + dx, v[1] + dy) if k[:-2] not in ('genou', 'cheville', 'pied') else v) for k, v in pose['articulations'].items()}
    j['hanche'] = (450, 680)
    return j | _JAMBES


_e = poses_lot3.POSES_LOT['ecarte-halteres']
_j = _au_sol(_e, 640 - _e['articulations']['epaule'][0], 676 - _e['articulations']['epaule'][1])
POSES_LOT['ecarte-halteres'] = {'derriere': [TAPIS, ('haltere-bout', *_j['main_l'])], 'devant': [('haltere-bout', *_j['main_p'])], 'articulations': _j}

# Extension des triceps : haut des bras vers le plafond, un peu inclinés vers la tête ; haltères à côté de la tête.
_j = copy.deepcopy(_BASE['developpe-sol-halteres']['articulations'])
for _c, _dx in (('p', 0), ('l', 6)):
    _co = d(_j['epaule'], 166, 95)
    _co = (_co[0] + _dx, _co[1])
    _po = d(_co, 52, 80)
    _j |= {f'coude_{_c}': _co, f'poignet_{_c}': _po, f'main_{_c}': d(_po, 52, 24)}
POSES_LOT['extension-triceps-allonge-halteres'] = {'derriere': [TAPIS], 'devant': [('haltere-bout', *_j['main_p'])], 'articulations': _j}

# Pullover : bras presque tendus derrière la tête, haltère près du sol.
_j = copy.deepcopy(_BASE['developpe-sol-halteres']['articulations'])
for _c, _dy in (('p', 0), ('l', -4)):
    _co = d(_j['epaule'], 104, 95)
    _po = d(_co, 98, 80)
    _j |= {f'coude_{_c}': (_co[0], _co[1] + _dy), f'poignet_{_c}': (_po[0], _po[1] + _dy), f'main_{_c}': d(_po, 98, 28)}
POSES_LOT['pullover-haltere'] = {'derriere': [TAPIS], 'devant': [('haltere', *_j['main_p'], 90)], 'articulations': _j}

# --- Poignets, debout devant une table : buste penché, avant-bras à plat sur le plateau ------------------------------
for _id, _a in (('curl-poignet-haltere', 150), ('extension-poignet-excentrique', 30)):
    _h = (430, 470)
    _j = _buste_penche(_h, 130)
    _j = jambe(_j, 'l', _h, (452, 702), (514, 710), s=-1)
    _j = jambe(_j, 'p', _h, (446, 700), (508, 708), s=-1)
    _co = d(_j['epaule'], 12, 95)
    _po = (_co[0] + 80, _co[1])
    _j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, _a, 30)}
    _j |= {'coude_l': (_co[0] - 6, _co[1] - 2), 'poignet_l': (_po[0] - 6, _po[1] - 2), 'main_l': (_po[0] + 24, _po[1])}
    POSES_LOT[_id] = {'derriere': [('banc', _co[0] - 50, _po[0] + 90, _co[1] + 14)], 'devant': [('haltere-bout', *_j['main_p'])], 'articulations': _j}

# --- Élévation latérale penchée, de face : main gauche en appui contre un mur, buste incliné vers lui, bras libre levé -
from poses_lot4 import bras as _bras4, jambe as _jambe4  # noqa: E402
_H = (500, 444)
_S = d(_H, 202, 150)
_ep_p, _ep_l = (_S[0] - 45, _S[1] + 16), (_S[0] + 45, _S[1] - 16)
_j = {'epaule': _S, 'hanche': _H, 'epaule_p': _ep_p, 'epaule_l': _ep_l, 'hanche_p': (_H[0] - 26, _H[1]), 'hanche_l': (_H[0] + 26, _H[1])}
_cou = d(_S, 200, 20)
_j |= {'cou': _cou, 'tete': d(_cou, 196, 42)}
_bras4(_j, 'p', _ep_p, (252, 318), 1, main=(236, 312))
_j |= {'coude_l': d(_ep_l, 92, 95)}
_j |= {'poignet_l': d(_j['coude_l'], 90, 80)}
_j |= {'main_l': d(_j['poignet_l'], 90, 36)}
_jambe4(_j, 'p', _j['hanche_p'], (468, 698), 1, pied=(442, 712))
_jambe4(_j, 'l', _j['hanche_l'], (540, 698), -1, pied=(566, 712))
_hm = _j['main_l']
POSES_LOT['elevation-laterale-penchee-haltere'] = {
    'vue': 'face', 'derriere': [('mur', 232, 'g')], 'devant': [('haltere-bout', _hm[0] + 6, _hm[1] - 2)], 'articulations': _j}

# --- Suspension à la barre, de face (13 décembre 2026) : bras tendus, prise un peu plus large que les épaules,
# barre portée par un portique à deux montants, jambes pendantes, pieds au-dessus du sol. ------------------------------
_B = 64
_j = face(cx=500, hy=_B + 211 + 150, bp=(190, 190, 190), bl=(170, 170, 170))
_dy = _B - _j['main_p'][1]
_j = {k: (v[0], v[1] + _dy) for k, v in _j.items()}
_j |= {'genou_p': (478, _j['hanche'][1] + 130), 'genou_l': (522, _j['hanche'][1] + 130)}
_j |= {'cheville_p': (482, _j['genou_p'][1] + 100), 'cheville_l': (518, _j['genou_l'][1] + 100)}
_j |= {'pied_p': (476, _j['cheville_p'][1] + 20), 'pied_l': (524, _j['cheville_l'][1] + 20)}
POSES_LOT['suspension-barre'] = {'vue': 'face', 'derriere': [('barres-dips', 150, 850, _B)], 'articulations': _j}

# --- Élévation latérale penchée contre un mur, de face (13 décembre 2026) : corps gainé et droit des pieds à la tête,
# incliné à l'opposé du mur ; bras d'appui tendu, main à plat sur le mur ; bras libre tendu, levé sur le côté. -------------
from math import cos, radians, sin  # noqa: E402
from poses_lot4 import tronc  # noqa: E402

_MUR, _INC = 232, 164  # face du mur ; axe du corps (180 = vertical, en deçà penché vers la droite, loin du mur)
_ux, _uy = sin(radians(_INC)), cos(radians(_INC))
_px, _py = -_uy, _ux  # perpendiculaire vers la droite de l'image
_AP = -112  # bras d'appui tendu, un peu montant vers le mur


def _penche(pieds_x):
    f = (pieds_x, 712 - 14)
    h = d(f, _INC, 260)
    s = d(h, _INC, 150)
    j = tronc(h, s)
    j |= {'epaule_p': (round(s[0] - 46 * _px), round(s[1] - 46 * _py)), 'epaule_l': (round(s[0] + 46 * _px), round(s[1] + 46 * _py)),
          'hanche_p': (round(h[0] - 24 * _px), round(h[1] - 24 * _py)), 'hanche_l': (round(h[0] + 24 * _px), round(h[1] + 24 * _py))}
    for c in ('p', 'l'):
        ge = d(j[f'hanche_{c}'], _INC - 180, 130)
        ch = d(ge, _INC - 180, 130)
        j |= {f'genou_{c}': ge, f'cheville_{c}': ch, f'pied_{c}': (ch[0] + (-16 if c == 'p' else 16), ch[1] + 12)}
    co = d(j['epaule_p'], _AP, 95)
    po = d(co, _AP, 80)
    j |= {'coude_p': co, 'poignet_p': po, 'main_p': d(po, _AP, 36)}
    co = d(j['epaule_l'], 94, 95)
    po = d(co, 94, 80)
    j |= {'coude_l': co, 'poignet_l': po, 'main_l': d(po, 94, 36)}
    return j


_j = _penche(500)
_j = _penche(500 + (_MUR + 4) - _j['main_p'][0])
POSES_LOT['elevation-laterale-penchee-haltere'] = {
    'vue': 'face', 'derriere': [('mur', _MUR, 'g')], 'devant': [('haltere-bout', _j['main_l'][0] + 6, _j['main_l'][1] - 2)], 'articulations': _j}

# --- Repasse du 13 décembre 2026 : schémas alignés sur les consignes et sur les photos -------------------------------------
# Rotation externe allongé : sur le côté, de face ; bras du dessus plié à 90 degrés, haut du bras le long du flanc,
# coude posé sur la taille dans l'alignement du tronc (jamais devant le ventre), avant-bras dressé vers le plafond (fin du mouvement), haltère léger dans la main.
_j = dict(_BASE['rotation-externe-allonge-haltere']['articulations'])
_co = d(_j['epaule_p'], -93, 96)  # sur la ligne du flanc, pas sur le ventre
_po = d(_co, 180, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 180, 30)}
POSES_LOT['rotation-externe-allonge-haltere'] = {
    'vue': 'face', 'derriere': [('tapis', 110, 960, SOL_T)], 'devant': [('haltere', _j['main_p'][0], _j['main_p'][1] - 10, 0)],
    'largeur': 96, 'articulations': _j}

# Glissements muraux, de face : dos au mur (le fond), bras en chandelier plaqués au mur, coudes à hauteur d'épaules.
_j = face(cx=500, hy=444, bp=(-92, 180), bl=(92, 180), jp=(-3, -1), jl=(3, 1))
POSES_LOT['glissements-muraux'] = {'vue': 'face', 'articulations': _j}

# Balanciers de jambe, comme la photo : dos au mur, mains posées derrière soi sur le mur (bras tendus vers le bas, épaules sans excès), jambe proche balancée
# loin devant, genou presque tendu, jambe d'appui droite.
_h = (480, 446)
_j = tronc(_h, d(_h, 178, 150), tete=172)
_e = _j['epaule']
_j = bras(_j, 'l', _e, d(_e, -52, 170), d(_e, -54, 206), s=1)
_j = bras(_j, 'p', _e, d(_e, -48, 170), d(_e, -50, 206), s=1)
_j = jambe(_j, 'p', _h, d(_h, 72, 255), d(_h, 76, 300), s=-1)
_j = jambe(_j, 'l', _h, (_h[0] - 2, 698), (_h[0] + 44, 708), s=-1)
POSES_LOT['balanciers-jambes-avant'] = {'derriere': [('mur', round(min(_j['main_l'][0], _j['main_p'][0])) - 4, 'g')], 'articulations': _j}

# Cercles de hanche, de face comme la photo : mur à gauche, main droite (côté p) posée dessus, genou gauche levé
# et ouvert vers l'extérieur, main gauche sur la hanche.
_j = face(cx=520, hy=446, bp=(-80, -80), bl=(30, -40), jp=(0, 0), jl=(66, 2))
_j |= {'genou_l': (658, 502), 'cheville_l': (664, 630), 'pied_l': (680, 644)}
POSES_LOT['cercles-hanches'] = {'vue': 'face', 'derriere': [('mur', round(_j['main_p'][0]) - 4, 'g')], 'articulations': _j}

# Curl aux haltères, de face comme la photo : coudes au corps, les deux haltères montés près des épaules.
_j = face(cx=500, hy=444, bp=(-7, 205, 200), bl=(7, 155, 160), jp=(-3, -1), jl=(3, 1))
POSES_LOT['curl-halteres'] = {
    'vue': 'face', 'devant': [('haltere', _j['main_p'][0], _j['main_p'][1], 0), ('haltere', _j['main_l'][0], _j['main_l'][1], 0)],
    'articulations': _j}

# Vues de dessus : tout le fond est le sol (sinon le tapis semble flotter devant le mur).
for _id in ('rotation-lombaire-allonge', 'livre-ouvert'):
    POSES_LOT[_id] = {**_BASE[_id], 'sol': True}
