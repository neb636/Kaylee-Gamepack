# What the rebuilt toys' scripts share (dad-*.py, mom-*.py, kaylee-*.py): curves, smooth surfaces and
# exact cuts, limbs, and one-color pieces (docs/3d-models.md, "Dad", "Mom" and "Kaylee").
# `light`: the same shape in fewer triangles (all three are in every scene).
import math, os, subprocess, tempfile
import bpy
import numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCES = os.path.join(REPO, 'art/source/models')
MODELS = os.path.join(REPO, 'src/world/places/thailand/characters/models')


def open_first_kaylee():
    """Opens the first Kaylee (the Tripo model her pieces are traced from). She isn't in the repo any more, only in its
    history: this is her .blend's git blob."""
    with tempfile.TemporaryDirectory() as folder:
        path = os.path.join(folder, 'kaylee-rig.blend')
        with open(path, 'wb') as out:
            subprocess.run(['git', '-C', REPO, 'cat-file', 'blob', 'af065be0a35aecda20288c8de02bfd733a61000b'], stdout=out, check=True)
        bpy.ops.wm.open_mainfile(filepath=path, load_ui=False)


def unit(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def smooth(x):
    x = np.clip(x, 0, 1)
    return x * x * (3 - 2 * x)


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


def grid(rows, wrap=False):
    """The faces of a grid of points (rows, cols, 3)."""
    r, c = rows.shape[:2]
    out = []
    for i in range(r - 1):
        for j in range(c if wrap else c - 1):
            a, b = i * c + j, i * c + (j + 1) % c
            out += [(a, b, b + c), (a, b + c, a + c)]
    return rows.reshape(-1, 3), np.array(out)


def harmonics(d, DEGREE):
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


def ico(level):
    import bmesh
    bm = bmesh.new()
    bmesh.ops.create_icosphere(bm, subdivisions=level, radius=1)
    # (Turned a little, so no ring of its points lies along his middle.)
    v = unit(np.array([v.co for v in bm.verts]))
    f = np.array([[v.index for v in f.verts] for f in bm.faces])
    bm.free()
    return v, f


def fit(use, rad, degree):
    """One smooth surface through points `rad` away from the middle in directions `use`: its distance in any direction."""
    A, deg = harmonics(use, degree)
    weight = 1e-4 * len(use) * (deg * (deg + 1.0)) ** 2 / (degree * (degree + 1.0)) ** 2 * 20
    coef = np.linalg.solve(A.T @ A + np.diag(weight), A.T @ rad)
    for _ in range(4):
        # Again without the points that stand off it (a leftover ridge or a hole's rim).
        off = np.abs(A @ coef - rad)
        w = 1 / (1 + (off / 0.003) ** 2)
        coef = np.linalg.solve(A.T @ (A * w[:, None]) + np.diag(weight), A.T @ (rad * w))
    print(f'@@ fit: {len(use)} points, off by {np.abs(A @ coef - rad).mean() * 1000:.2f} mm on average, {np.percentile(np.abs(A @ coef - rad), 95) * 1000:.2f} mm at 95%')
    return lambda d: harmonics(d, degree)[0] @ coef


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


def normal_at(d, field):
    """The normal of a surface `field(d)` away from the middle, at each direction."""
    e = 1e-3
    u = unit(np.cross(d, np.where(np.abs(d[:, 2:]) < 0.9, [[0, 0, 1]], [[1, 0, 0]])))
    w = np.cross(d, u)
    at = lambda q: unit(q) * field(unit(q))[:, None]
    n = np.cross(at(d + e * u) - at(d - e * u), at(d + e * w) - at(d - e * w))
    n = unit(n)
    return n * np.sign((n * d).sum(1))[:, None]


def on_surface(C, skull, x, z):
    """The direction (from the middle C) of the point of a face straight behind (x, z), seen from the front."""
    x, z = np.atleast_1d(x).astype(float), np.atleast_1d(z).astype(float)
    y = np.full_like(x, -0.2)
    for _ in range(40):
        d = unit(np.stack([x, y, z], 1) - C)
        p = C + d * skull(d)[:, None]
        # Move along y until the surface there has this x and z.
        y = y + 0.5 * (p[:, 1] - y)
    return unit(np.stack([x, y, z], 1) - C)


def brow(C, skull, table, side, light=False):
    """A soft tapered roll along a forehead. `table`: ((x, z), radius) from the nose out."""
    path = spline([(x, z, r) for (x, z), r in table], n=4 if light else 7)
    path = np.concatenate([path, [[*table[-1][0], table[-1][1]]]])
    d = on_surface(C, skull, side * path[:, 0], path[:, 1])
    mid = C + d * skull(d)[:, None]
    n = normal_at(d, skull)
    along = unit(np.gradient(mid, axis=0))
    wide = unit(np.cross(n, along))
    ring = np.linspace(0, 2 * math.pi, 16 if light else 24, endpoint=False)
    k = 5 if light else 7
    rows = []
    caps = [(0, -math.cos(t), math.sin(t)) for t in np.linspace(0, math.pi / 2, k)[:-1]]
    caps += [(i, 0, 1) for i in range(len(path))]
    caps += [(len(path) - 1, math.cos(t), math.sin(t)) for t in np.linspace(math.pi / 2, 0, k)[1:]]
    for i, k, w in caps:
        r = path[i, 2]
        rows.append([mid[i] + along[i] * k * r + w * r * (wide[i] * math.cos(a) + n[i] * 0.62 * math.sin(a)) for a in ring])
    return grid(np.array(rows), True)


def nose(q, at, wide, tall, deep):
    """A soft rounded triangle, wider at the top, from the directions q of a ball."""
    x, y, z = q.T
    lift = 0.5 + 0.5 * z
    share = 0.6 + 0.4 * smooth(lift * 1.35)
    sq = lambda a, k: np.sign(a) * np.abs(a) ** k
    return at + np.stack([wide * share * sq(x, 0.9), deep * y * (0.92 + 0.12 * z), tall * sq(z, 0.92) - 0.0015 * (1 - np.abs(x)) * (z > 0) * z], 1)


def horn(spec, table, rows=14, cols=48):
    """A twisted horn. `spec`: its root and tip, how far its middle bows forward by the tip, how high one turn climbs, how
    deep its groove is and where the groove starts. `table`: how wide it is so far up. Every row of points climbs with the
    twist (`rows` of them a turn), so the groove runs along them and stays sharp."""
    root, tip = np.array(spec['root']), np.array(spec['tip'])
    tall = np.linalg.norm(tip - root)
    up = (tip - root) / tall
    side_x = np.array([1.0, 0, 0])
    back = np.cross(up, side_x)
    turn, M = spec['turn'], rows
    wide = np.array(table)
    rows = []
    for i in range(-2 * M, int(tall / turn * M) + 2 * M):
        row = []
        for j in range(cols):
            a = 2 * math.pi * j / cols
            u = i / M + j / cols
            k = min(max(spec['start'] + turn * (u - 1), 0.0035), tall)
            dip = (1 - math.sqrt(max(0, math.sin(math.pi * (i % M) / M)))) * spec['groove']
            r = np.interp(k, wide[:, 0], wide[:, 1])
            # (A round end, where the groove runs out.)
            end = min(1, (tall - k) / 0.011)
            r = r * (1 - dip * min(1, max(0, tall - k - 0.012) / 0.05)) * math.sqrt(1 - (1 - end) ** 2)
            row.append(root + up * k - back * spec['bow'] * (max(0, k) / tall) ** 2 + r * (math.cos(a) * side_x + math.sin(a) * back))
        rows.append(row)
    rows = np.array(rows)
    v = rows.reshape(-1, 3)
    f = []
    for i in range(len(rows) - M - 1):
        for j in range(cols):
            # (Once round, a row has climbed to where the one a full turn above starts.)
            q = [i * cols + j, i * cols + j + 1, (i + 1) * cols + j + 1, (i + 1) * cols + j] if j < cols - 1 else [i * cols + j, (i + M) * cols, (i + 1 + M) * cols, (i + 1) * cols + j]
            f += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    f = np.array(f)
    top = np.linalg.norm(v - v[-1], axis=1) < 1e-6
    return v, np.where(top[f], len(v) - 1, f)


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


def ear(table, back_at, hollow_at, dip, light=False):
    """An ear on the +x side: a full back, a soft round rim and a hollow. `table`: round its rim, the outer edge (x, z) and
    how far back it is (y), the rim's front (y), and the edge of the hollow (x, z, y). Returns its rows and the hollow's."""
    rim = spline([(*o, back, front, *i) for o, back, front, i in table], closed=True, n=6)
    for _ in range(6):
        # (Evened out a little, so its outline has no waves.)
        rim = (np.roll(rim, 1, 0) + 2 * rim + np.roll(rim, -1, 0)) / 4
    if light:
        t = np.arange(52) / 52 * len(rim)
        rim = rim[t.astype(int)] + (t % 1)[:, None] * (np.roll(rim, -1, 0)[t.astype(int)] - rim[t.astype(int)])
    ox, oz, back, front, ix, iz, iy = rim.T
    quarter = np.linspace(0, math.pi / 2, 6 if light else 9)
    mid, low = np.array(back_at), np.array(hollow_at)
    rows = []
    for a in quarter:
        k = math.sin(a)
        rows.append(np.stack([mid[0] + (ox - mid[0]) * k, back + (mid[1] - back) * math.cos(a), mid[2] + (oz - mid[2]) * k], 1))
    for b in np.linspace(0, math.pi, 10 if light else 15)[1:]:
        k, y = (1 - math.cos(b)) / 2, back if b <= math.pi / 2 else iy
        rows.append(np.stack([ox + (ix - ox) * k, y + (front - y) * math.sin(b), oz + (iz - oz) * k], 1))
    # (The hollow is a tilted dish: a plane through its edge, dipping in the middle.)
    flat = np.stack([ix, iz, np.ones_like(ix)], 1)
    plane = np.linalg.lstsq(flat, iy, rcond=None)[0]
    hollow = []
    for a in quarter:
        k = math.cos(a)
        x, z = low[0] + (ix - low[0]) * k, low[1] + (iz - low[1]) * k
        y = np.stack([x, z, np.ones_like(x)], 1) @ plane + (iy - flat @ plane) * k ** 3 + dip * (1 - k * k)
        hollow.append(np.stack([x, y, z], 1))
    return np.array(rows), np.array(hollow)


def around(n):
    """n angles round him, from the front (0) by way of his +x side."""
    return np.linspace(0, 2 * math.pi, n, endpoint=False)


def tilted(c, front, side, back):
    """A height that goes smoothly from its front to its side to its back (c: 1 at the front, -1 at the back)."""
    return side + c * (front - back) / 2 + c * c * ((front + back) / 2 - side)


def tube(line, r, n=14):
    """A closed roll of radius r along a closed line."""
    t = unit(np.roll(line, -1, 0) - np.roll(line, 1, 0))
    out = unit(np.cross(t, [0, 0, 1.0]))
    up = np.cross(out, t)
    rows = np.array([line + r * (math.cos(b) * out + math.sin(b) * up) for b in around(n)])
    v, f = grid(np.concatenate([rows, rows[:1]]), True)
    return v, f


def join(*parts):
    k, V, F = 0, [], []
    for v, f in parts:
        V.append(v); F.append(f + k); k += len(v)
    return np.concatenate(V), np.concatenate(F)


def oval(x, y, w, yf, yb, power=2.0):
    d, m = (yb - yf) / 2, (yf + yb) / 2
    q = (np.abs(x / w) ** power + np.abs((y - m) / d) ** power + 1e-12) ** (1 / power)
    return (q - 1) * np.minimum(w, d)


def melt(p, q, k):
    h = np.maximum(k - np.abs(p - q), 0) / k
    return np.minimum(p, q) - h * h * k / 4


def slope(field, p, e=4e-4):
    return np.stack([(field(p + e * k) - field(p - e * k)) / (2 * e) for k in np.eye(3)], 1)


def surface(field, low, high, step):
    """The surface where a field is 0, as even squares (surface nets), every point on it exactly, with its normals."""
    n = [int(math.ceil((b - a) / step)) + 1 for a, b in zip(low, high)]
    at = np.stack(np.meshgrid(*[a + step * np.arange(k) for a, k in zip(low, n)], indexing='ij'), -1)
    g = field(at.reshape(-1, 3)).reshape(n)
    total, count = np.zeros([k - 1 for k in n] + [3]), np.zeros([k - 1 for k in n])
    quads = []
    cell = np.arange(count.size).reshape(count.shape)
    for ax in range(3):
        u, w = (ax + 1) % 3, (ax + 2) % 3
        lo = [slice(None)] * 3; hi = [slice(None)] * 3
        lo[ax], hi[ax] = slice(0, -1), slice(1, None)
        g0, g1 = g[tuple(lo)], g[tuple(hi)]
        for i in np.argwhere((g0 < 0) != (g1 < 0)):
            i = tuple(i)
            p = at[i].copy()
            p[ax] += step * g0[i] / (g0[i] - g1[i])
            ring = []
            for du, dw in ((0, 0), (1, 0), (1, 1), (0, 1)):
                j = list(i); j[u] -= du; j[w] -= dw
                j = tuple(j)
                total[j] += p; count[j] += 1
                ring.append(cell[j])
            quads.append(ring if g0[i] < 0 else ring[::-1])
    p = total.reshape(-1, 3) / np.maximum(1, count.reshape(-1, 1))
    used, q = np.unique(np.array(quads), return_inverse=True)
    p, q = p[used], q.reshape(-1, 4)
    for _ in range(6):
        d = slope(field, p)
        p = p - np.clip(field(p)[:, None] * d / np.maximum(1e-3, (d * d).sum(1, keepdims=True)), -step / 3, step / 3)
    return p, np.concatenate([q[:, [0, 1, 2]], q[:, [0, 2, 3]]]), unit(slope(field, p))


def fewer(v, f, field, share):
    """A `surface` in fewer triangles (`share` of them): big ones where it is even, small ones left along its creases. Every
    point goes back on the field exactly, with its normal, so the light on it stays as smooth."""
    m = bpy.data.meshes.new('fewer')
    m.from_pydata(v.tolist(), [], f.tolist())
    o = bpy.data.objects.new('fewer', m)
    bpy.context.scene.collection.objects.link(o)
    o.modifiers.new('fewer', 'DECIMATE').ratio = share
    got = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    p = np.array([q.co for q in got.vertices])
    f = np.array([tuple(t.vertices) for t in got.polygons])
    bpy.data.objects.remove(o)
    bpy.data.meshes.remove(m)
    for _ in range(4):
        d = slope(field, p)
        p = p - np.clip(field(p)[:, None] * d / np.maximum(1e-3, (d * d).sum(1, keepdims=True)), -0.001, 0.001)
    return p, f, unit(slope(field, p))


class Arm:
    """An arm turned round its own line from the shoulder. `rest`: how far it hangs out from straight down. `rows`: how far
    along, its radius, and how far its middle sits toward the front (-) or back; then a round hoof `end` long that stands
    `lip` off the skin, from `hoof(a)` along (a little on the slant). A row can also say how thick the arm is
    from the front (half) and how far its middle sits up there, for an arm that isn't round. `domed`: its top is closed with a dome (an arm with no sleeve of its own)."""

    def __init__(self, shoulder, rest, rows, end, hoof, lip, domed=False, light=False):
        self.at = np.array(shoulder)
        self.down = np.array([math.sin(rest), 0, -math.cos(rest)])
        self.back = np.array([0, 1.0, 0])
        self.across = np.cross(self.down, self.back)
        self.rows, self.end, self.hoof_line, self.lip, self.domed = rows, end, hoof, lip, domed
        self.line = np.concatenate([spline(rows, n=8), [rows[-1]]])
        self.light = light
        self.a = around(30 if light else 40)

    def turned(self, profile, middle=lambda t: 0):
        """Rings round the arm: (along, radius) pairs, either of them a number or one per angle."""
        a = self.a
        return np.array([self.at + np.outer(t * np.ones(len(a)), self.down) + np.outer(r * np.cos(a) + middle(t), self.back) + np.outer(r * np.sin(a) * self.oval(t) + self.up(t), self.across)
                         for t, r in profile])

    def oval(self, t):
        return np.interp(t, self.line[:, 0], self.line[:, 3] / self.line[:, 1]) if self.line.shape[1] > 3 else 1.0

    def up(self, t):
        return np.interp(t, self.line[:, 0], self.line[:, 4]) if self.line.shape[1] > 3 else 0.0

    def off(self, t):
        return np.interp(t, self.line[:, 0], self.line[:, 2])

    def radius(self, t):
        last, wide_end = self.rows[-1][:2]
        t = np.asarray(t, float)
        return np.where(t < last, np.interp(t, self.line[:, 0], self.line[:, 1]), wide_end * np.sqrt(np.maximum(0, 1 - ((t - last) / self.end) ** 2)))

    def sleeve(self, ball, to, wide, thick):
        """A ball on the shoulder, then a short tube with a round hem."""
        edge = thick / 2
        rows = [(-ball * math.cos(b), ball * math.sin(b)) for b in np.linspace(0, math.pi / 2, 7 if self.light else 9)]
        rows += [(t, ball + (wide - ball) * smooth(t / (0.8 * to))) for t in (0.32 * to, 0.64 * to)]
        rows += [(to - edge + edge * math.sin(b), wide - edge + edge * math.cos(b)) for b in np.linspace(0, math.pi, 6 if self.light else 7)]
        rows += [(0.56 * to, wide - thick - 0.001)]
        return grid(self.turned(rows), True)

    def skin(self):
        first, line = self.rows[0][0], self.hoof_line(self.a)
        rows = [first + (line + 0.004 - first) * k for k in np.linspace(0, 1, 5)]
        rows = [(t, self.radius(t)) for t in rows]
        if self.domed:
            r = self.rows[0][1]
            rows = [(first - r * math.cos(b), r * math.sin(b)) for b in np.linspace(0, math.pi / 2, 9)[:-1]] + rows
        return grid(self.turned(rows, self.off), True)

    def hoof(self):
        lip, last, end, line = self.lip, self.rows[-1][0], self.end, self.hoof_line(self.a)
        rows = [(line + lip * (1 - math.cos(b)), self.radius(line) + lip * math.sin(b) - 0.0004 * (b == 0)) for b in np.linspace(0, math.pi / 2, 4)]
        start = line + lip
        for k in np.linspace(0, 1, 9 if self.light else 13)[1:]:
            # (By angle over the round end, so the rows stay even.)
            b0 = np.arcsin(np.clip((start - last) / end, -1, 1))
            b = b0 + (math.pi / 2 - b0) * k
            t = last + end * np.sin(b)
            rows.append((t + lip * k, self.radius(np.minimum(t, last + end)) + lip * np.cos(b * (b > 0))))
        return grid(self.turned(rows, self.off), True)


def leg(table, hoof, lip, light=False):
    """A leg from the floor up, and its hoof. `table`, height by height: its middle (x), half its width, its front and its
    back (y). `hoof`: how high the hoof comes at the back and at the toes."""
    line_at = np.concatenate([spline(table, n=6), [table[-1]]])
    a = around(36 if light else 48)
    squarish = 2 / 2.2

    def ring(z, grow=0.0, shrink=1.0):
        """The leg's outline at a height (a number, or one per angle)."""
        x, w, yf, yb = (np.interp(z, line_at[:, 0], line_at[:, i]) for i in (1, 2, 3, 4))
        sx, cy = np.sin(a), -np.cos(a)
        px, py = np.sign(sx) * np.abs(sx) ** squarish, np.sign(cy) * np.abs(cy) ** squarish
        return np.stack([x + (w * shrink + grow) * px, (yf + yb) / 2 + ((yb - yf) / 2 * shrink + grow) * py, np.ones(len(a)) * z], 1)

    k = np.maximum(0, (np.cos(a) + 0.25) / 1.25) ** 2
    line = hoof[0] + (hoof[1] - hoof[0]) * k / (0.55 * k + 0.45)
    top = table[-1][0]
    skin = [ring(line - 0.004 + (top - line + 0.004) * k) for k in np.linspace(0, 1, 11 if light else 13)]
    for b in np.linspace(0, math.pi / 2, 5 if light else 6)[1:]:
        r = ring(top, shrink=math.cos(b))
        r[:, 2] += 0.045 * math.sin(b)
        skin.append(r)
    low = table[0][0]
    foot = [ring(low, 0.0, 0.0) * [1, 1, 0]]
    for b in np.linspace(math.pi / 2, 0, 6 if light else 8):
        r = ring(low, lip, 1 - 0.45 * (1 - math.cos(b)))
        r[:, 2] = low * (1 - math.sin(b))
        foot.append(r)
    foot += [ring(low + (line - lip - low) * k, lip) for k in np.linspace(0, 1, 5 if light else 7)[1:]]
    for b in np.linspace(0, math.pi / 2, 3 if light else 4)[1:]:
        foot.append(ring(line - lip + lip * math.sin(b), lip * math.cos(b) - 0.0004 * (b > 1.5)))
    return grid(np.array(skin), True), grid(np.array(foot), True)


def rope(table, n=5, sides=20, stretch=None):
    """A soft tube along a curve (x, y, z, radius), its far end round. `stretch`: a direction it is wider in, and how much
    (a rolled ribbon of hair)."""
    path = np.concatenate([spline(table, n=n), [table[-1]]])
    mid, r = path[:, :3], path[:, 3]
    t = unit(np.gradient(mid, axis=0))
    u = [unit(np.cross(t[0], [1.0, 0, 0]))]
    for k in t[1:]:  # (Carried along the curve, so it never twists.)
        u.append(unit(u[-1] - k * (u[-1] @ k)))
    u = np.array(u)
    w = np.cross(t, u)
    a = around(sides)
    rows = [mid[i] + r[i] * (np.outer(np.cos(a), u[i]) + np.outer(np.sin(a), w[i])) for i in range(len(path))]
    rows += [mid[-1] + r[-1] * (math.sin(b) * t[-1] + math.cos(b) * (np.outer(np.cos(a), u[-1]) + np.outer(np.sin(a), w[-1]))) for b in np.linspace(0, math.pi / 2, 6)[1:]]
    if stretch:
        way = unit(np.array(stretch[0], float))
        rows = [q + np.outer((q - m) @ way, way) * (stretch[1] - 1) for q, m in zip(rows, [*mid, *[mid[-1]] * 5])]
    return grid(np.array(rows), True)


def solid(*names):
    """Old pieces, their open edges closed, to measure from."""
    import bmesh
    from mathutils.bvhtree import BVHTree
    bm = bmesh.new()
    for name in names:
        bm.from_mesh(bpy.data.objects[name].data)
    bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=1e-5)
    bmesh.ops.holes_fill(bm, edges=[e for e in bm.edges if e.is_boundary], sides=0)
    bmesh.ops.triangulate(bm, faces=bm.faces)
    tree = BVHTree.FromBMesh(bm)
    bm.free()
    return tree


def distances(tree, low, size, step=0.005, far=0.03):
    """How far each point of a grid (`size` points from the corner `low`) is from a closed shape (a BVH tree), below 0
    inside. The slow part of `volume`: measure once to soften the same shape in more than one way."""
    from mathutils import Vector
    axes = [low[i] + step * np.arange(size[i]) for i in range(3)]
    # Which points are inside, going by the walls a ray crosses on its way there (the best of three ways).
    votes = np.zeros(size, int)
    for ax in range(3):
        u, w = [i for i in range(3) if i != ax]
        way = Vector(np.eye(3)[ax])
        for i in range(size[u]):
            for j in range(size[w]):
                p = np.empty(3)
                p[u], p[w], p[ax] = axes[u][i] + 1e-5, axes[w][j] + 1e-5, low[ax] - 0.01
                walls, at = [], Vector(p)
                while (h := tree.ray_cast(at, way, 1))[0] is not None and len(walls) < 40:
                    walls.append(h[0][ax])
                    at = h[0] + way * 1e-5
                where = [0, 0, 0]
                where[u], where[w], where[ax] = i, j, slice(None)
                votes[tuple(where)] += np.searchsorted(walls, axes[ax]) % 2
    g = np.full(size, far)
    for i in np.ndindex(*size):
        h = tree.find_nearest(Vector([axes[k][i[k]] for k in range(3)]), far)
        if h[0] is not None:
            g[i] = h[3]
    return np.where(votes >= 2, -g, g)


def volume(tree, low, size, soft, mirror=False, step=0.005, far=0.03):
    """A closed shape (a BVH tree, or its `distances`) as a field: how far points are from it, below 0 inside, softened by
    `soft` meters (one number, or one each for x, y and z). Measured on a grid of `size` points from the corner `low`; `mirror`: both sides made the same (-1: both
    like the -x side, 1: like the +x side)."""
    axes = [low[i] + step * np.arange(size[i]) for i in range(3)]
    g = tree if isinstance(tree, np.ndarray) else distances(tree, low, size, step, far)
    for ax, soft in enumerate(soft if isinstance(soft, tuple) else (soft,) * 3):
        k = int(3 * soft / step + 1)
        blur = np.exp(-((np.arange(-k, k + 1) * step / soft) ** 2) / 2)
        padded = np.pad(g, [(k, k) if i == ax else (0, 0) for i in range(3)], mode='edge')
        g = np.apply_along_axis(lambda x: np.convolve(x, blur / blur.sum(), 'valid'), ax, padded)
    if mirror is True:
        g = (g + g[::-1]) / 2
    elif mirror:
        w = smooth(axes[0] * mirror / 0.05 + 0.5)[:, None, None]
        g = g * w + g[::-1] * (1 - w)

    def field(p):
        """Its value at points, smooth all the way to its curvature (cubic B-splines), so its light is smooth too."""
        q = np.clip((p - low) / step, 1, size - 2.001)
        i = q.astype(int)
        t = q - i
        w = np.stack([(1 - t) ** 3, 3 * t ** 3 - 6 * t ** 2 + 4, -3 * t ** 3 + 3 * t ** 2 + 3 * t + 1, t ** 3]) / 6
        out = 0
        for a in range(4):
            for b in range(4):
                for c in range(4):
                    out = out + w[a, :, 0] * w[b, :, 1] * w[c, :, 2] * g[np.minimum(i[:, 0] + a - 1, size[0] - 1), np.minimum(i[:, 1] + b - 1, size[1] - 1), np.minimum(i[:, 2] + c - 1, size[2] - 1)]
        return out
    return field


def clip(v, f, n, level):
    """The part of a mesh where `level(points)` is above 0, cut on the line, with its normals."""
    g = level(v)
    pts, ns, out, edges = list(v), list(n), [], {}
    for tri in f:
        part = []
        for i, j in zip(tri, np.roll(tri, -1)):
            if g[i] > 0:
                part.append(i)
            if (g[i] > 0) != (g[j] > 0):
                k = (min(i, j), max(i, j))
                if k not in edges:
                    t = g[k[0]] / (g[k[0]] - g[k[1]])
                    edges[k] = len(pts)
                    pts.append(v[k[0]] + t * (v[k[1]] - v[k[0]]))
                    ns.append(unit(n[k[0]] + t * (n[k[1]] - n[k[0]])))
                part.append(edges[k])
        out += [(part[0], part[k], part[k + 1]) for k in range(1, len(part) - 1)]
    return np.array(pts), np.array(out), np.array(ns)


def empty(name, at, parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = at if parent is None else np.array(at) - np.array(parent.location)
    o.parent = parent
    return o


def piece(name, v, f, color, pivot, n=None, forward=False, down=None):
    """A piece under `pivot`, in one color. `n`: its normals, or None to work them out from its faces. Every triangle
    faces out (the game doesn't draw a back): the way its normals point, or away from its inside, or (`forward`: an open
    bowl) toward the front, or the way `forward` points (a lining, which would otherwise count as facing in). `down`: where each point goes in the piece's `down` shape (a morph target)."""
    used, f = np.unique(f, return_inverse=True)
    f = f.reshape(-1, 3)
    v = v[used]
    at = np.array(pivot.matrix_world.translation)
    ab, ac = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]
    ok = (np.linalg.norm(np.cross(ab, ac), axis=1) > 1e-10) & (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])
    f = f[ok]
    ab, ac = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]
    way = np.cross(ab, ac)
    facing = (way * n[used][f].mean(1)).sum() if n is not None else (way @ (np.array([0, -1.0, 0]) if forward is True else np.array(forward))).sum() if forward is not False else (way * (v[f[:, 0]] - v.mean(0))).sum()
    if facing < 0:
        f = f[:, ::-1]
    m = bpy.data.meshes.new(name)
    m.from_pydata((v - at).tolist(), [], f.tolist())
    m.polygons.foreach_set('use_smooth', [True] * len(m.polygons))
    if n is not None:
        m.normals_split_custom_set_from_vertices(n[used].tolist())
    mat = bpy.data.materials.new(name)
    rgb = [((int(color[i:i + 2], 16) / 255 + 0.055) / 1.055) ** 2.4 for i in (1, 3, 5)]
    mat.diffuse_color = (*rgb, 1)
    m.materials.append(mat)
    o = bpy.data.objects.new(name, m)
    bpy.context.scene.collection.objects.link(o)
    o.parent = pivot
    if down is not None:
        o.shape_key_add(name='Basis')
        o.shape_key_add(name='down').data.foreach_set('co', (down[used] - at).ravel())
    print(f'@@ {name}: {len(f)} triangles')
    return o


def save(who, name):
    """Writes everything in the scene to `<name>.blend` beside `who`'s sources and `<name>.glb` in the game."""
    glb = os.path.join(MODELS, f'{name}.glb')
    bpy.data.orphans_purge(do_recursive=True)
    bpy.context.view_layer.update()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SOURCES, who, f'{name}.blend'), compress=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                              export_materials='NONE', export_texcoords=False, export_morph=True, export_morph_normal=False)
    print(f'@@ wrote {os.path.relpath(glb, REPO)}, {os.path.getsize(glb) // 1024} KB')
