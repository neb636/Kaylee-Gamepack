# A modelled character's Blender file to the GLB the game loads (docs/3d-models.md). Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/export-model.py -- <kaylee|mom|dad>
#
# Reads art/source/models/<id>/<id>-rig.blend (its texture is the <id>-texture file beside it) and writes the game's
# places/thailand/characters/models/<id>.glb. Dad goes to art/source/models/dad/dad-rig.glb instead: run
# scripts/dad-texture.mjs on that for the game's dad.glb, since his colors are the last step.
import os, sys
import bpy

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if len(args) != 1 or args[0] not in ('kaylee', 'mom', 'dad'):
    sys.exit('usage: Blender -b --factory-startup -P scripts/export-model.py -- <kaylee|mom|dad>')
who = args[0]
repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
source = os.path.join(repo, 'art/source/models', who)
out = (os.path.join(source, 'dad-rig.glb') if who == 'dad'
       else os.path.join(repo, 'src/world/places/thailand/characters/models', f'{who}.glb'))

bpy.ops.wm.open_mainfile(filepath=os.path.join(source, f'{who}-rig.blend'), load_ui=False)
for image in bpy.data.images:
    if image.source == 'FILE' and not image.packed_file and not os.path.exists(bpy.path.abspath(image.filepath)):
        sys.exit(f'{image.filepath} is missing beside {who}-rig.blend')

# Only the rig: anything else left in the file (a candidate, a camera) stays out of the game.
root = bpy.data.objects[who]
rig = {root, *root.children_recursive}
for o in bpy.context.view_layer.objects:
    o.select_set(o in rig)

bpy.ops.export_scene.gltf(
    filepath=out, export_format='GLB', use_selection=True, export_yup=True, export_animations=False,
    export_image_format='JPEG', export_image_quality=92,
    # Dad's hair cap has a `down` shape key and his scalp is colored by its vertices.
    export_morph=True, export_morph_normal=False, export_vertex_color='MATERIAL',
)
print(f'wrote {os.path.relpath(out, repo)}')
