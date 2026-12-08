# Lot 2
from poses import SOL_T, corps, d, face, maj  # noqa: F401
from math import hypot, sqrt


def ik(a, c, l1, l2, s=1):
    """Articulation intermédiaire (coude, genou) entre a et c, segments l1 et l2 ; s = côté du pli (1 ou -1)."""
    dx, dy = c[0] - a[0], c[1] - a[1]
    dist = min(hypot(dx, dy), l1 + l2 - 0.5)
    x = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = sqrt(max(l1 * l1 - x * x, 0))
    ux, uy = dx / hypot(dx, dy), dy / hypot(dx, dy)
    return (round(a[0] + ux * x - s * uy * h), round(a[1] + uy * x + s * ux * h))


def vers(a, c, l):
    """Point à l pixels de a en direction de c."""
    dx, dy = c[0] - a[0], c[1] - a[1]
    n = hypot(dx, dy)
    return (round(a[0] + dx * l / n), round(a[1] + dy * l / n))


def bras(j, c, epaule, poignet, main, s=1):
    co = ik(epaule, poignet, 95, 80, s)
    return j | {f'coude_{c}': co, f'poignet_{c}': vers(co, poignet, 80), f'main_{c}': main}


def jambe(j, c, hanche, cheville, pied, s=1):
    ge = ik(hanche, cheville, 130, 130, s)
    return j | {f'genou_{c}': ge, f'cheville_{c}': vers(ge, cheville, 130), f'pied_{c}': pied}


def projeter(p3, yaw=0, pitch=90, cx=512, cy=420, k=290):
    """Articulations 3D (m ; x vers la tête, y vers le haut, z vers l'avant du corps) projetées sur l'image.
    pitch 90 = vue de dessus (z vers le bas de l'image), pitch 0 = vue de côté."""
    from math import cos, radians, sin
    t, f = radians(yaw), radians(pitch)
    out = {}
    for n, (x, y, z) in p3.items():
        X = x * cos(t) + z * sin(t)
        Z = -x * sin(t) + z * cos(t)
        out[n] = (round(cx + X * k), round(cy - (y * cos(f) - Z * sin(f)) * k))
    return out


def tapis_dessus(x1, x2, y1, y2):
    """Tapis vu de dessus : rectangle noir fait de barres jointives."""
    return [('barre', y, x1, x2) for y in range(y1 + 7, y2 - 6, 10)]


# --- Traction australienne : en haut, poitrine à la barre, corps droit, talons au sol ---------------------------
_ta = corps((457, 569), 117.6, 112, jp=(-62.4, -62.4, -160), jl=(-62.4, -62.4, -160))
_ta = bras(_ta, 'p', _ta['epaule'], (541, 478), (549, 462), s=-1)
_ta = bras(_ta, 'l', _ta['epaule'], (535, 476), (543, 460), s=-1)

# --- Burpee : accroupi sur l'avant des pieds, mains au sol devant les pieds, dos plat ----------------------------
_bu = {'hanche': (404, 598), 'epaule': d((404, 598), 120, 150)}
_bu |= {'cou': d(_bu['epaule'], 120, 22)}
_bu |= {'tete': d(_bu['cou'], 136, 42)}
_bu = jambe(_bu, 'p', _bu['hanche'], (448, 676), (500, 706), s=-1)
_bu['hanche_l'] = (398, 600)
_bu = jambe(_bu, 'l', (398, 600), (440, 674), (492, 704), s=-1)
_bu = bras(_bu, 'p', _bu['epaule'], (576, 690), (612, 698), s=1)
_bu = bras(_bu, 'l', _bu['epaule'], (568, 688), (604, 696), s=1)

# --- Mollets assis : talons hauts, avant des pieds sur la marche, haltères debout sur les genoux ----------------
_ma = {'hanche': (490, 560), 'epaule': (494, 410), 'cou': (495, 388), 'tete': (500, 346)}
_ma = jambe(_ma, 'p', (490, 560), (612, 634), (666, 665), s=-1)
_ma['hanche_l'] = (484, 562)
_ma = jambe(_ma, 'l', (484, 562), (604, 636), (658, 667), s=-1)
_ma = bras(_ma, 'p', (494, 410), (588, 446), (612, 436), s=1)
_ma = bras(_ma, 'l', (494, 410), (580, 448), (602, 438), s=1)

# --- Pullover : en travers du banc, hanches basses, haltère derrière la tête ------------------------------------
_pu = {'epaule': (478, 544), 'hanche': d((478, 544), 65, 150)}
_pu |= {'cou': d((478, 544), -115, 22)}
_pu |= {'tete': d(_pu['cou'], -140, 42)}
_pu = jambe(_pu, 'p', _pu['hanche'], (776, 690), (838, 700), s=-1)
_pu = jambe(_pu, 'l', _pu['hanche'], (770, 688), (832, 698), s=-1)
_pu |= {'coude_p': d((478, 544), -100, 95)}
_pu |= {'poignet_p': d(_pu['coude_p'], -100, 80)}
_pu |= {'main_p': d(_pu['poignet_p'], -100, 34)}
_pu |= {'coude_l': d((478, 544), -100, 95)}
_pu |= {'poignet_l': d(_pu['coude_l'], -100, 80)}
_pu |= {'main_l': d(_pu['poignet_l'], -100, 34)}

# --- Tirage vertical : assis, barre en haut de la poitrine, coudes vers les hanches -----------------------------
_tv = {'hanche': (460, 556), 'epaule': d((460, 556), 194, 150)}
_tv |= {'cou': d(_tv['epaule'], 194, 22)}
_tv |= {'tete': d(_tv['cou'], 186, 42)}
_tv = jambe(_tv, 'p', (460, 556), (596, 690), (656, 704), s=-1)
_tv['hanche_l'] = (456, 558)
_tv = jambe(_tv, 'l', (456, 558), (590, 690), (650, 704), s=-1)
_tv = bras(_tv, 'p', _tv['epaule'], (470, 424), (484, 404), s=1)
_tv = bras(_tv, 'l', _tv['epaule'], (464, 426), (478, 406), s=1)

# --- Rowing menton : de face, coudes à hauteur d'épaules (un peu en dessous), haltères au sternum ---------------
_rm = face()
# Coudes de côté, un peu sous les épaules ; avant-bras vers l'avant et vers le dedans (raccourcis par la vue de face) ;
# mains plus écartées que les épaules, haltères au niveau du sternum sans se toucher.
_rm |= {'coude_p': d(_rm['epaule_p'], -82, 95), 'coude_l': d(_rm['epaule_l'], 82, 95)}
_rm |= {'poignet_p': (414, 352), 'main_p': (426, 362), 'poignet_l': (586, 352), 'main_l': (574, 362)}

# --- Cercles d'épaules : de face, épaules haussées vers les oreilles, bras relâchés ------------------------------
_ce = maj(face(), epaule_p=(450, 266), epaule_l=(550, 266))
_ce |= {'coude_p': d((450, 266), -4, 95)}
_ce |= {'poignet_p': d(_ce['coude_p'], -2, 80)}
_ce |= {'main_p': d(_ce['poignet_p'], 0, 36)}
_ce |= {'coude_l': d((550, 266), 4, 95)}
_ce |= {'poignet_l': d(_ce['coude_l'], 2, 80)}
_ce |= {'main_l': d(_ce['poignet_l'], 0, 36)}

# --- Oiseau (trois-quarts face, un peu en plongée) : buste penché à 60°, dos plat, genoux souples, bras ouverts --
# à l'horizontale, haltères à hauteur du buste. Repère 3D : x = gauche de l'homme, y = haut, z = devant lui.
_oi = projeter({
    'hanche': (0, .92, -.08), 'hanche_p': (-.09, .92, -.08), 'hanche_l': (.09, .92, -.08),
    'epaule': (0, 1.18, .37),
    'cou': (0, 1.22, .44), 'tete': (0, 1.29, .57),
    'coude_p': (-.48, 1.15, .38), 'poignet_p': (-.75, 1.10, .39), 'main_p': (-.80, 1.09, .40),
    'coude_l': (.48, 1.15, .38), 'poignet_l': (.75, 1.10, .39), 'main_l': (.80, 1.09, .40),
    'genou_p': (-.12, .52, .12), 'cheville_p': (-.12, .08, 0), 'pied_p': (-.13, .03, .21),
    'genou_l': (.12, .52, .12), 'cheville_l': (.12, .08, 0), 'pied_l': (.13, .03, .21),
}, yaw=40, pitch=10, cx=470, cy=712)

# --- Face pull (trois-quarts face) : face à l'ancrage, coudes hauts et écartés à hauteur d'épaules, mains au niveau
# des oreilles, élastique tendu depuis la porte. Même repère que l'oiseau.
_fp3 = {
    'hanche': (0, .92, 0), 'hanche_p': (-.09, .92, 0), 'hanche_l': (.09, .92, 0),
    'epaule': (0, 1.44, 0), 'epaule_p': (-.165, 1.44, 0), 'epaule_l': (.165, 1.44, 0),
    'cou': (0, 1.515, 0), 'tete': (0, 1.66, .06),
    'coude_p': (-.475, 1.43, -.10), 'poignet_p': (-.34, 1.67, -.02), 'main_p': (-.29, 1.76, .02),
    'coude_l': (.475, 1.43, -.10), 'poignet_l': (.34, 1.67, -.02), 'main_l': (.29, 1.76, .02),
    'genou_p': (-.10, .48, .04), 'cheville_p': (-.10, .08, 0), 'pied_p': (-.11, .03, .21),
    'genou_l': (.10, .48, .04), 'cheville_l': (.10, .08, 0), 'pied_l': (.11, .03, .21),
    'ancre': (0, 1.70, 1.9),
}
_fp = projeter(_fp3, yaw=55, pitch=0, cx=420, cy=712)
_ancre = _fp.pop('ancre')

# --- Livre ouvert (vue de dessus) : couché sur le côté gauche, genoux pliés et superposés, bras du dessus ouvert --
# en arrière au sol, poitrine tournée vers le plafond. p = bras et jambe du dessus.
_lo = projeter({
    'hanche': (-.30, .18, 0), 'hanche_p': (-.30, .26, -.02), 'hanche_l': (-.30, .10, .02),
    'epaule': (.22, .14, -.10), 'cou': (.30, .14, -.10), 'tete': (.45, .12, -.10),
    'genou_p': (-.30, .25, .45), 'cheville_p': (-.75, .25, .45), 'pied_p': (-.92, .22, .50),
    'genou_l': (-.30, .09, .43), 'cheville_l': (-.75, .09, .43), 'pied_l': (-.92, .06, .48),
    'coude_l': (.22, .04, .33), 'poignet_l': (.22, .04, .61), 'main_l': (.22, .03, .73),
    'coude_p': (.055, .12, -.386), 'poignet_p': (-.083, .05, -.625), 'main_p': (-.152, .03, -.745),
}, cx=520, cy=418)

# --- Rotation lombaire (vue de dessus) : sur le dos, bras en croix, genoux pliés tombés à gauche, tête à droite ---
_rl = projeter({
    'hanche': (-.30, .14, .05), 'hanche_p': (-.30, .20, -.02), 'hanche_l': (-.30, .08, .10),
    'epaule': (.22, .12, 0), 'cou': (.30, .12, 0), 'tete': (.44, .13, -.03),
    'genou_l': (-.08, .07, .46), 'cheville_l': (-.50, .07, .58), 'pied_l': (-.68, .05, .66),
    'genou_p': (-.10, .21, .40), 'cheville_p': (-.52, .21, .50), 'pied_p': (-.70, .19, .54),
    'coude_l': (.22, .05, .40), 'poignet_l': (.22, .04, .67), 'main_l': (.22, .03, .79),
    'coude_p': (.051, .05, -.362), 'poignet_p': (-.063, .04, -.607), 'main_p': (-.114, .03, -.716),
}, cx=520, cy=418)

# --- Hip thrust : haut du dos sur le bord du banc (vu en bout, perpendiculaire au corps), barre sur le pli des hanches,
# buste à l'horizontale aligné avec les cuisses, tibias verticaux, menton rentré.
_ht = {'epaule': (410, 556), 'hanche': (562, 556), 'cou': (388, 556), 'tete': d((388, 556), -140, 42)}
_ht = jambe(_ht, 'p', (562, 556), (694, 700), (756, 706), s=-1)
_ht['hanche_l'] = (558, 554)
_ht = jambe(_ht, 'l', (558, 554), (688, 698), (750, 704), s=-1)
_ht = bras(_ht, 'p', (410, 556), (540, 522), (556, 510), s=1)
_ht = bras(_ht, 'l', (410, 556), (546, 518), (562, 506), s=1)

POSES_LOT: dict[str, dict] = {
    'dead-bug': {'derriere': [('tapis', 110, 900, SOL_T)], 'articulations': corps(
        (430, 660), 90, 95, bp=(180, 180, 180), bl=(86, 86, 86), jp=(-92, -92, 180), jl=(180, -90, 180))},
    'extension-triceps-nuque-haltere': {'derriere': [('haltere', 459, 322, 90)], 'articulations': corps(
        (520, 444), 180, 158, bp=(190, -44, 0), bl=(193, -40, 0), jp=(4, 0, 90), jl=(-6, -4, 90))},
    'livre-ouvert': {'derriere': tapis_dessus(240, 770, 330, 507), 'largeur': 92, 'articulations': _lo},
    'rotation-lombaire-allonge': {'derriere': tapis_dessus(240, 770, 330, 507), 'largeur': 108, 'articulations': _rl},
    'traction-australienne': {'derriere': [('barre-bout', 547, 461)], 'articulations': _ta},
    'burpee': {'derriere': [('tapis', 150, 900, SOL_T)], 'articulations': _bu},
    'dips-assistes-elastique': {'derriere': [('barres-dips', 340, 700, 430)],
                                'devant': [('elastique', [(576, 432), (574, 652), (554, 662), (536, 650), (550, 432)])], 'articulations': {
        'hanche': (522, 500), 'epaule': (590, 366), 'cou': (608, 352), 'tete': (640, 324),
        'coude_p': (496, 350), 'poignet_p': (514, 428), 'main_p': (522, 434), 'coude_l': (498, 350), 'poignet_l': (524, 426), 'main_l': (532, 432),
        'genou_p': (556, 624), 'cheville_p': (429, 595), 'pied_p': (373, 590), 'genou_l': (544, 628), 'cheville_l': (426, 574), 'pied_l': (370, 552)}},
    'etirement-avant-bras': {'articulations': bras(corps(
        (520, 444), 180, bl=(90, 90, 0), jp=(4, 0, 90), jl=(-6, -4, 90)), 'p', (520, 294), (680, 352), (702, 318), s=1)},
    'face-pull-elastique': {'vue': 'trois-quarts', 'derriere': [('mur', _ancre[0], 'd'), ('elastique', [_ancre, _fp['main_l']]),
                                                                    ('elastique', [_ancre, _fp['main_p']])], 'articulations': _fp},
    'hip-thrust-barre': {'derriere': [('banc', 326, 420, 598)], 'devant': [('disque', 560, 508)], 'articulations': _ht},
    'mollets-assis-halteres': {'derriere': [('banc', 240, 500, 582), ('marche', 630, 750, 672), ('haltere', 596, 441, 90)],
                               'devant': [('haltere', 606, 439, 90)], 'articulations': _ma},
    'oiseau-halteres': {'vue': 'trois-quarts', 'derriere': [('haltere', _oi['main_l'][0], _oi['main_l'][1], -15)],
                        'devant': [('haltere', _oi['main_p'][0], _oi['main_p'][1], -15)], 'articulations': _oi},
    'pullover-haltere': {'derriere': [('banc', 430, 524, 582)], 'devant': [('haltere-bout', _pu['main_p'][0], _pu['main_p'][1])], 'articulations': _pu},
    'rowing-menton-halteres': {'vue': 'face', 'devant': [('haltere', _rm['main_p'][0], _rm['main_p'][1], 0),
                                                          ('haltere', _rm['main_l'][0], _rm['main_l'][1], 0)], 'articulations': _rm},
    'tirage-vertical-poulie': {'derriere': [('poulie', 690, 770), ('barre', 124, 470, 720), ('cable', [(482, 130), (482, 404)]),
                                            ('banc', 380, 520, 582), ('barre', 528, 545, 612)], 'articulations': _tv},
    'cercles-epaules': {'vue': 'face', 'articulations': _ce},
}
