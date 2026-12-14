// What things are made of, for the scene polish (polish.ts): wood with its grain running along each plank, a little
// straw in thatch, grass that isn't one flat green. Quiet on purpose: a scene keeps its colors and its brightness.
//
// A place says what its colors are made of while it's open (`surfacesFor({ '#C08A5B': 'wood', '#86CF78': 'grass' })`),
// and the modelling kit (geo.ts) does the rest: every part baked in one of those colors remembers its own shape's
// coordinates (the `grain` attribute), so a plank's grain follows the plank however it's turned and no two planks
// match, and `solid()` draws a shape that has any with `surfaceToon()`. A shape built by hand (a hill) is marked with
// `surface(g, 'grass')`. With the polish off, or no table, nothing is added and nothing changes.
import { BufferAttribute, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshToonMaterial, RepeatWrapping, RGBAFormat, UnsignedByteType, type BufferGeometry } from 'three'
import { hash } from './noise'
import { polish } from './polish'
import { toonGradient } from './toon'

/** What a thing is made of. (Their order is the number the shader reads: 1, 2, 3.) */
const KINDS = ['wood', 'straw', 'grass'] as const
export type Kind = (typeof KINDS)[number]
/** Color in the code -> what it's made of. */
export type SurfaceTable = Record<string, Kind>

const hex = (c: Color) => c.getHex()
let table: Map<number, number> | null = null
const scratch = new Color()

/** The open place's colors and what they're made of (null when it closes). Its worlds are built while it's open. */
export function surfacesFor(t: SurfaceTable | null) {
  table = t && new Map(Object.entries(t).map(([c, kind]) => [hex(scratch.set(c)), KINDS.indexOf(kind) + 1]))
}

const wanted = (kind: number) => (kind === 3 ? polish('grass') : polish('grain'))
/** Are parts being marked right now? */
const marking = () => !!table && (polish('grain') || polish('grass'))

let parts = 0
/** Writes a shape's `grain`: its own coordinates, the long way first, and what it's made of with a number of its own. */
function mark(g: BufferGeometry, kind: number) {
  const p = g.attributes.position
  const a = new Float32Array(p.count * 4)
  if (kind) {
    g.computeBoundingBox()
    const b = g.boundingBox!
    const size = [b.max.x - b.min.x, b.max.y - b.min.y, b.max.z - b.min.z]
    const long = size[0] >= size[1] && size[0] >= size[2] ? 0 : size[1] >= size[2] ? 1 : 2
    const own = (parts = (parts + 0.61803398875) % 1) * 0.98 + 0.01
    for (let i = 0; i < p.count; i++) {
      const v = [p.getX(i), p.getY(i), p.getZ(i)]
      a.set([v[long], v[(long + 1) % 3], v[(long + 2) % 3], kind + own], i * 4)
    }
  }
  g.setAttribute('grain', new BufferAttribute(a, 4))
  return g
}

/** For geo.ts's `bake`: marks a part still lying at its own origin, by its color. Nothing with the polish off. */
export function grainByColor(g: BufferGeometry, c: Color) {
  if (!marking()) return
  const kind = table!.get(hex(c)) ?? 0
  mark(g, wanted(kind) ? kind : 0)
}

/** Marks a shape built by hand as made of `kind` (a hill of grass). Nothing with the polish off. */
export function surface(g: BufferGeometry, kind: Kind) {
  const k = KINDS.indexOf(kind) + 1
  return wanted(k) ? mark(g, k) : g
}

/** For geo.ts's `merge`: when some parts are marked, the others (built by hand) count as plain. */
export function evenGrain(list: BufferGeometry[]) {
  if (list.some((g) => g.attributes.grain)) for (const g of list) if (!g.attributes.grain) mark(g, 0)
}

// ---------------------------------------------------------------- the texture every surface is read from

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
/** One small repeating texture: big soft blots (R) and fine grain (G). Made once, shared, kept for the visit. A baked
 *  texture and not noise worked out per pixel, which cost most of a frame on the Great Wall. */
function noiseTexture() {
  if (noise) return noise
  const N = 256
  const data = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N
      const v = (y + 0.5) / N
      const big = (tiled(u, v, 4, 1) + tiled(u, v, 8, 2) * 0.5 + tiled(u, v, 16, 3) * 0.25) / 1.75
      const fine = (tiled(u, v, 24, 4) + tiled(u, v, 48, 5) * 0.7 + tiled(u, v, 96, 6) * 0.5) / 2.2
      data.set([spread(big, 1.9) * 255, spread(fine, 1.8) * 255, 0, 255], (y * N + x) * 4)
    }
  noise = new DataTexture(data, N, N, RGBAFormat, UnsignedByteType)
  noise.wrapS = noise.wrapT = RepeatWrapping
  noise.magFilter = LinearFilter
  noise.minFilter = LinearMipmapLinearFilter
  noise.generateMipmaps = true
  noise.anisotropy = 4
  noise.needsUpdate = true
  return noise
}

// ---------------------------------------------------------------- the material

let material: MeshToonMaterial | null = null
/** The toon material that reads each part's `grain`: one for every marked shape in the app. Where to read the texture
 *  is worked out per corner; a pixel only reads it twice and tints its color. */
export function surfaceToon() {
  if (material) return material
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.tGrain = { value: noiseTexture() }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 grain;\nvarying vec4 vGrainUv;\nvarying vec3 vGrainOf;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        {
          float kind = floor( grain.w );
          float own = fract( grain.w );
          float across = grain.y + grain.z;
          // Where this kind reads the texture: a wide look (xy) and a close one (zw).
          vec4 uv = vec4( 0.0 );
          float up = 1.0;
          if ( kind == 1.0 ) uv = vec4( grain.x * 0.28 + own * 9.0, across * 1.5 + own * 5.0, grain.x * 0.9 + own * 3.0, across * 5.5 );
          else if ( kind == 2.0 ) uv = vec4( grain.x * 0.5 + own * 9.0, across * 2.4, grain.x * 0.8, across * 6.0 + own );
          else if ( kind == 3.0 ) {
            // Grass is read from above, wherever the ground is, and only shows on faces that look up.
            vec4 at = vec4( transformed, 1.0 );
            vec3 n = objectNormal;
            #ifdef USE_INSTANCING
              at = instanceMatrix * at;
              n = mat3( instanceMatrix ) * n;
            #endif
            at = modelMatrix * at;
            uv = vec4( at.xz * 0.07, at.xz * vec2( 0.85, 0.6 ) );
            up = smoothstep( 0.5, 0.9, normalize( mat3( modelMatrix ) * n ).y );
          }
          vGrainUv = uv;
          vGrainOf = vec3( kind, own, up );
        }`,
      )
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tGrain;\nvarying vec4 vGrainUv;\nvarying vec3 vGrainOf;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          vec2 wide = texture2D( tGrain, vGrainUv.xy ).rg;
          vec2 near = texture2D( tGrain, vGrainUv.zw ).rg;
          float kind = vGrainOf.x;
          vec3 c = diffuseColor.rgb;
          if ( kind > 2.5 ) {
            // Grass: soft deeper and lighter patches drifting into each other, a fine mottle of blades. Its own green.
            float drift = smoothstep( 0.22, 0.78, wide.r * 0.7 + near.r * 0.3 );
            vec3 g = mix( c * vec3( 0.925, 0.965, 0.93 ), c * vec3( 1.07, 1.045, 1.0 ), drift ) * mix( 0.94, 1.06, near.g );
            c = mix( c, g, vGrainOf.z );
          } else if ( kind > 1.5 ) {
            // Straw: fine bright and dark stalks side by side.
            c *= mix( 0.87, 1.12, near.g ) * mix( 0.95, 1.05, wide.r );
          } else if ( kind > 0.5 ) {
            // Wood: long soft streaks, finer lines in them, every plank its own tone.
            c *= mix( 0.84, 1.17, wide.r ) * mix( 0.93, 1.07, near.g ) * mix( 0.92, 1.1, vGrainOf.y );
            c = mix( c, c * vec3( 1.06, 0.99, 0.9 ), wide.g );
          }
          diffuseColor.rgb = c;
        }`,
      )
  }
  m.customProgramCacheKey = () => 'surface-toon'
  return (material = m)
}
