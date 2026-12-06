// The Great Wall: Light the Towers (China's one 3D game). On Moon Festival night the wind blew out every watchtower's
// lantern; Hou Hou runs the wall with Ye Ye's last flame and lights them, tower by tower, up to the summit.
//
// The toy (core verb): Subway Surfers on the Great Wall. Hou Hou runs by himself; a swipe left or right changes lane,
// up jumps, down rolls (in the air: a fast drop), a tap jumps too; on the Mac a mouse drag or the arrow keys. Each swipe
// fires the moment her finger has gone far enough (engine3d/swipe.ts), so he answers while her finger is still moving.
// It deepens three times, a leg of three towers each (patterns.ts): lanes round drums and baskets, then jumps and hay
// carts to run along, then banners to roll under and oxen. He never fails: a bump is a silly bonk or a stumble, the
// flame dips and comes back, and after a couple of bumps the wall quietly eases off. The lanterns she gathers on the way
// are the sky lanterns of the ending.
//
// One world for the run and its films (like the Nan rice farm): the course is course.ts, the land land.ts, Hou Hou
// houhou.ts, the things on the wall obstacles.ts, the lanterns lanterns.ts. The feel is on knobs (feel.ts, ?feel=1).
import { Scene, Vector3, type WebGLRenderer } from 'three'
import { clamp, damp, TO_DEG, wrapAngle } from '../../../../../sdk'
import { watch } from '../../../../kit/knobs'
import { CameraRig, type Shot } from '../../../../engine3d/camera'
import { Bag } from '../../../../engine3d/dispose'
import { blobShadow } from '../../../../engine3d/geo'
import { setOutlineResolution } from '../../../../engine3d/outline'
import { SwipePad, type Swipe } from '../../../../engine3d/swipe'
import { applyBands, makeLights } from '../../../../engine3d/toon'
import type { World3D } from '../../../../engine3d/View3D'
import type { FilmState } from '../../../../engine3d/film'
import type { Line } from '../../../../../sdk'
import { Timers } from '../../../../../sdk/timers'
import { LANES, TOWER_N, wallCourse, type Course } from './course'
import { CAM, HELP, MOVES, RUN, SWIPE } from './feel'
import { WallFx } from './fx'
import { HouHou, type RunPose } from './houhou'
import { Kite } from './kite'
import { buildLand, type Land } from './land'
import { Lanterns } from './lanterns'
import { collide, lookOf, Obstacles, type Live } from './obstacles'
import { generateStretch, type Teach } from './patterns'
import { wsfx } from './sfx'
import { Runner, type Act } from './runner'
import type { WallSection } from './sections'

export type WallMode = 'ready' | 'run' | 'film' | 'sky' | 'done'
export type WallMoment = 'go' | 'teach-jump' | 'teach-roll' | 'bonk' | 'stumble' | 'wall' | 'kite' | 'stairs' | 'summit' | 'sky' | 'firework'

export interface WallStart {
  section: WallSection
  /** Towers already lit (the run starts just past the last of them). */
  tower: number
  lanterns: number
  /** The obstacle patterns' seed (0: new every run). */
  seed: number
  ease: number
}

export interface WallEvents {
  /** The address bar follows him. */
  section(s: WallSection, tower: number, lanterns: number): void
  /** Tower `i` lit (1-9). */
  lit(i: number): void
  lanterns(n: number): void
  moment(m: WallMoment): void
  /** A film is on (which beat, memory or not), or off (null); and the line being said in it. */
  film(s: FilmState | null): void
  filmLine(l: Line | null): void
  /** The run is over (the summit). */
  done(): void
}

/** Where each run section starts: towers lit before it. */
const START_TOWER: Partial<Record<WallSection, number>> = { story: 0, leg1: 0, leg2: 3, kite: 4, leg3: 6, summit: 8, sky: 8, party: 8 }
/** Seconds standing ready before he sets off (Sparkle says how to swipe). */
const READY_S = 1.6
/** A bonk: how long he's dizzy and how long nothing can hit him again. A stumble's wobble. */
const BONK_S = 0.9
const SAFE_S = 1.2
const STUMBLE_S = 0.45
/** The dragon kite: snagged past this tower; he grabs its string this far past the tower's far door (m) and flies this
 *  far (m), this high at most (m over the walkway). */
const KITE_TOWER = 4
const KITE_GRAB = 16
const KITE_LEN = 64
const KITE_H = 4.2
/** The fireball leaps from his lantern this far (m) before a tower, and takes this long to reach the beacon. */
const FIRE_AHEAD = 13
const FIRE_S = 0.55

const tmp = new Vector3()
const tmp2 = new Vector3()
const hand = new Vector3()
const pt: [number, number, number] = [0, 0, 0]

export class WallWorld implements World3D {
  readonly scene = new Scene()
  readonly rig = new CameraRig()
  readonly timers = new Timers()
  stats = { fps: 0, p95: 0, calls: 0, tris: 0 }
  private bag = new Bag()
  private lights = makeLights(this.scene)
  private course: Course
  private land: Land
  private hou: HouHou
  private shadow
  private obstacles: Obstacles
  private lanterns: Lanterns
  private fx: WallFx
  private kite: Kite
  /** Where the kite flight starts and ends along the wall (s), and how far through it he is (-1 not flying). */
  private kiteS: [number, number]
  private kiteK = -1
  /** The camera's eased lift for the kite flight (0..1). */
  private kiteCam = 0
  /** Towers whose fireball is on its way. */
  private fired = new Set<number>()
  private things: Live[] = []
  private runner: Runner
  private swipe = new SwipePad()
  private wheelEl: HTMLElement | null = null
  private queue: Act[] = []
  private unwatch: () => void
  private offKeys: () => void
  private w = 1
  private h = 1
  private tall = false
  private time = 0
  private modeT = 0
  mode: WallMode = 'ready'
  private section: WallSection
  private seed: number
  private ease: number
  private hitsAt: number[] = []
  private lastHitT = -99
  /** Which towers are lit, and how far through lighting (0..1). */
  private lit: number[]
  private stretches = new Set<number>()
  private taught = new Set<Teach>()
  private slow = 1
  private bonkK = 1
  private flame = 1
  /** The camera's eased follow: across, up, and its heading. */
  private camLat = 0
  private camY = 0
  private camYaw = 0
  private patterns: string[] = []
  /** The sounds playing under everything (stopped in dispose), and things that made their sound already. */
  private stopBed: () => void
  private stopMusic: (() => void) | null = null
  private heard = new Set<Live>()
  private support = 0
  private readonly counts = { taps: 0, keys: 0, bonks: 0, stumbles: 0 }

  constructor(
    private renderer: WebGLRenderer,
    start: WallStart,
    private events: WallEvents,
  ) {
    applyBands()
    this.rig.fov = 52
    this.rig.lag = 0.06
    this.rig.camera.far = 2500
    this.course = wallCourse()
    this.section = start.section
    this.seed = start.seed || Math.floor(Math.random() * 1e6) + 1
    this.ease = start.ease
    const c = this.course
    this.land = buildLand(c, this.scene, this.bag, this.lights)
    this.scene.add(this.land.root)

    this.hou = new HouHou(this.bag)
    this.scene.add(this.hou.root)
    this.shadow = blobShadow(0.45, this.bag)
    this.scene.add(this.shadow)
    this.obstacles = new Obstacles(this.bag)
    this.scene.add(this.obstacles.root)
    this.lanterns = new Lanterns(this.bag)
    this.scene.add(this.lanterns.root)
    this.fx = new WallFx(this.bag)
    this.scene.add(this.fx.root)
    this.kite = new Kite(this.bag)
    this.scene.add(this.kite.root)
    const kt = c.towers[KITE_TOWER]
    this.kiteS = [kt.sOut + KITE_GRAB, kt.sOut + KITE_GRAB + KITE_LEN]

    const first = start.tower > 0 ? start.tower : (START_TOWER[start.section] ?? 0)
    this.lit = c.towers.map((t) => (t.i > 0 && t.i <= first ? 1 : 0))
    for (let i = 1; i <= first; i++) this.fired.add(i)
    // The kite waits for him (unless he's already past it).
    if (first <= KITE_TOWER) this.kite.mode = 'wait'
    this.lit.forEach((k, i) => this.land.setTowerLight(i, k))
    this.lanterns.got = start.lanterns
    this.runner = new Runner(c.towers[first].sOut + 1.5)
    this.camYaw = c.at(this.runner.s).h
    for (let k = first + 1; k <= Math.min(TOWER_N, first + 2); k++) this.makeStretch(k)

    this.unwatch = watch('wallMoves', () => ({
      'across (m)': [this.runner.lat, 2],
      'up (m)': [this.runner.y, 2],
      'speed (m/s)': [this.runner.v, 14],
    }))
    const onKey = (e: KeyboardEvent) => this.key(e)
    window.addEventListener('keydown', onKey)
    this.offKeys = () => window.removeEventListener('keydown', onKey)
    this.stopBed = wsfx.bed()
    this.setMode('ready')
  }

  // ---------------------------------------------------------------- the course ahead

  /** Fills the wall up to tower `k` (1-9) with things and lanterns. */
  private makeStretch(k: number) {
    if (this.stretches.has(k) || k < 1 || k > TOWER_N) return
    this.stretches.add(k)
    const t = this.course.towers[k]
    const first = (t.leg - 1) * 3 + 1
    const st = generateStretch(this.course, this.seed, {
      tower: k,
      leg: t.leg,
      through: (k - first + 0.5) / 3,
      ease: this.ease,
      speed: this.speedAt(t.sIn),
      laneT: MOVES.laneT,
      teach: k === 4 ? 'jump' : k === 7 ? 'roll' : undefined,
      skip: k === KITE_TOWER + 1 ? [this.kiteS[0] - 4, this.kiteS[1] + 10] : undefined,
    })
    for (const th of st.things) this.things.push({ ...th, ds: 0, popped: -1, wobble: 0 })
    this.lanterns.add(st.lanterns)
    if (k === KITE_TOWER + 1) this.lanterns.add(this.kiteTrail())
    this.patterns.push(...st.patterns.map((p) => `${k}:${p}`))
  }

  /** How high he hangs from the kite at `s` (m over the walkway; 0 outside the flight). */
  private kiteHeight(s: number) {
    const k = (s - this.kiteS[0]) / (this.kiteS[1] - this.kiteS[0])
    if (k <= 0 || k >= 1) return 0
    const sm = (a: number, b: number, x: number) => {
      const u = clamp((x - a) / (b - a), 0, 1)
      return u * u * (3 - 2 * u)
    }
    return KITE_H * sm(0, 0.22, k) * (1 - sm(0.8, 1, k)) + Math.sin(k * Math.PI * 3) * 0.3 * sm(0.2, 0.3, k) * (1 - sm(0.7, 0.8, k))
  }

  /** The lanterns in the sky along the kite flight: a line weaving from lane to lane at his height. */
  private kiteTrail() {
    const out = []
    let lane = 1
    let next = this.kiteS[0] + 14
    for (let s = this.kiteS[0] + 6; s < this.kiteS[1] - 4; s += 2) {
      if (s > next) {
        lane = lane === 1 ? (s % 4 < 2 ? 0 : 2) : 1
        next = s + 12
      }
      out.push({ s, lat: LANES[lane], up: this.kiteHeight(s) + 0.45 })
    }
    return out
  }

  /** How fast he runs at `s`: from the starting speed to the top speed over the whole run, a little slower on steep
   *  stairs going up, and slower when it has eased off after bumps. */
  private speedAt(s: number) {
    const k = clamp(s / this.course.length, 0, 1)
    const base = RUN.speed0 + (RUN.speedTop - RUN.speed0) * k
    const g = this.course.at(s).grade
    return base * (g > 0.12 ? RUN.climb : 1) * (1 - this.ease * 0.08)
  }

  // ---------------------------------------------------------------- World3D

  setSize(w: number, h: number, top: number) {
    this.w = w
    this.h = h
    this.tall = h > w
    this.rig.fov = this.tall ? 60 : 52
    this.swipe.setSize(w, h)
    this.rig.setSize(w, h, top)
    setOutlineResolution(w, h)
    this.rig.setShot(this.shot(), true)
  }
  setAnchorElements() {}
  setWheelElement(el: HTMLElement | null) {
    this.wheelEl = el
  }
  placeAnchors() {}
  get calm() {
    return false
  }

  private setMode(m: WallMode) {
    this.mode = m
    this.modeT = 0
  }

  update(dt: number) {
    const t = (this.time += dt)
    this.modeT += dt
    const r = this.runner
    if (this.mode === 'ready' && this.modeT > READY_S) {
      this.setMode('run')
      this.events.moment('go')
      this.stopMusic ??= wsfx.runMusic()
    }
    if (this.mode === 'run' && !r.air && r.roll <= 0 && this.kiteK < 0) wsfx.steps(r.v)
    if (this.kiteK >= 0) wsfx.kiteWind()
    if (this.mode === 'run') this.run(dt)
    else r.v = 0

    // Towers light over a second once he reaches them.
    for (let i = 1; i < this.lit.length; i++)
      if (this.lit[i] > 0 && this.lit[i] < 1) {
        this.lit[i] = Math.min(1, this.lit[i] + dt)
        this.land.setTowerLight(i, this.lit[i])
      }

    this.place(dt)
    this.fx.update(dt)
    this.updateKite(dt, t)
    const s0 = r.s - 12
    this.obstacles.sync(this.course, this.things, s0, r.s + 140, t)
    this.hou.flameAt(hand)
    this.lanterns.sync(this.course, s0, r.s + 140, t, dt, hand)
    const p = this.course.at(r.s)
    this.lights.follow(p.x, p.y, p.z)
    this.land.update(dt, t, this.rig.camera, clamp(r.s / this.course.length, 0, 1) * 0.8)
    this.rig.setShot(this.shot())
    this.rig.update(dt)
    this.swipe.draw(this.wheelEl, this.mode === 'run', SWIPE)
  }

  /** The run, in small steps (fast enough that he can't pass through a basket between two frames). */
  private run(dt: number) {
    const r = this.runner
    for (const a of this.queue) this.act(a)
    this.queue.length = 0
    // Teaching a jump or a roll: time slows as the first one comes up, until he does it or is past.
    const teach = this.things.find((th) => th.teach && !this.taught.has(th.teach) && th.s > r.s - 1 && th.s - r.s < 9)
    if (teach && teach.s - r.s < 7 && !this.taught.has(teach.teach!)) {
      if (this.slow === 1) this.events.moment(teach.teach === 'jump' ? 'teach-jump' : 'teach-roll')
      this.slow = Math.max(MOVES.teachSlow, this.slow - dt * 3)
      if ((teach.teach === 'jump' && r.air) || (teach.teach === 'roll' && r.roll > 0)) this.taught.add(teach.teach!)
    } else {
      if (teach === undefined) this.things.filter((th) => th.teach && th.s < r.s - 1).forEach((th) => this.taught.add(th.teach!))
      this.slow = Math.min(1, this.slow + dt * 4)
    }
    const T = dt * this.slow
    const n = Math.max(1, Math.ceil(T / (1 / 120)))
    const h = T / n
    for (let i = 0; i < n; i++) this.step(h)

    // The wall ahead: the stretch after next as he reaches each tower.
    const ahead = this.course.towerAhead(r.s)
    this.makeStretch(ahead.i + 1)
    this.lanterns.prune(r.s)
    if (this.things.length > 80) this.things = this.things.filter((th) => th.s + th.ds > r.s - 20)
    this.hitsAt = this.hitsAt.filter((x) => this.time - x < 10)
    if (this.ease > 0 && this.time - this.lastHitT > 30) {
      this.ease--
      this.lastHitT = this.time
    }
  }

  private step(h: number) {
    const r = this.runner
    const c = this.course
    // Speed: up toward this stretch's, slowed after a bonk.
    this.bonkK = Math.min(1, this.bonkK + h / Math.max(0.1, RUN.bonkBack))
    const want = this.speedAt(r.s) * (RUN.bonkSlow + (1 - RUN.bonkSlow) * this.bonkK ** 2)
    r.v = r.v < want ? Math.min(want, r.v + RUN.ramp * 4 * h) : want
    const sPrev = r.s
    const latPrev = r.lat
    r.s += r.v * h
    // The ox plods on once he's close.
    for (const th of this.things) {
      if (th.kind === 'M' && th.s + th.ds - r.s < 30 && th.popped < 0) {
        th.ds += 3 * h
        // The ox says hello as he comes up behind it.
        if (!this.heard.has(th) && th.s + th.ds - r.s < 18) {
          this.heard.add(th)
          wsfx.ox()
          wsfx.cart()
        }
      }
      if (th.popped >= 0) th.popped += h
      if (th.wobble > 0) th.wobble = Math.max(0, th.wobble - h)
    }
    const contact = collide(this.things, sPrev, r.s, r.lat, latPrev, r.y, r.top, HELP.hitbox + this.ease * 0.04)
    const landed = r.step(h, () => contact.support)
    if (landed) wsfx.land()
    // Up a cart's ramp: wooden knocks.
    if (contact.support > 0.05 && this.support <= 0.05 && !r.air) wsfx.ramp()
    this.support = contact.support
    // The kite: he grabs the string, it lifts him, and lets him down at the end.
    if (this.kite.mode === 'wait' && r.s >= this.kiteS[0]) {
      this.kite.mode = 'fly'
      this.kiteK = 0
      r.air = false
      r.roll = 0
      this.section = 'kite'
      this.events.section('kite', KITE_TOWER, this.lanterns.got)
      this.events.moment('kite')
      wsfx.kite()
    }
    if (this.kiteK >= 0) {
      this.kiteK = (r.s - this.kiteS[0]) / (this.kiteS[1] - this.kiteS[0])
      if (this.kiteK >= 1) {
        this.kiteK = -1
        this.kite.free()
        r.air = true
        r.vy = 0
      } else {
        r.y = this.kiteHeight(r.s)
        r.vy = 0
        r.air = false
      }
    }
    if (contact.hit && r.invuln <= 0) this.bumped(contact.hit, contact.kind!)
    else if (contact.hit) contact.hit.wobble = 0.4
    // Lanterns.
    this.hou.flameAt(hand)
    const got = this.lanterns.collect(c, r.s, r.lat, r.y, HELP.magnet, this.time, hand)
    if (got) {
      this.fx.twinkle(hand)
      wsfx.note(Math.min(10, this.lanterns.got % 11))
      this.events.lanterns(this.lanterns.got)
    }
    // A tower: a fireball leaps from his lantern up to its beacon as he runs up to it, and it lights.
    const tw = c.towerAhead(sPrev)
    if (tw.i > 0 && !this.fired.has(tw.i) && r.s > tw.sIn - FIRE_AHEAD) {
      const i = tw.i
      this.fired.add(i)
      this.flame = 0.6
      wsfx.fireball()
      this.fx.fireball(this.hou.flameAt(tmp), this.land.beaconAt(i, tmp2), FIRE_S, () => this.light(i))
    }
    if (r.s >= c.towers[TOWER_N].sIn + 2 && this.mode === 'run') {
      this.setMode('done')
      this.events.moment('summit')
      this.events.done()
    }
  }

  private light(i: number) {
    this.lit[i] = 0.01
    this.land.setTowerLight(i, 0.01)
    this.fx.lit(this.land.beaconAt(i, tmp))
    wsfx.light()
    this.events.lit(i)
    const leg = this.course.towers[i].leg
    const next: WallSection = i >= TOWER_N ? 'summit' : leg === 1 && i < 3 ? 'leg1' : i < 6 ? 'leg2' : 'leg3'
    if (next !== this.section) this.section = next
    this.events.section(this.section, i, this.lanterns.got)
  }

  private bumped(th: Live, kind: 'bonk' | 'stumble') {
    const r = this.runner
    if (kind === 'bonk') {
      th.popped = 0
      this.course.pos(th.s + th.ds, LANES[th.lane], 0.8, pt)
      this.fx.pop(lookOf(th), tmp.set(pt[0], pt[1], pt[2]))
      r.bump('bonk', BONK_S, SAFE_S)
      this.bonkK = 0
      this.flame = 0.3
      this.counts.bonks++
      wsfx.bonk()
      wsfx.thing[lookOf(th)]?.()
    } else {
      th.wobble = 0.5
      r.bump('stumble', STUMBLE_S, 0.5)
      this.counts.stumbles++
      wsfx.stumble()
    }
    this.hitsAt.push(this.time)
    if (this.hitsAt.length >= HELP.easeHits && this.ease < 2) {
      this.ease++
      this.hitsAt.length = 0
    }
    this.lastHitT = this.time
    this.events.moment(kind)
  }

  private act(a: Act) {
    // Hanging from the kite: only left and right.
    if (this.kiteK >= 0 && (a === 'up' || a === 'down')) return
    const did = this.runner.act(a)
    if (did === 'lane') wsfx.swish()
    else if (did === 'jump') wsfx.hop()
    else if (did === 'roll') wsfx.roll()
    else if (did === 'drop') wsfx.drop()
    else if (did === 'wall') this.events.moment('wall')
  }

  // ---------------------------------------------------------------- where everything is

  /** The kite: waiting snagged above the wall past tower four, flying with him, or off free. */
  private updateKite(dt: number, t: number) {
    if (this.kite.mode === 'hide') return
    const c = this.course
    const r = this.runner
    if (this.kite.mode === 'wait') {
      // Above the middle of the wall where he'll grab it, wriggling; its string hangs down to his hand height.
      c.pos(this.kiteS[0] + 2, 0, 5.2, pt)
      tmp.set(pt[0], pt[1], pt[2])
      c.pos(this.kiteS[0], LANES[r.lane] * 0.6, 1.5, pt)
      tmp2.set(pt[0], pt[1], pt[2])
      this.kite.update(dt, t, tmp, c.at(this.kiteS[0]).h, tmp2)
      return
    }
    this.hou.flameAt(hand)
    if (this.kite.mode === 'fly') {
      // High and ahead of him, pulling: the body trails back over his head, out of the way of what's coming.
      c.pos(r.s + 6.5, r.lat * 0.5, r.y + 4.6, pt)
      tmp.set(pt[0], pt[1], pt[2])
      c.pos(r.s, r.lat, r.y + 1.15, pt)
      tmp2.set(pt[0], pt[1], pt[2])
      this.kite.update(dt, t, tmp, c.at(r.s).h, tmp2)
    } else this.kite.update(dt, t, tmp, c.at(r.s).h, tmp2)
  }

  private place(dt: number) {
    const r = this.runner
    const c = this.course
    const p = c.at(r.s)
    c.pos(r.s, r.lat, r.y, pt)
    this.hou.root.position.set(pt[0], pt[1], pt[2])
    // (He faces along the wall; the rig faces +z.)
    this.hou.root.rotation.set(0, p.h + Math.PI, 0)
    c.pos(r.s, r.lat, 0.02, pt)
    this.shadow.position.set(pt[0], pt[1], pt[2])
    const sh = 1 / (1 + r.y * 0.8)
    this.shadow.scale.set(sh, sh, sh)
    this.flame = Math.min(1, this.flame + dt * 0.8)
    const hop = r.hop
    const pose: RunPose = {
      mode: this.kiteK >= 0 ? 'kite' : this.mode === 'run' ? 'run' : 'stand',
      speed: r.v,
      air: r.air,
      vy: r.vy,
      roll: r.roll > 0 ? 1 - r.roll / Math.max(0.05, MOVES.rollT) : 0,
      hop: hop.k < 1 ? hop.dir : 0,
      hopK: hop.k,
      hit: r.hit,
      hitK: r.hit === 'none' ? 0 : 1 - r.hitT / (r.hit === 'bonk' ? BONK_S : STUMBLE_S),
      flame: this.flame,
      lookBack: 0,
    }
    this.hou.update(dt, pose)
    // The camera's follow, eased.
    this.camLat += (r.lat * CAM.latFollow - this.camLat) * damp(dt, 1 / Math.max(0.02, CAM.latLag))
    this.kiteCam += ((this.kiteK >= 0 ? 1 : 0) - this.kiteCam) * damp(dt, 1.5)
    const yFollow = CAM.yFollow + (0.85 - CAM.yFollow) * this.kiteCam
    this.camY += (r.y * yFollow - this.camY) * damp(dt, 1 / Math.max(0.02, CAM.yLag))
    const ahead = c.at(r.s + 4).h
    this.camYaw += wrapAngle(ahead - this.camYaw) * damp(dt, 1 / Math.max(0.02, CAM.yawLag))
  }

  /** The chase camera: behind and above him, looking down the wall at what's coming. Lower under a tower's vault. */
  private shot(): Shot {
    const r = this.runner
    const c = this.course
    const sAhead = r.s + 3.5
    c.pos(sAhead, this.camLat, 0, pt)
    const tun = c.tunnelK(r.s + 1)
    const grade = c.at(r.s + 6).grade
    const center = tmp.set(pt[0], pt[1] + 0.9 + this.camY, pt[2])
    const half = this.tall ? tmp2.set(2.3, 1.1, 4.2) : tmp2.set(3.4, 1.2, 5)
    // (On the kite: wider and looking down more, so she sees the wall snaking over the mountains below.)
    half.multiplyScalar(1 + this.kiteCam * 0.35)
    const pitch = ((17 + Math.atan(grade) * TO_DEG * 0.7) * (1 - tun) + 7 * tun) * (1 - this.kiteCam) + 24 * this.kiteCam
    return { center: center.clone(), half: half.clone(), yaw: this.camYaw * TO_DEG, pitch, follow: true, maxDist: tun > 0.2 ? 4.5 + (1 - tun) * 6 : undefined }
  }

  render() {
    this.renderer.render(this.scene, this.rig.camera)
    this.stats.calls = this.renderer.info.render.calls
    this.stats.tris = this.renderer.info.render.triangles
  }

  // ---------------------------------------------------------------- her finger and the keys

  pointerDown(x: number, y: number) {
    this.swipe.press(x, y, this.time)
  }
  pointerMove(x: number, y: number) {
    const sw = this.swipe.move(x, y, SWIPE)
    if (sw) this.ask(sw)
  }
  pointerUp() {
    if (this.swipe.release(this.time, SWIPE) === 'tap') {
      this.counts.taps++
      this.ask('up')
    }
  }
  /** The screen's hold-to-skip (FilmOverlay). */
  skipFilm() {}
  tap() {
    // (During the run a tap is a jump, from pointerUp; the films and the sky have their own.)
  }
  private ask(a: Swipe) {
    if (this.mode === 'run') this.queue.push(a)
  }
  private key(e: KeyboardEvent) {
    if (e.repeat || e.metaKey || e.ctrlKey || e.altKey) return
    const el = e.target as HTMLElement | null
    if (el && (el.tagName === 'INPUT' || el.tagName === 'TEXTAREA' || el.isContentEditable)) return
    const k = e.key.toLowerCase()
    const a: Act | null = k === 'arrowleft' || k === 'a' ? 'left' : k === 'arrowright' || k === 'd' ? 'right' : k === 'arrowup' || k === 'w' || k === ' ' ? 'up' : k === 'arrowdown' || k === 's' ? 'down' : null
    if (!a) return
    e.preventDefault()
    this.counts.keys++
    this.ask(a)
  }

  // ---------------------------------------------------------------- QA

  private toScreen(v: Vector3) {
    const p = v.clone().project(this.rig.camera)
    return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h }
  }
  perfNote() {
    const r = this.runner
    return `s ${r.s.toFixed(0)} v ${r.v.toFixed(1)} things ${this.obstacles.drawn}`
  }
  perfFocus() {
    return this.toScreen(this.hou.root.position)
  }

  qa() {
    const r = this.runner
    const next = this.things.filter((th) => th.popped < 0 && th.s + th.ds > r.s).sort((a, b) => a.s - b.s)[0]
    return {
      mode: this.mode,
      section: this.section,
      leg: this.course.towerAhead(r.s).leg,
      s: +r.s.toFixed(1),
      lat: +r.lat.toFixed(2),
      lane: r.lane,
      y: +r.y.toFixed(2),
      v: +r.v.toFixed(1),
      state: { air: r.air, roll: r.roll > 0, drop: r.drop, stumble: r.hit === 'stumble', bonk: r.hit === 'bonk', invuln: r.invuln > 0 },
      towersLit: this.lit.filter((k, i) => i > 0 && k > 0).length,
      lanterns: { got: this.lanterns.got, missed: this.lanterns.missed },
      ease: this.ease,
      kite: { mode: this.kite.mode, k: +this.kiteK.toFixed(2) },
      fireballs: this.fx.flying,
      hits: { bonks: this.counts.bonks, stumbles: this.counts.stumbles },
      counts: { swipes: { l: this.swipe.counts.left, r: this.swipe.counts.right, u: this.swipe.counts.up, d: this.swipe.counts.down }, keys: this.counts.keys, taps: this.counts.taps, ...r.counts },
      seed: this.seed,
      patterns: this.patterns,
      next: next ? { kind: next.kind, lane: next.lane, ds: +(next.s + next.ds - r.s).toFixed(1) } : null,
      hou: this.toScreen(this.hou.root.position),
      lanes: LANES,
      land: this.land.counts(),
    }
  }
  memory() {
    return { ...this.renderer.info.memory }
  }

  dispose() {
    this.stopBed()
    this.stopMusic?.()
    this.unwatch()
    this.offKeys()
    this.scene.clear()
    this.bag.dispose()
  }
}
