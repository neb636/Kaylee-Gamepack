# Dad's head for the barber shop (docs/3d-models.md, "A head the barber can work on"). Run inside Blender on
# ~/repos/KayleeGamepack-planning-assets/models/dad/dad-rig.blend:
#
#   TEXTURE = '<dad's recolored texture, the JPEG inside src/.../models/dad.glb>'
#   exec(open('<repo>/scripts/dad-barber-head.py').read())
#
# Tripo's Dad is one skin: his hair is the outside of his head painted brown, so with the hair piece taken off there is
# a hole where his scalp should be. This adds two pieces under the `head` pivot, both hidden in the game until the
# barber's strands are worn (games/barber/cap.ts):
#
#   head_bald  his face and a scalp as one welded skin. The scalp is the hair's surface, its lumps smoothed away (the
#              radius about the head's middle is smoothed, so the dome stays a dome) and sunk SINK under the hair, so
#              the hair has some thickness; that eases to nothing at the ears and the horn, which stand on it, and
#              a little way onto the face, where the ridge the fringe sat on is smoothed away too. The face keeps its
#              texture; the scalp is a second material with vertex colors, the forehead's own mint.
#   hair_cap   his hair as a finer, welded surface with a skirt round its edge down to the scalp, and a shape key
#              `down`: every point on the scalp, a little under it. The code moves each point between the two (a
#              snipped patch sinks out of sight) and colors it.
#
# Then export the GLB as before and run scripts/dad-texture.mjs on it.
import bpy, bmesh, heapq, mathutils
from mathutils.bvhtree import BVHTree

V = mathutils.Vector
# The middle of his head (model meters, Blender axes): the smoothing and the sinking go toward it.
C = V((0, -0.03, 0.72))
# How far the scalp sits under the hair, and how near the hairline, an ear or the horn that eases to nothing.
SINK = 0.009
FALL = 0.03
# How far onto the face from the hairline the smoothing reaches (the ridge the fringe sat on), and how near a brow or
# an eye it stops.
BAND = 0.035
KEEP = 0.02
# How far under the scalp the hair's `down` shape lies.
UNDER = 0.005

for name in ('scalp_mesh', 'hair_cap', 'head_bald'):
    if name in bpy.data.objects:
        bpy.data.objects.remove(bpy.data.objects[name], do_unlink=True)

face = bpy.data.objects['face_mesh']
hair = bpy.data.objects['hair_mesh']
tex = bpy.data.images.load(TEXTURE, check_existing=True)
TW, TH = tex.size
TPX = list(tex.pixels)


def srgb_to_linear(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def texel(uv):
    """The texture's color at a UV (linear RGB), averaged over 3x3 texels."""
    out = V((0, 0, 0))
    for dx in (-1, 0, 1):
        for dy in (-1, 0, 1):
            x = int(uv[0] * TW + dx) % TW
            y = int(uv[1] * TH + dy) % TH
            i = (y * TW + x) * 4
            out += V((srgb_to_linear(TPX[i]), srgb_to_linear(TPX[i + 1]), srgb_to_linear(TPX[i + 2])))
    return out / 9


def boundary_loops(bm):
    """The mesh's open edges, grouped into loops, shortest first."""
    seen, loops = set(), []
    for e in bm.edges:
        if not e.is_boundary or e in seen:
            continue
        stack, loop = [e], []
        while stack:
            x = stack.pop()
            if x in seen:
                continue
            seen.add(x)
            loop.append(x)
            for v in x.verts:
                stack.extend(e2 for e2 in v.link_edges if e2.is_boundary and e2 not in seen)
        loops.append(loop)
    return sorted(loops, key=len)


def fan(bm, loop):
    """Closes a hole with a fan round a new middle point, as far from the head's middle as the hole's rim."""
    vs = list({v for e in loop for v in e.verts})
    mid = sum((v.co for v in vs), V()) / len(vs)
    r = sum((v.co - C).length for v in vs) / len(vs)
    m = bm.verts.new(C + (mid - C).normalized() * r)
    for e in loop:
        a, b = e.verts
        la = [l for l in e.link_faces[0].loops if l.vert == a][0]
        f = bm.faces.new((b, a, m) if la.link_loop_next.vert == b else (a, b, m))
        f.smooth = True
    return m


def spread(bm, sources):
    """How far every vertex is from the nearest of `sources`, along the mesh's edges."""
    dist = {v: 1e9 for v in bm.verts}
    heap = []
    for i, v in enumerate(sources):
        dist[v] = 0
        heap.append((0, i, v))
    heapq.heapify(heap)
    n = len(heap)
    while heap:
        d, _, v = heapq.heappop(heap)
        if d > dist[v]:
            continue
        for e in v.link_edges:
            o = e.other_vert(v)
            nd = d + e.calc_length()
            if nd < dist[o]:
                dist[o] = nd
                n += 1
                heapq.heappush(heap, (nd, n, o))
    return dist


def smoothstep(x):
    x = max(0.0, min(1.0, x))
    return x * x * (3 - 2 * x)


def copy_of(src, name):
    o = src.copy()
    o.data = src.data.copy()
    o.name = o.data.name = name
    for c in src.users_collection:
        c.objects.link(o)
    return o


# ---------------------------------------------------------------- head_bald: the face and a scalp, one skin
bald = copy_of(face, 'head_bald')
bm = bmesh.new()
bm.from_mesh(bald.data)
n_face = len(bm.verts)
face_faces = set(bm.faces)
bm.from_mesh(hair.data)
bm.verts.ensure_lookup_table()
hair_verts = set(bm.verts[n_face:])
# The hair's holes: the horn's (25 edges) gets a fan; the ears' are closed by the ears themselves once welded.
loops = [l for l in boundary_loops(bm) if all(v in hair_verts for e in l for v in e.verts)]
hairline = max(loops, key=len)
horn_loop = min((l for l in loops if l is not hairline), key=lambda l: abs(sum((v.co.x for e in l for v in e.verts))))
ear_loops = [l for l in loops if l is not hairline and l is not horn_loop]
rim_co = [v.co.copy() for e in hairline for v in e.verts]
ear_co = [v.co.copy() for l in ear_loops for e in l for v in e.verts]
horn_ring = list({v for e in horn_loop for v in e.verts})
fan(bm, horn_loop)
bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
bm.verts.ensure_lookup_table()
bm.faces.ensure_lookup_table()
scalp_faces = [f for f in bm.faces if f not in face_faces]
scalp_verts = {v for f in scalp_faces for v in f.verts}
face_verts = {v for f in bm.faces if f in face_faces for v in f.verts}
near = lambda co, pts: any((co - p).length < 1e-5 for p in pts)
rim = [v for v in bm.verts if v in scalp_verts and v in face_verts and near(v.co, rim_co)]
ear_ring = [v for v in bm.verts if near(v.co, ear_co)]
horn_ring = [v for v in horn_ring if v.is_valid]
# The ears (the face's small islands): everything reachable from an ear's ring without crossing the scalp.
ears = set(ear_ring)
stack = list(ear_ring)
while stack:
    v = stack.pop()
    for e in v.link_edges:
        o = e.other_vert(v)
        if o not in ears and o not in scalp_verts:
            ears.add(o)
            stack.append(o)

d_rim = spread(bm, rim)
d_hold = spread(bm, ear_ring + horn_ring)
# Brows and eyes sit on the face: it stays as it is near them.
keep_pts = []
for name in ('brow_L', 'brow_R', 'eye_L', 'eye_R'):
    o = bpy.data.objects[name]
    keep_pts += [o.matrix_world @ v.co for v in o.data.vertices]
keep_tree = mathutils.kdtree.KDTree(len(keep_pts))
for i, p in enumerate(keep_pts):
    keep_tree.insert(p, i)
keep_tree.balance()

# How freely each point moves: the scalp all the way, the face less and less away from the hairline, the ears not at all.
free = {}
kept = {}
for v in bm.verts:
    kept[v] = smoothstep((keep_tree.find(v.co)[2] - 0.004) / KEEP)
    if v in ears:
        w = 0.0
    elif v in scalp_verts:
        w = 1.0
    else:
        w = (1 - smoothstep(d_rim[v] / BAND)) * kept[v]
    free[v] = w
orig = {v: (v.co - C).length for v in bm.verts}
rad = dict(orig)
dirs = {v: (v.co - C).normalized() for v in bm.verts}
for _ in range(60):
    nxt = {}
    for v in bm.verts:
        w = free[v]
        if w <= 0:
            nxt[v] = rad[v]
            continue
        nb = [e.other_vert(v) for e in v.link_edges]
        nxt[v] = rad[v] + 0.6 * w * (sum(rad[o] for o in nb) / len(nb) - rad[v])
    rad = nxt
for v in bm.verts:
    r = rad[v]
    if v in ears:
        pass
    elif v in scalp_verts:
        # Never above the hair that covers it, and sunk under it away from the ears, the horn and the brows.
        r = min(r, orig[v]) - SINK * smoothstep(d_hold[v] / FALL) * kept[v]
    else:
        # The face eases down to meet it at the hairline.
        r -= SINK * free[v] * smoothstep(d_hold[v] / FALL)
    v.co = C + dirs[v] * r

# The scalp's color: the forehead's own mint (the face's texture a little way in from the hairline, where the hair's
# brown and the fringe's painted shadow no longer reach; the median, so a stray brow or blush texel doesn't count).
uv = bm.loops.layers.uv.active
col = bm.loops.layers.float_color.new('Color')
samples = [texel(l[uv].uv) for v in bm.verts if v not in scalp_verts and v not in ears and 0.015 < d_rim[v] < 0.05 and v.co.z > 0.72 for l in v.link_loops]
mean = V([sorted(c[i] for c in samples)[len(samples) // 2] for i in range(3)])
tone = {v: mean for v in scalp_verts}
scalp_set = set(scalp_faces)
for f in bm.faces:
    f.smooth = True
    f.material_index = 1 if f in scalp_set else 0
    for l in f.loops:
        c = tone[l.vert] if f in scalp_set else V((1, 1, 1))
        l[col] = (c.x, c.y, c.z, 1)
# The face's last ring of triangles reads the texture right where the hair's brown begins: their rim corners read a
# little way in instead.
for v in rim + ear_ring:
    inner = [l[uv].uv.copy() for f in v.link_faces if f in face_faces for l in f.loops if l.vert is not v and l.vert not in scalp_verts]
    for f in v.link_faces:
        if f not in face_faces:
            continue
        own = [l for l in f.loops if l.vert is v][0]
        others = [l[uv].uv for l in f.loops if l.vert is not v and l.vert not in scalp_verts]
        if others:
            to = sum(others, V((0, 0))) / len(others)
            own[uv].uv = own[uv].uv.lerp(to, 0.75)
bm.normal_update()
bm.to_mesh(bald.data)
bm.free()
skin = bpy.data.materials.get('scalp') or bpy.data.materials.new('scalp')
skin.use_nodes = True
nodes = skin.node_tree.nodes
bsdf = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
attr = next((n for n in nodes if n.type == 'VERTEX_COLOR'), None) or nodes.new('ShaderNodeVertexColor')
attr.layer_name = 'Color'
skin.node_tree.links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 0.9
if len(bald.data.materials) < 2:
    bald.data.materials.append(skin)
else:
    bald.data.materials[1] = skin
bald.data.color_attributes.active_color = bald.data.color_attributes['Color']
bald.data.color_attributes.render_color_index = bald.data.color_attributes.find('Color')

# ---------------------------------------------------------------- hair_cap: the hair, finer, with its `down` shape
cap = copy_of(hair, 'hair_cap')
bm = bmesh.new()
bm.from_mesh(cap.data)
for loop in boundary_loops(bm)[:-1]:
    fan(bm, loop)
for f in bm.faces:
    f.smooth = True
bm.to_mesh(cap.data)
bm.free()
for o in bpy.context.selected_objects:
    o.select_set(False)
bpy.context.view_layer.objects.active = cap
cap.select_set(True)
sub = cap.modifiers.new('sub', 'SUBSURF')
sub.levels = 1
sub.subdivision_type = 'CATMULL_CLARK'
sub.boundary_smooth = 'ALL'
bpy.ops.object.modifier_apply(modifier='sub')
bm = bmesh.new()
bm.from_mesh(cap.data)
bmesh.ops.triangulate(bm, faces=bm.faces[:])
# A skirt round the hair's edge: a second rim that will sit on the scalp, so the hair's edge isn't a floating sheet.
twin = {}
for e in [e for e in bm.edges if e.is_boundary]:
    p, q = e.verts
    for v in (p, q):
        if v not in twin:
            twin[v] = bm.verts.new(v.co)
    lp = [l for l in e.link_faces[0].loops if l.vert == p][0]
    quad = (q, p, twin[p], twin[q]) if lp.link_loop_next.vert == q else (p, q, twin[q], twin[p])
    bm.faces.new(quad).smooth = True
bm.verts.index_update()
skirt = {v.index for v in twin.values()}
bmesh.ops.triangulate(bm, faces=[f for f in bm.faces if len(f.verts) > 3])
bm.to_mesh(cap.data)
bm.free()
while cap.data.uv_layers:
    cap.data.uv_layers.remove(cap.data.uv_layers[0])
bpy.context.view_layer.update()
sb = bmesh.new()
sb.from_mesh(bald.data)
sb.transform(bald.matrix_world)
# (Only the scalp: a point of hair beside an ear must not come down onto the ear.)
bmesh.ops.delete(sb, geom=[f for f in sb.faces if f.material_index == 0], context='FACES')
tree = BVHTree.FromBMesh(sb)
cap.shape_key_add(name='Basis')
down = cap.shape_key_add(name='down')
mw = cap.matrix_world
mi = mw.inverted()
gaps = []
for i, v in enumerate(cap.data.vertices):
    w = mw @ v.co
    d = (w - C).normalized()
    # The scalp along this point's ray from the head's middle: the farthest skin not beyond the hair itself by much.
    p = None
    start = C.copy()
    for _ in range(4):
        hit = tree.ray_cast(start, d)
        if hit[0] is None or (hit[0] - C).length > (w - C).length + 0.02:
            break
        p = hit[0]
        start = hit[0] + d * 1e-4
    if p is None:
        p = tree.find_nearest(w)[0]
    gaps.append((w - C).length - (p - C).length)
    down.data[i].co = mi @ (p - d * UNDER)
    if i in skirt:
        cap.data.shape_keys.key_blocks['Basis'].data[i].co = v.co = mi @ (p - d * 0.001)
sb.free()
down.value = 0
RESULT = {
    'bald': [len(bald.data.vertices), len(bald.data.polygons)],
    'cap': [len(cap.data.vertices), len(cap.data.polygons)],
    'hair over scalp (mm)': [round(min(gaps) * 1000, 1), round(sum(gaps) / len(gaps) * 1000, 1), round(max(gaps) * 1000, 1)],
    'scalp colour (linear)': [round(c, 3) for c in mean],
}
