# Lot 6a : échauffement, mobilité et étirements (35 exercices).
# Convention des mannequins : profil = regard vers la droite, sol des pieds y = 712 ; « p » = membre côté appareil / qui travaille.
from math import cos, pi, sin

from poses import SOL_T, corps, d, face, maj  # noqa: F401
from poses_lot4 import bras, jambe, seg, tronc  # noqa: F401

POSES_LOT: dict[str, dict] = {}
TAPIS = ('tapis', 110, 960, SOL_T)


def _fixe(j, **k):
    j.update(k)
    return j


# --- Échauffement debout (profil) --------------------------------------------------------------------------------------
# Marche sur place : genou p à mi-hauteur, bras en opposition coudes pliés.
POSES_LOT['marche-rapide-sur-place'] = {'articulations': corps(
    (500, 448), 180, bp=(-35, 10), bl=(35, 125), jp=(65, 0, 80), jl=(0, 0, 90))}

# Montées de genoux : genou à hauteur de hanche, sur l'avant du pied d'appui, buste droit.
POSES_LOT['montees-genoux'] = {'articulations': corps(
    (500, 424), 180, bp=(-45, 45), bl=(40, 125), jp=(90, 0, 70), jl=(0, 0, 60))}

# Talons aux fesses : cuisses presque verticales, talon p près de la fesse.
POSES_LOT['talons-fesses'] = {'articulations': corps(
    (500, 424), 180, bp=(-45, 45), bl=(40, 125), jp=(4, -160, -110), jl=(0, 0, 60))}

# --- Jumping jack (de face) ---------------------------------------------------------------------------------------------
_j = face(cx=500, hy=446, bp=(-150, -156), bl=(150, 156), jp=(-17, -17), jl=(17, 17))
POSES_LOT['jumping-jack'] = {'vue': 'face', 'articulations': _j}

# Sans saut : le pied l est écarté sur le côté, le pied p reste en place, les deux bras montent.
_j = face(cx=500, hy=466, bp=(-148, -154), bl=(148, 154), jp=(-4, -4), jl=(22, 22))
_j |= {'genou_p': (468, 574), 'cheville_p': (472, 704), 'pied_p': (460, 712)}
POSES_LOT['jumping-jack-sans-saut'] = {'vue': 'face', 'articulations': _j}

# Corde à sauter : petit saut sur l'avant du pied, coudes près du corps, la corde passe sous les pieds.
_j = corps((500, 396), 180, bp=(-8, 85), bl=(-6, 82), jp=(6, -12, 55), jl=(2, -14, 55))
_hx, _hy = _j['main_p']
_cx, _cy, _ry = 470, 400, 308
_rx = abs(_hx - _cx) / (1 - ((_hy - _cy) / _ry) ** 2) ** 0.5
_corde = [(round(_cx + _rx * cos(t * pi / 30)), round(_cy + _ry * sin(t * pi / 30))) for t in range(61)]  # 16 points gardés (20 au plus dans l'appli)
POSES_LOT['corde-a-sauter'] = {'derriere': [('cable', _corde[::4] + [_corde[-1]])], 'articulations': _j}

# Cercles de bras : bras tendus à hauteur d'épaules.
POSES_LOT['cercles-bras'] = {'vue': 'face', 'articulations': maj(face(), **{
    'coude_p': (404, 294), 'poignet_p': (324, 294), 'main_p': (288, 294), 'coude_l': (596, 294), 'poignet_l': (676, 294), 'main_l': (712, 294)})}

# Balanciers avant-arrière : face au mur, main sur le mur, jambe p balancée vers l'avant, genou presque tendu.
_hip = (400, 446)
_j = tronc(_hip, d(_hip, 176, 150), tete=170)
bras(_j, 'p', _j['epaule'], (592, 306), 1)
bras(_j, 'l', _j['epaule'], (588, 310), 1)
jambe(_j, 'p', _hip, d(_hip, 46, 255), -1, pied=45)
jambe(_j, 'l', _hip, (_hip[0], 700), -1, pied=90)
POSES_LOT['balanciers-jambes-avant'] = {'derriere': [('mur', 676, 'd')], 'articulations': _j}

# Balanciers latéraux : de face, mains sur le mur devant soi, jambe l balancée sur le côté.
_j = face(cx=500, hy=444, bp=(-20, 40), bl=(20, -40), jp=(-1, -1), jl=(36, 36))
_j |= {'epaule_p': (452, 294), 'epaule_l': (548, 294)}
_j |= {'coude_p': (424, 372), 'poignet_p': (456, 312), 'main_p': (470, 298), 'coude_l': (576, 372), 'poignet_l': (544, 312), 'main_l': (530, 298)}
POSES_LOT['balanciers-jambes-lateraux'] = {'vue': 'face', 'derriere': [('porte', 330, 670)], 'articulations': _j}

# --- Chenille : mains au sol loin devant, jambes presque tendues, hanches en l'air -----------------------------------------
_hip = (452, 462)
_j = tronc(_hip, d(_hip, 52, 150), tete=75)
bras(_j, 'p', _j['epaule'], (650, 694), 1, main=(676, 706))
bras(_j, 'l', _j['epaule'], (640, 694), 1, main=(666, 706))
jambe(_j, 'p', _hip, (368, 698), -1, pied=(400, 710))
jambe(_j, 'l', _hip, (372, 696), -1, pied=(404, 708))
POSES_LOT['chenille'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Pompe scapulaire : appui sur les mains, bras tendus, haut du dos légèrement arrondi, corps aligné -----------------------
_j = {'tete': (718, 548), 'cou': (682, 524), 'epaule': (654, 516), 'hanche': (512, 584),
      'coude_p': (658, 600), 'poignet_p': (660, 688), 'main_p': (684, 698), 'coude_l': (664, 598), 'poignet_l': (668, 686), 'main_l': (692, 696),
      'genou_p': (386, 628), 'cheville_p': (262, 672), 'pied_p': (232, 702), 'genou_l': (388, 626), 'cheville_l': (264, 670), 'pied_l': (234, 700)}
POSES_LOT['pompe-scapulaire'] = {'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': _j}

# --- Squat d'échauffement : cuisses à l'horizontale, bras tendus devant en contrepoids -----------------------------------
_hip = (392, 592)
_j = tronc(_hip, d(_hip, 148, 150), tete=125)
_j |= corps((0, 0))  # gabarit ignoré ci-dessous
_j = tronc(_hip, d(_hip, 148, 150), tete=125)
jambe(_j, 'p', _hip, (520, 702), -1, pied=90)
jambe(_j, 'l', _hip, (516, 702), -1, pied=90)
bras(_j, 'p', _j['epaule'], (640, 462), 1, main=88)
bras(_j, 'l', _j['epaule'], (636, 466), 1, main=88)
POSES_LOT['squat-echauffement'] = {'articulations': _j}

# --- World's greatest stretch : grande fente, main p au sol, bras l tendu vers le plafond ---------------------------------
_hip = (470, 598)
_j = tronc(_hip, d(_hip, 112, 150), tete=150)
bras(_j, 'p', _j['epaule'], (574, 698), 1, main=(596, 706))
_j |= {'coude_l': d(_j['epaule'], 214, 95), 'poignet_l': d(_j['epaule'], 214, 175), 'main_l': d(_j['epaule'], 214, 211)}
jambe(_j, 'p', _hip, (666, 702), -1, pied=90)
jambe(_j, 'l', _hip, (246, 694), -1, pied=(224, 710))
POSES_LOT['worlds-greatest-stretch'] = {'articulations': _j}

# --- Dislocations d'épaule : élastique tendu au-dessus de la tête, mains très écartées ------------------------------------
_j = face(cx=500, hy=444, bp=(-143, -143), bl=(143, 143))
_p, _l = _j['main_p'], _j['main_l']
POSES_LOT['dislocations-epaule-elastique'] = {'vue': 'face', 'devant': [('elastique', [(_p[0], _p[1] + 4), (_l[0], _l[1] + 4)])], 'articulations': _j}

# --- Rotations thoraciques à quatre pattes : main p derrière la tête, coude ouvert vers le plafond ------------------------
_j = {'hanche': (498, 562), 'epaule': (644, 524), 'cou': (664, 534), 'tete': (702, 552),
      'coude_p': (602, 439), 'poignet_p': (609, 520), 'main_p': (648, 530),
      'coude_l': (646, 614), 'poignet_l': (646, 692), 'main_l': (676, 700),
      'genou_p': (500, 690), 'cheville_p': (372, 690), 'pied_p': (310, 696), 'genou_l': (508, 688), 'cheville_l': (380, 688), 'pied_l': (318, 694)}
POSES_LOT['rotations-thoraciques-quadrupedie'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Glissements muraux : dos, tête et bras contre le mur, bras montés le long du mur -----------------------------------
_hip = (350, 454)
_j = corps(_hip, 180, 178, bp=(190, 194), bl=(188, 192), jp=(2, 0, 90), jl=(2, 0, 90))
POSES_LOT['glissements-muraux'] = {'derriere': [('mur', 302, 'g')], 'articulations': _j}

# --- Cercles de poignets : mains jointes devant soi ---------------------------------------------------------------------
_j = corps((500, 448), 180, bp=(82, 84, 40), bl=(82, 84, 40), jp=(0, 0, 90))
POSES_LOT['cercles-poignets'] = {'articulations': _j}

# --- Cercles de hanche : de face, sur la jambe p, main l sur le mur, genou l levé à l'extérieur ---------------------------
_j = face(cx=500, hy=446, bp=(-8, -4), bl=(80, 84), jp=(0, 0), jl=(66, 2))
_j |= {'genou_l': (638, 502), 'cheville_l': (644, 630), 'pied_l': (660, 644)}
POSES_LOT['cercles-hanches'] = {'vue': 'face', 'derriere': [('mur', 722, 'd')], 'articulations': _j}

# --- Squat profond tenu : de face, pieds écartés, coudes à l'intérieur des genoux, mains jointes -------------------------
_j = {'cou': (500, 432), 'tete': (500, 372), 'epaule': (500, 452), 'epaule_p': (452, 452), 'epaule_l': (548, 452),
      'hanche': (500, 602), 'hanche_p': (474, 602), 'hanche_l': (526, 602),
      'genou_p': (344, 590), 'cheville_p': (372, 700), 'pied_p': (352, 712), 'genou_l': (656, 590), 'cheville_l': (628, 700), 'pied_l': (648, 712),
      'coude_p': (432, 540), 'poignet_p': (484, 500), 'main_p': (498, 486), 'coude_l': (568, 540), 'poignet_l': (516, 500), 'main_l': (502, 486)}
POSES_LOT['squat-profond-tenu'] = {'vue': 'face', 'articulations': _j}

# --- Au sol ---------------------------------------------------------------------------------------------------------------
# Extension du dos allongé (sphinx) : ventre au sol, avant-bras au sol, poitrine soulevée.
POSES_LOT['extension-allonge'] = {'derriere': [TAPIS], 'articulations': {
    'hanche': (320, 668), 'epaule': (459, 590), 'cou': (472, 573), 'tete': (503, 546),
    'coude_p': (459, 684), 'poignet_p': (539, 688), 'main_p': (578, 690), 'coude_l': (466, 684), 'poignet_l': (546, 688), 'main_l': (585, 690),
    'genou_p': (190, 674), 'cheville_p': (62, 682), 'pied_p': (20, 690), 'genou_l': (192, 678), 'cheville_l': (64, 686), 'pied_l': (22, 694)}}

# Rouleau sous le quadriceps : en appui sur les avant-bras, rouleau sous la cuisse p, l'autre genou au sol.
POSES_LOT['rouleau-quadriceps'] = {'derriere': [TAPIS, ('ballon', 400, 660, 40)], 'articulations': {
    'hanche': (494, 584), 'epaule': (632, 590), 'cou': (652, 598), 'tete': (692, 610),
    'coude_p': (634, 684), 'poignet_p': (714, 686), 'main_p': (752, 688), 'coude_l': (640, 684), 'poignet_l': (720, 686), 'main_l': (758, 688),
    'genou_p': (366, 604), 'cheville_p': (237, 622), 'pied_p': (194, 676), 'genou_l': (426, 682), 'cheville_l': (298, 686), 'pied_l': (250, 696)}}

# Rouleau sous les mollets : assis, mains en appui derrière, fesses décollées, jambe l croisée sur la jambe p.
_hip = (430, 615)
_j = tronc(_hip, d(_hip, 215, 150), tete=205)
bras(_j, 'p', _j['epaule'], (330, 668), 1, main=(346, 700))
bras(_j, 'l', _j['epaule'], (322, 668), 1, main=(338, 700))
jambe(_j, 'p', _hip, (688, 636), -1, pied=110)
jambe(_j, 'l', _hip, (650, 598), -1, pied=105)
POSES_LOT['rouleau-mollets'] = {'derriere': [TAPIS, ('ballon', 625, 672, 28)], 'articulations': _j}

# Respiration diaphragmatique : sur le dos, genoux fléchis, une main sur le ventre, l'autre sur la poitrine.
_hip = (574, 668)
_j = {'hanche': _hip, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_j |= {'genou_p': (520, 552), 'cheville_p': (444, 690), 'pied_p': (384, 698), 'genou_l': (530, 556), 'cheville_l': (454, 692), 'pied_l': (394, 700),
       'coude_p': (644, 688), 'poignet_p': (640, 642), 'main_p': (632, 628), 'coude_l': (692, 690), 'poignet_l': (702, 646), 'main_l': (704, 628)}
POSES_LOT['respiration-diaphragmatique'] = {'derriere': [TAPIS], 'articulations': _j}

# --- Étirements ---------------------------------------------------------------------------------------------------------
# Grand dorsal au mur : mains sur le mur, hanches reculées, buste à l'horizontale, poitrine vers le sol.
_hip = (330, 448)
_j = tronc(_hip, d(_hip, 84, 150), tete=95)
bras(_j, 'p', _j['epaule'], (650, 476), 1, main=(688, 476))
bras(_j, 'l', _j['epaule'], (646, 480), 1, main=(684, 480))
jambe(_j, 'p', _hip, (330, 704), -1, pied=90)
jambe(_j, 'l', _hip, (326, 704), -1, pied=90)
POSES_LOT['etirement-grand-dorsal'] = {'derriere': [('mur', 690, 'd')], 'articulations': _j}

# Triceps derrière la tête : coude p levé, main derrière la tête, l'autre main pousse le coude.
_j = face(cx=500, hy=444, bp=(-170, 150), bl=(8, 4))
_j |= {'coude_p': (438, 200), 'poignet_p': (488, 262), 'main_p': (504, 272)}
bras(_j, 'l', _j['epaule_l'], (444, 210), 1, main=(440, 190))
POSES_LOT['etirement-triceps-nuque'] = {'vue': 'face', 'articulations': _j}

# Épaule bras croisé : bras p tendu en travers de la poitrine, la main l tire au-dessus du coude.
_j = face(cx=500, hy=444, bp=(90, 90), bl=(8, 4))
_j |= {'coude_p': (546, 308), 'poignet_p': (626, 312), 'main_p': (660, 314)}
_j |= {'coude_l': (592, 372), 'poignet_l': (536, 318), 'main_l': (528, 306)}
POSES_LOT['etirement-epaule-croise'] = {'vue': 'face', 'ordre': ['jambe_l', 'buste', 'jambe_p', 'bras_p', 'bras_l'], 'articulations': _j}

# Biceps contre un mur : bras l tendu sur le mur, un peu en arrière de l'épaule, buste tourné à l'opposé.
_j = face(cx=500, hy=444, bp=(-8, -4), bl=(100, 100), epaules=40)
_j |= {'epaule_l': (542, 296), 'epaule_p': (462, 292), 'epaule': (502, 294)}
_j |= {'coude_l': (636, 306), 'poignet_l': (714, 318), 'main_l': (750, 322)}
POSES_LOT['etirement-biceps-mur'] = {'vue': 'face', 'derriere': [('mur', 752, 'd')], 'articulations': _j}

# Trapèzes et cou : tête penchée vers l'épaule p, la main p posée sur la tête.
_j = face(cx=500, hy=444, bp=(-8, -4), bl=(6, 3))
_j |= {'tete': (466, 244), 'cou': (492, 274), 'coude_p': (386, 236), 'poignet_p': (456, 200), 'main_p': (482, 196)}
POSES_LOT['etirement-trapezes-cou'] = {'vue': 'face', 'articulations': _j}

# Posture de l'enfant : à genoux, fesses sur les talons, buste sur les cuisses, bras tendus loin devant, front vers le sol.
_hip = (388, 630)
_j = {'hanche': _hip, 'epaule': (536, 640), 'cou': (558, 644), 'tete': (596, 664)}
jambe(_j, 'p', _hip, (370, 690), -1, pied=(300, 694))
_j |= {'genou_p': (500, 683), 'cheville_p': (370, 690), 'pied_p': (310, 694), 'genou_l': (504, 684), 'cheville_l': (374, 692), 'pied_l': (314, 696)}
bras(_j, 'p', _j['epaule'], (704, 690), 1, main=(742, 698))
bras(_j, 'l', _j['epaule'], (694, 692), 1, main=(732, 700))
POSES_LOT['etirement-dos-enfant'] = {'derriere': [TAPIS], 'articulations': _j}

# Ischio-jambiers allongé : une jambe pliée, pied au sol ; l'autre jambe tendue vers le plafond, tenue derrière la cuisse.
_hip = (574, 668)
_j = {'hanche': _hip, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_j |= {'genou_p': (563, 538), 'cheville_p': (552, 410), 'pied_p': d((552, 410), 260, 62), 'genou_l': (519, 550), 'cheville_l': (636, 607), 'pied_l': d((636, 607), 140, 62)}
bras(_j, 'p', _j['epaule'], (592, 560), 1, main=(580, 548))
bras(_j, 'l', _j['epaule'], (598, 568), 1, main=(586, 556))
POSES_LOT['etirement-ischio-jambiers'] = {'derriere': [TAPIS], 'articulations': _j}

# Psoas en fente : genou l au sol (sur un coussin), pied p devant, genou à 90 degrés, bassin avancé, buste droit.
_hip = (520, 572)
_j = tronc(_hip, d(_hip, 180, 150), tete=180)
jambe(_j, 'p', _hip, (652, 702), -1, pied=90)
_j |= {'genou_l': (461, 684), 'cheville_l': (334, 688), 'pied_l': (290, 696)}
bras(_j, 'p', _j['epaule'], (548, 566), 1, main=(560, 576))
bras(_j, 'l', _j['epaule'], (540, 570), 1, main=(552, 580))
POSES_LOT['etirement-psoas-fente'] = {'derriere': [('tapis', 330, 560, SOL_T)], 'articulations': _j}

# Quadriceps debout : main l sur le mur, genou p fléchi, la main p tient le pied derrière soi.
_hip = (516, 448)
_j = tronc(_hip, d(_hip, 183, 150), tete=182)
jambe(_j, 'l', _hip, (516, 706), -1, pied=90)
jambe(_j, 'p', _hip, (474, 488), -1, pied=-115)
bras(_j, 'l', _j['epaule'], (690, 318), 1)
bras(_j, 'p', _j['epaule'], _j['pied_p'], 1, main=_j['pied_p'])
POSES_LOT['etirement-quadriceps-debout'] = {'derriere': [('mur', 716, 'd')], 'articulations': _j}

# Fessiers en figure 4 : sur le dos, jambe l repliée, cheville p croisée sur le genou l, mains derrière la cuisse l.
_hip = (574, 668)
_j = {'hanche': _hip, 'epaule': (724, 668), 'cou': (746, 668), 'tete': (788, 668)}
_j |= {'genou_l': (540, 545), 'cheville_l': (633, 636), 'pied_l': (690, 664), 'genou_p': (470, 585), 'cheville_p': (548, 530), 'pied_p': (566, 510)}
bras(_j, 'p', _j['epaule'], (558, 622), 1, main=(552, 612))
bras(_j, 'l', _j['epaule'], (564, 612), 1, main=(556, 602))
POSES_LOT['etirement-fessiers-figure-4'] = {'derriere': [TAPIS], 'articulations': _j}

# Pigeon : jambe p repliée devant (tibia en travers du corps), jambe l tendue derrière, hanches basses, sur les avant-bras.
_hip = (462, 648)
_j = tronc(_hip, d(_hip, 108, 150), tete=110)
_j |= {'genou_p': (586, 686), 'cheville_p': (470, 690), 'pied_p': (420, 694)}
_j |= {'genou_l': (338, 688), 'cheville_l': (208, 692), 'pied_l': (160, 700)}
_ep = _j['epaule']
_j |= {'coude_p': (_ep[0] + 40, 686), 'poignet_p': (_ep[0] + 118, 690), 'main_p': (_ep[0] + 156, 694),
       'coude_l': (_ep[0] + 46, 684), 'poignet_l': (_ep[0] + 124, 688), 'main_l': (_ep[0] + 162, 692)}
POSES_LOT['etirement-pigeon'] = {'derriere': [TAPIS], 'articulations': _j}

# Adducteurs en papillon : de face, assis, plantes des pieds jointes, genoux ouverts, mains sur les pieds, buste légèrement penché.
POSES_LOT['etirement-adducteurs-papillon'] = {'vue': 'face', 'derriere': [('tapis', 140, 860, SOL_T)], 'articulations': {
    'epaule': (500, 520), 'epaule_p': (452, 520), 'epaule_l': (548, 520), 'hanche': (500, 646), 'hanche_p': (474, 646), 'hanche_l': (526, 646),
    'cou': (500, 500), 'tete': (500, 458),
    'coude_p': (428, 606), 'poignet_p': (476, 672), 'main_p': (488, 690), 'coude_l': (572, 606), 'poignet_l': (524, 672), 'main_l': (512, 690),
    'genou_p': (366, 674), 'cheville_p': (474, 688), 'pied_p': (492, 692), 'genou_l': (634, 674), 'cheville_l': (526, 688), 'pied_l': (508, 692)}}

# Quadriceps debout, revu : cuisse verticale (hanche ni fléchie ni portée devant), talon ramené vers la fesse, main sur
# le pied derrière soi, autre main au mur.
from poses_lot1 import _ik  # noqa: E402

_j = dict(POSES_LOT['etirement-quadriceps-debout']['articulations'])
_g = (512, 578)
_c = (452, 464)
_j |= {'genou_p': _g, 'cheville_p': _c, 'pied_p': d(_c, 216, 62)}
_e = _j['epaule']
_po = (_c[0] + 4, _c[1] - 6)
_j |= {'coude_p': _ik(_e, _po, 95, 80, -1), 'poignet_p': _po, 'main_p': d(_po, 275, 17)}
POSES_LOT['etirement-quadriceps-debout']['articulations'] = _j
