# Mom's body rebuilt by hand (docs/3d-models.md, "Mom"): smooth pieces in the old body's measurements,
# one piece per color and no texture. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/mom-body.py
#
# Writes art/source/models/mom/mom-body.blend and characters/models/mom-body.glb. The colors are in
# characters/mom-model.ts. Every pivot is where the old model has it, so she walks, sits and waves as before. Model
# meters, Blender axes: z up, the face toward -y. Her +x pieces are drawn, the others mirrored.
import math, os, sys
import bpy
import numpy as np
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy_shapes import SOURCES, Arm, around, clip, empty, grid, leg, melt, piece, rope, save, slope, smooth, solid, spline, surface, tilted, tube, unit, volume

CREAM, PINK, PURPLE, BROWN = '#F9CCA3', '#F43692', '#A949A1', '#6B3516'

SHOULDER = (0.1502, -0.0349, 0.4787)
REST = 0.8465  # how far her arms hang out from straight down
HIPS = {'L': (-0.0964, -0.0081, 0.2586), 'R': (0.0988, -0.0076, 0.2586)}
TAIL = (-0.0068, 0.0903, 0.4073)

# The dress, ring by ring from the hem up to the neckline: half its width, its front and back (y), how high the ring is at
# the front, the sides and the back, and how square its front is (2 is an oval).
DRESS = [
    (0.2000, -0.2055, 0.1560, 0.1580, 0.1950, 0.2130, 2.45),
    (0.1985, -0.2035, 0.1545, 0.1950, 0.2230, 0.2360, 2.45),
    (0.1920, -0.1995, 0.1495, 0.2400, 0.2550, 0.2620, 2.4),
    (0.1820, -0.1925, 0.1420, 0.2850, 0.2880, 0.2900, 2.25),
    (0.1695, -0.1830, 0.1293, 0.3200, 0.3200, 0.3200, 2.1),
    (0.1516, -0.1705, 0.1110, 0.3600, 0.3600, 0.3600, 2.2),
    (0.1320, -0.1640, 0.0910, 0.4000, 0.4000, 0.4000, 2.5),
    (0.1190, -0.1650, 0.0750, 0.4240, 0.4240, 0.4240, 2.8),
    (0.1135, -0.1700, 0.0640, 0.4370, 0.4370, 0.4370, 3.0),
    (0.1170, -0.1790, 0.0570, 0.4530, 0.4530, 0.4530, 3.0),
    (0.1215, -0.1820, 0.0545, 0.4690, 0.4690, 0.4690, 2.9),
    (0.1250, -0.1745, 0.0530, 0.4840, 0.4870, 0.4880, 2.7),
    (0.1270, -0.1610, 0.0460, 0.4960, 0.5090, 0.5110, 2.4),
    (0.1200, -0.1460, 0.0330, 0.5050, 0.5300, 0.5340, 2.2),
    (0.0850, -0.1330, 0.0170, 0.5110, 0.5490, 0.5510, 2.0),
]
CLOTH = 0.0065   # how thick the hem is
COLLAR = 0.0022  # the neckline's roll
# Above this her bodice and sleeves are one surface, traced from the old one (the skirt runs up a little way behind it):
# softened by so much, both sides like the one on this side (-1 is -x). It ends in the neckline: how far out it is at the
# sides, its front and back (y), and how high it is at the front, the sides and the back.
BODICE = 0.3500
SOFT = 0.0060
SIDE = -1
NECKLINE = (0.0620, -0.1300, 0.0120, 0.5070, 0.5480, 0.5530)
NECK_TOP = 0.5900
# The skirt's folds: how many go round, where they start (radians) and how deep they are at the hem. Uneven, like cloth.
FOLDS = [(5, 0.7, 0.0021), (8, 2.1, 0.0016), (3, 1.2, 0.0018)]
# Her chest and neck, in the same rows as the dress.
NECK = [
    (0.0835, -0.1325, 0.0165, 0.5050, 0.5410, 0.5450, 2.0), (0.0660, -0.1120, 0.0070, 0.5290, 0.5520, 0.5560, 2.0),
    (0.0500, -0.0970, 0.0020, 0.5500, 0.5660, 0.5680, 2.0), (0.0460, -0.0920, 0.0000, 0.5950, 0.5950, 0.5950, 2.0),
]

# The arm, as measured on the old one: how far along, its radius from the side, how far its middle sits toward the front (-)
# or back, half its thickness from the front, and how far its middle bows up. Then a round hoof.
ARM = [
    (0.0, 0.0500, -0.0010, 0.0424, 0.0014), (0.04, 0.0515, 0.0, 0.0462, 0.0034), (0.08, 0.0522, -0.0015, 0.0486, 0.0050),
    (0.12, 0.0530, -0.0060, 0.0490, 0.0046), (0.145, 0.0532, -0.0100, 0.0484, 0.0038),
]
ARM_END = 0.0580
LIP = 0.0016     # how far a hoof stands off the skin

# The leg, height by height: its middle (x), half its width, its front and its back (y).
LEG = [
    (0.022, 0.0998, 0.0600, -0.1062, 0.0640), (0.030, 0.0998, 0.0628, -0.1095, 0.0671), (0.040, 0.0997, 0.0634, -0.1110, 0.0690),
    (0.050, 0.0997, 0.0630, -0.1092, 0.0692), (0.060, 0.0997, 0.0622, -0.1050, 0.0696), (0.070, 0.0996, 0.0622, -0.0975, 0.0703),
    (0.080, 0.0995, 0.0630, -0.0880, 0.0711), (0.090, 0.0994, 0.0640, -0.0810, 0.0720), (0.100, 0.0993, 0.0652, -0.0795, 0.0730),
    (0.130, 0.0993, 0.0688, -0.0829, 0.0756), (0.160, 0.0985, 0.0700, -0.0845, 0.0770), (0.200, 0.0950, 0.0620, -0.0700, 0.0730),
    (0.250, 0.0940, 0.0560, -0.0600, 0.0690),
]
HOOF = (0.050, 0.083)  # how high the hoof comes at the back and at the toes

# The tail: a soft rope that swells into a brush with its tip flicked up (x, y, z, radius).
SWISH = [
    (0.000, 0.064, 0.397, 0.0200), (-0.019, 0.1365, 0.3775, 0.0206), (-0.0505, 0.182, 0.3364, 0.0208), (-0.091, 0.204, 0.2954, 0.0210),
    (-0.130, 0.2128, 0.2498, 0.0218), (-0.172, 0.203, 0.2105, 0.0240), (-0.212, 0.186, 0.1835, 0.0290), (-0.247, 0.172, 0.1890, 0.0285),
    (-0.264, 0.164, 0.2135, 0.0195), (-0.260, 0.162, 0.2325, 0.0110), (-0.247, 0.162, 0.2430, 0.0042),
]

bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCES, 'mom', 'mom-rig.blend'), load_ui=False)
OLD = solid('body_mesh')
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o)
BODY = empty('body', (0, 0, 0))
ARMS = {s: empty(f'arm{s}', (x * SHOULDER[0], *SHOULDER[1:]), BODY) for s, x in (('L', -1), ('R', 1))}
LEGS = {s: empty(f'leg{s}', at, BODY) for s, at in HIPS.items()}
TAILS = empty('tail', TAIL, BODY)
bpy.context.view_layer.update()
MIRROR = np.array([-1, 1, 1])


def both(name, pivots, v, f, color):
    for s in 'LR':
        piece(f'{name}{s}', v * MIRROR if s == 'L' else v, f, color, pivots[s])


def ring(r, a, folds=0.0):
    """A ring of the dress, pushed in and out by this share of its folds."""
    w, yf, yb, zf, zs, zb, square = r
    s, c = np.sin(a), np.cos(a)
    p = 2 / np.where(c > 0, square, 2.0)
    # (A fold is a wide round swell with a narrower dip beside it.)
    out = folds * sum(deep * (np.sin(n * a + at) + 0.3 * np.cos(2 * (n * a + at))) for n, at, deep in FOLDS)
    x = np.sign(s) * np.abs(s) ** p * (w + out)
    y = (yf + yb) / 2 - np.sign(c) * np.abs(c) ** p * ((yb - yf) / 2 + out)
    return np.stack([x, y, tilted(c, zf, zs, zb)], 1)


# The dress: a lining that closes it under the skirt, a round hem, and its rings, with folds that fade out toward the waist.
a = around(96)
rows = np.concatenate([spline(DRESS, n=4), [DRESS[-1]]])
hem = np.array(DRESS[0])
half = CLOTH / 2
grow = lambda inset, up: hem + [-inset, inset, -inset, up, up, up, 0]
top = hem * [0, 0, 0, 0, 0, 0, 1] + [0.0001, -0.02, -0.0199, 0.262, 0.262, 0.262, 0]
under = [(top, 0), (grow(CLOTH + 0.045, 0.062), 0.5), (grow(CLOTH + 0.012, 0.045), 0.9), (grow(CLOTH + 0.003, 0.02), 1)]
under += [(grow(half - half * math.cos(b), half - half * math.sin(b)), 1) for b in np.linspace(math.pi, 0, 6)]
level = lambda z: tuple(np.interp(z, rows[:, 4], rows[:, i]) for i in range(7))
# The bodice: the old chest, shoulders and sleeves, traced and softened.
folded = lambda r: float(smooth((0.40 - r[4]) / 0.19))
chest = [np.array(level(z)) for z in (0.285, 0.300, 0.320, 0.340)] + [r for r in rows if r[4] > 0.345] + [np.array(r) for r in NECK[1:]]
v, f = grid(np.array([ring(r, a, folded(r)) for r in chest]), True)
ends = np.array([v[:len(a)].mean(0), v[-len(a):].mean(0)])
k, n = len(a), len(v)
caps = [(n, (i + 1) % k, i) for i in range(k)] + [(n + 1, n - k + i, n - k + (i + 1) % k) for i in range(k)]
low, size = np.array([-0.2600, -0.2300, 0.1900]), np.array([105, 86, 86])
body = volume(BVHTree.FromPolygons(np.concatenate([v, ends]).tolist(), np.concatenate([f, caps]).tolist()), low, size, SOFT, mirror=True)
old = volume(OLD, low, size, SOFT, mirror=SIDE)
arm = Arm(SHOULDER, REST, ARM, ARM_END, lambda a: 0.1230 + 0.0050 * np.cos(a) - 0.0030 * np.sin(a), LIP, True, light=True)


def bodice(p):
    # (The old skirt is hollow: her chest's own solid, a little inside it, plugs it.)
    return melt(old(p), body(p) + 0.006, 0.004)


def neck_at(p):
    """More than 0 below the neckline."""
    w, yf, yb, zf, zs, zb = NECKLINE
    x, y = p[:, 0] / w, (p[:, 1] - (yf + yb) / 2) / ((yb - yf) / 2)
    return tilted(-y / np.hypot(x, y).clip(1e-6), zf, zs, zb) - p[:, 2] + 0.05 * (np.hypot(x, y) > 1.35)


v, f, n = surface(bodice, low + 0.0151, low + 0.005 * (size - 1) - 0.0151, 0.0068)
v, f, n = clip(v, f, n, lambda p: p[:, 2] - BODICE)
neck = clip(v, f, n, lambda p: -neck_at(p))
neck = clip(*neck, lambda p: NECK_TOP - p[:, 2])
v, f, n = clip(v, f, n, neck_at)
piece('bodice', v, f, PINK, BODY, n)
# (The skirt eases onto the bodice's own surface on its way up, so nothing shows where one takes over, then tucks in behind it.)
EASE = lambda z: smooth((z - 0.235) / 0.100)
heights = [z for z in rows[1:, 4] if z < 0.310] + list(np.arange(0.312, BODICE + 0.013, 0.006))
sheet = []
a = around(72)
for z in heights:
    row = np.array(level(z)) if z >= 0.310 else rows[np.argmin(np.abs(rows[:, 4] - z))]
    pts = ring(row, a, folded(row))
    on = pts.copy()
    if z > 0.225:
        for _ in range(5):
            on -= bodice(on)[:, None] * unit(slope(bodice, on))
        pts += EASE(pts[:, 2])[:, None] * (on - pts) - 0.0012 * float(smooth((z - BODICE) / 0.010)) * unit(slope(bodice, on))
    sheet.append(pts)
v, f = grid(np.array([ring(r, a, k) for r, k in under] + sheet), True)
# (They take its light too: each point's own normal below, the bodice's where the two meet.)
n = np.zeros_like(v)
for i in range(3):
    np.add.at(n, f[:, i], np.cross(v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]))
ease = EASE(v[:, 2])[:, None] * (np.arange(len(v)) >= len(under) * len(a))[:, None]
n = unit(unit(n) * (1 - ease) + unit(slope(bodice, v)) * ease)
piece('dress', v, f, PINK, BODY, n)
# (Its neckline's roll lies on the solid itself.)
w, yf, yb, zf, zs, zb = NECKLINE
line = ring([*NECKLINE, 2.0], around(96))
middle = np.stack([0 * line[:, 0], 0 * line[:, 1] + (yf + yb) / 2, line[:, 2]], 1)
near, far = np.full(96, 0.3), np.full(96, 1.8)
for _ in range(30):
    t = (near + far) / 2
    inside = bodice(middle + (line - middle) * t[:, None]) < 0
    near, far = np.where(inside, t, near), np.where(inside, far, t)
line = middle + (line - middle) * near[:, None]
piece('collar', *tube(line, COLLAR, 6), PINK, BODY)
piece('neck', neck[0], neck[1], CREAM, BODY, neck[2])

both('arm_skin', ARMS, *arm.skin(), CREAM)
both('arm_hoof', ARMS, *arm.hoof(), PURPLE)
skin, foot = leg(LEG, HOOF, LIP, light=True)
both('leg_skin', LEGS, *skin, CREAM)
both('leg_hoof', LEGS, *foot, PURPLE)
piece('tail_swish', *rope(SWISH, n=4, sides=16), BROWN, TAILS)

save('mom', 'mom-body')
