// Who else is on the road (the road kit, plan: nan-trip.md in git history): oncoming songthaews, scooters, tuk-tuks and the
// little car that comes round a blind bend, and the animals that share the road (a water buffalo that ambles across,
// chickens that flap off it, a monkey on the guard rail). They keep to THEIR left (her right, lat < 0), and they never
// crash into her: if she drifts onto their side, they pull onto the verge, stop and toot a tune until she's past.
// Every one of them reacts to a tap. Pure behavior plus toy models; the drive (activities/nan-trip/drive/) says when.
import { Euler, Group, MeshBasicMaterial, Quaternion, Vector3, type BufferGeometry, type ColorRepresentation } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { blobShadow, merge, P, solid, type V3 } from '../../../../engine3d/geo'
import { PAL } from '../../../../engine3d/toon'
import { buildMiniCar, buildScooter, buildTuktuk, type Local } from '../vehicles/locals'
import { buildSongthaew } from '../vehicles/songthaew'
import type { HeightField } from './build'
import type { Road } from './road'
import { wrapAngle } from '../../../../../sdk/math'
import { Timers } from '../../../../../sdk'

export type MoverKind = 'songthaew' | 'scooter' | 'tuktuk' | 'car'

export interface MoverPlan {
  kind: MoverKind
  /** It sets off when she gets this far along the road (s). */
  when: number
  /** Where it sets off from (s), coming toward her. */
  from: number
  speed: number
  /** The car behind a blind bend (its round mirror shows it coming): it beeps back if she beeps first. */
  blind?: number
}

export interface TrafficPlan {
  movers: MoverPlan[]
  /** A buffalo grazing beside the road at each `s`; it ambles across as she comes. */
  buffalo: number[]
  /** A little flock of chickens pecking on the road at each `s`. */
  chickens: number[]
  /** A monkey sitting on the guard rail (s, side). */
  monkeys: { s: number; side: number }[]
}

export interface TrafficEvents {
  /** An oncoming driver toots (`tune`: a happy little tune, she's on their side). */
  toot(kind: MoverKind, tune: boolean): void
  /** The blind bend's car beeps back. */
  beepBack(): void
  moo(): void
  cluck(): void
  chatter(): void
  /** Something oncoming is about to go by her (once each; for its engine's sound). */
  pass?(kind: MoverKind): void
  /** Feathers or dust at a spot. */
  puff(x: number, y: number, z: number): void
}

/** Where she is on the road (the drive's car). */
export interface Her {
  s: number
  lat: number
  speed: number
}

interface Mover {
  plan: MoverPlan
  root: Group
  body: Group
  wheels: Group[]
  lamps: MeshBasicMaterial | null
  /** Who's aboard a scooter, tuk-tuk or car (they wave). */
  local: Local | null
  s: number
  lat: number
  v: number
  state: 'wait' | 'go' | 'gone'
  /** Pulled onto the verge for her (and tooted). */
  yielded: boolean
  replied: boolean
  /** Gone by her (its pass sound played). */
  passed: boolean
  hop: number
  i: number
}

interface Buffalo {
  root: Group
  head: Group
  legs: Group[]
  s: number
  side: number
  lat: number
  state: 'graze' | 'cross' | 'done'
  hurry: number
  hop: number
  i: number
}

interface Chicken {
  root: Group
  wings: Group[]
  s: number
  lat: number
  to: number
  y: number
  vy: number
  state: 'peck' | 'flee' | 'safe'
}
interface Flock {
  s: number
  birds: Chicken[]
  fled: boolean
}

interface Monkey {
  root: Group
  arm: Group
  s: number
  /** The side with the rail (where it sits to start). */
  side: number
  /** Across the road now, and where it's leaping to (the rail, or the verge on the other side). */
  lat: number
  to: number
  /** How high its feet are over the road: up on the rail, or down on the verge. */
  base: number
  /** Seconds before it leaps again. */
  cool: number
  hop: number
  y: number
  vy: number
  waved: boolean
}

const LANE = 0.5
/** A monkey leaps across the road while the Pajero is still far off if it's driving this close (across the road) to
 *  it, and skips further out when she's near if she's closer than MONKEY_CLEAR (half the car, the monkey, room). */
const MONKEY_SIDE = 4.2
const MONKEY_CLEAR = 2.8

/** A water buffalo's big horns (the road's and the rice farm's): each a crescent out from the top of the head, down a
 *  little, then curling up, swept back, with a pointed tip; the left one is the right one mirrored. `root` is where the
 *  right horn leaves the head (head space, facing +z), `r` the curl's radius, `tube` the horn's thickness. */
export function buffaloHorns(root: V3, r: number, tube: number, color: ColorRepresentation = '#EDE3D2', back = 0.45): BufferGeometry[] {
  const ARC = 2.0
  const parts: BufferGeometry[] = []
  for (const s of [-1, 1]) {
    // The right horn's arc runs from just inside the bottom of its circle round to just past the outside; the left
    // one is the same arc mirrored, so it starts at its tip and ends at the head.
    const a0 = s > 0 ? -Math.PI / 2 - 0.2 : Math.PI / 2 + 0.2 - ARC + Math.PI
    const rot: V3 = [-back, 0, a0]
    const q = new Quaternion().setFromEuler(new Euler(...rot))
    const on = (a: number) => new Vector3(Math.cos(a) * r, Math.sin(a) * r, 0).applyQuaternion(q)
    const [base, end] = s > 0 ? [0, ARC] : [ARC, 0]
    const centre = new Vector3(s * root[0], root[1], root[2]).sub(on(base))
    parts.push(P.torus(r, tube, color, { at: centre.toArray(), rot }, ARC))
    // The tip carries on along the curl.
    const along = new Vector3(-Math.sin(end), Math.cos(end), 0).multiplyScalar(s).applyQuaternion(q)
    const len = tube * 3
    const tip = on(end).add(centre).addScaledVector(along, len / 2)
    const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), along))
    parts.push(P.cone(tube, len, color, { at: tip.toArray(), rot: [e.x, e.y, e.z] }, 10))
  }
  return parts
}
/** A water buffalo toy (the road's, and the rice steps' in the Nan Mountain Cup): a big rounded lavender-grey body,
 *  its head on its own pivot (grazing, looking up), the big horns, and a leg pivot at each corner. Faces +z, feet on
 *  the ground at the origin. */
export function buildBuffaloToy(bag: Bag) {
  const root = new Group()
  const C = '#6F6884'
  const body = solid(merge([P.rbox(1.15, 1.0, 2.1, 0.4, C, { at: [0, 1.15, 0] }), P.cyl(0.05, 0.03, 0.6, C, { at: [0, 1.1, -1.15], rot: [0.4, 0, 0] })]), bag, 2)
  root.add(body)
  const head = new Group()
  head.position.set(0, 1.45, 1.05)
  head.add(solid(merge([
    P.rbox(0.62, 0.6, 0.8, 0.25, C, { at: [0, -0.1, 0.35] }),
    P.rbox(0.5, 0.32, 0.3, 0.12, '#9C93AE', { at: [0, -0.26, 0.74] }),
    ...buffaloHorns([0.24, 0.14, 0.18], 0.34, 0.07),
    ...[-1, 1].map((k) => P.sphere(0.06, PAL.ink, { at: [k * 0.24, 0.05, 0.62] })),
  ]), bag, 2))
  root.add(head)
  const legs = [[-0.38, 0.7], [0.38, -0.7], [0.38, 0.7], [-0.38, -0.7]].map(([x, z]) => {
    const l = new Group()
    l.position.set(x, 0.75, z)
    l.add(solid(P.rbox(0.24, 0.8, 0.26, 0.08, C, { at: [0, -0.38, 0] }), bag, 2))
    root.add(l)
    return l
  })
  root.add(blobShadow(1.4, bag))
  return { root, head, legs }
}

export class Traffic {
  /** Its delayed callbacks: cancelled when it's disposed. */
  readonly timers = new Timers()

  /** Cancels its pending callbacks: its owner is going away. */
  dispose() {
    this.timers.dispose()
  }
  readonly root = new Group()
  readonly movers: Mover[] = []
  readonly buffalo: Buffalo[] = []
  readonly flocks: Flock[] = []
  readonly monkeys: Monkey[] = []
  /** How many times something reacted to her (QA). */
  counts = { yields: 0, replies: 0, crossings: 0, flaps: 0 }

  constructor(
    private road: Road,
    private field: HeightField,
    plan: TrafficPlan,
    bag: Bag,
  ) {
    plan.movers.forEach((p, i) => this.movers.push(this.mover(p, i, bag)))
    plan.buffalo.forEach((s, i) => this.buffalo.push(this.buildBuffalo(s, i % 2 ? -1 : 1, i, bag)))
    for (const s of plan.chickens) this.flocks.push({ s, fled: false, birds: [-1.6, 0.4, 2.1].map((lat, k) => this.buildChicken(s + k * 1.3 - 1.3, lat, bag)) })
    for (const m of plan.monkeys) this.monkeys.push(this.buildMonkey(m.s, m.side, bag))
  }

  // ---------------------------------------------------------------- per frame

  update(dt: number, t: number, her: Her, ev: TrafficEvents) {
    for (const m of this.movers) this.moveMover(m, dt, t, her, ev)
    for (const b of this.buffalo) this.moveBuffalo(b, dt, t, her, ev)
    for (const f of this.flocks) this.moveFlock(f, dt, t, her, ev)
    for (const m of this.monkeys) this.moveMonkey(m, dt, t, her)
  }

  /** Meters to the nearest thing on the road ahead that she has to stop for (a buffalo crossing), or Infinity. */
  blockAhead(her: Her) {
    let best = Infinity
    for (const b of this.buffalo) {
      if (b.state !== 'cross' || Math.abs(b.lat) > this.road.half + 1.4) continue
      const gap = b.s - her.s
      if (gap > 0 && gap < best) best = gap
    }
    return best
  }

  /** Is the blind bend's car hidden behind its bend right now (the mirror shows it, and a beep gets one back)? */
  blindWarning(her: Her) {
    for (const m of this.movers)
      if (m.plan.blind !== undefined && m.state === 'go' && !m.replied && m.s > her.s + 6) return m.plan.blind
    return null
  }

  /** She beeped: the blind car beeps back, a buffalo moos back (and hurries), chickens scatter. */
  honk(her: Her, ev: TrafficEvents) {
    let heard = false
    for (const m of this.movers)
      if (m.plan.blind !== undefined && m.state === 'go' && !m.replied && m.s - her.s < 70) {
        m.replied = true
        this.counts.replies++
        m.hop = 1
        if (m.local) m.local.wave = 2
        this.timers.later(() => ev.beepBack(), 380)
        heard = true
      }
    for (const b of this.buffalo)
      if (Math.abs(b.s - her.s) < 45 && b.state !== 'done') {
        b.hurry = 2.2
        b.hop = 1
        this.timers.later(() => ev.moo(), 300)
        heard = true
      }
    for (const f of this.flocks) if (Math.abs(f.s - her.s) < 30 && !f.fled) this.scatter(f, ev)
    return heard
  }

  /** A tap on one of them (its tap target id). */
  poke(id: string, ev: TrafficEvents) {
    const [kind, n] = id.split(':')
    const i = Number(n)
    if (kind === 'mover') {
      const m = this.movers[i]
      m.hop = 1
      if (m.local) m.local.wave = 2.2
      ev.toot(m.plan.kind, true)
    } else if (kind === 'buffalo') {
      const b = this.buffalo[i]
      b.hop = 1
      ev.moo()
    } else if (kind === 'chickens') {
      const f = this.flocks[i]
      for (const c of f.birds) if (c.y <= 0) c.vy = 4
      ev.cluck()
      const c = f.birds[1]
      ev.puff(c.root.position.x, c.root.position.y + 0.4, c.root.position.z)
    } else if (kind === 'monkey') {
      const m = this.monkeys[i]
      if (m.y <= 0) m.vy = 5
      m.hop = 1
      ev.chatter()
    }
  }

  /** Where each tap target sits (null: not on the road now). */
  anchorAt(id: string, her: Her): { at: Vector3; r: number } | null {
    const [kind, n] = id.split(':')
    const i = Number(n)
    const near = (s: number) => s - her.s > -12 && s - her.s < 70
    if (kind === 'mover') {
      const m = this.movers[i]
      if (!m || m.state !== 'go' || !near(m.s)) return null
      return { at: m.root.getWorldPosition(new Vector3()).setY(m.root.position.y + 1.3), r: 1.6 }
    }
    if (kind === 'buffalo') {
      const b = this.buffalo[i]
      if (!b || !near(b.s)) return null
      return { at: b.root.getWorldPosition(new Vector3()).setY(b.root.position.y + 1.2), r: 1.4 }
    }
    if (kind === 'chickens') {
      const f = this.flocks[i]
      if (!f || !near(f.s)) return null
      return { at: f.birds[1].root.getWorldPosition(new Vector3()).setY(f.birds[1].root.position.y + 0.4), r: 1.2 }
    }
    if (kind === 'monkey') {
      const m = this.monkeys[i]
      if (!m || !near(m.s)) return null
      return { at: m.root.getWorldPosition(new Vector3()).setY(m.root.position.y + 0.6), r: 0.8 }
    }
    return null
  }

  qa() {
    return {
      movers: this.movers.map((m) => ({ kind: m.plan.kind, state: m.state, s: Math.round(m.s), lat: Math.round(m.lat * 10) / 10, yielded: m.yielded, replied: m.replied })),
      buffalo: this.buffalo.map((b) => b.state),
      chickens: this.flocks.map((f) => f.fled),
      monkeys: this.monkeys.map((m) => ({ s: Math.round(m.s), lat: Math.round(m.lat * 10) / 10 })),
      ...this.counts,
    }
  }

  // ---------------------------------------------------------------- the oncoming traffic

  private moveMover(m: Mover, dt: number, t: number, her: Her, ev: TrafficEvents) {
    const half = this.road.half
    if (m.state === 'wait') {
      if (her.s < m.plan.when) return
      m.state = 'go'
      m.s = Math.max(m.plan.from, her.s + 35)
      m.lat = -half * LANE
      m.v = m.plan.speed
      m.root.visible = true
    }
    if (m.state !== 'go') return
    const gap = m.s - her.s
    // She's over the middle line (her car is about a meter either side of her lat), and it's coming: onto the verge,
    // stop, and toot her a happy tune.
    const inTheWay = her.lat < 1.3 && gap > -4 && gap < 34
    let wantLat = -half * LANE
    let wantV = m.plan.speed
    if (inTheWay) {
      wantLat = -(half + 0.9)
      wantV = gap < 16 ? 0 : m.plan.speed * 0.4
      if (!m.yielded) {
        m.yielded = true
        this.counts.yields++
        ev.toot(m.plan.kind, true)
      }
    } else if (m.yielded && gap < -4) m.yielded = false
    // Never into her, whatever happens.
    if (gap > 0 && gap < 9 && Math.abs(m.lat - her.lat) < 2.6) wantV = 0
    m.v += (wantV - m.v) * (1 - Math.exp(-dt * 2.5))
    m.lat += (wantLat - m.lat) * (1 - Math.exp(-dt * 2))
    m.s -= m.v * dt
    if (!m.passed && m.v > 1 && gap < 14) {
      m.passed = true
      ev.pass?.(m.plan.kind)
      // Everyone aboard waves as they go by.
      if (m.local) m.local.wave = Math.max(m.local.wave, 1.8)
    }
    // The blind car beeps first if she hasn't, as it comes round (friendly: no failing).
    if (m.plan.blind !== undefined && !m.replied && gap < 22) {
      m.replied = true
      ev.toot('car', false)
    }
    if (m.s < her.s - 60 || m.s <= 0) {
      m.state = 'gone'
      m.root.visible = false
      return
    }
    const p = this.road.spotAt(m.s, m.lat)
    m.root.position.set(p.x, p.y, p.z)
    m.root.rotation.y = p.heading + Math.PI
    m.hop = Math.max(0, m.hop - dt * 2.5)
    m.body.position.y = Math.abs(Math.sin(t * 9 + m.i)) * 0.03 * Math.min(1, m.v / 3) + Math.sin(m.hop * Math.PI) * 0.35
    // (The songthaew is built facing +x, so its wheels roll forward about -z, as everywhere else it drives.)
    const roll = (m.v * dt) / 0.3
    for (const w of m.wheels) {
      if (m.plan.kind === 'songthaew') w.rotation.z -= roll
      else w.rotation.x += roll
    }
    m.local?.update(dt, t)
    if (m.lamps) m.lamps.color.set(m.replied && Math.sin(t * 18) > 0 ? '#FFFFFF' : '#FFF1B8')
  }

  private mover(plan: MoverPlan, i: number, bag: Bag): Mover {
    const root = new Group()
    const body = new Group()
    root.add(body)
    let wheels: Group[] = []
    let lamps: MeshBasicMaterial | null = null
    let local: Local | null = null
    if (plan.kind === 'songthaew') {
      const st = buildSongthaew(bag)
      // (It faces +x: turned to face +z like the others.)
      st.root.rotation.y = -Math.PI / 2
      body.add(st.root)
      wheels = st.wheels
    } else {
      // The scooters, tuk-tuks and the little car, with Nan folk aboard (vehicles/locals.ts).
      const build = plan.kind === 'scooter' ? buildScooter : plan.kind === 'tuktuk' ? buildTuktuk : buildMiniCar
      local = build(i, bag)
      body.add(local.root)
      wheels = local.wheels
      // (Only the blind bend's car flashes its lamps.)
      if (plan.kind === 'car') lamps = local.lamps
    }
    root.add(blobShadow(plan.kind === 'scooter' ? 0.9 : 1.9, bag))
    root.visible = false
    this.root.add(root)
    return { plan, root, body, wheels, lamps, local, s: plan.from, lat: 0, v: 0, state: 'wait', yielded: false, replied: false, passed: false, hop: 0, i }
  }

  // ---------------------------------------------------------------- the animals

  private moveBuffalo(b: Buffalo, dt: number, t: number, her: Her, ev: TrafficEvents) {
    const half = this.road.half
    const far = half + 3.6
    if (b.state === 'graze' && her.s > b.s - 44) {
      b.state = 'cross'
      this.counts.crossings++
      ev.moo()
    }
    let walking = false
    if (b.state === 'cross') {
      const to = -b.side * far
      const step = 1.5 * (1 + b.hurry) * dt
      b.lat += Math.sign(to - b.lat) * Math.min(step, Math.abs(to - b.lat))
      walking = true
      if (Math.abs(to - b.lat) < 0.01) b.state = 'done'
    }
    b.hurry = Math.max(0, b.hurry - dt * 0.4)
    const p = this.road.spotAt(b.s, b.lat)
    const y = Math.abs(b.lat) < half + 1.4 ? p.y : this.field.at(p.x, p.z)
    b.hop = Math.max(0, b.hop - dt * 2.2)
    b.root.position.set(p.x, y + Math.sin(b.hop * Math.PI) * 0.45, p.z)
    // Facing the way it walks across (or along the road, grazing).
    const across = p.heading + (b.side > 0 ? -Math.PI / 2 : Math.PI / 2)
    const want = b.state === 'cross' ? across : b.state === 'graze' ? p.heading + b.side * 0.5 : across + Math.PI * 0.4
    b.root.rotation.y += wrapAngle(want - b.root.rotation.y) * (1 - Math.exp(-dt * 3))
    // Head down grazing, up walking; the legs swing.
    b.head.rotation.x = walking ? Math.sin(t * 5) * 0.08 : 0.5 + Math.sin(t * 1.3 + b.i) * 0.15
    b.legs.forEach((l, k) => (l.rotation.x = walking ? Math.sin(t * 6 * (1 + b.hurry * 0.5) + (k % 2) * Math.PI + (k > 1 ? Math.PI / 2 : 0)) * 0.4 : 0))
  }

  private buildBuffalo(s: number, side: number, i: number, bag: Bag): Buffalo {
    const { root, head, legs } = buildBuffaloToy(bag)
    this.root.add(root)
    return { root, head, legs, s, side, lat: side * (this.road.half + 3.6), state: 'graze', hurry: 0, hop: 0, i }
  }

  private scatter(f: Flock, ev: TrafficEvents) {
    f.fled = true
    this.counts.flaps++
    ev.cluck()
    for (const c of f.birds) {
      c.state = 'flee'
      c.to = (Math.sign(c.lat) || 1) * (this.road.half + 3.5)
      c.vy = 3.5
      ev.puff(c.root.position.x, c.root.position.y + 0.3, c.root.position.z)
    }
  }

  private moveFlock(f: Flock, dt: number, t: number, her: Her, ev: TrafficEvents) {
    if (!f.fled && her.s > f.s - 17) this.scatter(f, ev)
    for (const c of f.birds) {
      if (c.state === 'flee') {
        c.lat += Math.sign(c.to - c.lat) * Math.min(4.5 * dt, Math.abs(c.to - c.lat))
        if (Math.abs(c.to - c.lat) < 0.01) c.state = 'safe'
      }
      c.vy -= 16 * dt
      c.y = Math.max(0, c.y + c.vy * dt)
      if (c.y <= 0) c.vy = c.state === 'flee' ? 3.2 : Math.max(0, c.vy)
      const p = this.road.spotAt(c.s, c.lat)
      const g = Math.abs(c.lat) < this.road.half + 1.4 ? p.y : this.field.at(p.x, p.z)
      c.root.position.set(p.x, g + c.y, p.z)
      c.root.rotation.y = c.state === 'peck' ? p.heading + Math.sin(t * 0.7 + c.lat) * 2 : p.heading + Math.sign(c.to - c.lat || 1) * (Math.PI / 2)
      // Pecking: the whole bird tips forward now and then; fleeing: wings flap.
      c.root.rotation.x = c.state === 'peck' && Math.sin(t * 3 + c.lat * 5) > 0.7 ? 0.5 : 0
      for (const [k, w] of c.wings.entries()) w.rotation.z = (k ? -1 : 1) * (c.state === 'flee' || c.y > 0 ? 0.6 + Math.sin(t * 40) * 0.6 : 0.1)
    }
  }

  private buildChicken(s: number, lat: number, bag: Bag): Chicken {
    const root = new Group()
    const c = lat > 0 ? '#FFFFFF' : '#E8B98E'
    root.add(solid(merge([
      P.sphere(0.24, c, { at: [0, 0.38, 0], scale: [0.85, 0.9, 1.1] }),
      P.sphere(0.14, c, { at: [0, 0.62, 0.18] }),
      P.cone(0.05, 0.12, PAL.gold, { at: [0, 0.6, 0.34], rot: [Math.PI / 2, 0, 0] }),
      P.box(0.05, 0.1, 0.12, '#FF5C7A', { at: [0, 0.76, 0.18] }),
      P.cone(0.1, 0.22, c, { at: [0, 0.48, -0.26], rot: [-1, 0, 0] }),
      ...[-1, 1].map((k) => P.cyl(0.02, 0.02, 0.18, PAL.gold, { at: [k * 0.08, 0.1, 0] })),
    ]), bag, 2))
    const wings = [-1, 1].map((k) => {
      const w = new Group()
      w.position.set(k * 0.2, 0.42, 0)
      w.add(solid(P.sphere(0.13, c, { at: [k * 0.06, -0.04, 0], scale: [0.4, 0.8, 1.2] }), bag, 2))
      root.add(w)
      return w
    })
    this.root.add(root)
    return { root, wings, s, lat, to: lat, y: 0, vy: 0, state: 'peck' }
  }

  private moveMonkey(m: Monkey, dt: number, t: number, her: Her) {
    const gap = m.s - her.s
    const half = this.road.half
    const rail = m.side * (half + 0.55)
    if (!m.waved && gap < 10) {
      m.waved = true
      if (m.y <= 0) m.vy = 4
    }
    // Never in her way: when the Pajero is coming along its side (Mom cutting a bend, or her finger steering at it),
    // it leaps across the road to the verge on the other side while she's still well back (or back onto the rail if
    // she's chasing it over there). If she swerves at it once she's close, it skips a little further out instead.
    m.cool = Math.max(0, m.cool - dt)
    const verge = -m.side * (half + 1.2)
    if (m.cool <= 0 && gap > 8 && gap < 20 && Math.abs(her.lat - m.to) < MONKEY_SIDE) {
      m.to = m.to === rail ? verge : rail
      m.vy = 6
      m.cool = 0.8
    } else if (m.cool <= 0 && gap > -3 && gap <= 8 && Math.abs(her.lat - m.lat) < MONKEY_CLEAR) {
      // (Just past the rail on its side, where she bounces off; up the bank on the verge's.)
      const out = Math.sign(m.lat) || m.side
      m.to = out * (half + (out === m.side ? 1.4 : 2.8))
      m.vy = 5
      m.cool = 0.8
    }
    m.lat += Math.sign(m.to - m.lat) * Math.min(14 * dt, Math.abs(m.to - m.lat))
    const onRail = Math.sign(m.lat) === m.side && Math.abs(m.lat) > half + 0.3
    m.base += ((onRail ? 0.85 : 0) - m.base) * (1 - Math.exp(-dt * 12))
    m.vy -= 16 * dt
    m.y = Math.max(0, m.y + m.vy * dt)
    m.hop = Math.max(0, m.hop - dt * 1.6)
    const p = this.road.spotAt(m.s, m.lat)
    const g = Math.abs(m.lat) < half + 1.4 ? p.y : this.field.at(p.x, p.z)
    m.root.position.set(p.x, g + m.base + m.y, p.z)
    // Watching her go by (and a spin when poked).
    const facing = Math.sign(m.lat) || m.side
    m.root.rotation.y = p.heading + (gap > 0 ? Math.PI : 0) + facing * 0.6 + m.hop * Math.PI * 2
    m.arm.rotation.z = m.waved && gap > -25 ? -2.2 + Math.sin(t * 10) * 0.5 : -0.3
  }

  private buildMonkey(s: number, side: number, bag: Bag): Monkey {
    const root = new Group()
    const C = '#B08A6E'
    root.add(solid(merge([
      P.sphere(0.28, C, { at: [0, 0.3, 0], scale: [1, 1.1, 0.9] }),
      P.sphere(0.22, C, { at: [0, 0.72, 0.04] }),
      P.sphere(0.15, '#F2D3C0', { at: [0, 0.68, 0.18], scale: [1.1, 0.8, 0.6] }),
      ...[-1, 1].map((k) => P.sphere(0.08, '#F2D3C0', { at: [k * 0.22, 0.78, 0] })),
      ...[-1, 1].map((k) => P.sphere(0.035, PAL.ink, { at: [k * 0.07, 0.76, 0.21] })),
      P.torus(0.25, 0.04, C, { at: [0, 0.2, -0.3], rot: [0, Math.PI / 2, 0] }, Math.PI * 1.2),
    ]), bag, 2))
    const arm = new Group()
    arm.position.set(0.24, 0.42, 0)
    arm.add(solid(P.capsule(0.06, 0.3, C, { at: [0, -0.2, 0] }), bag, 2))
    root.add(arm)
    this.root.add(root)
    const lat = side * (this.road.half + 0.55)
    return { root, arm, s, side, lat, to: lat, base: 0.85, cool: 0, hop: 0, y: 0, vy: 0, waved: false }
  }
}
