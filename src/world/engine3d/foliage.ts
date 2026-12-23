// Leafy plants for the golden look (goldenLook.ts): crowns and bushes made of real leaves, sunny on top and deep green
// underneath, grass tufts, long arching leaves (banana, bamboo), and daisies. Each plant is one shape drawn many times
// (`Planted`), its leaves tinted per plant, and the wind moves them all (`WIND`).
//
// A leaf is three or four triangles lying on the crown like a roof tile. Its shading follows the round crown rather than
// the leaf (its normal points mostly outward), so a tree reads as one soft round thing with a leafy edge, not as noise.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Group, InstancedMesh, Matrix4, MeshToonMaterial, Quaternion, Vector3, type ColorRepresentation } from 'three'
import type { Bag } from './dispose'
import { rng } from './noise'
import { joinParts, type V3 } from './plants'
import { toonGradient } from './toon'

/** The wind's clock, in seconds: a world with these plants sets it every frame. */
export const WIND = { value: 0 }

let mat: MeshToonMaterial | null = null
/** The leaf material: both sides drawn, shaded by the crown's roundness, tinted per plant, swaying by `sway` (meters, in
 *  the plant's own size). */
export function leafToon() {
  if (mat) return mat
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), side: DoubleSide })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float tint;\nattribute float sway;\nuniform float uWind;')
      .replace(
        '#include <color_vertex>',
        // (vColor is a vec4 whenever there are vertex colors, since three r187: plants.ts does the same.)
        `vColor = vec4( 1.0 );
        #if defined( USE_COLOR_ALPHA )
          vColor *= color;
        #elif defined( USE_COLOR )
          vColor.rgb *= color;
        #endif
        #ifdef USE_INSTANCING_COLOR
          vColor.rgb *= mix( vec3( 1.0 ), instanceColor.rgb, tint );
        #endif`,
      )
      .replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          #ifdef USE_INSTANCING
            vec3 root = instanceMatrix[ 3 ].xyz;
          #else
            vec3 root = modelMatrix[ 3 ].xyz;
          #endif
          // A slow lean that travels over the land, and each leaf's own small flutter.
          float lean = sin( uWind * 1.1 + root.x * 0.5 + root.z * 0.35 ) * 0.7 + 0.3 * sin( uWind * 2.3 + root.x );
          float flutter = sin( uWind * 3.1 + dot( position, vec3( 9.0, 7.0, 8.0 ) ) ) * 0.35;
          transformed.x += sway * ( lean + flutter );
          transformed.z += sway * 0.5 * ( lean * 0.6 - flutter );
        }`,
      )
    // (A leaf seen from behind keeps the crown's shading: three.js would turn its normal round and darken it.)
    sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal );\nvec3 nonPerturbedNormal = normal;')
  }
  m.customProgramCacheKey = () => 'leaf-toon'
  return (mat = m)
}

/** Collects triangles with a color, a tint share and a sway per corner. */
export class Sheet {
  private pos: number[] = []
  private nrm: number[] = []
  private col: number[] = []
  private tint: number[] = []
  private swy: number[] = []
  private idx: number[] = []
  corner(p: Vector3, n: Vector3, c: Color, sway: number, tint = 1) {
    this.pos.push(p.x, p.y, p.z)
    this.nrm.push(n.x, n.y, n.z)
    this.col.push(c.r, c.g, c.b)
    this.tint.push(tint)
    this.swy.push(sway)
    return this.pos.length / 3 - 1
  }
  tri(a: number, b: number, c: number) {
    this.idx.push(a, b, c)
  }
  get indexCount() { return this.idx.length }
  backFaces(start: number) {
    for (let i = this.idx.length - 1; i >= start; --i) this.idx.push(this.idx[i])
  }
  done() {
    const g = new BufferGeometry()
    const set = (name: string, a: number[], n: number) => g.setAttribute(name, new BufferAttribute(new Float32Array(a), n))
    set('position', this.pos, 3)
    set('normal', this.nrm, 3)
    set('color', this.col, 3)
    set('tint', this.tint, 1)
    set('sway', this.swy, 1)
    g.setIndex(this.idx)
    return g
  }
}

/** An ordinary shape (a trunk, a flower's heart) as part of a plant: its own color, no tint, no sway. */
export function woody(g: BufferGeometry, c: ColorRepresentation, o: { at?: V3; q?: Quaternion; scale?: V3; tint?: number; sway?: number } = {}) {
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
  g.applyMatrix4(new Matrix4().compose(new Vector3(...(o.at ?? [0, 0, 0])), o.q ?? new Quaternion(), new Vector3(...(o.scale ?? [1, 1, 1]))))
  const col = new Color(c)
  const n = g.attributes.position.count
  g.setAttribute('color', new BufferAttribute(new Float32Array(Array.from({ length: n }, () => [col.r, col.g, col.b]).flat()), 3))
  g.setAttribute('tint', new BufferAttribute(new Float32Array(n).fill(o.tint ?? 0), 1))
  g.setAttribute('sway', new BufferAttribute(new Float32Array(n).fill(o.sway ?? 0), 1))
  return g
}

const UP = new Vector3(0, 1, 0)

/** A tapering limb from a to b (a trunk, a branch), a little thicker at its foot. */
export function limb(a: V3, b: V3, r0: number, r1: number, c: ColorRepresentation, seg = 7): BufferGeometry {
  const A = new Vector3(...a)
  const d = new Vector3(...b).sub(A)
  const s = new Sheet()
  const q = new Quaternion().setFromUnitVectors(UP, d.clone().normalize())
  const dark = new Color(c).multiplyScalar(0.78)
  const light = new Color(c)
  for (let i = 0; i <= seg; i++) {
    const t = (i / seg) * Math.PI * 2
    const out = new Vector3(Math.cos(t), 0, Math.sin(t)).applyQuaternion(q)
    s.corner(A.clone().addScaledVector(out, r0), out, dark, 0, 0)
    s.corner(A.clone().add(d).addScaledVector(out, r1), out, light, 0, 0)
    if (i < seg) {
      s.tri(i * 2, i * 2 + 1, i * 2 + 2)
      s.tri(i * 2 + 1, i * 2 + 3, i * 2 + 2)
    }
  }
  return s.done()
}

export interface Lobe {
  at: V3
  r: number
  /** Squashed or stretched (1, 1, 1 = a ball). */
  s?: V3
}
/** Light on a crown, as multipliers on the plant's own green: underneath, the middle, the top under the white sky
 *  (Nan's rainy-season overcast: a little lighter and fresher, not sun-yellowed). */
const UNDER = new Color(0.42, 0.56, 0.5)
const MIDDLE = new Color(0.86, 0.94, 0.84)
const SUNNY = new Color(1.16, 1.16, 1.06)

/** How a crown's leaves look. Triangles per lobe are about 75 × cover / size² (100 × when `fine`): small leaves cost most. */
export interface LeafLook {
  /** A leaf's length as a share of the plant's average lobe radius. */
  size: number
  /** How thick they lie (1 = just covers). */
  cover: number
  /** The rings and segments of the dark ball inside. */
  core: readonly [number, number]
  /** Rounder leaves: four triangles, not three. */
  fine: boolean
}

/**
 * Leaf looks that are known to be cheap enough: a starting point, not the look of every place (docs/3d.md, Leaves).
 * A place that wants its own passes a `LeafLook` to `crown`, e.g. `{ ...LEAF_STYLES.bush, size: 0.6 }`, and keeps it
 * with its plants. Changing one here changes every place that uses it.
 */
export const LEAF_STYLES = {
  /** A tree she passes close by. */
  tree: { size: 0.4046, cover: 0.83, core: [5, 7], fine: false },
  /** A bush, a hedge, a pot plant beside the way. */
  bush: { size: 0.702, cover: 0.97, core: [4, 6], fine: false },
  /** A bush right by the camera, or one she walks past: finer, thicker and rounder leaves. */
  closeBush: { size: 0.56, cover: 1.15, core: [5, 7], fine: true },
  /** A tree that always stands far back or high up. */
  far: { size: 0.6265, cover: 0.54, core: [4, 5], fine: false },
  /** A blossom: each lobe is one flower, its leaves the petals. */
  flower: { size: 2, cover: 1.09, core: [2, 3], fine: false },
} as const satisfies Record<string, LeafLook>

/**
 * A crown of leaves over a few round lobes, in a shared leaf style or the place's own look. `inset`: tuck leaf bases into the
 * core by this fraction of the radius, for open silhouettes seen from below. `rooted`: every leaf starts on the core's own
 * flat faces, so none hovers off the crown against the sky (the core is a little bigger, to keep the crown's size).
 */
export function crown(lobes: Lobe[], style: keyof typeof LEAF_STYLES | LeafLook, o: { seed: number; sway?: number; inset?: number; leafBacks?: boolean; rooted?: boolean }): BufferGeometry {
  const { size, cover, core, fine } = typeof style === 'string' ? LEAF_STYLES[style] : style
  const leaf = (size * lobes.reduce((sum, l) => sum + l.r, 0)) / lobes.length
  const rand = rng(o.seed)
  const s = new Sheet()
  const sway = o.sway ?? 0.02
  const lo = Math.min(...lobes.map((l) => l.at[1] - l.r * (l.s?.[1] ?? 1)))
  const hi = Math.max(...lobes.map((l) => l.at[1] + l.r * (l.s?.[1] ?? 1)))
  const c = new Color()
  const shade = (y: number, n: number, jit: number) => {
    const k = Math.min(1, Math.max(0, ((y - lo) / (hi - lo)) * 0.65 + (n * 0.5 + 0.5) * 0.35))
    if (k < 0.5) c.copy(UNDER).lerp(MIDDLE, k * 2)
    else c.copy(MIDDLE).lerp(SUNNY, k * 2 - 1)
    return c.multiplyScalar(jit)
  }
  const p = new Vector3()
  const n = new Vector3()
  const side = new Vector3()
  const along = new Vector3()
  const face = new Vector3()
  const v = new Vector3()
  const inner = o.rooted ? 0.93 : 0.86
  // (A rooted leaf's foot sways with the core.)
  const root = o.rooted ? sway * 0.6 : sway
  /** How far out the core's flat faces are in direction `d` (1: the ball they're cut from). */
  const facet = (d: Vector3) => {
    const [RINGS, SEG] = core
    const wide = (Math.PI * 2) / SEG
    const turn = (Math.atan2(d.z, d.x) + Math.PI * 2) % wide
    const out = Math.hypot(d.x, d.z) * Math.cos(turn - wide / 2)
    let t = 1
    for (let j = 0; j < RINGS; j++) {
      const [a, b] = [j, j + 1].map((k) => ({ r: Math.sin((k / RINGS) * Math.PI) * Math.cos(wide / 2), y: Math.cos((k / RINGS) * Math.PI) }))
      const toward = (a.y - b.y) * out + (b.r - a.r) * d.y
      if (toward > 1e-6) t = Math.min(t, ((a.y - b.y) * a.r + (b.r - a.r) * a.y) / toward)
    }
    return t
  }
  for (const l of lobes) {
    const sc = new Vector3(...(l.s ?? [1, 1, 1]))
    const C = new Vector3(...l.at)
    // The dark inside, seen between the leaves.
    const [RINGS, SEG] = core
    const first: number[] = []
    for (let j = 0; j <= RINGS; j++)
      for (let i = 0; i <= SEG; i++) {
        const th = (j / RINGS) * Math.PI
        const ph = (i / SEG) * Math.PI * 2
        n.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph))
        p.copy(n).multiplyScalar(l.r * inner).multiply(sc).add(C)
        first.push(s.corner(p, n, shade(p.y, n.y, 0.7), sway * 0.6))
      }
    for (let j = 0; j < RINGS; j++)
      for (let i = 0; i < SEG; i++) {
        const a = first[j * (SEG + 1) + i]
        const b = first[j * (SEG + 1) + i + 1]
        const d = first[(j + 1) * (SEG + 1) + i]
        const e = first[(j + 1) * (SEG + 1) + i + 1]
        s.tri(a, b, d)
        s.tri(b, e, d)
      }
    const leafStart = s.indexCount
    const count = Math.round(((4 * Math.PI * l.r * l.r) / (leaf * leaf * 0.5)) * cover)
    for (let i = 0; i < count; i++) {
      // Evenly over the ball (a sunflower's spiral), each nudged a little.
      const y = 1 - (2 * (i + 0.5)) / count
      const a = i * 2.3999632 + rand() * 0.5
      const r = Math.sqrt(1 - y * y)
      n.set(r * Math.cos(a), y, r * Math.sin(a))
      const depth = rand()
      p.copy(n).multiplyScalar(l.r * (o.rooted ? inner * facet(n) * (0.92 + depth * 0.07) : 0.9 + depth * 0.16 - (o.inset ?? 0))).multiply(sc).add(C)
      // (None inside another lobe, and few right underneath, where nobody looks.)
      if (lobes.some((m) => m !== l && v.copy(p).sub(side.set(...m.at)).divide(face.set(...(m.s ?? [1, 1, 1]))).length() < m.r * 0.84)) continue
      if (n.y < -0.75) continue
      // It hangs outward and down, like a tile on a round roof, its tip lifted a little off the crown.
      along.set(n.x, 0, n.z).normalize().multiplyScalar(0.5).addScaledVector(UP, -0.75 + rand() * 0.5)
      along.x += (rand() - 0.5) * 1.1
      along.z += (rand() - 0.5) * 1.1
      along.addScaledVector(n, -along.dot(n)).normalize()
      along.addScaledVector(n, 0.28 + rand() * 0.4).normalize()
      side.crossVectors(n, along).normalize()
      face.crossVectors(along, side).normalize()
      if (face.dot(n) < 0) face.negate()
      const L = leaf * (0.75 + rand() * 0.5)
      const W = L * 0.36
      // Mostly the crown's roundness, a little the leaf's own turn.
      const nn = n.clone().multiplyScalar(0.72).addScaledVector(face, 0.28).normalize()
      const jit = 0.86 + rand() * 0.28
      const base = shade(p.y, n.y, jit * 0.8).clone()
      const tip = shade(p.y, n.y, jit * 1.08).clone()
      // (Its middle line sits lower than its edges: a soft fold.)
      const at = (along_: number, side_: number, lift: number) => v.copy(p).addScaledVector(along, along_ * L).addScaledVector(side, side_ * W).addScaledVector(face, lift * L)
      if (fine) {
        const a0 = s.corner(at(0, 0, 0), nn, base, root)
        const l1 = s.corner(at(0.32, 0.92, 0.08), nn, tip, sway)
        const l2 = s.corner(at(0.7, 0.8, 0.06), nn, tip, sway)
        const t = s.corner(at(1, 0, -0.04), nn, tip, sway)
        const r2 = s.corner(at(0.7, -0.8, 0.06), nn, tip, sway)
        const r1 = s.corner(at(0.32, -0.92, 0.08), nn, tip, sway)
        s.tri(a0, l1, l2)
        s.tri(a0, l2, t)
        s.tri(a0, t, r2)
        s.tri(a0, r2, r1)
      } else {
        const a0 = s.corner(at(0, 0, 0), nn, base, root)
        const l1 = s.corner(at(0.46, 0.95, 0.08), nn, tip, sway)
        const l2 = s.corner(at(0.94, 0.42, 0), nn, tip, sway)
        const r2 = s.corner(at(0.94, -0.42, 0), nn, tip, sway)
        const r1 = s.corner(at(0.46, -0.95, 0.08), nn, tip, sway)
        s.tri(a0, l1, l2)
        s.tri(a0, l2, r2)
        s.tri(a0, r2, r1)
      }
    }
    // For a front-sided material only the paper leaves need backs. The lobe is already closed.
    if (o.leafBacks) s.backFaces(leafStart)
  }
  return s.done()
}

/** A tuft of grass about 1 m tall (scaled down): blades fanning out, each bending over, dark at its foot.
 *  Six wide blades by default; more blades cost more (docs/3d.md, Leaves). */
export function tuft(seed: number, n = 6): BufferGeometry {
  const rand = rng(seed)
  const s = new Sheet()
  const dark = new Color(0.62, 0.76, 0.6)
  const mid = new Color(0.98, 1, 0.9)
  const tip = new Color(1.34, 1.22, 0.9)
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rand() * 0.6
    const out = new Vector3(Math.sin(a), 0, Math.cos(a))
    const side = new Vector3(out.z, 0, -out.x)
    const h = 0.62 + rand() * 0.42
    const bend = 0.18 + rand() * 0.5
    const w = 0.075 + rand() * 0.04
    const foot = out.clone().multiplyScalar(0.05 + rand() * 0.16)
    // (Shaded as if lying on the ground, so a lawn of tufts stays one soft green.)
    const nn = UP.clone().addScaledVector(out, 0.35).normalize()
    const m = foot.clone().addScaledVector(out, bend * 0.3).addScaledVector(UP, h * 0.6)
    const t = foot.clone().addScaledVector(out, bend).addScaledVector(UP, h)
    const b0 = s.corner(foot.clone().addScaledVector(side, w), nn, dark, 0)
    const b1 = s.corner(foot.clone().addScaledVector(side, -w), nn, dark, 0)
    const m0 = s.corner(m.clone().addScaledVector(side, w * 0.8), nn, mid, 0.05)
    const m1 = s.corner(m.clone().addScaledVector(side, -w * 0.8), nn, mid, 0.05)
    const tp = s.corner(t, nn, tip, 0.14)
    s.tri(b0, b1, m0)
    s.tri(b1, m1, m0)
    s.tri(m0, m1, tp)
  }
  return s.done().scale(1.16, 1, 1.16)
}

/**
 * One long leaf arching out of (0, 0, 0) toward +z: a banana's (wide, a pale rib, torn edges) or a bamboo's (narrow).
 * `lift`: how steeply it starts (radians above level); `droop`: how far it bends over by its tip.
 */
export function blade(o: { len: number; wide: number; lift: number; droop: number; seed: number; color?: ColorRepresentation; rib?: ColorRepresentation; torn?: number; seg?: number; sway?: number; thin?: boolean }): BufferGeometry {
  const rand = rng(o.seed)
  const s = new Sheet()
  const N = o.seg ?? 8
  const body = new Color(o.color ?? '#FFFFFF')
  const rib = new Color(o.rib ?? o.color ?? '#FFFFFF')
  const p = new Vector3()
  const dir = new Vector3()
  const up = new Vector3()
  const sway = o.sway ?? 0.05
  let prev: number[] = []
  let a = o.lift
  for (let i = 0; i <= N; i++) {
    const t = i / N
    dir.set(0, Math.sin(a), Math.cos(a))
    up.set(0, Math.cos(a), -Math.sin(a))
    // Narrow stalk, widest past the middle of its first half, then to a soft point.
    const w = (o.wide / 2) * Math.pow(Math.max(0, Math.sin(Math.PI * Math.min(1, 0.04 + t * 0.96))), 0.62)
    const edge = (sgn: number) => {
      const tear = o.torn && i > 1 && i < N ? 1 - o.torn * rand() : 1
      return p.clone().add(new Vector3(sgn * w * tear, 0, 0)).addScaledVector(up, w * 0.32)
    }
    // (Wide leaves are pleated along their veins: every other step a little darker.)
    const k = (0.82 + t * 0.3) * (o.torn && i % 2 ? 0.88 : 1)
    const c0 = rib.clone().multiplyScalar(k)
    const c1 = body.clone().multiplyScalar(k)
    const nl = up.clone().add(new Vector3(0.35, 0, 0)).normalize()
    const nr = up.clone().add(new Vector3(-0.35, 0, 0)).normalize()
    // (Across: edge, middle of the half, the pale rib, and the same again. A thin leaf is just its two edges.)
    const on = (x: number, lift: number) => p.clone().add(new Vector3(x * w, 0, 0)).addScaledVector(up, w * lift)
    const row = o.thin
      ? [s.corner(edge(-1), up, c1, sway * t), s.corner(edge(1), up, c1, sway * t)]
      : [s.corner(edge(-1), nl, c1, sway * t), s.corner(on(-0.14, 0.03), nl, c1, sway * t), s.corner(on(-0.06, 0), up, c0, sway * t), s.corner(on(0.06, 0), up, c0, sway * t), s.corner(on(0.14, 0.03), nr, c1, sway * t), s.corner(edge(1), nr, c1, sway * t)]
    if (i > 0)
      for (let j = 0; j < row.length - 1; j++) {
        s.tri(prev[j], row[j], prev[j + 1])
        s.tri(prev[j + 1], row[j], row[j + 1])
      }
    prev = row
    p.addScaledVector(dir, o.len / N)
    a -= (o.droop / N) * (0.5 + t)
  }
  return s.done()
}

/** A little flower on its stem, about 1 m tall (scaled down): round petals (tinted), a yellow heart, two leaves. */
export function daisy(petals = 6): BufferGeometry {
  const s = new Sheet()
  const stem = new Color('#6FA746')
  const white = new Color(1, 1, 1)
  const deep = new Color(0.9, 0.8, 0.86)
  const heart = new Color('#FFC23A')
  const side = new Vector3(1, 0, 0)
  const q = (a: V3, b: V3, c: V3, d: V3, col: Color, n: Vector3, tint: number) => {
    const ids = [a, b, c, d].map((v) => s.corner(new Vector3(...v), n, col, 0.06 * v[1], tint))
    s.tri(ids[0], ids[1], ids[2])
    s.tri(ids[0], ids[2], ids[3])
  }
  q([-0.04, 0, 0], [0.04, 0, 0], [0.03, 0.8, 0.02], [-0.03, 0.8, 0.02], stem, UP, 0)
  q([0, 0.15, 0], [0.16, 0.34, 0.08], [0.34, 0.4, 0.04], [0.16, 0.24, -0.04], stem, UP, 0)
  q([0, 0.1, 0], [-0.16, 0.3, 0.1], [-0.36, 0.34, 0.06], [-0.18, 0.2, -0.04], stem, UP, 0)
  // (The face tips toward the camera, so she sees a flower and not its edge.)
  const tipped = new Quaternion().setFromAxisAngle(side, 0.6)
  const at = (x: number, y: number, z: number) => new Vector3(x, y, z).applyQuaternion(tipped).add(new Vector3(0, 0.84, 0.03))
  const n = new Vector3(0, 1, 0).applyQuaternion(tipped)
  for (let i = 0; i < petals; i++) {
    const a = (i / petals) * Math.PI * 2
    const o = (r: number, d: number, y: number) => at(Math.sin(a + d) * r, y, Math.cos(a + d) * r)
    const spread = 2.3 / petals
    const ids = [s.corner(o(0.05, 0, 0), n, deep, 0.05), s.corner(o(0.26, spread, 0.05), n, white, 0.05), s.corner(o(0.4, spread * 0.5, 0.04), n, white, 0.05), s.corner(o(0.4, -spread * 0.5, 0.04), n, white, 0.05), s.corner(o(0.26, -spread, 0.05), n, white, 0.05)]
    for (let k = 1; k < 4; k++) s.tri(ids[0], ids[k], ids[k + 1])
  }
  const mid = s.corner(at(0, 0.12, 0), n, heart, 0.05, 0)
  const ring = Array.from({ length: 7 }, (_, i) => s.corner(at(Math.sin((i / 7) * Math.PI * 2) * 0.12, 0.05, Math.cos((i / 7) * Math.PI * 2) * 0.12), n, heart, 0.05, 0))
  ring.forEach((r, i) => s.tri(mid, r, ring[(i + 1) % 7]))
  return s.done()
}

/** Several plant parts as one shape. */
export const plant = (parts: BufferGeometry[]) => joinParts(parts)

/** One plant to draw: where, how big, which way it's turned and how it leans, and its leaves' color. */
export interface Spot {
  at: V3
  s: number | V3
  turn?: number
  lean?: [number, number]
  c: ColorRepresentation
}

/** Draws `geo` at every spot (one draw call). `shade: false` for small things whose shadows nobody would miss. `tile`: one
 *  draw per `tile` meters of ground instead, so those out of view aren't drawn. */
export function planted(geo: BufferGeometry, spots: Spot[], bag: Bag, o: { shade?: boolean; tile?: number } = {}): Group {
  const g = new Group()
  bag.add(geo)
  if (!spots.length) return g
  if (o.tile) {
    const tiles = new Map<string, Spot[]>()
    for (const sp of spots) {
      const key = `${Math.floor(sp.at[0] / o.tile)},${Math.floor(sp.at[2] / o.tile)}`
      const t = tiles.get(key)
      if (t) t.push(sp)
      else tiles.set(key, [sp])
    }
    for (const t of tiles.values()) g.add(...planted(geo, t, bag, { ...o, tile: undefined }).children)
    return g
  }
  const mesh = bag.add(new InstancedMesh(geo, leafToon(), spots.length))
  const m = new Matrix4()
  const q = new Quaternion()
  const t = new Quaternion()
  const c = new Color()
  spots.forEach((sp, i) => {
    q.setFromAxisAngle(new Vector3(0, 0, 1), sp.lean?.[0] ?? 0).premultiply(t.setFromAxisAngle(new Vector3(1, 0, 0), sp.lean?.[1] ?? 0))
    q.multiply(t.setFromAxisAngle(UP, sp.turn ?? 0))
    m.compose(new Vector3(...sp.at), q, typeof sp.s === 'number' ? new Vector3(sp.s, sp.s, sp.s) : new Vector3(...sp.s))
    mesh.setMatrixAt(i, m)
    mesh.setColorAt(i, c.set(sp.c))
  })
  mesh.computeBoundingSphere()
  if (o.shade === false) mesh.userData.castShadow = false
  g.add(mesh)
  return g
}
