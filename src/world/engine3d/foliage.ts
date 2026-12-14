// Real leaves, for the scene polish (polish.ts): leafy crowns over the round balls our trees and bushes are made of,
// long arching leaves (bamboo sprays, banana paddles, rice), and the wind that moves them all a little.
//
// The quickest way into a scene is `Leaves`: where a tree or a bush pushes its ball, wrap the ball's color.
//
//   const leaves = new Leaves()
//   parts.push(P.sphere(r, leaves.over(GREEN, [x, y, z], r), { at: [x, y, z] }, 10))
//   root.add(leaves.build(bag))
//
// With the polish off `over()` hands the color back and `build()` an empty group: the scene is as it was. With it on the
// ball goes a shade deeper (what shows between the leaves) and one shared leafy shell is drawn over every ball, tinted
// and turned per ball. The scene keeps its own greens and its own shapes.
//
// A leaf is three or four triangles lying on the crown like a roof tile. Its shading follows the round crown rather than
// the leaf (its normal points mostly outward), so a tree reads as one soft round thing with a leafy edge, not as noise.
import { BufferAttribute, BufferGeometry, Color, DoubleSide, Euler, Group, InstancedMesh, Matrix4, MeshToonMaterial, Quaternion, Vector3, type ColorRepresentation } from 'three'
import type { Bag } from './dispose'
import { hash, rng } from './noise'
import { joinParts, type V3 } from './plants'
import { polish } from './polish'
import { toonGradient } from './toon'

/** The wind's clock, in seconds: set whenever leaves are drawn. */
const WIND = { value: 0 }
const blow = () => {
  WIND.value = performance.now() / 1000
}

let mat: MeshToonMaterial | null = null
/** The leaf material: both sides drawn, shaded by the crown's roundness, tinted per plant (the `tint` attribute: 1
 *  tinted, 0 its own color), swaying by `sway` (meters, in the plant's own size). */
export function leafToon() {
  if (mat) return mat
  const m = new MeshToonMaterial({ vertexColors: true, gradientMap: toonGradient(), side: DoubleSide })
  m.onBeforeCompile = (sh) => {
    sh.uniforms.uWind = WIND
    sh.vertexShader = sh.vertexShader
      .replace('#include <common>', '#include <common>\nattribute float tint;\nattribute float sway;\nuniform float uWind;')
      .replace(
        '#include <color_vertex>',
        // (vColor is a vec4 whenever there are vertex colors, since three r187.)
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
class Sheet {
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

/** An ordinary shape (a stem, a grain) as part of a plant: its own color (tinted per plant with `tint: 1`). */
export function woody(g: BufferGeometry, c: ColorRepresentation, o: { at?: V3; q?: Quaternion; scale?: V3; tint?: number; sway?: number } = {}) {
  for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name)
  g.applyMatrix4(new Matrix4().compose(new Vector3(...(o.at ?? [0, 0, 0])), o.q ?? new Quaternion(), new Vector3(...(o.scale ?? [1, 1, 1]))))
  const col = new Color(c)
  const n = g.attributes.position.count
  const rgb = new Float32Array(n * 3)
  for (let i = 0; i < n; i++) rgb.set([col.r, col.g, col.b], i * 3)
  g.setAttribute('color', new BufferAttribute(rgb, 3))
  g.setAttribute('tint', new BufferAttribute(new Float32Array(n).fill(o.tint ?? 0), 1))
  g.setAttribute('sway', new BufferAttribute(new Float32Array(n).fill(o.sway ?? 0), 1))
  return g
}

const UP = new Vector3(0, 1, 0)

/** A tapering limb from a to b (a stem, a twig), a little darker at its foot. */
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

/** Light on a crown, as multipliers on the plant's own green: underneath, the middle, the top. Close together: the
 *  plant keeps its color and only turns a little deeper below and lighter above. */
const UNDER = new Color(0.76, 0.83, 0.8)
const MIDDLE = new Color(0.99, 1.02, 0.98)
const TOP = new Color(1.15, 1.14, 1.03)

/**
 * Leaves over a ball of radius 1 at the origin (scaled to each crown). `leaf`: a leaf's length; `cover`: how thick they
 * lie (1 = just covers); `fine`: rounder leaves (four triangles, for plants near the camera).
 */
export function crownShell(o: { leaf: number; seed: number; cover?: number; fine?: boolean; sway?: number }): BufferGeometry {
  const rand = rng(o.seed)
  const s = new Sheet()
  const sway = o.sway ?? 0.03
  const c = new Color()
  const shade = (y: number, jit: number) => {
    const k = Math.min(1, Math.max(0, y * 0.5 + 0.5))
    if (k < 0.5) c.copy(UNDER).lerp(MIDDLE, k * 2)
    else c.copy(MIDDLE).lerp(TOP, k * 2 - 1)
    return c.multiplyScalar(jit)
  }
  const p = new Vector3()
  const n = new Vector3()
  const side = new Vector3()
  const along = new Vector3()
  const face = new Vector3()
  const v = new Vector3()
  const count = Math.round(((4 * Math.PI) / (o.leaf * o.leaf * 0.5)) * (o.cover ?? 1))
  for (let i = 0; i < count; i++) {
    // Evenly over the ball (a sunflower's spiral), each nudged a little. Few right underneath, where nobody looks.
    const y = 1 - (2 * (i + 0.5)) / count
    const a = i * 2.3999632 + rand() * 0.5
    const r = Math.sqrt(1 - y * y)
    n.set(r * Math.cos(a), y, r * Math.sin(a))
    p.copy(n).multiplyScalar(0.93 + rand() * 0.14)
    if (n.y < -0.72) continue
    // It hangs outward and down, like a tile on a round roof, its tip lifted a little off the crown.
    along.set(n.x, 0, n.z).normalize().multiplyScalar(0.5).addScaledVector(UP, -0.75 + rand() * 0.5)
    along.x += (rand() - 0.5) * 1.1
    along.z += (rand() - 0.5) * 1.1
    along.addScaledVector(n, -along.dot(n)).normalize()
    along.addScaledVector(n, 0.28 + rand() * 0.4).normalize()
    side.crossVectors(n, along).normalize()
    face.crossVectors(along, side).normalize()
    if (face.dot(n) < 0) face.negate()
    const L = o.leaf * (0.75 + rand() * 0.5)
    const W = L * 0.36
    // Mostly the crown's roundness, a little the leaf's own turn.
    const nn = n.clone().multiplyScalar(0.72).addScaledVector(face, 0.28).normalize()
    const jit = 0.9 + rand() * 0.2
    const base = shade(p.y, jit * 0.86).clone()
    const tip = shade(p.y, jit * 1.05).clone()
    // (Its middle line sits lower than its edges: a soft fold.)
    const at = (along_: number, side_: number, lift: number) => v.copy(p).addScaledVector(along, along_ * L).addScaledVector(side, side_ * W).addScaledVector(face, lift * L)
    if (o.fine) {
      const a0 = s.corner(at(0, 0, 0), nn, base, sway)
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
      const a0 = s.corner(at(0, 0, 0), nn, base, sway)
      const l1 = s.corner(at(0.46, 0.95, 0.08), nn, tip, sway)
      const l2 = s.corner(at(0.94, 0.42, 0), nn, tip, sway)
      const r2 = s.corner(at(0.94, -0.42, 0), nn, tip, sway)
      const r1 = s.corner(at(0.46, -0.95, 0.08), nn, tip, sway)
      s.tri(a0, l1, l2)
      s.tri(a0, l2, r2)
      s.tri(a0, r2, r1)
    }
  }
  return s.done()
}

/**
 * One long leaf arching out of (0, 0, 0) toward +z: a banana's (wide, a pale rib, torn edges) or a bamboo's or rice's
 * (narrow, `thin`). `lift`: how steeply it starts (radians above level); `droop`: how far it bends over by its tip.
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

/** Draws `geo` at every spot (one draw call). They take the sun's shadows and cast none: what they grow on does. */
export function planted(geo: BufferGeometry, spots: Spot[], bag: Bag): Group {
  const g = new Group()
  bag.add(geo)
  if (!spots.length) return g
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
  mesh.userData.castShadow = false
  mesh.onBeforeRender = blow
  g.add(mesh)
  return g
}

/** For a leafy mesh built some other way (the rice, moved every frame): keeps the wind's clock going while it's drawn. */
export const windy = <T extends { onBeforeRender: unknown }>(mesh: T) => {
  mesh.onBeforeRender = blow
  return mesh
}

// ---------------------------------------------------------------- leaves over the balls a scene already has

interface Ball {
  at: V3
  r: number
  c: ColorRepresentation
  scale?: V3
  rot?: V3
}

/** Leafy shells over a scene's tree and bush balls (see the top of this file). */
export class Leaves {
  /** Whether leaves are on (the polish, when this was made). */
  readonly on = polish('leaves')
  private near: Ball[] = []
  private far: Ball[] = []
  private big: Ball[] = []

  /**
   * Leaves over a ball of this color, at `at` with radius `r` (and the ball's own `scale` and `rot`, as geo.ts places
   * it). Returns the color to make the ball itself: a shade deeper under leaves, unchanged with the polish off.
   * `near`: a bush close to the camera gets finer, rounder leaves.
   */
  over(c: ColorRepresentation, at: V3, r: number, o: { scale?: V3; rot?: V3; near?: boolean } = {}): ColorRepresentation {
    if (!this.on) return c
    // (A leaf's size goes with its ball's: a big crown takes the shell with more, smaller leaves.)
    ;(o.near ? this.near : r > 0.85 ? this.big : this.far).push({ at, r, c, scale: o.scale, rot: o.rot })
    return new Color(c).multiplyScalar(0.86)
  }

  /** The leaves, to add where the balls are (the same parent, so they share its place). Empty with the polish off. */
  build(bag: Bag): Group {
    const root = new Group()
    const draw = (balls: Ball[], shells: BufferGeometry[]) => {
      shells.forEach((geo, k) => {
        const mine = balls.filter((_, i) => i % shells.length === k)
        if (!mine.length) return geo.dispose()
        const mesh = bag.add(new InstancedMesh(bag.add(geo), leafToon(), mine.length))
        const m = new Matrix4()
        const spin = new Matrix4()
        const c = new Color()
        mine.forEach((b, i) => {
          const s = b.scale ?? [1, 1, 1]
          m.compose(new Vector3(...b.at), new Quaternion().setFromEuler(new Euler(...(b.rot ?? [0, 0, 0]))), new Vector3(s[0] * b.r, s[1] * b.r, s[2] * b.r))
          // (Each ball's shell turned its own way inside the ball's shape, so no two crowns match.)
          m.multiply(spin.makeRotationY(hash(Math.round(b.at[0] * 31), Math.round(b.at[2] * 31), 5) * Math.PI * 2))
          mesh.setMatrixAt(i, m)
          mesh.setColorAt(i, c.set(b.c))
        })
        mesh.computeBoundingSphere()
        mesh.userData.castShadow = false
        mesh.onBeforeRender = blow
        root.add(mesh)
      })
    }
    if (this.far.length) draw(this.far, [crownShell({ leaf: 0.4, seed: 11 }), crownShell({ leaf: 0.44, seed: 12 })])
    if (this.big.length) draw(this.big, [crownShell({ leaf: 0.25, seed: 31 }), crownShell({ leaf: 0.27, seed: 32 })])
    if (this.near.length) draw(this.near, [crownShell({ leaf: 0.3, seed: 21, fine: true, cover: 1.15 }), crownShell({ leaf: 0.32, seed: 22, fine: true, cover: 1.15 })])
    return root
  }
}

/**
 * Sprays of narrow leaves down a bamboo's canes, in place of leaf blobs. `tops`: where each cane ends and how tall it is
 * (in the clump's own space); `colors`: the sprays' greens.
 */
export function bambooSprays(bag: Bag, tops: { at: V3; h: number }[], colors: ColorRepresentation[], o: { per?: number; size?: number; seed?: number } = {}): Group {
  const rand = rng(o.seed ?? 31)
  const size = o.size ?? 1
  // One spray: eight narrow leaves fanning from a twig.
  const spray = plant([
    limb([0, 0, 0], [0, 0.05, 0.22], 0.012, 0.006, '#A9BE5C', 4),
    ...Array.from({ length: 8 }, (_, k) => {
      const g = blade({ len: 0.3 + (k % 3) * 0.06, wide: 0.07, lift: 0.5 - (k % 4) * 0.22, droop: 1.1, seed: 90 + k, seg: 3, thin: true, sway: 0.05 })
      return g.rotateY((k - 3.5) * 0.42).translate(0, 0.04, 0.05 + (k % 4) * 0.05)
    }),
  ])
  const per = o.per ?? 13
  const spots: Spot[] = []
  for (const t of tops)
    for (let n = 0; n < per; n++) {
      const k = n / per
      spots.push({
        at: [t.at[0] * (1 - k * 0.5) + (rand() - 0.5) * 0.1 * size, t.at[1] - k * t.h * 0.62, t.at[2] * (1 - k * 0.5) + (rand() - 0.5) * 0.1 * size],
        s: (0.9 + rand() * 0.6) * size,
        turn: rand() * 6.3,
        lean: [(rand() - 0.5) * 0.4, (rand() - 0.5) * 0.4],
        c: colors[Math.floor(rand() * colors.length) % colors.length],
      })
    }
  return planted(spray, spots, bag)
}
