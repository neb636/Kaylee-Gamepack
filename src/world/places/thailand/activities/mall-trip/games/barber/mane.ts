// A mane of strands (the barber's toy, and Dad's hairdo for the rest of the trip): every strand is a chain of
// SEG chunky tapered segments, all of them ONE instanced mesh (one draw call for the
// whole head), so each strand has its own length, color, stiffness and curl. Strands grow in tufts (hair.ts's TUFTS)
// from the scalp (the top, sides and back of the head) and live in the head's own space, so they move
// with it. Their shape is worked out on the CPU whenever something changes: they stick out along the scalp, droop
// with their length, curl when poofed, stand up when spiked, lie down when combed flat, and blow in the dryer's wind,
// never going into the head.
//
// Dad is a modelled vinyl toy whose own hair is a sculpted cap (`Rig.barber`, dad-head.ts). On him the strands are
// only what grows out past his own hair: at his own length nothing sticks out and he looks like himself. The cap
// under them (cap.ts) follows the strands rooted in it: the spray colors it, the dryer poofs it, and a snip on hair
// that is already at his own length shaves that patch down to his mint scalp (the tonic grows it back).
//
// Her tools work on what's under her finger on screen (Salon): `nearest` finds the strands there, `cut` snips every
// strand a finger's sweep crosses (on an iPhone too: it tests the whole sweep, not just where the finger is now).
import { CylinderGeometry, SphereGeometry, Color, DynamicDrawUsage, Group, InstancedMesh, Matrix4, Quaternion, Vector2, Vector3, type BufferGeometry } from 'three'
import type { Rig } from '../../../../../../engine3d/characters/animal'
import type { Look } from '../../../../characters/looks'
import type { Bag } from '../../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../../engine3d/geo'
import { toon } from '../../../../../../engine3d/toon'
import { BOW_COLORS, decodeHair, encodeHair, HAIR_COLORS, LEN_STEPS, NATURAL, TUFTS, type BowId, type ColorId, type Hairdo, type Style } from './hair'
import { Cap } from './cap'

/** Segments per strand, strands per tuft, strands per eyebrow. */
const SEG = 5
const PER = 4
const BROW = 4
/** Over a hair cap (a modelled head): how many steps a combed-up spike sticks out of hair at his own length. */
const SPIKE = 3
/** Over a hair cap: how near the scissors' sweep hair at his own length is shaved (a fraction of their reach on long
 *  strands: a swipe shaves a stripe, not half his head), and how much thicker the strands are than on a code-built head
 *  (they grow out of solid hair, so they read as locks of it rather than twigs). */
const SHAVE = 0.6
/** Over a hair cap: a strand sticking out less than this (steps) is only a stub, so it counts as his own length. */
const STUB = 0.8
/** How far the scissors travel (in their reaches) before they shave what they just trimmed: one swipe across long hair
 *  only trims it, and scrubbing back over it shaves it. */
const AGAIN = 4
const THICK = 1.3

export interface Strand {
  /** Its tuft (TUFTS, TUFTS+1 are the eyebrows). */
  tuft: number
  root: Vector3
  /** Out of the scalp. */
  n: Vector3
  /** 0..LEN_STEPS (fractions while it grows). */
  len: number
  /** -1 combed flat .. 0 as it falls .. 1 spiky. */
  spike: number
  /** 0 straight .. 1 poofed curly. */
  curl: number
  /** How wild it is (it grows wild; a comb tames it). */
  wild: number
  color: ColorId
  /** Its own random lean and curl axis. */
  jit: Vector3
  axis: Vector3
  /** Head-local joints, SEG + 1 of them (root first). */
  joints: Vector3[]
  /** How far the scissors had gone (Mane.travel) when they last trimmed it (a modelled head: AGAIN). */
  trimmed: number
}

/** Head-local points to the screen: the matrix to clip space, and the screen's size in pixels. */
export interface Screen {
  clip: Matrix4
  w: number
  h: number
}

interface Scalp {
  /** Where the strands root (an ellipsoid, head-local), and how far down its sides they grow (dir.y of the lowest). */
  c: Vector3
  r: Vector3
  low: number
  /** What strands never go into: the head (and a unicorn's hair cap). */
  avoid: { c: Vector3; r: Vector3 }[]
  brows: Vector3[]
  browN: Vector3
  /** A modelled head (Dad's): which tufts' colors are his own hair's. */
  own?: string[]
}

/** What a snip down to the scalp leaves (steps). */
const SHAVED = 0.6

const tmp = new Vector3()
const tmp2 = new Vector3()
const q = new Quaternion()
const m = new Matrix4()
const UP = new Vector3(0, 1, 0)
const DOWN = new Vector3(0, -1, 0)
const scl = new Vector3()
const walk = new Vector3()
const BACK = new Vector3(0, 0, -1)
const FACE = new Vector3(0, 0.15, 1).normalize()
const ZERO = new Matrix4().makeScale(0, 0, 0)

/** A tiny repeatable random (a strand's lean is the same every time its hairdo is rebuilt). */
function rand(seed: number) {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453
  return x - Math.floor(x)
}

/** Where strands grow: a modelled head's own hair dome (`Rig.barber`, Dad), or a code-built toy's head from its look. */
function scalpOf(rig: Rig, look: Look | null): Scalp {
  const b = rig.barber
  if (b) {
    // A modelled head: the hair's own dome (the strands root where a ray from its middle leaves the hair cap), and
    // strands stay out of a dome a little smaller, so they lie on his hair instead of floating over it.
    const c = new Vector3(...b.dome.c)
    const r = new Vector3(...b.dome.r)
    return { c, r, low: -0.55, avoid: [{ c: c.clone(), r: r.clone().multiplyScalar(0.93) }], brows: b.brows.map((p) => new Vector3(...p)), browN: new Vector3(0, 0.3, 1).normalize(), own: b.colors }
  }
  if (!look) throw new Error('a code-built head needs its look for the barber')
  const { R, headY } = rig.face
  const head = { c: new Vector3(0, headY, 0), r: new Vector3(R, R, R).multiplyScalar(look.species === 'elephant' ? 1.08 : 1.02) }
  // The foal's forehead is narrower than a sphere and its brows sit farther apart.
  const pony = look.species === 'pony'
  const puppy = look.species === 'puppy'
  const eyeX = (pony ? 0.47 : puppy ? 0.425 : 0.37) * R
  const eyeY = (pony ? 0.06 : look.species === 'unicorn' ? 0.12 : puppy ? 0.11 : 0.05) * R
  const on = (x: number, y: number) => new Vector3(x, headY + y, Math.sqrt(Math.max(0, R * R - x * x - y * y)))
  const brows = [-1, 1].map((s) => on(s * eyeX, eyeY + 0.3 * R))
  // Strands grow from the head itself, from the crown down to `low` (a unicorn's down the back and sides too).
  const scalp = { c: head.c.clone(), r: new Vector3(R, R, R).multiplyScalar(look.species === 'elephant' ? 1.05 : 0.99) }
  if (pony) {
    scalp.r.x *= 0.95
    head.r.x *= 0.95
  }
  const avoid = [head]
  if (look.species === 'unicorn') avoid.push({ c: new Vector3(0, headY + 0.42 * R, -0.12 * R), r: new Vector3(0.924 * R, 0.546 * R, 0.88 * R) })
  // Keep the puppy's spikes on the crown, above the folds of both ears.
  const low = look.species === 'unicorn' ? -0.35 : puppy ? 0.76 : 0.05
  return { ...scalp, low, avoid, brows, browN: new Vector3(0, 0.3, 1).normalize() }
}

/** The colors of the hair as it is (his own mane's, tuft by tuft). */
function ownColor(look: Look, tuft: number) {
  const mane = look.mane ?? [look.dark]
  return mane[tuft % mane.length]
}


/** Each segment is this much thinner than the one before (the tip ends at about a quarter of the root). */
const TAPER = 0.72
/** One tapered segment: radius 1 at y = 0, TAPER at y = 1. A ball at each joint (the knot) rounds the bend, so a
 *  strand reads as one smooth lock. */
function segmentGeometry(): BufferGeometry {
  return new CylinderGeometry(TAPER, 1, 1, 10, 1, true).translate(0, 0.5, 0)
}

export class Mane {
  readonly root = new Group()
  readonly strands: Strand[] = []
  /** Wind from the dryer (head-local direction), and how hard (0..1). */
  readonly wind = { dir: new Vector3(), k: 0 }
  /** Something changed since the last encode (the screen updates the `hair` param). */
  changed = false
  /** The segments and the balls at their joints. */
  private tubes: InstancedMesh
  private knots: InstancedMesh
  private scalp: Scalp
  private R: number
  private dirty = true
  private colors = new Map<string, Color>()
  private bows: { tuft: number; bow: BowId; g: Group; k: number }[] = []
  private bowShapes = new Map<BowId, BufferGeometry>()
  /** A modelled head's own hair under the strands (Dad's, cap.ts), and what it was last shaped from. */
  private cap: Cap | null = null
  private capRise = new Float32Array(0)
  private capPuff = new Float32Array(0)
  private capColors: Color[] = []
  /** The strands rooted in the cap, in its order. */
  private rooted: Strand[] = []
  /** How far the scissors have gone over it, in their reaches (AGAIN). */
  private travel = 0

  /** `look` is a code-built toy's (the barber's kids); a modelled head (Dad's) brings its own hair and colors. */
  constructor(rig: Rig, private look: Look | null, private bag: Bag, hairdo: Hairdo | string = '') {
    this.scalp = scalpOf(rig, look)
    this.R = rig.face.R
    const n = (TUFTS * PER + 2 * BROW) * SEG
    const strand = (geo: BufferGeometry) => {
      const im = bag.add(new InstancedMesh(geo, toon('#ffffff'), n))
      im.instanceMatrix.setUsage(DynamicDrawUsage)
      im.frustumCulled = false
      this.root.add(im)
      return im
    }
    this.tubes = strand(bag.add(segmentGeometry()))
    this.knots = strand(bag.add(new SphereGeometry(1, 10, 7)))
    // A modelled head swaps its own hair for the scalp under it and the hair cap.
    const b = rig.barber
    if (b) {
      for (const o of b.own) o.visible = false
      b.bald.visible = true
      b.cap.visible = true
      this.cap = new Cap(b.cap, bag)
    }
    this.makeStrands()
    if (this.cap) {
      const roots = (this.rooted = this.strands.filter((s) => s.tuft < TUFTS))
      this.cap.bind(roots.map((s) => s.root))
      this.capRise = new Float32Array(roots.length)
      this.capPuff = new Float32Array(roots.length)
    }
    this.set(typeof hairdo === 'string' ? decodeHair(hairdo) : hairdo)
    rig.head.add(this.root)
    // The toy's own back locks give way to the strands.
    if (rig.mane) rig.mane.visible = false
  }

  /** Length in meters of a step (0..LEN_STEPS): a step past his own is a lot longer. */
  meters(step: number) {
    return (step / LEN_STEPS) * 1.55 * this.R
  }
  /** How many steps of a strand show. Over a hair cap, only what has grown past his own length (the cap is the rest),
   *  plus a little spike where it was combed up, so a comb has something to pull out of short hair. */
  private shown(s: Strand) {
    if (!this.cap || s.tuft >= TUFTS) return s.len
    return Math.max(0, s.len - NATURAL) + (s.len > NATURAL - 1 ? SPIKE * Math.max(0, s.spike) : 0)
  }

  private makeStrands() {
    const { c, r, low, brows, browN } = this.scalp
    const golden = Math.PI * (3 - Math.sqrt(5))
    // (On a modelled head: where the ray that way leaves his hair, or nowhere if there is none there.)
    const root = (d: Vector3) => (this.cap ? this.cap.hit(c, tmp.set(d.x * r.x, d.y * r.y, d.z * r.z).normalize()) : new Vector3(d.x * r.x, d.y * r.y, d.z * r.z).add(c))
    // Not on the face: the hairline is high on the forehead (long hair still falls over it as bangs).
    const shows = (d: Vector3) => d.dot(FACE) < 0.52 && (!this.cap || !!root(d))
    // Tufts spread evenly over the scalp: a golden spiral from the crown down to `low`, as many points as it takes for
    // TUFTS of them to show.
    let dirs: Vector3[] = []
    for (let m = TUFTS; dirs.length < TUFTS && m < TUFTS * 6; m++) {
      dirs = []
      for (let t = 0; t < m; t++) {
        const y = 1 - ((t + 0.5) / m) * (1 - low)
        const ring = Math.sqrt(1 - y * y)
        const a = t * golden + 0.6
        const d = new Vector3(Math.cos(a) * ring, y, Math.sin(a) * ring)
        if (shows(d)) dirs.push(d)
      }
    }
    dirs.slice(0, TUFTS).forEach((dir, t) => {
      for (let k = 0; k < PER; k++) {
        const seed = t * 31 + k * 7
        const d = dir.clone()
        for (let spread = 0.42; k && spread > 0.05; spread /= 2) {
          d.copy(dir).add(tmp2.set(rand(seed) - 0.5, rand(seed + 1) - 0.5, rand(seed + 2) - 0.5).multiplyScalar(spread)).normalize()
          if (shows(d)) break
          d.copy(dir)
        }
        const n = new Vector3(d.x / r.x, d.y / r.y, d.z / r.z).normalize()
        this.strands.push(this.strand(t, root(d)!, n, seed))
      }
    })
    brows.forEach((at, b) => {
      for (let k = 0; k < BROW; k++) {
        const root = at.clone().add(tmp.set((k - (BROW - 1) / 2) * 0.09 * this.R, Math.abs(k - (BROW - 1) / 2) * -0.02 * this.R, 0))
        this.strands.push(this.strand(TUFTS + b, root, browN.clone().add(tmp.set((b ? 1 : -1) * 0.25, 0, 0)).normalize(), 900 + b * 13 + k))
      }
    })
  }

  private strand(tuft: number, root: Vector3, n: Vector3, seed: number): Strand {
    return {
      tuft,
      root,
      n,
      len: 0,
      spike: 0,
      curl: 0,
      wild: 0,
      color: 'n',
      jit: new Vector3(rand(seed + 3) - 0.5, rand(seed + 4) - 0.5, rand(seed + 5) - 0.5).normalize(),
      axis: new Vector3().crossVectors(n, tmp.set(rand(seed + 6) - 0.5, 1, rand(seed + 7) - 0.5)).normalize(),
      joints: Array.from({ length: SEG + 1 }, () => root.clone()),
      trimmed: -Infinity,
    }
  }

  // ---------------------------------------------------------------- the hairdo in and out

  set(h: Hairdo) {
    for (const s of this.strands) {
      if (s.tuft >= TUFTS) {
        s.len = h.brows[s.tuft - TUFTS]
        s.spike = s.curl = 0
        s.wild = 0.3
        s.color = 'n'
        continue
      }
      const t = h.tufts[s.tuft]
      s.len = t.len
      s.color = t.color
      s.spike = t.style === 's' ? 1 : t.style === 'f' ? -1 : 0
      s.curl = t.style === 'c' ? 1 : 0
      s.wild = this.wildFor(s.len)
    }
    for (const b of this.bows) b.g.removeFromParent()
    this.bows = []
    for (const b of h.bows) this.addBow(b.tuft, b.bow, true)
    this.dirty = true
  }

  /** Grown past his own, hair gets wild. */
  wildFor(len: number) {
    return Math.min(1, Math.max(0, (len - NATURAL) / 14))
  }

  get hairdo(): Hairdo {
    const tufts = Array.from({ length: TUFTS }, (_, t) => {
      const list = this.strands.filter((s) => s.tuft === t)
      const avg = (f: (s: Strand) => number) => list.reduce((a, s) => a + f(s), 0) / list.length
      const spike = avg((s) => s.spike)
      const curl = avg((s) => s.curl)
      // The color most of its strands have.
      const count = new Map<ColorId, number>()
      for (const s of list) count.set(s.color, (count.get(s.color) ?? 0) + 1)
      const color = [...count.entries()].sort((a, b) => b[1] - a[1])[0][0]
      const style: Style = curl > 0.5 ? 'c' : spike > 0.45 ? 's' : spike < -0.45 ? 'f' : 'n'
      return { len: Math.round(avg((s) => s.len)), color, style }
    })
    const brow = (b: number) => Math.round(Math.max(...this.strands.filter((s) => s.tuft === TUFTS + b).map((s) => s.len)))
    return { tufts, bows: this.bows.map((b) => ({ tuft: b.tuft, bow: b.bow })), brows: [brow(0), brow(1)] }
  }
  get code() {
    return encodeHair(this.hairdo)
  }

  /** Something about these strands changed (a tool worked them). */
  touched() {
    this.dirty = true
    this.changed = true
  }

  colorOf(s: Strand) {
    if (s.color !== 'n') return HAIR_COLORS[s.color]
    const own = this.scalp.own
    if (own || !this.look) return own![s.tuft >= TUFTS ? 0 : s.tuft % own!.length]
    return s.tuft >= TUFTS ? this.look.dark : ownColor(this.look, s.tuft)
  }

  // ---------------------------------------------------------------- bows and clips

  addBow(tuft: number, bow: BowId, quiet = false) {
    if (this.bows.length >= 6) {
      this.bows[0].g.removeFromParent()
      this.bows.shift()
    }
    let geo = this.bowShapes.get(bow)
    if (!geo) {
      geo = this.bag.add(bowGeometry(bow, this.R))
      this.bowShapes.set(bow, geo)
    }
    const g = solid(geo.clone(), this.bag)
    this.root.add(g)
    this.bows.push({ tuft, bow, g, k: quiet ? 1 : 0 })
    if (!quiet) this.changed = true
    this.dirty = true
  }
  /** The tuft whose roots are nearest a head-local point. */
  tuftNear(local: Vector3) {
    let best = 0
    let d = Infinity
    for (const s of this.strands) {
      if (s.tuft >= TUFTS) continue
      const dd = s.joints[Math.min(2, SEG)].distanceTo(local)
      if (dd < d) {
        d = dd
        best = s.tuft
      }
    }
    return best
  }

  // ---------------------------------------------------------------- where the strands are on screen

  /** The strands near a screen point (`toPx`: a head-local point to screen pixels), with how near (1 right there). */
  nearest(x: number, y: number, rPx: number, toPx: (v: Vector3) => Vector2 | null, fn: (s: Strand, k: number, at: Vector3) => void) {
    let hits = 0
    for (const s of this.strands) {
      if (s.len < 0.05 && s.tuft >= TUFTS) {
        // A bare brow still listens (the tonic grows it from nothing).
        const p = toPx(s.root)
        if (p && Math.hypot(p.x - x, p.y - y) < rPx) {
          fn(s, 1 - Math.hypot(p.x - x, p.y - y) / rPx, s.root)
          hits++
        }
        continue
      }
      let best = Infinity
      let at = s.root
      for (const j of s.joints) {
        const p = toPx(j)
        if (!p) continue
        const d = Math.hypot(p.x - x, p.y - y)
        if (d < best) {
          best = d
          at = j
        }
      }
      if (best < rPx) {
        fn(s, 1 - best / rPx, at)
        hits++
      }
    }
    return hits
  }

  /** The scissors were put down: the next stroke may shave what this one trimmed. */
  strokeDone() {
    this.travel += AGAIN
  }

  /** How far up the cap is at a strand's root (0 shaved .. 1 his own length). */
  private rise(s: Strand) {
    return Math.max(0, Math.min(1, (s.len - 1) / (NATURAL - 2)))
  }

  /** Over his hair cap: every bit of his own hair under the sweep comes off, wherever its strands are rooted (his
   *  fringe and the ends by his ears are a long way from any root). */
  private shave(a: Vector2, b: Vector2, rPx: number, screen: Screen, fell: { at: Vector3; color: string; size: number }[]) {
    const cap = this.cap
    if (!cap) return
    this.rooted.forEach((s, i) => (this.capRise[i] = this.rise(s)))
    // (One matrix for all of them: the cap has thousands of points, and this runs on every move of her finger.)
    const e = cap.toScreen(m, screen.clip).elements
    const under = (x: number, y: number, z: number) => {
      const w = e[3] * x + e[7] * y + e[11] * z + e[15]
      const px = (((e[0] * x + e[4] * y + e[8] * z + e[12]) / w + 1) / 2) * screen.w
      const py = ((1 - (e[1] * x + e[5] * y + e[9] * z + e[13]) / w) / 2) * screen.h
      return distToSeg(px, py, a, b) < rPx
    }
    const can = (i: number) => this.shown(this.rooted[i]) < STUB && this.travel - this.rooted[i].trimmed >= AGAIN
    for (const i of cap.under(this.capRise, under, can)) {
      const s = this.rooted[i]
      fell.push({ at: s.root.clone(), color: this.colorOf(s), size: 0.07 * this.R })
      s.len = SHAVED
      s.spike = s.curl = 0
    }
  }

  /** Snips every strand the sweep from a to b crosses (within rPx). Returns the bits that fall (head-local, color). */
  cut(a: Vector2, b: Vector2, rPx: number, toPx: (v: Vector3) => Vector2 | null, screen: Screen) {
    const fell: { at: Vector3; color: string; size: number }[] = []
    this.travel += a.distanceTo(b) / rPx
    this.shave(a, b, rPx * SHAVE, screen, fell)
    for (const s of this.strands) {
      const brow = s.tuft >= TUFTS
      const capped = !!this.cap && !brow
      if (capped ? this.shown(s) < STUB : s.len <= (brow ? 0.05 : SHAVED + 0.2)) continue
      const pts = s.joints.map(toPx)
      let cutAt = -1
      for (let j = 1; j < pts.length && cutAt < 0; j++) {
        const p0 = pts[j - 1]
        const p1 = pts[j]
        if (!p0 || !p1) continue
        const f = segSeg(a, b, p0, p1, rPx)
        if (f >= 0) cutAt = j - 1 + f
      }
      if (cutAt < 0) continue
      const long = capped ? this.shown(s) : s.len
      let keep = (cutAt / SEG) * long
      // (A stub that's too short to see goes too, or it could never be cut.)
      if (capped || brow) keep = keep < STUB ? 0 : keep
      else keep = Math.max(SHAVED, keep)
      if (capped) s.trimmed = this.travel
      if (keep > long - 0.4) continue
      // The bit that falls: from the cut to the tip.
      const from = Math.floor(cutAt)
      for (let j = from + 1; j <= SEG; j++) fell.push({ at: s.joints[j].clone(), color: this.colorOf(s), size: 0.05 * this.R + 0.012 * (long - keep) })
      if (capped) {
        // Over his hair cap a strand is what grew past his own length, plus a combed-up spike: the spike goes last.
        s.spike = Math.min(s.spike, keep / SPIKE)
        s.len = Math.min(s.len, NATURAL + Math.max(0, keep - SPIKE * Math.max(0, s.spike)))
      } else s.len = keep
    }
    if (fell.length) this.touched()
    return fell
  }

  // ---------------------------------------------------------------- shape

  update(dt: number, t: number) {
    for (const b of this.bows) b.k = Math.min(1, b.k + dt / 0.3)
    if (!this.dirty && this.wind.k < 0.01) return
    if (this.dirty) this.shapeCap()
    this.dirty = false
    const R = this.R
    let i = 0
    for (const s of this.strands) {
      this.shape(s, t)
      const L = this.meters(this.shown(s))
      const base = (s.tuft >= TUFTS ? 0.055 : this.cap ? 0.105 * THICK : 0.105) * R
      const color = this.color(this.colorOf(s))
      // Thick at the root, thin at the tip; short hair stays a little chunkier.
      let rr = base * (0.8 + 0.2 * Math.min(1, 6 / Math.max(1, s.len)))
      for (let j = 0; j < SEG; j++) {
        if (L < 0.004) {
          for (const im of [this.tubes, this.knots]) im.setMatrixAt(i, ZERO)
          i++
          continue
        }
        const a = s.joints[j]
        const b = s.joints[j + 1]
        tmp.subVectors(b, a)
        const len = tmp.length()
        q.setFromUnitVectors(UP, len > 1e-6 ? tmp.divideScalar(len) : UP)
        m.compose(a, q, scl.set(rr, len, rr))
        this.tubes.setMatrixAt(i, m)
        this.tubes.setColorAt(i, color)
        rr *= TAPER
        m.compose(b, q, scl.set(rr, rr, rr))
        this.knots.setMatrixAt(i, m)
        this.knots.setColorAt(i++, color)
      }
    }
    for (const im of [this.tubes, this.knots]) {
      im.instanceMatrix.needsUpdate = true
      if (im.instanceColor) im.instanceColor.needsUpdate = true
    }
    // Bows sit in the hair, a little way up their tuft (they ride the strands as they move).
    for (const b of this.bows) {
      const s = this.strands.find((x) => x.tuft === b.tuft)!
      const at = s.joints[Math.min(SEG, Math.max(1, Math.round(SEG * 0.35)))]
      b.g.position.copy(at).addScaledVector(s.n, 0.04 * R)
      b.g.quaternion.setFromUnitVectors(new Vector3(0, 0, 1), s.n)
      const k = b.k < 1 ? 1 + Math.sin(b.k * Math.PI) * 0.4 : 1
      b.g.scale.setScalar(Math.max(0.01, b.k) * k)
    }
    if (this.bows.some((b) => b.k < 1)) this.dirty = true
  }

  private color(hex: string) {
    let c = this.colors.get(hex)
    if (!c) {
      c = new Color(hex)
      this.colors.set(hex, c)
    }
    return c
  }

  /** Where each joint of a strand is now: out of the scalp, then bending with gravity, curl, wildness and wind. */
  private shape(s: Strand, t: number) {
    const L = this.meters(this.shown(s))
    const seg = L / SEG
    const brow = s.tuft >= TUFTS
    // As it falls: out of the scalp, leaning down. Spiky: straight out. Combed flat: along the scalp, down and back.
    const fall = tmp2.copy(DOWN).addScaledVector(BACK, 0.5)
    fall.addScaledVector(s.n, -fall.dot(s.n))
    if (fall.lengthSq() < 1e-4) fall.set(0, 0, -1)
    fall.normalize()
    const d = s.n.clone().addScaledVector(DOWN, brow ? 0.1 : 0.35)
    if (s.spike > 0) d.lerp(s.n, s.spike)
    else d.lerp(fall, -s.spike * 0.8)
    d.addScaledVector(s.jit, 0.25 + s.wild * 0.4).normalize()
    // Poofed: more volume (out from the head) and a curl round its own axis.
    if (s.curl > 0) d.lerp(s.n, s.curl * 0.35).normalize()
    const stiff = Math.max(0, s.spike)
    const droop = (0.07 + Math.min(0.5, L / (2.2 * this.R))) * (1 - stiff * 0.92) * (s.spike < 0 ? 1.6 : 1) * (1 - s.curl * 0.5)
    s.joints[0].copy(s.root)
    const p = walk.copy(s.root)
    const w = this.wind
    for (let j = 1; j <= SEG; j++) {
      d.addScaledVector(DOWN, droop)
      if (s.curl > 0) d.applyAxisAngle(s.axis, s.curl * 1.15)
      if (s.wild > 0) d.addScaledVector(s.jit, s.wild * 0.22 * Math.sin(j * 1.7 + s.tuft))
      if (w.k > 0.01) d.addScaledVector(w.dir, w.k * (0.55 + 0.35 * Math.sin(t * 17 + s.tuft * 1.3 + j))).addScaledVector(s.axis, w.k * 0.25 * Math.sin(t * 23 + s.tuft))
      d.normalize()
      const next = s.joints[j].copy(p).addScaledVector(d, seg)
      // Hair falls round the head, never into it (and keeps going from where it really is).
      this.pushOut(next)
      if (seg > 1e-5) d.subVectors(next, p).normalize()
      p.copy(next)
    }
  }

  /** A modelled head's hair cap, from the strands rooted in it: up where they are his own length or longer and sunk
   *  where they were shaved, in their colors, standing out a little under long hair and a lot when poofed. */
  private shapeCap() {
    const cap = this.cap
    if (!cap) return
    let i = 0
    for (const s of this.strands) {
      if (s.tuft >= TUFTS) continue
      this.capRise[i] = this.rise(s)
      this.capPuff[i] = this.R * (0.1 * s.curl + 0.05 * Math.min(1, Math.max(0, s.len - NATURAL) / 10) + 0.03 * Math.max(0, s.spike))
      // (His own hair is one brown on the cap; only the strands take its two browns in turn.)
      this.capColors[i++] = this.color(s.color === 'n' ? this.scalp.own![0] : this.colorOf(s))
    }
    cap.shape(this.capRise, this.capPuff, this.capColors)
  }

  private pushOut(p: Vector3) {
    for (const e of this.scalp.avoid) {
      tmp.subVectors(p, e.c).divide(e.r)
      const l = tmp.length()
      if (l < 1.05 && l > 1e-6) p.copy(tmp.multiplyScalar(1.05 / l).multiply(e.r).add(e.c))
    }
  }
}

/** Where along the segment p0-p1 a finger's sweep a-b crosses it, within r (0..1), or -1. */
function segSeg(a: Vector2, b: Vector2, p0: Vector2, p1: Vector2, r: number) {
  let best = -1
  let bd = r
  for (let i = 0; i <= 6; i++) {
    const f = i / 6
    const x = p0.x + (p1.x - p0.x) * f
    const y = p0.y + (p1.y - p0.y) * f
    const d = distToSeg(x, y, a, b)
    if (d < bd) {
      bd = d
      best = f
    }
  }
  return best
}
function distToSeg(x: number, y: number, a: Vector2, b: Vector2) {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const l2 = dx * dx + dy * dy
  const k = l2 > 0 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2)) : 0
  return Math.hypot(x - a.x - dx * k, y - a.y - dy * k)
}

/** A bow (two loops and a knot) or a hair clip (a little rounded bar with a star), facing +z. */
function bowGeometry(bow: BowId, R: number) {
  const c = BOW_COLORS[bow.toLowerCase()]
  const k = R * 1.25
  if (bow === bow.toUpperCase()) return merge([P.rbox(0.26 * k, 0.07 * k, 0.05 * k, 0.03 * k, c, { rot: [0, 0, 0.3] }), P.sphere(0.07 * k, '#FFFFFF', { at: [0, 0, 0.03 * k], scale: [1, 1, 0.5] })])
  return merge([...[-1, 1].map((s) => P.cone(0.13 * k, 0.2 * k, c, { at: [s * 0.11 * k, 0, 0], rot: [0, 0, s * Math.PI / 2], scale: [1, 1, 0.55] })), P.sphere(0.065 * k, c)])
}

/** Dad keeps his hairdo for the rest of the trip: strands for a `hair` code on his modelled head (nothing for his own
 *  hair). */
export function wearHair(rig: Rig, code: string, bag: Bag): Mane | null {
  if (!code) return null
  const mane = new Mane(rig, null, bag, code)
  mane.update(0, 0)
  return mane
}
