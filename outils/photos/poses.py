# Articulations des mannequins de pose (voir mannequin.py). Profil : regard vers la droite, sol des pieds y = 712.
# Échelle : environ 290 px pour 1 m (buste 150, bras 95, avant-bras 80, cuisse 130, jambe 130, pied 62).
# Angles de corps() : 0 = vers le bas, 90 = vers la droite, 180 = vers le haut, -90 = vers la gauche.
import json
from math import cos, radians, sin
from pathlib import Path


def d(p, a, l):
    return (round(p[0] + l * sin(radians(a))), round(p[1] + l * cos(radians(a))))


def corps(hanche, buste=180, tete=None, bp=(0, 0), bl=None, jp=(0, 0, 90), jl=None, torse=150):
    e = d(hanche, buste, torse)
    cou = d(e, buste, 22)
    j = {'tete': d(cou, buste if tete is None else tete, 42), 'cou': cou, 'epaule': e, 'hanche': hanche}
    for c, b in (('p', bp), ('l', bl or bp)):
        co = d(e, b[0], 95)
        po = d(co, b[1], 80)
        j |= {f'coude_{c}': co, f'poignet_{c}': po, f'main_{c}': d(po, b[2] if len(b) > 2 else b[1], 40)}
    for c, g in (('p', jp), ('l', jl or jp)):
        ge = d(hanche, g[0], 130)
        ch = d(ge, g[1], 130)
        j |= {f'genou_{c}': ge, f'cheville_{c}': ch, f'pied_{c}': d(ch, g[2], 62)}
    return j


def face(cx=500, hy=444, bp=(-8, -4), bl=(8, 4), jp=(-4, -2), jl=(4, 2), epaules=48, buste=150, tete=(0, 0)):
    """Debout de face : bp/bl = angles bras et avant-bras, jp/jl = angles cuisse et jambe."""
    e_p, e_l = (cx - epaules, hy - buste), (cx + epaules, hy - buste)
    h_p, h_l = (cx - 26, hy), (cx + 26, hy)
    j = {'cou': (cx + tete[0], hy - buste - 20), 'tete': (cx + tete[0], hy - buste - 62 + tete[1]), 'epaule': (cx, hy - buste),
         'hanche': (cx, hy), 'epaule_p': e_p, 'epaule_l': e_l, 'hanche_p': h_p, 'hanche_l': h_l}
    for c, e, b in (('p', e_p, bp), ('l', e_l, bl)):
        co = d(e, b[0], 95)
        po = d(co, b[1], 80)
        j |= {f'coude_{c}': co, f'poignet_{c}': po, f'main_{c}': d(po, b[2] if len(b) > 2 else b[1], 36)}
    for c, h, g, s in (('p', h_p, jp, -1), ('l', h_l, jl, 1)):
        ge = d(h, g[0], 130)
        ch = d(ge, g[1], 130)
        j |= {f'genou_{c}': ge, f'cheville_{c}': ch, f'pied_{c}': (ch[0] + s * 14, ch[1] + 14)}
    return j


def maj(j, **k):
    return j | k


SOL_T = 700  # dessus du tapis
POSES: dict[str, dict] = {
    # --- Barre de traction ---------------------------------------------------------------------------------------
    'traction-scapulaire': {'derriere': [('barre', 64, 40, 990)], 'articulations': corps(
        (500, 430), 178, 162, bp=(184, 181, 180), jp=(30, -110, -130), jl=(22, -100, -120))},
    'traction-neutre': {'derriere': [('barre', 120, 40, 990), ('poignees', 520, 182)], 'articulations': maj(corps(
        (512, 362), 178, 165, jp=(26, -100, -120), jl=(20, -92, -112)),
        coude_p=(500, 300), poignet_p=(514, 222), main_p=(520, 184), coude_l=(492, 300), poignet_l=(508, 222), main_l=(514, 184))},
    'traction-archer': {'vue': 'face', 'derriere': [('barre', 140, 40, 990)], 'articulations': maj(face(
        cx=400, hy=380, tete=(-30, 0)), genou_p=(382, 500), cheville_p=(388, 548), pied_p=(380, 566), genou_l=(420, 500), cheville_l=(414, 548), pied_l=(424, 566),
        epaule_p=(340, 222), epaule_l=(440, 228), coude_p=(268, 210), poignet_p=(296, 152), main_p=(300, 140),
        coude_l=(530, 196), poignet_l=(600, 170), main_l=(636, 146), tete=(352, 150), cou=(372, 196))},
    'muscle-up': {'derriere': [('barre', 300, 40, 990)], 'articulations': maj(corps(
        (500, 292), 178, 172, jp=(12, -80, -110), jl=(6, -74, -104)),
        coude_p=(526, 210), poignet_p=(524, 290), main_p=(540, 300), coude_l=(518, 210), poignet_l=(516, 290), main_l=(532, 300))},
    'front-lever-groupe': {'derriere': [('barre', 110, 40, 990)], 'articulations': {
        'hanche': (430, 300), 'epaule': (580, 300), 'cou': (602, 302), 'tete': (642, 306),
        'coude_p': (560, 210), 'poignet_p': (546, 132), 'main_p': (546, 114), 'coude_l': (552, 210), 'poignet_l': (538, 132), 'main_l': (538, 114),
        'genou_p': (540, 236), 'cheville_p': (424, 210), 'pied_p': (374, 193), 'genou_l': (532, 244), 'cheville_l': (418, 220), 'pied_l': (368, 204)}},
    # --- Dips ---------------------------------------------------------------------------------------------------
    'dips-anneaux': {'derriere': [('anneaux', 524, 424, 22)], 'devant': [('anneaux', 512, 428, 22)], 'articulations': {
        'hanche': (522, 494), 'epaule': (590, 360), 'cou': (608, 346), 'tete': (640, 318),
        'coude_p': (500, 346), 'poignet_p': (512, 420), 'main_p': (514, 430), 'coude_l': (510, 342), 'poignet_l': (522, 416), 'main_l': (524, 426),
        'genou_p': (556, 618), 'cheville_p': (434, 590), 'pied_p': (374, 583), 'genou_l': (544, 622), 'cheville_l': (444, 576), 'pied_l': (390, 556)}},
    'dips-barres': {'derriere': [('barres-dips', 340, 700, 430)], 'articulations': {
        'hanche': (522, 500), 'epaule': (590, 366), 'cou': (608, 352), 'tete': (640, 324),
        'coude_p': (500, 352), 'poignet_p': (512, 426), 'main_p': (520, 432), 'coude_l': (510, 348), 'poignet_l': (522, 422), 'main_l': (530, 430),
        'genou_p': (556, 624), 'cheville_p': (434, 596), 'pied_p': (374, 589), 'genou_l': (544, 628), 'cheville_l': (444, 582), 'pied_l': (390, 562)}},
    'dips-banc': {'derriere': [('banc', 180, 432, 582)], 'articulations': {
        'hanche': (492, 642), 'epaule': (480, 472), 'cou': (486, 452), 'tete': (500, 412),
        'coude_p': (384, 504), 'poignet_p': (428, 578), 'main_p': (456, 584), 'coude_l': (392, 500), 'poignet_l': (436, 576), 'main_l': (462, 582),
        'genou_p': (618, 626), 'cheville_p': (628, 706), 'pied_p': (688, 710), 'genou_l': (612, 630), 'cheville_l': (622, 704), 'pied_l': (682, 708)}},
    # --- Pompes et gainage --------------------------------------------------------------------------------------
    'pompe-anneaux': {'derriere': [('anneaux', 650, 628, 22)], 'devant': [('anneaux', 640, 632, 22)], 'articulations': {
        'epaule': (664, 600), 'cou': (686, 596), 'tete': (726, 586), 'hanche': (519, 634),
        'coude_p': (576, 574), 'poignet_p': (632, 626), 'main_p': (642, 634), 'coude_l': (584, 570), 'poignet_l': (640, 622), 'main_l': (650, 630),
        'genou_p': (392, 663), 'cheville_p': (266, 692), 'pied_p': (226, 706), 'genou_l': (394, 660), 'cheville_l': (268, 688), 'pied_l': (228, 702)}},
    'pompe-pseudo-planche': {'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': {
        'epaule': (650, 545), 'cou': (671, 538), 'tete': (712, 528), 'hanche': (508, 594),
        'coude_p': (606, 624), 'poignet_p': (566, 692), 'main_p': (536, 698), 'coude_l': (612, 620), 'poignet_l': (572, 690), 'main_l': (542, 696),
        'genou_p': (385, 637), 'cheville_p': (262, 679), 'pied_p': (226, 700), 'genou_l': (387, 634), 'cheville_l': (264, 676), 'pied_l': (228, 697)}},
    'pompe-diamant': {'vue': 'face', 'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': {
        'epaule': (500, 618), 'epaule_p': (432, 618), 'epaule_l': (568, 618), 'hanche': (500, 600), 'hanche_p': (480, 600), 'hanche_l': (520, 600),
        'cou': (500, 610), 'tete': (500, 572),
        'coude_p': (372, 650), 'poignet_p': (470, 690), 'main_p': (492, 694), 'coude_l': (628, 650), 'poignet_l': (530, 690), 'main_l': (508, 694),
        'genou_p': (486, 584), 'cheville_p': (488, 566), 'pied_p': (488, 556), 'genou_l': (514, 584), 'cheville_l': (512, 566), 'pied_l': (512, 556)}},
    'pompe-archer': {'vue': 'face', 'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': {
        'epaule': (420, 600), 'epaule_p': (360, 606), 'epaule_l': (470, 596), 'hanche': (440, 590), 'hanche_p': (424, 590), 'hanche_l': (456, 590),
        'cou': (410, 598), 'tete': (396, 560),
        'coude_p': (282, 610), 'poignet_p': (302, 684), 'main_p': (300, 696), 'coude_l': (566, 626), 'poignet_l': (680, 668), 'main_l': (730, 694),
        'genou_p': (432, 578), 'cheville_p': (434, 564), 'pied_p': (434, 554), 'genou_l': (450, 578), 'cheville_l': (452, 564), 'pied_l': (452, 554)}},
    'planche-genoux': {'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': {
        'epaule': (700, 586), 'cou': (721, 579), 'tete': (762, 568), 'hanche': (558, 634),
        'coude_p': (700, 678), 'poignet_p': (780, 682), 'main_p': (818, 682), 'coude_l': (708, 676), 'poignet_l': (788, 680), 'main_l': (826, 680),
        'genou_p': (420, 682), 'cheville_p': (330, 590), 'pied_p': (295, 561), 'genou_l': (426, 680), 'cheville_l': (350, 586), 'pied_l': (318, 552)}},
    'planche-ours': {'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': {
        'epaule': (650, 525), 'cou': (672, 520), 'tete': (712, 512), 'hanche': (500, 525),
        'coude_p': (650, 616), 'poignet_p': (650, 690), 'main_p': (682, 698), 'coude_l': (658, 614), 'poignet_l': (658, 688), 'main_l': (690, 696),
        'genou_p': (500, 652), 'cheville_p': (376, 668), 'pied_p': (334, 700), 'genou_l': (508, 650), 'cheville_l': (384, 664), 'pied_l': (342, 696)}},
    'gainage-lateral-genoux': {'vue': 'face', 'derriere': [('tapis', 120, 920, SOL_T)], 'largeur': 96, 'articulations': {
        'epaule': (760, 566), 'cou': (790, 556), 'tete': (836, 540), 'hanche': (560, 596),
        'coude_p': (690, 506), 'poignet_p': (612, 556), 'main_p': (578, 580), 'coude_l': (766, 660), 'poignet_l': (800, 676), 'main_l': (832, 680),
        'genou_p': (430, 660), 'cheville_p': (398, 614), 'pied_p': (384, 596), 'genou_l': (432, 674), 'cheville_l': (404, 630), 'pied_l': (390, 612)}},
    'copenhague': {'vue': 'face', 'derriere': [('tapis', 120, 920, SOL_T), ('banc', 110, 330, 576)], 'largeur': 96, 'articulations': {
        'epaule': (770, 600), 'cou': (800, 592), 'tete': (846, 578), 'hanche': (540, 584),
        'coude_p': (692, 548), 'poignet_p': (612, 580), 'main_p': (580, 590), 'coude_l': (772, 682), 'poignet_l': (832, 694), 'main_l': (864, 696),
        'genou_p': (390, 562), 'cheville_p': (262, 560), 'pied_p': (218, 548), 'genou_l': (424, 648), 'cheville_l': (334, 690), 'pied_l': (290, 694)}},
    'superman': {'derriere': [('tapis', 110, 940, SOL_T)], 'articulations': corps(
        (480, 664), 98, 104, bp=(108, 106, 104), bl=(106, 104, 102), jp=(-100, -106, -106), jl=(-98, -104, -104))},
    'hollow-body': {'derriere': [('tapis', 110, 960, SOL_T)], 'articulations': corps(
        (520, 664), 100, 96, bp=(104, 104), bl=(106, 106), jp=(-106, -106, -106), jl=(-108, -108, -108))},
    'crunch-inverse': {'derriere': [('tapis', 110, 960, SOL_T)], 'articulations': {
        'tete': (820, 652), 'cou': (784, 660), 'epaule': (760, 664), 'hanche': (578, 628),
        'coude_p': (670, 680), 'poignet_p': (590, 684), 'main_p': (552, 686), 'coude_l': (676, 676), 'poignet_l': (596, 680), 'main_l': (558, 682),
        'genou_p': (652, 522), 'cheville_p': (532, 470), 'pied_p': (498, 446), 'genou_l': (644, 528), 'cheville_l': (526, 478), 'pied_l': (492, 456)}},
    'extension-dos-banc': {'derriere': [('canape', 30, 210), ('banc', 240, 562, 582)], 'articulations': {
        'hanche': (560, 558), 'epaule': (710, 558), 'cou': (732, 560), 'tete': (772, 568),
        'coude_p': (702, 632), 'poignet_p': (738, 583), 'main_p': (752, 556), 'coude_l': (712, 628), 'poignet_l': (739, 577), 'main_l': (749, 548),
        'genou_p': (430, 560), 'cheville_p': (300, 562), 'pied_p': (244, 580), 'genou_l': (434, 556), 'cheville_l': (304, 558), 'pied_l': (248, 576)}},
    'dragon-flag': {'derriere': [('banc', 380, 830, 582)], 'articulations': {
        'epaule': (720, 560), 'cou': (742, 562), 'tete': (782, 560), 'hanche': (614, 454),
        'coude_p': (792, 514), 'poignet_p': (836, 572), 'main_p': (842, 594), 'coude_l': (786, 518), 'poignet_l': (830, 576), 'main_l': (836, 596),
        'genou_p': (522, 362), 'cheville_p': (430, 270), 'pied_p': (392, 230), 'genou_l': (528, 368), 'cheville_l': (436, 276), 'pied_l': (398, 236)}},
    'rollout-anneaux': {'derriere': [('tapis', 100, 900, SOL_T), ('anneaux', 800, 498, 22, 620)], 'articulations': {
        'pied_p': (150, 699), 'cheville_p': (210, 692), 'genou_p': (330, 690), 'hanche': (448, 635),
        'epaule': (584, 572), 'cou': (604, 563), 'tete': (642, 548),
        'coude_p': (673, 540), 'poignet_p': (750, 512), 'main_p': (790, 500), 'coude_l': (668, 536), 'poignet_l': (744, 508), 'main_l': (784, 496),
        'genou_l': (336, 686), 'cheville_l': (216, 688), 'pied_l': (156, 695)}},
    # --- Allongé sur le dos ---------------------------------------------------------------------------------------
    'leg-curl-anneaux': {'derriere': [('tapis', 110, 960, SOL_T), ('anneaux', 392, 636, 22)], 'articulations': {
        'tete': (790, 660), 'cou': (750, 664), 'epaule': (722, 665), 'hanche': (560, 590),
        'coude_p': (630, 684), 'poignet_p': (550, 690), 'main_p': (512, 692), 'coude_l': (636, 680), 'poignet_l': (556, 686), 'main_l': (518, 688),
        'genou_p': (442, 535), 'cheville_p': (388, 640), 'pied_p': (351, 600), 'genou_l': (448, 540), 'cheville_l': (396, 642), 'pied_l': (360, 603)}},
    'leg-curl-swiss-ball': {'derriere': [('tapis', 110, 960, SOL_T), ('ballon', 372, 650, 62)], 'articulations': {
        'tete': (790, 660), 'cou': (750, 664), 'epaule': (722, 665), 'hanche': (560, 588),
        'coude_p': (630, 684), 'poignet_p': (550, 690), 'main_p': (512, 692), 'coude_l': (636, 680), 'poignet_l': (556, 686), 'main_l': (518, 688),
        'genou_p': (446, 518), 'cheville_p': (402, 596), 'pied_p': (366, 554), 'genou_l': (452, 522), 'cheville_l': (410, 598), 'pied_l': (375, 558)}},
    'hip-thrust-barre': {'derriere': [('banc', 180, 420, 582)], 'devant': [('disque', 562, 512)], 'articulations': {
        'epaule': (410, 560), 'cou': (390, 556), 'tete': (352, 540), 'hanche': (562, 560),
        'coude_p': (500, 590), 'poignet_p': (548, 528), 'main_p': (562, 514), 'coude_l': (506, 586), 'poignet_l': (554, 524), 'main_l': (568, 510),
        'genou_p': (692, 566), 'cheville_p': (692, 700), 'pied_p': (754, 706), 'genou_l': (686, 562), 'cheville_l': (686, 698), 'pied_l': (748, 704)}},
    'hip-thrust-unilateral': {'derriere': [('banc', 180, 420, 582)], 'articulations': {
        'epaule': (410, 560), 'cou': (390, 556), 'tete': (352, 540), 'hanche': (562, 556),
        'coude_p': (478, 512), 'poignet_p': (432, 498), 'main_p': (410, 500), 'coude_l': (484, 508), 'poignet_l': (440, 492), 'main_l': (418, 494),
        'genou_p': (692, 562), 'cheville_p': (692, 700), 'pied_p': (754, 706), 'genou_l': (690, 544), 'cheville_l': (818, 532), 'pied_l': (850, 480)}},
    'pullover-haltere': {'derriere': [('banc', 430, 524, 582)], 'devant': [('haltere', 262, 598, 90)], 'articulations': {
        'epaule': (480, 564), 'cou': (458, 566), 'tete': (418, 574), 'hanche': (622, 624),
        'coude_p': (386, 580), 'poignet_p': (306, 594), 'main_p': (270, 600), 'coude_l': (388, 576), 'poignet_l': (308, 590), 'main_l': (272, 596),
        'genou_p': (734, 560), 'cheville_p': (742, 694), 'pied_p': (802, 706), 'genou_l': (728, 556), 'cheville_l': (736, 692), 'pied_l': (796, 704)}},
    'extension-triceps-allonge-halteres': {'derriere': [('banc', 300, 770, 582)], 'devant': [('haltere-bout', 768, 536)], 'articulations': {
        'epaule': (680, 560), 'cou': (702, 560), 'tete': (742, 556), 'hanche': (530, 560),
        'coude_p': (694, 466), 'poignet_p': (746, 524), 'main_p': (760, 536), 'coude_l': (688, 468), 'poignet_l': (740, 526), 'main_l': (754, 538),
        'genou_p': (400, 572), 'cheville_p': (410, 702), 'pied_p': (348, 706), 'genou_l': (406, 568), 'cheville_l': (416, 700), 'pied_l': (354, 704)}},
    'rotation-lombaire-allonge': {'derriere': [('tapis', 110, 960, SOL_T)], 'articulations': {
        'tete': (812, 650), 'cou': (772, 660), 'epaule': (742, 664), 'hanche': (520, 664),
        'coude_p': (764, 690), 'poignet_p': (780, 698), 'main_p': (790, 700), 'coude_l': (744, 640), 'poignet_l': (746, 610), 'main_l': (748, 596),
        'genou_p': (470, 716), 'cheville_p': (380, 708), 'pied_p': (340, 712), 'genou_l': (480, 702), 'cheville_l': (390, 694), 'pied_l': (350, 698)}},
    'rotation-externe-allonge-haltere': {'vue': 'face', 'derriere': [('tapis', 110, 960, SOL_T)], 'devant': [('haltere', 626, 462, 0)], 'largeur': 96, 'articulations': {
        'tete': (792, 616), 'cou': (752, 630), 'epaule': (722, 634), 'hanche': (520, 650), 'epaule_p': (716, 598),
        'coude_p': (622, 592), 'poignet_p': (624, 508), 'main_p': (626, 474), 'coude_l': (816, 660), 'poignet_l': (894, 664), 'main_l': (930, 664),
        'genou_p': (392, 652), 'cheville_p': (262, 656), 'pied_p': (222, 646), 'genou_l': (396, 664), 'cheville_l': (266, 668), 'pied_l': (226, 658)}},
    # --- Debout, profil -------------------------------------------------------------------------------------------
    'good-morning-poids-du-corps': {'articulations': {
        'pied_p': (584, 708), 'cheville_p': (522, 704), 'genou_p': (538, 578), 'hanche': (470, 458),
        'epaule': (606, 394), 'cou': (626, 385), 'tete': (664, 368),
        'coude_p': (682, 330), 'poignet_p': (652, 340), 'main_p': (640, 352), 'coude_l': (676, 324), 'poignet_l': (646, 336), 'main_l': (634, 348),
        'genou_l': (532, 576), 'cheville_l': (516, 702), 'pied_l': (578, 706)}},
    'rowing-barre': {'devant': [('disque', 542, 464)], 'articulations': {
        'pied_p': (584, 708), 'cheville_p': (522, 704), 'genou_p': (546, 578), 'hanche': (470, 462),
        'epaule': (576, 356), 'cou': (592, 340), 'tete': (625, 314),
        'coude_p': (490, 386), 'poignet_p': (536, 456), 'main_p': (542, 470), 'coude_l': (496, 382), 'poignet_l': (542, 452), 'main_l': (548, 466),
        'genou_l': (540, 576), 'cheville_l': (516, 702), 'pied_l': (578, 706)}},
    'rowing-buste-penche-halteres': {'devant': [('haltere', 540, 462, 0)], 'articulations': {
        'pied_p': (584, 708), 'cheville_p': (522, 704), 'genou_p': (546, 578), 'hanche': (470, 462),
        'epaule': (576, 356), 'cou': (592, 340), 'tete': (625, 314),
        'coude_p': (490, 386), 'poignet_p': (536, 450), 'main_p': (540, 462), 'coude_l': (496, 382), 'poignet_l': (542, 446), 'main_l': (546, 458),
        'genou_l': (540, 576), 'cheville_l': (516, 702), 'pied_l': (578, 706)}},
    'fente-marchee-halteres': {'devant': [('haltere', 500, 618, 0)], 'articulations': corps(
        (500, 560), 180, bp=(0, 0), bl=(2, 2), jp=(90, 0, 90), jl=(0, -100, -35))},
    'pistol-squat': {'articulations': {
        'pied_l': (542, 708), 'cheville_l': (480, 702), 'genou_l': (560, 600), 'hanche': (440, 636),
        'epaule': (536, 522), 'cou': (550, 505), 'tete': (578, 476),
        'coude_p': (630, 514), 'poignet_p': (710, 510), 'main_p': (750, 509), 'coude_l': (626, 518), 'poignet_l': (706, 514), 'main_l': (746, 513),
        'genou_p': (570, 624), 'cheville_p': (700, 614), 'pied_p': (716, 556)}},
    'pistol-squat-assiste': {'derriere': [('anneaux', 664, 420, 20)], 'articulations': {
        'pied_l': (542, 708), 'cheville_l': (480, 702), 'genou_l': (566, 610), 'hanche': (448, 620),
        'epaule': (540, 500), 'cou': (556, 484), 'tete': (586, 458),
        'coude_p': (610, 470), 'poignet_p': (650, 430), 'main_p': (664, 420), 'coude_l': (606, 474), 'poignet_l': (646, 434), 'main_l': (660, 424),
        'genou_p': (578, 612), 'cheville_p': (708, 604), 'pied_p': (724, 546)}},
    'genou-au-mur': {'derriere': [('mur', 760, 'd')], 'articulations': {
        'hanche': (610, 480), 'epaule': (640, 332), 'cou': (648, 312), 'tete': (668, 276),
        'coude_p': (704, 360), 'poignet_p': (744, 306), 'main_p': (756, 286), 'coude_l': (698, 364), 'poignet_l': (740, 312), 'main_l': (754, 292),
        'genou_p': (722, 576), 'cheville_p': (682, 700), 'pied_p': (744, 708), 'genou_l': (574, 606), 'cheville_l': (520, 700), 'pied_l': (576, 710)}},
    'etirement-soleaire': {'articulations': {
        'hanche': (520, 490), 'epaule': (556, 342), 'cou': (562, 320), 'tete': (572, 280),
        'coude_p': (580, 440), 'poignet_p': (570, 528), 'main_p': (574, 560), 'coude_l': (584, 438), 'poignet_l': (576, 526), 'main_l': (580, 558),
        'genou_p': (500, 612), 'cheville_p': (450, 708), 'pied_p': (512, 710), 'genou_l': (590, 600), 'cheville_l': (566, 708), 'pied_l': (628, 708)}},
    'etirement-releveurs-pied': {'derriere': [('mur', 800, 'd')], 'articulations': {
        'tete': (575, 256), 'cou': (572, 298), 'epaule': (570, 320), 'hanche': (560, 470),
        'coude_p': (664, 310), 'poignet_p': (744, 307), 'main_p': (784, 306), 'coude_l': (665, 313), 'poignet_l': (745, 313), 'main_l': (785, 313),
        'genou_p': (548, 600), 'cheville_p': (470, 700), 'pied_p': (410, 706), 'genou_l': (575, 592), 'cheville_l': (566, 710), 'pied_l': (628, 710)}},
    'releve-tibial': {'derriere': [('mur', 300, 'g')], 'articulations': {
        'hanche': (346, 452), 'epaule': (318, 304), 'cou': (312, 284), 'tete': (322, 244),
        'coude_p': (326, 398), 'poignet_p': (334, 476), 'main_p': (338, 514), 'coude_l': (320, 398), 'poignet_l': (328, 476), 'main_l': (332, 514),
        'genou_p': (394, 576), 'cheville_p': (440, 700), 'pied_p': (486, 656), 'genou_l': (388, 578), 'cheville_l': (432, 702), 'pied_l': (478, 658)}},
    'mollets-marche': {'derriere': [('mur', 660, 'd'), ('marche', 420, 640, 650)], 'articulations': maj(corps(
        (428, 352), 178, bp=(100, 92), bl=(98, 90), jp=(0, 0, 130), jl=(2, 2, 130)),
        cheville_p=(428, 610), genou_p=(428, 480), pied_p=(474, 648), cheville_l=(398, 605), genou_l=(412, 478), pied_l=(440, 649))},
    'mollets-marche-unilateral': {'derriere': [('mur', 660, 'd'), ('marche', 420, 640, 650)], 'articulations': maj(corps(
        (428, 352), 178, bp=(100, 92), bl=(20, 60)),
        genou_p=(428, 480), cheville_p=(428, 610), pied_p=(474, 648), genou_l=(440, 482), cheville_l=(404, 600), pied_l=(442, 593))},
    'extension-genou-terminale-elastique': {'derriere': [('mur', 800, 'd')], 'devant': [('elastique', [(800, 574), (536, 572), (520, 588), (504, 572)])],
                                            'articulations': corps((520, 444), 178, bp=(-30, 34), bl=(-28, 36), jp=(0, 0, 90), jl=(-12, -12, 70))},
    'curl-poulie-derriere': {'derriere': [('poulie', 80, 160), ('cable', [(110, 690), (612, 380)])], 'articulations': corps(
        (520, 444), 178, bp=(-16, 96), bl=(14, 60), jp=(10, 0, 90), jl=(-12, -6, 90))},
    'extension-triceps-nuque-poulie': {'derriere': [('poulie', 80, 160), ('cable', [(110, 690), (444, 301)])], 'articulations': corps(
        (500, 448), 178, 172, bp=(174, -36), bl=(176, -34), jp=(16, 0, 90), jl=(-16, -14, 90))},
    'pushdown-poulie': {'derriere': [('poulie', 760, 840), ('cable', [(774, 132), (576, 498)])], 'articulations': corps(
        (520, 444), 172, bp=(5, 10), bl=(7, 12), jp=(4, 0, 90), jl=(-6, -2, 90))},
    'rentrer-menton': {'articulations': corps((520, 444), 180, 186)},
    # --- Assis ---------------------------------------------------------------------------------------------------
    'curl-poignet-haltere': {'derriere': [('banc', 566, 680, 592)], 'devant': [('haltere-bout', 708, 546)], 'articulations': {
        'hanche': (462, 570), 'epaule': (556, 474), 'cou': (574, 458), 'tete': (606, 440),
        'coude_p': (572, 584), 'poignet_p': (676, 584), 'main_p': (700, 560), 'coude_l': (590, 556), 'poignet_l': (622, 578), 'main_l': (640, 584),
        'genou_p': (440, 700), 'cheville_p': (330, 704), 'pied_p': (296, 708), 'genou_l': (452, 700), 'cheville_l': (342, 704), 'pied_l': (308, 708)}},
    'extension-poignet-excentrique': {'derriere': [('banc', 566, 680, 592)], 'devant': [('haltere-bout', 708, 546)], 'articulations': {
        'hanche': (462, 570), 'epaule': (556, 474), 'cou': (574, 458), 'tete': (606, 440),
        'coude_p': (572, 584), 'poignet_p': (676, 584), 'main_p': (700, 560), 'coude_l': (590, 556), 'poignet_l': (622, 578), 'main_l': (640, 584),
        'genou_p': (440, 700), 'cheville_p': (330, 704), 'pied_p': (296, 708), 'genou_l': (452, 700), 'cheville_l': (342, 704), 'pied_l': (308, 708)}},
    'mollets-assis-halteres': {'derriere': [('banc', 220, 520, 582), ('marche', 600, 720, 670)], 'devant': [('haltere', 642, 486, 90)], 'articulations': {
        'hanche': (500, 560), 'epaule': (506, 410), 'cou': (508, 390), 'tete': (516, 348),
        'coude_p': (546, 494), 'poignet_p': (614, 470), 'main_p': (640, 460), 'coude_l': (540, 498), 'poignet_l': (608, 474), 'main_l': (634, 464),
        'genou_p': (630, 526), 'cheville_p': (630, 652), 'pied_p': (688, 668), 'genou_l': (624, 530), 'cheville_l': (624, 654), 'pied_l': (682, 670)}},
    'leg-curl-elastique': {'derriere': [('tapis', 200, 960, SOL_T), ('mur', 900, 'd')], 'devant': [('elastique', [(900, 680), (486, 690)])], 'articulations': {
        'hanche': (450, 655), 'epaule': (456, 505), 'cou': (458, 484), 'tete': (466, 442),
        'coude_p': (440, 590), 'poignet_p': (430, 664), 'main_p': (442, 690), 'coude_l': (446, 590), 'poignet_l': (436, 664), 'main_l': (448, 690),
        'genou_p': (580, 646), 'cheville_p': (484, 692), 'pied_p': (446, 680), 'genou_l': (580, 666), 'cheville_l': (708, 674), 'pied_l': (720, 616)}},
    'rowing-assis-poulie': {'derriere': [('tapis', 200, 700, SOL_T), ('poulie', 720, 800), ('cable', [(736, 650), (492, 600)])], 'articulations': {
        'hanche': (420, 668), 'epaule': (426, 518), 'cou': (430, 498), 'tete': (442, 456),
        'coude_p': (362, 588), 'poignet_p': (442, 600), 'main_p': (484, 600), 'coude_l': (368, 584), 'poignet_l': (448, 596), 'main_l': (490, 596),
        'genou_p': (548, 640), 'cheville_p': (676, 660), 'pied_p': (700, 610), 'genou_l': (544, 644), 'cheville_l': (672, 664), 'pied_l': (696, 614)}},
    'hanches-90-90': {'vue': 'face', 'derriere': [('tapis', 120, 900, SOL_T)], 'articulations': {
        'epaule': (500, 494), 'epaule_p': (452, 494), 'epaule_l': (548, 494), 'hanche': (500, 650), 'hanche_p': (474, 650), 'hanche_l': (526, 650),
        'cou': (500, 476), 'tete': (500, 434),
        'coude_p': (418, 584), 'poignet_p': (400, 662), 'main_p': (394, 694), 'coude_l': (588, 584), 'poignet_l': (606, 662), 'main_l': (612, 694),
        'genou_p': (366, 672), 'cheville_p': (512, 690), 'pied_p': (556, 690), 'genou_l': (660, 676), 'cheville_l': (668, 656), 'pied_l': (684, 652)}},
    'etirement-adducteurs-grenouille': {'vue': 'face', 'derriere': [('tapis', 100, 920, SOL_T)], 'articulations': {
        'epaule': (510, 640), 'epaule_p': (454, 640), 'epaule_l': (566, 640), 'hanche': (510, 600), 'hanche_p': (482, 604), 'hanche_l': (538, 604),
        'cou': (510, 626), 'tete': (510, 604),
        'coude_p': (448, 692), 'poignet_p': (466, 704), 'main_p': (476, 708), 'coude_l': (572, 692), 'poignet_l': (554, 704), 'main_l': (544, 708),
        'genou_p': (320, 690), 'cheville_p': (306, 668), 'pied_p': (276, 664), 'genou_l': (700, 690), 'cheville_l': (714, 668), 'pied_l': (744, 664)}},
    # --- Debout, de face -----------------------------------------------------------------------------------------
    'cercles-epaules': {'vue': 'face', 'articulations': maj(face(),
        epaule_p=(452, 266), epaule_l=(548, 266), cou=(500, 284), tete=(500, 248),
        coude_p=(440, 376), poignet_p=(434, 456), main_p=(432, 492), coude_l=(560, 376), poignet_l=(566, 456), main_l=(568, 492))},
    'rotations-tronc-debout': {'vue': 'face', 'articulations': maj(face(),
        epaule_p=(474, 296), epaule_l=(532, 294), tete=(512, 232),
        coude_p=(544, 334), poignet_p=(612, 332), main_p=(646, 326), coude_l=(622, 322), poignet_l=(690, 300), main_l=(724, 294))},
    'rotation-externe-elastique': {'vue': 'face', 'derriere': [('mur', 860, 'd')], 'devant': [('elastique', [(350, 402), (860, 400)])],
                                   'articulations': maj(face(), coude_p=(446, 388), poignet_p=(380, 400), main_p=(350, 402))},
    'elevation-laterale-poulie': {'vue': 'face', 'derriere': [('poulie', 180, 260), ('cable', [(210, 690), (784, 302)])], 'articulations': maj(face(),
        coude_p=(378, 310), poignet_p=(300, 320), main_p=(264, 322), coude_l=(642, 296), poignet_l=(722, 300), main_l=(758, 302))},
    'rowing-menton-halteres': {'vue': 'face', 'devant': [('haltere', 462, 354, 0), ('haltere', 538, 354, 0)], 'articulations': maj(face(),
        coude_p=(352, 310), poignet_p=(430, 344), main_p=(456, 352), coude_l=(648, 310), poignet_l=(570, 344), main_l=(544, 352))},
    'cossack-squat-goblet': {'vue': 'face', 'devant': [('haltere', 496, 470, 90)], 'articulations': {
        'epaule': (496, 440), 'epaule_p': (448, 440), 'epaule_l': (544, 440), 'hanche': (496, 590), 'hanche_p': (470, 590), 'hanche_l': (522, 590),
        'cou': (496, 420), 'tete': (496, 378),
        'coude_p': (456, 530), 'poignet_p': (486, 482), 'main_p': (494, 468), 'coude_l': (536, 530), 'poignet_l': (506, 482), 'main_l': (498, 468),
        'genou_p': (344, 586), 'cheville_p': (336, 704), 'pied_p': (316, 712), 'genou_l': (642, 640), 'cheville_l': (762, 690), 'pied_l': (772, 656)}},
    'traction-australienne-pieds-sureleves': {'derriere': [('chaise', 140, 262, 582, 'g'), ('barres-dips', 560, 780, 436)], 'articulations': {
        'epaule': (640, 495), 'cou': (662, 492), 'tete': (702, 488), 'hanche': (492, 520),
        'coude_p': (588, 562), 'poignet_p': (603, 455), 'main_p': (603, 436), 'coude_l': (594, 558), 'poignet_l': (605, 452), 'main_l': (605, 432),
        'genou_p': (364, 542), 'cheville_p': (236, 564), 'pied_p': (214, 520), 'genou_l': (368, 538), 'cheville_l': (240, 560), 'pied_l': (218, 516)}},
    'kickback-haltere': {'derriere': [('banc', 380, 780, 582)], 'devant': [('haltere-bout', 480, 458)], 'articulations': {
        'hanche': (540, 440), 'epaule': (690, 440), 'cou': (712, 438), 'tete': (752, 432),
        'coude_p': (596, 444), 'poignet_p': (516, 452), 'main_p': (478, 456), 'coude_l': (694, 514), 'poignet_l': (700, 574), 'main_l': (734, 580),
        'genou_p': (530, 570), 'cheville_p': (530, 700), 'pied_p': (592, 706), 'genou_l': (540, 568), 'cheville_l': (410, 570), 'pied_l': (350, 574)}},

    # --- Reprise des positions clés (2026-12-05) ---
    'pompe': {'derriere': [('tapis', 120, 900, 700)], 'articulations': {'epaule': (652, 640), 'cou': (674, 636), 'tete': (714, 628), 'hanche': (508, 662), 'coude_p': (584, 598), 'poignet_p': (636, 690), 'main_p': (664, 698), 'coude_l': (592, 596), 'poignet_l': (644, 690), 'main_l': (672, 698), 'genou_p': (384, 680), 'cheville_p': (260, 694), 'pied_p': (224, 706), 'genou_l': (386, 677), 'cheville_l': (262, 691), 'pied_l': (226, 703)}},
    'pompe-elastique': {'derriere': [('tapis', 120, 900, 700)], 'devant': [('elastique', [(640, 696), (604, 622), (650, 618), (676, 696)])], 'articulations': {'epaule': (652, 640), 'cou': (674, 636), 'tete': (714, 628), 'hanche': (508, 662), 'coude_p': (584, 598), 'poignet_p': (636, 690), 'main_p': (664, 698), 'coude_l': (592, 596), 'poignet_l': (644, 690), 'main_l': (672, 698), 'genou_p': (384, 680), 'cheville_p': (260, 694), 'pied_p': (224, 706), 'genou_l': (386, 677), 'cheville_l': (262, 691), 'pied_l': (226, 703)}},
    'pompe-genoux': {'derriere': [('tapis', 120, 900, 700)], 'articulations': {'epaule': (652, 640), 'cou': (674, 636), 'tete': (714, 628), 'hanche': (530, 664), 'coude_p': (584, 598), 'poignet_p': (636, 690), 'main_p': (664, 698), 'coude_l': (592, 596), 'poignet_l': (644, 690), 'main_l': (672, 698), 'genou_p': (420, 694), 'cheville_p': (330, 640), 'pied_p': (297, 625), 'genou_l': (424, 692), 'cheville_l': (336, 636), 'pied_l': (304, 620)}},
    'pompe-inclinee': {'derriere': [('banc', 640, 860, 582)], 'articulations': {'epaule': (700, 540), 'cou': (722, 534), 'tete': (762, 522), 'hanche': (522, 606), 'coude_p': (636, 496), 'poignet_p': (690, 574), 'main_p': (718, 582), 'coude_l': (634, 507), 'poignet_l': (699, 578), 'main_l': (728, 582), 'genou_p': (398, 654), 'cheville_p': (276, 700), 'pied_p': (240, 708), 'genou_l': (400, 651), 'cheville_l': (278, 697), 'pied_l': (242, 705)}},
    'pompe-declinee': {'derriere': [('tapis', 300, 900, 700), ('chaise', 140, 262, 582, 'g')], 'articulations': {'epaule': (652, 640), 'cou': (674, 636), 'tete': (714, 628), 'hanche': (520, 616), 'coude_p': (584, 598), 'poignet_p': (636, 690), 'main_p': (664, 698), 'coude_l': (592, 596), 'poignet_l': (644, 690), 'main_l': (672, 698), 'genou_p': (392, 594), 'cheville_p': (264, 578), 'pied_p': (227, 577), 'genou_l': (394, 591), 'cheville_l': (266, 575), 'pied_l': (229, 574)}},
    'pompe-deficit': {'derriere': [('tapis', 120, 900, 700), ('barres-dips', 610, 690, 640)], 'articulations': {'epaule': (654, 650), 'cou': (676, 646), 'tete': (716, 638), 'hanche': (508, 664), 'coude_p': (586, 608), 'poignet_p': (640, 640), 'main_p': (668, 640), 'coude_l': (594, 606), 'poignet_l': (648, 640), 'main_l': (676, 640), 'genou_p': (384, 680), 'cheville_p': (260, 694), 'pied_p': (224, 706), 'genou_l': (386, 677), 'cheville_l': (262, 691), 'pied_l': (226, 703)}},
    'developpe-couche-halteres': {'derriere': [('banc', 300, 770, 582)], 'devant': [('haltere', 601, 498, 0)], 'articulations': {'hanche': (430, 560), 'epaule': (640, 556), 'cou': (662, 556), 'tete': (704, 550), 'coude_p': (612, 610), 'poignet_p': (608, 527), 'main_p': (605, 503), 'coude_l': (620, 606), 'poignet_l': (608, 524), 'main_l': (603, 500), 'genou_p': (318, 520), 'cheville_p': (318, 700), 'pied_p': (262, 708), 'genou_l': (322, 516), 'cheville_l': (324, 698), 'pied_l': (268, 706)}},
    'developpe-couche-barre': {'derriere': [('banc', 300, 770, 582)], 'devant': [('disque', 628, 500)], 'articulations': {'hanche': (430, 560), 'epaule': (640, 556), 'cou': (662, 556), 'tete': (704, 550), 'coude_p': (604, 606), 'poignet_p': (622, 520), 'main_p': (626, 502), 'coude_l': (612, 602), 'poignet_l': (628, 516), 'main_l': (632, 498), 'genou_p': (318, 520), 'cheville_p': (318, 700), 'pied_p': (262, 708), 'genou_l': (322, 516), 'cheville_l': (324, 698), 'pied_l': (268, 706)}},
    'developpe-sol-halteres': {'derriere': [('tapis', 120, 900, 700)], 'devant': [('haltere', 632, 596, 0)], 'articulations': {'hanche': (450, 680), 'epaule': (640, 676), 'cou': (662, 676), 'tete': (704, 670), 'coude_p': (612, 690), 'poignet_p': (628, 616), 'main_p': (632, 598), 'coude_l': (620, 688), 'poignet_l': (634, 612), 'main_l': (638, 594), 'genou_p': (362, 588), 'cheville_p': (330, 698), 'pied_p': (272, 706), 'genou_l': (366, 586), 'cheville_l': (336, 696), 'pied_l': (278, 704)}},
    'developpe-militaire-debout-halteres': {'vue': 'face', 'devant': [('haltere', 386, 230, 0), ('haltere', 614, 230, 0)], 'articulations': {'cou': (500, 274), 'tete': (500, 232), 'epaule': (500, 294), 'hanche': (500, 444), 'epaule_p': (452, 294), 'epaule_l': (548, 294), 'hanche_p': (474, 444), 'hanche_l': (526, 444), 'coude_p': (358, 310), 'poignet_p': (364, 230), 'main_p': (367, 194), 'coude_l': (642, 310), 'poignet_l': (636, 230), 'main_l': (633, 194), 'genou_p': (465, 574), 'cheville_p': (460, 704), 'pied_p': (446, 718), 'genou_l': (535, 574), 'cheville_l': (540, 704), 'pied_l': (554, 718)}},
    'developpe-militaire-elastique': {'vue': 'face', 'devant': [('elastique', [(470, 706), (400, 250)]), ('elastique', [(530, 706), (600, 250)])], 'articulations': {'cou': (500, 274), 'tete': (500, 232), 'epaule': (500, 294), 'hanche': (500, 444), 'epaule_p': (452, 294), 'epaule_l': (548, 294), 'hanche_p': (474, 444), 'hanche_l': (526, 444), 'coude_p': (358, 310), 'poignet_p': (364, 230), 'main_p': (367, 194), 'coude_l': (642, 310), 'poignet_l': (636, 230), 'main_l': (633, 194), 'genou_p': (465, 574), 'cheville_p': (460, 704), 'pied_p': (446, 718), 'genou_l': (535, 574), 'cheville_l': (540, 704), 'pied_l': (554, 718)}},
    'developpe-militaire-barre': {'vue': 'face', 'devant': [('barre-face', 290, 360, 640)], 'articulations': {'cou': (500, 274), 'tete': (500, 232), 'epaule': (500, 294), 'hanche': (500, 444), 'epaule_p': (452, 294), 'epaule_l': (548, 294), 'hanche_p': (474, 444), 'hanche_l': (526, 444), 'coude_p': (420, 383), 'poignet_p': (398, 306), 'main_p': (388, 271), 'coude_l': (580, 383), 'poignet_l': (602, 306), 'main_l': (612, 271), 'genou_p': (465, 574), 'cheville_p': (460, 704), 'pied_p': (446, 718), 'genou_l': (535, 574), 'cheville_l': (540, 704), 'pied_l': (554, 718)}},
    'developpe-militaire-assis-halteres': {'vue': 'face', 'derriere': [('banc', 360, 640, 560)], 'devant': [('haltere', 386, 346, 0), ('haltere', 614, 346, 0)], 'articulations': {'cou': (500, 390), 'tete': (500, 348), 'epaule': (500, 410), 'hanche': (500, 560), 'epaule_p': (452, 410), 'epaule_l': (548, 410), 'hanche_p': (474, 560), 'hanche_l': (526, 560), 'coude_p': (358, 426), 'poignet_p': (364, 346), 'main_p': (367, 310), 'coude_l': (642, 426), 'poignet_l': (636, 346), 'main_l': (633, 310), 'genou_p': (361, 625), 'cheville_p': (361, 755), 'pied_p': (347, 769), 'genou_l': (639, 625), 'cheville_l': (639, 755), 'pied_l': (653, 769)}},
    'kickback-elastique': {'devant': [('elastique', [(610, 708), (486, 456)])], 'articulations': {'hanche': (520, 450), 'epaule': (680, 430), 'cou': (702, 426), 'tete': (744, 418), 'coude_p': (600, 444), 'poignet_p': (522, 454), 'main_p': (486, 456), 'coude_l': (668, 512), 'poignet_l': (658, 553), 'main_l': (649, 575), 'genou_p': (476, 572), 'cheville_p': (430, 694), 'pied_p': (474, 708), 'genou_l': (604, 562), 'cheville_l': (596, 700), 'pied_l': (656, 706)}},
    'burpee': {'derriere': [('tapis', 120, 900, 700)], 'articulations': {'hanche': (470, 560), 'epaule': (600, 520), 'cou': (620, 512), 'tete': (656, 494), 'coude_p': (626, 610), 'poignet_p': (640, 690), 'main_p': (676, 698), 'coude_l': (632, 608), 'poignet_l': (646, 688), 'main_l': (682, 696), 'genou_p': (560, 620), 'cheville_p': (470, 690), 'pied_p': (520, 704), 'genou_l': (566, 616), 'cheville_l': (476, 686), 'pied_l': (526, 700)}},
    'mollets-debout-haltere': {'derriere': [('marche', 420, 640, 650)], 'devant': [('haltere', 432, 414, 0)], 'articulations': {'tete': (435, 138), 'cou': (434, 180), 'epaule': (433, 202), 'hanche': (428, 352), 'coude_p': (436, 297), 'poignet_p': (436, 377), 'main_p': (436, 417), 'coude_l': (430, 297), 'poignet_l': (430, 377), 'main_l': (430, 417), 'genou_p': (428, 480), 'cheville_p': (428, 610), 'pied_p': (474, 648), 'genou_l': (412, 478), 'cheville_l': (410, 606), 'pied_l': (456, 646)}},
}

# Lots de poses ajoutés pour la spec 010 (un fichier par lot, fusionnés ici).
for _lot in ('poses_lot1', 'poses_lot2', 'poses_lot3', 'poses_lot4', 'poses_lot5', 'poses_lot6a', 'poses_lot6b', 'poses_lot6c', 'poses_lot6d', 'poses_lot7', 'poses_lot8'):
    try:
        POSES |= __import__(_lot).POSES_LOT
    except ModuleNotFoundError:
        pass

# Mannequins retouchés dans l'appli et reportés par reporter_retouches.py (format de l'appli : objets et ordre des calques).
_RETOUCHES = Path(__file__).parent / 'retouches.json'
if _RETOUCHES.exists():
    POSES |= json.loads(_RETOUCHES.read_text(encoding='utf-8'))

# Trois poses reprises pour rester dans les amplitudes de l'appli (8 décembre 2026).
# Pompe déficit, en bas : mains sur des poignées sous les coudes, avant-bras verticaux, poitrine plus basse que les
# mains, coudes au-dessus du dos (longueurs réelles).
_j = {'epaule': (640, 662), 'cou': (662, 658), 'tete': (704, 650), 'hanche': (492, 672),
      'genou_p': (362, 678), 'cheville_p': (232, 668), 'pied_p': (246, 712), 'genou_l': (364, 676), 'cheville_l': (234, 666), 'pied_l': (248, 710),
      'coude_p': (600, 578), 'poignet_p': (600, 658), 'main_p': (624, 666), 'coude_l': (606, 576), 'poignet_l': (606, 656), 'main_l': (630, 664)}
POSES['pompe-deficit'] = {'derriere': [('tapis', 120, 900, 700)], 'devant': [('barres-dips', 576, 650, 668)], 'articulations': _j}

# Pompe inclinée : chevilles un peu plus hautes, pointes des pieds posées au sol.
_p = POSES['pompe-inclinee']['articulations']
_p |= {'genou_p': (400, 646), 'cheville_p': (282, 690), 'pied_p': (236, 712), 'genou_l': (402, 643), 'cheville_l': (284, 687), 'pied_l': (238, 709)}

# Releveurs du pied : genou arrière poussé vers l'avant, dessus des orteils au sol derrière soi.
_p = POSES['etirement-releveurs-pied']['articulations']
_p |= {'genou_p': (612, 590), 'cheville_p': (500, 655), 'pied_p': (476, 712)}

# Corrections de la relecture du 11 décembre 2026 (spec 013).
# Développé militaire assis, de face : genoux devant les hanches, tibias verticaux, pieds à plat au sol.
POSES['developpe-militaire-assis-halteres']['articulations'] |= {
    'genou_p': (420, 600), 'cheville_p': (414, 700), 'pied_p': (398, 712), 'genou_l': (580, 600), 'cheville_l': (586, 700), 'pied_l': (602, 712)}
# Traction en pronation : barre portée par un portique à deux montants au sol, comme les autres tractions.
POSES['traction-pronation']['derriere'] = [('barres-dips', 150, 850, 172)]
# Tractions australiennes, de profil : la barre se voit en bout, portée par un montant du rack (pas un portique
# vu de face, faux de profil).
POSES['traction-australienne-pieds-sureleves']['derriere'] = [('chaise', 140, 262, 582, 'g'), ('barre-bout', 604, 434)]
# 90/90 des hanches : pied avant posé sur le tapis, plus sous le sol.
POSES['hanches-90-90']['articulations']['pied_p'] = (582, 706)
# Tractions australiennes : couché sur le dos sous la barre, le visage regarde le plafond (nez vers le haut).
POSES['traction-australienne']['avant'] = -1
POSES['traction-australienne-pieds-sureleves']['avant'] = -1
