// Soft heads. A character's head is one solid piece of model, so a face used to be decals moving on a rigid ball. Here
// the head itself gives: cheeks bunch up under the eyes in a smile, the corners of the mouth pull the skin with them,
// the jaw drops, the brow ridge works, the nose scrunches, the ears turn, and all of it jiggles a little after a move.
//
// It's done in the vertex shader. Every mesh on the head gets its own copy of its material with one small function
// added, `flesh()`, which moves a point of the head (in head radii from the middle of the head, +z out of the face). The eyes,
// brows and lips are painted on skins laid on the head, so they run through the same function and never come loose.
//
import { Matrix4, Mesh, MeshToonMaterial, Vector3, Vector4, type Material, type Object3D } from 'three'
import type { Bag } from '../../dispose'
import { baseShader } from '../../look'
import type { Rig } from '../animal'
import type { FleshPlan } from './plans'

/** What the skin is doing now. Left is the viewer's left when the character faces us (-x), as in the rig. Distances
 *  are in head radii. */
export interface Skin {
  /** Each mouth corner: out to the side, up. */
  cornerL: [number, number]
  cornerR: [number, number]
  /** Each cheek raised toward its eye, and blown out. */
  cheekL: number
  cheekR: number
  puffL: number
  puffR: number
  /** The jaw down, the lips drawn together and forward, the nose scrunched up. */
  jaw: number
  pucker: number
  nose: number
  /** Each brow ridge up (or down). */
  browL: number
  browR: number
  /** Each ear: turned out and down (+) or up and in (-), radians. */
  earL: number
  earR: number
  /** The soft lower half trailing behind a move. */
  lag: Vector3
  /** 0..1 */
  blush: number
}

export const slack = (): Skin => ({
  cornerL: [0, 0], cornerR: [0, 0], cheekL: 0, cheekR: 0, puffL: 0, puffR: 0, jaw: 0, pucker: 0, nose: 0,
  browL: 0, browR: 0, earL: 0, earR: 0, lag: new Vector3(), blush: 0,
})

const PARS = /* glsl */ `
uniform mat4 uToFace;
uniform vec4 uCorners, uCheeks, uFeatures, uRidge, uLag;
uniform float uEar;
uniform vec4 uMouthAt, uEyeAt, uCheekAt, uEarAt, uEarSize;
varying float vBlush;
float hill( vec2 d, vec2 r ) { d /= r; return exp( - dot( d, d ) ); }
vec3 flesh( vec3 h ) {
  // Left and right are separate, and blend across the nose.
  float right = smoothstep( -0.14, 0.14, h.x );
  float ax = abs( h.x );
  float side = clamp( h.x / 0.16, -1.0, 1.0 );
  float front = smoothstep( uMouthAt.w - 0.3, uMouthAt.w + 0.3, h.z );
  vec3 out3 = normalize( vec3( h.x, 0.15, max( h.z, 0.0 ) + 0.35 ) );
  vec3 d = vec3( 0.0 );

  // The corners of the mouth take the skin round them along.
  vec2 corner = mix( uCorners.xy, uCorners.zw, right );
  float w = front * hill( vec2( ax - uMouthAt.x, h.y - uMouthAt.y ), vec2( uMouthAt.z * 1.15, uMouthAt.z ) ) * smoothstep( 0.0, uMouthAt.x, ax );
  d.x += side * corner.x * w;
  d.y += corner.y * w;

  // A cheek bunches up and out, over the lower lid.
  float raise = mix( uCheeks.x, uCheeks.y, right );
  float puff = mix( uCheeks.z, uCheeks.w, right );
  float bun = front * hill( vec2( ax - uCheekAt.x, h.y - uCheekAt.y ), uCheekAt.zw );
  d += raise * bun * ( out3 * 0.72 + vec3( 0.0, 0.62, 0.0 ) );
  d += puff * front * hill( vec2( ax - uCheekAt.x * 1.05, h.y - mix( uCheekAt.y, uMouthAt.y, 0.75 ) ), uCheekAt.zw * 1.12 ) * out3;

  // The jaw swings down and a touch back, and takes the chin with it.
  float below = smoothstep( uMouthAt.y + 0.03, uMouthAt.y - 0.42, h.y );
  float jaw = uFeatures.x * below * front * ( 1.0 - 0.55 * smoothstep( 0.45, 1.05, ax ) );
  d.y -= jaw;
  d.z -= 0.18 * jaw;

  // Lips drawn together and forward.
  float purse = uFeatures.y * front * hill( vec2( h.x, h.y - uMouthAt.y ), vec2( 0.42, 0.3 ) );
  d.x -= 0.5 * h.x * purse;
  d.z += 0.34 * purse;

  // The nose scrunches.
  float snout = front * hill( vec2( h.x, h.y - uFeatures.w ), vec2( 0.3, 0.2 ) );
  d.y += uFeatures.z * snout;
  d.x -= 0.6 * uFeatures.z * h.x * snout;

  // The ridge over each eye.
  d.y += mix( uRidge.x, uRidge.y, right ) * front * hill( vec2( ax - uEyeAt.x, h.y - uEyeAt.y ), vec2( 0.46, 0.27 ) ) * smoothstep( uEyeAt.z, uEyeAt.z - 0.22, h.y );

  // Soft things arrive late.
  d += uLag.xyz * front * smoothstep( 0.35, -0.5, h.y );
  vec3 p = h + d;

  // Each ear turns at its root.
  if ( uEar > 0.5 ) {
    vec3 e = vec3( ax, h.yz ) - uEarAt.xyz;
    float ear = smoothstep( 0.0, uEarSize.y, dot( e, normalize( vec3( uEarSize.z, uEarSize.w, 0.0 ) ) ) ) * smoothstep( uEarSize.x * 1.25, uEarSize.x * 0.85, length( e ) );
    float a = mix( uRidge.z, uRidge.w, right ) * ear;
    float c = cos( a ), s = sin( a );
    vec2 q = vec2( c * e.x + s * e.y, c * e.y - s * e.x );
    p.x += sign( h.x ) * ( q.x - e.x );
    p.y += q.y - e.y;
    p.z -= 0.35 * abs( sin( a ) ) * ear * uEarSize.x;
  }
  vBlush = uLag.w * front * hill( vec2( ax - uCheekAt.x * 1.08, h.y - uCheekAt.y + 0.06 ), vec2( 0.25, 0.17 ) );
  return p;
}
`

// A point and its normal: where two near neighbours land says which way the skin faces now.
const NORMAL = /* glsl */ `
#include <beginnormal_vertex>
vec3 fleshAt;
{
  mat3 turn = mat3( uToFace );
  vec3 h = ( uToFace * vec4( position, 1.0 ) ).xyz;
  vec3 n = normalize( turn * objectNormal );
  vec3 t = normalize( cross( abs( n.y ) < 0.9 ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 ), n ) );
  vec3 b = cross( n, t );
  vec3 p1 = flesh( h + 0.03 * t ), p2 = flesh( h + 0.03 * b );
  vec3 p = flesh( h );
  objectNormal = normalize( normalize( cross( p1 - p, p2 - p ) ) * turn );
  // (Back to the mesh's own space: a turn and one scale, so the transpose does it.)
  fleshAt = position + ( ( p - h ) * turn ) / dot( turn[0], turn[0] );
}
`

/** Glasses don't bend, but a big smile pushes them up. */
interface Rider {
  thing: Object3D
  y: number
  z: number
}

export interface Flesh {
  skin: Skin
  /** Hands this frame's skin to the shader. */
  update(): void
}

/** Makes a rig's head soft. Its meshes get materials of their own, so nobody else built from the same paint moves. */
export function soften(rig: Rig, plan: FleshPlan, bag: Bag): Flesh {
  const { R, headY } = rig.face
  const skin = slack()
  const toUnit = new Matrix4().makeScale(1 / R, 1 / R, 1 / R).multiply(new Matrix4().makeTranslation(0, -headY, 0))
  const shared = {
    uCorners: { value: new Vector4() },
    uCheeks: { value: new Vector4() },
    uFeatures: { value: new Vector4(0, 0, 0, plan.nose) },
    uRidge: { value: new Vector4() },
    uLag: { value: new Vector4() },
    uMouthAt: { value: new Vector4(plan.corner[0], plan.corner[1], plan.corner[2], plan.front) },
    uEyeAt: { value: new Vector4(plan.brow[0], plan.brow[1], plan.hat ?? 9, 0) },
    uCheekAt: { value: new Vector4(...plan.cheek) },
    uEarAt: { value: new Vector4(...(plan.ear?.at ?? [0, 0, 0]), 0) },
    uEarSize: { value: new Vector4(plan.ear?.reach ?? 0, plan.ear?.root ?? 0.1, ...(plan.ear?.along ?? [0, 1])) },
  }
  /** Pieces on pivots of their own (a jaw, a model's ears) move about the head: find them again every frame. */
  const loose: { mesh: Mesh; to: Matrix4 }[] = []
  const place = (mesh: Mesh, to: Matrix4) => {
    to.identity()
    for (let o: Object3D | null = mesh; o && o !== rig.head; o = o.parent) {
      o.updateMatrix()
      to.premultiply(o.matrix)
    }
    to.premultiply(toUnit)
  }
  const soft = (source: MeshToonMaterial, to: Matrix4, painted: boolean, ear: boolean) => {
    const { compile, key } = baseShader(source)
    const m = bag.add(source.clone())
    m.defines = { ...source.defines }
    m.onBeforeCompile = (shader, renderer) => {
      compile.call(m, shader, renderer)
      Object.assign(shader.uniforms, shared, { uToFace: { value: to }, uEar: { value: ear ? 1 : 0 } })
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\n' + PARS)
        .replace('#include <beginnormal_vertex>', NORMAL)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = fleshAt;')
      if (!painted) {
        shader.fragmentShader = shader.fragmentShader
          .replace('#include <common>', '#include <common>\nvarying float vBlush;')
          .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 0.45 + vec3( 0.52, 0.09, 0.12 ), min( 0.75, vBlush ) );')
      }
    }
    m.customProgramCacheKey = () => (painted ? 'flesh-paint|' : 'flesh|') + key
    return m
  }
  const cover = (mesh: Mesh) => {
    const to = new Matrix4()
    place(mesh, to)
    const ear = !!plan.ear && (plan.ear.on?.includes(mesh.name) ?? !mesh.name)
    const remake = (m: Material) => (m instanceof MeshToonMaterial ? soft(m, to, m.transparent, ear) : m)
    mesh.material = Array.isArray(mesh.material) ? mesh.material.map(remake) : remake(mesh.material)
    // The skin can come out of the box it was measured in.
    const { boundingSphere } = mesh.geometry
    if (!boundingSphere) mesh.geometry.computeBoundingSphere()
    if (mesh.parent !== rig.head) loose.push({ mesh, to })
  }
  const riders: Rider[] = []
  const found: Mesh[] = []
  rig.head.traverse((o) => {
    if (plan.stiff?.includes(o.name)) riders.push({ thing: o, y: o.position.y, z: o.position.z })
    if (!(o instanceof Mesh)) return
    for (let at: Object3D | null = o; at && at !== rig.head; at = at.parent) if (plan.stiff?.includes(at.name)) return
    found.push(o)
  })
  found.forEach(cover)
  return {
    skin,
    update() {
      const s = skin
      shared.uCorners.value.set(...s.cornerL, ...s.cornerR)
      shared.uCheeks.value.set(s.cheekL, s.cheekR, s.puffL, s.puffR)
      shared.uFeatures.value.set(s.jaw, s.pucker, s.nose, plan.nose)
      shared.uRidge.value.set(s.browL, s.browR, s.earL, s.earR)
      shared.uLag.value.set(s.lag.x, s.lag.y, s.lag.z, s.blush)
      for (const { mesh, to } of loose) place(mesh, to)
      const push = (s.cheekL + s.cheekR) / 2
      for (const { thing, y, z } of riders) {
        thing.position.y = y + R * (0.55 * push + 0.7 * s.nose)
        thing.position.z = z + R * 0.85 * push
      }
    },
  }
}
