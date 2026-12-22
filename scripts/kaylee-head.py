# Kaylee's head rebuilt by hand (docs/3d-models.md, "Kaylee, rebuilt"): smooth pieces traced from the Tripo head, one
# piece per color and no texture, so no edge is ever a row of pixels. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/kaylee-head.py
#
# Reads art/source/models/kaylee/kaylee-rig.blend (the shape to trace; it isn't changed) and writes kaylee-head.blend
# beside it and the lab's characters/models/kaylee-head.glb. The colors are in characters/kaylee-rebuilt.ts.
#
# How: her face is one smooth surface fitted through the old face, leaving out the eyes, nose and smile, and cut along the
# outline of her mask. Her bob is traced as a solid (how far every point round it is from the old hair), softened, and
# drawn again where that is 0; the pink and mint locks are cut out of it along their edges. The plait, ears, horn and nose
# are drawn from the old ones' measurements. Model meters, Blender axes: z up, the face toward -y.
import math, os, sys
import bpy, bmesh, mathutils
import numpy as np

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy_shapes import SOURCES, around, clip, cut, distances, ear, empty, fewer, finer, fit, grid, horn, ico, join, melt, normal_at, nose, on_surface, piece, rope, save, smooth, solid, spline, surface, unit, volume

LILAC, CREAM, BROWN, PINK, MINT, CORAL, GOLD, ROSE = '#B48CF0', '#FBE3DC', '#63371C', '#F77FBE', '#8FDDB8', '#F78E92', '#F0A83C', '#F2788C'

# The middle of her head, and the `head` pivot at the neck.
C = np.array([0, -0.050, 0.600])
NECK = (0, -0.040, 0.440)
DEGREE = 11
CHIN = 0.4690
BACK = (0.212, 0.147, 0.160, 0.112)   # the back of her head, under her hair: half its width, its depth, and how far up and down
# Her mask, seen from the front (x, z): cream below this line, round each eye and over her muzzle. Lilac above it.
MASK = [
    (-0.020, 0.5930), (0.000, 0.5940), (0.020, 0.5930), (0.037, 0.5890), (0.047, 0.5868), (0.0550, 0.5900), (0.0592, 0.6010), (0.0615, 0.6200), (0.0680, 0.6425), (0.0820, 0.6610), (0.1020, 0.6700),
    (0.1220, 0.6660), (0.1400, 0.6530), (0.1530, 0.6330), (0.1600, 0.6110), (0.1660, 0.5930), (0.1780, 0.5810), (0.1950, 0.5730), (0.2200, 0.5640), (0.2600, 0.5520),
]

# The hair: how far it is softened (meters) on her crown, and in her bangs and the curls at the bottom (across, front to
# back and along the strands, so the creases between them run clean), and how fine it is
# drawn again, and what share of those triangles is kept (fewer than this, and the shine on her bangs gets dents).
SOFT, FINE = 0.0095, (0.0064, 0.0064, 0.0105)
NET, SHARE = 0.0060, 0.36
# The colored locks: down the middle of each (x, y, z), and half its width.
PINK_LOCK = [
    (-0.066, -0.133, 0.8900, 0.0040), (-0.0916, -0.151, 0.8753, 0.0125), (-0.1209, -0.1722, 0.8604, 0.0165), (-0.1478, -0.1899, 0.8403, 0.0180), (-0.1645, -0.2031, 0.8203, 0.0185),
    (-0.1773, -0.2110, 0.8001, 0.0188), (-0.1879, -0.2172, 0.7808, 0.0190), (-0.1950, -0.2210, 0.7606, 0.0190), (-0.2000, -0.2242, 0.7389, 0.0190), (-0.2035, -0.2250, 0.7180, 0.0190), (-0.2050, -0.2200, 0.6950, 0.0200), (-0.2050, -0.2080, 0.6650, 0.0210),
]
MINT_LOCK = [
    (0.0830, -0.1440, 0.8790, 0.0030), (0.0980, -0.1510, 0.8700, 0.0095), (0.1194, -0.1617, 0.8601, 0.0135), (0.1444, -0.1750, 0.8406, 0.0165), (0.1633, -0.1838, 0.8201, 0.0175), (0.1751, -0.1910, 0.8001, 0.0180),
    (0.1846, -0.1967, 0.7812, 0.0180), (0.1908, -0.2008, 0.7614, 0.0180), (0.1981, -0.2023, 0.7411, 0.0175), (0.2029, -0.2033, 0.7205, 0.0165), (0.2084, -0.2009, 0.6997, 0.0155), (0.2139, -0.1963, 0.6785, 0.0145),
    (0.2218, -0.1895, 0.6576, 0.0135), (0.2313, -0.1817, 0.6398, 0.0125), (0.2434, -0.1707, 0.6215, 0.0118), (0.2607, -0.1607, 0.6007, 0.0112), (0.2774, -0.1520, 0.5812, 0.0110), (0.2890, -0.1509, 0.5608, 0.0112),
    (0.3001, -0.1479, 0.5396, 0.0122), (0.3057, -0.1486, 0.5179, 0.0130), (0.3077, -0.1499, 0.5006, 0.0134), (0.3078, -0.1489, 0.4818, 0.0132), (0.3040, -0.1456, 0.4632, 0.0128), (0.2980, -0.1430, 0.4450, 0.0105), (0.2930, -0.1400, 0.4320, 0.0050),
]

# The plait beside her cheek: down its middle, how wide its three strands weave, how thick each is and how many times they
# cross; the two rings of its tie; and the tuft (x, y, z, radius).
PLAIT = [(-0.1980, -0.1780, 0.7100), (-0.2110, -0.1790, 0.6800), (-0.2165, -0.1785, 0.6500), (-0.2235, -0.1790, 0.6200), (-0.2300, -0.1810, 0.5850), (-0.2350, -0.1835, 0.5500), (-0.2390, -0.1850, 0.5120)]
WEAVE = {'wide': 0.0112, 'deep': 0.0060, 'thick': 0.0104, 'turns': 3.3}
TIE = [(-0.2400, -0.1850, 0.5070), (-0.2408, -0.1850, 0.4965)]
TUFT = [(-0.2408, -0.1850, 0.4960, 0.0110), (-0.2412, -0.1850, 0.4850, 0.0175), (-0.2418, -0.1850, 0.4700, 0.0215), (-0.2418, -0.1850, 0.4550, 0.0212), (-0.2415, -0.1850, 0.4410, 0.0155), (-0.2410, -0.1850, 0.4280, 0.0075), (-0.2408, -0.1850, 0.4200, 0.0025)]

# Her left ear (on the right from the front), all the way round its rim from the top, clockwise: the angle, how far out
# the rim is, how far back its edge is (y), the rim's front (y), how far out the hollow's edge is and how far back (y).
EAR_AT = (0.182, 0.875)
EAR = [
    (0, 0.0920, -0.034, -0.077, 0.0470, -0.060), (12, 0.1030, -0.035, -0.073, 0.0610, -0.058), (22, 0.1075, -0.036, -0.068, 0.0700, -0.056), (40, 0.0980, -0.034, -0.060, 0.0730, -0.051),
    (60, 0.0860, -0.029, -0.053, 0.0640, -0.046), (80, 0.0790, -0.028, -0.049, 0.0560, -0.042), (100, 0.0765, -0.026, -0.048, 0.0540, -0.040), (120, 0.0790, -0.026, -0.048, 0.0550, -0.040),
    (140, 0.0825, -0.028, -0.049, 0.0580, -0.041), (160, 0.0820, -0.030, -0.051, 0.0580, -0.044), (180, 0.0770, -0.034, -0.055, 0.0520, -0.048), (200, 0.0710, -0.036, -0.061, 0.0450, -0.052),
    (220, 0.0690, -0.036, -0.068, 0.0390, -0.056), (240, 0.0700, -0.034, -0.075, 0.0330, -0.060), (260, 0.0715, -0.030, -0.080, 0.0270, -0.062), (280, 0.0700, -0.027, -0.082, 0.0240, -0.063),
    (300, 0.0690, -0.027, -0.082, 0.0240, -0.063), (320, 0.0710, -0.029, -0.081, 0.0270, -0.063), (340, 0.0790, -0.032, -0.080, 0.0350, -0.062),
]
EAR_BACK = (0.182, 0.031, 0.868)
EAR_LOW = (0.195, 0.868)
EAR_DIP = 0.012
# The horn, one fat twist (toy_shapes.py), and how wide it is so far up.
HORN = {'root': (0, -0.1545, 0.8410), 'tip': (0, -0.2165, 0.9995), 'bow': -0.0030, 'turn': 0.0400, 'groove': 0.20, 'start': 0.0340}
HORN_WIDE = [(-0.03, 0.0420), (0.015, 0.0415), (0.045, 0.0398), (0.065, 0.0368), (0.085, 0.0330), (0.105, 0.0290), (0.125, 0.0240), (0.140, 0.0198), (0.155, 0.0150), (0.170, 0.0095)]
NOSE = {'z': 0.5640, 'wide': 0.0185, 'tall': 0.0115, 'deep': 0.0110}

bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCES, 'kaylee', 'kaylee-rig.blend'), load_ui=False)
mx = np.array([-1, 1, 1])

# (Her old horn is one mesh with her hair: take it off first.)
axis = np.array(HORN['tip']) - HORN['root']
axis /= np.linalg.norm(axis)
bm = bmesh.new()
bm.from_mesh(bpy.data.objects['hair_mesh'].data)
up_horn = lambda v: (np.array(v.co) - HORN['root']) @ axis
wide = lambda v: np.linalg.norm(np.array(v.co) - HORN['root'] - up_horn(v) * axis)
bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.878 and wide(v) < 0.046 and up_horn(v) > 0.022], context='VERTS')
bm.to_mesh(bpy.data.objects['hair_mesh'].data)
bm.free()
old_face, old_hair = solid('face_mesh'), solid('hair_mesh')

# ---------------------------------------------------------------- the hair as a solid
LOW = np.array([-0.385, -0.330, 0.350])
SIZE = np.array([155, 132, 117])
away = distances(old_hair, LOW, SIZE)
crown, locks = (volume(away, LOW, SIZE, k) for k in (SOFT, FINE))


def hair(p):
    """Below 0 inside her hair: smooth on the crown and the back, finer in her bangs and toward the tips."""
    fine = np.maximum(smooth((0.640 - p[:, 2]) / 0.120), smooth((-0.105 - p[:, 1]) / 0.050))
    d = crown(p) * (1 - fine) + locks(p) * fine
    # (Taking the old horn off left a dip: a mound for the new one to stand on.)
    q = p - HORN['root']
    up = q @ axis
    return melt(d, np.maximum(np.linalg.norm(q - up[:, None] * axis, axis=1) - 0.043, np.abs(up - 0.010) - 0.017), 0.014)


def lock(table, wider):
    """More than 0 on a colored lock: its half width less how far a point is from its middle line."""
    line = np.concatenate([spline(table, n=8), [table[-1]]]) * [1, 1, 1, wider]

    def level(p):
        a, b = line[:-1, :3], line[1:, :3]
        ab = b - a
        best = np.full(len(p), -1.0)
        for i in range(len(a)):
            t = np.clip((p - a[i]) @ ab[i] / (ab[i] @ ab[i]), 0, 1)
            best = np.maximum(best, line[i, 3] + t * (line[i + 1, 3] - line[i, 3]) - np.linalg.norm(p - a[i] - t[:, None] * ab[i], axis=1))
        return best
    return level


# ---------------------------------------------------------------- her face
def hit(tree, d):
    h = tree.ray_cast(mathutils.Vector(C + d * 0.6), mathutils.Vector(-d), 0.6)[0]
    return None if h is None else np.linalg.norm(np.array(h) - C)


dirs, _ = ico(5)
use, rad, blank = [], [], []
for d in dirs:
    r = hit(old_face, d)
    back = 1 / np.linalg.norm(d / [*BACK[:2], BACK[2 + (d[2] < 0)]])
    q = C + d * r if r else None
    # (Her old face is open on top, under her hair: a ray that falls in there doesn't count.)
    if r and r > 0.85 * back and q[1] < 0.02 and q[2] < 0.745:
        eye = math.hypot(abs(q[0]) - 0.112, q[2] - 0.590) < 0.066 and q[1] < -0.1
        snout = math.hypot(q[0], q[2] - 0.548) < 0.045 and q[1] < -0.15
        if math.hypot(q[0], q[1] + 0.035) < 0.056 and q[2] < 0.49:
            # (Her neck: carry the flat of her chin on under it.)
            r = (CHIN - C[2]) / d[2]
        if not (eye or snout):
            use += [d, d * mx]
            rad += [r, r]
            continue
        blank += [d, d * mx]
    elif d[1] > 0.2 or d[2] > 0.6:
        # Under her hair nothing shows: carry on round.
        use += [d, d * mx]
        rad += [back, back]
use, rad, blank = np.array(use), np.array(rad), np.array(blank)
rough = fit(use, rad, 7)
skull = fit(np.concatenate([use, blank]), np.concatenate([rad, rough(blank)]), DEGREE)
on_skull = lambda x, z: on_surface(C, skull, x, z)
seen = [(d, r) for d in dirs if d[1] < -0.3 and (r := hit(old_face, d)) and (hit(old_hair, d) or 0) < r]
off = (np.array([r for _, r in seen]) - skull(np.array([d for d, _ in seen]))) * 1000
print(f'@@ her face that shows: off by {np.abs(off).mean():.2f} mm on average, {np.percentile(np.abs(off), 95):.2f} mm at 95%')

mask_line = np.concatenate([spline(MASK, n=10), [MASK[-1]]])


def mask(d):
    """How far a direction is above her mask's outline, seen from the front (more than 0: lilac)."""
    p = C + d * skull(d)[:, None]
    q = np.stack([np.abs(p[:, 0]), p[:, 2]], 1)
    a, b = mask_line[:-1], mask_line[1:]
    ab = b - a
    out = np.empty(len(q))
    for i in range(0, len(q), 4000):
        k = q[i:i + 4000, None]
        t = np.clip(((k - a) * ab).sum(-1) / (ab * ab).sum(-1), 0, 1)
        far = np.linalg.norm(k - a - t[..., None] * ab, axis=-1)
        # (Which side of the line: a closed shape, the line and everything under it.)
        x, z = k[:, 0, 0], k[:, 0, 1]
        over = (a[:, 0] <= x[:, None]) != (b[:, 0] <= x[:, None])
        with np.errstate(divide='ignore', invalid='ignore'):
            at = a[:, 1] + (x[:, None] - a[:, 0]) * ab[:, 1] / ab[:, 0]
        under = (over & (at > z[:, None])).sum(1) % 2 == 1
        out[i:i + 4000] = np.where(under, -1, 1) * far.min(1)
    return out


for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
HEAD = empty('head', NECK)
bpy.context.view_layer.update()

v, f = ico(5)
v, f = finer(v, f, lambda d: np.abs(mask(d)) < 0.006)
v, f, _, side = cut(v, f, mask)
P, N = C + v * skull(v)[:, None], normal_at(v, skull)
# (Without the part deep under her hair.)
shown = hair(P)[f].max(1) > -0.008
piece('face', P, f[shown & side], LILAC, HEAD, N)
piece('face_mask', P, f[shown & ~side], CREAM, HEAD, N)
print('@@ cheek, from the head pivot:', (C + (d := on_skull(0.145, 0.533))[0] * skull(d)[0] - NECK).round(4))

# Her hair, without the inside that lies in her head, and the two colored locks cut out of it.
v, f, n = surface(hair, LOW + 0.0101, LOW + 0.005 * (SIZE - 1) - 0.0101, NET)
f = f[(np.linalg.norm(v - C, axis=1) - skull(unit(v - C)))[f].max(1) > -0.006]
v, f, n = fewer(v, f, hair, SHARE)
pink, mint = lock(PINK_LOCK, 1.10), lock(MINT_LOCK, 1.18)
piece('hair_pink', *(k := clip(v, f, n, pink))[:2], PINK, HEAD, k[2])
piece('hair_mint', *(k := clip(v, f, n, mint))[:2], MINT, HEAD, k[2])
piece('hair', *(k := clip(v, f, n, lambda p: -np.maximum(pink(p), mint(p))))[:2], BROWN, HEAD, k[2])

# The plait: three strands that cross in front of each other, its tie and its tuft.
mid = np.concatenate([spline(PLAIT, n=8), [PLAIT[-1]]])
strands = []
for k in range(3):
    a = np.linspace(0, 2 * math.pi * WEAVE['turns'], len(mid)) + 2 * math.pi * k / 3
    way = np.stack([WEAVE['wide'] * np.sin(a), WEAVE['deep'] * np.sin(2 * a), 0 * a], 1)
    strands.append(rope([(*q, WEAVE['thick']) for q in mid + way], n=1, sides=10))
piece('braid_plait', *join(*strands), PINK, HEAD)
a = around(20)
ties = []
for x, y, z in TIE:
    rows = [np.stack([x + (0.0135 + 0.0062 * math.cos(b)) * np.sin(a), y - (0.0135 + 0.0062 * math.cos(b)) * np.cos(a), z + 0.0058 * math.sin(b) * np.ones(len(a))], 1) for b in [*around(8), 0]]
    ties.append(grid(np.array(rows), True))
piece('braid_tie', *join(*ties), PINK, HEAD)
piece('braid_tuft', *rope(TUFT, n=4, sides=16), PINK, HEAD)

# The ears, each on its own (they flick).
at = lambda deg, r: (EAR_AT[0] + r * math.sin(math.radians(deg)), EAR_AT[1] + r * math.cos(math.radians(deg)))
rows, hollow = ear([(at(k, r), back, front, (*at(k, dish), deep)) for k, r, back, front, dish, deep in EAR], EAR_BACK, EAR_LOW, EAR_DIP, light=True)
for s, name in ((mx, 'R'), (1, 'L')):
    piece(f'ear_{name}', *grid(rows * s, True), LILAC, HEAD)
    piece(f'ear_in_{name}', *grid(hollow * s, True), CORAL, HEAD, forward=True)

piece('horn', *horn(HORN, HORN_WIDE, rows=10, cols=32), GOLD, HEAD)
d = on_skull(0, NOSE['z'])
v, f = ico(3)
piece('nose', nose(v, (C + d * skull(d)[:, None])[0] + [0, 0.002, 0], NOSE['wide'], NOSE['tall'], NOSE['deep']), f, ROSE, HEAD)

save('kaylee', 'kaylee-head')
