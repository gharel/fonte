# Lot 3
from math import hypot, sqrt

from poses import SOL_T, corps, d, face, maj  # noqa: F401


def ik(s, w, a=95, b=80, cote=1):
    """Coude (ou genou) à longueurs a, b entre s et w ; cote = 1 : à droite du sens s -> w en repère écran (y vers le bas)."""
    dx, dy = w[0] - s[0], w[1] - s[1]
    dd = max(hypot(dx, dy), 1e-6)
    ux, uy = dx / dd, dy / dd
    dc = min(dd, a + b - 0.5)
    x = (a * a - b * b + dc * dc) / (2 * dc)
    h = sqrt(max(a * a - x * x, 0))
    return (round(s[0] + ux * x - uy * h * cote), round(s[1] + uy * x + ux * h * cote))


POSES_LOT: dict[str, dict] = {}

# --- Écarté couché aux haltères : bras tendus au-dessus de la poitrine, coudes légèrement fléchis ---------------------
_j = maj(corps((480, 556), 90, bp=(176, 170, 168), bl=(178, 172, 170)),
         genou_p=(352, 568), cheville_p=(352, 698), pied_p=(292, 706),
         genou_l=(358, 566), cheville_l=(358, 696), pied_l=(298, 704))
POSES_LOT['ecarte-halteres'] = {
    'derriere': [('banc', 260, 780, 582), ('haltere-bout', *_j['main_l'])],
    'devant': [('haltere-bout', *_j['main_p'])],
    'articulations': _j}

# --- Fente bulgare : pied arrière sur le banc, genou avant au-dessus du pied, tibia presque vertical ------------------
_h = (525, 534)
_j = maj(corps(_h, 168, 174, bp=(0, 0, 0), bl=(2, 2, 2)),
         genou_p=(650, 568), cheville_p=(642, 698), pied_p=(704, 706),
         genou_l=(430, 626), cheville_l=(318, 565), pied_l=(258, 567))
POSES_LOT['fente-bulgare-halteres'] = {
    'derriere': [('banc', 170, 345, 580), ('haltere', *_j['main_l'], 0)],
    'devant': [('haltere', *_j['main_p'], 0)],
    'articulations': _j}

# --- Mollets debout à l'haltère : sur la pointe des pieds, talons dans le vide ----------------------------------------
_j = maj(corps((434, 332), 180, bp=(0, 0, 0), bl=(1, 1, 1)),
         genou_p=(437, 462), cheville_p=(440, 592), pied_p=(470, 642),
         genou_l=(425, 461), cheville_l=(425, 590), pied_l=(455, 640))
POSES_LOT['mollets-debout-haltere'] = {
    'derriere': [('marche', 430, 700, 650), ('haltere', *_j['main_l'], 0)],
    'devant': [('haltere', *_j['main_p'], 0)],
    'articulations': _j}

# --- Traction en pronation : de face, prise large, menton au-dessus de la barre ---------------------------------------
_B = 172
_j = face(cx=500, hy=_B + 20 + 150, tete=(0, 0))
_j = maj(_j, cou=(500, _B), tete=(500, _B - 60),
         poignet_p=(410, _B + 40), main_p=(410, _B), poignet_l=(590, _B + 40), main_l=(590, _B),
         genou_p=(480, 452), cheville_p=(484, 500), pied_p=(472, 516),
         genou_l=(520, 452), cheville_l=(516, 500), pied_l=(528, 516))
_j['coude_p'] = ik(_j['epaule_p'], _j['poignet_p'], cote=-1)
_j['coude_l'] = ik(_j['epaule_l'], _j['poignet_l'], cote=1)
POSES_LOT['traction-pronation'] = {'vue': 'face', 'derriere': [('barre', _B, 40, 990)], 'articulations': _j}

# --- Abduction allongé sur le côté : jambe du dessus levée de 35 cm environ, bassin stable -----------------------------
_h = (500, 660)
POSES_LOT['abduction-allonge'] = {'vue': 'face', 'derriere': [('tapis', 110, 960, SOL_T)], 'largeur': 96, 'articulations': {
    'hanche': _h, 'epaule': (650, 654), 'cou': (672, 652), 'tete': (714, 648),
    'coude_l': (745, 668), 'poignet_l': (825, 670), 'main_l': (860, 670),
    'coude_p': (668, 566), 'poignet_p': (600, 590), 'main_p': (564, 602),
    'genou_l': (370, 668), 'cheville_l': (240, 672), 'pied_l': (212, 676),
    'genou_p': (380, 598), 'cheville_p': (262, 548), 'pied_p': (250, 560)}}

# --- Coquillage à la mini-bande : genoux fléchis, pieds joints, genou du dessus ouvert vers le plafond ---------------
POSES_LOT['clamshell-mini-bande'] = {'vue': 'face', 'derriere': [('tapis', 110, 960, SOL_T)], 'largeur': 96,
                                     'devant': [('elastique', [(436, 606), (424, 690)])], 'articulations': {
    'hanche': (520, 658), 'epaule': (670, 652), 'cou': (692, 650), 'tete': (734, 646),
    'coude_l': (762, 668), 'poignet_l': (842, 670), 'main_l': (876, 670),
    'coude_p': (684, 574), 'poignet_p': (612, 590), 'main_p': (578, 600),
    'genou_l': (424, 690), 'cheville_l': (334, 670), 'pied_l': (306, 672),
    'genou_p': (440, 598), 'cheville_p': (338, 664), 'pied_p': (310, 668)}}

# --- Écarté à l'élastique, debout : élastique passé dans le dos, bras ouverts à hauteur d'épaule -----------------------
_j = maj(face(bp=(-88, -96, -96), bl=(88, 96, 96), jp=(-7, -3), jl=(6, 3)), tete=(500, 232))
POSES_LOT['ecarte-elastique-debout'] = {
    'vue': 'face', 'derriere': [('elastique', [_j['main_p'], (500, _j['epaule'][1] + 60), _j['main_l']])], 'articulations': _j}

# --- Étirement des mollets contre un mur : jambe arrière tendue, talon au sol, mains sur le mur ------------------------
_j = maj(corps((560, 464), 155, 165, bp=(92, 94, 95), bl=(90, 92, 93), jp=(34, -10, 90), jl=(-25, -25, 90)),
         pied_p=(672, 708), pied_l=(512, 708), cheville_p=(610, 700), cheville_l=(450, 700))
POSES_LOT['etirement-mollets-mur'] = {'derriere': [('mur', 830, 'd')], 'articulations': _j}

# --- Fente marchée : bas du mouvement, genou arrière près du sol, talon arrière levé -----------------------------------
_h = (512, 547)
_j = maj(corps(_h, 180, bp=(-35, 120, 125), bl=(-30, 118, 122)),
         genou_p=(640, 570), cheville_p=(640, 700), pied_p=(702, 708),
         genou_l=(468, 669), cheville_l=(340, 646), pied_l=(316, 703))
POSES_LOT['fente-marchee'] = {'articulations': _j}

# --- Hip thrust à l'haltère : en haut, épaules-hanches-genoux alignés, tibias verticaux -------------------------------
_j = maj(corps((552, 554), 268, bp=(0, 0), jp=(0, 0, 90)),
         epaule=(404, 568), cou=(382, 566), tete=(342, 554),
         genou_p=(680, 564), cheville_p=(684, 696), pied_p=(746, 706),
         genou_l=(674, 562), cheville_l=(678, 696), pied_l=(740, 704))
_j['poignet_p'], _j['main_p'] = (540, 512), (548, 502)
_j['poignet_l'], _j['main_l'] = (546, 510), (554, 500)
_j['coude_p'] = ik(_j['epaule'], _j['poignet_p'], cote=-1)
_j['coude_l'] = ik(_j['epaule'], _j['poignet_l'], cote=-1)
POSES_LOT['hip-thrust-haltere'] = {'derriere': [('banc', 180, 420, 590)], 'devant': [('haltere-bout', 552, 508)],
                                   'articulations': _j}

# --- Muscle-up : fin du mouvement, en appui bras tendus au-dessus de la barre ------------------------------------------
_S = (520, 168)
_j = maj(corps((499, 317), 172, 168, jp=(10, 4, 20), jl=(5, 0, 16)))
_j |= {'epaule': _S, 'cou': (524, 147), 'tete': (532, 106),
       'poignet_p': (506, 338), 'main_p': (504, 366), 'poignet_l': (514, 336), 'main_l': (512, 364)}
_j['coude_p'] = ik(_S, _j['poignet_p'], cote=-1)
_j['coude_l'] = ik(_S, _j['poignet_l'], cote=-1)
POSES_LOT['muscle-up'] = {'derriere': [('barre', 372, 40, 990)], 'articulations': _j}

# --- Pallof press : de face, bras tendus vers l'objectif, élastique tiré de côté ---------------------------------------
_j = maj(face(jp=(-5, -2), jl=(5, 2)),
         coude_p=(476, 318), poignet_p=(494, 328), main_p=(502, 332),
         coude_l=(524, 318), poignet_l=(506, 328), main_l=(498, 332))
POSES_LOT['pallof-press-elastique'] = {
    'vue': 'face', 'derriere': [('mur', 130, 'g')], 'devant': [('elastique', [(130, 332), (500, 332)])], 'articulations': _j}

# --- Extension des triceps à l'élastique : en bas, bras tendus le long du corps, coudes collés -------------------------
_j = corps((520, 444), 174, bp=(1, 5, 5), bl=(3, 7, 7), jp=(4, 0, 90), jl=(-6, -2, 90))
POSES_LOT['pushdown-elastique'] = {
    'derriere': [('mur', 850, 'd')],
    'devant': [('elastique', [(850, 110), _j['main_p']]), ('elastique', [(850, 122), _j['main_l']])],
    'articulations': _j}

# --- Haussement d'épaules : de face, épaules montées vers les oreilles, haltères le long du corps ----------------------
_j = maj(face(epaules=54, bp=(-2, -1, -1), bl=(2, 1, 1)), tete=(500, 234), cou=(500, 258))
_j |= {'epaule': (500, 270), 'epaule_p': (446, 270), 'epaule_l': (554, 270)}
for _c, _s in (('p', -1), ('l', 1)):
    _e = _j[f'epaule_{_c}']
    _j[f'coude_{_c}'] = (_e[0] + _s * 3, _e[1] + 95)
    _j[f'poignet_{_c}'] = (_e[0] + _s * 6, _e[1] + 175)
    _j[f'main_{_c}'] = (_e[0] + _s * 6, _e[1] + 213)
POSES_LOT['shrug-halteres'] = {
    'vue': 'face', 'devant': [('haltere-bout', *_j['main_p']), ('haltere-bout', *_j['main_l'])], 'articulations': _j}

# --- Traction négative : en haut, menton au-dessus de la barre, avant la descente lente ---------------------------------
_j = maj(corps((494, 300), 177, jp=(12, -40, -20), jl=(8, -35, -15)),
         epaule=(502, 150), cou=(508, 128), tete=(526, 72),
         poignet_p=(558, 158), main_p=(560, 120), poignet_l=(566, 160), main_l=(568, 122))
_j['coude_p'] = ik(_j['epaule'], _j['poignet_p'], cote=1)
_j['coude_l'] = ik(_j['epaule'], _j['poignet_l'], cote=1)
POSES_LOT['traction-negative'] = {'derriere': [('barre', 120, 40, 990)], 'articulations': _j}

# --- Pompe diamant : milieu de la descente, mains sous la poitrine, coudes près des côtes -------------------------------
_j = {'epaule': (650, 598), 'cou': (672, 592), 'tete': (712, 582), 'hanche': (506, 632),
      'poignet_p': (652, 688), 'main_p': (670, 698), 'poignet_l': (660, 688), 'main_l': (678, 698),
      'genou_p': (378, 661), 'cheville_p': (262, 690), 'pied_p': (224, 706),
      'genou_l': (380, 658), 'cheville_l': (264, 687), 'pied_l': (226, 703)}
_j['coude_p'] = ik(_j['epaule'], _j['poignet_p'], cote=1)
_j['coude_l'] = ik(_j['epaule'], _j['poignet_l'], cote=1)
POSES_LOT['pompe-diamant'] = {'derriere': [('tapis', 120, 900, 700)], 'articulations': _j}
