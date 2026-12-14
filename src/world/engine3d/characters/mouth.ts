// For the rig's ordinary smile and open grin. Trace the same skin as the eyes over the
// muzzle once. Draw both lips, the shadow inside and the tongue on that curved surface so
// the corners can lift, purse or turn down without leaving the cheeks in three-quarter view.
import { Mesh, MeshToonMaterial, Vector4, type Group } from 'three'
import type { Bag } from '../dispose'
import { toonGradient } from '../toon'
import { skin } from './eyes'
import type { ExpressionPose } from './expressions'

const lips = /* glsl */ `
  // In head radii. Both corners are round, even when the lips are pressed shut.
  vec2 point = (vUv - 0.5) * 0.76;
  float x = point.x / uMouth.x;
  float arch = uMouth.y * (min(1.0, x*x) - 0.49);
  float y = point.y - arch + uMouth.w;
  float rim = 0.019;
  float stroke = length(vec2(max(0.0, abs(point.x) - uMouth.x), y));
  vec2 radius = vec2(uMouth.x, uMouth.z) + rim;
  vec2 uvLip = vec2(point.x, y) / radius;
  float ellipse = (length(uvLip) - 1.0) * min(radius.x, radius.y) + rim;
  float d = mix(stroke, ellipse, smoothstep(0.0, 0.021, uMouth.z));
  float aa = clamp(fwidth(d) * 0.67, 0.003, 0.035);
  diffuseColor.a *= 1.0 - smoothstep(rim - aa, rim + aa, d);
  vec3 lip = vec3(0.089, 0.012, 0.029);
  vec3 inside = mix(vec3(0.29, 0.025, 0.065), vec3(0.07, 0.006, 0.022), smoothstep(-0.1, 0.07, y));
  float tongue = -0.1 * uMouth.z - 0.105 * x*x - y;
  inside = mix(inside, mix(vec3(1., 0.33, 0.43), vec3(0.86, 0.14, 0.22), smoothstep(0., 0.14, tongue)),
               smoothstep(-aa, aa, tongue) * smoothstep(0.018, 0.065, uMouth.z));
  diffuseColor.rgb = mix(lip, inside, (1.0 - smoothstep(-aa, aa, d)) * smoothstep(0., 0.025, uMouth.z));
`

export function expressiveMouth(head: Group, surface: Mesh, mouth: Group, talk: Group, R: number, style: 'smile' | 'pony' | 'grin', bag: Bag) {
  const open = style === 'grin'
  const { x, y } = mouth.position
  const geo = skin([surface.geometry], { x, y, b: R, reach: 0.38, yaw: 0 }, R * 0.007, false, mouth.position)
  const material = bag.add(new MeshToonMaterial({ gradientMap: toonGradient(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }))
  const shape = new Vector4()
  material.defines = { USE_UV: '' }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uMouth = { value: shape }
    shader.fragmentShader = 'uniform vec4 uMouth;\n' + shader.fragmentShader.replace('#include <map_fragment>', lips)
  }
  const mesh = new Mesh(bag.add(geo), material)
  mesh.position.copy(mouth.position)
  mesh.visible = false
  head.add(mesh)

  return (p: ExpressionPose, strength: number, voice: number, tone: number) => {
    // The original poses take over at rest. FaceLife sets the talking pose before we get here.
    mesh.visible = strength > 0.003
    if (!mesh.visible) {
      if (open) mouth.visible = true
      return
    }
    mouth.visible = talk.visible = false
    const rest = 1 - strength
    const width = p.width + rest * (open ? 0.215 : style === 'pony' ? 0.23 : 0.075)
    const curl = p.curl + rest * (open ? 0 : 0.075)
    const jaw = p.jaw + (open ? rest : 0)
    // An "oo" draws the corners in. An "ee" pulls them apart. Leave room for syllables in a big grin.
    const speaking = voice * (1.16 - 0.55 * tone)
    shape.set(width * (1 + (tone - 0.5) * 0.65 * voice), curl, 0.12 * (jaw + speaking * (1 - jaw * 0.55)), (style === 'smile' ? rest * 0.036 : 0) + 0.032 * speaking)
  }
}
