// Wild trees: crowns made of painted sprays of leaves, for forests that should look like the real thing (Nan's). A spray
// is a whole twig of leaves painted on one bent card of four triangles, so a tree has thousands of leaves for fewer
// triangles than a ball of paper leaves (foliage.ts) needs for hundreds. A crown is many separate clumps of sprays on
// branches, with dark gaps between them and light on their tops, not one round shape.
//
// The painting holds no color: how light each leaf is and where it's cut out. The world's sun, the plant's own green and
// `LEAF_RAMP` color it, the same near by and on its far card (impostor.ts).
import { BufferAttribute, BufferGeometry, DataTexture, DoubleSide, LinearFilter, LinearMipmapLinearFilter, MeshToonMaterial, RGBAFormat, Vector3, type Texture } from 'three'
import { leafToon } from './foliage'
import { rng } from './noise'
import type { V3 } from './plants'
import { toonGradient } from './toon'

/** The four paintings: feathery fronds of tiny leaflets, whorls of long glossy leaves, big round leaves, small ones. */
export type SprayKind = 'feather' | 'glossy' | 'round' | 'small'
const CELL: Record<SprayKind, [number, number]> = { feather: [0, 0], glossy: [1, 0], round: [0, 1], small: [1, 1] }
/** Each painting's side in pixels: the picture is two by two of them. */
const PX = 512
/** A spot in the picture that's solid, for wood. */
const SOLID: [number, number] = [2.5 / (PX * 2), 2.5 / (PX * 2)]

let painted: DataTexture | null = null
/** The picture of sprays: red is how light a leaf is (half of it), green how yellow,
 *  alpha the cut-out. Each grows from the bottom middle up. */
export function sprayPicture(): Texture {
  if (painted) return painted
  // (The collision checks build the forest without a browser to paint in.)
  if (typeof document === 'undefined') return (painted = new DataTexture(new Uint8Array([128, 128, 0, 255]), 1, 1))
  const size = PX * 2
  const canvas = () => {
    const c = document.createElement('canvas')
    c.width = c.height = size
    return c.getContext('2d', { willReadFrequently: true })!
  }
  const light = canvas()
  const cut = canvas()
  // (Round the leaves, a middling leaf: no pale edges when it's shrunk.)
  light.fillStyle = 'rgb(105,128,0)'
  light.fillRect(0, 0, size, size)
  const both = (f: (c: CanvasRenderingContext2D) => void) => [light, cut].forEach(f)
  const byte = (k: number) => Math.round(Math.min(1, Math.max(0, k)) * 255)
  const gray = (k: number, hue = 0.5) => `rgb(${byte(k)},${byte(hue)},0)`
  const hues = rng(99)
  /** One leaf from (x, y), pointing `a` (0 = up): its far half darker, a pale rib. `fat`: where it's widest. */
  const leaf = (x: number, y: number, a: number, len: number, wide: number, k: number, fat = 0.4) => {
    // (A few are young and yellow-green, a few old and bluish.)
    const hue = 0.5 + (hues() - 0.5) * (hues() < 0.25 ? 1 : 0.4)
    both((c) => {
      c.save()
      c.translate(x, y)
      c.rotate(a)
      for (const s of [-1, 1]) {
        c.beginPath()
        c.moveTo(0, 0)
        c.bezierCurveTo(s * wide * 0.75, -len * fat * 0.35, s * wide * 0.62, -len * (fat + 0.32), 0, -len)
        c.closePath()
        c.fillStyle = c === cut ? '#fff' : gray(k * (s < 0 ? 1 : 0.74), hue)
        c.fill()
      }
      if (c === light && wide > 9) {
        c.strokeStyle = gray(k * 1.22, hue)
        c.lineWidth = Math.max(1.2, wide * 0.05)
        c.beginPath()
        c.moveTo(0, 0)
        c.lineTo(0, -len * 0.94)
        if (wide > 50) c.globalAlpha = 0.45
        if (wide > 50) for (let v = 1; v < 6; v++) for (const s of [-1, 1]) {
          c.moveTo(0, -len * v * 0.14)
          c.lineTo(s * wide * 0.4, -len * (v * 0.14 + 0.16))
        }
        c.stroke()
      }
      c.restore()
    })
  }
  const twig = (pts: [number, number][], w: number) =>
    both((c) => {
      c.strokeStyle = c === cut ? '#fff' : gray(0.3)
      c.lineWidth = w
      c.lineCap = 'round'
      c.beginPath()
      pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)))
      c.stroke()
    })
  const at = (kind: SprayKind, f: (rand: () => number) => void) => {
    const [cx, cy] = CELL[kind]
    both((c) => {
      c.save()
      c.beginPath()
      c.rect(cx * PX + 6, cy * PX + 6, PX - 12, PX - 12)
      c.clip()
      c.translate(cx * PX + PX / 2, cy * PX + PX - 8)
    })
    f(rng(cx * 7 + cy * 13 + 5))
    both((c) => c.restore())
  }

  at('feather', (rand) => {
    // Fronds off a twig, each a rib with pairs of little leaves, hanging a little at their ends.
    twig([[0, 0], [4, -200], [-4, -330]], 4)
    const N = 11
    for (let i = 0; i < N; i++) {
      const t = i / (N - 1)
      const side = i === N - 1 ? 0 : i % 2 ? 1 : -1
      const k = 0.2 + t * 0.3 + rand() * 0.4
      let a = side * (1.5 - t * 0.85) + (rand() - 0.5) * 0.3
      let x = 0
      let y = -12 - t * 320
      const n = 17
      const L = (i === N - 1 ? 145 : 235 - Math.abs(t - 0.35) * 130) / n
      const rib: [number, number][] = [[x, y]]
      const leaves: [number, number, number, number][] = []
      for (let j = 0; j < n; j++) {
        x += Math.sin(a) * L
        y -= Math.cos(a) * L
        a += side * 0.05
        rib.push([x, y])
        const len = 31 * Math.sin(Math.PI * (0.22 + (j / n) * 0.66))
        for (const s of [-1, 1]) leaves.push([x, y, a + s * (1.15 - (j / n) * 0.4), len])
      }
      twig(rib, 2)
      for (const [lx, ly, la, len] of leaves) leaf(lx, ly, la, len, 13, k * (0.8 + rand() * 0.4), 0.5)
    }
  })
  at('glossy', (rand) => {
    // Twigs ending in whorls of long leaves, the back ones dark.
    const ends: [number, number, number][] = [[-105, -95, 0.3], [115, -110, 0.32], [-165, -190, 0.4], [165, -215, 0.42], [-20, -170, 0.36], [-85, -270, 0.5], [85, -300, 0.54], [-145, -345, 0.6], [150, -365, 0.62], [0, -385, 0.72]]
    for (const [x, y, k] of ends) {
      twig([[0, 0], [x * 0.35, y * 0.55], [x, y]], 4)
      for (let ring = 0; ring < 2; ring++) {
        const n = ring ? 6 : 8
        for (let i = 0; i < n; i++) {
          const a = (i / n) * Math.PI * 2 + rand() * 0.5 + ring * 0.4
          leaf(x, y, a, (ring ? 62 : 94) * (0.8 + rand() * 0.4), 27, k * (ring ? 1.3 : 0.8) * (0.8 + rand() * 0.4) * (1 + Math.cos(a) * 0.15), 0.5)
        }
      }
    }
  })
  at('round', (rand) => {
    // Big leaves on long stalks, no two level, sky between them.
    twig([[0, 0], [10, -200], [-10, -370]], 6)
    const n = 21
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      const out = (i % 2 ? 1 : -1) * (1 - t * 0.72) * (40 + rand() * 90)
      const y = -25 - t * 350 + rand() * 24
      const a = (i % 2 ? 1 : -1) * (1.75 - t * 1.45) + (rand() - 0.5) * 0.7
      twig([[0, y + 30], [out, y]], 3)
      leaf(out, y, a, 104 * (0.75 + rand() * 0.45), 84, 0.28 + t * 0.34 + rand() * 0.24, 0.3)
    }
  })
  at('small', (rand) => {
    for (let b = 0; b < 13; b++) {
      const t0 = b / 12
      const a = b === 12 ? 0 : (b % 2 ? 1 : -1) * (1.45 - t0 * 1.05)
      const y0 = -8 - t0 * 250
      const L = 225 - t0 * 40
      twig([[0, 0], [0, y0], [Math.sin(a) * L, y0 - Math.cos(a) * L]], 2.5)
      for (let j = 0; j < 26; j++) {
        const t = 0.1 + (j / 26) * 0.92
        leaf(Math.sin(a) * L * t + (rand() - 0.5) * 20, y0 - Math.cos(a) * L * t + (rand() - 0.5) * 20, a + (j % 2 ? 1 : -1) * (1.05 - t * 0.5) + (rand() - 0.5) * 0.7, 38 * (0.75 + rand() * 0.5), 24, 0.24 + t0 * 0.3 + rand() * 0.34, 0.45)
      }
    }
  })

  // (Canvases start at the top, textures at the bottom. The solid spot is in a corner no painting reaches.)
  const L = light.getImageData(0, 0, size, size).data
  const A = cut.getImageData(0, 0, size, size).data
  const out = new Uint8Array(size * size * 4)
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      const from = ((size - 1 - y) * size + x) * 4
      const to = (y * size + x) * 4
      const solid = x < 5 && y < 5
      out[to] = solid ? 128 : L[from]
      out[to + 1] = solid ? 128 : L[from + 1]
      out[to + 3] = solid ? 255 : A[from + 3]
    }
  const t = new DataTexture(out, size, size, RGBAFormat)
  t.magFilter = LinearFilter
  t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true
  t.anisotropy = 4
  t.needsUpdate = true
  return (painted = t)
}

/** Shader: a leaf's color from how light it is: deep and cool in the shade, fresh yellow-green where the sky reaches. */
export const LEAF_RAMP = /* glsl */ `
vec3 leafRamp( float s ) {
  float k = smoothstep( 0.2, 1.15, s );
  return s * vec3( mix( 0.58, 1.02, k ), mix( 0.84, 1.1, k ), mix( 0.9, 0.72, k ) );
}`
/** Shader: the spray's cut-out, kept as full as it is close up when it's small on screen (shrinking thins it out). */
export const SPRAY_CUT = /* glsl */ `
float sprayCut( float a, vec2 at ) {
  vec2 px = fwidth( at ) * ${(PX * 2).toFixed(1)};
  return min( 1.0, a * ( 1.0 + 0.06 * max( 0.0, log2( max( max( px.x, px.y ), 1e-4 ) ) ) ) );
}`

/** A material for `Sprays`. `key` and `more`: what else its shader does (fading into a card, a place's haze). */
export function sprayToon(key: string, more?: MeshToonMaterial['onBeforeCompile']) {
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), side: DoubleSide, map: sprayPicture(), alphaTest: 0.42, alphaToCoverage: true })
  m.onBeforeCompile = (sh, renderer) => {
    leafToon().onBeforeCompile(sh, renderer)
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying float vLeafy;\nvarying float vShade;\nvarying vec3 vOwn;').replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
      vLeafy = tint;
      // (How light the crown is here: gray on leaves.)
      vShade = color.g;
      vOwn = vec3( 1.0 );
      #ifdef USE_INSTANCING_COLOR
        vOwn = instanceColor.rgb;
      #endif`,
    )
    sh.fragmentShader = sh.fragmentShader
      .replace('#include <common>', `#include <common>\nvarying float vLeafy;\nvarying float vShade;\nvarying vec3 vOwn;${LEAF_RAMP}${SPRAY_CUT}`)
      .replace('#include <map_fragment>', `vec4 spray = texture2D( map, vMapUv );\n
        // (A spray seen nearly edge-on is a streak: it thins away.)
        vec3 flat_ = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
        float facing = vLeafy > 0.5 ? smoothstep( 0.06, 0.32, abs( dot( flat_, normalize( vViewPosition ) ) ) ) : 1.0;
        diffuseColor.a *= sprayCut( spray.a, vMapUv ) * facing;`)
      .replace('#include <color_fragment>', 'diffuseColor.rgb = vLeafy > 0.5 ? leafRamp( vShade * spray.r * 2.0 ) * vOwn * mix( vec3( 0.72, 0.94, 1.12 ), vec3( 1.28, 1.06, 0.88 ), spray.g ) : vColor.rgb;')
    // Leaves are thin: looking toward the sun they glow through.
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `#if NUM_DIR_LIGHTS > 0
      if ( vLeafy > 0.5 ) {
        float through = pow( max( 0.0, dot( normalize( - vViewPosition ), directionalLights[ 0 ].direction ) * 0.6 + 0.4 ), 3.0 );
        outgoingLight += diffuseColor.rgb * vec3( 1.1, 1.15, 0.4 ) * through * 0.75 * smoothstep( 0.45, 1.1, vShade );
      }
    #endif
    #include <opaque_fragment>`)
    more?.(sh, renderer)
  }
  m.customProgramCacheKey = () => `spray|${key}`
  return m
}

/** One leafy clump at the end of a branch. */
export interface Clump {
  at: V3
  r: number
  /** How flat (1 = a ball). */
  flat?: number
  kind: SprayKind
  /** How many sprays (none: enough to fill it). */
  n?: number
  /** A spray's length, as a share of `r`. */
  size?: number
  /** How much the sprays hang at their ends (0 = straight). */
  droop?: number
  /** Lighter or darker than its neighbours. */
  light?: number
  /** False: no dark sprays inside (the sky shows through). */
  core?: boolean
}

/** A plant's leaves: clumps of sprays. Lit as one crown from `middle` and as each clump's own round top at once. */
export function sprays(clumps: Clump[], o: { seed: number; sway: number }): BufferGeometry {
  const rand = rng(o.seed)
  const pos: number[] = []
  const nrm: number[] = []
  const col: number[] = []
  const uv: number[] = []
  const swy: number[] = []
  const idx: number[] = []
  const corner = (p: Vector3, n: Vector3, k: number, u: number, v: number, sway: number) => {
    pos.push(p.x, p.y, p.z)
    nrm.push(n.x, n.y, n.z)
    col.push(k, k, k)
    uv.push(u, v)
    swy.push(sway)
    return pos.length / 3 - 1
  }
  const lo = Math.min(...clumps.map((c) => c.at[1] - c.r * (c.flat ?? 1)))
  const hi = Math.max(...clumps.map((c) => c.at[1] + c.r * (c.flat ?? 1)))
  const middle = new Vector3()
  for (const c of clumps) middle.add(new Vector3(...c.at))
  middle.divideScalar(clumps.length)
  const reach = Math.max(...clumps.map((c) => Math.hypot(c.at[0] - middle.x, c.at[2] - middle.z) + c.r))
  const p = new Vector3()
  const n = new Vector3()
  const C = new Vector3()
  const along = new Vector3()
  const side = new Vector3()
  const face = new Vector3()
  const nn = new Vector3()
  const v = new Vector3()
  const UP = new Vector3(0, 1, 0)
  /** How much light reaches a spot: less low down and deep inside, and under its own clump. */
  const lit = (q: Vector3, ny: number) => {
    const high = (q.y - lo) / (hi - lo)
    const out = Math.min(1, Math.hypot(q.x - middle.x, q.z - middle.z) / reach)
    return 0.2 + 0.46 * high + 0.2 * out + 0.38 * ny
  }

  for (const c of clumps) {
    C.set(...c.at)
    const flat = c.flat ?? 1
    const L0 = c.r * (c.size ?? 1.05)
    const count = c.n ?? 15
    // (Then the dark inside: a few sprays across its middle, seen between the others.)
    const inside = c.core === false ? 0 : 5
    const turn = rand() * 6.28
    const [cu, cv] = CELL[c.kind]
    for (let i = 0; i < count + inside; i++) {
      const inner = i >= count
      // Evenly round the clump, few underneath.
      const y = inner ? 0.5 - (i - count) * 0.25 : 1 - (1.62 * (i + 0.5)) / count
      const a = i * 2.3999632 + turn + (rand() - 0.5) * 0.5
      const r = Math.sqrt(Math.max(0, 1 - y * y))
      n.set(r * Math.cos(a), y, r * Math.sin(a))
      const L = L0 * (0.8 + rand() * 0.45)
      // Most lie on the clump like tiles, tips out and down; every third stands off it, for a ragged edge.
      const stands = i % 3 === 0
      along.set(n.x, 0, n.z)
      if (along.lengthSq() < 0.05) along.set(Math.cos(a), 0, Math.sin(a))
      along.normalize()
      if (stands) along.multiplyScalar(0.75).addScaledVector(n, 0.8).addScaledVector(UP, 0.1)
      else along.addScaledVector(UP, -0.42 * (1 - Math.max(0, y)) - 0.1).addScaledVector(n, 0.3)
      along.x += (rand() - 0.5) * 0.9
      along.z += (rand() - 0.5) * 0.9
      along.normalize()
      face.copy(n).addScaledVector(UP, 0.25)
      face.x += (rand() - 0.5) * 0.7
      face.z += (rand() - 0.5) * 0.7
      side.crossVectors(along, face).normalize()
      face.crossVectors(side, along).normalize()
      p.copy(n).multiplyScalar(c.r * (inner ? 0.1 : stands ? 0.5 : 0.62))
      p.y *= flat
      p.add(C).addScaledVector(along, -L * (stands ? 0.15 : 0.4))
      // Lit as its clump and as the whole crown, a little as itself.
      nn.subVectors(p, middle).normalize().multiplyScalar(0.45).addScaledVector(n, 0.7).addScaledVector(face, 0.3).addScaledVector(UP, 0.18).normalize()
      const own = (c.light ?? 1) * (inner ? 0.5 : 0.84 + rand() * 0.32)
      const droop = (c.droop ?? 0.25) * L
      const mirror = rand() < 0.5 ? -1 : 1
      const row: number[][] = []
      for (let j = 0; j < 3; j++) {
        const t = j / 2
        const k = lit(v.copy(p).addScaledVector(along, L * t), n.y) * own * (0.6 + t * 0.56)
        const at = (s: number) => v.copy(p).addScaledVector(along, L * t).addScaledVector(side, s * L * 0.5).addScaledVector(UP, -droop * t * t).addScaledVector(face, j === 1 ? L * 0.07 : 0)
        const V = (cv ? 0 : 0.5) + 0.006 + t * 0.488
        row.push([-1, 1].map((s) => corner(at(s), nn, k, cu * 0.5 + 0.25 + s * mirror * 0.244, V, o.sway * (0.5 + t))))
      }
      for (let j = 0; j < 2; j++) idx.push(row[j][0], row[j][1], row[j + 1][0], row[j][1], row[j + 1][1], row[j + 1][0])
    }
  }
  const g = new BufferGeometry()
  const set = (name: string, a: number[], size: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(a), size))
  set('position', pos, 3)
  set('normal', nrm, 3)
  set('color', col, 3)
  set('tint', new Array(pos.length / 3).fill(1), 1)
  set('sway', swy, 1)
  set('uv', uv, 2)
  g.setIndex(idx)
  return g
}

/** Wood (foliage.ts `limb`) made to go with sprays in one shape. */
export function withSprays(wood: BufferGeometry) {
  const n = wood.attributes.position.count
  const at = new Float32Array(n * 2)
  for (let i = 0; i < n; i++) at.set(SOLID, i * 2)
  wood.setAttribute('uv', new BufferAttribute(at, 2))
  return wood
}
