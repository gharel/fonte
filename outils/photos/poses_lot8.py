# Lot 8 (13 décembre 2026) : schémas repris après la relecture numérotée des 75 exercices.
# Profil : regard vers la droite, sol des pieds y = 712 ; « p » = membre proche, « l » = membre du fond.
import copy

from poses import POSES as _BASE, SOL_T, corps, d, face
from poses_lot6b import bras

POSES_LOT: dict[str, dict] = {}
TAPIS = ('tapis', 110, 960, SOL_T)


def _base(id_):
    return copy.deepcopy(_BASE[id_])


def _vers(a, b, l):
    """Point à l pixels de a vers b."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    n = (dx * dx + dy * dy) ** 0.5
    return (round(a[0] + dx * l / n), round(a[1] + dy * l / n))


def _bras_tendu(j, c, epaule, main):
    """Bras tendu de l'épaule à la main (95 + 80 + 36)."""
    j |= {f'coude_{c}': _vers(epaule, main, 95), f'poignet_{c}': _vers(epaule, main, 175), f'main_{c}': main}


# 1. Abduction allongé : bras du dessus tendu le long du flanc, main posée à plat sur la cuisse (plus de main
# accrochée à la hanche, coude en l'air).
_p = _base('abduction-allonge')
_bras_tendu(_p['articulations'], 'p', (650, 618), (442, 632))
POSES_LOT['abduction-allonge'] = _p

# 2. Balanciers : bras tendus vers le bas et l'arrière, paumes à plat sur le mur à hauteur des hanches.
_p = _base('balanciers-jambes-avant')
_e = _p['articulations']['epaule']
_bras_tendu(_p['articulations'], 'l', _e, d(_e, -40, 211))
_bras_tendu(_p['articulations'], 'p', _e, d(_e, -36, 211))
_m = min(_p['articulations']['main_l'][0], _p['articulations']['main_p'][0])
_p['derriere'] = [('mur', _m - 4, 'g')]
POSES_LOT['balanciers-jambes-avant'] = _p

# 6. Cercles de hanche, de face : genou gauche levé haut et ouvert sur le côté, cuisse à l'horizontale, tibia vertical,
# main gauche sur la hanche ; main droite à plat sur le mur.
_j = face(cx=520, hy=446, bp=(-80, -80), bl=(30, -40), jp=(0, 0), jl=(66, 2))
_g = (_j['hanche_l'][0] + 128, _j['hanche_l'][1] - 18)
_j |= {'genou_l': _g, 'cheville_l': (_g[0] + 4, _g[1] + 130), 'pied_l': (_g[0] + 18, _g[1] + 144)}
POSES_LOT['cercles-hanches'] = {'vue': 'face', 'derriere': [('mur', round(_j['main_p'][0]) - 4, 'g')], 'articulations': _j}

# 7. Cercles de poignets, de profil : les deux bras tendus devant soi à hauteur d'épaules, mains jointes.
POSES_LOT['cercles-poignets'] = {'articulations': corps((500, 448), 180, bp=(90, 90, 112), bl=(88, 88, 110), jp=(0, 0, 90), jl=(2, 0, 90))}

# 8. Chaise murale : dos plaqué au mur, cuisses à l'horizontale, genoux à 90 degrés, bras croisés sur la poitrine.
_j = corps((342, 568), 180, bp=(10, 100, 100), bl=(6, 96, 96), jp=(90, 0, 90), jl=(90, 0, 90))
_j |= {'genou_l': (_j['genou_l'][0] + 4, _j['genou_l'][1]), 'cheville_l': (_j['cheville_l'][0] + 4, _j['cheville_l'][1]),
       'pied_l': (_j['pied_l'][0] + 4, _j['pied_l'][1])}
POSES_LOT['chaise-murale'] = {'derriere': [('mur', 300, 'g')], 'articulations': _j}

# 9. Chenille : à mi-parcours, mains au sol loin devant, jambes tendues, bassin haut (V inversé).
POSES_LOT['chenille'] = {'derriere': [TAPIS], 'articulations': corps(
    (430, 452), 58, 70, bp=(42, 42, 90), bl=(40, 40, 90), jp=(-17, -17, 90), jl=(-15, -15, 90))}
# Pieds posés sur le tapis (pas dessous).
POSES_LOT['chenille']['articulations'] |= {k: (v[0], min(v[1], 704)) for k, v in POSES_LOT['chenille']['articulations'].items() if k.startswith('pied')}

# 11. Corde à sauter, de face : petit saut sur l'avant des pieds, coudes au corps, mains à hauteur des hanches,
# corde qui passe sous les pieds.
_j = face(cx=500, hy=430, bp=(-4, -40, -40), bl=(4, 40, 40), jp=(-2, 4), jl=(2, -4))
_mp, _ml = _j['main_p'], _j['main_l']
_bas = 728
_corde = []
for _k in range(15):
    _t = _k / 14
    _x = _mp[0] + (_ml[0] - _mp[0]) * _t
    _y = _mp[1] + (_bas - _mp[1]) * (1 - (2 * _t - 1) ** 2) ** 0.6
    _corde.append((round(_x), round(_y)))
POSES_LOT['corde-a-sauter'] = {'vue': 'face', 'devant': [('cable', _corde)], 'articulations': _j}

# 13 et 36. Poignets : un genou au sol, avant-bras posé à plat sur la cuisse avant, poignet dans le vide au-delà du genou.
_h = (450, 572)
_j = corps(_h, 140, 150)
_j |= {'genou_p': (580, 572), 'cheville_p': (582, 702), 'pied_p': (644, 706),
       'genou_l': (440, 700), 'cheville_l': (312, 702), 'pied_l': (276, 708)}
_co, _po = (548, 548), (628, 548)
_j |= {'coude_p': _co, 'poignet_p': _po, 'coude_l': (516, 552), 'poignet_l': (586, 552), 'main_l': (600, 556)}  # main gauche posée sur l'avant-bras
_jc = dict(_j, main_p=d(_po, 160, 36))
POSES_LOT['curl-poignet-haltere'] = {'devant': [('haltere-bout', _jc['main_p'][0], _jc['main_p'][1])], 'articulations': _jc}
_je = dict(_j, main_p=d(_po, 20, 36))
POSES_LOT['extension-poignet-excentrique'] = {'devant': [('haltere-bout', _je['main_p'][0], _je['main_p'][1] + 4)], 'articulations': _je}

# 25. Figure 4 : sur le dos, cuisse gauche ramenée vers la poitrine (tibia à l'horizontale), cheville droite posée sur
# le genou gauche, genou droit ouvert sur le côté, mains derrière la cuisse gauche.
_h = (574, 668)
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_gl = (560, 540)
_j |= {'genou_l': _gl, 'cheville_l': (432, 548), 'pied_l': (404, 504),
       'genou_p': (630, 556), 'cheville_p': (558, 526), 'pied_p': (520, 500)}
_j = bras(_j, 'p', _j['epaule'], (618, 592), (590, 584), s=-1)
_j = bras(_j, 'l', _j['epaule'], (624, 600), (596, 590), s=-1)
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': _j}

# 27. Ischio-jambiers : jambe droite tendue vers le plafond, mains derrière la cuisse ; autre genou plié, pied à plat.
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_j |= {'genou_p': (574, 538), 'cheville_p': (574, 408), 'pied_p': d((574, 408), 162, 60),
       'genou_l': (500, 562), 'cheville_l': (438, 676), 'pied_l': (378, 690)}
_j = bras(_j, 'p', _j['epaule'], (596, 574), (584, 562), s=-1)
_j = bras(_j, 'l', _j['epaule'], (602, 584), (588, 572), s=-1)
POSES_LOT['etirement-ischio-jambiers'] = {'derriere': [TAPIS], 'articulations': _j}

# 30. Psoas en fente : grand pas, genou arrière au sol loin derrière, tibia avant vertical, bassin avancé,
# buste droit, mains sur la cuisse avant.
_h = (500, 572)
_j = corps(_h, 182, 180)
_j |= {'genou_p': (630, 572), 'cheville_p': (632, 702), 'pied_p': (694, 706),
       'genou_l': (444, 690), 'cheville_l': (316, 694), 'pied_l': (280, 702)}
_j = bras(_j, 'p', _j['epaule'], (592, 560), (608, 566), s=1)
_j = bras(_j, 'l', _j['epaule'], (586, 564), (602, 570), s=1)
POSES_LOT['etirement-psoas-fente'] = {'derriere': [('tapis', 250, 700, SOL_T)], 'articulations': _j}

# 34. Triceps derrière la tête, de profil : coude droit pointé vers le plafond, main entre les omoplates ;
# l'autre main pousse le coude.
_j = corps((500, 444), 180, jp=(0, 0, 90), jl=(2, 0, 90))
_e = _j['epaule']
_c = d(_e, 172, 95)
_j |= {'coude_p': _c, 'poignet_p': d(_c, -32, 80), 'main_p': d(d(_c, -32, 80), -32, 36)}
_cl = d(_e, 150, 95)
_j |= {'coude_l': _cl, 'poignet_l': _vers(_cl, _c, 80), 'main_l': _vers(_cl, _c, 106)}
POSES_LOT['etirement-triceps-nuque'] = {'articulations': _j}

# 42. Good morning : bras croisés dans le bas du dos, mains posées sur les lombaires.
_p = _base('good-morning-poids-du-corps')
_j = _p['articulations']
_j |= {'coude_p': (545, 322), 'poignet_p': (506, 392), 'main_p': (494, 410),
       'coude_l': (552, 318), 'poignet_l': (512, 388), 'main_l': (500, 406)}
POSES_LOT['good-morning-poids-du-corps'] = _p

# 56. Pompe en déficit : sans tapis.
_p = _base('pompe-deficit')
_p['derriere'] = []
POSES_LOT['pompe-deficit'] = _p

# 59. Relevé de jambes suspendu, de profil : barre vue en bout, en haut d'un montant (plus de portique vu de face).
_p = _base('releve-jambes-suspendu')
_p['derriere'] = [('barre-bout', 500, 74)]
POSES_LOT['releve-jambes-suspendu'] = _p

# 61. Rentrer le menton : dos et arrière de la tête au mur, menton reculé, regard à l'horizontale, bras le long du corps.
POSES_LOT['rentrer-menton'] = {'derriere': [('mur', 380, 'g')], 'articulations': corps(
    (424, 444), 180, 188, bp=(2, 0, 0), bl=(-2, 0, 0), jp=(0, 0, 90), jl=(2, 0, 90))}

# 65. Rotations thoraciques : hanches au-dessus des genoux, main d'appui sous l'épaule ; bras libre ouvert vers le plafond,
# regard qui suit la main (de profil, la main derrière la tête sortirait des amplitudes du coude).
_p = _base('rotations-thoraciques-quadrupedie')
_j = _p['articulations']
_bras_tendu(_j, 'p', _j['epaule'], d(_j['epaule'], -150, 211))  # coude derrière la tête : hors des amplitudes du profil
_j['tete'] = (692, 500)
_j['cou'] = (668, 522)
POSES_LOT['rotations-thoraciques-quadrupedie'] = _p

# 66. Rotations du tronc debout, de face : bras tendus et relâchés qui suivent la rotation (l'un passe devant le ventre,
# l'autre s'ouvre sur le côté), tête tournée, pieds à plat.
_j = face(cx=500, hy=444, bp=(52, 52, 52), bl=(48, 48, 48), jp=(-3, -1), jl=(3, 1), tete=(12, 0))
POSES_LOT['rotations-tronc-debout'] = {'vue': 'face', 'articulations': _j}

# 69. Squat : cuisses à l'horizontale, genoux au-dessus des orteils, pieds à plat, buste penché, bras tendus devant.
_j = {'hanche': (448, 585)}
_e = d(_j['hanche'], 135, 150)
_cou = d(_e, 135, 22)
_j |= {'epaule': _e, 'cou': _cou, 'tete': d(_cou, 158, 42),
       'genou_p': (578, 582), 'cheville_p': (522, 700), 'pied_p': (584, 704),
       'genou_l': (574, 584), 'cheville_l': (518, 698), 'pied_l': (580, 702)}
_j |= {'coude_p': d(_e, 92, 95), 'poignet_p': d(_e, 92, 175), 'main_p': d(_e, 92, 211),
       'coude_l': d(_e, 90, 95), 'poignet_l': d(_e, 90, 175), 'main_l': d(_e, 90, 211)}
POSES_LOT['squat'] = {'articulations': _j}

# --- Reprise du 13 décembre 2026 après la relecture des photos -------------------------------------------------
from math import atan2, degrees  # noqa: E402

# 9. Chenille : fin de la marche des mains, en planche (corps droit des talons à la tête), mains sous les épaules.
_pied, _ep = (290, 676), (640, 512)
_a = degrees(atan2(_ep[0] - _pied[0], _ep[1] - _pied[1]))
_h = _vers(_pied, _ep, 260)
POSES_LOT['chenille'] = {'derriere': [TAPIS], 'articulations': corps(
    _h, _a, _a, bp=(0, 0, 90), jp=(_a - 180, _a - 180, 40), jl=(_a - 180, _a - 180, 40))}
POSES_LOT['chenille']['articulations'] |= {k: (v[0], min(v[1], 704)) for k, v in POSES_LOT['chenille']['articulations'].items() if k.startswith('pied')}

# 25. Figure 4 : cuisse gauche vers la poitrine, tibia gauche à l'horizontale ; cheville droite posée sur le genou
# gauche, genou droit ouvert ; mains derrière la cuisse gauche.
_h = (574, 668)
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_gl = d(_h, 152, 130)
_j |= {'genou_l': _gl, 'cheville_l': (_gl[0] - 130, _gl[1]), 'pied_l': d((_gl[0] - 130, _gl[1]), 180, 50),
       'genou_p': (640, 600), 'cheville_p': (_gl[0] + 6, _gl[1] - 10), 'pied_p': (_gl[0] + 56, _gl[1] - 18)}
_j = bras(_j, 'p', _j['epaule'], (626, 604), (606, 596), s=-1)
_j = bras(_j, 'l', _j['epaule'], (632, 612), (612, 602), s=-1)
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': _j}

# 34. Triceps derrière la tête, de face : coude droit levé à côté de la tête, main derrière la nuque ;
# la main gauche tient le coude.
_j = face(bp=(176, 30, 30), bl=(8, 4))
_c = _j['coude_p']
_j = bras(_j, 'l', _j['epaule_l'], (_c[0] + 18, _c[1] + 4), (_c[0] + 2, _c[1]), s=1)
POSES_LOT['etirement-triceps-nuque'] = {'vue': 'face', 'articulations': _j}

# 36. Extension excentrique : main pendante vers le bas, paume vers le sol, haltère sous la main.
_je = dict(POSES_LOT['curl-poignet-haltere']['articulations'])
_je['main_p'] = d(_je['poignet_p'], 4, 36)
POSES_LOT['extension-poignet-excentrique'] = {'devant': [('haltere-bout', _je['main_p'][0], _je['main_p'][1] + 8)], 'articulations': _je}

# 42. Good morning : avant-bras croisés à plat sur les lombaires, juste au-dessus du bassin, coudes en arrière.
_p = _base('good-morning-poids-du-corps')
_j = _p['articulations']
_j = bras(_j, 'p', _j['epaule'], (520, 426), (498, 438), s=1)
_j = bras(_j, 'l', _j['epaule'], (526, 422), (504, 434), s=1)
_p['articulations'] = _j
POSES_LOT['good-morning-poids-du-corps'] = _p

# 61. Rentrer le menton : tête reculée, menton légèrement abaissé (jamais relevé), regard horizontal.
POSES_LOT['rentrer-menton'] = {'derriere': [('mur', 380, 'g')], 'articulations': corps(
    (424, 444), 180, 172, bp=(2, 0, 0), bl=(-2, 0, 0), jp=(0, 0, 90), jl=(2, 0, 90))}

# --- Deuxième reprise (25, 36, 42) ------------------------------------------------------------------------------
# 25. Figure 4 vue de profil, jambe croisée côté appareil : jambe gauche (fond) cuisse verticale au-dessus de la hanche,
# tibia à l'horizontale vers les pieds ; cheville droite posée sur la cuisse gauche juste sous le genou, genou droit
# ouvert vers l'appareil (cuisse droite raccourcie) : le tibia droit barre la cuisse gauche et dessine le « 4 ».
_h = (574, 668)
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_gl = d(_h, 165, 130)
_cl = (_gl[0] - 128, _gl[1])
_j |= {'genou_l': _gl, 'cheville_l': _cl, 'pied_l': d(_cl, 180, 50),
       'genou_p': (496, 566), 'cheville_p': (604, 566), 'pied_p': (650, 560)}
_j = bras(_j, 'p', _j['epaule'], (596, 606), (584, 598), s=-1)
_j = bras(_j, 'l', _j['epaule'], (600, 614), (586, 604), s=-1)
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': _j}

# 36. Extension excentrique : avant-bras à plat sur la cuisse, poignet nettement au-delà du genou, paume vers le sol,
# main pendante vers le bas devant le tibia (sans le toucher), haltère tenu dans le poing.
_je = dict(POSES_LOT['curl-poignet-haltere']['articulations'])
_je['main_p'] = d(_je['poignet_p'], 0, 36)
POSES_LOT['extension-poignet-excentrique'] = {'devant': [('haltere-bout', _je['main_p'][0], _je['main_p'][1] + 6)], 'articulations': _je}

# 42. Good morning : mains croisées sur le bas du dos (sacrum, juste au-dessus des fesses), coudes pliés à peine
# au-dessus du dos ; bras le long du dos, plus de coudes en l'air près des épaules.
_p = _base('good-morning-poids-du-corps')
_j = _p['articulations']
_j |= {'coude_p': (518, 404), 'poignet_p': (498, 432), 'main_p': (484, 442),
       'coude_l': (524, 400), 'poignet_l': (504, 428), 'main_l': (490, 438)}  # avant-bras raccourcis : ils croisent le dos
_p['articulations'] = _j
POSES_LOT['good-morning-poids-du-corps'] = _p

# 25 (troisième reprise). Figure 4 qui dessine vraiment un « 4 », tête à gauche : cuisse gauche verticale (jambage),
# tibia gauche à l'horizontale vers les pieds ; tibia droit en barre horizontale posé sur la cuisse gauche sous le genou,
# cuisse droite en diagonale de la hanche au genou droit ouvert ; mains derrière la cuisse gauche.
_h = (574, 668)
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_gl = d(_h, 175, 130)
_j |= {'genou_l': _gl, 'cheville_l': (_gl[0] - 126, _gl[1]), 'pied_l': (_gl[0] - 126, _gl[1] - 50),
       'genou_p': (668, 572), 'cheville_p': (_gl[0] + 4, _gl[1] + 24), 'pied_p': (_gl[0] - 40, _gl[1] + 14)}
_j = bras(_j, 'p', _j['epaule'], (602, 612), (586, 604), s=-1)
_j = bras(_j, 'l', _j['epaule'], (606, 620), (590, 610), s=-1)
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': {k: (1070 - x, y) for k, (x, y) in _j.items()}}

# 25 (quatrième reprise). Tête à droite. Jambe proche = jambe tirée : cuisse verticale, tibia à l'horizontale.
# Jambe du fond = jambe croisée : genou ouvert vers le fond (cuisse raccourcie), tibia qui passe derrière la cuisse
# proche juste sous le genou ; cheville et pied cachés derrière cette cuisse (dessinés à l'intérieur de sa silhouette).
_h = (574, 668)
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_gp = d(_h, 175, 130)
_j |= {'genou_p': _gp, 'cheville_p': (_gp[0] - 126, _gp[1]), 'pied_p': (_gp[0] - 126, _gp[1] - 50),
       'genou_l': (668, 572), 'cheville_l': (_gp[0] - 1, _gp[1] + 24), 'pied_l': (_gp[0] - 8, _gp[1] + 22)}
_j = bras(_j, 'p', _j['epaule'], (602, 612), (586, 604), s=-1)
_j = bras(_j, 'l', _j['epaule'], (606, 620), (590, 610), s=-1)
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Troisième reprise (14 décembre 2026) ---------------------------------------------------------------------
# 13 et 36 : la main gauche n'aide plus (posée sur la hanche) ; seul le poignet droit travaille.
for _id in ('curl-poignet-haltere', 'extension-poignet-excentrique'):
    _a = POSES_LOT[_id]['articulations']
    POSES_LOT[_id]['articulations'] = bras(_a, 'l', _a['epaule'], (478, 560), (458, 566), s=1)

# 34 : main gauche qui passe par-dessus la tête pour tenir le coude droit, rien devant le visage.
_a = POSES_LOT['etirement-triceps-nuque']['articulations']
_a |= {'coude_l': (560, 196), 'poignet_l': (484, 178), 'main_l': (462, 190)}

# 61 : sans mur (la consigne n'en demande pas, et le mur poussait la photo à lever la tête).
POSES_LOT['rentrer-menton']['derriere'] = []

# --- Quatrième reprise (14 décembre 2026) ---------------------------------------------------------------------
# 25 : la semelle du pied droit se voit, posée contre la cuisse gauche juste sous le genou, orteils vers le plafond ;
# la jambe croisée est dessinée devant la jambe tirée.
_a = POSES_LOT['etirement-fessiers-figure-4']['articulations']
_gp = _a['genou_p']
_a |= {'cheville_l': (_gp[0] + 20, _gp[1] + 30), 'pied_l': (_gp[0] + 24, _gp[1] - 26)}
POSES_LOT['etirement-fessiers-figure-4']['ordre'] = ['o:0', 'bras_l', 'buste', 'jambe_p', 'jambe_l', 'bras_p']

# 34 : le bras étiré passe derrière la tête (dessiné derrière le buste) ; la main gauche, devant, tient le coude.
POSES_LOT['etirement-triceps-nuque']['ordre'] = ['bras_p', 'jambe_l', 'buste', 'jambe_p', 'bras_l']

# 36 : main inclinée à 45 degrés sous l'avant-bras (plus pendante à la verticale), haltère dans le poing.
_je = POSES_LOT['extension-poignet-excentrique']['articulations']
_je['main_p'] = d(_je['poignet_p'], 45, 36)
POSES_LOT['extension-poignet-excentrique']['devant'] = [('haltere-bout', _je['main_p'][0] + 4, _je['main_p'][1] + 4)]

# 61 : menton rentré vers le bas : tête reculée au-dessus des épaules et inclinée vers l'avant (regard un peu baissé).
_a = POSES_LOT['rentrer-menton']['articulations']
_a['cou'] = (_a['cou'][0] - 10, _a['cou'][1])
_a['tete'] = d(_a['cou'], 192, 42)

# --- Cinquième reprise (14 décembre 2026) ---------------------------------------------------------------------
# 25 : mains croisées derrière la cuisse gauche (côté pieds), genou gauche à 90 degrés ; bras dessinés derrière la cuisse.
_a = POSES_LOT['etirement-fessiers-figure-4']['articulations']
_a = bras(_a, 'p', _a['epaule'], (552, 596), (540, 592), s=-1)
_a = bras(_a, 'l', _a['epaule'], (554, 604), (542, 600), s=-1)
POSES_LOT['etirement-fessiers-figure-4']['articulations'] = _a
POSES_LOT['etirement-fessiers-figure-4']['ordre'] = ['o:0', 'bras_l', 'bras_p', 'buste', 'jambe_p', 'jambe_l']

# 61 : tête nettement penchée vers l'avant, menton contre la gorge (double menton).
_a = POSES_LOT['rentrer-menton']['articulations']
_a['tete'] = d(_a['cou'], 148, 42)
# 61 (sixième reprise) : tête reculée (cou en arrière des épaules) et penchée vers l'avant.
_a = POSES_LOT['rentrer-menton']['articulations']
_e = _a['epaule']
_a['cou'] = (_e[0] - 16, _e[1] - 22)
_a['tete'] = d(_a['cou'], 160, 42)
# 25 (sixième reprise) : bras posés au sol de chaque côté, à 90 degrés du corps (en T), paumes à plat ; vus de profil,
# ils viennent vers l'appareil (raccourcis), mains au niveau des épaules.
_a = POSES_LOT['etirement-fessiers-figure-4']['articulations']
_e = _a['epaule']
_a |= {'coude_p': (_e[0] - 6, _e[1] + 30), 'poignet_p': (_e[0] - 10, _e[1] + 54), 'main_p': (_e[0] - 12, _e[1] + 66),
       'coude_l': (_e[0] - 4, _e[1] - 4), 'poignet_l': (_e[0] - 6, _e[1] - 8), 'main_l': (_e[0] - 7, _e[1] - 10)}
POSES_LOT['etirement-fessiers-figure-4']['ordre'] = ['o:0', 'bras_l', 'buste', 'jambe_p', 'jambe_l', 'bras_p']
# 25 (septième reprise) : la main proche passe juste derrière le haut de la cuisse gauche (près du genou), bras dessiné
# derrière la cuisse ; le bras du fond reste posé au sol.
_a = POSES_LOT['etirement-fessiers-figure-4']['articulations']
_a = bras(_a, 'p', _a['epaule'], (558, 572), (546, 566), s=-1)
POSES_LOT['etirement-fessiers-figure-4']['articulations'] = _a
POSES_LOT['etirement-fessiers-figure-4']['ordre'] = ['o:0', 'bras_l', 'bras_p', 'buste', 'jambe_p', 'jambe_l']
# 25 (huitième reprise) : le bras proche reste devant (dessiné par-dessus la cuisse), seule la main va derrière la cuisse.
POSES_LOT['etirement-fessiers-figure-4']['ordre'] = ['o:0', 'bras_l', 'buste', 'jambe_p', 'jambe_l', 'bras_p']
# 25 (neuvième reprise) : la main s'arrête au bord du dessous de la cuisse, au pli du genou (sans dépasser derrière).
_a = POSES_LOT['etirement-fessiers-figure-4']['articulations']
POSES_LOT['etirement-fessiers-figure-4']['articulations'] = bras(_a, 'p', _a['epaule'], (582, 580), (556, 566), s=-1)

# --- Reprise d'après des photos de référence (14 décembre 2026) -----------------------------------------------
# 25. Figure 4 vue de côté, jambe croisée côté appareil (comme sur les photos de référence) : cuisse d'appui (fond)
# ramenée vers la poitrine, tibia d'appui levé ; genou croisé ouvert vers l'appareil, tibia croisé posé sur la cuisse
# d'appui sous le genou, semelle visible ; bras proche passé entre les jambes, mains jointes derrière la cuisse d'appui.
_h = (574, 668)
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_gl = d(_h, 150, 130)
_cl = d(_gl, 235, 120)
_j |= {'genou_l': _gl, 'cheville_l': _cl, 'pied_l': d(_cl, 145, 56)}
_gp = d(_h, 205, 100)
_ap = (round(_h[0] + (_gl[0] - _h[0]) * 0.8), round(_h[1] + (_gl[1] - _h[1]) * 0.8))
_j |= {'genou_p': _gp, 'cheville_p': (_ap[0] + 6, _ap[1] + 4), 'pied_p': (_ap[0] + 14, _ap[1] - 48)}
_mid = (round(_h[0] + (_gl[0] - _h[0]) * 0.6), round(_h[1] + (_gl[1] - _h[1]) * 0.6))
_j = bras(_j, 'p', _j['epaule'], (_mid[0] + 12, _mid[1] + 4), (_mid[0], _mid[1] - 4), s=1)
_j = bras(_j, 'l', _j['epaule'], (_mid[0] + 16, _mid[1] + 2), (_mid[0] + 4, _mid[1] - 6), s=1)
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': _j,
                                           'ordre': ['o:0', 'bras_l', 'buste', 'bras_p', 'jambe_l', 'jambe_p']}

# 34. Triceps derrière la tête, vu de dos (comme les photos de référence) : coude droit pointé vers le plafond près de
# l'oreille, avant-bras droit qui descend derrière la tête, main droite entre les omoplates ; main gauche par-dessus
# la tête, sur le coude droit. De dos, le bras droit est à droite de l'image (côté « l »).
_j = face()
_j |= {'coude_l': (536, 200), 'poignet_l': (510, 276), 'main_l': (502, 310),
       'coude_p': (444, 206), 'poignet_p': (500, 168), 'main_p': (528, 190)}
POSES_LOT['etirement-triceps-nuque'] = {'vue': 'face', 'dos': True, 'articulations': _j,
                                        'ordre': ['jambe_l', 'jambe_p', 'buste', 'bras_l', 'bras_p']}

# 36. Extension du poignet (comme les photos de référence, assis sur un banc, ici un genou au sol) : buste penché
# au-dessus de la cuisse, épaule au-dessus du coude, avant-bras à plat le long de la cuisse, poignet juste au-delà du
# genou, main inclinée à 45 degrés vers le bas avec l'haltère.
_je = POSES_LOT['extension-poignet-excentrique']['articulations']
_je |= {'coude_p': (508, 546), 'poignet_p': (588, 546)}
_je['main_p'] = d(_je['poignet_p'], 45, 36)
POSES_LOT['extension-poignet-excentrique']['devant'] = [('haltere-bout', _je['main_p'][0] + 4, _je['main_p'][1] + 4)]
# 25 (ajustement) : genou croisé sous le genou d'appui, côté tête (le tibia croisé, vu en bout, reste court) ;
# bras coudes bas, mains derrière la cuisse d'appui.
_j = POSES_LOT['etirement-fessiers-figure-4']['articulations']
_gp = d(_h, 140, 100)
_j |= {'genou_p': _gp, 'cheville_p': (_ap[0] - 2, _ap[1] - 2), 'pied_p': (_ap[0] - 8, _ap[1] - 52),
       'coude_p': (668, 642), 'poignet_p': (612, 596), 'main_p': (598, 586),
       'coude_l': (672, 636), 'poignet_l': (618, 590), 'main_l': (604, 580)}

# 25 (d'après la photo de référence retenue par l'utilisateur, tête à droite) : jambe proche cuisse à la verticale,
# tibia vers les pieds ; jambe du fond cuisse vers la poitrine, tibia qui remonte, pied au-dessus du genou proche ;
# bras presque tendus, mains jointes autour du genou proche.
_h = (574, 668)
_j = {'hanche': _h, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668),
      'genou_p': (564, 526), 'cheville_p': (422, 572), 'pied_p': (356, 552),
      'genou_l': (680, 592), 'cheville_l': (620, 523), 'pied_l': (600, 466)}
_bras_tendu(_j, 'p', _j['epaule'], (562, 532))
_bras_tendu(_j, 'l', _j['epaule'], (566, 528))
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': _j,
                                           'ordre': ['o:0', 'jambe_l', 'bras_l', 'buste', 'jambe_p', 'bras_p']}
# 25 : pied proche à 90 degrés du tibia (orteils vers le plafond) ; pied du fond qui touche le genou proche.
_j = POSES_LOT['etirement-fessiers-figure-4']['articulations']
_j |= {'pied_p': (404, 515), 'cheville_l': (628, 528), 'pied_l': (578, 520)}
_j |= {'cheville_l': (596, 540), 'pied_l': (584, 482)}  # pied du fond levé, talon contre le genou proche
_j |= {'cheville_p': (434, 526), 'pied_p': (434, 466)}  # tibia gauche parallèle au sol, pied à 90 degrés

# 25 d'après la photo D (profil corrigé) : cheville du dessus posée sous le genou, pied vers la tête.
_p = POSES_LOT['etirement-fessiers-figure-4']
_p['articulations'] |= {'genou_l': (640,566), 'cheville_l': (584,548), 'pied_l': (622,506)}
_p['ordre'] = ['o:0','bras_l','buste','jambe_p','jambe_l','bras_p']

# 34 d'après la photo C : main du bras étiré bien visible entre les omoplates.
POSES_LOT['etirement-triceps-nuque']['articulations'] |= {'coude_l': (544,204), 'poignet_l': (522,288), 'main_l': (512,330), 'coude_p': (446,214), 'poignet_p': (502,176), 'main_p': (536,198)}

# --- Sixième reprise (14 décembre 2026) ---
# 25 : bras de devant plus clair pour le distinguer de la jambe.
POSES_LOT['etirement-fessiers-figure-4']['couleurs'] = {'bras_p': (232, 196, 170)}
# 34 : poignets droits ; main du bras étiré un peu plus à gauche dans le dos.
POSES_LOT['etirement-triceps-nuque']['articulations'] |= {'poignet_l': (508,288), 'main_l': (492,326), 'poignet_p': (512,196), 'main_p': (540,186)}
# 36 : avant-bras avancé, poignet juste au-delà du genou, main à 45 degrés, haltère dans la main.
_je = POSES_LOT['extension-poignet-excentrique']['articulations']
_je |= {'coude_p': (536, 548), 'poignet_p': (608, 550)}
_je['main_p'] = d(_je['poignet_p'], 45, 36)
POSES_LOT['extension-poignet-excentrique']['devant'] = [('haltere-bout', _je['main_p'][0], _je['main_p'][1])]

# --- Septième reprise (15 décembre 2026) ---
# Extension des triceps au-dessus de la tête : bras verticaux le long des oreilles, coudes vers le plafond,
# avant-bras repliés derrière la tête, les deux mains ensemble sous le disque du haut, haltère vertical derrière la nuque.
_et = POSES_LOT['extension-triceps-nuque-haltere'] = _base('extension-triceps-nuque-haltere')
_et['articulations'] |= {'coude_p': (524, 190), 'poignet_p': (478, 256), 'main_p': (470, 292),
                         'coude_l': (518, 192), 'poignet_l': (474, 258), 'main_l': (466, 294)}
_et['derriere'] = [('haltere', 464, 326, 90)]
