# Lot 6b : haltères, barre et kettlebell (développés, rowings, élévations, curls, squat, fentes, soulevés, portés).
# Profil : regard vers la droite ; « p » = membre côté appareil (devant), « l » = membre du fond (calque derrière).
from math import cos, hypot, radians, sin, sqrt

from poses import SOL_T, corps, d, face, maj  # noqa: F401


def ik(a, c, l1, l2, s=1):
    """Articulation intermédiaire (coude, genou) entre a et c, segments l1 et l2 ; s = côté du pli (1 ou -1).
    En profil, jambe pendante : s = -1 plie le genou vers l'avant (la droite de l'image)."""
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


def jambe(j, c, hanche, cheville, pied, s=-1):
    ge = ik(hanche, cheville, 130, 130, s)
    return j | {f'genou_{c}': ge, f'cheville_{c}': vers(ge, cheville, 130), f'pied_{c}': pied}


def pied_sol(x, dy=4):
    """Pied posé à plat, orteils à droite de la cheville."""
    return (x + 62, 704 + dy)


def dos_pad(hanche, buste, bas, haut, decal, larg=64):
    """Dossier incliné (plan-incline) le long du tronc, décalé de `decal` px du côté du dos ou du ventre.
    bas / haut : distances depuis la hanche le long du buste ; decal > 0 = côté (-uy, ux) du buste."""
    ux, uy = sin(radians(buste)), cos(radians(buste))
    nx, ny = -uy, ux
    p1 = (round(hanche[0] + ux * bas + nx * decal), round(hanche[1] + uy * bas + ny * decal))
    p2 = (round(hanche[0] + ux * haut + nx * decal), round(hanche[1] + uy * haut + ny * decal))
    return ('plan-incline', p1[0], p1[1], p2[0], p2[1], larg)


POSES_LOT: dict[str, dict] = {}

# =====================================================================================================================
# Développé incliné aux haltères : dossier à 30° (au-delà, c'est l'erreur fréquente), bras tendus au-dessus de la poitrine haute
# =====================================================================================================================
_h = (400, 566)
_j = corps(_h, 120, 112)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (548, 702), (610, 708))
_j = jambe(_j, 'l', _h, (540, 700), (602, 706))
_j = bras(_j, 'p', _e, (_e[0] + 70, _e[1] - 152), (_e[0] + 88, _e[1] - 188))
_j = bras(_j, 'l', _e, (_e[0] + 76, _e[1] - 150), (_e[0] + 94, _e[1] - 186))
POSES_LOT['developpe-incline-halteres'] = {
    'derriere': [('banc', 300, 500, 590), ('marche', 520, 556, 560), dos_pad(_h, 120, -20, 205, 64, 44), ('haltere', *_j['main_l'], 0)],
    'devant': [('haltere', *_j['main_p'], 0)],
    'articulations': _j}

# =====================================================================================================================
# Rowing unilatéral : main et genou (côté fond) sur le banc, dos plat, coude tiré vers la hanche, haltère au bas des côtes
# =====================================================================================================================
_h = (470, 448)
_j = corps(_h, 99, 88)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (452, 704), pied_sol(452))                    # jambe d'appui au sol
_j = jambe(_j, 'l', _h, (350, 576), (292, 580), s=1)                  # genou sur le banc, tibia vers l'arrière
_j['genou_l'] = (478, 578)
_j['cheville_l'] = vers(_j['genou_l'], (350, 578), 130)
_j['pied_l'] = (_j['cheville_l'][0] - 60, 582)
_j = bras(_j, 'l', _e, (_e[0] + 6, _e[1] + 156), (_e[0] + 20, _e[1] + 168), s=1)   # bras d'appui sur le banc
_co = d(_e, -78, 95)                                                  # coude tiré en arrière, haut
_po = d(_co, 6, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 8, 40)}
POSES_LOT['rowing-unilateral-haltere'] = {
    'derriere': [('banc', 280, 720, 598)],
    'devant': [('haltere', _j['main_p'][0] + 2, _j['main_p'][1] - 6, 0)],
    'articulations': _j}

# =====================================================================================================================
# Rowing poitrine appuyée : à plat ventre sur le dossier incliné, coudes tirés en arrière, haltères au flanc
# =====================================================================================================================
def _prone(buste=135, hanche=(400, 610)):
    """À plat ventre sur un dossier incliné (tête en haut à droite), pieds sur la pointe derrière."""
    j = corps(hanche, buste, buste - 15)
    for c, a, dx in (('p', -78, 0), ('l', -80, 6)):
        ch = d(hanche, a, 256)
        j = jambe(j, c, hanche, ch, (ch[0] - 10 + dx, 712), s=-1)
    return j


_h = (400, 610)
_j = _prone(135, _h)
_e = _j['epaule']
_co = d(_e, -78, 95)
_po = d(_co, 8, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 8, 40)}
_co2 = d(_e, -72, 95)
_po2 = d(_co2, 10, 80)
_j |= {'coude_l': _co2, 'poignet_l': _po2, 'main_l': d(_po2, 10, 40)}
POSES_LOT['rowing-poitrine-appuyee-halteres'] = {
    # Dossier du pubis aux épaules, contre le ventre et la poitrine ; pied du banc sous son bas (spec 013).
    'derriere': [dos_pad(_h, 135, -10, 165, 58, 56), ('marche', 440, 500, 640), ('haltere', _j['main_l'][0] + 4, _j['main_l'][1] - 6, 0)],
    'devant': [('haltere', _j['main_p'][0] + 2, _j['main_p'][1] - 6, 0)],
    'articulations': _j}

# =====================================================================================================================
# Rowing renégat : position de pompe sur deux haltères hexagonaux, un haltère tiré vers la hanche
# =====================================================================================================================
_h = (508, 540)
_j = corps(_h, 106.3, 100)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (260, 645), (268, 708))
_j = jambe(_j, 'l', _h, (254, 646), (262, 709))
_j = bras(_j, 'l', _e, (_e[0] + 2, _e[1] + 168), (_e[0] + 6, _e[1] + 186), s=1)   # bras d'appui tendu sur l'haltère
_co = d(_e, -100, 95)
_po = d(_co, 5, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 5, 40)}
POSES_LOT['rowing-renegat'] = {
    'derriere': [('tapis', 120, 900, SOL_T), ('haltere', _j['main_l'][0], 695, 0)],
    'devant': [('haltere', _j['main_p'][0] + 2, _j['main_p'][1] - 4, 0)],
    'articulations': _j}

# =====================================================================================================================
# Développé Arnold : assis, position de départ : haltères devant les épaules, paumes vers soi, coudes bas devant
# =====================================================================================================================
_h = (480, 562)
_j = corps(_h, 180, 178)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (618, 700), pied_sol(618, 8))
_j = jambe(_j, 'l', _h, (610, 698), pied_sol(610, 8))
_j = bras(_j, 'p', _e, (_e[0] + 84, _e[1] - 30), (_e[0] + 84, _e[1] - 68), s=1)
_j = bras(_j, 'l', _e, (_e[0] + 78, _e[1] - 34), (_e[0] + 78, _e[1] - 72), s=1)
POSES_LOT['developpe-arnold'] = {
    'derriere': [('banc', 360, 560, 590), ('haltere-bout', *_j['main_l'])],
    'devant': [('haltere-bout', *_j['main_p'])],
    'articulations': _j}

# =====================================================================================================================
# Élévations latérales : de face, bras montés sur les côtés presque à l'horizontale, coudes un peu plus hauts que les mains
# =====================================================================================================================
_j = face(bp=(-84, -70), bl=(84, 70), jp=(-3, -2), jl=(3, 2))
POSES_LOT['elevations-laterales-halteres'] = {
    'vue': 'face',
    'devant': [('haltere-bout', *_j['main_p']), ('haltere-bout', *_j['main_l'])],
    'articulations': _j}

# =====================================================================================================================
# Élévations frontales : bras droit tendu devant à hauteur d'épaule, haltère de l'autre main devant la cuisse
# =====================================================================================================================
_h = (500, 444)
_j = corps(_h, 180, 178, jp=(0, 0, 90), jl=(0, 0, 90))
_e = _j['epaule']
_j = bras(_j, 'p', _e, (_e[0] + 168, _e[1] + 14), (_e[0] + 207, _e[1] + 18))
_j = bras(_j, 'l', _e, (_e[0] + 165, _e[1] + 26), (_e[0] + 204, _e[1] + 32))
POSES_LOT['elevations-frontales-halteres'] = {
    'derriere': [('haltere-bout', *_j['main_l'])],
    'devant': [('haltere-bout', *_j['main_p'])],
    'articulations': _j}

# =====================================================================================================================
# Y raise : à plat ventre sur le dossier incliné, bras montés en Y presque dans l'axe du tronc, pouces en l'air
# =====================================================================================================================
_h = (400, 612)
_j = _prone(132, _h)
_e = _j['epaule']
_j = bras(_j, 'p', _e, d(_e, 122, 170), d(_e, 122, 208), s=1)
_j = bras(_j, 'l', _e, d(_e, 118, 170), d(_e, 118, 208), s=1)
POSES_LOT['y-raise-banc-incline'] = {
    'derriere': [dos_pad(_h, 132, 10, 125, 62, 56), ('marche', 480, 520, 650), ('haltere', *_j['main_l'], 32)],
    'devant': [('haltere', *_j['main_p'], 34)],
    'articulations': _j}

# =====================================================================================================================
# Curl aux haltères : debout, coudes au corps, un haltère monté (bras droit), l'autre au bout du bras
# =====================================================================================================================
_h = (500, 444)
_j = corps(_h, 180, 178, jp=(0, 0, 90), jl=(0, 0, 90))
_e = _j['epaule']
_co = d(_e, 8, 95)
_po = d(_co, 128, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 140, 40)}
_j = bras(_j, 'l', _e, (_e[0] + 20, _e[1] + 168), (_e[0] + 22, _e[1] + 208), s=1)
POSES_LOT['curl-halteres'] = {
    'derriere': [('haltere-bout', *_j['main_l'])],
    'devant': [('haltere-bout', _j['main_p'][0], _j['main_p'][1] + 4)],
    'articulations': _j}

# =====================================================================================================================
# Curl incliné : assis dos au dossier (50°), bras pendants à la verticale derrière la ligne du buste, haltères en bas
# =====================================================================================================================
_h = (560, 572)
_j = corps(_h, -142, -160)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (700, 702), pied_sol(700, 8))
_j = jambe(_j, 'l', _h, (692, 700), pied_sol(692, 8))
_j = bras(_j, 'p', _e, (_e[0] + 2, _e[1] + 172), (_e[0] + 3, _e[1] + 212), s=1)
_j = bras(_j, 'l', _e, (_e[0] - 6, _e[1] + 170), (_e[0] - 5, _e[1] + 210), s=1)
POSES_LOT['curl-incline-halteres'] = {
    'derriere': [('banc', 470, 680, 590), dos_pad(_h, -142, -30, 215, -58, 64), ('haltere-bout', *_j['main_l'])],
    'devant': [('haltere-bout', *_j['main_p'])],
    'articulations': _j}

# =====================================================================================================================
# Curl marteau : debout, paumes face à face, avant-bras à l'horizontale ou un peu plus haut, coudes immobiles
# =====================================================================================================================
_h = (500, 444)
_j = corps(_h, 180, 178, jp=(0, 0, 90), jl=(0, 0, 90))
_e = _j['epaule']
_co = d(_e, 6, 95)
_po = d(_co, 112, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 112, 40)}
_co = d(_e, 3, 95)
_po = d(_co, 106, 80)
_j |= {'coude_l': _co, 'poignet_l': _po, 'main_l': d(_po, 106, 40)}
POSES_LOT['curl-marteau'] = {
    'derriere': [('haltere', *_j['main_l'], 0)],
    'devant': [('haltere', *_j['main_p'], 0)],
    'articulations': _j}

# =====================================================================================================================
# Curl au pupitre : assis derrière le pupitre incliné, haut du bras à plat dessus, avant-bras à mi-course
# =====================================================================================================================
_h = (380, 566)
_j = corps(_h, 176, 168)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (516, 702), pied_sol(516, 8))
_j = jambe(_j, 'l', _h, (508, 700), pied_sol(508, 8))
_co = d(_e, 52, 95)
_po = d(_co, 140, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 150, 40)}
_j = bras(_j, 'l', _e, (_co[0] - 12, _co[1] - 2), (_co[0] - 4, _co[1] + 8), s=1)
# Pupitre : plan incliné parallèle au haut du bras, sous lui, tenu par un pied au sol
_p1 = (_e[0] + 20, _e[1] + 52)
_p2 = (_co[0] + 36, _co[1] + 34)
POSES_LOT['curl-pupitre-haltere'] = {
    'derriere': [('banc', 300, 460, 590), ('marche', _p2[0] - 30, _p2[0] + 10, _p2[1] + 20),
                 ('plan-incline', _p1[0], _p1[1], _p2[0], _p2[1], 70)],
    'devant': [('haltere-bout', *_j['main_p'])],
    'articulations': _j}

# =====================================================================================================================
# Curl concentré : assis jambes écartées, buste penché, coude calé contre la cuisse, avant-bras à mi-course
# =====================================================================================================================
_h = (440, 562)
_j = corps(_h, 136, 118)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (580, 702), pied_sol(580, 8))
_j = jambe(_j, 'l', _h, (592, 702), pied_sol(592, 8))
_co = (_e[0] - 4, _e[1] + 94)
_po = d(_co, 125, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 135, 40)}
_j = bras(_j, 'l', _e, (_j['genou_l'][0] + 18, _j['genou_l'][1] - 28), (_j['genou_l'][0] + 36, _j['genou_l'][1] - 22), s=1)
POSES_LOT['curl-concentre'] = {
    'derriere': [('banc', 340, 520, 590)],
    'devant': [('haltere-bout', *_j['main_p'])],
    'articulations': _j}

# =====================================================================================================================
# Curl araignée : à plat ventre sur le dossier incliné, bras pendants à la verticale, avant-bras montés à mi-course
# =====================================================================================================================
_h = (400, 612)
_j = _prone(134, _h)
_e = _j['epaule']
_co = (_e[0] + 4, _e[1] + 94)
_po = d(_co, 118, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 128, 40)}
_co = (_e[0] - 2, _e[1] + 94)
_po = d(_co, 112, 80)
_j |= {'coude_l': _co, 'poignet_l': _po, 'main_l': d(_po, 122, 40)}
POSES_LOT['curl-araignee'] = {
    'derriere': [dos_pad(_h, 134, 10, 125, 62, 56), ('marche', 480, 520, 650), ('haltere-bout', *_j['main_l'])],
    'devant': [('haltere-bout', *_j['main_p'])],
    'articulations': _j}

# =====================================================================================================================
# Curl à la barre : debout, coudes au corps, barre (disque de profil) montée à mi-course
# =====================================================================================================================
_h = (500, 444)
_j = corps(_h, 180, 178, jp=(0, 0, 90), jl=(0, 0, 90))
_e = _j['epaule']
_co = d(_e, 6, 95)
_po = d(_co, 118, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 128, 40)}
_co = d(_e, 3, 95)
_po = d(_co, 112, 80)
_j |= {'coude_l': _co, 'poignet_l': _po, 'main_l': d(_po, 122, 40)}
POSES_LOT['curl-barre'] = {
    'devant': [('disque', _j['main_p'][0] - 4, _j['main_p'][1] + 2)],
    'articulations': _j}

# =====================================================================================================================
# Barre au front : allongé sur le banc, bras verticaux, avant-bras repliés, barre au-dessus du front
# =====================================================================================================================
_j = maj(corps((430, 560), 90, 92),
         genou_p=(318, 520), cheville_p=(318, 700), pied_p=(262, 708), genou_l=(322, 516), cheville_l=(324, 698), pied_l=(268, 706))
_e = _j['epaule']
_co = d(_e, 172, 95)
_po = d(_co, 96, 80)
_j |= {'coude_p': _co, 'poignet_p': _po, 'main_p': d(_po, 96, 40)}
_co = d(_e, 174, 95)
_po = d(_co, 98, 80)
_j |= {'coude_l': _co, 'poignet_l': _po, 'main_l': d(_po, 98, 40)}
POSES_LOT['barre-au-front'] = {
    'derriere': [('banc', 300, 790, 582)],
    'devant': [('disque', _j['main_p'][0] + 4, _j['main_p'][1])],
    'articulations': _j}

# =====================================================================================================================
# Squat avec barre : en bas, cuisses presque parallèles, barre sur les trapèzes, talons au sol, buste incliné
# =====================================================================================================================
_ch = (500, 702)
_h = (440, 606)
_j = corps(_h, 150, 142)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, _ch, pied_sol(500, 6))
_j = jambe(_j, 'l', _h, (494, 701), pied_sol(494, 5))
_bx, _by = _e[0] - 36, _e[1] - 26                                      # barre derrière la nuque, sur les trapèzes
for _c in ('p', 'l'):                                                    # coudes bas et en arrière, mains sur la barre
    _m = (_bx + 6, _by - 2) if _c == 'p' else (_bx + 10, _by - 4)
    _co = ik(_e, _m, 95, 80, 1)
    _j |= {f'coude_{_c}': _co, f'poignet_{_c}': vers(_co, _m, 80), f'main_{_c}': vers(_co, _m, 80 + 6)}
POSES_LOT['squat-barre'] = {
    'devant': [('disque', _bx, _by)],
    'articulations': _j}

# =====================================================================================================================
# Fente arrière aux haltères : en bas, genou avant à 90° au-dessus du pied, genou arrière près du sol, buste droit
# =====================================================================================================================
_h = (430, 574)
_j = corps(_h, 178, 176)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (560, 704), pied_sol(560, 4))                      # jambe avant
_j['genou_p'] = (560, 574)
_j['cheville_p'] = (560, 704)
_j['genou_l'] = (356, 680)                                                 # jambe arrière
_j['cheville_l'] = (230, 650)
_j['pied_l'] = (219, 711)
_j = bras(_j, 'p', _e, (_e[0] + 6, _e[1] + 170), (_e[0] + 7, _e[1] + 210), s=1)
_j = bras(_j, 'l', _e, (_e[0] - 2, _e[1] + 170), (_e[0] - 1, _e[1] + 210), s=1)
POSES_LOT['fente-arriere-halteres'] = {
    'derriere': [('haltere', _j['main_l'][0], _j['main_l'][1] - 4, 0)],
    'devant': [('haltere', _j['main_p'][0], _j['main_p'][1] - 4, 0)],
    'articulations': _j}

# =====================================================================================================================
# Montée sur banc : un pied entier sur le banc, poussée de cette jambe, l'autre jambe quitte le sol
# =====================================================================================================================
_h = (505, 430)
_j = corps(_h, 172, 170)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (585, 574), (647, 578))
_j = jambe(_j, 'l', _h, (480, 656), (502, 714), s=-1)
_j = bras(_j, 'p', _e, (_e[0] + 6, _e[1] + 170), (_e[0] + 7, _e[1] + 210), s=1)
_j = bras(_j, 'l', _e, (_e[0] - 2, _e[1] + 170), (_e[0] - 1, _e[1] + 210), s=1)
POSES_LOT['montee-sur-banc-halteres'] = {
    'derriere': [('banc', 545, 740, 582), ('haltere', _j['main_l'][0], _j['main_l'][1] - 4, 0)],
    'devant': [('haltere', _j['main_p'][0], _j['main_p'][1] - 4, 0)],
    'articulations': _j}

# =====================================================================================================================
# Soulevé de terre roumain aux haltères : hanches loin en arrière, dos plat, haltères à mi-tibia, genoux peu fléchis
# =====================================================================================================================
_h = (410, 468)
_j = corps(_h, 110, 106)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (500, 704), pied_sol(500, 4))
_j = jambe(_j, 'l', _h, (494, 703), pied_sol(494, 4))
_j = bras(_j, 'p', _e, (_e[0] + 2, _e[1] + 170), (_e[0] + 3, _e[1] + 210), s=1)
_j = bras(_j, 'l', _e, (_e[0] - 4, _e[1] + 168), (_e[0] - 3, _e[1] + 208), s=1)
POSES_LOT['souleve-terre-roumain-halteres'] = {
    'derriere': [('haltere', _j['main_l'][0], _j['main_l'][1] - 4, 0)],
    'devant': [('haltere', _j['main_p'][0], _j['main_p'][1] - 4, 0)],
    'articulations': _j}

# =====================================================================================================================
# Soulevé de terre roumain unilatéral : appui sur la jambe côté appareil, l'autre jambe tendue en arrière dans l'axe du dos
# =====================================================================================================================
_h = (390, 470)
_j = corps(_h, 96, 98)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (500, 704), pied_sol(500, 4))                     # jambe d'appui légèrement fléchie
_j['genou_l'] = d(_h, -94, 130)                                           # jambe libre tendue vers l'arrière
_j['cheville_l'] = d(_j['genou_l'], -94, 130)
_j['pied_l'] = d(_j['cheville_l'], 8, 62)
_j = bras(_j, 'p', _e, (_e[0] + 2, _e[1] + 172), (_e[0] + 3, _e[1] + 212), s=1)
_j = bras(_j, 'l', _e, (_e[0] - 4, _e[1] + 170), (_e[0] - 3, _e[1] + 210), s=1)
POSES_LOT['souleve-terre-roumain-unilateral'] = {
    'derriere': [('haltere', _j['main_l'][0], _j['main_l'][1] - 4, 0)],
    'devant': [('haltere', _j['main_p'][0], _j['main_p'][1] - 4, 0)],
    'articulations': _j}

# =====================================================================================================================
# Soulevé de terre sumo à l'haltère : de face, pieds très écartés pointes ouvertes, haltère vertical entre les jambes
# =====================================================================================================================
_j = face(cx=500, hy=560, buste=130, epaules=48)
_j |= {'genou_p': (346, 572), 'cheville_p': (352, 704), 'pied_p': (328, 716),
       'genou_l': (654, 572), 'cheville_l': (648, 704), 'pied_l': (672, 716)}
_j |= {'coude_p': (474, 516), 'poignet_p': (493, 596), 'main_p': (495, 616),
       'coude_l': (526, 516), 'poignet_l': (507, 596), 'main_l': (505, 616)}
POSES_LOT['souleve-terre-sumo-haltere'] = {
    'vue': 'face',
    'devant': [('haltere', 500, 650, 90)],
    'articulations': _j}

# =====================================================================================================================
# Soulevé de terre à la barre : position de départ, barre (disque) au-dessus du milieu du pied, bras tendus, dos plat
# =====================================================================================================================
_h = (432, 542)
_j = corps(_h, 131.5, 130)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (500, 704), pied_sol(500, 4))
_j = jambe(_j, 'l', _h, (494, 703), pied_sol(494, 4))
_j = bras(_j, 'p', _e, (540, 612), (540, 648), s=1)
_j = bras(_j, 'l', _e, (534, 612), (534, 648), s=1)
POSES_LOT['souleve-terre-barre'] = {
    'devant': [('disque', 538, 648)],
    'articulations': _j}

# =====================================================================================================================
# Swing à la kettlebell : en haut du balancé, hanches verrouillées, bras tendus à hauteur de poitrine
# =====================================================================================================================
_h = (500, 444)
_j = corps(_h, 180, 178, jp=(0, 0, 90), jl=(0, 0, 90))
_e = _j['epaule']
_j = bras(_j, 'p', _e, (_e[0] + 172, _e[1] + 8), (_e[0] + 212, _e[1] + 12))
_j = bras(_j, 'l', _e, (_e[0] + 170, _e[1] + 10), (_e[0] + 210, _e[1] + 14))
POSES_LOT['swing-kettlebell'] = {
    'devant': [('haltere-bout', _j['main_p'][0] + 4, _j['main_p'][1] + 22)],
    'articulations': _j}

# =====================================================================================================================
# Turkish get-up : assis appuyé sur la main, bras chargé vertical, genou du même côté plié, l'autre jambe tendue
# =====================================================================================================================
_h = (430, 672)
_j = corps(_h, -155, 160)
_e = _j['epaule']
_j = jambe(_j, 'p', _h, (580, 704), pied_sol(580, 4))
_j['genou_l'] = (556, 686)
_j['cheville_l'] = (686, 692)
_j['pied_l'] = (742, 664)
_j = bras(_j, 'p', _e, (_e[0] + 2, _e[1] - 170), (_e[0] + 2, _e[1] - 210), s=1)
_j = bras(_j, 'l', _e, (_e[0] + 36, _e[1] + 152), (_e[0] + 54, _e[1] + 166), s=1)
POSES_LOT['turkish-get-up'] = {
    'derriere': [('tapis', 150, 900, SOL_T)],
    'devant': [('haltere-bout', _j['main_p'][0] + 2, _j['main_p'][1] - 8)],
    'articulations': _j}

# =====================================================================================================================
# Marche du fermier : en marche, un haltère lourd dans chaque main, bras le long du corps, buste droit
# =====================================================================================================================
_h = (500, 446)
_j = corps(_h, 180, 178)
_e = _j['epaule']
_j |= {'genou_p': d(_h, 14, 130), 'genou_l': d(_h, -10, 130)}
_j |= {'cheville_p': d(_j['genou_p'], 2, 130), 'cheville_l': d(_j['genou_l'], -46, 130)}
_j |= {'pied_p': (_j['cheville_p'][0] + 58, 708), 'pied_l': (_j['cheville_l'][0] + 12, 712)}
_j = bras(_j, 'p', _e, (_e[0] + 12, _e[1] + 170), (_e[0] + 13, _e[1] + 210), s=1)
_j = bras(_j, 'l', _e, (_e[0] - 6, _e[1] + 170), (_e[0] - 6, _e[1] + 210), s=1)
POSES_LOT['marche-fermier'] = {
    'derriere': [('haltere', _j['main_l'][0], _j['main_l'][1] - 4, 0)],
    'devant': [('haltere', _j['main_p'][0], _j['main_p'][1] - 4, 0)],
    'articulations': _j}

# =====================================================================================================================
# Marche de la valise : de face, un seul haltère lourd côté appareil, épaules et hanches de niveau, buste droit
# =====================================================================================================================
_j = face(bp=(-3, -2), bl=(10, 6), jp=(-5, -3), jl=(5, 3))
POSES_LOT['marche-valise'] = {
    'vue': 'face',
    'devant': [('haltere-bout', _j['main_p'][0], _j['main_p'][1] + 4)],
    'articulations': _j}
