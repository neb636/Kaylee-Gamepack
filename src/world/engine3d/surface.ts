// Real surfaces for the golden look (goldenLook.ts): grass that isn't one green, earth with pebbles in it, cracked mud,
// wood with its grain running along each plank, straw. The modelling kit (geo.ts) stays the same; a world that wants
// them builds with `surfaces(table)` instead of geo.ts's P, merge and solid, where the table says what each of its
// colors is made of:
//
//   const { P, merge, solid } = surfaces({ '#C08A5B': ['wood', '#B98252'], '#86CF78': ['grass', '#9CC95F'] })
//   const bench = solid(merge([P.rbox(0.9, 0.05, 0.14, 0.02, '#C08A5B', { at: [0, 0.4, 0] })]), bag)
//
// Each part remembers its own shape's coordinates (the `grain` attribute), so a plank's grain follows the plank however
// it's turned, and no two planks match. One shared material draws every kind, so a merged prop is still one draw call.
// In the daylight look `surfaces()` hands back geo.ts's own kit and the art's own colors: nothing changes there.
import { BufferAttribute, Color, DataTexture, LinearFilter, LinearMipmapLinearFilter, MeshToonMaterial, RepeatWrapping, RGBAFormat, UnsignedByteType, type BufferGeometry, type ColorRepresentation, type Group, type Mesh } from 'three'
import type { Bag } from './dispose'
import { bake, merge, P, placeMatrix, solid, type PartOpts } from './geo'
import { WIND } from './foliage'
import { GOLDEN } from './look'
import { hash } from './noise'
import { toonGradient } from './toon'

/** What a thing is made of. (`soft`: cloth, skin, paint: hardly any texture.) */
export const KINDS = ['', 'soft', 'wood', 'straw', 'earth', 'grass', 'mud'] as const
export type Kind = Exclude<(typeof KINDS)[number], ''>
/** Color in the code -> what it's made of, and its color in the golden look (none: the same). */
export type SurfaceTable = Record<string, [Kind, string?]>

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
/** One small repeating texture: big soft blots (R), fine grain (G), how far from the edge between two pebbles or mud
 *  plates (B, 0 = on the crack) and each plate's own number (A). Made once, shared by everything, kept for the visit. */
export function noiseTexture() {
  if (noise) return noise
  const N = 256
  const CELLS = 8
  const data = new Uint8Array(N * N * 4)
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const u = (x + 0.5) / N
      const v = (y + 0.5) / N
      const big = (tiled(u, v, 4, 1) + tiled(u, v, 8, 2) * 0.5 + tiled(u, v, 16, 3) * 0.25) / 1.75
      const fine = (tiled(u, v, 24, 4) + tiled(u, v, 48, 5) * 0.7 + tiled(u, v, 96, 6) * 0.5) / 2.2
      let d1 = 9
      let d2 = 9
      let own = 0
      const cx = Math.floor(u * CELLS)
      const cy = Math.floor(v * CELLS)
      for (let j = -1; j <= 1; j++)
        for (let i = -1; i <= 1; i++) {
          const wx = (cx + i + CELLS) % CELLS
          const wy = (cy + j + CELLS) % CELLS
          const d = Math.hypot(cx + i + 0.15 + 0.7 * hash(wx, wy, 7) - u * CELLS, cy + j + 0.15 + 0.7 * hash(wx, wy, 8) - v * CELLS)
          if (d < d1) {
            d2 = d1
            d1 = d
            own = hash(wx, wy, 9)
          } else if (d < d2) d2 = d
        }
      data.set([spread(big, 1.9) * 255, spread(fine, 1.8) * 255, Math.min(1, d2 - d1) * 255, own * 255], (y * N + x) * 4)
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
/** The toon material that reads each part's `grain`: one for every surface in the app. */
export function surfaceToon() {
  if (material) return material
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient() })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uBreeze = WIND
    sh.uniforms.tNoise = { value: noiseTexture() }
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute vec4 grain;\nvarying vec4 vGrain;\nvarying vec2 vGround;')
      .replace(
        '#include <project_vertex>',
        `#include <project_vertex>
        vGrain = grain;
        {
          vec3 at = ( modelMatrix * vec4( transformed, 1.0 ) ).xyz;
          vec3 wn = abs( mat3( modelMatrix ) * objectNormal );
          // (Floors are read from above, walls from the side they face.)
          vGround = wn.y > 0.6 ? at.xz : vec2( wn.x > wn.z ? at.z : at.x, at.y * 1.6 );
        }`,
      )
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', '#include <common>\nuniform sampler2D tNoise;\nuniform float uBreeze;\nvarying vec4 vGrain;\nvarying vec2 vGround;\nfloat surfaceBump = 0.0;')
      .replace(
        '#include <color_fragment>',
        `#include <color_fragment>
        {
          int kind = int( vGrain.w );
          float own = fract( vGrain.w );
          // Where to read the texture for this kind: a wide look and a close one.
          vec3 g = vGrain.xyz;
          float across = g.y + g.z;
          vec2 wide = vec2( g.x, across ) * 0.6 + own * 7.0;
          vec2 near = wide * 3.0;
          if ( kind == 2 ) { wide = vec2( g.x * 0.28 + own * 9.0, across * 1.5 + own * 5.0 ); near = vec2( g.x * 0.9 + own * 3.0, across * 5.5 ); }
          else if ( kind == 3 ) { wide = vec2( g.x * 0.5 + own * 9.0, across * 2.4 ); near = vec2( g.x * 0.8, across * 6.0 + own ); }
          else if ( kind == 4 ) { wide = vGround * 0.17; near = vGround * vec2( 0.62, 0.7 ); }
          else if ( kind == 5 ) { wide = vGround * 0.07; near = vGround * vec2( 0.85, 0.6 ); }
          else if ( kind == 6 ) { wide = vGround * 0.2; near = vGround * 0.42; }
          vec4 a = texture2D( tNoise, wide );
          vec4 b = texture2D( tNoise, near );
          vec3 c = diffuseColor.rgb;
          if ( kind == 2 ) {
            // Wood: long soft streaks, finer lines in them, every plank its own tone.
            c *= mix( 0.74, 1.2, a.r ) * mix( 0.86, 1.1, b.g ) * mix( 0.88, 1.12, own );
            c = mix( c, c * vec3( 1.06, 0.97, 0.86 ), a.g );
            surfaceBump = b.g * 0.003 + a.r * 0.004;
          } else if ( kind == 3 ) {
            // Straw: fine bright and dark stalks side by side.
            c *= mix( 0.72, 1.16, b.g ) * mix( 0.88, 1.1, a.r );
            surfaceBump = b.g * 0.016;
          } else if ( kind == 4 ) {
            // Earth: warm blots, grit, a pebble here and there.
            c *= mix( 0.84, 1.1, a.r ) * mix( 0.9, 1.08, b.g );
            float pebble = step( 0.84, b.a ) * smoothstep( 0.2, 0.42, b.b );
            c = mix( c, c * 0.35 + vec3( 0.42, 0.36, 0.33 ) * 0.9, pebble * 0.42 );
            surfaceBump = b.g * 0.012 + pebble * 0.01;
          } else if ( kind == 5 ) {
            // Grass: fresh, wet green patches drifting into deeper ones (Nan's rainy season), mottled with fine blades.
            c = mix( c * vec3( 0.72, 0.88, 0.76 ), c * vec3( 1.08, 1.07, 0.93 ), smoothstep( 0.22, 0.78, a.r * 0.7 + b.r * 0.3 ) );
            // Broad patches of cool cloud shadow move over the paddies as the rain passes.
            float opening = texture2D(tNoise, vGround * 0.026 + vec2(uBreeze * 0.004, 0.35)).r;
            c *= mix(vec3(0.42, 0.64, 0.82), vec3(1.30, 1.10, 0.88), smoothstep(0.28, 0.66, opening));
            c *= mix( 0.82, 1.14, b.g );
            surfaceBump = b.g * 0.022 + b.r * 0.03;
          } else if ( kind == 6 ) {
            // Dried mud: plates with cracks between them, some paler than others.
            float crack = 1.0 - smoothstep( 0.03, 0.13, b.b + ( b.g - 0.5 ) * 0.05 );
            c *= mix( 0.9, 1.08, b.a ) * mix( 0.9, 1.08, a.r ) * mix( 1.0, 0.56, crack );
            surfaceBump = smoothstep( 0.0, 0.3, b.b ) * 0.03 + b.g * 0.006;
          } else {
            c *= mix( 0.95, 1.04, a.r );
          }
          diffuseColor.rgb = c;
        }`,
      )
      .replace(
        '#include <normal_fragment_maps>',
        `#include <normal_fragment_maps>
        {
          // The light catches the surface's bumps (three.js's bump mapping, from the height worked out above).
          vec3 sx = dFdx( - vViewPosition );
          vec3 sy = dFdy( - vViewPosition );
          vec3 r1 = cross( sy, normal );
          vec3 r2 = cross( normal, sx );
          float det = dot( sx, r1 );
          vec3 grad = sign( det ) * ( dFdx( surfaceBump ) * r1 + dFdy( surfaceBump ) * r2 );
          normal = normalize( abs( det ) * normal - grad );
        }`,
      )
  }
  m.customProgramCacheKey = () => 'surface-toon'
  return (material = m)
}

// ---------------------------------------------------------------- the kit

let parts = 0
/** Marks a part (still lying at its own origin) with what it's made of, then places it. */
function mark(g: BufferGeometry, kind: Kind, long: 0 | 1 | 2, o: PartOpts = {}) {
  const p = g.attributes.position
  const own = (parts = (parts + 0.61803398875) % 1) * 0.98 + 0.01
  const w = KINDS.indexOf(kind) + own
  const a = new Float32Array(p.count * 4)
  for (let i = 0; i < p.count; i++) {
    const v = [p.getX(i), p.getY(i), p.getZ(i)]
    a.set([v[long], v[(long + 1) % 3], v[(long + 2) % 3], w], i * 4)
  }
  g.setAttribute('grain', new BufferAttribute(a, 4))
  return g.applyMatrix4(placeMatrix(o))
}

const longest = (w: number, h: number, d: number) => (w >= h && w >= d ? 0 : h >= d ? 1 : 2) as 0 | 1 | 2
const key = (c: ColorRepresentation) => `#${new Color(c).getHexString().toUpperCase()}`

/** geo.ts's P, bake, merge and solid, with each color made of what `table` says (the golden look only). */
export function surfaces(table: SurfaceTable) {
  if (!GOLDEN) return { P, bake, merge, solid }
  const known = new Map(Object.entries(table).map(([c, v]) => [key(c), v]))
  const of = (c: ColorRepresentation): [Kind, ColorRepresentation] => {
    const v = known.get(key(c))
    return v ? [v[0], v[1] ?? c] : ['soft', c]
  }
  const make = (c: ColorRepresentation, o: PartOpts | undefined, long: 0 | 1 | 2, f: (c: ColorRepresentation) => BufferGeometry) => {
    const [kind, color] = of(c)
    return mark(f(color), kind, long, o)
  }
  const S: typeof P = {
    box: (w, h, d, c, o) => make(c, o, longest(w, h, d), (k) => P.box(w, h, d, k)),
    rbox: (w, h, d, r, c, o) => make(c, o, longest(w, h, d), (k) => P.rbox(w, h, d, r, k)),
    cyl: (top, bottom, h, c, o, seg) => make(c, o, 1, (k) => P.cyl(top, bottom, h, k, {}, seg)),
    cone: (r, h, c, o, seg) => make(c, o, 1, (k) => P.cone(r, h, k, {}, seg)),
    sphere: (r, c, o, seg) => make(c, o, 0, (k) => P.sphere(r, k, {}, seg)),
    capsule: (r, len, c, o) => make(c, o, 1, (k) => P.capsule(r, len, k)),
    torus: (r, tube, c, o, arc) => make(c, o, 2, (k) => P.torus(r, tube, k, {}, arc)),
    prism: (pts, depth, c, o) => make(c, o, 0, (k) => P.prism(pts, depth, k)),
  }
  return {
    P: S,
    bake: ((g, c, o, indexed) => make(c, o, 0, (k) => bake(g, k, {}, indexed))) as typeof bake,
    merge: (list: BufferGeometry[]) => {
      // (A part made with geo.ts's own P, from a kit shared with other worlds, is soft.)
      if (list.some((g) => g.attributes.grain)) for (const g of list) if (!g.attributes.grain) mark(g, 'soft', 0)
      return merge(list)
    },
    solid: (geometry: BufferGeometry, bag: Bag, glows = true): Group => {
      const g = solid(geometry, bag, glows)
      if (geometry.attributes.grain) (g.children[0] as Mesh).material = surfaceToon()
      return g
    },
  }
}
