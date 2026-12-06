# Lot 4
from math import hypot, sqrt

from poses import SOL_T, corps, d, face, maj  # noqa: F401

POSES_LOT: dict[str, dict] = {}


def seg(a, b, l1, l2, s):
    """Deux segments l1 puis l2 de a vers b : renvoie (articulation, extrémité réellement atteinte). s = ±1 : côté du pli."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    dist = hypot(dx, dy)
    if dist > l1 + l2 - 1:
        print(f'  ! hors de portée : {dist:.0f} > {l1 + l2}')
        dist = l1 + l2 - 1
    ux, uy = dx / hypot(dx, dy), dy / hypot(dx, dy)
    p = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = sqrt(max(l1 * l1 - p * p, 0))
    k = (a[0] + ux * p - s * uy * h, a[1] + uy * p + s * ux * h)
    e = (a[0] + ux * dist, a[1] + uy * dist)
    return (round(k[0]), round(k[1])), (round(e[0]), round(e[1]))


def bras(j, c, sh, cible, s, main=None):
    co, po = seg(sh, cible, 95, 80, s)
    if main is None:
        ux, uy = po[0] - co[0], po[1] - co[1]
        n = hypot(ux, uy)
        main = (round(po[0] + 40 * ux / n), round(po[1] + 40 * uy / n))
    elif isinstance(main, (int, float)):
        main = d(po, main, 40)
    j |= {f'coude_{c}': co, f'poignet_{c}': po, f'main_{c}': main}


def jambe(j, c, hanche, cible, s, pied=90):
    ge, ch = seg(hanche, cible, 130, 130, s)
    j |= {f'genou_{c}': ge, f'cheville_{c}': ch, f'pied_{c}': d(ch, pied, 62) if isinstance(pied, (int, float)) else pied}


def tronc(hanche, epaule, tete=None, torse=None):
    """cou et tête dans le prolongement du buste (ou de l'angle de tête donné)."""
    ux, uy = epaule[0] - hanche[0], epaule[1] - hanche[1]
    n = hypot(ux, uy)
    cou = (round(epaule[0] + 22 * ux / n), round(epaule[1] + 22 * uy / n))
    th = (round(cou[0] + 42 * ux / n), round(cou[1] + 42 * uy / n)) if tete is None else d(cou, tete, 42)
    return {'hanche': hanche, 'epaule': epaule, 'cou': cou, 'tete': th}


TAPIS = ('tapis', 110, 960, SOL_T)

# --- Élévation latérale penchée (de face, appui à gauche sur le banc, bras libre à l'horizontale) ---------------------
_H = (540, 462)
_S = d(_H, 230, 150)  # centre des épaules, buste penché de 50 degrés vers le banc
_ep_l, _ep_p = (round(_S[0] + 48 * 0.643), round(_S[1] - 48 * 0.766)), (round(_S[0] - 48 * 0.643), round(_S[1] + 48 * 0.766))
_j = {'epaule': _S, 'hanche': _H, 'epaule_p': _ep_p, 'epaule_l': _ep_l, 'hanche_p': (_H[0] - 26, _H[1]), 'hanche_l': (_H[0] + 26, _H[1])}
_cou = d(_S, 230, 20)
_j |= {'cou': _cou, 'tete': (_cou[0] - 8, _cou[1] - 42)}
bras(_j, 'p', _ep_p, (372, 566), 1, main=(372, 586))
_j |= {'coude_l': d(_ep_l, 88, 95)}
_j |= {'poignet_l': d(_j['coude_l'], 80, 80)}
_j |= {'main_l': d(_j['poignet_l'], 78, 36)}
jambe(_j, 'p', _j['hanche_p'], (496, 698), 1, pied=(470, 712))
jambe(_j, 'l', _j['hanche_l'], (596, 698), -1, pied=(622, 712))
_hm = _j['main_l']
POSES_LOT['elevation-laterale-penchee-haltere'] = {
    'vue': 'face', 'derriere': [('banc', 230, 450, 582)], 'devant': [('haltere-bout', _hm[0] + 6, _hm[1] - 2)], 'articulations': _j}

# --- Glissade des ischio-jambiers (pont, talons glissés loin des fessiers) -------------------------------------------
_hip = (560, 580)
_j = tronc(_hip, d(_hip, 56, 150), tete=None)
_j |= {'cou': (722, 666), 'tete': (766, 660)}
_ep = _j['epaule']
bras(_j, 'p', _ep, (520, 688), -1)
bras(_j, 'l', _ep, (524, 692), -1)
jambe(_j, 'p', _hip, (320, 678), 1, pied=190)
jambe(_j, 'l', _hip, (330, 682), 1, pied=190)
POSES_LOT['glissade-ischio'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Nordic inversé (à genoux, buste et cuisses en ligne, penchés en arrière) ----------------------------------------
_kn = (580, 682)
_hip = d(_kn, 205, 130)
_j = tronc(_hip, d(_hip, 205, 150), tete=195)
_j |= {'genou_p': _kn, 'cheville_p': (450, 686), 'pied_p': (390, 694), 'genou_l': (_kn[0] - 6, _kn[1] - 2), 'cheville_l': (444, 683), 'pied_l': (384, 691)}
_ep = _j['epaule']
bras(_j, 'p', _ep, d(_ep, 32, 172), 1)
bras(_j, 'l', _ep, d(_ep, 28, 172), 1)
POSES_LOT['nordic-inverse'] = {'derriere': [('tapis', 440, 700, SOL_T)], 'articulations': _j}

# --- Traction en supination (de face, menton au-dessus de la barre, coudes vers les côtes) -----------------------------
def _traction(cx, hy_ep, barre, y_cou, anneaux):
    j = face(cx=cx, hy=hy_ep + 150, buste=150)
    j |= {'cou': (cx, hy_ep - 20), 'tete': (cx, hy_ep - 62)}
    for c, sg in (('p', -1), ('l', 1)):
        e = (cx + sg * 48, hy_ep)
        j |= {f'coude_{c}': (e[0] + sg * 8, e[1] + 95), f'poignet_{c}': (e[0] + sg * 2, e[1] + 15), f'main_{c}': (e[0] + sg * 2, e[1] - 25)}
        h = (cx + sg * 26, hy_ep + 150)
        j |= {f'genou_{c}': (h[0] + sg * 2, h[1] + 130), f'cheville_{c}': (h[0] + sg * 4, h[1] + 260), f'pied_{c}': (h[0] + sg * 10, h[1] + 310)}
    return j


POSES_LOT['traction-supination'] = {'vue': 'face', 'derriere': [('barre', 185, 60, 960)], 'articulations': _traction(500, 190, 185, 170, False)}

# --- Traction prise neutre (de face, anneaux, menton au niveau des mains) ---------------------------------------------
POSES_LOT['traction-neutre'] = {'vue': 'face', 'derriere': [('anneaux', 450, 210, 24), ('anneaux', 550, 210, 24)],
                                'articulations': _traction(500, 215, 210, 195, True)}

# --- Assis-debout sur une chaise (de profil, fesses juste décollées, buste penché, bras en avant) ---------------------
_hip = (410, 535)
_j = tronc(_hip, d(_hip, 135, 150), tete=160)
_ep = _j['epaule']
bras(_j, 'p', _ep, d(_ep, 86, 170), 1)
bras(_j, 'l', _ep, d(_ep, 90, 170), 1)
jambe(_j, 'p', _hip, (520, 696), -1, pied=(580, 708))
jambe(_j, 'l', _hip, (526, 697), -1, pied=(586, 709))
POSES_LOT['assis-debout-chaise'] = {'derriere': [('chaise', 300, 450, 582, 'g')], 'articulations': _j}

# --- Curl des poignets (assis sur un banc, avant-bras sur la cuisse, poignet en haut) ----------------------------------
_hip = (450, 557)
_j = tronc(_hip, d(_hip, 138, 150), tete=150)
_j |= {'genou_p': (580, 560), 'cheville_p': (586, 690), 'pied_p': (646, 704), 'genou_l': (578, 566), 'cheville_l': (584, 692), 'pied_l': (644, 706)}
_j |= {'coude_p': (560, 539), 'poignet_p': (640, 550), 'main_p': d((640, 550), 128, 40),
       'coude_l': (548, 540), 'poignet_l': (626, 556), 'main_l': (662, 556)}
POSES_LOT['curl-poignet-haltere'] = {'derriere': [('banc', 330, 520, 582)], 'devant': [('haltere-bout', 676, 518)], 'articulations': _j}

# --- Écarté incliné (dossier à 30 degrés, haltères au-dessus de la poitrine, coudes légèrement fléchis) ------------------
_hip = (440, 556)
_dir, _n = (0.866, -0.5), (0.5, 0.866)
_sh = (round(_hip[0] + 150 * _dir[0]), round(_hip[1] + 150 * _dir[1]))
_j = tronc(_hip, _sh)
_j |= {'genou_p': (312, 570), 'cheville_p': (300, 698), 'pied_p': (240, 706), 'genou_l': (318, 566), 'cheville_l': (306, 696), 'pied_l': (246, 704)}
_co = d(_sh, 168, 95)
_po = d(_co, 190, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 190, 30)}
_co = d(_sh, 170, 95)
_po = d(_co, 188, 80)
_j |= {'coude_l': _co, 'poignet_l': _po, 'main_l': d(_po, 188, 30)}
_pad = []
for _k in range(-4, 5):
    _o = 60 + _k * 4
    _a = (_hip[0] + _n[0] * _o + _dir[0] * -40, _hip[1] + _n[1] * _o + _dir[1] * -40)
    _b = (_hip[0] + _n[0] * _o + _dir[0] * 250, _hip[1] + _n[1] * _o + _dir[1] * 250)
    _pad.append(('cable', [(round(_a[0]), round(_a[1])), (round(_b[0]), round(_b[1]))]))
_px = round(_hip[0] + _n[0] * 60 + _dir[0] * 170)
_py = round(_hip[1] + _n[1] * 60 + _dir[1] * 170)
for _x in range(_px - 8, _px + 9, 4):
    _pad.append(('cable', [(_x, _py + 18), (_x, 712)]))
POSES_LOT['ecarte-incline-halteres'] = {
    'derriere': [('banc', 385, 480, 582)] + _pad, 'devant': [('haltere-bout', _j['main_p'][0] + 2, _j['main_p'][1] - 8)], 'articulations': _j}

# --- Étirement du soléaire (petit pas, talons au sol, les deux genoux fléchis, mains sur la cuisse avant) ----------------
_hip = (505, 500)
_j = tronc(_hip, d(_hip, 155, 150), tete=172)
jambe(_j, 'l', _hip, (440, 692), -1, pied=(500, 710))
jambe(_j, 'p', _hip, (610, 692), -1, pied=(672, 708))
_cible = ((_j['hanche'][0] + _j['genou_p'][0]) // 2 + 30, (_j['hanche'][1] + _j['genou_p'][1]) // 2 - 12)
bras(_j, 'p', _j['epaule'], _cible, -1)
bras(_j, 'l', _j['epaule'], (_cible[0] - 14, _cible[1] + 6), -1)
POSES_LOT['etirement-soleaire'] = {'articulations': _j}

# --- Gainage latéral (vue de face, avant-bras sous l'épaule, pieds empilés, corps aligné) -----------------------------
_ep = (760, 593)
_hip = (614, 628)
_ch = (361, 688)
_j = {'epaule': _ep, 'hanche': _hip, 'cou': (781, 588), 'tete': (818, 572)}
_j |= {'coude_l': (760, 688), 'poignet_l': (792, 693), 'main_l': (808, 694),
       'coude_p': (766, 498), 'poignet_p': (770, 418), 'main_p': (772, 378)}
_j |= {'genou_p': (487, 658), 'cheville_p': (361, 688), 'pied_p': (322, 682), 'genou_l': (487, 660), 'cheville_l': (362, 690), 'pied_l': (324, 686)}
POSES_LOT['gainage-lateral'] = {'vue': 'face', 'derriere': [('tapis', 110, 920, SOL_T)], 'largeur': 92, 'articulations': _j}

# --- Leg curl à l'élastique, assis au sol (ancrage au mur devant, boucle à la cheville) -------------------------------
_hip = (470, 675)
_j = tronc(_hip, d(_hip, 190, 150), tete=185)
jambe(_j, 'l', _hip, (730, 690), 1, pied=(750, 640))
jambe(_j, 'p', _hip, (596, 690), -1, pied=(622, 640))
_ep = _j['epaule']
bras(_j, 'p', _ep, (396, 672), 1, main=(386, 694))
bras(_j, 'l', _ep, (404, 674), 1, main=(396, 695))
_ch = _j['cheville_p']
POSES_LOT['leg-curl-elastique'] = {'derriere': [TAPIS, ('mur', 900, 'd')], 'devant': [('elastique', [(900, 626), (_ch[0] + 4, _ch[1] - 4)])], 'articulations': _j}

# --- Nordic curl (chevilles sous un canapé, corps droit du genou à la tête, penché en avant) -------------------------
_kn = (560, 682)
_hip = d(_kn, 140, 130)
_sh = d(_hip, 140, 150)
_j = tronc(_hip, _sh, tete=125)
_j |= {'genou_p': _kn, 'cheville_p': (432, 685), 'pied_p': (372, 692), 'genou_l': (566, 683), 'cheville_l': (438, 686), 'pied_l': (378, 693)}
bras(_j, 'p', _sh, (_sh[0] + 52, _sh[1] + 118), 1)
bras(_j, 'l', _sh, (_sh[0] + 62, _sh[1] + 110), 1)
POSES_LOT['nordic-curl'] = {'derriere': [('tapis', 470, 700, SOL_T)], 'devant': [('canape', 220, 440)], 'articulations': _j}

# --- Pompe mains écartées (vue de face un peu en hauteur : mains au premier plan, corps qui s'éloigne vers le haut) ---------
_j = {'epaule': (500, 618), 'epaule_p': (440, 618), 'epaule_l': (560, 618), 'hanche': (500, 520), 'hanche_p': (478, 520), 'hanche_l': (522, 520),
      'cou': (500, 630), 'tete': (500, 654)}
bras(_j, 'p', _j['epaule_p'], (386, 688), 1, main=(378, 697))
bras(_j, 'l', _j['epaule_l'], (614, 688), -1, main=(622, 697))
_j |= {'genou_p': (482, 466), 'cheville_p': (484, 430), 'pied_p': (484, 412), 'genou_l': (518, 466), 'cheville_l': (516, 430), 'pied_l': (516, 412)}
POSES_LOT['pompe-large'] = {'vue': 'face', 'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': _j}

# --- Rotation russe (assis en V, buste incliné à 40 degrés, haltère au niveau du bassin d'un côté) ---------------------
_hip = (430, 675)
_sh = d(_hip, 220, 150)
_j = tronc(_hip, _sh, tete=205)
jambe(_j, 'p', _hip, (592, 694), -1, pied=(652, 706))
jambe(_j, 'l', _hip, (584, 694), -1, pied=(644, 706))
_P = (_hip[0] + (_sh[0] - _hip[0]) * 0.32, _hip[1] + (_sh[1] - _hip[1]) * 0.32)
_main = (round(_P[0] + 0.766 * 62), round(_P[1] - 0.643 * 62))
bras(_j, 'p', _sh, _main, 1)
bras(_j, 'l', _sh, (_main[0] - 6, _main[1] + 4), 1)
POSES_LOT['rotation-russe-haltere'] = {'derriere': [TAPIS], 'devant': [('haltere-bout', _main[0] + 4, _main[1] + 2)], 'articulations': _j}

# --- Squat espagnol (élastique derrière les genoux, ancré à un poteau devant, tibias verticaux) ----------------------
_kn = (584, 568)
_hip = d(_kn, -86, 130)
_sh = d(_hip, 200, 150)
_j = tronc(_hip, _sh, tete=190)
_j |= {'genou_p': _kn, 'cheville_p': (584, 696), 'pied_p': (646, 706), 'genou_l': (578, 570), 'cheville_l': (578, 696), 'pied_l': (640, 706)}
bras(_j, 'p', _sh, (446, 470), 1)
bras(_j, 'l', _sh, (438, 478), 1)
POSES_LOT['squat-espagnol'] = {'derriere': [('barre-bout', 860, 566)], 'devant': [('elastique', [(860, 566), (_kn[0] - 22, _kn[1] + 2)])], 'articulations': _j}

# --- Rentrer le menton (debout dos au mur, tête reculée contre le mur, un doigt sur le menton) -------------------------
_hip = (424, 444)
_j = tronc(_hip, (424, 294), tete=180)
_j |= {'tete': (418, 232)}
_j |= {'genou_p': (424, 574), 'cheville_p': (424, 704), 'pied_p': (486, 706), 'genou_l': (428, 574), 'cheville_l': (428, 704), 'pied_l': (490, 706)}
_main = (448, 264)
bras(_j, 'p', _j['epaule'], (_main[0] + 33, _main[1] + 22), 1, main=_main)
_j |= {'coude_l': d(_j['epaule'], 4, 95), 'poignet_l': d(d(_j['epaule'], 4, 95), 8, 80)}
_j |= {'main_l': d(_j['poignet_l'], 8, 40)}
POSES_LOT['rentrer-menton'] = {'derriere': [('mur', 380, 'g')], 'articulations': _j}
