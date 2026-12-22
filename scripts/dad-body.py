# Dad's body (docs/3d-models.md, "Dad"): smooth pieces in the measurements of the Tripo body he started as, one piece
# per color and no texture. Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/dad-body.py
#
# Writes art/source/models/dad/dad-body.blend and the game's characters/models/dad-body.glb. The colors are in
# characters/dad-body.ts. The pivots here are the ones the game moves him by. Model
# meters, Blender axes: z up, the face toward -y. His right-hand pieces (on +x) are drawn, the left ones mirrored.
import math, os, sys
import bpy, mathutils
import numpy as np
from mathutils.bvhtree import BVHTree

sys.dont_write_bytecode = True
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from dad_shapes import empty, grid, piece, save, smooth, spline, unit

MINT, YELLOW, KHAKI, THREAD, LILAC = '#C6EDCF', '#FFD84C', '#E6C197', '#D0A67B', '#B673D6'

SHOULDER = (0.1652, 0.0033, 0.4776)
REST = 0.593  # how far his arms hang out from straight down
HIPS = {'L': (-0.0999, 0.0158, 0.2), 'R': (0.1063, 0.013, 0.2)}
TAIL = (0, 0.138, 0.333)

# The tee, ring by ring from the hem up to the collar: half its width, its front and back (y), and how high the ring is
# at the front, the sides and the back.
TEE = [
    (0.1740, -0.1510, 0.1710, 0.2850, 0.2990, 0.3290),
    (0.1700, -0.1475, 0.1705, 0.3200, 0.3300, 0.3510),
    (0.1610, -0.1415, 0.1580, 0.3650, 0.3680, 0.3780),
    (0.1545, -0.1365, 0.1440, 0.4000, 0.4000, 0.4030),
    (0.1550, -0.1315, 0.1300, 0.4300, 0.4300, 0.4300),
    (0.1560, -0.1255, 0.1190, 0.4600, 0.4600, 0.4600),
    (0.1545, -0.1175, 0.1090, 0.4880, 0.4900, 0.4900),
    (0.1480, -0.1085, 0.0985, 0.5100, 0.5180, 0.5160),
    (0.1330, -0.1000, 0.0860, 0.5230, 0.5400, 0.5380),
    (0.1080, -0.0935, 0.0690, 0.5300, 0.5590, 0.5570),
    (0.0700, -0.0870, 0.0500, 0.5350, 0.5735, 0.5700),
]
CLOTH = 0.0065   # how thick the tee's hem is
COLLAR = 0.0062  # the collar's roll
NECK = [(0.0690, -0.0850, 0.0490, 0.5270, 0.5650, 0.5620), (0.0600, -0.0780, 0.0410, 0.5450, 0.5800, 0.5780), (0.0480, -0.0670, 0.0290, 0.6, 0.6, 0.6)]

# The sleeve, turned round the arm: a ball on the shoulder, then a short tube with a round hem (along the arm, radius).
BALL = 0.0635
SLEEVE = {'to': 0.0625, 'wide': 0.0665, 'thick': 0.0085}
# The arm: how far along, its radius, and how far its middle sits toward the front (-) or back. Then a round hoof.
ARM = [(-0.01, 0.0495, -0.002), (0.05, 0.0510, -0.004), (0.09, 0.0525, -0.0065), (0.125, 0.0540, -0.0085), (0.143, 0.0535, -0.0092)]
ARM_END = 0.0515
LIP = 0.0016     # how far a hoof stands off the skin

# The leg, height by height: its middle (x), half its width, its front and its back (y).
LEG = [
    (0.022, 0.1090, 0.0760, -0.0785, 0.0900), (0.030, 0.1100, 0.0775, -0.0780, 0.0940), (0.040, 0.1100, 0.0785, -0.0750, 0.0960),
    (0.050, 0.1090, 0.0780, -0.0705, 0.0965), (0.060, 0.1075, 0.0772, -0.0655, 0.0968), (0.070, 0.1058, 0.0764, -0.0605, 0.0968),
    (0.080, 0.1040, 0.0755, -0.0565, 0.0963), (0.100, 0.1000, 0.0746, -0.0525, 0.0950), (0.120, 0.0970, 0.0742, -0.0520, 0.0932),
    (0.140, 0.0950, 0.0740, -0.0545, 0.0922), (0.160, 0.0930, 0.0738, -0.0590, 0.0918), (0.180, 0.0908, 0.0733, -0.0640, 0.0900),
    (0.200, 0.0890, 0.0720, -0.0670, 0.0870),
]
HOOF = (0.037, 0.084)  # how high the hoof comes at the back and at the toes

# The shorts, height by height: their whole outline (half its width, front, back, and how square it is), and one leg's
# hole (its middle, half its width, front, back). CROTCH: how high the gap between the legs goes, and how much higher
# the cloth starts to curve under at his front and back.
SEAT = [(0.15, 0.1850, -0.1040, 0.1190, 3.1), (0.19, 0.1800, -0.1055, 0.1170, 2.9), (0.23, 0.1735, -0.1110, 0.1160, 2.6), (0.27, 0.1660, -0.1230, 0.1260, 2.3), (0.31, 0.1570, -0.1330, 0.1380, 2.1), (0.35, 0.1460, -0.1330, 0.1420, 2.0)]
CROTCH = (0.214, 0.045)
# Soft creases in the cloth round it, so it hangs like cloth: from, to (x, z), how deep and how wide. The front's, then
# the back's.
CREASES = [
    [((0.000, 0.215), (0.001, 0.268), 0.0030, 0.0055), ((0.010, 0.229), (0.050, 0.247), 0.0024, 0.0060), ((-0.009, 0.231), (-0.058, 0.243), 0.0026, 0.0060), ((-0.012, 0.240), (-0.040, 0.262), 0.0014, 0.0055)],
    [((0.000, 0.215), (0.000, 0.300), 0.0034, 0.0060), ((0.012, 0.230), (0.060, 0.240), 0.0020, 0.0070), ((-0.012, 0.230), (-0.060, 0.240), 0.0020, 0.0070)],
]
SHORT_LEG = [(0.14, 0.0960, 0.0880, -0.1040, 0.1200), (0.17, 0.0945, 0.0880, -0.1045, 0.1180), (0.20, 0.0925, 0.0875, -0.1060, 0.1150), (0.23, 0.0900, 0.0860, -0.1100, 0.1130), (0.35, 0.0880, 0.0840, -0.1150, 0.1150)]
# The sewn lines on them, each a thin raised thread: the middle seam and the fly's J beside it, from the front (x, z),
# and the pocket's mouth on his hip, from the side (y, z). They start up under the tee's hem.
SEAM = 0.0015
FLY = [[(0, 0.312), (0, 0.285), (0, 0.255), (0.0005, 0.228)],
       [(0.027, 0.312), (0.027, 0.285), (0.0265, 0.266), (0.022, 0.251), (0.012, 0.241), (0.001, 0.236)]]
POCKET = [(-0.062, 0.318), (-0.060, 0.292), (-0.051, 0.270), (-0.034, 0.258), (-0.014, 0.257), (0.004, 0.268), (0.014, 0.290), (0.017, 0.318)]
CUFF = {'low': (0.1370, 0.1450, 0.1560), 'tall': 0.0290, 'out': 0.0068, 'in': 0.0070}

# The tail: a soft tube that grows and curls up into a swirl (x, y, z, radius).
SWIRL = [(0.000, 0.118, 0.345, 0.0150), (-0.008, 0.160, 0.318, 0.0175), (-0.030, 0.196, 0.272, 0.0205), (-0.070, 0.215, 0.224, 0.0250),
         (-0.125, 0.217, 0.188, 0.0310), (-0.180, 0.205, 0.182, 0.0365), (-0.219, 0.190, 0.212, 0.0370), (-0.222, 0.178, 0.257, 0.0320),
         (-0.188, 0.170, 0.283, 0.0255), (-0.155, 0.164, 0.262, 0.0190), (-0.162, 0.160, 0.232, 0.0130)]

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


def around(n):
    """n angles round him, from the front (0) by way of his +x side."""
    return np.linspace(0, 2 * math.pi, n, endpoint=False)


def tilted(c, front, side, back):
    """A height that goes smoothly from its front to its side to its back (c: 1 at the front, -1 at the back)."""
    return side + c * (front - back) / 2 + c * c * ((front + back) / 2 - side)


def ring(r, a):
    """A ring of the tee."""
    w, yf, yb, zf, zs, zb = r
    c = np.cos(a)
    return np.stack([w * np.sin(a), (yf + yb) / 2 - (yb - yf) / 2 * c, tilted(c, zf, zs, zb)], 1)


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


# The tee: its rings, and below them a round hem that turns in and up inside.
a = around(52)
tee = np.concatenate([spline(TEE, n=2), [TEE[-1]]])
rows = []
half = CLOTH / 2
for inset, up in [(CLOTH + 0.004, 0.045), (CLOTH + 0.001, 0.02)] + [(half - half * math.cos(b), -half * math.sin(b) + half) for b in np.linspace(math.pi, 0, 6)]:
    r = np.array(TEE[0]) + [-inset, inset, -inset, up, up, up]
    rows.append(ring(r, a))
rows += [ring(r, a) for r in tee[1:]]
piece('tee', *join(grid(np.array(rows), True), tube(ring(TEE[-1], around(52)), COLLAR, 8)), YELLOW, BODY)
piece('neck', *grid(np.array([ring(r, a) for r in np.concatenate([spline(NECK, n=2), [NECK[-1]]])]), True), MINT, BODY)

# Along an arm at rest, toward the back, and across.
down = np.array([math.sin(REST), 0, -math.cos(REST)])
back = np.array([0, 1.0, 0])
across = np.cross(down, back)


def turned(profile, a, middle=lambda t: 0):
    """Rings round the arm: (along, radius) pairs, either of them a number or one per angle."""
    return np.array([np.array(SHOULDER) + np.outer(t * np.ones(len(a)), down) + np.outer(r * np.cos(a) + middle(t), back) + np.outer(r * np.sin(a), across)
                     for t, r in profile])


a = around(30)
s = SLEEVE
edge = s['thick'] / 2
sleeve = [(-BALL * math.cos(b), BALL * math.sin(b)) for b in np.linspace(0, math.pi / 2, 7)]
sleeve += [(t, BALL + (s['wide'] - BALL) * smooth(t / 0.05)) for t in (0.02, 0.04)]
sleeve += [(s['to'] - edge + edge * math.sin(b), s['wide'] - edge + edge * math.cos(b)) for b in np.linspace(0, math.pi, 6)]
sleeve += [(0.035, s['wide'] - s['thick'] - 0.001)]
both('sleeve', ARMS, *grid(turned(sleeve, a), True), YELLOW)

arm = np.concatenate([spline(ARM, n=8), [ARM[-1]]])
last, wide_end, off_end = ARM[-1]


def arm_radius(t):
    t = np.asarray(t, float)
    return np.where(t < last, np.interp(t, arm[:, 0], arm[:, 1]), wide_end * np.sqrt(np.maximum(0, 1 - ((t - last) / ARM_END) ** 2)))


off = lambda t: np.interp(t, arm[:, 0], arm[:, 2])
line = 0.1265 + 0.0105 * np.cos(a) - 0.0085 * np.sin(a)  # where the hoof starts, a little on the slant
rows = [(ARM[0][0] + (line + 0.004 - ARM[0][0]) * k, None) for k in np.linspace(0, 1, 5)]
both('arm_skin', ARMS, *grid(turned([(t, arm_radius(t)) for t, _ in rows], a, off), True), MINT)
hoof = [(line + LIP * (1 - math.cos(b)), arm_radius(line) + LIP * math.sin(b) - 0.0004 * (b == 0)) for b in np.linspace(0, math.pi / 2, 4)]
start = line + LIP
for k in np.linspace(0, 1, 9)[1:]:
    # (By angle over the round end, so the rows stay even.)
    b0 = np.arcsin(np.clip((start - last) / ARM_END, -1, 1))
    b = b0 + (math.pi / 2 - b0) * k
    t = last + ARM_END * np.sin(b)
    hoof.append((t + LIP * k, arm_radius(np.minimum(t, last + ARM_END)) + LIP * np.cos(b * (b > 0))))
both('arm_hoof', ARMS, *grid(turned(hoof, a, off), True), LILAC)

# The legs.
leg = np.concatenate([spline(LEG, n=6), [LEG[-1]]])
a = around(36)
squarish = 2 / 2.2


def leg_ring(z, grow=0.0, shrink=1.0):
    """The leg's outline at a height (a number, or one per angle)."""
    x, w, yf, yb = (np.interp(z, leg[:, 0], leg[:, i]) for i in (1, 2, 3, 4))
    sx, cy = np.sin(a), -np.cos(a)
    px, py = np.sign(sx) * np.abs(sx) ** squarish, np.sign(cy) * np.abs(cy) ** squarish
    return np.stack([x + (w * shrink + grow) * px, (yf + yb) / 2 + ((yb - yf) / 2 * shrink + grow) * py, np.ones(len(a)) * z], 1)


k = np.maximum(0, (np.cos(a) + 0.25) / 1.25) ** 2
line = HOOF[0] + (HOOF[1] - HOOF[0]) * k / (0.55 * k + 0.45)
top = LEG[-1][0]
rows = [leg_ring(line - 0.004 + (top - line + 0.004) * k) for k in np.linspace(0, 1, 11)]
for b in np.linspace(0, math.pi / 2, 5)[1:]:
    r = leg_ring(top, shrink=math.cos(b))
    r[:, 2] += 0.045 * math.sin(b)
    rows.append(r)
both('leg_skin', LEGS, *grid(np.array(rows), True), MINT)
low = LEG[0][0]
rows = [leg_ring(low, 0.0, 0.0) * [1, 1, 0]]
for b in np.linspace(math.pi / 2, 0, 6):
    r = leg_ring(low, LIP, 1 - 0.45 * (1 - math.cos(b)))
    r[:, 2] = low * (1 - math.sin(b))
    rows.append(r)
rows += [leg_ring(low + (line - LIP - low) * k, LIP) for k in np.linspace(0, 1, 5)[1:]]
for b in np.linspace(0, math.pi / 2, 3)[1:]:
    r = leg_ring(line - LIP + LIP * math.sin(b), LIP * math.cos(b) - 0.0004 * (b > 1.5))
    rows.append(r)
both('leg_hoof', LEGS, *grid(np.array(rows), True), LILAC)

# The shorts: one smooth shape with the gap between his legs carved out, wherever this is below 0.
seat = np.concatenate([spline(SEAT, n=8), [SEAT[-1]]])
short = np.concatenate([spline(SHORT_LEG, n=8), [SHORT_LEG[-1]]])


def oval(x, y, w, yf, yb, power=2.0):
    d, m = (yb - yf) / 2, (yf + yb) / 2
    q = (np.abs(x / w) ** power + np.abs((y - m) / d) ** power + 1e-12) ** (1 / power)
    return (q - 1) * np.minimum(w, d)


def melt(p, q, k):
    h = np.maximum(k - np.abs(p - q), 0) / k
    return np.minimum(p, q) - h * h * k / 4


def shorts(p):
    x, y, z = p.T
    whole = oval(x, y, *(np.interp(z, seat[:, 0], seat[:, i]) for i in (1, 2, 3, 4)))
    c, w, yf, yb = (np.interp(z, short[:, 0], short[:, i]) for i in (1, 2, 3, 4))
    # (Only the inner side of each leg: the outline has the rest.)
    inner = np.minimum(0, np.sqrt(x * x + 1e-6) - c)
    # (The cloth curves under toward the gap from well above it.)
    under = CROTCH[0] + CROTCH[1] * np.minimum(1.2, np.abs(y - 0.004) / 0.12) ** 6
    legs = melt(oval(inner, (y - (yf + yb) / 2) * 0.93 + (yf + yb) / 2, w, yf, yb, 2.15), under - z, 0.018)
    d = -melt(-whole, -legs, 0.012)
    for side, creases in zip((y < 0, y >= 0), CREASES):
        for (x0, z0), (x1, z1), deep, wide in creases:
            along = np.clip(((x - x0) * (x1 - x0) + (z - z0) * (z1 - z0)) / ((x1 - x0) ** 2 + (z1 - z0) ** 2), 0, 1)
            far = np.hypot(x - x0 - along * (x1 - x0), z - z0 - along * (z1 - z0))
            d = d + side * deep * (1 - along) ** 0.7 * np.exp(-(far / wide) ** 2)
    return -melt(melt(-d, 0.345 - z, 0.02), z - 0.158, 0.004)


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


v, f, n = surface(shorts, (-0.2001, -0.1501, 0.1501), (0.2001, 0.1601, 0.3601), 0.0085)

def lighter(v, f, field, keep):
    """`keep` of a surface's triangles, the fewest where it's flat, its points back on it exactly, with their normals."""
    m = bpy.data.meshes.new('lighter')
    m.from_pydata(v.tolist(), [], f.tolist())
    o = bpy.data.objects.new('lighter', m)
    bpy.context.scene.collection.objects.link(o)
    o.modifiers.new('fewer', 'DECIMATE').ratio = keep
    bpy.context.view_layer.update()
    got = o.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh()
    got.calc_loop_triangles()
    v = np.array([p.co for p in got.vertices])
    f = np.array([t.vertices for t in got.loop_triangles])
    bpy.data.objects.remove(o, do_unlink=True)
    for _ in range(4):
        d = slope(field, v)
        v = v - np.clip(field(v)[:, None] * d / np.maximum(1e-3, (d * d).sum(1, keepdims=True)), -0.002, 0.002)
    return v, f, unit(slope(field, v))


piece('shorts', *(lambda v, f, n: (v, f, KHAKI, BODY, n))(*lighter(v, f, shorts, 0.42)))

# The lines sewn on them, lying on the cloth.
cloth = BVHTree.FromPolygons(v.tolist(), f.tolist())


def thread(line, side):
    """A thread along a line drawn from the front, or (`side`) from his +x side."""
    path = np.concatenate([spline(line, n=5), [line[-1]]])
    way = np.array([-1.0, 0, 0] if side else [0, 1.0, 0])
    at = []
    for s, z in path:
        p = np.array([0.3, s, z] if side else [s, -0.3, z])
        at.append(np.array(cloth.ray_cast(mathutils.Vector(p), mathutils.Vector(way))[0]))
    at = np.array(at)
    for _ in range(3):
        # (So it runs smoothly over the cloth's own triangles.)
        at[1:-1] = (at[:-2] + 2 * at[1:-1] + at[2:]) / 4
    n = unit(slope(shorts, at))
    along = unit(np.gradient(at, axis=0))
    wide = unit(np.cross(n, along))
    n = np.cross(along, wide)
    b = around(7)
    rows = []
    for i, k, w in [(0, -1, 0.01), (0, -0.7, 0.7)] + [(i, 0, 1) for i in range(len(at))] + [(-1, 0.7, 0.7), (-1, 1, 0.01)]:
        rows.append(at[i] + SEAM * (0.35 * n[i] + k * along[i] + w * (np.outer(np.cos(b), wide[i]) + np.outer(np.sin(b), n[i]))))
    return grid(np.array(rows), True)


pocket, pocket_f = thread(POCKET, True)
threads = [thread(line, False) for line in FLY] + [(pocket, pocket_f), (pocket * MIRROR, pocket_f[:, ::-1])]
for name, (tv, tf) in zip(('seam', 'fly', 'pocketR', 'pocketL'), threads):
    piece(name, tv, tf, THREAD, BODY)

# Their cuffs: a flat band folded up round each leg.
a = around(36)
c = np.cos(a)
sx, cy = np.sin(a), -np.cos(a)
px, py = np.sign(sx) * np.abs(sx) ** (2 / 2.15), np.sign(cy) * np.abs(cy) ** (2 / 2.15)
low = tilted(c, *CUFF['low'])
round_ = 0.0045
outline = []
for x, z, b0 in ((CUFF['out'] - round_, round_, -math.pi / 2), (CUFF['out'] - round_, CUFF['tall'] - round_, 0), (-CUFF['in'] + round_, CUFF['tall'] - round_, math.pi / 2), (-CUFF['in'] + round_, round_, math.pi)):
    outline += [(x + round_ * math.cos(b0 + b), z + round_ * math.sin(b0 + b)) for b in np.linspace(0, math.pi / 2, 3)]
rows = []
for out, up in outline + outline[:1]:
    z = low + up
    x, w, yf, yb = (np.interp(0.5 * z + 0.08, short[:, 0], short[:, i]) for i in (1, 2, 3, 4))
    rows.append(np.stack([x + (w + out) * px, (yf + yb) / 2 + ((yb - yf) / 2 + out) * py, z], 1))
v, f = grid(np.array(rows), True)
piece('cuffs', *join((v, f), (v * MIRROR, f[:, ::-1])), KHAKI, BODY)

# The tail.
path = np.concatenate([spline(SWIRL, n=4), [SWIRL[-1]]])
mid, r = path[:, :3], path[:, 3]
t = unit(np.gradient(mid, axis=0))
u = [unit(np.cross(t[0], [1.0, 0, 0]))]
for k in t[1:]:  # (Carried along the curve, so it never twists.)
    u.append(unit(u[-1] - k * (u[-1] @ k)))
u = np.array(u)
w = np.cross(t, u)
a = around(16)
rows = [mid[i] + r[i] * (np.outer(np.cos(a), u[i]) + np.outer(np.sin(a), w[i])) for i in range(len(path))]
rows += [mid[-1] + r[-1] * (math.sin(b) * t[-1] + math.cos(b) * (np.outer(np.cos(a), u[-1]) + np.outer(np.sin(a), w[-1]))) for b in np.linspace(0, math.pi / 2, 6)[1:]]
piece('tail_swirl', *grid(np.array(rows), True), LILAC, TAILS)

save('dad-body')
