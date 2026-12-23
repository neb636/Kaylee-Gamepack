// Who else is on the road (the road kit, plan: nan-trip.md in git history): oncoming songthaews, scooters, tuk-tuks and the
// little car that comes round a blind bend, and the animals that share the road (a water buffalo that ambles across,
// chickens that flap off it, a monkey on the guard rail). They keep to THEIR left (her right, lat < 0), and they never
// crash into her: if she drifts onto their side, they steer to the edge, slow and toot a tune until she's past.
// Every one of them reacts to a tap. Pure behavior plus toy models; the drive (activities/nan-trip/drive/) says when.
import { Group, MeshBasicMaterial, Vector3 } from 'three'
import { DRIVE } from '../../../../engine3d/collisions'
import type { Bag } from '../../../../engine3d/dispose'
import { blobShadow, merge, P, solid } from '../../../../engine3d/geo'
import { PAL } from '../../../../engine3d/toon'
import { buildMiniCar, buildScooter, buildTuktuk, type Local } from '../vehicles/locals'
import type { FaceLife } from '../../../../engine3d/characters/face'
import { buildWaterBuffalo, type WaterBuffalo } from '../../characters/waterBuffalo'
import { seatedMacaque } from '../../characters/macaque'
import { buildSongthaew } from '../vehicles/songthaew'
import type { HeightField } from './build'
import type { Road } from './road'
import { clamp, smooth, wrapAngle } from '../../../../../sdk/math'
import { Timers } from '../../../../../sdk'

export type MoverKind = 'songthaew' | 'scooter' | 'tuktuk' | 'car'

export interface MoverPlan {
  kind: MoverKind
  /** Timing mark on her route (s), used to stage traffic before the first frame. */
  when: number
  /** Where it should be (s) around that time, coming toward her. */
  from: number
  speed: number
  /** The car behind a blind bend (hidden round the bend): it beeps back if she beeps first. */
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
  state: 'go' | 'gone'
  /** Distance marks on its own path. A stopped car cannot slide across the road. */
  pullAt: number
  mergeAt: number
  /** Moving to the edge for her (and tooted). */
  yielded: boolean
  replied: boolean
  /** Gone by her (its pass sound played). */
  passed: boolean
  hop: number
}

interface Buffalo extends WaterBuffalo {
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
  life: FaceLife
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

// Half width including mirrors, centre-to-end distance and height, in metres.
const HULL = {
  songthaew: { r: 1.18, end: 2.5, height: 3.1 },
  car: { r: 1, end: 1.65, height: 2 },
  tuktuk: { r: 0.86, end: 1.4, height: 2.3 },
  scooter: { r: 0.55, end: 1, height: 2.1 },
}
const PULL_DISTANCE = 9
const MERGE_DISTANCE = 12
/** A monkey leaps across the road while the Pajero is still far off if it's driving this close (across the road) to
 *  it, and skips further out when she's near if she's closer than MONKEY_CLEAR (half the car, the monkey, room). */
const MONKEY_SIDE = 4.2
const MONKEY_CLEAR = 2.8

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
    private bag: Bag,
    start: number,
  ) {
    // Run the encounter marks backwards at a typical 16 m/s cruise. The rendered road
    // continues past the destination, so even late arrivals can drive from frame one.
    // Random extras can fall right on another vehicle. Leave a queue, keeping tap IDs.
    const staged = plan.movers.map((p, i) => ({ p, i, s: p.from + p.speed * (p.when - start) / 16 }))
    let limit = field.road.length - field.s0 - 4
    for (const { p, i, s } of staged.sort((a, b) => b.s - a.s)) {
      const m = this.mover(p, i, Math.min(s, limit))
      this.movers[i] = m
      limit = m.s - 16
      this.poseMover(m, 0)
    }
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

  /** Is the blind bend's car hidden behind its bend right now (a beep gets one back)? */
  blindWarning(her: Her) {
    for (const m of this.movers)
      if (m.plan.blind !== undefined && m.state === 'go' && !m.replied && m.s > her.s + 6 && m.s - her.s < 95) return m.plan.blind
    return null
  }

  /** She beeped: the blind car beeps back, a buffalo moos back (and hurries), chickens scatter. */
  honk(her: Her, ev: TrafficEvents) {
    let heard = false
    for (const m of this.movers)
      if (m.plan.blind !== undefined && m.state === 'go' && !m.replied && m.s > her.s && m.s - her.s < 70) {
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
    if (m.state !== 'go') return
    const gap = m.s - her.s
    // Commit to one manoeuvre. Even if she immediately corrects, don't weave back into her.
    if (!m.yielded && her.lat < 1.3 && gap > 0 && gap < 34 + Math.max(0, her.speed)) {
      m.yielded = true
      m.pullAt = m.s
      this.counts.yields++
      ev.toot(m.plan.kind, true)
    }
    if (m.yielded && gap < -6) {
      m.yielded = false
      m.mergeAt = Math.min(m.s, m.pullAt - PULL_DISTANCE)
    }

    // Ease off before tight turns. Brake for a crossing buffalo or another driver
    // ahead, leaving enough space to stop even if the leader is waiting for her.
    const bend = Math.abs(this.field.road.bendAhead(this.field.s0 + m.s - 10, 10))
    let want = m.plan.speed / (1 + bend * 0.55)
    if (m.yielded) want *= 0.42 + 0.58 * smooth((gap - 8) / 32)
    let room = Infinity
    for (const other of this.movers)
      if (other.state === 'go' && other.s < m.s) room = Math.min(room, m.s - other.s - 8)
    for (const b of this.buffalo)
      if (b.state === 'cross' && b.s < m.s && b.lat > -this.road.half - 1.5) room = Math.min(room, m.s - b.s - 6)
    if (gap > 0 && gap < 14 && Math.abs(m.lat - her.lat) < 2.6) room = Math.min(room, gap - 6)
    room = Math.max(0, room)
    const target = Math.min(want, Math.sqrt(5 * room))
    m.v += clamp(target - m.v, -3.5 * dt, 2 * dt)
    if (!room) m.v = 0
    if (m.v > 0) this.poseMover(m, Math.min(m.v * dt, room))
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
    if (m.s < -this.field.s0 + 4) {
      m.state = 'gone'
      m.root.visible = false
      return
    }
    m.hop = Math.max(0, m.hop - dt * 2.5)
    m.body.position.y = Math.sin(m.hop * Math.PI) * 0.35
    m.local?.update(dt, t)
    if (m.lamps) m.lamps.color.set(m.replied && Math.sin(t * 18) > 0 ? '#FFFFFF' : '#FFF1B8')
  }

  /** Sample the same curved lane under the nose and tail. Both the pitch on a hill
   *  and the steering into and out of a yield come from the actual tyre path. */
  private poseMover(m: Mover, travel: number) {
    const { road, s0 } = this.field
    const { r, end, height } = HULL[m.plan.kind]
    const lane = -road.half / 2
    const edge = -road.half + r + 0.15
    const lat = (s: number) => lane + (edge - lane) *
      (smooth((m.pullAt - s) / PULL_DISTANCE) - smooth((m.mergeAt - s) / MERGE_DISTANCE))
    const at = (s: number) => road.spotAt(s + s0, lat(s))
    // Inside lanes are shorter on bends. Convert metres travelled to centreline metres.
    const scale = clamp(1 - lat(m.s) * road.bendAhead(m.s + s0 - 1, 2) / 2, 0.55, 1.5)
    const s = m.s - travel / scale
    const p = at(s)
    const front = at(s - end * 0.65 / scale)
    const rear = at(s + end * 0.65 / scale)
    const dx = front.x - rear.x, dz = front.z - rear.z
    const yaw = Math.atan2(dx, dz)
    const pitch = -Math.atan2(front.y - rear.y, Math.hypot(dx, dz))
    const prev = m.root.position
    const oldYaw = m.root.rotation.y
    const distance = travel ? prev.distanceTo(p) : 0
    if (distance) {
      // Sweep overlapping circles along the whole body, including the turn.
      const count = Math.ceil(2 * (end - r) / r)
      for (let k = 0; k <= count; k++) {
        const d = (end - r) * (2 * k / count - 1)
        const a = { x: prev.x + d * Math.sin(oldYaw), z: prev.z + d * Math.cos(oldYaw) }
        const b = { x: p.x + d * Math.sin(yaw), z: p.z + d * Math.cos(yaw) }
        if (this.bag.collisions.sweep(a, b, r, Math.min(prev.y, p.y), Math.max(prev.y, p.y) + height, DRIVE)) {
          m.v = 0
          return
        }
      }
    }
    m.s = s
    m.lat = lat(s)
    m.root.position.set(p.x, p.y, p.z)
    m.root.rotation.set(pitch, yaw, 0, 'YXZ')
    if (!distance) return
    const turn = wrapAngle(yaw - oldYaw)
    const steer = clamp(Math.atan(turn * end * 1.3 / distance), -0.48, 0.48)
    const truck = m.plan.kind === 'songthaew' // model faces +x
    for (const w of m.wheels) {
      const side = truck ? -w.position.z : w.position.x
      const roll = (distance - side * turn) / (truck ? 0.34 : w.position.y)
      w.rotation.y = (truck ? w.position.x : w.position.z) > 0 ? steer : 0
      if (truck) w.rotation.z -= roll
      else w.rotation.x += roll
    }
  }

  private mover(plan: MoverPlan, i: number, s: number): Mover {
    const { bag } = this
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
    for (const w of wheels) w.rotation.order = 'YXZ'
    root.add(blobShadow(plan.kind === 'scooter' ? 0.9 : 1.9, bag))
    this.root.add(root)
    return { plan, root, body, wheels, lamps, local, s, lat: 0, v: plan.speed, state: 'go', pullAt: -Infinity, mergeAt: -Infinity, yielded: false, replied: false, passed: false, hop: 0 }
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
    b.update(dt, t)
    // Head down grazing, up walking; the legs swing.
    b.head.rotation.x = walking ? Math.sin(t * 5) * 0.08 : 0.5 + Math.sin(t * 1.3 + b.i) * 0.15
    b.legs.forEach((l, k) => (l.rotation.x = walking ? Math.sin(t * 6 * (1 + b.hurry * 0.5) + (k % 2) * Math.PI + (k > 1 ? Math.PI / 2 : 0)) * 0.4 : 0))
  }

  private buildBuffalo(s: number, side: number, i: number, bag: Bag): Buffalo {
    const toy = buildWaterBuffalo(bag, { detail: 0.75 })
    this.root.add(toy.root)
    return { ...toy, s, side, lat: side * (this.road.half + 3.6), state: 'graze', hurry: 0, hop: 0, i }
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
    ]), bag))
    const wings = [-1, 1].map((k) => {
      const w = new Group()
      w.position.set(k * 0.2, 0.42, 0)
      w.add(solid(P.sphere(0.13, c, { at: [k * 0.06, -0.04, 0], scale: [0.4, 0.8, 1.2] }), bag))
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
    m.life.update(dt)
    m.arm.rotation.z = m.waved && gap > -25 ? 1.32 + Math.sin(t * 10) * 0.26 : 0
  }

  private buildMonkey(s: number, side: number, bag: Bag): Monkey {
    const { root, armR: arm, life } = seatedMacaque(bag, { height: 1.05, fur: '#B08A6E', light: '#F2D3C0', dark: '#724639', ear: '#EF9E8C' }, { shadow: false })
    this.root.add(root)
    const lat = side * (this.road.half + 0.55)
    return { root, arm, life, s, side, lat, to: lat, base: 0.85, cool: 0, hop: 0, y: 0, vy: 0, waved: false }
  }
}
