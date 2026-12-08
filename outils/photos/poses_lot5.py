# Lot 5 (spec 010, 8 décembre 2026) : retouches des mannequins restés sans photo juste.
# Barre de traction portée par un portique à deux montants posés au sol (« barres-dips ») : de profil, le cadre d'une cage
# vu de côté, mains sur la traverse ; de face, la barre entre ses montants. Jamais une barre qui flotte ou traverse le cadre.
import copy

import poses_lot1
import poses_lot3
import poses_lot4

POSES_LOT: dict[str, dict] = {}


def _main(j: dict) -> tuple[int, int]:
    (xp, yp), (xl, yl) = j['main_p'], j['main_l']
    return (round((xp + xl) / 2), round(min(yp, yl)))


# --- De profil : cadre vu de côté, mains sur la traverse ---------------------------------------------------------------
for _id, _src in (('traction-negative', poses_lot3), ('muscle-up', poses_lot3)):
    _p = copy.deepcopy(_src.POSES_LOT[_id])
    _x, _y = _main(_p['articulations'])
    _p['derriere'] = [('barres-dips', _x - 210, _x + 210, _y + 6)]
    if _id == 'muscle-up':  # coudes dans le bon sens (bras presque tendus)
        _a = _p['articulations']
        for _c in ('p', 'l'):
            _a[f'coude_{_c}'] = poses_lot3.ik(_a['epaule'], _a[f'poignet_{_c}'], cote=1)
    POSES_LOT[_id] = _p

# --- De face : barre portée par deux montants au sol ------------------------------------------------------------------
_p = copy.deepcopy(poses_lot1.POSES_LOT['traction-scapulaire'])
_p['derriere'] = [('barres-dips', 150, 874, 28)]
POSES_LOT['traction-scapulaire'] = _p
_p = copy.deepcopy(poses_lot4.POSES_LOT['traction-supination'])
_p['derriere'] = [('barres-dips', 170, 830, 185)]
POSES_LOT['traction-supination'] = _p

# --- Relevé de jambes suspendu : de profil, bras tendus, jambes tendues à l'horizontale -------------------------------
POSES_LOT['releve-jambes-suspendu'] = {'derriere': [('barres-dips', 290, 710, 80)], 'articulations': {
    'main_p': (504, 74), 'poignet_p': (504, 96), 'coude_p': (506, 172), 'main_l': (496, 74), 'poignet_l': (496, 96), 'coude_l': (498, 172),
    'epaule': (506, 248), 'cou': (512, 232), 'tete': (548, 214), 'hanche': (488, 404),
    'genou_p': (612, 404), 'cheville_p': (736, 400), 'pied_p': (770, 376), 'genou_l': (608, 412), 'cheville_l': (732, 414), 'pied_l': (766, 390)}}
