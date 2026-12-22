// The truck ride up Khaothong Hill (section `truck`), before the painting. Nobody drives their own car up the real hill:
// you leave it in the lot by the coast road and the hill's truck, number 4, takes you up. The rain has only just stopped
// (it washed Pui grey), so the road is still dark and wet.
//
//   lot      the truck waits by the shelter, Mom, Dad and Kaylee behind it. She taps it, they hop in the open back and it
//            pulls out past the parked cars
//   drive    she steers it like a sled (engine3d/wheel.ts): it always rolls uphill by itself, and her finger slides it
//            across the road. Let go and it eases back to the left. The edge of the road brushes the wet leaves;
//            everyone slides about on the benches round the bends; truck number 3 comes down and waves; chickens, a
//            monkey
//   top      along the cafe's deck, the bay below on the right: everyone hops down and up onto the planks, and it's on to
//            the table by the rail (hill.ts)
//
// Nothing can go wrong: it can't leave the road or hit anything, and with no finger down it gets there by itself. The
// road and the hill are the real ones (layout.ts). Its position is just how far along the road it is and how far across.
import { Color, Fog, Vector3, type WebGLRenderer } from 'three'
import { clamp, sounds, speakingVoice, type Line } from '../../../../../../sdk'
import { wrapAngle } from '../../../../../../sdk/math'
import type { AnchorInfo } from '../../../../../engine3d/Anchors'
import type { Shot } from '../../../../../engine3d/camera'
import { buildSky } from '../../../../../engine3d/far'
import { Particles } from '../../../../../engine3d/particles'
import { FingerWheel } from '../../../../../engine3d/wheel'
import { knobs, watch } from '../../../../../kit/knobs'
import type { Avatar } from '../../../characters/avatar'
import type { Member } from '../../../characters/member'
import { L } from '../../../lines'
import { Stage, type AnchorSpot, type LegEvents } from '../../../trip/legs/stage'
import { wearing } from '../../../trip/packing'
import { buildRoadScene, buildWet, type RoadScene } from '../../../trip/road/build'
import { Traffic, type TrafficEvents } from '../../../trip/road/traffic'
import { rideBed, rideSfx as sfx } from '../sounds'
import { DOWN, exitRoad, HALF, hillLook, hillRoad, LANE, LOT_Y, ON_DECK, PARKED, STOP_LAT, SWAY, topOf, viewOf, WAIT, type Who } from './layout'
import { buildRideSet, type RideSet } from './set'
import { buildHillTruck, DOORWAY, type HillTruck } from './truck'

const FILE = 'src/world/places/thailand/activities/boat-trip/ride/ride.ts'
const STEER = knobs('truckSteer', 'Steering the truck', FILE, {
  slide: { value: 7, min: 3, max: 12, step: 0.25, label: 'Slide speed', unit: 'm/s', note: 'how fast a full push slides the truck across the road', main: true },
  reach: { value: 1.1, min: 0.4, max: 2.5, step: 0.05, label: 'Wheel size', unit: '×', note: 'how far her finger moves for a full push (smaller = touchier)', main: true },
  top: { value: 27, min: 7, max: 34, step: 0.5, label: 'Speed', unit: 'm/s', note: 'on the straights (it slows for the bends)', main: true },
  lead: { value: 3, min: 2, max: 5, step: 0.25, label: 'Answer at once', unit: 'm', note: 'the nose turns toward a push this much straight away', main: true },
  sway: { value: 1, min: 0, max: 2.5, step: 0.1, label: 'Sliding on the benches', unit: '×', note: 'how much everyone leans round the bends', main: true },
  dead: { value: 0.12, min: 0, max: 0.25, step: 0.01, label: 'Dead middle', note: 'share of the wheel near the middle that counts as straight' },
  curve: { value: 1.2, min: 1, max: 2, step: 0.05, label: 'Gentle small pushes', note: '1 = even all the way; higher = a small push barely steers' },
  ease: { value: 0.03, min: 0, max: 0.05, step: 0.01, label: 'Smoothing', unit: 's', note: 'how long a quick flick takes to count in full (0 = none)' },
  back: { value: 0.8, min: 0.2, max: 3, step: 0.1, label: 'Back to the left', unit: '/s', note: 'how quickly it eases back after she lets go' },
}, { sections: ['truck'] })

type Phase = 'lot' | 'board' | 'out' | 'drive' | 'arrive' | 'top'
const WHO: Who[] = ['kaylee', 'ji', 'nick']
const deg = Math.PI / 180
/** At the top the camera stands this many degrees round to the left of straight behind the truck. */
const VIEW = 28
const STUCK_S = 8
/** Where the chickens peck and the monkey sits (shares of the road). */
const CHICKENS = [0.2, 0.66]
const MONKEY = 0.4

export const TRUCK_ANCHORS: AnchorInfo[] = [
  { id: 'truck', label: 'The truck, number 4', kind: 'thing' },
  { id: 'mural', label: 'The painted sunset', kind: 'thing' },
  { id: 'sign', label: "The cafe's sign", kind: 'thing' },
  { id: 'other', label: 'Truck number 3', kind: 'thing' },
  { id: 'chickens:0', label: 'Chickens', kind: 'thing' },
  { id: 'chickens:1', label: 'Chickens', kind: 'thing' },
  { id: 'monkey:0', label: 'Monkey', kind: 'thing' },
  ...Array.from({ length: 7 }, (_, i): AnchorInfo => ({ id: `lamp:${i}`, label: 'Rattan lamp', kind: 'thing' })),
  { id: 'family:ji', label: 'Mom', kind: 'family' },
  { id: 'family:nick', label: 'Dad', kind: 'family' },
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
  private riders: Record<Who, Avatar | Member>
  private spray: Particles
  private leaves: Particles
  private sky: ReturnType<typeof buildSky>
  private wheel = new FingerWheel()
  private phase: Phase = 'lot'
  private since = 0
  /** Along the way out of the lot, then along the hill's road; across it (+ is left); how fast. */
  private s = 0
  private lat = LANE
  private speed = 0
  private x = PARKED[0]
  private y = LOT_Y
  private z = PARKED[1]
  private heading = -Math.PI / 2
  private grade = 0
  /** The nose's own turn on top of the road's, the body's lean and rock, and the camera's way. */
  private nose = 0
  private roll = { x: 0, v: 0 }
  private pitch = { x: 0, v: 0 }
  private camHeading = -Math.PI / 2
  private lastTurn = 0
  private bounce = 0
  private otherS: number
  private otherState: 'wait' | 'go' | 'gone' = 'wait'
  private lampSwing: number[] = []
  private down: { x: number; y: number } | null = null
  private wheelEl: HTMLElement | null = null
  private steerHint: HTMLElement | null = null
  private lastSteer = 0
  private hintSaid = 0
  private lastBrush = 0
  private lastEngine = 0
  private lastPuff = 0
  private told = new Set<string>()
  private counts = { brushes: 0, pokes: 0, steered: 0 }
  private unwatch: () => void
  private left = false

  constructor(renderer: WebGLRenderer, events: LegEvents, packed: string[]) {
    super(renderer, events, 'andaman')
    const { scene, bag, road } = this
    bag.add({ dispose: rideBed() })
    this.rig.fov = 52
    this.rig.camera.far = 2600
    // The same washed-out sky as up on the terrace, a little brighter where the rain has gone.
    const haze = new Color('#CBD6DF')
    scene.fog = new Fog(haze, 90, 620)
    scene.background = haze
    this.sky = buildSky(bag)
    this.sky.set(new Color('#9FB2C8'), haze)
    scene.add(this.sky.mesh)
    this.world = buildRoadScene(road, hillLook(road), bag, viewOf(road))
    scene.add(this.world.root)
    this.set = buildRideSet(road, this.world.field, bag)
    scene.add(this.set.root)
    const L_ = road.length
    scene.add(buildWet(road, 12, bag, { puddles: false }).root)
    this.traffic = new Traffic(road, this.world.field, { movers: [], buffalo: [], chickens: CHICKENS.map((k) => k * L_), monkeys: [{ s: L_ * MONKEY, side: this.world.railed(L_ * MONKEY, -1) ? -1 : 1 }] }, bag)
    scene.add(this.traffic.root)

    this.truck = buildHillTruck(bag, '4', 2)
    this.truck.root.userData.pick = 'truck'
    this.other = buildHillTruck(bag, '3', 3)
    this.other.root.userData.pick = 'other'
    this.other.root.visible = false
    this.otherS = L_ * 0.62
    scene.add(this.truck.root, this.other.root)
    const { kaylee, members } = this.makeFamily(['ji', 'nick'])
    kaylee.wear(wearing(packed))
    this.riders = { kaylee, ji: members.get('ji')!, nick: members.get('nick')! }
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
    this.unwatch = watch('truckSteer', () => ({ 'push': [this.wheel.k, 1], 'speed (m/s)': [this.speed, 34] }))
    this.pose(0)
    this.later(700, () => this.events.say(L.hill.truck.start))
    this.later(3200, () => this.phase === 'lot' && this.events.say(L.hill.truck.hop))
  }

  // ---------------------------------------------------------------- the parts

  private go(p: Phase) {
    this.phase = p
    this.since = this.time
  }
  private later(ms: number, fn: () => void) {
    this.timers.later(() => !this.disposed && fn(), ms)
  }
  /** Someone says something, once a ride (dropped if someone else is talking). */
  private once(key: string, l: Line) {
    if (this.told.has(key) || speakingVoice()) return
    this.told.add(key)
    this.events.say(l)
  }

  private board() {
    if (this.phase !== 'lot') return
    this.go('board')
    sounds.pop()
    this.bounce = 1
    this.truck.driver.wave = 2
    sfx.toot()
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
            if (i === 2) this.later(450, () => this.go('out'))
          },
        }),
      })
    })
  }

  private arrive() {
    this.go('top')
    this.wheel.up()
    sounds.sparkle()
    sfx.brake()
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
    this.later(1300, () => this.events.say(L.hill.truck.top))
    this.later(3400, () => WHO.forEach((id) => this.riders[id].react(id === 'kaylee' ? 'hop' : 'wave')))
    this.later(5600, () => this.leave())
  }

  /** On to the cafe (also the ⏭ button, once she has been up before). */
  leave() {
    if (this.left) return
    this.left = true
    this.events.done('hill')
  }

  // ---------------------------------------------------------------- the frame

  protected step(dt: number, t: number) {
    if (this.phase === 'out') this.driveOut(dt)
    else if (this.phase === 'drive' || this.phase === 'arrive') this.drive(dt)
    else this.speed = 0
    this.pose(dt)
    this.life(dt, t)
  }

  /** Out of the lot by itself: along the shelter, past the cars, onto the hill's road. */
  private driveOut(dt: number) {
    const { path, joins } = this.out
    this.speed += (12.4 - this.speed) * (1 - Math.exp(-dt * 1.6))
    this.s += this.speed * dt
    if (this.s >= path.length) {
      this.s = joins + (this.s - path.length)
      this.lat = LANE
      this.go('drive')
      this.lastSteer = this.time
      this.events.say(L.hill.truck.steer)
      this.hintSaid = 1
      return
    }
    const p = path.spotAt(this.s)
    this.x = p.x
    this.y = p.y
    this.z = p.z
    this.turnTo(p.heading, dt)
    this.grade = path.sampleAt(this.s).grade
  }

  private turnTo(h: number, dt: number) {
    const d = wrapAngle(h - this.heading)
    this.heading += d
    this.lastTurn = dt > 0 ? d / dt : 0
  }

  private drive(dt: number) {
    const { road } = this
    const L_ = road.length
    const k = this.phase === 'drive' ? this.wheel.update(dt, this.time, STEER) : 0
    if (Math.abs(k) > 0.05) {
      this.lastSteer = this.time
      this.counts.steered += dt
    }
    // Across the road: her push slides it (a push to the right is toward -lat); let go, and it eases back to the left.
    const before = this.lat
    if (this.wheel.steering) this.lat -= k * STEER.slide * dt
    else this.lat += (LANE - this.lat) * (1 - Math.exp(-dt * STEER.back))
    // Truck number 3 coming down: the driver keeps to their own half until it's gone by.
    const gap = this.otherState === 'go' ? this.otherS - this.s : -99
    const low = gap > -7 && gap < 52 ? 0.55 : -SWAY
    // (A push toward it doesn't count while it passes.)
    this.lat = Math.max(this.lat, Math.min(before, low))
    if (this.lat < low) this.lat += (low - this.lat) * (1 - Math.exp(-dt * 7))
    if (this.phase === 'arrive') this.lat += (STOP_LAT - this.lat) * (1 - Math.exp(-dt * 2))
    const edge = Math.abs(this.lat) >= SWAY - 0.02 && Math.abs(k) > 0.2
    this.lat = clamp(this.lat, -SWAY, SWAY)
    // How fast: slower round the bends (the hairpin most), and in to the stop.
    const bend = Math.abs(road.bendAhead(this.s, 16))
    let want = STEER.top * (1 - clamp((bend - 0.25) * 0.42, 0, 0.5))
    const togo = this.top.stop - this.s
    want = Math.min(want, 0.6 + togo * 0.62)
    this.speed += (want - this.speed) * (1 - Math.exp(-dt * (want < this.speed ? 3.4 : 1.3)))
    this.s = Math.min(this.top.stop, this.s + Math.max(0.4, this.speed) * dt)
    if (this.phase === 'drive' && togo < 20) {
      this.go('arrive')
      this.wheel.up()
    }
    if (this.phase === 'arrive' && togo < 0.25) {
      this.speed = 0
      this.arrive()
    }
    const p = road.spotAt(this.s, this.lat)
    this.x = p.x
    this.y = p.y
    this.z = p.z
    // The nose: along the road, the way it's sliding, and toward her push at once.
    const across = dt > 0 ? (this.lat - before) / dt : 0
    const aim = Math.atan2(across * 0.8 - k * STEER.lead * (edge ? 0.2 : 1), Math.max(5, this.speed))
    this.nose += (clamp(aim, -0.42, 0.42) - this.nose) * (1 - Math.exp(-dt / 0.06))
    this.turnTo(p.heading + this.nose, dt)
    this.grade = road.sampleAt(this.s).grade
    if (edge && this.time - this.lastBrush > 0.55) this.brush()
    this.story(L_, bend)
  }

  /** What's new along the way. */
  private story(L_: number, bend: number) {
    const u = this.s / L_
    const say = L.hill.truck
    if (this.grade > 0.2) this.once('steep', say.steep)
    if (bend > 1.1 && u > 0.5) this.once('turn', say.turn)
    if (this.otherState === 'wait' && u > 0.33) {
      this.otherState = 'go'
      this.other.root.visible = true
    }
    // Not steering for a while: how to (Sparkle), twice at most.
    if (this.hintSaid < 2 && this.time - this.lastSteer > STUCK_S && !speakingVoice()) {
      this.hintSaid++
      this.lastSteer = this.time
      this.events.say(say.steer)
    }
  }

  /** Along the wet leaves at the edge: they shake their drops over everyone. */
  private brush() {
    this.lastBrush = this.time
    this.counts.brushes++
    sfx.leaves()
    const side = Math.sign(this.lat)
    const p = this.road.spotAt(this.s + 1, side * (HALF - 0.1))
    for (let i = 0; i < 12; i++) this.leaves.emit(p.x, p.y + 1 + Math.random() * 1.4, p.z, (Math.random() - 0.5) * 3, 1 + Math.random() * 2, (Math.random() - 0.5) * 3, 0.9, 0.12 + Math.random() * 0.12)
    this.roll.v -= side * 1.4
    this.riders.kaylee.react('wiggle')
  }

  /** The truck on the road: its slope, its lean out of the bends, its springs. */
  private pose(dt: number) {
    const { truck } = this
    this.bounce = Math.max(0, this.bounce - dt * 2.6)
    truck.root.position.set(this.x, this.y + 0.02, this.z)
    truck.root.rotation.set(0, this.heading, 0)
    truck.body.position.y = Math.sin(this.bounce * Math.PI) * 0.09 + Math.abs(Math.sin(this.time * 13)) * 0.018 * clamp(this.speed / 6, 0, 1)
    truck.root.rotateX(-Math.atan(this.grade))
    const spring = (o: { x: number; v: number }, goal: number, k: number, damp: number) => {
      o.v += (goal - o.x) * k * dt
      o.v *= Math.exp(-damp * dt)
      o.x += o.v * dt
    }
    if (dt > 0) {
      spring(this.roll, clamp(this.lastTurn * this.speed * 0.008, -0.09, 0.09), 70, 6)
      spring(this.pitch, 0, 90, 7)
    }
    truck.body.rotation.set(this.pitch.x * 0.4, 0, this.roll.x)
    // Everyone slides about on the benches.
    for (const id of WHO) truck.seats[id].rotation.z = clamp(this.roll.x * 2.6 * STEER.sway, -0.3, 0.3)
    for (const w of truck.wheels) w.rotation.x += (this.speed * dt) / 0.4
    const want = this.heading - (this.phase === 'drive' ? this.nose * 0.75 : 0)
    this.camHeading += wrapAngle(want - this.camHeading) * (1 - Math.exp(-dt / 0.38))
  }

  private life(dt: number, t: number) {
    const moving = this.speed > 0.5
    this.lights.follow(this.x, this.y, this.z)
    this.scene.userData.sunReach = { at: v2.set(this.x, this.y, this.z), r: this.phase === 'lot' || this.phase === 'board' ? 15 : 24 }
    this.sky.mesh.position.copy(this.rig.camera.position)
    this.set.water.update(t)
    this.truck.update(dt, t)
    for (const id of WHO) this.riders[id].update(dt, t)
    this.spray.update(dt)
    this.leaves.update(dt)
    this.set.lamps.forEach((l, i) => {
      this.lampSwing[i] = Math.max(0, this.lampSwing[i] - dt * 0.5)
      l.rotation.z = Math.sin(t * 1.3 + i) * 0.04 + Math.sin(t * 7) * 0.5 * this.lampSwing[i] ** 2
    })
    const her = { s: this.phase === 'drive' || this.phase === 'arrive' || this.phase === 'top' ? this.s : 0, lat: this.lat, speed: this.speed }
    this.traffic.update(dt, t, her, this.trafficEvents)
    if (moving && t - this.lastEngine > 0.12) {
      this.lastEngine = t
      sfx.engine(clamp(this.speed / 28, 0, 1), clamp(this.grade / 0.24, 0, 1))
      if (this.phase !== 'out') sfx.hiss(clamp(this.speed / 28, 0, 1))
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
    if (this.otherS < this.s - 45 || this.otherS < 20) {
      this.otherState = 'gone'
      o.root.visible = false
      return
    }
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
    const p = this.road.spotAt(this.otherS, -(HALF - 1.2))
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

  // ---------------------------------------------------------------- her finger

  /** The screen's steering circle and its 👆 (BoatTrip.tsx). */
  setSteerElements(wheel: HTMLElement | null, hint: HTMLElement | null) {
    this.wheelEl = wheel
    this.steerHint = hint
  }
  setSize(w: number, h: number, top: number) {
    super.setSize(w, h, top)
    this.wheel.setSize(w, h)
  }
  // (View3D says where the finger is with every move; `id` is the tap target it went down on.)
  pointerDown(x = 0, y = 0, id?: string) {
    super.pointerDown()
    this.down = { x, y }
    if (this.phase === 'drive') this.wheel.down(x, y, this.time, id)
  }
  pointerMove(x: number, y: number, _dx: number, _dy: number, held: boolean) {
    if (this.phase !== 'drive' || !held) return
    // (She was already holding when it pulled onto the road: the circle starts under her finger.)
    if (!this.wheel.finger) {
      this.wheel.down(x, y, this.time)
      this.down = { x, y }
    }
    this.wheel.move(x, y, this.down?.x ?? x, this.down?.y ?? y, held)
  }
  pointerUp() {
    this.wheel.up()
    this.down = null
  }

  protected pickRoots() {
    return [this.truck.root, this.other.root, ...WHO.map((id) => this.riders[id].root), ...this.set.lamps]
  }

  protected anchorAt(id: string): AnchorSpot | null {
    const at = new Vector3()
    const near = this.phase === 'lot' || this.phase === 'board'
    if (id === 'truck') return this.phase === 'lot' ? { at: at.set(this.x + 0.2, this.y + 1.5, this.z), r: 1.7, max: 230, glow: this.time - this.since > 2.5, prio: 3 } : null
    if (id === 'mural') return this.phase === 'lot' ? { at: at.copy(this.set.mural), r: 1.1 } : null
    if (id === 'sign') return this.phase === 'top' ? { at: at.copy(this.set.sign), r: 1.1 } : null
    if (id === 'other') return this.otherState === 'go' && this.otherS - this.s < 45 && this.otherS > this.s ? { at: at.copy(this.other.root.position).setY(this.other.root.position.y + 1.5), r: 1.6 } : null
    if (id.startsWith('chickens') || id.startsWith('monkey')) return this.phase === 'drive' ? this.traffic.anchorAt(id, { s: this.s, lat: this.lat, speed: this.speed }) : null
    if (id.startsWith('lamp:')) {
      const i = Number(id.slice(5))
      if (i < 4 ? !near : this.phase !== 'top') return null
      this.set.lamps[i]?.getWorldPosition(at)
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
    return this.phase === 'lot' ? v.set(this.x + 0.2, this.y + 1.4, this.z + 1.2) : null
  }

  protected onTap(id: string | null) {
    if (this.phase === 'lot' && (id === 'truck' || !id)) {
      if (id) this.board()
      return
    }
    if (!id) return
    this.counts.pokes++
    if (id === 'truck') {
      this.bounce = 1
      sfx.toot()
      this.truck.driver.wave = 2
    } else if (id === 'other') {
      this.other.driver.wave = 3
      sfx.toot()
    } else if (id === 'mural' || id === 'sign') {
      sounds.sparkle()
      const at = id === 'sign' ? this.set.sign : this.set.mural
      this.leaves.burst(at.x, at.y, at.z, 10, 2, 2.4, 0.12)
    } else if (id.startsWith('lamp:')) {
      this.lampSwing[Number(id.slice(5))] = 1
      sfx.boing()
    } else if (id.startsWith('family:')) {
      this.riders[id.slice(7) as Who].react(this.phase === 'drive' ? 'wiggle' : 'hop')
      sfx.boing()
    } else this.traffic.poke(id, this.trafficEvents)
  }

  // ---------------------------------------------------------------- the camera

  protected shot(): Shot {
    const tall = clamp((1 - this.w / this.h) / 0.4, 0, 1)
    // It opens on the whole lot, the parked cars and the shelter, then comes in to the truck by itself.
    if (this.phase === 'lot' && this.time < 1.7) return { center: new Vector3(11, LOT_Y + 1.5, -27), half: new Vector3(11 - 3 * tall, 3, 7), yaw: this.unwrap(-34), pitch: 21, minDist: 9, maxDist: 60 }
    if (this.phase === 'lot' || this.phase === 'board')
      return { center: new Vector3(this.x + 2.3, this.y + 1.5, this.z), half: new Vector3(5.2 - 0.6 * tall, 2.1, 1.5), yaw: this.unwrap(-9), pitch: 9, minDist: 7, maxDist: 40 }
    if (this.phase === 'top') {
      // From behind on the left, looking over the deck at the bay.
      const c = this.road.spotAt(this.top.stop - 0.5, -3)
      return { center: new Vector3(c.x, this.y + 1.7, c.z), half: new Vector3(5.6 - 1.8 * tall, 2.6, 3), yaw: this.unwrap(this.camHeading / deg + 180 - VIEW), pitch: 11, minDist: 9, maxDist: 24, follow: true }
    }
    const sp = clamp(this.speed / 14, 0, 1)
    const fx = Math.sin(this.camHeading)
    const fz = Math.cos(this.camHeading)
    const on = this.phase !== 'out'
    const bend = on ? clamp(Math.abs(this.road.bendAhead(this.s, 26)) / 2, 0, 1) : 0.35
    const ahead = 3 + 2.4 * sp
    // (Looking up the slope with the truck, so the road ahead stays in the picture.)
    const rise = this.grade * ahead
    return {
      center: new Vector3(this.x + fx * ahead, this.y + rise + 1.5, this.z + fz * ahead),
      half: new Vector3(3.9 + 1.5 * bend, 2.2, 4.6 + 2.4 * bend + 1.6 * tall),
      yaw: this.unwrap(this.camHeading / deg + 180),
      pitch: 15 + 11 * bend + 7 * tall - 20 * clamp(this.grade, 0, 0.24),
      minDist: 7,
      maxDist: 36,
      follow: true,
    }
  }
  private unwrap(yaw: number) {
    const d = (((yaw - this.rig.yaw) % 360) + 540) % 360 - 180
    return this.rig.yaw + d
  }

  update(dt: number) {
    super.update(dt)
    this.wheel.draw(this.wheelEl, this.phase === 'drive', STEER.reach)
    this.wheel.hint(this.steerHint, this.phase === 'drive' && this.time - this.lastSteer > 2.5 && !this.wheel.steering, this.time, STEER.reach)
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
    this.lift += (lift - this.lift) * (dt > 0 ? 1 - Math.exp(-dt * 8) : 1)
    if (this.lift > 0.02) p.y += Math.min(this.lift, 14)
  }
  private lift = 0

  dispose() {
    this.unwatch()
    this.traffic.dispose()
    super.dispose()
  }

  qa() {
    return {
      mode: this.phase, s: Math.round(this.s), of: Math.round(this.road.length), lat: Math.round(this.lat * 100) / 100, speed: Math.round(this.speed * 10) / 10,
      heading: Math.round(this.heading / deg), grade: Math.round(this.grade * 100) / 100, touches: this.touches, ...this.counts, wheel: this.wheel.k,
      other: this.otherState, traffic: this.traffic.qa(), stats: this.stats, yaw: Math.round(this.rig.yaw),
    }
  }
}
const v2 = new Vector3()
