import { Vector3, type Group, type Mesh, type MeshToonMaterial } from 'three'
import { baseShader } from '../../../engine3d/look'
import type { Bag } from '../../../engine3d/dispose'
import { aperture, bindLids } from '../../../engine3d/characters/blink'
import { clamp } from '../../../../sdk/math'
import type { ExpressionPose } from '../../../engine3d/characters/expressions'
import { layer } from '../../../engine3d/characters/talking'

// Cover Kaylee's baked smile under her animated mouth without losing wardrobe colours.
export function facePaint(mesh: Mesh, bag: Bag) {
  const coats = new Map<MeshToonMaterial, MeshToonMaterial>()
  const paint = (source: MeshToonMaterial) => {
    let skin = coats.get(source)
    if (!skin) {
      skin = bag.add(source.clone())
      const { key, compile } = baseShader(source)
      skin.customProgramCacheKey = () => key + '-kaylee-smile'
      skin.onBeforeCompile = (shader, renderer) => {
        compile.call(source, shader, renderer)
        shader.vertexShader = 'varying vec3 vFace;\n' + shader.vertexShader
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n vFace = position;')
          .replace('#include <beginnormal_vertex>', /* glsl */ `
            #include <beginnormal_vertex>
            // Soften the grooves left by the original smile.
            vec2 q = vec2(abs(position.x), position.y);
            if (position.z > 0.12) {
              float d = length((q - vec2(0., 0.531)) / vec2(0.04, 0.021));
              vec3 outward = normalize(vec3(position.x, position.y - 0.6, 0.21));
              objectNormal = mix(outward, objectNormal, smoothstep(1.0, 1.28, d));
            }
          `)
        shader.fragmentShader = 'varying vec3 vFace;\n' + shader.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
          #include <color_fragment>
          vec2 q = vec2(abs(vFace.x), vFace.y);
          if (vFace.z > 0.12) {
            vec2 lip = (q - vec2(0., 0.531)) / vec2(0.04, 0.021);
            float cover = length(lip);
            vec3 cream = vec3(1., 0.81, 0.755);
            diffuseColor.rgb = mix(cream, diffuseColor.rgb, smoothstep(1.01, 1.22, cover));
          }
        `)
      }
      coats.set(source, skin)
    }
    mesh.material = skin
  }
  paint(mesh.material as MeshToonMaterial)
  return paint
}

/** A natural blink can overlap a held wink on either painted face. */
export function paintedLids(eyes: Group, lids: Group[]) {
  let closed = 0, wink = 0
  const poseLids = (open: number) => {
    const blink = clamp((1 - open) / 0.9)
    for (let i = 0; i < lids.length; i++) {
      const held = clamp(closed + (i === 0 ? wink : 0))
      const shut = held + blink * (1 - held)
      lids[i].visible = shut > 0.02
      lids[i].scale.y = Math.max(0.001, shut)
    }
  }
  bindLids(eyes, poseLids)
  return (p: ExpressionPose) => {
    closed = p.shut
    wink = p.wink
    poseLids(aperture(eyes))
  }
}

/** The adults have sculpted brows. Pivot each at its own centre and follow
 *  the receding forehead as it rises. */
export function sculptedBrows(head: Group, size: number) {
  const brows = ['brow_L', 'brow_R'].map(name => {
    const mesh = head.getObjectByName(name) as Mesh
    mesh.geometry.computeBoundingBox()
    const centre = mesh.geometry.boundingBox!.getCenter(new Vector3()).multiply(mesh.scale).add(mesh.position)
    return layer(mesh, centre)
  })
  return (p: ExpressionPose) => {
    for (let i = 0; i < 2; i++) {
      const up = size * (p.brow + p.ask * (i ? 1 : -0.28))
      const b = brows[i]
      b.set(0, 0, p.slope * (i ? -0.74 : 0.74))
      b.group.position.y += up
      b.group.position.z -= up * 0.28
    }
  }
}
