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
import bpy, bmesh, mathutils
import numpy as np
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toy_shapes import SOURCES, around, brow, cut, ear, empty, finer, fit, grid, ico, join, normal_at, nose, on_surface, piece, rope, save, spline, surface, unit

CREAM, BROWN, PEACH, GOLD, BROW, ROSE = '#F9CCA3', '#6B3516', '#F4A876', '#F2AC09', '#6B3412', '#E8788C'

# The middle of her head, and the `head` pivot at the neck.
C = np.array([0, -0.045, 0.675])
NECK = (0, -0.0416, 0.54)
DEGREE = 14
NAPE = -0.052      # behind this (y), under her hair, her head is brown

# The hair: how far it is softened (meters), and the line along the bottom of its brim at the sides (y, z).
SOFT = 0.0095
BRIM = ((-0.121, 0.6800), (0.056, 0.5860))
PART = (0.8235, 0.50)   # the point her hair parts at under the horn (z), and how steeply it falls away from it
# The curl beside each cheek and the one at her nape, on the +x side: a wide ribbon that comes down (x, y, z, radius) and
# rolls up round a soft middle. `roll`: the middle (x, y, z), how far round it starts and ends (degrees, 0 is outward,
# 90 is up), how far from the middle it is at both, and the ribbon's radius at both. `wide`: how much wider it is from front to back.
CHEEK_CURL = {
    'down': [(0.146, -0.066, 0.742, 0.0130), (0.169, -0.079, 0.700, 0.0170), (0.1765, -0.082, 0.665, 0.0175), (0.1850, -0.084, 0.630, 0.0185)],
    'roll': ((0.1695, -0.086, 0.5830), (12, -300), (0.0232, 0.0135), (0.0208, 0.0105)), 'wide': 1.75,
}
NAPE_CURL = {
    'down': [(0.012, 0.036, 0.622, 0.0170), (0.042, 0.066, 0.5870, 0.0205)],
    'roll': ((0.0590, 0.080, 0.5340), (58, -240), (0.0268, 0.0155), (0.0245, 0.0125)), 'wide': 1.7,
}
# The bun, turned round a line that leans back: the middle of its puff, its radius and half its height, its pleats (how many and how deep) and
# the roll of hair it sits on (how far below, its radius, and how thick it is).
BUN = {'at': (0, 0.0890, 0.8880), 'lean': 0.607, 'wide': 0.1235, 'tall': 0.0700, 'pleats': 14, 'deep': 0.0085}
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
NOSE = {'z': 0.6310, 'wide': 0.0170, 'tall': 0.0115, 'deep': 0.0100}

bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCES, 'mom', 'mom-rig.blend'), load_ui=False)
mx = np.array([-1, 1, 1])


def solid(name, keep=lambda v: True):
    """An old piece, its open edges closed, to measure from."""
    bm = bmesh.new()
    bm.from_mesh(bpy.data.objects[name].data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if not keep(v.co)], context='VERTS')
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    tree = BVHTree.FromBMesh(bm)
    bm.free()
    return tree


old_face = solid('face_mesh')
old_hair = solid('hair_mesh')

# ---------------------------------------------------------------- the hair as a solid
STEP = 0.005
low = np.array([-0.265, -0.250, 0.525])
size = np.array([107, 91, 76])
axes = [low[i] + STEP * np.arange(size[i]) for i in range(3)]


def filled(tree):
    """Which points of the grid are inside, going by the walls a ray crosses on its way there (the best of three ways)."""
    votes = np.zeros(size, int)
    for ax in range(3):
        u, w = [i for i in range(3) if i != ax]
        way = mathutils.Vector(np.eye(3)[ax])
        for i in range(size[u]):
            for j in range(size[w]):
                p = np.empty(3)
                p[u], p[w], p[ax] = axes[u][i] + 1e-5, axes[w][j] + 1e-5, low[ax] - 0.01
                walls, at = [], mathutils.Vector(p)
                while (h := tree.ray_cast(at, way, 1))[0] is not None and len(walls) < 40:
                    walls.append(h[0][ax])
                    at = h[0] + way * 1e-5
                where = [0, 0, 0]
                where[u], where[w], where[ax] = i, j, slice(None)
                votes[tuple(where)] += np.searchsorted(walls, axes[ax]) % 2
    return votes >= 2


def soften(g, sigma):
    """A blur, evened out along each axis in turn."""
    k = int(3 * sigma / STEP + 1)
    w = np.exp(-((np.arange(-k, k + 1) * STEP / sigma) ** 2) / 2)
    for ax in range(3):
        padded = np.pad(g, [(k, k) if i == ax else (0, 0) for i in range(3)], mode='edge')
        g = np.apply_along_axis(lambda x: np.convolve(x, w / w.sum(), 'valid'), ax, padded)
    return g


inside = filled(old_hair)
FAR = 0.03
away = np.full(size, FAR)
for i in np.ndindex(*size):
    h = old_hair.find_nearest(mathutils.Vector([axes[k][i[k]] for k in range(3)]), FAR)
    if h[0] is not None:
        away[i] = h[3]
solid_hair = soften(np.where(inside, -away, away), SOFT)
solid_hair = (solid_hair + solid_hair[::-1]) / 2


def sampled(g, p):
    """A grid's value at points, smooth all the way to its curvature (cubic B-splines), so its light is smooth too."""
    q = np.clip((p - low) / STEP, 1, size - 2.001)
    i = q.astype(int)
    t = q - i
    w = np.stack([(1 - t) ** 3, 3 * t ** 3 - 6 * t ** 2 + 4, -3 * t ** 3 + 3 * t ** 2 + 3 * t + 1, t ** 3]) / 6
    out = 0
    for a in range(4):
        for b in range(4):
            for c in range(4):
                out = out + w[a, :, 0] * w[b, :, 1] * w[c, :, 2] * g[np.minimum(i[:, 0] + a - 1, size[0] - 1), np.minimum(i[:, 1] + b - 1, size[1] - 1), np.minimum(i[:, 2] + c - 1, size[2] - 1)]
    return out


(y0, z0), (y1, z1) = BRIM
tilt = (z1 - z0) / (y1 - y0)


def hair(p):
    """Below 0 inside her hair, without the old curls that hang under its brim."""
    d = sampled(solid_hair, p)
    under = (z0 + tilt * (p[:, 1] - y0) - p[:, 2]) / math.hypot(1, tilt)
    k = 0.014
    h = np.maximum(k - np.abs(d - under), 0) / k
    d = np.maximum(d, under) + h * h * k / 4
    # (Softening rounds off the point of her parting: cut it back in.)
    x = np.sqrt(p[:, 0] ** 2 + 1e-6)
    part = (PART[0] - PART[1] * x - p[:, 2]) / math.hypot(1, PART[1]) - 2 * np.maximum(0, x - 0.040) - 2 * np.maximum(0, p[:, 1] + 0.12)
    k = 0.010
    h = np.maximum(k - np.abs(d - part), 0) / k
    return np.maximum(d, part) + h * h * k / 4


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
        r = over - 0.034 if d[2] > -0.35 else None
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
v, f, n = surface(hair, low + 0.0101, low + STEP * (size - 1) - 0.0101, 0.0085)
r = np.linalg.norm(v - C, axis=1)
piece('hair', v, f[(r - skull(unit(v - C)))[f].max(1) > -0.006], BROWN, HEAD, n)

for name, curl in (('cheek_curls', CHEEK_CURL), ('nape_curls', NAPE_CURL)):
    middle, turn, far, thick = curl['roll']
    path = list(curl['down'])
    for k in np.linspace(0, 1, 14):
        b = math.radians(turn[0] + (turn[1] - turn[0]) * k)
        out = far[0] + (far[1] - far[0]) * k
        path.append((middle[0] + out * math.cos(b), middle[1], middle[2] + out * math.sin(b), thick[0] + (thick[1] - thick[0]) * k))
    # (Evened out along the curl, so it doesn't kink where the roll starts.)
    path = np.concatenate([spline(path, n=8), [path[-1]]])
    far_along = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(path[:, :3], axis=0), axis=1))])
    path = np.stack([np.interp(np.linspace(0, far_along[-1], 34), far_along, c) for c in path.T], 1)
    v, f = ico(3)
    core = (v * [far[1], thick[0] * curl['wide'] * 0.40, far[1]] + middle, f)
    both(name, *join(rope(path, n=2, sides=24, stretch=((0, 1, 0), curl['wide'])), core), BROWN)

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
