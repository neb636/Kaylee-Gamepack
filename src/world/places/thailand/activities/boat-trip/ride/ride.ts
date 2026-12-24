// The truck ride up Khaothong Hill (section `truck`), before the painting. Nobody drives their own car up the real hill:
// you leave it in the lot by the coast road and the hill's truck, number 4, takes you up. The rain has only just stopped
// and the sun is out, so the road is still dark and wet. (The storm rolls in once they sit down: hill/hill.ts.)
//
//   lot      the truck waits by the ticket station, Mom, Dad and Kaylee behind it. Surprise: Aunt Joy jumps out, she's coming to
//            see the sunset too. Kaylee taps the truck, they hop in the open back and it pulls out past the parked cars
//   the film the way up, about a third of the whole road (layout.ts, CLIMB): the lot's camera watches it pull out; a chase
//            camera zooms up the bends behind it (chickens scatter, truck number 3 comes down and waves); then from
//            inside, looking out of the open back at the road dropping away to the sea, on hard old leaf springs that
//            throw everyone off the benches; then it pulls up at the top
//   top      everyone hops down and up onto the planks, the bay on the right
//   summit   walk along the lane together to the cafe's sign, then right and down the stairs to the terrace. Stepping out
//            on it goes to the patio (hill.ts)
//
// Skipping the film (hold ⏭, FilmOverlay.tsx) also hands her control on the deck. The road and the hill are the
// real ones (layout.ts).
import { Color, Fog, Raycaster, Vector3, type WebGLRenderer } from 'three'
import { clamp, sounds } from '../../../../../../sdk'
import { lerp, smoothstep, wrapAngle } from '../../../../../../sdk/math'
import type { AnchorInfo } from '../../../../../engine3d/Anchors'
import type { Shot } from '../../../../../engine3d/camera'
import { Letterbox } from '../../../../../engine3d/cinema'
import { FilmPlayer, type Beat, type FilmHooks } from '../../../../../engine3d/film'
import { box, WALK, type Point } from '../../../../../engine3d/collisions'
import { TapMarker } from '../../../../../engine3d/marker'
import { Particles } from '../../../../../engine3d/particles'
import type { Avatar } from '../../../characters/avatar'
import { Member } from '../../../characters/member'
import { L } from '../../../lines'
import { Stage, type AnchorSpot, type LegEvents } from '../../../trip/legs/stage'
import { wearing } from '../../../trip/packing'
import { SUNNY } from '../hill/layout'
import { buildRoadScene, buildWet, type RoadScene } from '../../../trip/road/build'
import { Traffic, type TrafficEvents } from '../../../trip/road/traffic'
import { rideBed, rideSfx as sfx } from '../sounds'
import { CHASE, CLIMB, DECK, DOOR, DOWN, DOWN_LANE, exitRoad, floorAt, hillLook, hillRoad, JOY_FROM, LANE, LOT_Y, LOW, levelAt, ON_DECK, PARKED, SIGN, STAIRS, STOP_LAT, topOf, viewOf, WAIT, WELCOME, WHO, type Who } from './layout'
import { buildRideSet, type RideSet } from './set'
import { buildHillTruck, DOORWAY, SEAT, TRUCK, type HillTruck } from './truck'
import { VIEW_FAR } from './view'
import { atDoor, DeckWalk } from './walk'

type Phase = 'lot' | 'board' | 'out' | 'climb' | 'top' | 'summit'
const deg = Math.PI / 180
/** At the top the camera stands this many degrees round to the left of straight behind the truck. */
const VIEW = 28
/** Where the chickens peck (in the chase) and the monkey sits (seen out of the back), meters along the road. Truck number
 *  3 meets them at MEET: past the chickens, so they're off the road before it gets to them. */
const CHICKENS = [150]
const MONKEY = 244
const MEET = 170
/** The bumps under the back view: seconds into it, and how hard (1: everyone leaves the bench). */
const BUMPS: [at: number, hard: number][] = [[0.2, 0.7], [0.75, 1], [1.2, 0.5], [1.8, 0.8], [2.2, 1.1], [2.9, 0.6], [3.25, 0.9], [3.9, 1.2], [4.4, 0.5], [4.9, 1], [5.45, 0.7]]
/** The body on its leaf springs: stiff, and hardly damped, so a bump is a slam and a few quick rattles after it. */
const LEAF = { k: 620, damp: 8, kick: 1.9 }
/** While the camera is inside: which way each faces (in, and toward it), and where they sit (across, along), pressed out to
 *  the sides so the road shows between them, Kaylee nearest. */
const FACE_IN: Record<Who, number> = { kaylee: -42, ji: -50, nick: 46, joy: 40 }
const SEAT_IN: Record<Who, [number, number]> = { kaylee: [0.66, -0.75], ji: [0.7, -1.75], nick: [-0.6, -2.05], joy: [-0.78, -1.15] }
/** That camera stands up in the cab, and starts seeing just behind the wall between (its near plane, far enough
 *  in that a bump never brings the wall's foot into the picture): there's no room for it among the benches. */
const CABIN = { z: 1.5, near: 1.5 }

export const TRUCK_ANCHORS: AnchorInfo[] = [
  { id: 'restaurant', label: 'Walk to the restaurant', kind: 'thing' },
  { id: 'truck', label: 'The truck, number 4', kind: 'thing' },
  { id: 'ticket', label: 'The ticket window', kind: 'thing' },
  { id: 'mural', label: 'The painted sunset', kind: 'thing' },
  ...Array.from({ length: 4 }, (_, i): AnchorInfo => ({ id: `lamp:${i}`, label: 'Rattan lamp', kind: 'thing' })),
  { id: 'family:ji', label: 'Mom', kind: 'family' },
  { id: 'family:nick', label: 'Dad', kind: 'family' },
  { id: 'family:joy', label: 'Aunt Joy', kind: 'family' },
  { id: 'family:kaylee', label: 'You', kind: 'family' },
]

const v = new Vector3()

export class TruckRide extends Stage {
  private road = hillRoad()
  private out = exitRoad(this.road)
  private top = topOf(this.road)
  private world: RoadScene
  private set: RideSet
  private truck: HillTruck
  private other: HillTruck
  private traffic: Traffic
  private riders: { kaylee: Avatar; ji: Member; nick: Member; joy: Member }
  private spray: Particles
  private leaves: Particles
  private films: FilmPlayer
  private bars = new Letterbox()
  private phase: Phase = 'lot'
  private since = 0
  /** Along the way out of the lot, then along the hill's road; across it (+ is left); how fast. */
  private s = 0
  private speed = 0
  private x = PARKED[0]
  private y = LOT_Y
  private z = PARKED[1]
  private heading = -Math.PI / 2
  private grade = 0
  /** The body's lean and rock, its leaf springs (meters and m/s), and how far each one is off the bench. */
  private roll = { x: 0, v: 0 }
  private pitch = { x: 0, v: 0 }
  private leaf = { x: 0, v: 0 }
  private air: Record<Who, { y: number; v: number }> = { kaylee: { y: 0, v: 0 }, ji: { y: 0, v: 0 }, nick: { y: 0, v: 0 }, joy: { y: 0, v: 0 } }
  private camHeading = -Math.PI / 2
  private lastTurn = 0
  private bounce = 0
  private otherS = 0
  private otherState: 'wait' | 'go' | 'gone' = 'wait'
  private lampSwing: number[] = []
  private inside = false
  private near = this.rig.camera.near
  /** Where each one's seat is in the truck (across, along), when the camera isn't inside. */
  private benches: Record<Who, [number, number]>
  /** The next frame's camera jumps to its shot (a cut). */
  private cutNow = false
  private lastEngine = 0
  private lastPuff = 0
  private told = new Set<string>()
  private counts = { pokes: 0, bumps: 0 }
  private left = false
  private parked = false
  /** How high the ground under each of them is, eased over the step. */
  private footing: Record<Who, number> = { kaylee: 0, ji: 0, nick: 0, joy: 0 }
  private hooks: FilmHooks
  private deck = new DeckWalk(this.top, this.collisions)
  private marker = new TapMarker(this.bag)
  private ray = new Raycaster()
  private foot = new Vector3()
  private followers = (['joy', 'nick', 'ji'] as const).map(id => ({ id, path: [] as Point[], next: 0 }))
  private entrance = this.top.at(DOOR.x, DOOR.z)

  constructor(renderer: WebGLRenderer, start: { packed: string[]; summit: boolean }, events: LegEvents & FilmHooks) {
    super(renderer, events, 'andaman')
    const { scene, bag, road } = this
    this.hooks = events
    this.films = new FilmPlayer(events)
    scene.add(this.marker.root)
    bag.add({ dispose: rideBed() })
    this.rig.fov = 52
    this.rig.camera.far = VIEW_FAR
    // The same sunny day as on the terrace, before its storm.
    const haze = new Color(SUNNY.haze)
    scene.fog = new Fog(haze, 90, 620)
    scene.background = haze
    this.world = buildRoadScene(road, hillLook(road), bag, viewOf(road))
    scene.add(this.world.root)
    this.set = buildRideSet(road, this.world.field, bag)
    scene.add(this.set.root, this.set.view.sky)
    scene.add(buildWet(road, bag))
    this.traffic = new Traffic(road, this.world.field, { movers: [], buffalo: [], chickens: CHICKENS, monkeys: [{ s: MONKEY, side: this.world.railed(MONKEY, -1) ? -1 : 1 }] }, bag, 0)
    scene.add(this.traffic.root)

    this.truck = buildHillTruck(bag, '4', 2)
    this.truck.root.userData.pick = 'truck'
    const spot = (id: Who): [number, number] => [this.truck.seats[id].position.x, this.truck.seats[id].position.z]
    this.benches = { kaylee: spot('kaylee'), ji: spot('ji'), nick: spot('nick'), joy: spot('joy') }
    this.other = buildHillTruck(bag, '3', 3)
    this.other.root.visible = false
    scene.add(this.truck.root, this.other.root)
    const { kaylee, members } = this.makeFamily(['ji', 'nick', 'joy'])
    kaylee.wear(wearing(start.packed))
    this.riders = { kaylee, ji: members.get('ji')!, nick: members.get('nick')!, joy: members.get('joy')! }
    for (const id of WHO) {
      this.riders[id].root.userData.pick = `family:${id}`
      scene.add(this.riders[id].root)
      const [x, z, face] = WAIT[id]
      this.put(this.riders[id], x, LOT_Y + 0.02, z, 'stand', face)
    }
    this.spray = new Particles({ kind: 'spray', count: 220, colors: ['#BFE3FF', '#E8F6FF', '#9CCBEF', '#FFFFFF'], gravity: 13 }, bag)
    this.leaves = new Particles({ kind: 'spray', count: 60, colors: ['#74BA5E', '#5FA855', '#A9D37A', '#DDF2FF'], gravity: 5 }, bag)
    scene.add(this.spray.mesh, this.leaves.mesh)
    this.set.lamps.forEach(() => this.lampSwing.push(0))
    this.pose(0)
    if (start.summit) this.summit(false)
    else this.surprise()
    this.later(3600, () => this.phase === 'lot' && this.events.say(L.hill.truck.hop))
  }

  // ---------------------------------------------------------------- the parts

  private go(p: Phase) {
    this.phase = p
    this.since = this.time
  }
  private later(ms: number, fn: () => void) {
    this.timers.later(() => !this.disposed && fn(), ms)
  }
  /** Aunt Joy jumps out from beside the station. (Tapping the truck first is fine: she hops in from wherever she is.) */
  private surprise() {
    const { joy } = this.riders
    const [x, z, face] = WAIT.joy
    this.put(joy, JOY_FROM[0], LOT_Y + 0.02, JOY_FROM[1], 'stand', -70)
    this.hop(joy, this.scene, v.set((x + JOY_FROM[0]) / 2, LOT_Y + 0.02, (z + JOY_FROM[1]) / 2), {
      face: -70, delay: 0.5, dur: 0.45, arc: 0.7,
      done: () => this.hop(joy, this.scene, v.set(x, LOT_Y + 0.02, z), {
        face, dur: 0.45, arc: 0.7,
        done: () => {
          if (this.phase !== 'lot') return
          joy.react('wave')
          for (const id of WHO) if (id !== 'joy') this.riders[id].react('hop')
        },
      }),
    })
    this.later(700, () => this.phase === 'lot' && this.events.say(L.hill.truck.surprise))
  }
  private board() {
    if (this.phase !== 'lot') return
    this.go('board')
    sounds.pop()
    this.bounce = 1
    this.truck.driver.wave = 2
    sfx.toot()
    this.later(250, () => this.phase === 'board' && this.events.say(L.hill.truck.start))
    WHO.forEach((id, i) => {
      const seat = this.truck.seats[id]
      // (In through the doorway, never through the panels beside it.)
      this.hop(this.riders[id], this.truck.body, v.set(...DOORWAY.at), {
        face: 0, delay: 0.35 + i * 0.45, dur: 0.45, arc: 0.45,
        done: () => this.hop(this.riders[id], seat, v.set(0, 0, 0), {
          pose: 'sit', face: this.truck.face[id], dur: 0.35, arc: 0.2,
          done: () => {
            this.bounce = 1
            sfx.clunk()
            if (i === WHO.length - 1) this.later(350, () => this.phase === 'board' && this.films.play({ id: 'climb', beats: this.climb(), finish: () => this.summit() }))
          },
        }),
      })
    })
  }

  private arrive() {
    this.go('top')
    this.cutNow = true
    sounds.sparkle()
    // Down onto the gravel, then up onto the deck on the right, the bay behind them.
    const at = (ds: number, lat: number) => this.road.spotAt(this.top.stop + ds, lat)
    this.scene.updateMatrixWorld()
    const face = this.heading / deg + 180 - VIEW
    WHO.forEach((id, i) => {
      const p = at(...DOWN[id])
      const q = at(...ON_DECK[id])
      this.hop(this.riders[id], this.truck.body, v.set(...DOORWAY.at), {
        face: 180, delay: 0.6 + i * 0.45, dur: 0.35, arc: 0.2,
        done: () => this.hop(this.riders[id], this.scene, v.set(p.x, this.top.y + 0.08, p.z), {
          face, dur: 0.4, arc: 0.45,
          done: () => this.hop(this.riders[id], this.scene, v.set(q.x, this.top.y + 0.2, q.z), {
            face: face + (i - 1) * 12, dur: 0.6, arc: 0.6,
            done: () => i === 0 && this.riders.kaylee.react('hop'),
          }),
        }),
      })
    })
    this.later(3400, () => this.phase === 'top' && WHO.forEach((id) => this.riders[id].react(id === 'kaylee' ? 'hop' : 'wave')))
  }

  skipRide() {
    if (this.phase === 'lot' || this.phase === 'board') this.summit()
  }

  /** A skip can find us halfway onto a bench, inside the cab, or partway down a hop. Restore
   *  the same lens, parents and landing marks as a full ride before giving the stick back. */
  private summit(announce = true) {
    const landed = this.phase === 'top' && !this.hopping
    if (this.inside) this.setInside(false)
    this.other.root.visible = false
    this.otherState = 'gone'
    this.speed = 0
    this.jump(this.top.stop, STOP_LAT)
    for (const id of WHO) {
      const r = this.riders[id]
      this.unhop(r)
      this.scene.add(r.root)
      const [ds, lat] = ON_DECK[id]
      const p = this.road.spotAt(this.top.stop + ds, lat)
      this.put(r, p.x, this.top.y + DECK.floor, p.z, 'stand', this.heading / deg)
      this.footing[id] = this.top.y + DECK.floor
    }
    this.riders.kaylee.pace = 1.3
    // The truck waits on the lane, and nobody walks through it.
    if (!this.parked) {
      this.parked = true
      const p = this.top.at((TRUCK.front - TRUCK.back) / 2, -STOP_LAT)
      this.collisions.add(box('parked truck', p.x, p.z, (TRUCK.front + TRUCK.back) / 2, TRUCK.half, this.top.y, this.top.y + TRUCK.top, this.top.face, WALK))
    }
    this.foot.copy(this.riders.kaylee.position)
    this.cutNow = !landed
    this.go('summit')
    this.lastTouch = this.time
    if (announce) this.events.section('summit')
  }

  /** How high the ground is under someone on the deck, the lane or the path. */
  private floor(p: Point) {
    const q = this.local(p)
    return this.top.y + (floorAt(q.x, q.z) ?? DECK.floor)
  }

  private local(p: Point) {
    return this.top.local(p.x, p.z)
  }

  /** What to head for: the cafe's sign from up on the lane, then the terrace once she's round the corner. */
  private wayIn(at: Vector3) {
    const here = this.local(this.riders.kaylee.position)
    if (here.z > STAIRS.z0 - 3 && here.x > SIGN.x - 5) return at.set(this.entrance.x, this.top.y + LOW + 0.8, this.entrance.z)
    const p = this.top.at(SIGN.x, SIGN.z)
    return at.set(p.x, this.top.y + 1.95, p.z)
  }

  protected roamer() {
    if (this.phase !== 'summit' || this.left) return null
    const k = this.riders.kaylee
    return { k, free: (x: number, z: number) => this.deck.clear(this.local(k.position), this.top.local(x, z)) }
  }

  /** The first floor along the ray under her finger: the lane, a stair, or the terrace seen past them. */
  private underFinger(): Point | null {
    const { origin, direction } = this.ray.ray
    for (let d = 0; d < 70; d += 0.15) {
      v.copy(direction).multiplyScalar(d).add(origin)
      const p = this.local(v)
      const y = floorAt(p.x, p.z)
      if (y !== null && v.y <= this.top.y + y && v.y > this.top.y + y - 0.4) return p
    }
    return null
  }

  private walkTo(goal: Point) {
    const k = this.riders.kaylee
    const from = this.local(k.position)
    const path = goal === DOOR ? this.deck.pathIn(from) : this.deck.path(from, goal)
    if (!path) return
    k.walk(path.map(p => [p.x, p.z]))
    const end = path[path.length - 1]
    this.marker.show(end.x, this.floor(end), end.z)
    sounds.pop()
  }

  private stroll(dt: number, t: number) {
    this.marker.update(dt)
    const k = this.riders.kaylee
    if (this.foot.distanceToSquared(k.position) > 0.65 ** 2) {
      this.foot.copy(k.position)
      sfx.step()
    }
    // A short procession fits between the tables and stools, even on the way back.
    let lead = k.position
    for (const f of this.followers) {
      const adult = this.riders[f.id]
      const p = adult.root.position
      const gap = Math.hypot(lead.x - p.x, lead.z - p.z)
      if (gap > 2.45 && t >= f.next) {
        f.path = this.deck.path(this.local(p), this.local(lead)) ?? []
        f.next = t + 0.35
      }
      if (gap <= 2.18) f.path = []
      const next = f.path[0]
      if (next) {
        // Member.update uses actual distance moved for each parent's stride.
        const dx = next.x - p.x, dz = next.z - p.z
        const d = Math.hypot(dx, dz)
        const step = Math.min(d, dt * 4.5, (gap - 2.18) * (1 - Math.exp(-dt * 7)))
        p.x += dx * step / (d || 1)
        p.z += dz * step / (d || 1)
        if (step >= d) f.path.shift()
        adult.root.rotation.y += wrapAngle(Math.atan2(dx, dz) - adult.root.rotation.y) * (1 - Math.exp(-dt * 10))
      }
      lead = p
    }
    // Down off the deck, and down the stairs a tread at a time.
    for (const id of WHO) {
      const r = this.riders[id]
      const p = r.root.position
      const y = (this.footing[id] += (this.floor(p) - this.footing[id]) * (1 - Math.exp(-dt * 14)))
      // (A Member's own update() puts them back at their ground height every frame.)
      if (r instanceof Member) r.setGround(y)
      p.y = y
    }
    if (this.left || !atDoor(this.local(k.position))) return
    this.left = true
    k.stop()
    k.steer(0, 0, 0, () => false)
    k.faceToward(this.entrance.x, this.entrance.z)
    sounds.sparkle()
    this.riders.ji.react('wave')
    this.later(380, () => this.events.done('hill'))
  }

  // ---------------------------------------------------------------- the film

  /** The way up, shot by shot. */
  private climb(): Beat[] {
    const say = L.hill.truck
    const at = new Vector3()
    const eye = new Vector3()
    const { chase, inside, arrive } = CLIMB
    let k = 0
    const welcome = (p: { x: number; z: number; up: number }): [number, number, number] => {
      const q = this.top.at(p.x, p.z)
      return [q.x, this.top.y + p.up, q.z]
    }
    /** Looking down the benches and out of the back: rattled with the truck, a bit less than it is. */
    const cabin = (x: number, y: number, z: number) => () => this.truck.root.localToWorld(eye.set(x, y + this.leaf.x * 0.6, z))
    const cabinLook = (y: number) => () => this.truck.root.localToWorld(at.set(0.02, y + this.leaf.x * 0.25, -0.8))
    return [
      {
        // The lot's own camera watches it pull out (no shot of its own).
        id: 'off', dur: 1.5,
        start: () => {
          this.go('out')
          this.s = 0
          sfx.rev()
        },
        tick: (_k, _t, dt) => this.driveOut(dt),
      },
      {
        id: 'chase', say: say.steep, sayAt: 2.9, hold: 0.3, dur: chase.dur,
        shot: {
          eye: () => {
            const [a, b] = [CHASE.from, CHASE.to]
            const p = this.road.spotAt(this.s - lerp(a.back, b.back, k), lerp(a.lat, b.lat, k))
            return eye.set(p.x, p.y + lerp(a.up, b.up, k) + this.leaf.x * 0.3, p.z)
          },
          look: () => {
            const p = this.road.spotAt(this.s + 3, LANE * 0.6)
            return at.set(p.x, p.y + 1.5, p.z)
          },
          fov: 54, to: { fov: 64 }, sway: 0.05,
        },
        start: () => {
          this.go('climb')
          this.jump(chase.from, LANE)
          this.speed = chase.speed
          this.otherState = 'go'
          this.otherS = MEET + 22
          this.other.root.visible = true
        },
        tick: (kk, _t, dt) => {
          k = kk * kk * (3 - 2 * kk)
          // (Slower round the bends.)
          const bend = Math.abs(this.road.bendAhead(this.s, 16))
          this.speed += (chase.speed * (1 - clamp((bend - 0.25) * 0.42, 0, 0.5)) - this.speed) * (1 - Math.exp(-dt * 3))
          this.along(dt, LANE)
        },
        cues: [[0.6, () => this.jolt(0.5)], [2, () => this.jolt(0.6)], [4, () => this.jolt(0.7)], [4.9, () => this.jolt(0.5)]],
      },
      {
        id: 'inside', say: say.turn, sayAt: 1.25, dur: inside.dur,
        shot: { eye: cabin(0, 2.12, CABIN.z), look: cabinLook(1.72), fov: 46, sway: 0, tall: { eye: cabin(0, 2.12, CABIN.z), look: cabinLook(1.72), fov: 67 } },
        start: () => {
          this.setInside(true)
          this.other.root.visible = false
          this.otherState = 'gone'
          this.jump(inside.from, LANE)
          this.speed = inside.speed
        },
        tick: (_k, _t, dt) => this.along(dt, LANE),
        cues: BUMPS.map(([when, hard]) => [when, () => this.jolt(hard)]),
      },
      {
        id: 'arrive', say: say.again, sayAt: 0.5, dur: arrive.dur,
        shot: { eye: welcome(WELCOME.from), look: () => at.set(this.x, this.y + 1.5, this.z), fov: 42, to: { eye: welcome(WELCOME.to) },
          // (On a tall screen a wider lens, not a step back: behind it are the staked trees.)
          tall: { eye: welcome(WELCOME.from), fov: 56 } },
        start: () => {
          this.setInside(false)
          this.jump(this.top.stop - arrive.back, STOP_LAT)
        },
        tick: (kk, _t, dt) => {
          const before = this.s
          this.s = this.top.stop - arrive.back * (1 - kk) ** 1.8
          if (dt > 0) this.speed = (this.s - before) / dt
          this.along(0, STOP_LAT)
          this.pose(dt)
        },
        cues: [[0.6, () => this.jolt(0.5)], [arrive.dur - 1.3, () => sfx.brake()], [arrive.dur - 0.25, () => (this.pitch.v += 1.6)]],
      },
      // Everyone hops down (the game's own camera, behind on the left, looking over the deck at the bay).
      { id: 'top', say: say.top, sayAt: 1.3, dur: 4.1, start: () => this.arrive() },
    ]
  }

  /** A cut to another piece of the road: the truck is there, its springs at rest. */
  private jump(s: number, lat: number) {
    this.s = s
    this.along(0, lat)
    this.camHeading = this.heading
    this.lastTurn = 0
    for (const o of [this.roll, this.pitch, this.leaf]) o.x = o.v = 0
    for (const id of WHO) this.air[id].y = this.air[id].v = 0
    this.pose(0)
  }

  /** On along the hill's road by its speed, `lat` meters left of the middle. */
  private along(dt: number, lat: number) {
    this.s = Math.min(this.top.stop, this.s + this.speed * dt)
    const p = this.road.spotAt(this.s, lat)
    this.x = p.x
    this.y = p.y
    this.z = p.z
    this.turnTo(p.heading, dt)
    this.grade = this.road.sampleAt(this.s).grade
    if (dt > 0) this.pose(dt)
  }

  /** The camera goes in with them, or out again (under a cut). */
  private setInside(on: boolean) {
    this.inside = on
    const { seats, face } = this.truck
    for (const id of WHO) {
      const [x, z] = on ? SEAT_IN[id] : this.benches[id]
      seats[id].position.x = x
      seats[id].position.z = z
      this.put(this.riders[id], 0, 0, 0, 'sit', (on ? FACE_IN : face)[id])
    }
    const cam = this.rig.camera
    cam.near = on ? CABIN.near : this.near
    cam.updateProjectionMatrix()
  }

  /** A hole in the road: the leaf springs slam, the box rocks, and everyone leaves the bench. */
  private jolt(hard: number) {
    this.counts.bumps++
    const side = this.counts.bumps % 2 ? 1 : -1
    this.leaf.v += LEAF.kick * hard
    this.roll.v += side * 0.85 * hard
    this.pitch.v -= 1.1 * hard
    WHO.forEach((id, i) => (this.air[id].v = Math.max(this.air[id].v, (1.5 + 0.25 * ((this.counts.bumps + i) % 3)) * hard)))
    sfx.jolt(hard * (this.inside ? 1 : 0.55))
  }

  // ---------------------------------------------------------------- the frame

  protected step(dt: number, t: number) {
    // (A film's beats drive the truck and pose it themselves, before the camera looks.)
    const cine = this.films.update(dt, this.w / this.h)
    if (cine && this.inside) cine.roll = -this.roll.x * 0.5
    // At the top the game's own shot takes over.
    this.rig.setCine(this.phase === 'top' || this.phase === 'summit' ? null : cine)
    if (this.cutNow) this.rig.refit()
    this.bars.update(dt, this.films.on)
    if (this.films.on) this.lastTouch = this.time
    if (this.phase !== 'climb' && this.phase !== 'out') {
      this.speed = 0
      this.pose(dt)
    }
    if (this.phase === 'summit') this.stroll(dt, t)
    this.life(dt, t)
  }

  protected snap() {
    return this.cutNow
  }

  render() {
    this.bars.render(this.renderer, this.scene, this.rig.camera, this.w, this.h)
    this.stats.calls = this.renderer.info.render.calls
    this.stats.tris = this.renderer.info.render.triangles
  }

  /** The screen's hold-to-skip. */
  skipFilm() {
    this.films.skip()
  }

  /** Out of the lot, past the station. */
  private driveOut(dt: number) {
    const { path } = this.out
    this.speed += (12.4 - this.speed) * (1 - Math.exp(-dt * 1.6))
    this.s = Math.min(path.length, this.s + this.speed * dt)
    const p = path.spotAt(this.s)
    this.x = p.x
    this.y = p.y
    this.z = p.z
    this.turnTo(p.heading, dt)
    this.grade = path.sampleAt(this.s).grade
    this.pose(dt)
  }

  private turnTo(h: number, dt: number) {
    const d = wrapAngle(h - this.heading)
    this.heading += d
    this.lastTurn = dt > 0 ? d / dt : 0
  }

  /** The truck on the road: its slope, its lean out of the bends, its springs. */
  private pose(dt: number) {
    const { truck } = this
    this.bounce = Math.max(0, this.bounce - dt * 2.6)
    truck.root.position.set(this.x, this.y + 0.02, this.z)
    truck.root.rotation.set(0, this.heading, 0)
    truck.body.position.y = Math.sin(this.bounce * Math.PI) * 0.09 + this.leaf.x + Math.abs(Math.sin(this.time * 13)) * (this.inside ? 0.03 : 0.018) * clamp(this.speed / 6, 0, 1)
    truck.root.rotateX(-Math.atan(this.grade))
    const spring = (o: { x: number; v: number }, goal: number, k: number, damp: number, h: number) => {
      o.v += (goal - o.x) * k * h
      o.v *= Math.exp(-damp * h)
      o.x += o.v * h
    }
    // (In small steps: the leaf springs are stiff.)
    const n = Math.max(1, Math.ceil(dt / (1 / 120)))
    for (let i = 0, h = dt / n; dt > 0 && i < n; i++) {
      spring(this.roll, clamp(this.lastTurn * this.speed * 0.008, -0.09, 0.09), 160, 7, h)
      spring(this.pitch, 0, 200, 8, h)
      spring(this.leaf, 0, LEAF.k, LEAF.damp, h)
      for (const id of WHO) {
        const a = this.air[id]
        a.v -= 13 * h
        a.y += a.v * h
        if (a.y > 0) continue
        if (a.v < -1.1) this.riders[id].react('wiggle')
        a.y = a.v = 0
      }
    }
    truck.body.rotation.set(this.pitch.x * 0.4, 0, this.roll.x)
    // Everyone slides about on the benches, and flies off them.
    for (const id of WHO) {
      truck.seats[id].rotation.z = clamp(this.roll.x * 2.6, -0.3, 0.3)
      truck.seats[id].position.y = SEAT + this.air[id].y
    }
    truck.root.updateMatrixWorld(true)
    for (const w of truck.wheels) w.rotation.x += (this.speed * dt) / 0.4
  }

  private life(dt: number, t: number) {
    const moving = this.speed > 0.5
    // (At the top the light goes along with her: the restaurant is a long way from the truck.)
    const lit = this.phase === 'summit' ? this.riders.kaylee.position : v.set(this.x, this.y, this.z)
    this.lights.follow(lit.x, lit.y, lit.z)
    this.scene.userData.sunReach = { at: v2.set(lit.x, lit.y, lit.z), r: this.phase === 'lot' || this.phase === 'board' ? 15 : 24 }
    this.set.view.update(t, this.rig.camera.position)
    this.truck.update(dt, t)
    if (this.phase === 'lot' || this.phase === 'board' || this.phase === 'out') this.set.station.update(dt, t)
    for (const id of WHO) this.riders[id].update(dt, t)
    this.spray.update(dt)
    this.leaves.update(dt)
    this.set.lamps.forEach((l, i) => {
      this.lampSwing[i] = Math.max(0, this.lampSwing[i] - dt * 0.5)
      l.rotation.z = Math.sin(t * 1.3 + i) * 0.04 + Math.sin(t * 7) * 0.5 * this.lampSwing[i] ** 2
    })
    const her = { s: this.phase === 'climb' || this.phase === 'top' || this.phase === 'summit' ? this.s : 0, lat: LANE, speed: this.speed }
    this.traffic.update(dt, t, her, this.trafficEvents)
    if (moving && t - this.lastEngine > 0.12) {
      this.lastEngine = t
      sfx.engine(clamp(this.speed / 28, 0, 1), this.inside ? 1.4 : clamp(this.grade / 0.24, 0, 1))
      if (this.phase !== 'out') sfx.hiss(clamp(this.speed / 28, 0, 1))
      if (this.inside) sfx.rattle()
    }
    if (moving && t - this.lastPuff > 0.09) {
      // A little spray off the back wheels all the way: the road is wet.
      this.lastPuff = t
      const fx = Math.sin(this.heading)
      const fz = Math.cos(this.heading)
      const side = Math.random() < 0.5 ? -1 : 1
      this.spray.emit(this.x - fx * 1.9 + fz * side * 0.9, this.y + 0.15, this.z - fz * 1.9 - fx * side * 0.9, -fx * 1.5, 1 + Math.random(), -fz * 1.5, 0.45, 0.09)
    }
    this.comeDown(dt, t)
  }

  /** Truck number 3 on its way down: a toot, a wave, and gone. */
  private comeDown(dt: number, t: number) {
    if (this.otherState !== 'go') return
    const o = this.other
    const gap = this.otherS - this.s
    this.otherS -= 8 * dt
    if (gap < 22 && !this.told.has('toot')) {
      this.told.add('toot')
      sfx.toot()
      o.driver.wave = 3
      this.truck.driver.wave = 2.4
      WHO.forEach((id) => this.riders[id].react('wave'))
    }
    if (gap < 12 && !this.told.has('pass')) {
      this.told.add('pass')
      sfx.pass()
    }
    const p = this.road.spotAt(this.otherS, DOWN_LANE)
    o.root.position.set(p.x, p.y + 0.02, p.z)
    o.root.rotation.set(0, p.heading + Math.PI, 0)
    o.root.rotateX(Math.atan(this.road.sampleAt(this.otherS).grade))
    o.body.position.y = Math.abs(Math.sin(t * 12)) * 0.02
    for (const w of o.wheels) w.rotation.x += (8 * dt) / 0.4
    o.update(dt, t)
  }

  private trafficEvents: TrafficEvents = {
    toot: () => {},
    beepBack: () => {},
    moo: () => {},
    cluck: () => sfx.cluck(),
    chatter: () => sfx.chatter(),
    puff: (x, y, z) => this.leaves.burst(x, y, z, 8, 1.6, 2, 0.12),
  }

  // ---------------------------------------------------------------- her finger (in the lot)

  protected pickRoots() {
    return this.films.on ? [] : [this.truck.root, ...WHO.map((id) => this.riders[id].root), ...this.set.lamps]
  }

  protected anchorAt(id: string): AnchorSpot | null {
    if (this.films.on || this.left) return null
    const at = new Vector3()
    if (id === 'restaurant') {
      if (this.phase !== 'summit') return null
      return { at: this.wayIn(at), r: 2, max: 230, prio: 3, glow: !this.riders.kaylee.walking && !this.riders.kaylee.steering && this.time - this.lastTouch > 2 }
    }
    if (id === 'truck') return this.phase === 'lot' ? { at: at.set(this.x + 0.2, this.y + 1.5, this.z), r: 1.7, max: 230, glow: this.time - this.since > 2.5, prio: 3 } : null
    if (id === 'mural') return this.phase === 'lot' ? { at: at.copy(this.set.station.sunset), r: 1.2 } : null
    if (id === 'ticket') return this.phase === 'lot' ? { at: at.copy(this.set.station.ticket), r: 0.8 } : null
    if (id.startsWith('lamp:')) {
      this.set.lamps[Number(id.slice(5))]?.getWorldPosition(at)
      return { at: at.setY(at.y - 0.74), r: 0.45 }
    }
    if (id.startsWith('family:')) {
      const r = this.riders[id.slice(7) as Who]
      r.root.getWorldPosition(at)
      return { at: at.setY(at.y + (id === 'family:kaylee' ? 0.6 : 0.85)), r: 0.5 }
    }
    return null
  }

  protected hintAt() {
    if (this.phase === 'summit' && !this.riders.kaylee.walking) return this.wayIn(v)
    return this.phase === 'lot' ? v.set(this.x + 0.2, this.y + 1.4, this.z + 1.2) : null
  }

  protected onTap(id: string | null, x: number, y: number) {
    if (this.films.on || this.left) return
    if (this.phase === 'summit') {
      if (id === 'restaurant') return this.walkTo(DOOR)
      if (!id) {
        this.ray.setFromCamera(this.ndc(x, y), this.rig.camera)
        const hit = this.underFinger()
        if (hit) this.walkTo(hit)
        return
      }
    }
    if (!id) return
    if (this.phase === 'lot' && id === 'truck') return this.board()
    this.counts.pokes++
    if (id === 'truck') {
      this.bounce = 1
      sfx.toot()
      this.truck.driver.wave = 2
    } else if (id === 'mural') {
      sounds.sparkle()
      const at = this.set.station.sunset
      this.leaves.burst(at.x, at.y, at.z, 10, 2, 2.4, 0.12)
    } else if (id === 'ticket') {
      sfx.ding()
      this.set.station.seller.wave = 2
    } else if (id.startsWith('lamp:')) {
      this.lampSwing[Number(id.slice(5))] = 1
      sfx.boing()
    } else if (id.startsWith('family:')) {
      this.riders[id.slice(7) as Who].react('hop')
      sfx.boing()
    }
  }

  // ---------------------------------------------------------------- the camera

  protected shot(): Shot {
    const tall = clamp((1 - this.w / this.h) / 0.4, 0, 1)
    if (this.phase === 'summit') {
      const here = this.local(this.riders.kaylee.position)
      // (On the deck it stays over the planks; down on the lane it comes along. At the sign it swings round to look
      // down the stairs with her, between the two thatched roofs, at the bay.)
      const across = here.z > 5.3 ? 7.4 + (here.z - 7.4) * 0.58 : 6.18 - (5.3 - here.z) * 1.05
      const turn = smoothstep(19, 24.5, here.x) * smoothstep(-0.5, 5, here.z)
      // (A narrow screen turns further from the bay while she's on the deck, so the sign is in the picture.)
      const aside = tall * (6 + 11 * smoothstep(2, 6, here.z) * (1 - turn))
      const mid = (STAIRS.x0 + STAIRS.x1) / 2
      const p = this.top.at(lerp(here.x + 1.8, mid + (here.x - mid) * 0.7, turn), lerp(across, here.z + 1.6, turn))
      const d = 8.6 + tall * 1.2
      return { center: new Vector3(p.x, this.top.y + levelAt(here.x, here.z) + 0.7, p.z), half: new Vector3(2.5, 1.8, 2.4),
        // (Higher over the stairs, so she shows past Mom and Dad behind her; lower than ever as the bay opens out, so the islands and the skyline are in the picture.)
        yaw: this.unwrap(this.top.face / deg - lerp(99 - aside, 170, turn)), pitch: 22 + turn * lerp(8, -5, smoothstep(12.5, 16, here.z)), minDist: d, maxDist: d,
        follow: true, roam: { yaw: [-7, 11], pitch: [-5, 4], zoom: [0.93, 1.03] } }
    }
    // It opens on the whole lot, the parked cars and the station, then comes in to the truck by itself.
    if (this.phase === 'lot' && this.time < 1.7) return { center: new Vector3(11, LOT_Y + 1.5, -27), half: new Vector3(11 - 3 * tall, 3, 7), yaw: this.unwrap(8), pitch: 21, minDist: 9, maxDist: 60 }
    // (It turns to watch the truck pull out. The film has the camera from there to the top.)
    if (this.phase !== 'top')
      return { center: new Vector3(this.x + 4.4 - 1.2 * tall, this.y + 1.6, this.z), half: new Vector3(6 - 0.8 * tall, 2.1, 1.5), yaw: this.unwrap(26), pitch: 6, minDist: 7, maxDist: 40 }
    // From behind on the left, looking over the deck at the bay.
    // (On a tall screen it stays as near, on where they hop down: further back it's inside the trees.)
    const c = this.road.spotAt(this.top.stop - 0.5 - 2.8 * tall, -3)
    return { center: new Vector3(c.x, this.y + 1.7, c.z), half: new Vector3(5.6 - 1.8 * tall, 2.6, 3), yaw: this.unwrap(this.camHeading / deg + 180 - VIEW), pitch: 11, minDist: 9, maxDist: 24 - 11 * tall, follow: true }
  }
  private unwrap(yaw: number) {
    const d = (((yaw - this.rig.yaw) % 360) + 540) % 360 - 180
    return this.rig.yaw + d
  }

  update(dt: number) {
    super.update(dt)
    const cut = this.cutNow
    this.cutNow = false
    if (this.rig.cinema || this.phase === 'summit') return
    // The camera never sits inside the hill: it rises over it.
    const cam = this.rig.camera
    const p = cam.position
    const field = this.world.field
    let lift = Math.max(0, field.at(p.x, p.z) + 1.7 - p.y)
    const target = v.set(this.x, this.y + 1.3, this.z)
    for (const k of [0.3, 0.6]) {
      const g = field.at(p.x + (target.x - p.x) * k, p.z + (target.z - p.z) * k) + 0.6
      const yy = p.y + lift + (target.y - p.y - lift) * k
      if (g > yy) lift += (g - yy) / (1 - k)
    }
    this.lift += (lift - this.lift) * (dt > 0 && !cut ? 1 - Math.exp(-dt * 8) : 1)
    if (this.lift > 0.02) p.y += Math.min(this.lift, 14)
  }
  private lift = 0

  dispose() {
    // (Left in the middle of the film: its words and bars go with it.)
    this.hooks.line(null)
    this.hooks.state(null)
    this.traffic.dispose()
    super.dispose()
  }

  qa() {
    return {
      walk: this.phase === 'summit' ? { ...this.local(this.riders.kaylee.position), up: WHO.map((id) => this.riders[id].root.position.y - this.floor(this.riders[id].root.position)), moving: this.riders.kaylee.walking, entering: this.left } : null,
      mode: this.phase, s: Math.round(this.s), of: Math.round(this.road.length), speed: Math.round(this.speed * 10) / 10,
      heading: Math.round(this.heading / deg), grade: Math.round(this.grade * 100) / 100, touches: this.touches, ...this.counts,
      film: this.films.now, films: { done: this.films.done, skipped: this.films.skipped },
      other: this.otherState, traffic: this.traffic.qa(), stats: this.stats, yaw: Math.round(this.rig.yaw),
    }
  }
}
const v2 = new Vector3()
