# Lot 6d (spec 010, 8 décembre 2026) : mannequins de 20 exercices au poids du corps (appuis au mur, pompes en pic, squats,
# fentes, ponts, planche, gainage, suspensions, L-sit). Position clé de chaque exercice, matériel compris.
# Longueurs constantes : buste 150, cou 22, tête 42, bras 95, avant-bras 80, main 40, cuisse 130, jambe 130, pied 62.
# Les coudes et les genoux sont placés par une cinématique à deux segments (seg), du côté de l'« indice » donné : jamais pliés à l'envers.
from math import atan2, degrees, hypot, sqrt

from poses import SOL_T, d, face  # noqa: F401

POSES_LOT: dict[str, dict] = {}
TAPIS = ('tapis', 110, 960, SOL_T)


def ang(p, q):
    """Angle (0 = bas, 90 = droite, 180 = haut) de p vers q."""
    return degrees(atan2(q[0] - p[0], q[1] - p[1]))


def seg(a, b, l1, l2, indice):
    """Deux segments l1 puis l2 de a vers b : renvoie (articulation, extrémité atteinte), articulation du côté de « indice »."""
    dx, dy = b[0] - a[0], b[1] - a[1]
    dist = hypot(dx, dy)
    if dist > l1 + l2 - 1:
        if dist > l1 + l2 + 1:
            print(f'  ! lot6d hors de portée : {dist:.0f} > {l1 + l2} ({a} -> {b})')
        dist = l1 + l2 - 1
    ux, uy = dx / hypot(dx, dy), dy / hypot(dx, dy)
    p = (l1 * l1 - l2 * l2 + dist * dist) / (2 * dist)
    h = sqrt(max(l1 * l1 - p * p, 0))
    cands = [(a[0] + ux * p + s * -uy * h, a[1] + uy * p + s * ux * h) for s in (1, -1)]
    k = min(cands, key=lambda c: hypot(c[0] - indice[0], c[1] - indice[1]))
    return (round(k[0]), round(k[1])), (round(a[0] + ux * dist), round(a[1] + uy * dist))


def pli(a, b, s=1):
    """Indice de pli : point à 50 px du milieu de a-b, côté ventre (s = 1, regard à droite, debout) ou dos (s = -1)."""
    ux, uy = b[0] - a[0], b[1] - a[1]
    n = hypot(ux, uy)
    return ((a[0] + b[0]) / 2 + s * 50 * uy / n, (a[1] + b[1]) / 2 - s * 50 * ux / n)


def tronc(hanche, a, ta=None):
    """Buste d'angle a (0 = bas, 180 = haut), cou dans son prolongement, tête d'angle ta (a par défaut)."""
    e = d(hanche, a, 150)
    cou = d(e, a, 22)
    return {'hanche': hanche, 'epaule': e, 'cou': cou, 'tete': d(cou, a if ta is None else ta, 42)}


def bras(j, c, cible, indice, main=None):
    """Bras c vers la cible : coude du côté de l'indice. main = angle de la main (sinon dans le prolongement de l'avant-bras)."""
    s = j.get(f'epaule_{c}', j['epaule'])
    co, po = seg(s, cible, 95, 80, indice)
    if main is None:
        ux, uy = po[0] - co[0], po[1] - co[1]
        n = hypot(ux, uy)
        m = (round(po[0] + 40 * ux / n), round(po[1] + 40 * uy / n))
    else:
        m = d(po, main, 40)
    j |= {f'coude_{c}': co, f'poignet_{c}': po, f'main_{c}': m}


def jambe(j, c, cible, indice, pied=84):
    """Jambe c vers la cheville visée : genou du côté de l'indice. pied = angle du pied (84 = à plat vers l'avant)."""
    h = j.get(f'hanche_{c}', j['hanche'])
    ge, ch = seg(h, cible, 130, 130, indice)
    j |= {f'genou_{c}': ge, f'cheville_{c}': ch, f'pied_{c}': d(ch, pied, 62)}


def mains_hanches(j, c, indice):
    """Main posée sur la hanche (de profil) : poignet près de la crête iliaque, main vers l'avant."""
    h = j['hanche']
    bras(j, c, (h[0] + 6, h[1] - 38), indice, main=110)


# --- Pompe murale : bas du mouvement, poitrine près du mur, corps en ligne, talons au sol ----------------------------
_A = (492, 700)
_j = tronc(d(_A, 158, 260), 158, 150)
jambe(_j, 'p', _A, pli(_j['hanche'], _A))
jambe(_j, 'l', (494, 700), pli(_j['hanche'], (494, 700)))
bras(_j, 'p', (778, _j['epaule'][1]), (700, 410), main=180)
bras(_j, 'l', (770, _j['epaule'][1] + 6), (692, 416), main=180)
POSES_LOT['pompe-murale'] = {'derriere': [('mur', 790, 'd')], 'articulations': _j}

# --- Pompe en pic : hanches hautes (V inversé), tête entre les mains, coudes vers l'arrière --------------------------------
_H = (520, 470)
_j = tronc(_H, 33, 62)
jambe(_j, 'p', (370, 680), pli(_H, (370, 680)), pied=65)
jambe(_j, 'l', (376, 681), pli(_H, (376, 681)), pied=65)
bras(_j, 'p', (566, 694), (500, 640), main=90)  # tête devant les mains, coudes vers les genoux (spec 013)
bras(_j, 'l', (560, 692), (494, 638), main=90)
POSES_LOT['pike-push-up'] = {'derriere': [('tapis', 150, 900, 700)], 'articulations': _j}

# --- Pompe en pic pieds surélevés : orteils sur l'assise d'une chaise, buste presque vertical -----------------------------
_H = (561, 455)
_j = tronc(_H, 15, 40)
jambe(_j, 'p', (312, 532), pli(_H, (312, 532)), pied=42)
jambe(_j, 'l', (318, 533), pli(_H, (318, 533)), pied=42)
bras(_j, 'p', (572, 694), (506, 646), main=90)  # tête devant les mains, coudes vers l'arrière (spec 013)
bras(_j, 'l', (566, 692), (500, 644), main=90)
POSES_LOT['pike-push-up-sureleve'] = {'derriere': [('tapis', 150, 900, 700), ('chaise', 200, 400, 582, 'g')], 'articulations': _j}

# --- Suspension à la barre : portique à deux montants, bras tendus, genoux pliés, jambes croisées derrière ---------------
_j = {'hanche': (492, 425), 'epaule': (504, 275)}
_j |= {'cou': d(_j['epaule'], 172, 22), 'tete': (546, 220)}
_j['tete'] = d(_j['cou'], 140, 42)
_j |= {'coude_p': (504, 180), 'poignet_p': (504, 100), 'main_p': (504, 60),
       'coude_l': (498, 180), 'poignet_l': (498, 100), 'main_l': (498, 60)}
_j |= {'genou_p': d(_j['hanche'], 8, 130), 'genou_l': d(_j['hanche'], 12, 130)}
_j |= {'cheville_p': d(_j['genou_p'], -62, 130), 'cheville_l': d(_j['genou_l'], -72, 130)}
_j |= {'pied_p': d(_j['cheville_p'], -62 + 65, 62), 'pied_l': d(_j['cheville_l'], -72 + 60, 62)}
POSES_LOT['suspension-barre'] = {'derriere': [('barres-dips', 290, 710, 70)], 'articulations': _j}

# --- Squat au poids du corps : bas du mouvement, bras tendus devant pour l'équilibre -------------------------------------
_H = (447, 619)
_j = tronc(_H, ang(_H, (510, 483)), 160)
jambe(_j, 'p', (500, 702), (580, 596))
jambe(_j, 'l', (494, 700), (576, 594))
bras(_j, 'p', d(_j['epaule'], 90, 175), (560, 483), main=90)
bras(_j, 'l', d(_j['epaule'], 88, 175), (560, 487), main=88)
POSES_LOT['squat-poids-du-corps'] = {'articulations': _j}

# --- Fente avant : point bas, jambe de travail (p) devant, genou arrière près du sol, talon arrière levé, mains aux hanches
_H = (520, 570)
_j = tronc(_H, 180)
_j |= {'genou_p': (650, 570), 'cheville_p': (650, 700), 'pied_p': d((650, 700), 84, 62)}
jambe(_j, 'l', (330, 648), (452, 690), pied=-20)
mains_hanches(_j, 'p', (468, 490))
mains_hanches(_j, 'l', (474, 496))
POSES_LOT['fente-avant'] = {'articulations': _j}

# --- Fente arrière : point bas, jambe de travail (p) plantée devant, l'autre jambe loin derrière, talon levé ---------------
_H = (540, 572)
_j = tronc(_H, 176)
_j |= {'genou_p': (670, 572), 'cheville_p': (670, 702), 'pied_p': d((670, 702), 84, 62)}
jambe(_j, 'l', (322, 642), (448, 690), pied=-20)
mains_hanches(_j, 'p', (488, 492))
mains_hanches(_j, 'l', (494, 498))
POSES_LOT['fente-arriere'] = {'articulations': _j}

# --- Fente latérale (de face) : grand pas à la droite de l'homme (côté « p », à gauche de l'image), l'autre jambe tendue -----
_j = face(cx=450, hy=584)
jambe(_j, 'p', (296, 700), (300, 590), pied=84)
jambe(_j, 'l', (700, 700), (590, 640), pied=84)
_j['pied_p'] = (_j['cheville_p'][0] - 14, _j['cheville_p'][1] + 12)
_j['pied_l'] = (_j['cheville_l'][0] + 14, _j['cheville_l'][1] + 12)
bras(_j, 'p', (442, 470), (400, 520), main=70)
bras(_j, 'l', (458, 474), (498, 524), main=290)
POSES_LOT['fente-laterale'] = {'vue': 'face', 'articulations': _j}

# --- Fente bulgare : dessus du pied arrière sur l'assise d'une chaise, genou avant à 90 degrés, mains aux hanches ----------
_H = (490, 570)
_j = tronc(_H, 180)
_j |= {'genou_p': (620, 570), 'cheville_p': (620, 700), 'pied_p': d((620, 700), 84, 62)}
_j |= {'cheville_l': (352, 568), 'pied_l': (290, 568)}
_j['genou_l'] = seg(_H, _j['cheville_l'], 130, 130, (430, 690))[0]
mains_hanches(_j, 'p', (438, 490))
mains_hanches(_j, 'l', (444, 496))
POSES_LOT['fente-bulgare'] = {'derriere': [('chaise', 170, 392, 582, 'g')], 'articulations': _j}

# --- Montée sur marche : en haut, jambe d'appui (p) tendue sur la marche, genou libre à hauteur de hanche ----------------
_H = (500, 305)
_j = tronc(_H, 180)
_j |= {'genou_p': (502, 435), 'cheville_p': (500, 565), 'pied_p': d((500, 565), 84, 62)}
_j |= {'genou_l': (630, 309), 'cheville_l': d((630, 309), -8, 130)}
_j['pied_l'] = d(_j['cheville_l'], 50, 62)
mains_hanches(_j, 'p', (448, 228))
mains_hanches(_j, 'l', (454, 234))
POSES_LOT['montee-sur-marche'] = {'derriere': [('marche', 420, 620, 582)], 'articulations': _j}

# --- Shrimp squat : bas, appui sur la jambe p (talon à plat), genou libre près du sol, pied tenu derrière par la main ------
_H = (445, 600)
_j = tronc(_H, 160, 165)
jambe(_j, 'p', (500, 700), (580, 590))
_j['genou_l'] = d(_H, -58, 130)
_j['cheville_l'] = d(_j['genou_l'], 169, 130)
_j['pied_l'] = d(_j['cheville_l'], -105, 62)
bras(_j, 'p', d(_j['epaule'], 92, 170), (590, 470), main=92)
bras(_j, 'l', (_j['cheville_l'][0] + 12, _j['cheville_l'][1] + 8), (390, 470))
POSES_LOT['shrimp-squat'] = {'articulations': _j}

# --- Sissy squat : sur la pointe des pieds, genoux loin devant, corps d'une pièce du genou à la tête, bras devant -----------
_K = (542, 558)
_H = (450, 466)
_j = tronc(_H, ang(_H, d(_H, -135, 150)) % 360, 200)
jambe(_j, 'p', (450, 650), (545, 560), pied=25)
jambe(_j, 'l', (440, 652), (535, 562), pied=25)
bras(_j, 'p', d(_j['epaule'], 90, 170), (440, 400), main=90)
bras(_j, 'l', d(_j['epaule'], 88, 170), (440, 400), main=88)
POSES_LOT['sissy-squat'] = {'articulations': _j}

# --- Chaise murale : dos, épaules et tête contre le mur, cuisses horizontales, genoux au-dessus des chevilles --------------
_H = (342, 568)
_j = tronc(_H, 180)
_j |= {'genou_p': (472, 568), 'cheville_p': (472, 698), 'pied_p': d((472, 698), 84, 62),
       'genou_l': (476, 568), 'cheville_l': (476, 698), 'pied_l': d((476, 698), 84, 62)}
bras(_j, 'p', (380, 436), (418, 496))
bras(_j, 'l', (372, 446), (412, 504))
POSES_LOT['chaise-murale'] = {'derriere': [('mur', 300, 'g')], 'articulations': _j}

# --- Pont fessier : en haut, épaules, hanches et genoux alignés, pieds à plat, bras le long du corps sur le tapis ---------
_S = (622, 670)
_u = ((362 - 622) / hypot(260, 102), (568 - 670) / hypot(260, 102))
_H = (round(_S[0] + 150 * _u[0]), round(_S[1] + 150 * _u[1]))
_j = tronc(_H, ang(_H, _S), 98)  # tête posée sur le tapis (spec 013)
_j |= {'genou_p': (362, 568), 'cheville_p': (362, 698), 'pied_p': d((362, 698), -84, 62),
       'genou_l': (363, 568), 'cheville_l': (363, 698), 'pied_l': d((363, 698), -84, 62)}
bras(_j, 'p', (452, 690), (530, 694), main=-90)
bras(_j, 'l', (458, 686), (532, 690), main=-90)
POSES_LOT['pont-fessier'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Pont fessier unijambiste : appui sur le pied p, jambe libre (l) tendue dans le prolongement de la cuisse -------------
_j = dict(_j)
_j |= {'genou_l': (362, 568), 'cheville_l': d(_H, ang(_H, (362, 568)), 260), 'pied_l': (0, 0)}
_j['pied_l'] = d(_j['cheville_l'], 159, 62)
bras(_j, 'l', (458, 686), (532, 690), main=-90)
POSES_LOT['pont-fessier-unilateral'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Planche sur les avant-bras : coudes sous les épaules, sur la pointe des pieds, corps droit ---------------------------
_S = (650, 596)
_H = (501, 613)
_j = tronc(_H, ang(_H, _S), 80)
_j |= {'genou_p': (372, 628), 'cheville_p': (243, 642), 'pied_p': d((243, 642), 12, 62),
       'genou_l': (374, 628), 'cheville_l': (246, 642), 'pied_l': d((246, 642), 12, 62)}
_j |= {'coude_p': (650, 691), 'poignet_p': (730, 693), 'main_p': (770, 694),
       'coude_l': (653, 691), 'poignet_l': (733, 693), 'main_l': (773, 694)}
POSES_LOT['planche'] = {'derriere': [('tapis', 110, 900, 700)], 'articulations': _j}

# --- Crunch au sol : tête et épaules enroulées, bas du dos au sol, genoux pliés, mains aux tempes ------------------------
_H = (520, 668)
_S = (663, 622)
_j = tronc(_H, ang(_H, _S), 170)
jambe(_j, 'p', (405, 698), (440, 570), pied=-84)
jambe(_j, 'l', (412, 698), (448, 572), pied=-84)
bras(_j, 'p', (_j['tete'][0] + 4, _j['tete'][1] + 22), (600, 560), main=50)
bras(_j, 'l', (_j['tete'][0] + 14, _j['tete'][1] + 34), (590, 556), main=50)
POSES_LOT['crunch'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Relevé de genoux suspendu : portique, bras tendus, genoux montés vers la poitrine ------------------------------------
_j = {'hanche': (492, 425), 'epaule': (504, 275)}
_j |= {'cou': d(_j['epaule'], 172, 22)}
_j['tete'] = d(_j['cou'], 140, 42)
_j |= {'coude_p': (504, 180), 'poignet_p': (504, 100), 'main_p': (504, 60),
       'coude_l': (498, 180), 'poignet_l': (498, 100), 'main_l': (498, 60)}
_j |= {'genou_p': d(_j['hanche'], 135, 130), 'genou_l': d(_j['hanche'], 131, 130)}
_j |= {'cheville_p': d(_j['genou_p'], -10, 130), 'cheville_l': d(_j['genou_l'], -14, 130)}
_j |= {'pied_p': d(_j['cheville_p'], 40, 62), 'pied_l': d(_j['cheville_l'], 36, 62)}
POSES_LOT['releve-genoux-suspendu'] = {'derriere': [('barres-dips', 290, 710, 70)], 'articulations': _j}

# --- L-sit : mains sur deux parallettes basses, bras verrouillés, jambes tendues à l'horizontale devant -------------------
_j = tronc((584, 611), 180)
_j['epaule'] = (590, 461)
_j |= {'cou': (590, 439), 'tete': (590, 397)}
_j |= {'coude_p': (590, 556), 'poignet_p': (590, 636), 'main_p': d((590, 636), 80, 40),
       'coude_l': (594, 556), 'poignet_l': (594, 636), 'main_l': d((594, 636), 80, 40)}
_j |= {'genou_p': (714, 611), 'cheville_p': (844, 611), 'pied_p': d((844, 611), 96, 62),
       'genou_l': (714, 616), 'cheville_l': (844, 616), 'pied_l': d((844, 616), 96, 62)}
POSES_LOT['l-sit'] = {'derriere': [('barres-dips', 548, 640, 650)], 'articulations': _j}

# --- Mountain climber : planche haute, bras tendus sous les épaules, un genou (p) ramené vers la poitrine ------------------
_S = (640, 513)
_u = (-0.943, 0.334)
_H = (round(_S[0] + 150 * _u[0]), round(_S[1] + 150 * _u[1]))
_j = tronc(_H, ang(_H, _S), 80)
_j |= {'genou_l': (round(_H[0] + 130 * _u[0]), round(_H[1] + 130 * _u[1])), 'cheville_l': (round(_H[0] + 260 * _u[0]), round(_H[1] + 260 * _u[1]))}
_j['pied_l'] = d(_j['cheville_l'], 15, 62)
_j['genou_p'] = d(_H, 85, 130)
_j['cheville_p'] = d(_j['genou_p'], -50, 130)
_j['pied_p'] = d(_j['cheville_p'], 60, 62)
_j |= {'coude_p': (640, 608), 'poignet_p': (640, 688), 'main_p': d((640, 688), 95, 40),
       'coude_l': (644, 608), 'poignet_l': (644, 688), 'main_l': d((644, 688), 95, 40)}
POSES_LOT['mountain-climber'] = {'derriere': [('tapis', 110, 900, 700)], 'articulations': _j}
