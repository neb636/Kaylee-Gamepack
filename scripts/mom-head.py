# Mom's head rebuilt by hand (docs/3d-models.md, "Dad and Mom, rebuilt"): smooth pieces traced from the Tripo head, one
# piece per color and no texture, so no edge is ever a row of pixels. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/mom-head.py
#
# Reads art/source/models/mom/mom-rig.blend (the shape to trace; it isn't changed) and writes mom-head.blend beside it
# and the lab's src/world/places/thailand/characters/models/mom-head.glb. The colors are in characters/mom-rebuilt.ts.
#
# How: her face is one smooth surface fitted through the old face, leaving out the eyes, nose and brows (like Dad's). Her
# hair stands well off her head, so it is traced as a solid instead: how far every point round it is from the old hair,
# softened, and drawn again where that is 0. The bun, curls, horn, ears, brows and nose are drawn as shapes of their
# own from the old ones' measurements. Model meters, Blender axes: z up, the face toward -y.
import math, os, sys
import bpy, mathutils
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy_shapes import SOURCES, around, brow, cut, ear, empty, fit, grid, ico, normal_at, nose, on_surface, piece, save, smooth, solid, surface, unit, volume

CREAM, BROWN, PEACH, GOLD, BROW, ROSE = '#F9CCA3', '#6B3516', '#F4A876', '#F2AC09', '#6B3412', '#E8788C'

# The middle of her head, and the `head` pivot at the neck.
C = np.array([0, -0.045, 0.675])
NECK = (0, -0.0416, 0.54)
DEGREE = 14
NAPE = -0.052      # behind this (y), under her hair, her head is brown

# The hair: how far it is softened (meters), and the line along the bottom of its brim at the sides (y, z).
SOFT = 0.0095
BRIM = ((-0.121, 0.6800), (0.056, 0.5860))
PART = (0.8290, 0.20, 3.6)   # her hairline: the point it parts at (z), and how it falls away from it (slope, curve)
# The curl beside each cheek and the pair at her nape: the old ones, softened this much, both sides like the one on this
# side (-1 is -x).
CURL_SOFT = 0.0048
CURL_SIDE = 1
# The bun, turned round a line that leans back: the middle of its puff, its radius and half its height, its pleats (how many and how deep) and
# the roll of hair it sits on (how far below, its radius, and how thick it is).
BUN = {'at': (0, 0.0890, 0.8880), 'lean': 0.607, 'wide': 0.1235, 'tall': 0.0700, 'pleats': 14, 'deep': 0.0062}
BAND = {'below': 0.0720, 'wide': 0.0780, 'thick': 0.0320}

# Her left ear (on the right from the front), all the way round its rim from the top, clockwise: the angle, how far out
# the rim is, how far back its edge is (y), the rim's front (y) and the hollow's edge (y). Measured on the old ear.
EAR_AT = (0.155, 0.845)
EAR_RIM = 0.0235
EAR = [
    (0, 0.0750, -0.024, -0.057, -0.046), (24, 0.0905, -0.026, -0.051, -0.042), (45, 0.0800, -0.022, -0.045, -0.038), (68, 0.0700, -0.018, -0.043, -0.037),
    (90, 0.0670, -0.015, -0.043, -0.037), (112, 0.0670, -0.013, -0.043, -0.037), (135, 0.0690, -0.012, -0.044, -0.038), (158, 0.0750, -0.012, -0.045, -0.039),
    (180, 0.0780, -0.014, -0.045, -0.040), (202, 0.0750, -0.013, -0.046, -0.041), (225, 0.0740, -0.014, -0.053, -0.045), (247, 0.0770, -0.018, -0.062, -0.051),
    (270, 0.0730, -0.022, -0.066, -0.053), (292, 0.0670, -0.025, -0.066, -0.053), (315, 0.0650, -0.026, -0.065, -0.051), (338, 0.0680, -0.025, -0.062, -0.049),
]
EAR_BACK = (0.155, 0.031, 0.840)
EAR_DIP = 0.009
# The horn, one long twist: its root and tip, how far its middle bows forward by the tip, how high one turn climbs, how
# deep its groove is, and where the groove starts.
HORN = {'root': (0, -0.1255, 0.8413), 'tip': (0, -0.1890, 1.0005), 'bow': 0.0050, 'turn': 0.0450, 'groove': 0.17, 'start': 0.0230}
HORN_WIDE = [(-0.03, 0.0392), (0, 0.0385), (0.03, 0.0368), (0.06, 0.0325), (0.09, 0.0277), (0.12, 0.0215), (0.15, 0.0145), (0.172, 0.0085)]
BROWS = [((0.0670, 0.7460), 0.0058), ((0.0780, 0.7505), 0.0072), ((0.0900, 0.7515), 0.0072), ((0.1020, 0.7480), 0.0062), ((0.1125, 0.7415), 0.0038)]
NOSE = {'z': 0.6310, 'wide': 0.0170, 'tall': 0.0115, 'deep': 0.0135}

bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCES, 'mom', 'mom-rig.blend'), load_ui=False)
mx = np.array([-1, 1, 1])

old_face = solid('face_mesh')
old_hair = solid('hair_mesh')
old_knobs = solid('hair_knob_L', 'hair_knob_R')

# ---------------------------------------------------------------- the hair as a solid
LOW = np.array([-0.265, -0.250, 0.525])
SIZE = np.array([107, 91, 76])
solid_hair = volume(old_hair, LOW, SIZE, SOFT, mirror=True)
old_curls = volume(old_hair, LOW, SIZE, CURL_SOFT, mirror=CURL_SIDE)


(y0, z0), (y1, z1) = BRIM
tilt = (z1 - z0) / (y1 - y0)


def hair(p):
    """Below 0 inside her hair, without the old knobs that hang under its brim at the back."""
    under = (z0 + tilt * (p[:, 1] - y0) - p[:, 2]) / math.hypot(1, tilt)
    x = np.abs(p[:, 0])
    # (Her cheek curls and the point of her parting are softened less, and the curls run down past the brim.)
    cheek = smooth((x - 0.106) / 0.020) * smooth((-0.012 - p[:, 1]) / 0.020)
    fine = np.maximum(1 - smooth((np.linalg.norm(p - [0, -0.145, PART[0]], axis=1) - 0.030) / 0.040), cheek * smooth((under + 0.030) / 0.040))
    d = solid_hair(p) * (1 - fine) + old_curls(p) * fine
    # (Closing the old hair's open underside filled her forehead a little: cut it back to her hairline.)
    line = (PART[0] - PART[1] * np.sqrt(x ** 2 + 1e-6) - PART[2] * x ** 2 - p[:, 2]) * 0.9 - 2 * np.maximum(0, p[:, 1] + 0.095) - 2 * np.maximum(0, x - 0.100)
    for edge, k in ((under - 0.15 * cheek, 0.014), (line, 0.005)):
        h = np.maximum(k - np.abs(d - edge), 0) / k
        d = np.maximum(d, edge) + h * h * k / 4
    return d


# (The knobs hang lower than the hair's grid.)
KNOBS = np.array([-0.150, -0.010, 0.460]), np.array([61, 35, 41])
old_pair = volume(old_knobs, *KNOBS, CURL_SOFT, mirror=CURL_SIDE)


def hanging(p):
    """What hangs under her brim. (Its top tucks away inside the brim.)"""
    over = (p[:, 2] - z0 - tilt * (p[:, 1] - y0)) / math.hypot(1, tilt)
    return np.maximum(old_curls(p) + 0.014 * smooth((over + 0.002) / 0.012), over - 0.020)


def nape_curls(p):
    """The two knobs, and the tuft they are tied to."""
    tuft = np.maximum(hanging(p), np.maximum(np.hypot(p[:, 0], 1e-3) - 0.050, 0.045 - p[:, 1]))
    return np.minimum(old_pair(p), tuft)


# ---------------------------------------------------------------- her face
def hit(tree, d):
    h = tree.ray_cast(mathutils.Vector(C + d * 0.6), mathutils.Vector(-d), 0.6)[0]
    return None if h is None else np.linalg.norm(np.array(h) - C)


dirs, _ = ico(5)
use, rad, blank = [], [], []
for d in dirs:
    r, over = hit(old_face, d), hit(old_hair, d)
    if over and (not r or over > r + 0.004):
        # Under her hair nothing shows: well inside it.
        # (Not so deep at her parting, or her forehead falls away before it gets there.)
        q = C + d * over
        r = over - (0.012 if abs(q[0]) < 0.055 and q[1] < -0.1 and q[2] < 0.855 else 0.034) if d[2] > -0.35 else None
    elif r:
        q = C + d * r
        eye = math.hypot(abs(q[0]) - 0.082, q[2] - 0.672) < 0.062 and q[1] < -0.09
        brows = 0.05 < abs(q[0]) < 0.125 and 0.727 < q[2] < 0.766 and q[1] < -0.1
        snout = math.hypot(q[0], (q[2] - 0.628) * 1.2) < 0.030 and q[1] < -0.15
        if eye or brows or snout:
            blank += [d, d * mx]
            r = None
    if r and 0.09 < r < 0.24:
        use += [d, d * mx]
        rad += [r, r]
# (A rough fit first, to bridge the sockets, or a fine one dents there.)
use, rad, blank = np.array(use), np.array(rad), np.array(blank)
rough = fit(use, rad, 7)
skull = fit(np.concatenate([use, blank]), np.concatenate([rad, rough(blank)]), DEGREE)
seen = [(d, r) for d in dirs if d[1] < -0.3 and (r := hit(old_face, d)) and (hit(old_hair, d) or 0) < r]
off = (np.array([r for _, r in seen]) - skull(np.array([d for d, _ in seen]))) * 1000
print(f'@@ her face that shows: off by {np.abs(off).mean():.2f} mm on average, {np.percentile(np.abs(off), 95):.2f} mm at 95%')
on_skull = lambda x, z: on_surface(C, skull, x, z)

for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
HEAD = empty('head', NECK)
bpy.context.view_layer.update()


def both(name, v, f, color, n=None, **more):
    piece(name, np.concatenate([v, v * mx]), np.concatenate([f, f[:, ::-1] + len(v)]), color, HEAD, n, **more)


# Her face, cut where the brown of her nape starts, without the part deep under her hair.
v, f = ico(5)
v, f, _, side = cut(v, f, lambda d: C[1] + d[:, 1] * skull(d) - NAPE)
P, N = C + v * skull(v)[:, None], normal_at(v, skull)
shown = hair(P)[f].max(1) > -0.008
piece('face', P, f[shown & ~side], CREAM, HEAD, N)
piece('nape', P, f[shown & side], BROWN, HEAD, N)
print('@@ cheek, from the head pivot:', (C + (d := on_skull(0.121, 0.613))[0] * skull(d)[0] - NECK).round(4))

# Her hair, without the inside that lies in her head.
v, f, n = surface(hair, LOW + 0.0101, LOW + 0.005 * (SIZE - 1) - 0.0101, 0.0072)
r = np.linalg.norm(v - C, axis=1)
piece('hair', v, f[(r - skull(unit(v - C)))[f].max(1) > -0.006], BROWN, HEAD, n)

v, f, n = surface(nape_curls, KNOBS[0] + 0.0101, KNOBS[0] + 0.005 * (KNOBS[1] - 1) - 0.0101, 0.0062)
piece('nape_curls', v, f, BROWN, HEAD, n)

# The bun: a pleated puff on a roll.
lean = np.array([[1, 0, 0], [0, math.cos(BUN['lean']), -math.sin(BUN['lean'])], [0, math.sin(BUN['lean']), math.cos(BUN['lean'])]])
a = around(BUN['pleats'] * 10)
gather = (1 - np.abs(np.sin(BUN['pleats'] * a / 2))) ** 1.7
rows = []
for b in np.linspace(0, math.pi, 41):
    # (The pleats run out toward the top, where the hair is smooth.)
    deep = BUN['deep'] * math.sin(b) ** 0.7 * min(1, (b / 1.35) ** 2.2)
    s, c = math.sin(b) ** 0.86, math.copysign(abs(math.cos(b)) ** 0.92, math.cos(b))
    out = BUN['wide'] * s - deep * gather
    rows.append(np.stack([out * np.sin(a), -out * np.cos(a), (BUN['tall'] * c - 0.4 * deep * gather * c) * np.ones(len(a))], 1))
v, f = grid(np.array(rows), True)
f = np.where(f < len(a), 0, np.where(f >= len(v) - len(a), len(v) - 1, f))
piece('bun', v @ lean + BUN['at'], f, BROWN, HEAD)
a, b = around(72), around(28)
t = BAND['thick']
rows = np.array([np.stack([(BAND['wide'] + t * math.cos(k)) * np.sin(a), -(BAND['wide'] + t * math.cos(k)) * np.cos(a), -BAND['below'] + t * math.sin(k) * np.ones(len(a))], 1) for k in [*b, 0]])
v, f = grid(rows, True)
piece('bun_band', v @ lean + BUN['at'], f, BROWN, HEAD, unit(v - np.stack([BAND['wide'] * v[:, 0], BAND['wide'] * v[:, 1], 0 * v[:, 0]], 1) / np.hypot(v[:, 0], v[:, 1])[:, None] - [0, 0, -BAND['below']]) @ lean)

# The ears.
at = lambda deg, r: (EAR_AT[0] + r * math.sin(math.radians(deg)), EAR_AT[1] + r * math.cos(math.radians(deg)))
rows, hollow = ear([(at(k, r), back, front, (*at(k, r - EAR_RIM), dish)) for k, r, back, front, dish in EAR], EAR_BACK, EAR_AT, EAR_DIP)
both('ears', *grid(rows, True), CREAM)
both('ears_in', *grid(hollow, True), PEACH, forward=True)

# The horn: every row of points climbs with the twist, so the groove runs along them and stays sharp.
root, tip = np.array(HORN['root']), np.array(HORN['tip'])
tall = np.linalg.norm(tip - root)
up = (tip - root) / tall
side_x = np.array([1.0, 0, 0])
back = np.cross(up, side_x)
turn, M, cols = HORN['turn'], 14, 48
wide = np.array(HORN_WIDE)
rows = []
for i in range(-2 * M, int(tall / turn * M) + 2 * M):
    row = []
    for j in range(cols):
        a = 2 * math.pi * j / cols
        u = i / M + j / cols
        k = min(max(HORN['start'] + turn * (u - 1), 0.0035), tall)
        dip = (1 - math.sqrt(max(0, math.sin(math.pi * (i % M) / M))) ) * HORN['groove']
        r = np.interp(k, wide[:, 0], wide[:, 1])
        # (A round end, where the groove runs out.)
        end = min(1, (tall - k) / 0.011)
        r = r * (1 - dip * min(1, max(0, tall - k - 0.012) / 0.05)) * math.sqrt(1 - (1 - end) ** 2)
        row.append(root + up * k - back * HORN['bow'] * (max(0, k) / tall) ** 2 + r * (math.cos(a) * side_x + math.sin(a) * back))
    rows.append(row)
rows = np.array(rows)
n = len(rows)
v = rows.reshape(-1, 3)
f = []
for i in range(n - M - 1):
    for j in range(cols):
        # (Once round, a row has climbed to where the one a full turn above starts.)
        q = [i * cols + j, i * cols + j + 1, (i + 1) * cols + j + 1, (i + 1) * cols + j] if j < cols - 1 else [i * cols + j, (i + M) * cols, (i + 1 + M) * cols, (i + 1) * cols + j]
        f += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
f = np.array(f)
top = np.linalg.norm(v - v[-1], axis=1) < 1e-6
f = np.where(top[f], len(v) - 1, f)
piece('horn', v, f, GOLD, HEAD)

for s, name in ((-1, 'brow_L'), (1, 'brow_R')):
    piece(name, *brow(C, skull, BROWS, s), BROW, HEAD)
d = on_skull(0, NOSE['z'])
v, f = ico(4)
piece('nose', nose(v, (C + d * skull(d)[:, None])[0] + [0, 0.002, 0], NOSE['wide'], NOSE['tall'], NOSE['deep']), f, ROSE, HEAD)

save('mom', 'mom-head')
