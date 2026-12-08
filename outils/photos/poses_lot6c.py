# Lot 6c (spec 010, 8 décembre 2026) : élastiques, mini-bande, poulie et anneaux (26 exercices).
# Les membres sont placés par cinématique inverse à deux segments (bras 95 + 80, jambe 130 + 130) : on donne le poignet ou
# la cheville voulu, le coude ou le genou en découle (côté du pli : sens +1 / -1). Les longueurs restent donc constantes.
from math import acos, atan2, cos, degrees, hypot, radians, sin

from poses import SOL_T, d, face, maj  # noqa: F401

POSES_LOT: dict[str, dict] = {}


def _ik(a, b, l1, l2, sens=1):
    """Articulation du milieu (coude, genou) entre a et b ; sens = côté du pli."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    dist = max(min(hypot(dx, dy), l1 + l2 - 0.01), abs(l1 - l2) + 0.01)
    k = degrees(acos((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist)))
    return d(a, degrees(atan2(dx, dy)) - sens * k, l1)


def _tronc(h, buste=180, tete=None):
    e = d(h, buste, 150)
    cou = d(e, buste, 22)
    return {'hanche': h, 'epaule': e, 'cou': cou, 'tete': d(cou, buste if tete is None else tete, 42)}


def _bras(j, c, po, sens=1, main=None):
    """Bras c ('p' ou 'l') : poignet po, coude déduit, main prolongeant l'avant-bras (ou main donnée)."""
    e = j.get(f'epaule_{c}', j['epaule'])
    co = _ik(e, po, 95, 80, sens)
    if main is None:
        n = hypot(po[0] - co[0], po[1] - co[1]) or 1
        main = (round(po[0] + 40 * (po[0] - co[0]) / n), round(po[1] + 40 * (po[1] - co[1]) / n))
    j[f'coude_{c}'], j[f'poignet_{c}'], j[f'main_{c}'] = co, po, main


def _jambe(j, c, ch, sens=-1, pied=90, pied_pt=None):
    """Jambe c : cheville ch, genou déduit ; pied = angle de la pointe (0 = vers le bas, 90 = vers l'avant)."""
    h = j.get(f'hanche_{c}', j['hanche'])
    j[f'genou_{c}'], j[f'cheville_{c}'] = _ik(h, ch, 130, 130, sens), ch
    j[f'pied_{c}'] = pied_pt or d(ch, pied, 62)


def _vers(a, b, t):
    return (round(a[0] + (b[0] - a[0]) * t), round(a[1] + (b[1] - a[1]) * t))


def _bande_cuisse(j, c, t=0.78, larg=27):
    """Mini-bande vue de profil : petit trait en travers de la cuisse c, juste au-dessus du genou."""
    x, y = _vers(j[f'hanche_{c}'] if f'hanche_{c}' in j else j['hanche'], j[f'genou_{c}'], t)
    h, g = (j[f'hanche_{c}'] if f'hanche_{c}' in j else j['hanche']), j[f'genou_{c}']
    n = hypot(g[0] - h[0], g[1] - h[1])
    px, py = -(g[1] - h[1]) / n * larg, (g[0] - h[0]) / n * larg
    return [(round(x - px), round(y - py)), (round(x + px), round(y + py))]


# --- Élastique, haut du corps -------------------------------------------------------------------------------------------
# Développé poitrine : élastique ancré derrière à hauteur de poitrine, bras tendus devant, fente légère.
_j = _tronc((520, 470))
_jambe(_j, 'p', (600, 704))
_jambe(_j, 'l', (430, 704), pied=82)
_bras(_j, 'p', (690, 322))
_bras(_j, 'l', (684, 316))
POSES_LOT['developpe-elastique'] = {'derriere': [('mur', 200, 'g'), ('elastique', [(204, 318), (500, 318)])],
                                    'devant': [('elastique', [(566, 322), _j['main_p']])], 'articulations': _j}

# Rowing assis : assis au sol jambes presque tendues, élastique sous les plantes, coudes tirés derrière le buste.
_j = _tronc((400, 676))
_jambe(_j, 'p', (650, 676), sens=-1, pied=170)
_jambe(_j, 'l', (656, 680), sens=-1, pied=170)
_bras(_j, 'p', (440, 598))
_bras(_j, 'l', (446, 594))
POSES_LOT['rowing-elastique-assis'] = {'derriere': [('tapis', 150, 800, SOL_T)],
                                       'devant': [('elastique', [_j['main_p'], (670, 646), _j['main_l']])], 'articulations': _j}

# Tirage vertical : de face, élastique noué en haut de la porte, coudes descendus le long du buste, mains hautes.
_j = face(bp=(-25, 175), bl=(25, -175))
_bras(_j, 'p', (420, 308), sens=-1)
_bras(_j, 'l', (580, 308), sens=1)
POSES_LOT['tirage-vertical-elastique'] = {'vue': 'face', 'derriere': [('porte', 380, 620)],
                                          'devant': [('elastique', [_j['main_p'], (500, 152), _j['main_l']])], 'articulations': _j}

# Tirage bras tendus : de profil, face à la porte, buste penché, bras tendus descendus devant les cuisses.
_j = _tronc((470, 452), 160, 150)
_jambe(_j, 'p', (490, 704))
_jambe(_j, 'l', (470, 704))
_bras(_j, 'p', (548, 480))
_bras(_j, 'l', (542, 474))
POSES_LOT['tirage-bras-tendus-elastique'] = {'derriere': [('mur', 840, 'd')],
                                             'devant': [('elastique', [(836, 112), _j['main_p']])], 'articulations': _j}

# Pull-apart : de face, bras tendus à hauteur d'épaule, mains écartées, élastique tendu en travers de la poitrine.
_j = face(bp=(-90, -90), bl=(90, 90))
POSES_LOT['pull-apart-elastique'] = {'vue': 'face', 'devant': [('elastique', [_j['main_p'], _j['main_l']])], 'articulations': _j}

# Rotation interne : de face, élastique fixé à gauche à hauteur du coude, coude au flanc, main ramenée devant le ventre.
_j = face()
_bras(_j, 'p', (520, 392), sens=1, main=(556, 392))
POSES_LOT['rotation-interne-elastique'] = {'vue': 'face', 'derriere': [('mur', 160, 'g')],
                                           'devant': [('elastique', [(164, 396), _j['main_p']])], 'articulations': _j}

# Élévation latérale : de face, élastique sous les deux pieds, bras montés sur les côtés à hauteur d'épaule.
_j = face(bp=(-85, -95), bl=(85, 95))
POSES_LOT['elevation-laterale-elastique'] = {'vue': 'face', 'devant': [('elastique', [
    _j['main_p'], (_j['pied_p'][0] + 8, 716), (_j['pied_l'][0] - 8, 716), _j['main_l']])], 'articulations': _j}

# Curl : de profil, élastique sous les pieds, coudes au corps, mains montées à hauteur d'épaule.
_j = _tronc((500, 444))
_jambe(_j, 'p', (500, 704))
_jambe(_j, 'l', (490, 704))
_bras(_j, 'p', (532, 320))
_bras(_j, 'l', (526, 324))
POSES_LOT['curl-elastique'] = {'devant': [('elastique', [(532, 708), _j['main_p']])], 'articulations': _j}

# Triceps au-dessus de la tête : fente, pied avant sur l'élastique qui remonte dans le dos jusqu'aux mains, bras tendus.
_j = _tronc((500, 456), 180, 184)
_jambe(_j, 'p', (575, 704))
_jambe(_j, 'l', (425, 704))
_bras(_j, 'p', d(_j['epaule'], 176, 173), sens=1)
_bras(_j, 'l', d(_j['epaule'], 173, 172), sens=1)
POSES_LOT['extension-triceps-nuque-elastique'] = {'derriere': [('elastique', [(600, 708), (446, 540), (440, 340), _j['main_p']])],
                                                  'articulations': _j}

# Squat : élastique sous les pieds et sur les épaules, cuisses parallèles, mains jointes devant la poitrine.
_j = _tronc((410, 584), 150, 140)
_jambe(_j, 'p', (490, 704))
_jambe(_j, 'l', (480, 704))
_bras(_j, 'p', (548, 488))
_bras(_j, 'l', (542, 484))
POSES_LOT['squat-elastique'] = {'devant': [('elastique', [(506, 708), (484, 444)])], 'articulations': _j}

# Soulevé de terre roumain : charnière de hanche, dos plat, élastique sous les pieds, mains devant les cuisses.
_j = _tronc((470, 462), 135, 125)
_jambe(_j, 'p', (524, 704))
_jambe(_j, 'l', (516, 702))
_bras(_j, 'p', (562, 516))
_bras(_j, 'l', (556, 512))
POSES_LOT['souleve-terre-roumain-elastique'] = {'devant': [('elastique', [(552, 708), _j['main_p']])], 'articulations': _j}

# --- Mini-bande -----------------------------------------------------------------------------------------------------------
# Pont fessier : allongé sur le dos, bassin monté, trait de la mini-bande en travers des cuisses au-dessus des genoux.
_j = {'hanche': (572, 592), 'epaule': (445, 672), 'cou': (415, 674), 'tete': (376, 670)}
_jambe(_j, 'p', (692, 706))
_jambe(_j, 'l', (682, 706))
_bras(_j, 'p', (612, 696), sens=1)
_bras(_j, 'l', (606, 694), sens=1)
POSES_LOT['pont-fessier-mini-bande'] = {'derriere': [('tapis', 150, 900, SOL_T)],
                                        'devant': [('elastique', _bande_cuisse(_j, 'p'))], 'articulations': _j}

# Marche latérale : de face, demi-squat, pas de côté, mini-bande tendue au-dessus des genoux, mains jointes devant la poitrine.
_j = face(hy=478, bp=(-10, 120), bl=(10, -120))
_j['hanche_p'], _j['hanche_l'] = (474, 478), (526, 478)
_jambe(_j, 'p', (405, 704), sens=1, pied_pt=(391, 718))
_jambe(_j, 'l', (545, 704), sens=-1, pied_pt=(559, 718))
POSES_LOT['marche-laterale-mini-bande'] = {'vue': 'face', 'devant': [('elastique', [
    _vers(_j['hanche_p'], _j['genou_p'], 0.8), _vers(_j['hanche_l'], _j['genou_l'], 0.8)])], 'articulations': _j}

# Bûcheron : de face, élastique ancré en haut à droite, buste tourné et penché, mains descendues vers le genou opposé.
_j = face()
_j |= {'epaule': (466, 300), 'epaule_p': (436, 306), 'epaule_l': (496, 294), 'cou': (464, 280), 'tete': (456, 238)}
_bras(_j, 'p', (412, 448), sens=1)
_bras(_j, 'l', (426, 450), sens=-1)
POSES_LOT['bucheron-elastique'] = {'vue': 'face', 'derriere': [('mur', 830, 'd')],
                                   'devant': [('elastique', [(834, 116), _j['main_l']])], 'articulations': _j}

# Traction assistée : portique à deux montants, menton au-dessus de la barre, boucle d'élastique nouée à la barre et sous le pied.
_j = {'epaule': (500, 172), 'cou': (500, 150), 'tete': (504, 108), 'hanche': (503, 322)}
_jambe(_j, 'p', (440, 545), pied=20)
_jambe(_j, 'l', (452, 548), pied=20)
_bras(_j, 'p', (545, 176), sens=1, main=(548, 160))
_bras(_j, 'l', (539, 178), sens=1, main=(542, 162))
POSES_LOT['traction-assistee-elastique'] = {
    'derriere': [('barres-dips', 300, 740, 156), ('elastique', [(432, 163), (430, 612), (470, 612), (452, 163)])], 'articulations': _j}

# --- Poulie ---------------------------------------------------------------------------------------------------------------
# Face pull : poulie à hauteur du visage, corde tirée vers le visage, coudes hauts.
_j = _tronc((500, 450))
_jambe(_j, 'p', (545, 704))
_jambe(_j, 'l', (460, 704))
_bras(_j, 'p', (545, 215))
_bras(_j, 'l', (540, 222))
POSES_LOT['face-pull-poulie'] = {'derriere': [('poulie', 780, 860), ('cable', [(782, 250), _j['main_p']]), ('cable', [(782, 250), _j['main_l']])],
                                 'articulations': _j}

# Écarté à la poulie : de face, deux poulies à hauteur de poitrine, bras ouverts à hauteur des épaules.
_j = face(bp=(-85, -95), bl=(85, 95))
POSES_LOT['ecarte-poulie'] = {'vue': 'face', 'derriere': [('poulie', 30, 120), ('poulie', 904, 994),
                                                          ('cable', [(122, 312), _j['main_p']]), ('cable', [(902, 312), _j['main_l']])],
                              'articulations': _j}

# Pull-through : dos à la poulie basse, corde entre les jambes, hanches reculées, buste penché, mains entre les cuisses.
_j = _tronc((470, 462), 135, 125)
_jambe(_j, 'p', (524, 704))
_jambe(_j, 'l', (516, 702))
_bras(_j, 'p', (505, 510))
_bras(_j, 'l', (499, 506))
POSES_LOT['pull-through-poulie'] = {'derriere': [('poulie', 60, 140), ('cable', [(84, 690), _j['main_p']])], 'articulations': _j}

# Kickback des fessiers : mains sur un support à hauteur de taille, jambe tirée vers l'arrière et le haut par le câble de la poulie basse.
_j = _tronc((500, 452), 150, 145)
_jambe(_j, 'p', (505, 704))
_jambe(_j, 'l', (342, 640), sens=-1, pied=-30)
_bras(_j, 'p', (650, 468))
_bras(_j, 'l', (644, 466))
POSES_LOT['kickback-fessier-poulie'] = {'derriere': [('poulie', 860, 940), ('cable', [(884, 690), _j['cheville_l']]),
                                                     ('barres-dips', 630, 720, 478)], 'articulations': _j}

# Crunch à la poulie haute : à genoux, corde contre le front, buste enroulé vers les cuisses.
_j = _tronc((480, 560), 105, 60)
_jambe(_j, 'p', (350, 690), sens=-1, pied=-90)
_j['genou_p'] = (480, 690)
_jambe(_j, 'l', (352, 692), sens=-1, pied=-90)
_j['genou_l'] = (482, 692)
_bras(_j, 'p', (690, 505))
_bras(_j, 'l', (684, 509))
POSES_LOT['crunch-poulie'] = {'derriere': [('tapis', 150, 760, SOL_T), ('poulie', 790, 870), ('cable', [(814, 130), _j['main_p']])],
                              'articulations': _j}

# --- Anneaux --------------------------------------------------------------------------------------------------------------
# Rowing : corps incliné sous les anneaux, talons au sol, coudes tirés derrière, anneaux contre la poitrine.
_j = _tronc((471, 552), 122, 130)
_jambe(_j, 'p', (250, 690), sens=1, pied=205)
_jambe(_j, 'l', (262, 692), sens=1, pied=205)
_bras(_j, 'p', (566, 452), sens=-1, main=(576, 448))
_bras(_j, 'l', (560, 456), sens=-1, main=(570, 452))
POSES_LOT['rowing-anneaux'] = {'derriere': [('tapis', 120, 700, SOL_T), ('anneaux', 590, 450, 22, 570)],
                               'devant': [('anneaux', 576, 448, 22, 556)], 'articulations': _j}

# Écarté aux anneaux : planche vue de face un peu en hauteur (mains au premier plan, corps qui s'éloigne vers le haut),
# bras ouverts, poitrine descendue entre les anneaux.
_j = {'epaule': (500, 630), 'epaule_p': (440, 630), 'epaule_l': (560, 630), 'hanche': (500, 530), 'hanche_p': (478, 530), 'hanche_l': (522, 530),
      'cou': (500, 640), 'tete': (500, 664), 'genou_p': (482, 476), 'cheville_p': (484, 440), 'pied_p': (484, 422),
      'genou_l': (518, 476), 'cheville_l': (516, 440), 'pied_l': (516, 422)}
_bras(_j, 'p', (284, 662), sens=1, main=(256, 666))
_bras(_j, 'l', (716, 662), sens=-1, main=(744, 666))
POSES_LOT['ecarte-anneaux'] = {'vue': 'face', 'derriere': [('tapis', 120, 900, SOL_T), ('anneaux', 256, 668, 22, 256), ('anneaux', 744, 668, 22, 744)],
                               'articulations': _j}

# Curl aux anneaux : corps penché en arrière, anneaux tenus vers l'avant et le haut, mains au front, coudes à hauteur d'épaule.
_j = _tronc((450, 468), 205, 195)
_jambe(_j, 'p', (560, 704))
_jambe(_j, 'l', (552, 704))
_bras(_j, 'p', (418, 270), sens=1)
_bras(_j, 'l', (412, 274), sens=1)
POSES_LOT['curl-anneaux'] = {'derriere': [('tapis', 280, 760, SOL_T), ('anneaux', 430, 262, 22, 560)],
                             'devant': [('anneaux', 424, 266, 22, 556)], 'articulations': _j}

# Extension des triceps aux anneaux : planche inclinée, coudes pliés, front près des mains entre les anneaux.
_j = _tronc((492, 566), 118, 110)
_jambe(_j, 'p', (262, 688), sens=1, pied=-72)
_jambe(_j, 'l', (276, 690), sens=1, pied=-72)
_bras(_j, 'p', (693, 456), sens=-1, main=(700, 452))
_bras(_j, 'l', (687, 460), sens=-1, main=(694, 456))
POSES_LOT['extension-triceps-anneaux'] = {'derriere': [('tapis', 120, 700, SOL_T), ('anneaux', 700, 452, 22, 700)],
                                          'devant': [('anneaux', 694, 456, 22, 694)], 'articulations': _j}

# --- Banc -----------------------------------------------------------------------------------------------------------------
# Relevé de jambes allongé sur banc : hanches au bord, mains derrière la tête sur le banc, jambes montées, bassin décollé.
_j = {'hanche': (682, 552), 'epaule': (532, 562), 'cou': (510, 562), 'tete': (468, 560)}
_jambe(_j, 'p', (727, 296), sens=-1, pied=240)
_jambe(_j, 'l', (722, 300), sens=-1, pied=240)
_bras(_j, 'p', (402, 568), sens=1, main=(372, 578))
_bras(_j, 'l', (396, 572), sens=1, main=(366, 580))
POSES_LOT['releve-jambes-banc'] = {'derriere': [('banc', 360, 700, 582)], 'articulations': _j}

# Écarté aux anneaux, revu de profil : corps gainé incliné, pieds au sol, bras ouverts vers le bas sous la poitrine,
# anneaux pendus de leur attache en haut (la vue de face en plongée se lisait mal).
_ch = (300, 656)
_h = d(_ch, 115, 260)
_j = _tronc(_h, 115, 112)
_jambe(_j, 'p', _ch, pied=28)
_jambe(_j, 'l', (306, 658), pied=28)
_bras(_j, 'p', (700, 652), sens=1, main=(710, 664))
_bras(_j, 'l', (692, 656), sens=1, main=(702, 668))
POSES_LOT['ecarte-anneaux'] = {'derriere': [('tapis', 120, 900, SOL_T), ('anneaux', 702, 668, 22, 702)],
                               'devant': [('anneaux', 710, 664, 22, 712)], 'articulations': _j}
