# A modelled character's Blender file to the GLB the game loads (docs/3d-models.md). Headless, from the repo:
#
#   /Applications/Blender.app/Contents/MacOS/Blender -b --factory-startup -P scripts/export-model.py -- kaylee
#
# Reads art/source/models/<id>/<id>-rig.blend (its texture is the <id>-texture file beside it) and writes the game's
# places/thailand/characters/models/<id>.glb. (Dad's and Mom's come from scripts of their own: dad-head.py, dad-body.py, mom-head.py, mom-body.py.)
import os, sys
import bpy

args = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
if len(args) != 1 or args[0] != 'kaylee':
    sys.exit('usage: Blender -b --factory-startup -P scripts/export-model.py -- kaylee')
who = args[0]
repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
source = os.path.join(repo, 'art/source/models', who)
out = os.path.join(repo, 'src/world/places/thailand/characters/models', f'{who}.glb')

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
)
print(f'wrote {os.path.relpath(out, repo)}')
