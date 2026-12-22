# Dad's head rebuilt by hand (docs/3d-models.md, "Dad's head, rebuilt"): smooth pieces traced from the Tripo head, one
# piece per color and no texture, so no edge is ever a row of pixels. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/dad-head.py
#
# Reads art/source/models/dad/dad-rig.blend (the shape to trace; it isn't changed) and writes dad-head.blend beside it
# and the lab's src/world/places/thailand/characters/models/dad-head.glb. The colors are in characters/dad-head.ts.
#
# How: the old head is measured by rays from its middle, and one smooth surface (spherical harmonics) is fitted through
# them, leaving out the eye sockets, nose, brows and ears. Every piece is made from that surface: the face is cut along
# the exact outlines of the muzzle and cheeks, and the hair is a shell on it with a rounded edge. Ears, horn, brows and
# nose are drawn as shapes of their own. Model meters, Blender axes: z up, the face toward -y.
import math, os
import bpy, mathutils
import numpy as np
from mathutils.bvhtree import BVHTree

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(REPO, 'art/source/models/dad')
GLB = os.path.join(REPO, 'src/world/places/thailand/characters/models/dad-head.glb')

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
# The muzzle from the front (x, z), the right half.
MUZZLE = [(0, 0.6825), (0.022, 0.6795), (0.046, 0.668), (0.078, 0.6575), (0.108, 0.647), (0.126, 0.630), (0.124, 0.605),
          (0.101, 0.584), (0.058, 0.5705), (0, 0.566)]
CHEEK = {'at': (0.128, 0.637), 'wide': 0.037, 'tall': 0.028, 'tip': 0.12, 'puff': 0.0022}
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

unit = lambda v: v / np.linalg.norm(v, axis=-1, keepdims=True)


# ---------------------------------------------------------------- the smooth surface
def harmonics(d):
    """Real spherical harmonics up to DEGREE at unit directions (n, 3), and each one's degree."""
    x, y, z = d.T
    s = np.sqrt(np.maximum(0, 1 - z * z))
    phi = np.arctan2(y, x)
    P = {(0, 0): np.ones_like(z)}
    for m in range(1, DEGREE + 1):
        P[m, m] = P[m - 1, m - 1] * s * math.sqrt((2 * m + 1) / (2 * m))
    for m in range(DEGREE + 1):
        for l in range(m + 1, DEGREE + 1):
            a = math.sqrt((4 * l * l - 1) / (l * l - m * m))
            b = math.sqrt(((l - 1) ** 2 - m * m) / (4 * (l - 1) ** 2 - 1)) if l > m + 1 else 0
            P[l, m] = a * (z * P[l - 1, m] - b * P.get((l - 2, m), 0))
    cols, deg = [], []
    for l in range(DEGREE + 1):
        for m in range(l + 1):
            for f in ([np.cos, np.sin] if m else [np.cos]):
                cols.append(P[l, m] * f(m * phi))
                deg.append(l)
    return np.stack(cols, 1), np.array(deg)


def spline(points, closed=False, n=14):
    """A Catmull-Rom curve through the points."""
    p = np.array(points, float)
    k = len(p)
    at = (lambda i: p[i % k]) if closed else (lambda i: p[min(max(i, 0), k - 1)])
    out = []
    for i in range(k if closed else k - 1):
        a, b, c, d = at(i - 1), at(i), at(i + 1), at(i + 2)
        for t in np.arange(n) / n:
            out.append(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3))
    return np.array(out)


bpy.ops.wm.open_mainfile(filepath=os.path.join(SOURCE, 'dad-rig.blend'), load_ui=False)


def old(name, keep=lambda v: True):
    """An old piece to shoot rays at (only the faces whose corners `keep`)."""
    m = bpy.data.objects[name].data
    return BVHTree.FromPolygons([v.co for v in m.vertices], [p.vertices for p in m.polygons if all(keep(m.vertices[i].co) for i in p.vertices)])


mx = np.array([-1, 1, 1])
# (An ear's own faces are the ones out past the skull.)
is_ear = lambda v: v.z > 0.75 and abs(v.x) > 0.1 and v.y > -0.045
old_face = old('face_mesh', lambda v: not is_ear(v))
old_hair = old('hair_mesh')


def ico(level):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=level, radius=1)
    # (Turned a little, so no ring of its points lies along his middle.)
    v = unit(np.array([v.co for v in bm.verts]))
    f = np.array([[v.index for v in f.verts] for f in bm.faces])
    bm.free()
    return v, f


def hit(tree, d):
    h = tree.ray_cast(mathutils.Vector(C + d * 0.6), mathutils.Vector(-d), 0.6)[0]
    return None if h is None else np.linalg.norm(np.array(h) - C)


# The hairline as directions from the middle of his head, a closed loop.
right = spline(SIDE)
line = np.concatenate([*(spline(run) for run in FRINGE), right, (spline(SIDE)[::-1] * mx)[:-1]])
HAIRLINE = unit(line - C)


def signed(d, loop, inside):
    """How far directions are from a closed loop of directions (radians), more than 0 on the side of `inside`."""
    a, b = loop, np.roll(loop, -1, 0)
    keep = np.linalg.norm(b - a, axis=1) > 1e-9
    a, b = a[keep], b[keep]
    out = np.empty(len(d))
    # Flatten the sphere from the point opposite `inside`, where the loop is a plain outline.
    n = unit(np.array(inside, float))
    u = unit(np.cross(n, [0.3, 0.9, 0.2]))
    w = np.cross(n, u)
    flat = lambda q: np.stack([q @ u, q @ w], 1) / np.maximum(1e-6, 1 + q @ n)[:, None]
    fa, fb = flat(a), flat(b)
    for i in range(0, len(d), 2000):
        q = d[i:i + 2000]
        ab = b - a
        t = np.clip(((q[:, None] - a) * ab).sum(-1) / (ab * ab).sum(-1), 0, 1)
        far = np.linalg.norm(q[:, None] - a - t[..., None] * ab, axis=-1).min(1)
        x, y = flat(q).T
        cross = (fa[:, 1] > y[:, None]) != (fb[:, 1] > y[:, None])
        with np.errstate(divide='ignore', invalid='ignore'):
            at = (fb[:, 0] - fa[:, 0]) * (y[:, None] - fa[:, 1]) / (fb[:, 1] - fa[:, 1]) + fa[:, 0]
        odd = (cross & (x[:, None] < at)).sum(1) % 2 == 1
        out[i:i + 2000] = np.where(odd, far, -far)
    return out


in_hair = lambda d: signed(d, HAIRLINE, (0, 0.6, 0.6)) * 0.19


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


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
            brow = 0.05 < abs(q[0]) < 0.135 and 0.735 < q[2] < 0.79 and q[1] < -0.1
            nose = math.hypot(q[0], (q[2] - 0.664) * 1.3) < 0.036 and q[1] < -0.15
            if eye or brow or nose:
                r = None
    if r and 0.12 < r < 0.26:
        use += [d, d * mx]
        rad += [r, r]
use, rad = np.array(use), np.array(rad)
A, deg = harmonics(use)
weight = 1e-4 * len(use) * (deg * (deg + 1.0)) ** 2 / (DEGREE * (DEGREE + 1.0)) ** 2 * 20
coef = np.linalg.solve(A.T @ A + np.diag(weight), A.T @ rad)
for _ in range(4):
    # Again without the points that stand off it (a leftover ridge or a hole's rim).
    off = np.abs(A @ coef - rad)
    w = 1 / (1 + (off / 0.003) ** 2)
    coef = np.linalg.solve(A.T @ (A * w[:, None]) + np.diag(weight), A.T @ (rad * w))
print(f'@@ fit: {len(use)} points, off by {np.abs(A @ coef - rad).mean() * 1000:.2f} mm on average, {np.percentile(np.abs(A @ coef - rad), 95) * 1000:.2f} mm at 95%')
skull = lambda d: harmonics(d)[0] @ coef


def on_skull(x, z):
    """The direction of the point of his face straight behind (x, z), seen from the front."""
    x, z = np.atleast_1d(x).astype(float), np.atleast_1d(z).astype(float)
    y = np.full_like(x, -0.2)
    for _ in range(40):
        d = unit(np.stack([x, y, z], 1) - C)
        p = C + d * skull(d)[:, None]
        # Move along y until the surface there has this x and z.
        y = y + 0.5 * (p[:, 1] - y)
    return unit(np.stack([x, y, z], 1) - C)


def normal_at(d, field):
    """The normal of a surface `field(d)` away from the middle, at each direction."""
    e = 1e-3
    u = unit(np.cross(d, np.where(np.abs(d[:, 2:]) < 0.9, [[0, 0, 1]], [[1, 0, 0]])))
    w = np.cross(d, u)
    at = lambda q: unit(q) * field(unit(q))[:, None]
    n = np.cross(at(d + e * u) - at(d - e * u), at(d + e * w) - at(d - e * w))
    n = unit(n)
    return n * np.sign((n * d).sum(1))[:, None]


# ---------------------------------------------------------------- cutting
def cut(v, f, level, tag=None):
    """Cuts a mesh of directions where `level(d)` crosses 0, on the exact line. `tag`: a number per face to carry over.
    Returns the points, faces, tags, and which faces are on the positive side."""
    g = level(v)
    tag = np.zeros(len(f), int) if tag is None else tag
    length = np.linalg.norm(v[f[0, 0]] - v[f[0, 1]])
    pts = list(v)
    # A point almost on the line moves onto it (no slivers).
    grad_e = 1e-4
    near = np.abs(g) < 0.22 * np.median(np.abs(g[f[:, 0]] - g[f[:, 1]])[np.abs(g[f[:, 0]]) < 0.02])
    if near.any():
        q = v[near]
        u = unit(np.cross(q, [0.31, 0.2, 0.93]))
        w = np.cross(q, u)
        for _ in range(3):
            gu = (level(unit(q + grad_e * u)) - level(unit(q - grad_e * u))) / (2 * grad_e)
            gw = (level(unit(q + grad_e * w)) - level(unit(q - grad_e * w))) / (2 * grad_e)
            s = level(q) / np.maximum(1e-9, gu ** 2 + gw ** 2)
            q = unit(q - np.clip(s * gu, -length, length)[:, None] * u - np.clip(s * gw, -length, length)[:, None] * w)
        # (Not beside a corner of the line, where it can't settle: those are cut like any other.)
        good = np.abs(level(q)) < 0.01 * np.abs(g[near]).max() + 1e-9
        g = g.copy()
        for i, k in enumerate(np.flatnonzero(near)):
            if good[i]:
                pts[k] = q[i]
                g[k] = 0
    edges = {}
    for a, b, c in f:
        for i, j in ((a, b), (b, c), (c, a)):
            if g[i] * g[j] < 0:
                edges.setdefault((min(i, j), max(i, j)), None)
    keys = list(edges)
    if keys:
        P = np.array(pts)
        lo, hi = P[[k[0] for k in keys]], P[[k[1] for k in keys]]
        gl = np.sign(g[[k[0] for k in keys]])
        for _ in range(22):
            mid = unit(lo + hi)
            s = np.sign(level(mid)) == gl
            lo, hi = np.where(s[:, None], mid, lo), np.where(s[:, None], hi, mid)
        for k, p in zip(keys, unit(lo + hi)):
            edges[k] = len(pts)
            pts.append(p)
    faces, tags, side = [], [], []
    for (a, b, c), t in zip(f, tag):
        ring = []
        for i, j in ((a, b), (b, c), (c, a)):
            ring.append((i, np.sign(g[i])))
            if g[i] * g[j] < 0:
                ring.append((edges[min(i, j), max(i, j)], 0))
        for s in (1, -1):
            part = [i for i, k in ring if k == s or k == 0]
            if len(part) < 3 or not any(k == s for _, k in ring):
                continue
            for i in range(1, len(part) - 1):
                faces.append((part[0], part[i], part[i + 1]))
                tags.append(t)
                side.append(s > 0)
        if all(k == 0 for _, k in ring):
            faces.append((a, b, c)); tags.append(t); side.append(True)
    return np.array(pts), np.array(faces), np.array(tags), np.array(side)


def finer(v, f, where):
    """Splits the triangles that have a corner `where` into four, and their neighbors to match."""
    split = where(v)[f].any(1)
    edges, pts = {}, list(v)
    for a, b, c in f[split]:
        for i, j in ((a, b), (b, c), (c, a)):
            k = (min(i, j), max(i, j))
            if k not in edges:
                edges[k] = len(pts)
                pts.append(unit(v[i] + v[j]))
    out = []
    for tri in f:
        mids = [edges.get((min(tri[i], tri[(i + 1) % 3]), max(tri[i], tri[(i + 1) % 3]))) for i in range(3)]
        n = sum(m is not None for m in mids)
        if n == 3:
            a, b, c = tri
            x, y, z = mids
            out += [(a, x, z), (x, b, y), (z, y, c), (x, y, z)]
        elif n == 0:
            out.append(tuple(tri))
        else:
            ring = [q for i in range(3) for q in (tri[i], mids[i]) if q is not None]
            # Fan from a middle point, so no triangle is flat.
            k = next(i for i, q in enumerate(ring) if q in mids)
            ring = ring[k:] + ring[:k]
            out += [(ring[0], ring[i], ring[i + 1]) for i in range(1, len(ring) - 1)]
    return np.array(pts), np.array(out)


# ---------------------------------------------------------------- pieces
for o in list(bpy.data.objects):
    bpy.data.objects.remove(o, do_unlink=True)
scene = bpy.context.scene


def empty(name, at, parent=None):
    o = bpy.data.objects.new(name, None)
    scene.collection.objects.link(o)
    o.location = at
    o.parent = parent
    return o


HEAD = empty('head', NECK)
SWATCH = {'face': '#C6EDCF', 'muzzle': '#FBEBE0', 'cheeks': '#FF929A', 'hair': '#94644A', 'ears': '#C6EDCF', 'ears_in': '#FF929A',
          'horn': '#FFC224', 'brow_L': '#6A4636', 'brow_R': '#6A4636', 'nose': '#FF8792', 'nostrils': '#5A2630'}


def piece(name, v, f, n=None):
    """A piece under the head pivot, in one color. `n`: its normals, or None to work them out from its faces."""
    used, f = np.unique(f, return_inverse=True)
    f = f.reshape(-1, 3)
    v = v[used]
    ab, ac = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]
    ok = (np.linalg.norm(np.cross(ab, ac), axis=1) > 1e-10) & (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])
    f = f[ok]
    # Every triangle faces out (the game doesn't draw a back): the way its normals point, or away from its inside. The
    # lining of the ears is an open bowl, so it faces forward.
    ab, ac = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]
    way = np.cross(ab, ac)
    facing = (way * n[used][f].mean(1)).sum() if n is not None else -way[:, 1].sum() if name == 'ears_in' else (way * (v[f[:, 0]] - v.mean(0))).sum()
    if facing < 0:
        f = f[:, ::-1]
    m = bpy.data.meshes.new(name)
    m.from_pydata((v - np.array(NECK)).tolist(), [], f.tolist())
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    if n is not None:
        m.normals_split_custom_set_from_vertices(n[used].tolist())
    mat = bpy.data.materials.new(name)
    c = SWATCH[name]
    rgb = [((int(c[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (1, 3, 5)]
    mat.diffuse_color = (*rgb, 1)
    m.materials.append(mat)
    o = bpy.data.objects.new(name, m)
    scene.collection.objects.link(o)
    o.parent = HEAD
    print(f'@@ {name}: {len(f)} triangles')
    return o


def grid(rows, wrap=False):
    """The faces of a grid of points (rows, cols, 3)."""
    r, c = rows.shape[:2]
    out = []
    for i in range(r - 1):
        for j in range(c if wrap else c - 1):
            a, b = i * c + j, i * c + (j + 1) % c
            out += [(a, b, b + c), (a, b + c, a + c)]
    return rows.reshape(-1, 3), np.array(out)


# The face: one skin cut along the muzzle and the cheeks. The part well under the hair is left out.
half = spline(MUZZLE)
muz = np.concatenate([half, [MUZZLE[-1]], (half * [-1, 1])[::-1][:-1]])
MUZZLE_LINE = on_skull(muz[:, 0], muz[:, 1])
in_muzzle = lambda d: signed(d, MUZZLE_LINE, (0, -0.95, -0.3))
cheek_at = [on_skull(s * CHEEK['at'][0], CHEEK['at'][1])[0] for s in (-1, 1)]


def in_cheek(d):
    """More than 0 inside a cheek: 1 in its middle, 0 on its oval edge."""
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
f = f[in_hair(v)[f].min(1) < 0.03]
v, f = finer(v, f, lambda d: (np.abs(in_muzzle(d)) < 0.05) | (np.abs(in_cheek(d)) < 0.3))
v, f, tag, side = cut(v, f, in_muzzle)
tag = side.astype(int)
v, f, tag, side = cut(v, f, in_cheek, tag)
tag = np.where(side, 2, tag)
P = C + v * skin(v)[:, None]
N = normal_at(v, skin)
for i, name in enumerate(('face', 'muzzle', 'cheeks')):
    piece(name, P, f[tag == i], N)

# The hair: a shell that rises from the skin in a quarter circle all along its edge.
v, f = ico(6)
f = f[in_hair(v)[f].max(1) > -0.012]
v, f = finer(v, f, lambda d: (np.abs(in_hair(d) - 0.003) < 0.007) & (d[:, 1] < -0.2) & (d[:, 2] > 0.2))
for a in (0, 14, 30, 48, 68, 90):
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
piece('hair', P, f, unit(np.sin(turned) * top + np.cos(turned) * out))

# The ears: a full back, a soft round rim and a hollow lined in pink. The root of the rim runs on into his head.
rim = spline([(*o, back, front, *i) for o, back, front, i in EAR], closed=True, n=6)
for _ in range(6):
    # (Evened out a little, so its outline has no waves.)
    rim = (np.roll(rim, 1, 0) + 2 * rim + np.roll(rim, -1, 0)) / 4
ox, oz, back, front, ix, iz, iy = rim.T
quarter = np.linspace(0, math.pi / 2, 9)
mid, low = np.array(EAR_BACK), np.array(EAR_HOLLOW)
rows = []
for a in quarter:
    k = math.sin(a)
    rows.append(np.stack([mid[0] + (ox - mid[0]) * k, back + (mid[1] - back) * math.cos(a), mid[2] + (oz - mid[2]) * k], 1))
for b in np.linspace(0, math.pi, 15)[1:]:
    k, y = (1 - math.cos(b)) / 2, back if b <= math.pi / 2 else iy
    rows.append(np.stack([ox + (ix - ox) * k, y + (front - y) * math.sin(b), oz + (iz - oz) * k], 1))
# (The hollow is a tilted dish: a plane through its edge, dipping in the middle.)
flat = np.stack([ix, iz, np.ones_like(ix)], 1)
plane = np.linalg.lstsq(flat, iy, rcond=None)[0]
hollow = []
for a in quarter:
    k = math.cos(a)
    x, z = low[0] + (ix - low[0]) * k, low[1] + (iz - low[1]) * k
    y = np.stack([x, z, np.ones_like(x)], 1) @ plane + (iy - flat @ plane) * k ** 3 + EAR_DIP * (1 - k * k)
    hollow.append(np.stack([x, y, z], 1))
for name, r in (('ears', rows), ('ears_in', hollow)):
    v, f = grid(np.array(r), True)
    piece(name, np.concatenate([v, v * mx]), np.concatenate([f, f[:, ::-1] + len(v)]))

# The horn: puffy tiers sitting one on another, each a round lip below and a dome above that tucks under the next.
root, tip = np.array(HORN['root']), np.array(HORN['tip'])
up = unit(tip - root)
side_x = np.array([1.0, 0, 0])
front = np.cross(up, side_x)
tall = np.linalg.norm(tip - root)
ang = np.linspace(0, 2 * math.pi, 52, endpoint=False)
V, F, count, under = [], [], 0, None
for low, high, wide, neck in TIERS:
    lip = 0.34 * (high - low)
    inner = (under or wide) - 0.0015
    prof = [(inner + (wide - inner) * math.sin(a), low + lip * (1 - math.cos(a))) for a in np.linspace(0, math.pi / 2, 7)]
    prof += [(neck + (wide - neck) * math.cos(a) ** 0.9, low + lip + (high - low - lip) * math.sin(a)) for a in np.linspace(0, math.pi / 2, 11)[1:-1]]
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
    path = spline([(x, z, r) for (x, z), r in BROW], n=7)
    path = np.concatenate([path, [[*BROW[-1][0], BROW[-1][1]]]])
    d = on_skull(s * path[:, 0], path[:, 1])
    mid = C + d * skull(d)[:, None]
    n = normal_at(d, skull)
    along = unit(np.gradient(mid, axis=0))
    wide = unit(np.cross(n, along))
    ring = np.linspace(0, 2 * math.pi, 24, endpoint=False)
    rows = []
    caps = [(0, -math.cos(t), math.sin(t)) for t in np.linspace(0, math.pi / 2, 7)[:-1]]
    caps += [(i, 0, 1) for i in range(len(path))]
    caps += [(len(path) - 1, math.cos(t), math.sin(t)) for t in np.linspace(math.pi / 2, 0, 7)[1:]]
    for i, k, w in caps:
        r = path[i, 2]
        rows.append([mid[i] + along[i] * k * r + w * r * (wide[i] * math.cos(a) + n[i] * 0.62 * math.sin(a)) for a in ring])
    V, F = grid(np.array(rows), True)
    piece(name, V, F)

# The nose: a soft rounded triangle, and two small nostrils lying on it.
o = NOSE
d = on_skull(0, o['z'])
at = (C + d * skull(d)[:, None])[0] + [0, 0.003, 0]
v, f = ico(4)


def nose(q):
    x, y, z = q.T
    lift = 0.5 + 0.5 * z
    wide = 0.6 + 0.4 * smooth(lift * 1.35)
    sq = lambda a, k: np.sign(a) * np.abs(a) ** k
    return at + np.stack([o['wide'] * wide * sq(x, 0.9), o['deep'] * y * (0.92 + 0.12 * z), o['tall'] * sq(z, 0.92) - 0.0015 * (1 - np.abs(x)) * (z > 0) * z], 1)


P = nose(v)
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

bpy.data.orphans_purge(do_recursive=True)
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SOURCE, 'dad-head.blend'), compress=True)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.export_scene.gltf(filepath=GLB, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                          export_materials='NONE', export_texcoords=False)
print(f'@@ wrote {os.path.relpath(GLB, REPO)}, {os.path.getsize(GLB) // 1024} KB')
