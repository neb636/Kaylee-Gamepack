// A little texture on flat colors, in every 3D world, with nothing for a world to do:
//
//   - Wood: geo.ts marks a brown plank, post or beam with the way it runs (`woodGrain`), and the shader draws faint
//     streaks along it, each part in its own slightly different tone.
//   - Ground: grass, earth and sand seen from above get soft lighter and darker patches and a fine speckle, so a lawn
//     or a map's land isn't one flat green.
//
// Both are quiet on purpose (a few percent of brightness, the average unchanged): they break up flatness without
// changing a scene's colors. look.ts adds the shader to every toon material; the numbers are in SURFACE.
import { BufferAttribute, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, RepeatWrapping, RGBAFormat, UnsignedByteType, type BufferGeometry, type ColorRepresentation } from 'three'
import { hash } from './noise'

export const SURFACE = {
  /** How strong the streaks along a wooden part are (0 = none). */
  wood: 0.11,
  /** How far apart two planks' tones can be. */
  plank: 0.09,
  /** How strong the ground's big soft patches are. */
  patches: 0.16,
  /** How strong the ground's fine speckle is. */
  speckle: 0.08,
}

/** Smooth noise that repeats every `n` cells, at (u, v) in 0..1. */
function tiled(u: number, v: number, n: number, seed: number) {
  const x = u * n
  const y = v * n
  const ix = Math.floor(x)
  const iy = Math.floor(y)
  const fx = x - ix
  const fy = y - iy
  const ux = fx * fx * (3 - 2 * fx)
  const uy = fy * fy * (3 - 2 * fy)
  const at = (i: number, j: number) => hash((i + n) % n, (j + n) % n, seed)
  const a = at(ix, iy)
  const b = at(ix + 1, iy)
  const c = at(ix, iy + 1)
  const d = at(ix + 1, iy + 1)
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy
}
const spread = (v: number, k: number) => Math.min(1, Math.max(0, (v - 0.5) * k + 0.5))

let noise: DataTexture | null = null
/** One small repeating texture, made once and kept: big soft blots (R) and fine grain (G), both averaging 0.5. */
export function surfaceNoise() {
  if (noise) return noise
  const N = 128
  const data = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N
      const v = (y + 0.5) / N
      const big = (tiled(u, v, 4, 1) + tiled(u, v, 8, 2) * 0.5 + tiled(u, v, 16, 3) * 0.25) / 1.75
      const fine = (tiled(u, v, 16, 4) + tiled(u, v, 32, 5) * 0.7 + tiled(u, v, 64, 6) * 0.5) / 2.2
      data.set([spread(big, 1.9) * 255, spread(fine, 1.8) * 255, 0, 255], (y * N + x) * 4)
    }
  noise = new DataTexture(data, N, N, RGBAFormat, UnsignedByteType)
  noise.wrapS = noise.wrapT = RepeatWrapping
  noise.magFilter = LinearFilter
  noise.minFilter = LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.needsUpdate = true
  return noise
}

// ---------------------------------------------------------------- which parts are wood

const probe = new Color()
const hsl = { h: 0, s: 0, l: 0 }
/** Is this a wood brown? (Not skin, peach, orange paint or gold: those are lighter or brighter.) */
export function woody(c: ColorRepresentation) {
  probe.set(c).getHSL(hsl)
  const max = hsl.l + hsl.s * Math.min(hsl.l, 1 - hsl.l)
  const sat = max ? (2 * (max - hsl.l)) / max : 0
  const hue = hsl.h * 360
  return hue >= 14 && hue <= 44 && sat >= 0.3 && sat <= 0.78 && max >= 0.3 && max <= 0.86
}

let parts = 0
/**
 * Marks a part, still lying at its own origin, as wood running along `axis` (0 x, 1 y, 2 z). It is kept in the
 * `tangent` attribute, the one direction three.js turns along with the part when it is placed, with each part's own
 * number in w (0.2..0.8; a real tangent has ±1 there, and a part with no attribute reads 1: neither is wood).
 */
export function woodGrain(g: BufferGeometry, axis: 0 | 1 | 2) {
  const n = g.attributes.position.count
  const own = Math.round((0.2 + 0.6 * (parts = (parts + 0.61803398875) % 1)) * 127)
  const a = new Int8Array(n * 4)
  for (let i = 0; i < n; i++) {
    a[i * 4 + axis] = 127
    a[i * 4 + 3] = own
  }
  g.setAttribute('tangent', new BufferAttribute(a, 4, true))
  return g
}

/** Not wood after all (a character's brown arm). */
export function noGrain<T extends BufferGeometry>(g: T) {
  g.deleteAttribute('tangent')
  return g
}

/** So parts with and without grain merge: the ones without get an empty one. */
export function matchGrain(list: BufferGeometry[]) {
  if (!list.some((g) => g.attributes.tangent)) return
  for (const g of list) {
    if (g.attributes.tangent) continue
    const a = new Int8Array(g.attributes.position.count * 4)
    for (let i = 3; i < a.length; i += 4) a[i] = 127
    g.setAttribute('tangent', new BufferAttribute(a, 4, true))
  }
}

// ---------------------------------------------------------------- the shader (added by look.ts)

export const surfaceVertexPars = /* glsl */ `
#ifndef USE_TANGENT
  attribute vec4 tangent;
#endif
varying vec4 vGrain;
varying vec3 vGrainAt;
varying vec3 vGround;
`
/** Goes last in main(), after three.js has made `transformed` and `objectNormal`. */
export const surfaceVertex = /* glsl */ `
  {
    vGrain = tangent;
    vGrainAt = position;
    mat4 toWorld = modelMatrix;
    #ifdef USE_INSTANCING
      toWorld = modelMatrix * instanceMatrix;
    #endif
    vGround = vec3((toWorld * vec4(transformed, 1.0)).xz, normalize(mat3(toWorld) * objectNormal).y);
  }
`
export const surfaceFragmentPars = /* glsl */ `
uniform sampler2D tSurface;
uniform vec4 uSurface;
uniform float uSurfaceScale;
varying vec4 vGrain;
varying vec3 vGrainAt;
varying vec3 vGround;
`
/** Goes after the color is known and before the light: changes `diffuseColor`. */
export const surfaceFragment = /* glsl */ `
  #ifndef USE_MAP
  {
    vec3 c = diffuseColor.rgb;
    float own = vGrain.w;
    float wood = step(0.1, own) * step(own, 0.9) * step(0.5, dot(vGrain.xyz, vGrain.xyz));
    // Wood is read along the part (stretched), the ground from above.
    vec3 dir = normalize(vGrain.xyz + vec3(1e-4));
    float along = dot(vGrainAt, dir);
    vec3 off = vGrainAt - dir * along;
    vec2 grainAt = vec2(along * 0.11 + own * 7.0, dot(off, vec3(1.0, 1.31, 0.83)) * 1.6 + own * 3.0);
    vec2 groundAt = vGround.xy * uSurfaceScale;
    vec4 wide = texture2D(tSurface, mix(groundAt * 0.19, grainAt * 0.31, wood));
    vec4 fine = texture2D(tSurface, mix(groundAt * 0.43, grainAt, wood));
    // Ground: greens, browns and sand seen from above (blue is the weakest channel, and it isn't red or near white).
    float low = min(c.r, c.g);
    float high = max(c.r, c.g);
    float earthy = step(c.b, low) * smoothstep(0.12, 0.3, (high - c.b) / max(high, 0.001)) * smoothstep(0.25, 0.4, c.g / max(c.r, 0.001));
    float ground = (1.0 - wood) * earthy * smoothstep(0.75, 0.95, vGround.z);
    float patches = (wide.r - 0.5) * uSurface.z;
    c *= 1.0 + ground * (patches + (fine.g - 0.5) * uSurface.w);
    // (Lighter patches lean a little yellow, darker ones a little blue, like sun on a lawn.)
    c.r *= 1.0 + ground * patches * 0.6;
    c *= 1.0 + wood * ((fine.g - 0.5) * uSurface.x + (wide.r - 0.5) * uSurface.x * 0.6 + (own - 0.5) / 0.6 * uSurface.y);
    diffuseColor.rgb = c;
  }
  #endif
`
