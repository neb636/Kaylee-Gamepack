# Kaylee's body rebuilt by hand (docs/3d-models.md, "Kaylee, rebuilt"): smooth pieces in the old body's measurements,
# one piece per color and no texture. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/kaylee-body.py
#
# Reads art/source/models/kaylee/kaylee-rig.blend and writes kaylee-body.blend beside it and the lab's
# characters/models/kaylee-body.glb. The colors are in characters/kaylee-rebuilt.ts. Every pivot is where the old model has
# it, so she walks, sits and waves as before. Model meters, Blender axes: z up, the face toward -y. Her +x pieces are
# drawn, the others mirrored.
import math, os, sys
import bpy
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy_shapes import SOURCES, Arm, around, clip, empty, fewer, grid, join, leg, melt, piece, save, slope, smooth, solid, spline, surface, tilted, tube, unit, volume

LILAC, CREAM, LIGHT, DEEP, PURPLE, BROWN = '#B48CF0', '#FBE3DC', '#FB92CE', '#F373B9', '#8A46B4', '#63371C'

SHOULDER = (0.1100, -0.0400, 0.4000)
REST = 0.818  # how far her arms hang out from straight down
HIPS = {'L': (-0.0720, -0.0300, 0.1600), 'R': (0.0720, -0.0300, 0.1600)}
TAIL = (0.0155, 0.0773, 0.2200)

# The dress, ring by ring from the hem up to the neckline: half its width, its front and back (y), how high the ring is at
# the front, the sides and the back.
DRESS = [
    (0.1625, -0.1845, 0.0965, 0.2000, 0.2090, 0.2100), (0.1585, -0.1762, 0.0900, 0.2220, 0.2225, 0.2230), (0.1484, -0.1675, 0.0799, 0.2440, 0.2440, 0.2440),
    (0.1372, -0.1611, 0.0712, 0.2680, 0.2680, 0.2680), (0.1263, -0.1550, 0.0628, 0.2920, 0.2920, 0.2920), (0.1147, -0.1499, 0.0556, 0.3160, 0.3160, 0.3160),
    (0.1038, -0.1447, 0.0494, 0.3400, 0.3400, 0.3400), (0.0955, -0.1379, 0.0437, 0.3640, 0.3640, 0.3640), (0.0905, -0.1292, 0.0392, 0.3880, 0.3880, 0.3880),
    (0.0860, -0.1176, 0.0331, 0.4120, 0.4120, 0.4120), (0.0790, -0.1016, 0.0237, 0.4360, 0.4360, 0.4360), (0.0680, -0.0870, 0.0140, 0.4500, 0.4520, 0.4530),
]
CLOTH = 0.0060   # how thick the hem is
COLLAR = 0.0030  # the neckline's roll
NECKLINE = (0.0540, -0.0900, 0.0130, 0.4470, 0.4590, 0.4580)
NECK = (0.0440, -0.0400, 0.0440)   # how wide it is, its middle (y) and how deep
# The stripes, where each one starts from the hem up: a light one first, then deep, and so on.
STRIPES = [0.2260, 0.2560, 0.2860, 0.3160, 0.3460, 0.3760, 0.4030, 0.4290]
# The short sleeve, down the line of her arm: how far along, and how wide (half) from the front and from above. Melted into
# the dress by so much.
SLEEVE = [(-0.0450, 0.0250, 0.0330), (-0.0200, 0.0335, 0.0390), (0.0050, 0.0365, 0.0405), (0.0250, 0.0370, 0.0405), (0.0600, 0.0375, 0.0410)]
SLEEVE_UP = 0.0030   # how far its middle sits above the arm's
SLEEVE_END = 0.0310
MELT = 0.0170
CUFF = 0.0026

# The arm: how far along, its radius from the side, how far its middle sits toward the front (-) or back, half its
# thickness from the front, and how far its middle bows up. Then a round hoof.
# (Its end is nearly flat, just inside her sleeve: a round shoulder pokes out of the dress's back when her arms reach
# forward, as in the wai, and an end any lower shows in her cuff when she waves.)
ARM = [
    (0.003, 0.0100, 0.0006, 0.0100, -0.0018), (0.006, 0.0225, 0.0006, 0.0225, -0.0018), (0.012, 0.0288, 0.0006, 0.0288, -0.0017), (0.036, 0.0297, 0.0006, 0.0299, -0.0015), (0.060, 0.0316, 0.0005, 0.0321, -0.0013), (0.096, 0.0351, 0.0005, 0.0352, -0.0015),
    (0.132, 0.0395, 0.0005, 0.0382, -0.0015), (0.156, 0.0426, 0.0005, 0.0401, -0.0016), (0.170, 0.0434, 0.0005, 0.0405, -0.0014),
]
ARM_END = 0.0400
LIP = 0.0014     # how far a hoof stands off the skin

# The leg, height by height: its middle (x), half its width, its front and its back (y).
LEG = [
    (0.020, 0.0863, 0.0655, -0.1450, 0.0312), (0.030, 0.0859, 0.0656, -0.1430, 0.0314), (0.040, 0.0852, 0.0643, -0.1378, 0.0309), (0.050, 0.0845, 0.0630, -0.1305, 0.0300),
    (0.060, 0.0836, 0.0617, -0.1215, 0.0287), (0.072, 0.0825, 0.0602, -0.1125, 0.0270), (0.084, 0.0812, 0.0587, -0.1072, 0.0250), (0.100, 0.0792, 0.0570, -0.1032, 0.0222),
    (0.125, 0.0762, 0.0548, -0.0984, 0.0181), (0.150, 0.0730, 0.0528, -0.0950, 0.0140), (0.185, 0.0720, 0.0500, -0.0900, 0.0120),
]
HOOF = (0.040, 0.071)  # how high the hoof comes at the back and at the toes
TAIL_SOFT = 0.0062

bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCES, 'kaylee', 'kaylee-rig.blend'), load_ui=False)
OLD_TAIL = solid('tail_mesh')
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


# ---------------------------------------------------------------- the dress, one surface from the hem to the sleeves
PAST = (0.1665, -0.1932, 0.1033, 0.1780, 0.1955, 0.1970)   # (Below the hem: where the skirt would go on, so nothing bends at the cut.)
rings = np.concatenate([spline([PAST, *DRESS], n=6), [DRESS[-1]]])
down = np.array([math.sin(REST), 0, -math.cos(REST)])
across = np.cross(down, [0, 1.0, 0])
across *= np.sign(across[2])
tube_line = np.concatenate([spline(SLEEVE, n=6), [SLEEVE[-1]]])


def torso(p):
    """How far points are from her dress without its sleeves (it carries on below the hem)."""
    c = np.zeros(len(p))
    z = p[:, 2]
    for _ in range(3):
        # (A ring dips toward the front: which one a point is on depends on where round her it is.)
        k = np.clip(np.interp(z - (tilt(z, p) if _ else 0), rings[:, 4], np.arange(len(rings))), 0, len(rings) - 1)
        w, yf, yb = (np.interp(k, np.arange(len(rings)), rings[:, i]) for i in range(3))
    y = (yf + yb) / 2
    d = (yb - yf) / 2
    q = np.sqrt((p[:, 0] / w) ** 2 + ((p[:, 1] - y) / d) ** 2 + 1e-9)
    grow = np.sqrt((p[:, 0] / w ** 2) ** 2 + ((p[:, 1] - y) / d ** 2) ** 2 + 1e-9)
    side = (q - 1) * q / grow * 0.93
    top = (p[:, 2] - 0.4640) * 0.95
    return -melt(-side, -top, 0.02)


def tilt(z, p):
    """How much higher or lower a ring is at this point than at her sides."""
    k = np.clip(np.interp(z, rings[:, 4], np.arange(len(rings))), 0, len(rings) - 1)
    zf, zs, zb = (np.interp(k, np.arange(len(rings)), rings[:, i]) for i in (3, 4, 5))
    c = -(p[:, 1] + 0.045) / np.hypot(p[:, 0], p[:, 1] + 0.045).clip(1e-6)
    return tilted(c, zf, zs, zb) - zs


def along_arm(p):
    return (np.abs(p[:, 0]) - SHOULDER[0]) * down[0] + (p[:, 2] - SHOULDER[2]) * down[2]


def sleeve(p):
    q = np.stack([np.abs(p[:, 0]), p[:, 1], p[:, 2]], 1) - SHOULDER
    t, a, b = q @ down, q @ across - SLEEVE_UP, q[:, 1]
    high, deep = (np.interp(t, tube_line[:, 0], tube_line[:, i]) for i in (1, 2))
    k = np.sqrt((a / high) ** 2 + (b / deep) ** 2 + 1e-9)
    grow = np.sqrt((a / high ** 2) ** 2 + (b / deep ** 2) ** 2 + 1e-9)
    # (A round top inside her shoulder.)
    past = np.maximum(0, SLEEVE[0][0] - t)
    return np.hypot(np.maximum(0, (k - 1) * k / grow + 0.02), past) - 0.02 + np.minimum(0, (k - 1) * k / grow + 0.02)


def dress(p):
    # (Closed a little past the hem and the cuffs, where they are cut.)
    return np.maximum(melt(torso(p), np.maximum(sleeve(p), along_arm(p) - SLEEVE_END - 0.012), MELT), 0.1720 - p[:, 2])


def neck_at(p):
    """More than 0 below the neckline."""
    w, yf, yb, zf, zs, zb = NECKLINE
    x, y = p[:, 0] / w, (p[:, 1] - (yf + yb) / 2) / ((yb - yf) / 2)
    return tilted(-y / np.hypot(x, y).clip(1e-6), zf, zs, zb) - p[:, 2] + 0.05 * (np.hypot(x, y) > 1.35)


hem_at = lambda p: p[:, 2] - DRESS[0][4] - tilt(np.full(len(p), DRESS[0][4]), p)
low, high = np.array([-0.2010, -0.2010, 0.1620]), np.array([0.2010, 0.1210, 0.4750])
v, f, n = surface(dress, low, high, 0.0052)
v, f, n = fewer(v, f, dress, 0.2)
for level in (neck_at, hem_at, lambda p: np.where(sleeve(p) < torso(p), SLEEVE_END - along_arm(p), 1)):
    v, f, n = clip(v, f, n, level)
# The stripes, cut on their lines (they dip a little toward the front, like the hem).
rise = lambda p: p[:, 2] - tilt(np.full(len(p), DRESS[0][4]), p) * (1 - smooth((p[:, 2] - 0.21) / 0.06))
edges = [0, *STRIPES, 1]
stripes = [[], []]
for i, (a, b) in enumerate(zip(edges, edges[1:])):
    part = clip(*clip(v, f, n, lambda p: rise(p) - a), lambda p: b - rise(p))
    stripes[i % 2].append(part)
for name, parts, color in zip(('body_light', 'body_deep'), stripes, (LIGHT, DEEP)):
    piece(name, *join(*(k[:2] for k in parts)), color, BODY, np.concatenate([k[2] for k in parts]))


def edge_line(field, middle, away, count=72):
    """Where a surface is, going out from points along directions."""
    near, far = np.zeros(count), np.full(count, 0.24)
    for _ in range(30):
        t = (near + far) / 2
        inside = field(middle + away * t[:, None]) < 0
        near, far = np.where(inside, t, near), np.where(inside, far, t)
    return middle + away * near[:, None]


# A round hem and the lining that closes the skirt, a roll at each cuff and one at the neckline.
a = around(72)
way = np.stack([np.sin(a), -np.cos(a), 0 * a], 1)
hem = edge_line(dress, np.stack([0 * a, 0 * a - 0.045, tilted(np.cos(a), *DRESS[0][3:])], 1), way)
half = CLOTH / 2
rows = [hem - way * half + way * half * math.cos(b) + [0, 0, -half * math.sin(b)] for b in np.linspace(0, math.pi, 7)]
rows += [hem * (1, 1, 1) - way * (CLOTH + k) + [0, 0, z] for k, z in ((0.010, 0.02), (0.030, 0.05))]
rows += [np.stack([0.001 * np.sin(a), -0.045 - 0.001 * np.cos(a), 0 * a + 0.260], 1)]
piece('body_hem', *grid(np.array(rows), True), LIGHT, BODY, forward=(0, 0, -1))
w, yf, yb, zf, zs, zb = NECKLINE
high_at = tilted(np.cos(a), zf, zs, zb)
line = edge_line(dress, np.stack([0 * a, 0 * a + (yf + yb) / 2, high_at], 1), way)
piece('body_collar', *tube(line, COLLAR, 8), LIGHT, BODY)
b = around(40)
ring = np.outer(np.cos(b), across) + np.outer(np.sin(b), [0, 1.0, 0])
middle = np.array(SHOULDER) + across * SLEEVE_UP + down * SLEEVE_END
out = edge_line(sleeve, np.tile(middle, (40, 1)), ring, 40)
cuffs = []
rows = [out + ring * CUFF * (math.cos(k) - 0.35) + down * CUFF * 1.5 * math.sin(k) for k in np.linspace(-math.pi / 2, math.pi, 9)]
# (Its lining goes back in round her arm.)
rows += [out - ring * CUFF * 1.35 - down * 0.022, out - ring * 0.008 - down * 0.03, middle - down * 0.03 + ring * 0.004]
vv, ff = grid(np.array(rows), True)
for s, m in (('L', MIRROR), ('R', 1)):
    piece(f'arm_cuff{s}', vv * m, ff, DEEP, ARMS[s], forward=down * m)
wide, at, deep = NECK
piece('body_neck', *grid(np.array([np.stack([wide * k * np.sin(a), at - deep * k * np.cos(a), 0 * a + z], 1) for z, k in ((0.415, 1.25), (0.440, 1.08), (0.455, 1.0), (0.475, 0.98), (0.500, 1.0))]), True), CREAM, BODY)

arm = Arm(SHOULDER, REST, ARM, ARM_END, lambda a: 0.1500 + 0.0020 * np.cos(a) - 0.0020 * np.sin(a), LIP, True, light=True)
both('arm_skin', ARMS, *arm.skin(), LILAC)
both('arm_hoof', ARMS, *arm.hoof(), PURPLE)
skin, foot = leg(LEG, HOOF, LIP)
both('leg_skin', LEGS, *skin, LILAC)
both('leg_hoof', LEGS, *foot, PURPLE)

# Her tail, traced like her hair.
low, size = np.array([-0.0350, -0.0650, 0.0450]), np.array([68, 48, 49])
swish = volume(OLD_TAIL, low, size, TAIL_SOFT)
v, f, n = surface(swish, low + 0.0101, low + 0.005 * (size - 1) - 0.0101, 0.0056)
piece('tail_swish', *fewer(v, f, swish, 0.4)[:2], BROWN, TAILS, None)

save('kaylee', 'kaylee-body')
