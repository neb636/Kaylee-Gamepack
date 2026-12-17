// Trace the acting surface in the GLB's original coordinates, then put it
// back under the toy's own neck pivot. The domes, dimples, glasses and hair
// still occlude it from the side, and no clone edits the shared model.
import { Vector3, type Group, type Mesh, type MeshToonMaterial } from 'three'
import { baseShader } from '../../../engine3d/look'
import type { Bag } from '../../../engine3d/dispose'
import { addEyes, EYE, type EyeLook } from '../../../engine3d/characters/eyes'
import type { ExpressionPose } from '../../../engine3d/characters/expressions'
import { layer } from '../../../engine3d/characters/talking'

// The old eyes, lashes and the little unicorn's smile are baked into
// the atlas. Tint just that ink with the local fur colour. This also
// covers the backs of the sculpted lashes in profile, where a decal
// alone can't hide them. Keep the wardrobe's colour shader intact.
export function facePaint(mesh: Mesh, child: boolean, bag: Bag) {
  const coats = new Map<MeshToonMaterial, MeshToonMaterial>()
  const paint = (source: MeshToonMaterial) => {
    let skin = coats.get(source)
    if (!skin) {
      skin = bag.add(source.clone())
      const { key, compile } = baseShader(source)
      skin.customProgramCacheKey = () => key + '-model-face-' + child
      skin.onBeforeCompile = (shader, renderer) => {
        compile.call(source, shader, renderer)
        shader.vertexShader = 'varying vec3 vFace;\n' + shader.vertexShader
          .replace('#include <begin_vertex>', '#include <begin_vertex>\n vFace = position;')
          .replace('#include <beginnormal_vertex>', /* glsl */ `
            #include <beginnormal_vertex>
            // Soften the grooves left by the original lashes and smile.
            vec2 q = vec2(abs(position.x), position.y);
            if (position.z > 0.12) {
              float d = ${child ? `min(length((q - vec2(0.114, 0.592)) / vec2(0.055, 0.054)),
                                     length((q - vec2(0., 0.531)) / vec2(0.04, 0.021)))` :
                        `length((q - vec2(0.08, 0.67)) / vec2(0.047, 0.043))`};
              vec3 outward = normalize(vec3(position.x, position.y - ${child ? '0.6' : '0.68'}, 0.21));
              objectNormal = mix(outward, objectNormal, smoothstep(1.0, 1.28, d));
            }
          `)
        shader.fragmentShader = 'varying vec3 vFace;\n' + shader.fragmentShader.replace('#include <color_fragment>', /* glsl */ `
          #include <color_fragment>
          vec2 q = vec2(abs(vFace.x), vFace.y);
          if (vFace.z > 0.12) {
            ${child ? `
            vec2 eye = (q - vec2(0.114, 0.592)) / vec2(0.055, 0.054);
            vec2 lip = (q - vec2(0., 0.531)) / vec2(0.04, 0.021);
            float cover = min(length(eye), length(lip));
            vec3 cream = vec3(1., 0.81, 0.755);
            ` : `
            vec2 eye = (q - vec2(0.08, 0.67)) / vec2(0.047, 0.043);
            float cover = length(eye);
            vec3 cream = vec3(0.975, 0.615, 0.396);
            `}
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

export function modelEyes(head: Group, eyes: Group, surfaces: Mesh[], look: EyeLook,
  fit: { x: number; y: number; z: number; radius: number; yaw: number; head: number; scale: number; depth: number }, bag: Bag) {
  const { x, y, z, radius, yaw, scale } = fit
  eyes.position.set(0, y, z)
  const brows = addEyes(eyes, look, surfaces.map(m => m.geometry), {
    x, y, R: fit.head, size: radius / EYE.scale, yaw: x => Math.sign(x) * yaw, lift: 0.0014,
  }, bag)
  eyes.position.multiplyScalar(scale).sub(head.position)
  // Fill the recessed socket with a shallow convex lens. Using the
  // normals of the sculpted lashes here would leave a ghost of the open
  // eye on the closed lid. Stay inside the rims of the glasses.
  for (const piece of eyes.children) {
    const geometry = (piece as Mesh).geometry
    const pos = geometry.attributes.position
    const point = new Vector3()
    const forward = new Vector3(Math.sin(yaw), 0, Math.cos(yaw))
    for (let i = 0; i < pos.count; i++) {
      point.fromBufferAttribute(pos, i)
      const sign = Math.sign(point.x)
      const dx = Math.abs(point.x) - x
      const depth = dx * forward.x + point.z * forward.z
      const u = dx * forward.z - point.z * forward.x
      const cap = fit.depth - 2.95 * u * u - 1.81 * point.y * point.y
      const h = Math.max(0, cap - depth)
      pos.setXYZ(i, point.x + sign * h * forward.x, point.y, point.z + h * forward.z)
    }
    geometry.scale(scale, scale, scale)
    geometry.computeVertexNormals()
    geometry.computeBoundingSphere()
  }
  if (brows) {
    brows.position.copy(eyes.position)
    brows.scale.setScalar(scale)
    head.add(brows)
  }
  eyes.userData.eyeBox = { size: radius * scale, x: x * scale, z: (fit.depth + 0.003) * scale }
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
