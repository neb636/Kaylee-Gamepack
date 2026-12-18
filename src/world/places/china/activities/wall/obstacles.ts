import { crosses } from '../../../../engine3d/collisions'
// The things on the wall (patterns.ts says where): festival things the wind knocked about, all toy-like. Tall things
// to go round (a big red drum on its stand, a stack of orange baskets, a bundle of bamboo poles), low things to jump (a
// basket of oranges, a barrel on its side, a pile of bricks), banners and lantern strings to roll under, hay carts to
// run up and along, an ox plodding along with its little cart, and the kung fu things: a festival drum lying flat that
// throws him high, a stack of tea chests only a second jump clears, and a gate of boards to chop in two.
//
// Each look is one shape drawn as many times as needed (an InstancedMesh), placed every frame from
// the things near him, so a whole stretch costs a couple of draws per look. A thing he bonks into pops (the basket
// bursts into oranges: fx.ts) and is gone.
//
// Bumps (`collide`): his box against each thing's, across the lanes, along the wall and up. Running into the front of
// something is a bonk; sliding into its side while changing lanes is a stumble. A cart's ramp and roof hold him up. A
// drum is never a bump (however he meets it, it throws him); coming down onto a low thing is a stomp (it pops and he
// hops off it); boards he wound up for split when he reaches them.
import { BufferGeometry, Group, InstancedMesh, Matrix4, MeshBasicMaterial, Quaternion, TorusGeometry, Vector3 } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { blobShadow, merge, P } from '../../../../engine3d/geo'
import { toon } from '../../../../engine3d/toon'
import { bamboo, drum, gateHalf, lionDrum } from './festival'
import { LANES, type Course } from './course'
import { BEAT, CART, DRUM_TOP, type Cell, type Thing } from './patterns'

const RED = '#E8483F'
const RED_DARK = '#B9343A'
const GOLD = '#F6C445'
const WOOD = '#B07A48'
const WOOD_DARK = '#80542F'
const BASKET = '#DDB06A'
const BASKET_DARK = '#B98A47'
const ORANGE = '#FF9B36'
const LEAF = '#5FA84E'
const HAY = '#F4D36E'
const BRICK = '#C98E6A'
const OX = '#9A6A48'
const OX_LIGHT = '#E9D2B4'

/** The looks, by kind. */
type LookId = 'drum' | 'baskets' | 'bamboo' | 'oranges' | 'barrel' | 'bricks' | 'banner' | 'lanterns' | 'cart' | 'ox' | 'tanggu' | 'chests' | 'boards'
const LOOKS: Record<Exclude<Cell, '.'>, LookId[]> = {
  B: ['drum', 'baskets', 'bamboo'],
  J: ['oranges', 'barrel', 'bricks'],
  R: ['banner', 'lanterns'],
  C: ['cart'],
  M: ['ox'],
  T: ['tanggu'],
  D: ['chests'],
  K: ['boards'],
}
export const lookOf = (t: Thing): LookId => {
  const list = LOOKS[t.kind]
  return list[t.look % list.length]
}

/** How tall (m) and how deep along the wall each kind is, for bumps. A banner's bottom edge is `low`. */
export const SIZE: Record<Exclude<Cell, '.'>, { top: number; depth: number; low?: number }> = {
  B: { top: 1.9, depth: 1.0 },
  J: { top: 0.62, depth: 0.9 },
  R: { top: 1.7, depth: 0.3, low: 0.68 },
  C: { top: CART.roof, depth: CART.length },
  M: { top: 2.0, depth: 3.4 },
  T: { top: DRUM_TOP, depth: 1.5 },
  D: { top: 1.5, depth: 0.9 },
  K: { top: 2.1, depth: 0.3 },
}

/** Each look's shape, standing on the walkway at (0, 0, 0), facing him (he comes from +z). */
type Model = LookId | 'otherHalf'
function shape(id: Model): BufferGeometry {
  const parts: BufferGeometry[] = []
  const add = (g: BufferGeometry) => parts.push(g)
  switch (id) {
    case 'drum': return lionDrum()
    case 'baskets': {
      // Three round bamboo baskets stacked up, oranges peeking out of the top one.
      for (let k = 0; k < 3; k++) {
        const y = 0.3 + k * 0.52
        add(P.cyl(0.46 - k * 0.03, 0.4 - k * 0.03, 0.5, k % 2 ? BASKET_DARK : BASKET, { at: [0, y, 0] }, 16))
        for (const d of [-0.18, 0.08]) {
          const r = 0.43 + d * 0.12 - k * 0.03
          add(P.cyl(r + 0.006, r, 0.043, '#8D502B', { at: [0, y + d, 0] }))
        }
        for (let j = 0; j < 7; j++) {
          const angle = (j - 3) * 0.47 + (k % 2) * 0.18
          add(P.box(0.045, 0.48, 0.022, '#FFDC89', { at: [Math.sin(angle) * (0.43 - k * 0.03), y, Math.cos(angle) * (0.43 - k * 0.03)], rot: [0.12, angle, 0], order: 'YXZ' }))
        }
        add(P.torus(0.45 - k * 0.03, 0.04, BASKET_DARK, { at: [0, y + 0.25, 0], rot: [Math.PI / 2, 0, 0] }))
      }
      for (let i = 0; i < 5; i++) add(P.sphere(0.13, ORANGE, { at: [Math.cos(i * 1.3) * 0.2, 1.78 + (i % 2) * 0.06, Math.sin(i * 1.3) * 0.2] }, 10))
      add(P.sphere(0.06, LEAF, { at: [0.05, 1.93, 0.05], scale: [1.6, 0.5, 1] }, 6))
      break
    }
    case 'bamboo': return bamboo()
    case 'oranges': {
      // A wide flat basket heaped with oranges.
      add(P.cyl(0.62, 0.5, 0.32, BASKET, { at: [0, 0.16, 0] }, 18))
      add(P.torus(0.6, 0.05, BASKET_DARK, { at: [0, 0.32, 0], rot: [Math.PI / 2, 0, 0] }))
      for (let i = 0; i < 9; i++) {
        const a = i * 2.4
        const r = i === 0 ? 0 : 0.32
        const x = Math.cos(a) * r, y = i === 0 ? 0.5 : 0.42, z = Math.sin(a) * r
        add(P.sphere(0.155, i % 3 ? ORANGE : '#FF792E', { at: [x, y, z] }, 12))
        add(P.sphere(0.056, LEAF, { at: [x + 0.04, y + 0.148, z], scale: [1.4, 0.36, 0.8], rot: [0, a, 0.32] }, 7))
      }
      break
    }
    case 'barrel': {
      // A wooden barrel lying on its side across the lane.
      add(P.cyl(0.3, 0.3, 1.1, WOOD, { at: [0, 0.31, 0], rot: [0, 0, Math.PI / 2] }, 16))
      for (const x of [-0.36, 0, 0.36]) add(P.cyl(0.315, 0.315, 0.07, WOOD_DARK, { at: [x, 0.31, 0], rot: [0, 0, Math.PI / 2] }, 16))
      add(P.cyl(0.24, 0.24, 1.12, RED, { at: [0, 0.31, 0], rot: [0, 0, Math.PI / 2], scale: [1, 1, 1] }, 12))
      break
    }
    case 'bricks': {
      // A neat pile of spare wall bricks.
      for (let k = 0; k < 3; k++)
        for (let i = 0; i < 3 - k; i++) add(P.rbox(0.42, 0.18, 0.6, 0.03, k % 2 ? BRICK : '#BC7F5C', { at: [(i - (2 - k) / 2) * 0.44, 0.09 + k * 0.19, 0] }))
      break
    }
    case 'banner': {
      // Two red poles and a red silk banner with gold edges across the lane at his head: roll under it.
      for (const x of [-0.72, 0.72]) {
        add(P.cyl(0.05, 0.06, 1.85, RED_DARK, { at: [x, 0.92, 0] }, 8))
        add(P.sphere(0.08, GOLD, { at: [x, 1.88, 0] }, 8))
      }
      add(P.box(1.4, 0.72, 0.05, RED, { at: [0, 1.1, 0] }))
      add(P.box(1.42, 0.07, 0.07, GOLD, { at: [0, 1.47, 0] }))
      add(P.box(1.42, 0.07, 0.07, GOLD, { at: [0, 0.74, 0] }))
      // Folded gold chevrons point down to the opening.
      for (const y of [1.35, 1.12]) for (const side of [-1, 1]) {
        add(P.box(0.31, 0.09, 0.04, '#FFEA9A', { at: [side * 0.12, y - 0.09, 0.05], rot: [0, 0, side * 0.6] }))
      }
      for (const x of [-0.51, 0.51]) add(P.box(0.138, 0.138, 0.025, GOLD, { at: [x, 1.1, 0.04], rot: [0, 0, Math.PI / 4] }))
      break
    }
    case 'lanterns': {
      // A string of red lanterns hanging low across the lane between two poles.
      for (const x of [-0.72, 0.72]) add(P.cyl(0.05, 0.06, 1.9, WOOD_DARK, { at: [x, 0.95, 0] }, 8))
      add(P.cyl(0.02, 0.02, 1.5, '#6E4A30', { at: [0, 1.75, 0], rot: [0, 0, Math.PI / 2] }, 4))
      for (const x of [-0.42, 0, 0.42]) {
        add(P.cyl(0.01, 0.01, 0.3, '#6E4A30', { at: [x, 1.6, 0] }, 4))
        add(P.sphere(0.24, RED, { at: [x, 1.2, 0], scale: [1, 1.15, 1] }, 12))
        add(P.cyl(0.13, 0.13, 0.06, GOLD, { at: [x, 1.47, 0] }, 10))
        add(P.cyl(0.13, 0.13, 0.06, GOLD, { at: [x, 0.93, 0] }, 10))
        add(P.cyl(0.02, 0.05, 0.18, GOLD, { at: [x, 0.8, 0] }, 6))
      }
      break
    }
    case 'cart': {
      // A hay cart, ramp toward him: two big wheels, a flat bed heaped with hay (its roof is the hay), a plank ramp.
      const L = CART.length
      const R = CART.ramp
      const bedZ = -(R + (L - R) / 2)
      add(P.box(1.3, 0.12, L - R, WOOD, { at: [0, CART.roof - 0.45, bedZ] }))
      add(P.rbox(1.24, 0.42, L - R - 0.1, 0.12, HAY, { at: [0, CART.roof - 0.2, bedZ] }))
      for (const s of [-1, 1]) {
        add(P.cyl(0.42, 0.42, 0.1, WOOD_DARK, { at: [s * 0.72, 0.42, bedZ], rot: [0, 0, Math.PI / 2] }, 16))
        add(P.cyl(0.1, 0.1, 0.12, GOLD, { at: [s * 0.74, 0.42, bedZ], rot: [0, 0, Math.PI / 2] }, 8))
        add(P.box(0.08, 0.45, L - R, WOOD_DARK, { at: [s * 0.64, CART.roof - 0.25, bedZ] }))
      }
      // The ramp: planks from the walkway up to the hay.
      const ang = Math.atan2(CART.roof - 0.05, R)
      add(P.box(1.1, 0.08, Math.hypot(R, CART.roof), WOOD, { at: [0, CART.roof / 2 - 0.03, -R / 2], rot: [ang, 0, 0] }))
      for (let i = 1; i < 4; i++) add(P.box(1.12, 0.03, 0.06, WOOD_DARK, { at: [0, (CART.roof * i) / 4 + 0.03, -(R * i) / 4], rot: [ang, 0, 0] }))
      break
    }
    case 'tanggu': return drum()
    case 'chests': {
      // Two red tea chests stacked up, gold corners and a gold clasp each: too tall for one jump.
      for (let k = 0; k < 2; k++) {
        const y = 0.37 + k * 0.75
        const w = 1.2 - k * 0.12
        add(P.rbox(w, 0.72, 0.9 - k * 0.08, 0.06, k ? RED : RED_DARK, { at: [0, y, 0], rot: [0, k ? 0.12 : 0, 0] }))
        add(P.box(w + 0.04, 0.09, 0.94 - k * 0.08, GOLD, { at: [0, y + 0.3, 0], rot: [0, k ? 0.12 : 0, 0] }))
        add(P.box(w + 0.04, 0.09, 0.94 - k * 0.08, GOLD, { at: [0, y - 0.3, 0], rot: [0, k ? 0.12 : 0, 0] }))
        add(P.cyl(0.11, 0.11, 0.06, GOLD, { at: [k ? 0.055 : 0, y, 0.46 - k * 0.04], rot: [Math.PI / 2, 0, 0] }, 12))
      }
      break
    }
    case 'boards': return gateHalf(-1)
    case 'otherHalf': return gateHalf(1)
    case 'ox': {
      // An ox plodding away from him pulling a little cart: we see its cart's back, its rump and horns over it.
      add(P.box(1.0, 0.5, 1.2, WOOD, { at: [0, 0.75, -0.6] }))
      add(P.rbox(0.9, 0.35, 1.1, 0.1, HAY, { at: [0, 1.15, -0.6] }))
      for (const s of [-1, 1]) add(P.cyl(0.38, 0.38, 0.08, WOOD_DARK, { at: [s * 0.55, 0.38, -0.6], rot: [0, 0, Math.PI / 2] }, 14))
      add(P.capsule(0.42, 1.0, OX, { at: [0, 1.0, -2.3], rot: [Math.PI / 2, 0, 0] }))
      for (const [x, z] of [[-0.25, -1.8], [0.25, -1.8], [-0.25, -2.8], [0.25, -2.8]] as [number, number][]) add(P.cyl(0.1, 0.09, 0.7, OX, { at: [x, 0.35, z] }, 8))
      add(P.sphere(0.36, OX, { at: [0, 1.3, -3.05] }, 12))
      add(P.sphere(0.2, OX_LIGHT, { at: [0, 1.2, -3.35], scale: [1.2, 0.9, 1] }, 10))
      for (const s of [-1, 1]) add(P.cone(0.07, 0.45, OX_LIGHT, { at: [s * 0.36, 1.62, -3.0], rot: [0, 0, -s * 0.9] }, 8))
      add(P.cyl(0.03, 0.03, 0.6, OX, { at: [0, 1.05, -1.7], rot: [0.6, 0, 0] }, 4))
      break
    }
  }
  return merge(parts)
}

/** How many of each look can show at once. */
const POOL = 14

interface Pool {
  mesh: InstancedMesh
  n: number
}

/** A thing on the wall in play: where it is now (an ox walks), and whether he popped it. */
export interface Live extends Thing {
  /** How far the ox has walked (m). */
  ds: number
  /** Seconds since he bonked it (-1: not), and since he brushed past it (a wobble). */
  popped: number
  wobble: number
}

const m4 = new Matrix4()
const q = new Quaternion()
const tilt = new Quaternion()
const axisX = new Vector3(1, 0, 0)
const axisZ = new Vector3(0, 0, 1)
const up = new Vector3(0, 1, 0)
const v = new Vector3()
const sc = new Vector3()
const pt: [number, number, number] = [0, 0, 0]

export class Obstacles {
  readonly root = new Group()
  private pools = new Map<Model, Pool>()
  private shadows: InstancedMesh
  private halos: InstancedMesh

  constructor(bag: Bag) {
    const blob = blobShadow(1, bag)
    this.shadows = bag.add(new InstancedMesh(blob.geometry, blob.material, POOL * 3))
    this.shadows.frustumCulled = false
    this.shadows.renderOrder = blob.renderOrder
    this.root.add(this.shadows)
    this.halos = bag.add(new InstancedMesh(bag.add(new TorusGeometry(1, 0.043, 6, 36)), bag.add(new MeshBasicMaterial({ color: '#FFFAAF' })), 6))
    this.halos.frustumCulled = false
    this.root.add(this.halos)
    const mat = toon('#ffffff', true)
    for (const id of ['drum', 'baskets', 'bamboo', 'oranges', 'barrel', 'bricks', 'banner', 'lanterns', 'cart', 'ox', 'tanggu', 'chests', 'boards', 'otherHalf'] as Model[]) {
      const geo = bag.add(shape(id))
      const mesh = bag.add(new InstancedMesh(geo, mat, POOL))
      mesh.count = 0
      mesh.frustumCulled = false
      this.root.add(mesh)
      this.pools.set(id, { mesh, n: 0 })
    }
  }

  /** Places the things from `s0` to `s1` along the wall. */
  sync(course: Course, things: Live[], s0: number, s1: number, t: number, runnerS: number, picked?: Live) {
    this.halos.count = 0
    this.shadows.count = 0
    for (const p of this.pools.values()) p.n = 0
    for (const th of things) {
      const s = th.s + th.ds
      if (s < s0 || s > s1) continue
      if (th.popped > 0.35) continue
      const p = this.pools.get(lookOf(th))!
      if (p.n >= POOL) continue
      const at = course.at(s)
      course.pos(s, LANES[th.lane], 0, pt)
      if (th.popped < 0 && this.shadows.count < POOL * 3) {
        q.setFromAxisAngle(up, at.h).multiply(tilt.setFromAxisAngle(axisX, Math.atan(at.grade) - Math.PI / 2))
        sc.set(th.kind === 'T' ? 1.03 : 0.89, th.kind === 'K' ? 0.42 : 0.75, 1)
        this.shadows.setMatrixAt(this.shadows.count++, m4.compose(v.set(pt[0], pt[1] + 0.036, pt[2]), q, sc))
      }
      q.setFromAxisAngle(up, at.h)
      // The same pulsing gold rim invites a tap on the seal and on either blossom.
      const ahead = s - runnerS
      if (th.popped < 0 && (th.kind === 'K' || th.kind === 'T') && ahead > 0.45 && ahead <= BEAT * 2) {
        const radius = (th.kind === 'K' ? 0.52 : 0.72) + (th === picked ? 0.16 : 0.06 * Math.sin(t * 10))
        if (th.kind === 'T') {
          q.multiply(tilt.setFromAxisAngle(axisX, -Math.PI / 2))
          v.set(pt[0], pt[1] + DRUM_TOP + 0.052, pt[2])
        } else v.set(pt[0] + 0.18 * Math.sin(at.h), pt[1] + 1.055, pt[2] + 0.18 * Math.cos(at.h))
        this.halos.setMatrixAt(this.halos.count++, m4.compose(v, q, sc.setScalar(radius)))
        q.setFromAxisAngle(up, at.h)
      }
      if (th.kind === 'K') {
        // The cut seal and both sets of splintered planks fly away from the actual contact point.
        const k = Math.max(0, th.popped) / 0.35
        for (const side of [-1, 1]) {
          const part = side < 0 ? p : this.pools.get('otherHalf')!
          const distance = side * k * 2.65
          v.set(pt[0] + Math.cos(at.h) * distance, pt[1] + k * (2.5 - k * 2.25), pt[2] - Math.sin(at.h) * distance)
          q.setFromAxisAngle(up, at.h + side * k * 1.5).multiply(tilt.setFromAxisAngle(axisZ, -side * k * 1.2))
          part.mesh.setMatrixAt(part.n++, m4.compose(v, q, sc.setScalar(1 - k * k)))
        }
        continue
      }
      // (A pop: a quick swell and gone; a brush: a wobble.)
      const pop = th.popped >= 0 ? 1 + th.popped * 2 : 1
      const shrink = th.popped >= 0 ? Math.max(0, 1 - th.popped / 0.35) : 1
      // (A drum he bounced off: its skin dips and springs back.)
      const boing = th.kind === 'T' && th.wobble > 0 ? Math.cos((0.5 - th.wobble) * 28) * th.wobble ** 2 * 1.4 : 0
      const wob = th.kind !== 'T' && th.wobble > 0 ? Math.sin(th.wobble * 30) * th.wobble * 0.3 : 0
      if (wob) q.multiply(new Quaternion().setFromAxisAngle(v.set(0, 0, 1), wob))
      // (The ox nods as it plods.)
      const bob = th.kind === 'M' ? Math.abs(Math.sin(t * 5 + th.look)) * 0.04 : 0
      sc.set(pop * shrink * (1 + boing * 0.3), (th.popped >= 0 ? 1 / pop : 1) * shrink * (1 - boing), pop * shrink * (1 + boing * 0.3))
      m4.compose(v.set(pt[0], pt[1] + bob, pt[2]), q, sc)
      p.mesh.setMatrixAt(p.n++, m4)
    }
    this.halos.instanceMatrix.needsUpdate = true
    this.shadows.instanceMatrix.needsUpdate = true
    for (const p of this.pools.values()) {
      p.mesh.count = p.n
      p.mesh.instanceMatrix.needsUpdate = true
    }
  }

  get drawn() {
    let n = 0
    for (const p of this.pools.values()) n += p.n
    return n
  }
}

/** What happened when he moved from `sPrev` to `s` (feet at `y` above the walkway, `top` tall, at `lat`, last step at
 *  `latPrev`). A cart holds him up: `support` is the height under him (0 the walkway). */
export interface Contact {
  hit: Live | null
  kind: 'bonk' | 'stumble' | null
  support: number
  /** A thing he went over or under or past close by (for a little whoosh and its wobble). */
  near: Live | null
  /** A drum that throws him, a low thing he came down on (it pops, he hops off), boards he chops through. */
  bounce: Live | null
  stomp: Live | null
  chopped: Live | null
}

/** `vy`: how fast he's rising (m/s; 0 on the ground). */
export function collide(things: Live[], sPrev: number, s: number, lat: number, latPrev: number, y: number, top: number, forgive: number, vy = 0, gate = -1, edge = 0): Contact {
  const out: Contact = { hit: null, kind: null, support: 0, near: null, bounce: null, stomp: null, chopped: null }
  const half = 0.3 - forgive
  const ahead = 0.25
  for (const th of things) {
    if (th.popped >= 0) continue
    const ts = th.s + th.ds
    if (ts > s + 8 || ts + SIZE[th.kind].depth < sPrev - 8) continue
    const size = SIZE[th.kind]
    // Along the wall: a thing spans [ts - depth/2, ts + depth/2] (a cart and an ox run on ahead from ts).
    const long = th.kind === 'C' || th.kind === 'M'
    const a0 = long ? ts : ts - size.depth / 2
    const a1 = long ? ts + size.depth : ts + size.depth / 2
    // On a descent, catch the lip of a springboard. Keep the ordinary side hitbox small.
    const pad = th.kind === 'T' || th.kind === 'D' || th.kind === 'J' || th.kind === 'B'
    const reach = pad && vy < 0 && y >= size.top - 0.35 ? 0.58 + edge : 0.55 + half
    const across = Math.abs(lat - LANES[th.lane]) < Math.min(0.8, reach)
    const acrossBefore = Math.abs(latPrev - LANES[th.lane]) < 0.55 + half
    const alongNow = s + ahead > a0 && s - ahead < a1
    const alongBefore = sPrev + ahead > a0 && sPrev - ahead < a1
    // A thin hurdle or fast lane change can pass entirely between two ticks.
    const passed = !(alongBefore && acrossBefore) && !(alongNow && across) && crosses(latPrev - LANES[th.lane], sPrev - (a0 + a1) / 2,
      lat - LANES[th.lane], s - (a0 + a1) / 2, Math.min(0.8, reach), (a1 - a0) / 2 + ahead)
    if (!passed && (!alongNow || !across)) {
      if (alongNow && Math.abs(lat - LANES[th.lane]) < 1.6) out.near = th
      continue
    }
    // Up and down: is he clear of it?
    if (th.kind === 'C') {
      // The ramp lifts him; the hay holds him. Coming at the side of the bed below the hay is a bump.
      const d = s - ts
      const floor = d < CART_RAMP ? (Math.max(0, d) / CART_RAMP) * CART.roof : CART.roof
      if (y >= floor - 0.35 || (d < CART_RAMP && acrossBefore)) {
        out.support = Math.max(out.support, floor)
        continue
      }
    } else if (th.kind === 'T') {
      // A drum: on it or into it, it throws him (not on his way up through it).
      if (vy <= 0 && y <= size.top + 0.06 && th.wobble <= 0 && s >= ts - 0.35) out.bounce = th
      continue
    } else if (th.kind === 'K' && gate === ts) {
      out.chopped = th
      continue
    } else {
      // Land on an object from above and spring off its lid. Running into its face still bumps.
      if (pad && vy < 0 && y >= size.top - (th.kind === 'B' ? 0.12 : 0.2 + edge) && y <= size.top + 0.05) {
        out.stomp = th
        continue
      }
      const low = size.low ?? 0
      if (y >= size.top - 0.05 || y + top <= low + 0.02) {
        out.near = th
        continue
      }
    }
    out.hit = th
    // Head on (or a missed jump or roll) is a bonk; slipping in from the side while he changes lanes is a stumble.
    out.kind = alongBefore && !acrossBefore ? 'stumble' : 'bonk'
    return out
  }
  return out
}
const CART_RAMP = CART.ramp
