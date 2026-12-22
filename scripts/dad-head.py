# Dad's head (docs/3d-models.md, "Dad"): smooth pieces traced from the Tripo head he started as, one
# piece per color and no texture, so no edge is ever a row of pixels. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/dad-head.py
#
# Reads art/source/models/dad/dad-rig.blend (the shape to trace; it isn't changed) and writes dad-head.blend beside it
# and the game's src/world/places/thailand/characters/models/dad-head.glb. The colors are in characters/dad-head.ts.
#
# How: the old head is measured by rays from its middle, and one smooth surface (spherical harmonics) is fitted through
# them, leaving out the eye sockets, nose, brows and ears. Every piece is made from that surface: the face is cut along
# the exact outline of the muzzle, and the hair is a shell on it with a rounded edge. Ears, horn, brows and
# nose are drawn as shapes of their own. Model meters, Blender axes: z up, the face toward -y.
import math, os, sys
import bpy, mathutils
import numpy as np
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy_shapes import SOURCES, brow, cut, ear, empty, finer, fit, grid, ico, normal_at, nose, on_surface, save, signed, smooth, spline, unit
from toy_shapes import piece as make

# The middle of his head, and the `head` pivot at the neck.
C = np.array([0, -0.03, 0.72])
NECK = (0, -0.019, 0.554)
DEGREE = 13

# The hairline: runs of points joined by smooth curves, with a corner where two runs meet. The sides mirror each other,
# the fringe doesn't (it sweeps to one side).
SIDE = [(0.083, -0.119, 0.853), (0.106, -0.105, 0.848), (0.130, -0.092, 0.826), (0.147, -0.092, 0.795), (0.156, -0.094, 0.764),
        (0.162, -0.088, 0.735), (0.168, -0.069, 0.7), (0.172, -0.045, 0.67), (0.167, -0.013, 0.642), (0.150, 0.017, 0.619),
        (0.118, 0.045, 0.598), (0.079, 0.063, 0.586), (0.04, 0.071, 0.58), (0, 0.073, 0.579)]
FRINGE = [
    [(-0.083, -0.119, 0.853), (-0.088, -0.140, 0.838), (-0.084, -0.160, 0.824), (-0.074, -0.172, 0.817), (-0.0665, -0.173, 0.829)],
    [(-0.0665, -0.173, 0.829), (-0.0645, -0.186, 0.811), (-0.0605, -0.193, 0.7995), (-0.052, -0.197, 0.7945), (-0.038, -0.198, 0.7965), (-0.013, -0.198, 0.8035),
     (0.015, -0.194, 0.811), (0.043, -0.182, 0.821), (0.066, -0.166, 0.831), (0.079, -0.145, 0.842), (0.083, -0.119, 0.853)],
]
HAIR = 0.010       # how thick the hair stands on his head
SWEEP = 0.006      # how much thicker the fringe is
EDGE = 0.011       # how far in the hair's rounded edge reaches
UNDER = 0.005      # how far under the scalp shaved hair lies
# The muzzle from the front (x, z), the right half.
MUZZLE = [(0, 0.6825), (0.022, 0.6795), (0.046, 0.668), (0.078, 0.6575), (0.108, 0.647), (0.126, 0.630), (0.124, 0.605),
          (0.101, 0.584), (0.058, 0.5705), (0, 0.566)]
CHEEK = {'at': (0.128, 0.637), 'wide': 0.046, 'tall': 0.036, 'tip': 0.12, 'puff': 0.0022}
# His left ear (on the right from the front), all the way round its rim from the top of its root. Each row: the outer edge
# (x, z) and how far back it is (y), the rim's front (y), and the edge of the pink hollow (x, z, y). The last rows are
# inside his head. Measured on the old ear.
EAR = [
    ((0.1110, 0.8760), -0.010, -0.037, (0.1370, 0.8530, -0.018)),
    ((0.1330, 0.8940), -0.004, -0.031, (0.1490, 0.8720, -0.014)),
    ((0.1490, 0.9040), 0.000, -0.024, (0.1575, 0.8825, -0.009)),
    ((0.1665, 0.9080), 0.003, -0.015, (0.1690, 0.8865, -0.004)),
    ((0.1880, 0.8975), 0.007, -0.006, (0.1820, 0.8770, 0.001)),
    ((0.2045, 0.8715), 0.012, -0.001, (0.1905, 0.8530, 0.004)),
    ((0.2130, 0.8390), 0.014, 0.001, (0.1900, 0.8280, 0.005)),
    ((0.2085, 0.8080), 0.016, 0.000, (0.1800, 0.8070, 0.004)),
    ((0.1955, 0.7830), 0.017, -0.001, (0.1640, 0.7930, 0.002)),
    ((0.1750, 0.7610), 0.017, 0.001, (0.1460, 0.7900, -0.002)),
    ((0.1400, 0.7520), 0.010, -0.010, (0.1300, 0.8000, -0.008)),
    ((0.1000, 0.7850), -0.002, -0.026, (0.1210, 0.8200, -0.014)),
    ((0.0870, 0.8400), -0.010, -0.038, (0.1260, 0.8380, -0.018)),
]
EAR_BACK = (0.161, 0.048, 0.835)
EAR_HOLLOW = (0.162, 0.840)
EAR_DIP = 0.007
# The horn's tiers, bottom to top: where each starts and ends along the horn, how far out it puffs, and how wide it is
# where the next one sits on it. Each leans (LEAN), so from the front they read as one swirl.
HORN = {'root': (0, -0.1158, 0.8815), 'tip': (0, -0.1707, 1), 'back': (0.0045, 0.0085)}
TIERS = [(-0.022, 0.037, 0.0465, 0.0345), (0.037, 0.0775, 0.0395, 0.0265), (0.0775, 0.1085, 0.0305, 0.0185), (0.1085, 0.1335, 0.0208, 0)]
LEAN = (0.0095, 0.0035)
BROW = [((0.0665, 0.7665), 0.0088), ((0.080, 0.7695), 0.0102), ((0.095, 0.7680), 0.0097), ((0.109, 0.7615), 0.0072), ((0.1205, 0.7490), 0.0042)]
NOSE = {'z': 0.6635, 'wide': 0.0255, 'tall': 0.0165, 'deep': 0.0135}


# ---------------------------------------------------------------- the smooth surface
bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCES, 'dad', 'dad-rig.blend'), load_ui=False)


def old(name, keep=lambda v: True):
    """An old piece to shoot rays at (only the faces whose corners `keep`)."""
    m = bpy.data.objects[name].data
    return BVHTree.FromPolygons([v.co for v in m.vertices], [p.vertices for p in m.polygons if all(keep(m.vertices[i].co) for i in p.vertices)])


mx = np.array([-1, 1, 1])
# (An ear's own faces are the ones out past the skull.)
is_ear = lambda v: v.z > 0.75 and abs(v.x) > 0.1 and v.y > -0.045
old_face = old('face_mesh', lambda v: not is_ear(v))
old_hair = old('hair_mesh')


def hit(tree, d):
    h = tree.ray_cast(mathutils.Vector(C + d * 0.6), mathutils.Vector(-d), 0.6)[0]
    return None if h is None else np.linalg.norm(np.array(h) - C)


# The hairline as directions from the middle of his head, a closed loop.
right = spline(SIDE)
line = np.concatenate([*(spline(run) for run in FRINGE), right, (spline(SIDE)[::-1] * mx)[:-1]])
HAIRLINE = unit(line - C)


in_hair = lambda d: signed(d, HAIRLINE, (0, 0.6, 0.6)) * 0.19


def thickness(d):
    """How thick the hair is, away from its edge: a little more at the fringe, which sweeps over from the horn,
    and thin at the nape, where a thick edge would hang off his jaw with a gap behind it."""
    p = d * 0.19 + C
    return HAIR * (0.15 + 0.85 * smooth((p[:, 2] - 0.61) / 0.1)) + SWEEP * np.exp(-((p[:, 0] + 0.005) / 0.075) ** 2 - ((p[:, 2] - 0.835) / 0.04) ** 2) * smooth((0.01 - p[:, 1]) / 0.08)


dirs, _ = ico(5)
hair_far = in_hair(dirs)
thick = thickness(dirs)
use, rad = [], []
for d, far, t in zip(dirs, hair_far, thick):
    r = None
    p = C + d * 0.19
    if far > 0.012:
        r = hit(old_hair, d)
        r = r and r - t
        # The horn's hole and the ears.
        if r and (np.linalg.norm(p - [0, -0.115, 0.88]) < 0.055 or abs(p[0]) > 0.09 and np.linalg.norm(p - [math.copysign(0.145, p[0]), 0, 0.82]) < 0.065):
            r = None
    elif far < -0.012:
        r = hit(old_face, d)
        if r:
            q = C + d * r
            eye = math.hypot(abs(q[0]) - 0.074, q[2] - 0.698) < 0.068 and q[1] < -0.1
            brows = 0.05 < abs(q[0]) < 0.135 and 0.735 < q[2] < 0.79 and q[1] < -0.1
            snout = math.hypot(q[0], (q[2] - 0.664) * 1.3) < 0.036 and q[1] < -0.15
            if eye or brows or snout:
                r = None
    if r and 0.12 < r < 0.26:
        use += [d, d * mx]
        rad += [r, r]
use, rad = np.array(use), np.array(rad)
skull = fit(use, rad, DEGREE)


on_skull = lambda x, z: on_surface(C, skull, x, z)


# ---------------------------------------------------------------- pieces
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
scene = bpy.context.scene


HEAD = empty('head', NECK)
bpy.context.view_layer.update()
SWATCH = {'face': '#C6EDCF', 'scalp': '#C6EDCF', 'muzzle': '#FBEBE0', 'hair': '#94644A', 'ears': '#C6EDCF', 'ears_in': '#FF929A',
          'horn': '#FFC224', 'brow_L': '#6A4636', 'brow_R': '#6A4636', 'nose': '#FF8792', 'nostrils': '#5A2630'}


def piece(name, v, f, n=None, down=None):
    # (The lining of the ears is an open bowl.)
    return make(name, v, f, SWATCH[name], HEAD, n, forward=name == 'ears_in', down=down)


# The face: one skin cut along the muzzle, with round cheeks (their blush fades, so
# characters/dad-head.ts paints it). The part well under the hair is a piece of its own, `scalp`: the same skin, cut from
# the same points so no seam shows. Only the barber shows it (games/barber/cap.ts), where the hair is shaved.
half = spline(MUZZLE)
muz = np.concatenate([half, [MUZZLE[-1]], (half * [-1, 1])[::-1][:-1]])
MUZZLE_LINE = on_skull(muz[:, 0], muz[:, 1])
in_muzzle = lambda d: signed(d, MUZZLE_LINE, (0, -0.95, -0.3))
cheek_at = [on_skull(s * CHEEK['at'][0], CHEEK['at'][1])[0] for s in (-1, 1)]


def in_cheek(d):
    """More than 0 inside a cheek: 1 in its middle, 0 where its puff ends."""
    out = np.full(len(d), -9.0)
    for s, c in zip((-1, 1), cheek_at):
        across = unit(np.cross([0, 0, 1], c)) * s
        up = np.cross(c, across) * s
        a, u = d @ across, d @ up
        t = CHEEK['tip']
        a, u = a * math.cos(t) + u * math.sin(t), u * math.cos(t) - a * math.sin(t)
        r = np.hypot(a / (CHEEK['wide'] / 0.215), u / (CHEEK['tall'] / 0.215))
        out = np.maximum(out, np.where(d @ c > 0, 1 - r, -9.0))
    return out


def skin(d):
    """The face's surface, with its cheeks puffed out a little."""
    k = np.clip(in_cheek(d), 0, 1)
    return skull(d) + CHEEK['puff'] * (1 - (1 - k) ** 2) ** 1.5


v, f = ico(5)
v, f = finer(v, f, lambda d: (np.abs(in_muzzle(d)) < 0.05) | (in_cheek(d) > -0.1))
v, f, tag, side = cut(v, f, in_muzzle)
tag = side.astype(int)
P = C + v * skin(v)[:, None]
print('@@ cheek, from the head pivot:', (C + cheek_at[1] * skin(np.array(cheek_at))[1] - NECK).round(4))
N = normal_at(v, skin)
covered = in_hair(v)[f].min(1) >= 0.03
for name, part in (('face', (tag == 0) & ~covered), ('muzzle', tag == 1), ('scalp', (tag == 0) & covered)):
    piece(name, P, f[part], N)

# The hair: a shell that rises from the skin in a quarter circle all along its edge, in small triangles there and larger
# ones over the smooth rest.
v, f = ico(5)
f = f[in_hair(v)[f].max(1) > -0.016]
v, f = finer(v, f, lambda d: np.abs(in_hair(d) - 0.003) < 0.012)
v, f = finer(v, f, lambda d: (np.abs(in_hair(d) - 0.003) < 0.007) & (d[:, 1] < -0.2) & (d[:, 2] > 0.2))
for a in (0, 22, 50, 90):
    s = EDGE * (1 - math.cos(math.radians(a)))
    v, f, _, side = cut(v, f, lambda d, s=s: in_hair(d) - s)
    if a == 0:
        f = f[side]
far = np.clip(in_hair(v) / EDGE, 0, 1)
rise = np.sqrt(1 - (1 - far) ** 2)
rise[far < 1e-3] = 0
P = C + v * (skull(v) + thickness(v) * rise - 0.0012 * (rise == 0))[:, None]
# Its shading is worked out, not averaged from triangles: round the edge a quarter circle's, then the shell's own.
over = lambda d: skull(d) + thickness(d)
top = normal_at(v, over)
u = unit(np.cross(v, [0.31, 0.2, 0.93]))
w = np.cross(v, u)
e = 2e-3
du = in_hair(unit(v + e * u)) - in_hair(unit(v - e * u))
dw = in_hair(unit(v + e * w)) - in_hair(unit(v - e * w))
out = -(du[:, None] * u + dw[:, None] * w)
out /= np.maximum(1e-9, np.linalg.norm(out, axis=1, keepdims=True))
out = unit(out - (out * top).sum(1, keepdims=True) * top)
turned = np.where(far < 1, np.arccos(np.clip(1 - far, -1, 1)), math.pi / 2)[:, None]
# (`down`: sunk under the scalp, where the barber shaves it.)
piece('hair', P, f, unit(np.sin(turned) * top + np.cos(turned) * out), C + v * (skull(v) - UNDER)[:, None])

# The ears: a full back, a soft round rim and a hollow lined in pink. The root of the rim runs on into his head.
rows, hollow = ear(EAR, EAR_BACK, EAR_HOLLOW, EAR_DIP, light=True)
for name, r in (('ears', rows), ('ears_in', hollow)):
    v, f = grid(np.array(r), True)
    piece(name, np.concatenate([v, v * mx]), np.concatenate([f, f[:, ::-1] + len(v)]))

# The horn: puffy tiers sitting one on another, each a round lip below and a dome above that tucks under the next.
root, tip = np.array(HORN['root']), np.array(HORN['tip'])
up = unit(tip - root)
side_x = np.array([1.0, 0, 0])
front = np.cross(up, side_x)
tall = np.linalg.norm(tip - root)
ang = np.linspace(0, 2 * math.pi, 36, endpoint=False)
V, F, count, under = [], [], 0, None
for low, high, wide, neck in TIERS:
    lip = 0.34 * (high - low)
    inner = (under or wide) - 0.0015
    prof = [(inner + (wide - inner) * math.sin(a), low + lip * (1 - math.cos(a))) for a in np.linspace(0, math.pi / 2, 5)]
    prof += [(neck + (wide - neck) * math.cos(a) ** 0.9, low + lip + (high - low - lip) * math.sin(a)) for a in np.linspace(0, math.pi / 2, 8)[1:-1]]
    prof += [(neck, high)] + ([(neck * 0.8, high + 0.002)] if neck else [])
    rows = []
    for r, t in prof:
        k = min(1, max(0, t / tall))
        lean = (LEAN[0] + (LEAN[1] - LEAN[0]) * k) * min(1, r / (0.6 * wide))
        middle = root - front * (HORN['back'][0] + (HORN['back'][1] - HORN['back'][0]) * k)
        rows.append([middle + up * (t + lean * math.cos(a)) + r * (math.cos(a) * side_x + math.sin(a) * front) for a in ang])
    v, f = grid(np.array(rows), True)
    # (The very top is one point, so it shades as a round end.)
    f = np.where(np.linalg.norm(v[f] - v[-1], axis=-1) < 1e-6, len(v) - 1, f)
    V.append(v); F.append(f + count); count += len(v)
    under = neck
piece('horn', np.concatenate(V), np.concatenate(F))

# The brows: a soft tapered roll along his forehead (they keep the old names and move with his expressions).
for s, name in ((-1, 'brow_L'), (1, 'brow_R')):
    piece(name, *brow(C, skull, BROW, s, light=True))

# The nose: a soft rounded triangle, and two small nostrils lying on it.
o = NOSE
d = on_skull(0, o['z'])
at = (C + d * skull(d)[:, None])[0] + [0, 0.003, 0]
v, f = ico(3)

P = nose(v, at, o['wide'], o['tall'], o['deep'])
piece('nose', P, f)
V, F, k = [], [], 0
tree = BVHTree.FromPolygons([mathutils.Vector(p) for p in P], f.tolist())
for s in (-1, 1):
    q = mathutils.Vector((s * 0.0098, at[1] - 0.05, at[2] - 0.0062))
    p, n, *_ = tree.ray_cast(q, mathutils.Vector((0, 1, 0)))
    n = n if n.y < 0 else -n
    turn = n.to_track_quat('Y', 'Z').to_matrix() @ mathutils.Matrix.Rotation(s * -0.5, 3, 'Y')
    vv, ff = ico(2)
    V.append(vv * [0.0044, 0.0012, 0.0031] @ np.array(turn).T + np.array(p)); F.append(ff + k); k += len(vv)
piece('nostrils', np.concatenate(V), np.concatenate(F))

# What the game hangs on his head, from the head pivot (characters/dad-head.ts, DOME and HAT).
over = lambda d: skull(d) + thickness(d)
v, _ = ico(5)
v = v[in_hair(v) > 0.02]
P = C + v * over(v)[:, None]
fit = np.linalg.lstsq(np.concatenate([P * P, P], 1), np.ones(len(P)), rcond=None)[0]
mid = -fit[3:] / (2 * fit[:3])
half = np.sqrt((1 + (fit[:3] * mid * mid).sum()) / fit[:3])
print('@@ hair as an ellipsoid: middle', (mid - NECK).round(4), 'half-sizes', half.round(4))
P = C + v * over(v)[:, None]
for z in (0.80, 0.82, 0.84, 0.86):
    row = P[np.abs(P[:, 2] - z) < 0.006]
    print(f'@@ his head at z {z}: {2 * np.abs(row[:, 0]).max():.3f} wide, y {row[:, 1].min():.3f} to {row[:, 1].max():.3f}, top {P[:, 2].max():.3f}')

save('dad', 'dad-head')
