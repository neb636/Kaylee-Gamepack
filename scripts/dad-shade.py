# Dad's creases, baked from his own shape (docs/3d-models.md). Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/dad-shade.py
#
# Reads art/source/models/dad/dad-rig.blend and writes dad-shade.png beside it: how open to the sky each point of his
# skin and clothes is (ambient occlusion, white = open), laid out like his texture. scripts/dad-texture.mjs paints it
# into the colors. Run it again after changing his shape or his UVs; a new color doesn't need it.
#
# His head, each arm, each leg and the rest move against each other, so each is baked with only its own pieces around it:
# a raised arm leaves no shadow behind on the shirt. His hair stays out of the face's bake (the barber takes it off), and so do
# his brows (they move).
import os
import bpy
import numpy as np

SIZE = 1024
SAMPLES = 32
# How far away something may be and still shade a point (model meters; he is 1 m tall).
REACH = 0.09
# What is baked, and what stands round it. (The sleeves have no room of their own on the texture: they only cast shade.)
GROUPS = [
    (['face_mesh'], ['horn']),
    (['hair_mesh'], ['horn', 'face_mesh']),
    (['horn'], ['hair_mesh']),
    (['shirt_mesh', 'shorts_mesh'], []),
    (['tail_mesh'], []),
    (['armL_mesh'], ['sleeveL_mesh']),
    (['armR_mesh'], ['sleeveR_mesh']),
    (['legL_mesh'], []),
    (['legR_mesh'], []),
]

repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
folder = os.path.join(repo, 'art/source/models/dad')
bpy.ops.wm.open_mainfile(filepath=os.path.join(folder, 'dad-rig.blend'), load_ui=False)

scene = bpy.context.scene
scene.render.engine = 'CYCLES'
scene.cycles.device = 'CPU'
scene.cycles.samples = SAMPLES
scene.cycles.use_denoising = False
scene.render.bake.margin = 0
scene.render.bake.use_clear = False
scene.world = scene.world or bpy.data.worlds.new('World')
scene.world.light_settings.distance = REACH

meshes = [o for o in bpy.data.objects if o.type == 'MESH']
sheet = np.ones((SIZE, SIZE), np.float32)
done = np.zeros((SIZE, SIZE), bool)


def bake(pieces):
    """These pieces' shade together, and which texels they cover."""
    image = bpy.data.images.new('bake', SIZE, SIZE, alpha=True, float_buffer=True)
    # Texels the bake never touches keep this.
    image.pixels.foreach_set(np.full(SIZE * SIZE * 4, -1, np.float32))
    material = bpy.data.materials.new('bake')
    material.use_nodes = True
    node = material.node_tree.nodes.new('ShaderNodeTexImage')
    node.image = image
    material.node_tree.nodes.active = node
    for o in pieces:
        o.data.materials.clear()
        o.data.materials.append(material)
    for o in bpy.context.view_layer.objects:
        o.select_set(o in pieces)
    bpy.context.view_layer.objects.active = pieces[0]
    bpy.ops.object.bake(type='AO')
    px = np.empty(SIZE * SIZE * 4, np.float32)
    image.pixels.foreach_get(px)
    bpy.data.images.remove(image)
    shade = px.reshape(SIZE, SIZE, 4)[..., 0]
    return shade, shade >= 0


def shifted(a, dy, dx):
    return np.roll(a, (dy, dx), (0, 1))


def soften(shade, on):
    """Evens out the bake's grain, without reading past an island's edge."""
    for _ in range(3):
        total = np.where(on, shade, 0) * 2
        count = on * 2.0
        for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
            total += np.where(shifted(on, dy, dx), shifted(shade, dy, dx), 0)
            count += shifted(on, dy, dx)
        shade = np.where(on, total / np.maximum(count, 1), shade)
    return shade


for pieces, around in GROUPS:
    for m in meshes:
        m.hide_render = m.name not in pieces + around
    shade, on = bake([bpy.data.objects[n] for n in pieces])
    shade = soften(shade, on)
    sheet[on] = shade[on]
    done |= on
    print(f'baked {", ".join(pieces)}: {on.sum()} texels, darkest {shade[on].min():.2f}, middle {np.median(shade[on]):.2f}')

# Grow every island a few texels, so filtering at its edge never reads the white around it.
for _ in range(6):
    total = np.zeros_like(sheet)
    count = np.zeros_like(sheet)
    for dy, dx in ((0, 1), (0, -1), (1, 0), (-1, 0)):
        near = shifted(done, dy, dx)
        total += np.where(near, shifted(sheet, dy, dx), 0)
        count += near
    grow = ~done & (count > 0)
    sheet[grow] = total[grow] / count[grow]
    done |= grow

out = bpy.data.images.new('dad-shade', SIZE, SIZE, alpha=False)
out.colorspace_settings.name = 'Non-Color'
flat = np.ones((SIZE, SIZE, 4), np.float32)
flat[..., :3] = sheet[..., None]
out.pixels.foreach_set(flat.ravel())
out.file_format = 'PNG'
out.filepath_raw = os.path.join(folder, 'dad-shade.png')
scene.render.image_settings.color_mode = 'BW'
out.save()
print('wrote', os.path.relpath(out.filepath_raw, repo))
