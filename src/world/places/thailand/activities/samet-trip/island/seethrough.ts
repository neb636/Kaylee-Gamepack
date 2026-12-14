// See-through for an open world: whatever stands between the camera and Kaylee (a palm's crown, the forest on the
// hill behind the beach, the pier's shelter) opens in a clean round hole around her, with a thin soft rim, so she never
// disappears behind the scenery. The island's own toon material is swapped for this one (the ground and the characters
// keep theirs, so the family never melts); island.ts moves `eye` and `focus` every frame.
//
// The hole is a cone from the lens to her: every point on one pixel's line of sight gets the same cut, so a crown's
// near side and its far side go together. (A hole that left a fifth of each crown as a screen-door dither made the trees
// banded and the family look ghosted.)
import { Mesh, MeshToonMaterial, Vector3, type Material, type Object3D } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { toon, toonGradient } from '../../../../../engine3d/toon'
import { lookMaterial } from './look'

/** Shared by its materials: the camera, what it looks at, and the hole's radius around her (m). */
export const SEE = { uEye: { value: new Vector3() }, uFocus: { value: new Vector3() }, uSeeR: { value: 1.7 } }

const pars = /* glsl */ `
  uniform vec3 uEye;
  uniform vec3 uFocus;
  uniform float uSeeR;
  varying vec3 vSeeW;
  // An ordered (Bayer) dither, for the thin rim only.
  float seeB2(vec2 a) { a = floor(a); return fract(dot(a, vec2(0.5, a.y * 0.75))); }
  float seeB4(vec2 a) { return seeB2(0.5 * a) * 0.25 + seeB2(a); }
  // How much of this point is cut (0..1).
  float seeCut() {
    vec3 v = vSeeW - uEye;
    // Right in front of the lens (a crown the camera passes through): gone, so it never looks into a shape.
    float near = 1.0 - smoothstep(3.8, 4.6, length(v));
    vec3 d = uFocus - uEye;
    float L = length(d);
    vec3 dir = d / max(L, 1e-3);
    float t = dot(v, dir);
    if (t <= 0.0) return near;
    // Off the line of sight, as meters at her distance: the same for every point along one pixel's ray.
    float r = length(v - dir * t) * L / max(t, 0.5);
    float R = uSeeR * 1.3;
    float k = (1.0 - smoothstep(R * 0.8, R, r)) * smoothstep(0.0, 0.6, L - 0.9 - t);
    return max(k, near);
  }
`
// The toon: a clean hole, dithered only across its thin rim.
const cutToon = /* glsl */ `
  {
    float k = seeCut();
    if (k > 0.98 || (k > 0.0 && seeB4(gl_FragCoord.xy) < k)) discard;
  }
`

/** Each world's own see-through materials (in its bag, freed with it: a cache shared by every world would hand the
 *  next one materials an earlier world had disposed). */
const perBag = new WeakMap<Bag, Map<boolean, Material>>()
const mine = (bag: Bag) => {
  let c = perBag.get(bag)
  if (!c) perBag.set(bag, (c = new Map()))
  return c
}

/** The island's vertex-color toon material, see-through (with the look's cloud shadows; `sway`: the plants'). */
export function seeToon(bag: Bag, sway = false) {
  const cache = mine(bag)
  const had = cache.get(sway)
  if (had) return had
  const m = new MeshToonMaterial({ color: '#ffffff', vertexColors: true, gradientMap: toonGradient() })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, SEE)
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSeeW;').replace('#include <project_vertex>', '#include <project_vertex>\nvSeeW = (modelMatrix * vec4(transformed, 1.0)).xyz;')
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${pars}`).replace('void main() {', `void main() {\n${cutToon}`)
  }
  m.customProgramCacheKey = () => 'samet-see2'
  const out = lookMaterial(bag, { plants: sway, base: m })
  cache.set(sway, out)
  return out
}

/** Swaps the shared toon material under `root` for the see-through one (except `keep`). */
export function makeSeeThrough(root: Object3D, bag: Bag, keep: Set<Object3D>) {
  const plain = toon('#ffffff', true)
  root.traverse((o) => {
    if (!(o instanceof Mesh) || keep.has(o)) return
    if (o.userData.sway) o.material = seeToon(bag, true)
    else if (o.material === plain) o.material = seeToon(bag)
  })
}
