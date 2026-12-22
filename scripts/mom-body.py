# Mom's body rebuilt by hand (docs/3d-models.md, "Dad and Mom, rebuilt"): smooth pieces in the old body's measurements,
# one piece per color and no texture. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/mom-body.py
#
# Writes art/source/models/mom/mom-body.blend and the lab's characters/models/mom-body.glb. The colors are in
# characters/mom-rebuilt.ts. Every pivot is where the old model has it, so she walks, sits and waves as before. Model
# meters, Blender axes: z up, the face toward -y. Her +x pieces are drawn, the others mirrored.
import math, os, sys
import bpy
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy_shapes import Arm, around, empty, grid, join, leg, piece, rope, save, smooth, spline, tilted, tube

CREAM, PINK, SEAM, PURPLE, BROWN = '#F9CCA3', '#F43692', '#D92A7F', '#A949A1', '#6B3516'

SHOULDER = (0.1502, -0.0349, 0.4787)
REST = 0.8465  # how far her arms hang out from straight down
HIPS = {'L': (-0.0964, -0.0081, 0.2586), 'R': (0.0988, -0.0076, 0.2586)}
TAIL = (-0.0068, 0.0903, 0.4073)

# The dress, ring by ring from the hem up to the neckline: half its width, its front and back (y), how high the ring is at
# the front, the sides and the back, and how square its front is (2 is an oval).
DRESS = [
    (0.2000, -0.2055, 0.1560, 0.1580, 0.1950, 0.2130, 2.1),
    (0.1985, -0.2035, 0.1545, 0.1950, 0.2230, 0.2360, 2.1),
    (0.1920, -0.1995, 0.1495, 0.2400, 0.2550, 0.2620, 2.1),
    (0.1820, -0.1925, 0.1420, 0.2850, 0.2880, 0.2900, 2.1),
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
COLLAR = 0.0036  # the neckline's roll
WAIST = 0.4370   # where the skirt is sewn on, and how thick the thread there is
THREAD = 0.0013
# The skirt's folds: how many go round, where they start (radians) and how deep they are at the hem. Uneven, like cloth.
FOLDS = [(5, 0.7, 0.0021), (8, 2.1, 0.0016), (3, 1.2, 0.0018)]
# Her chest and neck, in the same rows as the dress.
NECK = [
    (0.0835, -0.1325, 0.0165, 0.5050, 0.5410, 0.5450, 2.0), (0.0660, -0.1120, 0.0070, 0.5290, 0.5520, 0.5560, 2.0),
    (0.0500, -0.0970, 0.0020, 0.5500, 0.5660, 0.5680, 2.0), (0.0460, -0.0920, 0.0000, 0.5950, 0.5950, 0.5950, 2.0),
]

# The sleeve, turned round the arm: a ball on the shoulder, then a short cap with a round hem (along the arm, radius).
SLEEVE = {'ball': 0.0555, 'to': 0.0360, 'wide': 0.0600, 'thick': 0.0065}
# The arm: how far along, its radius, and how far its middle sits toward the front (-) or back. Then a round hoof.
ARM = [(-0.01, 0.0480, 0.0), (0.05, 0.0500, -0.0035), (0.09, 0.0512, -0.0075), (0.13, 0.0520, -0.0110), (0.158, 0.0515, -0.0128)]
ARM_END = 0.0540
LIP = 0.0016     # how far a hoof stands off the skin

# The leg, height by height: its middle (x), half its width, its front and its back (y).
LEG = [
    (0.022, 0.0998, 0.0600, -0.1062, 0.0640), (0.030, 0.0998, 0.0628, -0.1095, 0.0671), (0.040, 0.0997, 0.0634, -0.1110, 0.0690),
    (0.050, 0.0997, 0.0630, -0.1092, 0.0692), (0.060, 0.0997, 0.0622, -0.1050, 0.0696), (0.070, 0.0996, 0.0622, -0.0975, 0.0703),
    (0.080, 0.0995, 0.0630, -0.0880, 0.0711), (0.090, 0.0994, 0.0640, -0.0810, 0.0720), (0.100, 0.0993, 0.0652, -0.0795, 0.0730),
    (0.130, 0.0993, 0.0688, -0.0829, 0.0756), (0.160, 0.0993, 0.0716, -0.0875, 0.0777), (0.200, 0.0993, 0.0745, -0.0920, 0.0797),
    (0.250, 0.0994, 0.0775, -0.0955, 0.0810),
]
HOOF = (0.050, 0.083)  # how high the hoof comes at the back and at the toes

# The tail: a soft rope that swells into a brush with its tip flicked up (x, y, z, radius).
SWISH = [
    (0.000, 0.066, 0.404, 0.0135), (-0.020, 0.134, 0.374, 0.0150), (-0.052, 0.181, 0.337, 0.0160), (-0.089, 0.205, 0.294, 0.0172),
    (-0.130, 0.211, 0.250, 0.0190), (-0.172, 0.205, 0.213, 0.0225), (-0.214, 0.192, 0.190, 0.0268), (-0.250, 0.180, 0.196, 0.0262),
    (-0.267, 0.173, 0.222, 0.0190), (-0.260, 0.170, 0.243, 0.0110), (-0.245, 0.169, 0.252, 0.0042),
]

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
skirt = [(r, float(smooth((0.40 - r[4]) / 0.19))) for r in rows[1:]]
neckline = tube(ring(DRESS[-1], around(96)), COLLAR, 10)
piece('dress', *join(grid(np.array([ring(r, a, k) for r, k in under + skirt]), True), neckline), PINK, BODY)
at = np.array([np.interp(WAIST, rows[:, 4], rows[:, i]) for i in range(7)]) + [0.0004, -0.0004, 0.0004, 0, 0, 0, 0]
piece('waist', *tube(ring(at, around(96)), THREAD, 8), SEAM, BODY)
piece('neck', *grid(np.array([ring(r, around(64)) for r in np.concatenate([spline(NECK, n=4), [NECK[-1]]])]), True), CREAM, BODY)

arm = Arm(SHOULDER, REST, ARM, ARM_END, lambda a: 0.1240 + 0.0060 * np.cos(a) - 0.0040 * np.sin(a), LIP)
both('sleeve', ARMS, *arm.sleeve(**SLEEVE), PINK)
both('arm_skin', ARMS, *arm.skin(), CREAM)
both('arm_hoof', ARMS, *arm.hoof(), PURPLE)
skin, foot = leg(LEG, HOOF, LIP)
both('leg_skin', LEGS, *skin, CREAM)
both('leg_hoof', LEGS, *foot, PURPLE)
piece('tail_swish', *rope(SWISH, n=6), BROWN, TAILS)

save('mom', 'mom-body')
