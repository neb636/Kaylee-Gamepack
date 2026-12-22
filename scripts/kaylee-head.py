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
# drawn again where that is 0; the mint lock is cut out of it along its edges. Her bangs and the pink lock are drawn one by
# one on top, between seams measured off the old ones. The plait, ears, horn and nose are drawn from the old ones' measurements. Model meters, Blender axes: z up, the face toward -y.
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
    (-0.0350, 0.5880), (-0.0180, 0.5922), (0.000, 0.5934), (0.0180, 0.5922), (0.0350, 0.5880), (0.0500, 0.5805), (0.0545, 0.5790), (0.0548, 0.5850), (0.0562, 0.6080), (0.0613, 0.6290), (0.0718, 0.6487),
    (0.0875, 0.6640), (0.1050, 0.6707), (0.1190, 0.6720), (0.1330, 0.6686), (0.1470, 0.6590), (0.1558, 0.6470), (0.1630, 0.6290), (0.1673, 0.6080), (0.1682, 0.5900), (0.1690, 0.5800), (0.1735, 0.5780),
    (0.1855, 0.5727), (0.1940, 0.5647), (0.2000, 0.5524), (0.2065, 0.5380), (0.2150, 0.5200), (0.2600, 0.4900),
]

# The hair: how far it is softened (meters) on her crown, and in her bangs and the curls at the bottom (across, front to
# back and along the strands, so the creases between them run clean), and how fine it is
# drawn again, and what share of those triangles is kept (fewer than this, and the shine on her bangs gets dents).
SOFT, FINE = 0.0095, (0.0064, 0.0064, 0.0105)
NET, SHARE = 0.0060, 0.36
# How much deeper the creases between her curls are dug than the softened trace leaves them.
CREASE = 0.5
# The mint lock: down its middle (x, y, z), and half its width.
MINT_LOCK = [
    (0.0830, -0.1440, 0.8790, 0.0030), (0.0980, -0.1510, 0.8700, 0.0095), (0.1194, -0.1617, 0.8601, 0.0135), (0.1444, -0.1750, 0.8406, 0.0165), (0.1633, -0.1838, 0.8201, 0.0175), (0.1751, -0.1910, 0.8001, 0.0180),
    (0.1846, -0.1967, 0.7812, 0.0180), (0.1908, -0.2008, 0.7614, 0.0180), (0.1981, -0.2023, 0.7411, 0.0175), (0.2029, -0.2033, 0.7205, 0.0165), (0.2084, -0.2009, 0.6997, 0.0155), (0.2139, -0.1963, 0.6785, 0.0145),
    (0.2218, -0.1895, 0.6576, 0.0135), (0.2313, -0.1817, 0.6398, 0.0125), (0.2434, -0.1707, 0.6215, 0.0118), (0.2607, -0.1607, 0.6007, 0.0112), (0.2774, -0.1520, 0.5812, 0.0110), (0.2890, -0.1509, 0.5608, 0.0112),
    (0.3001, -0.1479, 0.5396, 0.0122), (0.3057, -0.1486, 0.5179, 0.0130), (0.3077, -0.1499, 0.5006, 0.0134), (0.3078, -0.1489, 0.4818, 0.0132), (0.3040, -0.1456, 0.4632, 0.0128), (0.2980, -0.1430, 0.4450, 0.0105), (0.2930, -0.1400, 0.4320, 0.0050),
]

# Her bangs: five locks that come out from under the horn and end over her brows, with a gap between them at the bottom where
# her forehead shows. Each is drawn between two seams, (x, z) seen from the front, from the horn down: how far its end is
# rounded, how far it stands out, and how deep the crease down its middle is.
SEAMS = {
    'pink out': [(-0.0560, 0.8860), (-0.0950, 0.8730), (-0.1330, 0.8450), (-0.1620, 0.8180), (-0.1850, 0.7850), (-0.2020, 0.7480), (-0.2150, 0.7130), (-0.2160, 0.6800)],
    'pink in': [(-0.0400, 0.8720), (-0.0760, 0.8560), (-0.1080, 0.8330), (-0.1360, 0.8060), (-0.1560, 0.7750), (-0.1680, 0.7430), (-0.1750, 0.7120), (-0.1770, 0.6800)],
    'left': [(-0.0240, 0.8560), (-0.0420, 0.8480), (-0.0620, 0.8310), (-0.0770, 0.8060), (-0.0862, 0.7800), (-0.0905, 0.7520), (-0.0930, 0.7200), (-0.0935, 0.6870)],
    'middle': [(0.0000, 0.8480), (0.0000, 0.8380), (0.0000, 0.8230), (0.0000, 0.8010), (0.0000, 0.7780), (0.0000, 0.7510), (0.0000, 0.7200), (0.0000, 0.6860)],
    'right': [(0.0240, 0.8560), (0.0420, 0.8480), (0.0620, 0.8310), (0.0770, 0.8060), (0.0862, 0.7800), (0.0905, 0.7520), (0.0930, 0.7200), (0.0935, 0.6870)],
    'mint in': [(0.0420, 0.8740), (0.0780, 0.8580), (0.1100, 0.8350), (0.1380, 0.8080), (0.1610, 0.7770), (0.1760, 0.7450), (0.1840, 0.7140), (0.1870, 0.6870)],
}
LOCKS = [('hair_pink', 'pink out', 'pink in', 0.0000), ('hair', 'pink in', 'left', 0.0030), ('hair', 'left', 'middle', 0.0030), ('hair', 'middle', 'right', 0.0030), ('hair', 'right', 'mint in', 0.0030)]
LOCK = {'thick': 0.0170, 'round': 0.0230, 'gap': 0.0070, 'gap from': 0.58, 'sunk': 0.0100, 'notch': 0.0055}

# The plait beside her cheek, a twist: down its middle, how far out its three strands turn, how thick each is and how many
# turns they make; the two rings of its tie; and the tuft (x, y, z, radius).
PLAIT = [(-0.1980, -0.1780, 0.7100), (-0.2110, -0.1790, 0.6800), (-0.2165, -0.1785, 0.6500), (-0.2235, -0.1790, 0.6200), (-0.2300, -0.1810, 0.5850), (-0.2350, -0.1835, 0.5500), (-0.2390, -0.1850, 0.5120)]
TWIST = {'out': 0.0066, 'thick': 0.0092, 'turns': 2.6}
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
NOSE = {'z': 0.5630, 'wide': 0.0192, 'tall': 0.0118, 'deep': 0.0110}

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
    even, own = crown(p), locks(p)
    # (Softening fills the creases between her curls: dig them out again, but not at the tips, which would crumple.)
    d = even * (1 - fine) + (own + np.clip(CREASE * (own - even), -0.003, 0.003) * smooth((p[:, 2] - 0.480) / 0.050)) * fine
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
# (Without the part deep under her hair. Her forehead stays: it shows between her bangs.)
shown = (hair(P)[f].max(1) > -0.008) | ((P[:, 1] < -0.1) & (P[:, 2] < 0.80) & (np.abs(P[:, 0]) < 0.19))[f].any(1)
piece('face', P, f[shown & side], LILAC, HEAD, N)
piece('face_mask', P, f[shown & ~side], CREAM, HEAD, N)
print('@@ cheek, from the head pivot:', (C + (d := on_skull(0.145, 0.533))[0] * skull(d)[0] - NECK).round(4))

# Her bangs. They lie on one smooth surface over the old ones' crests (so no old dent shows), round the middle of her head.
use, rad = [], []
for d in ico(5)[0]:
    if d[1] < 0 and d[2] > -0.1 and (r := hit(old_hair, d)) and (C + d * r)[2] > 0.70 and abs((C + d * r)[0]) < 0.24:
        use += [d, d * mx]
        rad += [r, r]
use, rad = np.array(use), np.array(rad)
over = fit(use, rad, 7)
crest = rad > over(use) - 0.002
over = fit(use[crest], rad[crest], 7)
under_all = hair


def lie(d):
    """How far out the locks lie in each direction: on that surface, or on her own hair where it stands higher (at the outer
    seams and round her horn)."""
    base = over(d)
    steps = np.linspace(0.009, -0.004, 14)
    level = np.stack([under_all(C + d * (base + k)[:, None]) for k in steps])
    own = np.full(len(d), -0.004)
    for i in range(len(steps) - 1, 0, -1):
        a, b = level[i - 1], level[i]
        here = (a > 0) & (b <= 0)
        own[here] = (steps[i - 1] + (steps[i] - steps[i - 1]) * a / np.maximum(1e-9, a - b))[here]
    own[level[0] <= 0] = steps[0]
    return base - melt(np.zeros(len(d)), -(own + 0.0045), 0.005)


on_hair = lambda q: C + unit(q) * over(unit(q))[:, None]


def seam(name, n=40):
    """A seam as directions from the middle of her head, evenly down its length."""
    line = np.concatenate([spline(SEAMS[name], n=10), [SEAMS[name][-1]]])
    at = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(line, axis=0), axis=1))])
    line = np.stack([np.interp(np.linspace(0, at[-1], n), at, line[:, i]) for i in (0, 1)], 1)
    return on_surface(C, over, line[:, 0], line[:, 1])


def bang(a, b, crease):
    """One lock between two seams: a flat-backed roll, round at its end."""
    A, B = seam(a), seam(b)
    n = len(A)
    down = np.linspace(0, 1, n)
    length = np.linalg.norm(np.diff(on_hair(unit(A + B)), axis=0), axis=1).sum()
    # Rows down the lock, closer together over its round end.
    t = np.concatenate([np.linspace(0, 1 - LOCK['round'] / length, 26), 1 - LOCK['round'] / length * (1 - np.sin(np.linspace(0, math.pi / 2, 9)[1:]))])
    ring = around(36)
    # (Round-shouldered: most of the way across is its front.)
    c, s = np.cos(ring), np.sin(ring)
    across, lift = np.sign(c) * np.abs(c) ** 0.8, np.sign(s) * np.abs(s) ** 0.5
    rows = []
    for k in t:
        p, q = (unit(np.array([np.interp(k, down, e[:, i]) for i in range(3)])) for e in (A, B))
        wide = np.linalg.norm(p - q) * over(unit(p + q)[None])[0] / 2
        end = math.sqrt(max(0, 1 - max(0, (k - (1 - LOCK['round'] / length)) * length / LOCK['round']) ** 2))
        # (Square-ish at the end, as the old ones are: its corners round off, not its whole width.)
        shut = end ** 0.5
        thin = 1 - LOCK['gap'] * smooth((k - LOCK['gap from']) / (1 - LOCK['gap from'])) / wide
        u = across * shut * thin
        # (Its middle hangs a little higher: the notch between its two halves.)
        up = k - LOCK['notch'] / length * np.exp(-(u / 0.13) ** 2) * smooth((k - 0.8) / 0.2) * (crease > 0)
        P_, Q_ = (np.stack([np.interp(up, down, e[:, i]) for i in range(3)], 1) for e in (A, B))
        d = unit(P_ * (1 - u[:, None]) / 2 + Q_ * (1 + u[:, None]) / 2)
        r = lie(d)
        thick = LOCK['thick'] * end ** 0.5 * smooth(0.75 + k * 3)
        dip = crease * np.exp(-(u / 0.15) ** 2) * smooth(k * 3) * (lift > 0)
        rows.append(C + d * (r - LOCK['thick'] * 0.85 + thick * lift * np.where(lift > 0, 0.85, 0.35) - dip)[:, None])
    return grid(np.array(rows), True)


LOCK_MESH = [bang(a, b, crease) for _, a, b, crease in LOCKS]
edge_out, edge_in = (np.concatenate([spline(SEAMS[k], n=10), [SEAMS[k][-1]]]) for k in ('pink out', 'mint in'))

def hair(p):
    """Her hair with the old bangs taken off: sunk under the new locks, and gone from her forehead."""
    d = under_all(p)
    x0, x1 = (np.interp(p[:, 2], e[::-1, 1], e[::-1, 0]) for e in (edge_out, edge_in))
    inside = np.minimum(p[:, 0] - x0, x1 - p[:, 0])
    q = p - C
    far = np.linalg.norm(q, axis=1)
    r = p - HORN['root']
    # (Not at her horn, which stands on it.)
    here = smooth((-0.050 - p[:, 1]) / 0.030) * smooth((0.884 - p[:, 2]) / 0.018) * smooth((np.linalg.norm(r - np.outer(r @ axis, axis), axis=1) - 0.034) / 0.008)
    # (From a little way in under the outer locks, so its edge never shows beside them; never as deep as her head, where
    # it would be trimmed off.)
    k = smooth((inside - 0.012) / 0.012) * here
    way = q / far[:, None]
    low = np.maximum(over(way) - LOCK['sunk'], skull(way) + 0.0025)
    sunk = np.maximum(d, far - low)
    # Gone from her forehead, where the gaps are (less far up at the sides, behind the outer locks).
    bare = np.maximum(sunk, 0.752 - 0.055 * smooth((0.036 - inside) / 0.024) - p[:, 2])
    return np.where(k > 0, d * (1 - k) + bare * k, d)


# Her hair, without the inside that lies in her head, and the mint lock cut out of it.
v, f, n = surface(hair, LOW + 0.0101, LOW + 0.005 * (SIZE - 1) - 0.0101, NET)
f = f[(np.linalg.norm(v - C, axis=1) - skull(unit(v - C)))[f].max(1) > -0.006]
v, f, n = fewer(v, f, hair, SHARE)
mint = lock(MINT_LOCK, 1.18)
piece('hair_mint', *(k := clip(v, f, n, mint))[:2], MINT, HEAD, k[2])
kv, kf, kn = clip(v, f, n, lambda p: -mint(p))
brown = [LOCK_MESH[i] for i in range(1, 5)]
piece('hair_pink', *LOCK_MESH[0], PINK, HEAD)
piece('hair_bangs', *join(*brown), BROWN, HEAD)
piece('hair', kv, kf, BROWN, HEAD, kn)

# The plait: three strands twisted round each other, its tie and its tuft.
mid = np.concatenate([spline(PLAIT, n=8), [PLAIT[-1]]])
strands = []
for k in range(3):
    a = np.linspace(0, -2 * math.pi * TWIST['turns'], len(mid)) + 2 * math.pi * k / 3
    way = np.stack([TWIST['out'] * np.sin(a), TWIST['out'] * np.cos(a), 0 * a], 1)
    strands.append(rope([(*q, TWIST['thick']) for q in mid + way], n=1, sides=14))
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
