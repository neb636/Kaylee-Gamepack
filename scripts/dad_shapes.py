# What dad-head.py and dad-body.py share: curves, grids of points and one-color pieces (docs/3d-models.md, "Dad").
import math, os
import bpy
import numpy as np

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SOURCE = os.path.join(REPO, 'art/source/models/dad')
MODELS = os.path.join(REPO, 'src/world/places/thailand/characters/models')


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


def empty(name, at, parent=None):
    o = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(o)
    o.location = at if parent is None else np.array(at) - np.array(parent.location)
    o.parent = parent
    return o


def piece(name, v, f, color, pivot, n=None, forward=False, down=None):
    """A piece under `pivot`, in one color. `n`: its normals, or None to work them out from its faces. Every triangle
    faces out (the game doesn't draw a back): the way its normals point, or away from its inside, or (`forward`: an open
    bowl) toward the front. `down`: where each point goes in the piece's `down` shape (a morph target)."""
    used, f = np.unique(f, return_inverse=True)
    f = f.reshape(-1, 3)
    v = v[used]
    at = np.array(pivot.matrix_world.translation)
    ab, ac = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]
    ok = (np.linalg.norm(np.cross(ab, ac), axis=1) > 1e-10) & (f[:, 0] != f[:, 1]) & (f[:, 1] != f[:, 2]) & (f[:, 0] != f[:, 2])
    f = f[ok]
    ab, ac = v[f[:, 1]] - v[f[:, 0]], v[f[:, 2]] - v[f[:, 0]]
    way = np.cross(ab, ac)
    facing = (way * n[used][f].mean(1)).sum() if n is not None else -way[:, 1].sum() if forward else (way * (v[f[:, 0]] - v.mean(0))).sum()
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


def save(name):
    """Writes everything in the scene to `<name>.blend` beside the sources and `<name>.glb` in the game."""
    glb = os.path.join(MODELS, f'{name}.glb')
    bpy.data.orphans_purge(do_recursive=True)
    bpy.context.view_layer.update()
    bpy.context.preferences.filepaths.save_version = 0
    bpy.ops.wm.save_as_mainfile(filepath=os.path.join(SOURCE, f'{name}.blend'), compress=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.export_scene.gltf(filepath=glb, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
                              export_materials='NONE', export_texcoords=False, export_morph=True, export_morph_normal=False)
    print(f'@@ wrote {os.path.relpath(glb, REPO)}, {os.path.getsize(glb) // 1024} KB')
