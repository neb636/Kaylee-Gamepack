// The Great Wall: Light the Towers (China's one 3D game). On Moon Festival night the wind blew out every watchtower's
// lantern; Hou Hou runs the wall with Ye Ye's last flame and lights them, tower by tower, up to the summit.
//
// The toy (core verb): a kung fu run along the Great Wall. Hou Hou runs by himself; a swipe left or right changes lane,
// up jumps, down rolls (in the air: a fast drop), a tap jumps too; on the Mac a mouse drag or the arrow keys. Each swipe
// fires the moment her finger has gone far enough (engine3d/swipe.ts), so he answers while her finger is still moving.
// The kung fu is the same four swipes and a tap meeting the wall's things: a swipe at the side wall is a wall kick (up
// and a cartwheel back); a festival drum lying flat throws him high, drum to drum across the lanes; a second tap in the
// air clears a stack of chests; a tap close to a gate of boards chops it in two; coming down on a basket stomps it.
// It deepens three times, a leg of three towers each (patterns.ts): lanes round drums and baskets and the bouncing
// drums and the boards, then jumps, hay carts and the chests, then banners to roll under and oxen, and every move
// together up to the summit. He never fails: a bump is a silly bonk or a stumble, the
// flame dips and comes back, and after a couple of bumps the wall quietly eases off. The lanterns she gathers on the way
// are the sky lanterns of the ending.
//
// One world for the run and its films (like the Nan rice farm): the course is course.ts, the land land.ts, Hou Hou
// houhou.ts, the things on the wall obstacles.ts, the lanterns lanterns.ts. The feel is on knobs (feel.ts, ?feel=1).
import { Scene, Vector3, type WebGLRenderer } from 'three'
import { clamp, damp, say, speakingVoice, TO_DEG, wrapAngle } from '../../../../../sdk'
import { watch } from '../../../../kit/knobs'
import { CameraRig, type Shot } from '../../../../engine3d/camera'
import { Letterbox } from '../../../../engine3d/cinema'
import type { FilmActor } from '../../../../engine3d/characters/actor'
import { FilmPlayer } from '../../../../engine3d/film'
import { Bag } from '../../../../engine3d/dispose'
import { blobShadow } from '../../../../engine3d/geo'
import type { LightStyle } from '../../../../engine3d/look'
import { SwipePad, type Swipe } from '../../../../engine3d/swipe'
import { applyBands, makeLights } from '../../../../engine3d/toon'
import type { World3D } from '../../../../engine3d/View3D'
import type { FilmState } from '../../../../engine3d/film'
import { chinaFriend } from '../../characters/friends'
import { L } from '../../lines'
import type { Line } from '../../../../../sdk'
import { Timers } from '../../../../../sdk/timers'
import { HALF, LANES, TOWER_N, wallCourse, type Course, type Sample } from './course'
import { CAM, HELP, KUNGFU, MOVES, RUN, SWIPE } from './feel'
import { WallFx } from './fx'
import { FengFeng } from './gust'
import { HouHou, KITE_GRIP, STANDING, type RunPose } from './monkey/houhou'
import { Kite } from './kite'
import { buildLand, type Land } from './land'
import { Lanterns } from './lanterns'
import { collide, lookOf, Obstacles, SIZE, type Live } from './obstacles'
import { BEAT, generateStretch, TEACH_AT, type Teach } from './patterns'
import { wsfx } from './sfx'
import { WallStory } from './story'
import { YeYe } from './yeye'
import { Runner, type Act } from './runner'
import type { WallSection } from './sections'

export type WallMode = 'ready' | 'run' | 'film' | 'sky' | 'done'
export type WallMoment = 'go' | 'teach-pad' | 'teach-jump' | 'teach-roll' | 'teach-double' | 'teach-chop' | 'kick' | 'bounce' | 'chop' | 'stomp' | 'bonk' | 'stumble' | 'wall' | 'kite' | 'stairs' | 'summit' | 'sky' | 'firework'

export interface WallStart {
  section: WallSection
  /** Towers already lit (the run starts just past the last of them). */
  tower: number
  lanterns: number
  /** The obstacle patterns' seed (0: new every run). */
  seed: number
  ease: number
  /** The `riders` link: the beat Ye Ye's memory opens at. */
  from?: string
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
const START_TOWER: Partial<Record<WallSection, number>> = { story: 0, riders: 0, leg1: 0, leg2: 3, kite: 4, leg3: 6, summit: 8, sky: 8, party: 8 }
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
/** The sky lanterns: how many taps send them all up, and how many go up at least. */
const SKY_TAPS = 8
const SKY_MIN = 24
/** Feng Feng after a bonk: how long he puffs at the flame beside Hou Hou (s). */
const CHASE_S = 2.6

const tmp = new Vector3()
const tmp2 = new Vector3()
const hand = new Vector3()
const pt: [number, number, number] = [0, 0, 0]
/** The wall behind him, for the chase camera to clear the steps. */
const behind: Sample = { s: 0, x: 0, y: 0, z: 0, h: 0, grade: 0 }

export class WallWorld implements World3D {
  get collisions() { return this.bag.collisions }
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
  private yeye: YeYe
  private feng: FengFeng
  private bao: FilmActor
  private dou: FilmActor
  private story: WallStory
  private films: FilmPlayer
  private bars = new Letterbox()
  /** A film's evening (null: the run's own, from how far up the wall he is). */
  private filmDusk: number | null = null
  /** The run's lanterns and things hidden (the memory). */
  private runShown = true
  /** The sky lanterns: taps so far, and lanterns still to go up. */
  private skyTaps = 0
  private skyLeft = 0
  private skyIdle = 0
  /** Feng Feng chasing after a bonk: seconds left (0: not), and how many times. */
  private chase = 0
  private chases = 0
  private cloudSide = 1
  private things: Live[] = []
  private runner: Runner
  private swipe = new SwipePad()
  private wheelEl: HTMLElement | null = null
  private queue: (Act | Live)[] = []
  private pressed?: Live
  private planned?: Live
  private showedPad = false
  private unwatch: () => void
  private offKeys: () => void
  private w = 1
  private h = 1
  private tall = false
  private time = 0
  private modeT = 0
  mode: WallMode = 'ready'
  private section: WallSection
  private from: string
  /** The run's obstacles come from this (a section link carries it, so the same link gives the same run). */
  readonly seed: number
  private ease: number
  /** How much the wall has eased off after bumps (0..2; a section link carries it). */
  get easing() {
    return this.ease
  }
  private hitsAt: number[] = []
  private lastHitT = -99
  /** Which towers are lit, and how far through lighting (0..1). */
  private lit: number[]
  private stretches = new Set<number>()
  private taught = new Set<Teach>()
  private warned = new Set<Teach>()
  private slow = 1
  /** This wall kick's foot has touched the parapet (its sparkle and sound are done). */
  private kickHit = false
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
  private readonly counts = { taps: 0, keys: 0, bonks: 0, stumbles: 0, stomps: 0, chopped: 0 }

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
    this.from = start.from === 'race' ? 'race' : 'noWall'
    this.seed = start.seed || Math.floor(Math.random() * 1e6) + 1
    this.ease = start.ease
    const c = this.course
    this.land = buildLand(c, this.scene, this.bag, this.lights)
    this.scene.userData.airStyle = 'wall' satisfies LightStyle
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

    // The cast: Ye Ye, Feng Feng, and the friends at the party.
    this.yeye = new YeYe(this.bag)
    this.feng = new FengFeng(this.bag)
    // (Bigger than her 0.9 m model: she's a character in wide shots and behind him in the chase.)
    this.bao = chinaFriend('baobao', this.bag)
    this.dou = chinaFriend('doudou', this.bag)
    this.scene.add(this.yeye.root, this.feng.root, this.bao.root, this.dou.root)
    this.feng.root.visible = false
    // (When a film walks them along the wall, their feet follow the walkway up and down: past the summit it slopes away,
    // and Bao Bao and Dou Dou walking up it at the height they set off at sank to their knees.)
    const walkway = (x: number, z: number) => c.at(c.nearest(x, z).s).y
    for (const a of [this.hou.actor, this.yeye.actor, this.bao, this.dou]) a.ground = walkway
    this.films = new FilmPlayer({ line: (l) => this.events.filmLine(l), state: (st) => this.events.film(st) })
    this.story = new WallStory(
      {
        scene: this.scene,
        bag: this.bag,
        course: c,
        land: this.land,
        fx: this.fx,
        hou: this.hou,
        yeye: this.yeye,
        feng: this.feng,
        bao: this.bao,
        dou: this.dou,
        setDusk: (k) => (this.filmDusk = k),
        setTowers: (f) => c.towers.forEach((_, i) => this.land.setTowerLight(i, f(i))),
        showRun: (on) => (this.runShown = on),
        music: (id) => wsfx.music(id),
      },
      {
        whoosh: () => wsfx.gust(),
        fire: () => wsfx.fire(),
        gallop: () => wsfx.gallop(),
        pop: () => wsfx.hop(),
        cheer: () => wsfx.bells(),
        page: () => wsfx.page(),
        hooves: () => wsfx.hooves(),
        drums: () => wsfx.drums(),
        grab: () => wsfx.grab(),
        stack: () => wsfx.stack(),
        skid: () => wsfx.skid(),
        trot: () => wsfx.trot(),
      },
    )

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
    this.begin(start.section)
  }

  /** Where a link starts: the way-in film, the run (Ye Ye waving him off at the first tower), the summit's film, the
   *  sky lanterns, or the party. */
  private begin(section: WallSection) {
    const c = this.course
    if (section === 'story' || section === 'riders') {
      this.setMode('film')
      // When the film hands over to the run, the address bar moves on to leg1 (a reload then opens the run, not the film).
      // (The `riders` link opens the same film at Ye Ye's memory: the shadow-puppet show.)
      this.films.play(this.story.intro(section === 'riders' ? this.from : undefined), () => {
        this.setMode('ready')
        this.section = 'leg1'
        this.events.section('leg1', 0, this.lanterns.got)
      }, this.rig.camera)
    } else if (section === 'summit' || section === 'sky' || section === 'party') {
      this.runner.s = this.story.summitS()
      this.runner.lat = 0
      this.fired = new Set(c.towers.map((t) => t.i))
      this.lit = this.lit.map(() => 1)
      this.kite.mode = 'hide'
      this.toNight()
      if (section === 'summit') {
        this.setMode('film')
        this.films.play(this.story.summit(), () => this.toSky(), this.rig.camera)
      } else {
        this.story.summit().finish()
        if (section === 'sky') this.toSky()
        else {
          this.fx.launch(this.story.skyFrom(this.tall).add(tmp.set(0, 30, 0)), 40, 30)
          this.toParty()
        }
      }
    } else {
      // The run. From the first tower, Ye Ye waves him off.
      this.setMode('ready')
      if (this.runner.s < c.towers[1].sIn) {
        this.story.intro().finish()
      } else this.yeye.actor.hide()
    }
  }

  /** The summit's night: the run's music and bed off, the evening ones on. */
  private toNight() {
    this.stopMusic?.()
    this.stopMusic = null
    this.stopBed()
    this.stopBed = wsfx.night()
  }

  private toSky() {
    this.setMode('sky')
    this.section = 'sky'
    this.events.section('sky', TOWER_N, this.lanterns.got)
    this.story.skyStage()
    this.skyTaps = 0
    this.skyLeft = Math.max(SKY_MIN, this.lanterns.got)
    this.skyIdle = 0
    this.events.moment('sky')
  }

  private toParty() {
    this.setMode('film')
    this.section = 'party'
    this.events.section('party', TOWER_N, this.lanterns.got)
    this.films.play(this.story.party(), () => {
      this.setMode('done')
      this.events.done()
    }, this.rig.camera)
  }

  /** A tap in the sky: Feng Feng blows a bunch of her lanterns up; every third tap, a firework too. */
  private skyTap(x: number, y: number) {
    if (this.mode !== 'sky' || this.skyLeft <= 0) return
    this.skyTaps++
    this.skyIdle = 0
    // Share the last few lanterns evenly so even a small haul gets all eight gusts.
    const n = Math.ceil(this.skyLeft / (SKY_TAPS - this.skyTaps + 1))
    this.skyLeft -= n
    const face = this.toScreen(this.feng.root.position)
    const tickle = Math.hypot(x - face.x, y - face.y) < Math.max(48, Math.min(this.w, this.h) * 0.18)
    if (tickle) this.feng.giggle()
    // Aim the breeze with a finger. Tickle Feng Feng herself for a big puff.
    const side = tickle ? 0 : clamp(x / this.w * 2 - 1, -1, 1)
    this.fx.launch(this.story.skyFrom(this.tall, side), n, this.tall ? 1.55 : 2.1, tickle)
    this.feng.puff(1)
    this.fengPuffT = 0.7
    wsfx.gust()
    wsfx.skylantern()
    // Feng Feng says something now and then, never over someone.
    if (this.skyTaps % 2 === 1 && !speakingVoice()) void say(L.wall.blow[(this.skyTaps >> 1) % L.wall.blow.length])
    if (this.skyTaps % 3 === 0) {
      const f = this.story.skyShot(this.tall)
      tmp.copy(f.look).add(tmp2.set((Math.random() - 0.5) * 30, 8 + Math.random() * 10, (Math.random() - 0.5) * 30))
      this.fx.firework(tmp)
      wsfx.firework()
      this.events.moment('firework')
    }
    if (this.skyLeft <= 0) {
      // All up: the moon, then the party.
      this.timers.later(() => {
        void say(L.wall.moon)
        this.timers.later(() => this.toParty(), 2600)
      }, 2400)
    }
  }
  private fengPuffT = 0

  // ---------------------------------------------------------------- the course ahead

  /** Fills the wall up to tower `k` (1-9) with things and lanterns. */
  private makeStretch(k: number) {
    if (this.stretches.has(k) || k < 1 || k > TOWER_N) return
    this.stretches.add(k)
    const t = this.course.towers[k]
    const st = generateStretch(this.course, this.seed, {
      tower: k,
      ease: this.ease,
      speed: this.speedAt(t.sIn),
      laneT: MOVES.laneT,
      teach: TEACH_AT[k],
      easeDensity: HELP.easeDensity,
      heights: { drum: KUNGFU.bounceH, chop: KUNGFU.rebound, stomp: KUNGFU.stompH },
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
    const cine = this.films.update(dt, this.w / this.h)
    if (this.mode === 'ready' && this.modeT > READY_S) {
      this.setMode('run')
      // The quiet spell that eases the wall back starts now, so a link's easing gets its full 30 s.
      this.lastHitT = this.time
      // Opening a later tower from a link starts with its actual move.
      if (!this.things[0]?.teach && this.things[0]?.kind !== 'T') this.events.moment('go')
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

    const running = this.mode === 'run' || this.mode === 'ready'
    if (running) this.place(dt)
    else this.hou.update(dt, STANDING)
    // (In films and at the summit he has the rig's own shadow; the run's is for when he jumps.)
    this.shadow.visible = running
    this.yeye.update(dt, t)
    if (this.bao.root.visible) this.bao.update(dt, t)
    if (this.dou.root.visible) this.dou.update(dt, t)
    this.story.update(dt, t)
    this.updateFeng(dt, t)
    this.fx.update(dt)
    this.updateKite(dt, t)
    const s0 = r.s - 12
    // (The run's things only show for the run: not in a film, the memory or the sky.)
    this.obstacles.root.visible = this.lanterns.root.visible = this.runShown && (this.mode === 'run' || this.mode === 'ready')
    this.obstacles.sync(this.course, this.things, s0, r.s + 140, t, r.s, this.planned)
    this.hou.flameAt(hand)
    this.fx.trail(dt, hand, running ? r.chain : 0, running ? r.surge : 0)
    this.lanterns.sync(this.course, s0, r.s + 140, t, dt, hand)
    const p = this.course.at(r.s)
    this.lights.follow(p.x, p.y, p.z)
    // (A film or the summit sets the evening; the run's own progress sets it otherwise.)
    if (this.mode === 'run' || this.mode === 'ready') this.filmDusk = null
    this.land.update(dt, t, this.rig.camera, this.filmDusk ?? clamp(r.s / this.course.length, 0, 1) * 0.8)
    this.rig.setShot(this.shot())
    if (this.mode === 'sky') {
      // The sky lanterns: a still shot out over the valley under the moon, drifting a little.
      const f = this.story.skyShot(this.tall)
      f.eye.y += Math.sin(t * 0.3) * 0.15
      this.rig.setCine({ eye: f.eye, look: f.look, fov: this.tall ? 58 : 46, roll: 0 })
      this.skyIdle += dt
      // Stuck for a while with lanterns still to send: Sparkle says how again.
      if (this.skyIdle > 8 && this.skyLeft > 0 && !speakingVoice()) {
        this.skyIdle = 0
        this.events.moment('sky')
      }
    } else this.rig.setCine(cine)
    this.bars.update(dt, this.films.on)
    this.rig.update(dt)
    this.swipe.draw(this.wheelEl, this.mode === 'run', SWIPE)
  }

  /** The run, in small steps (fast enough that he can't pass through a basket between two frames). */
  private run(dt: number) {
    const r = this.runner
    for (const a of this.queue) {
      this.planned = undefined
      if (typeof a === 'string') this.act(a)
      else this.aim(a)
    }
    this.queue.length = 0
    if (this.planned && this.planned.s - r.s <= BEAT + 0.4 && !this.beforePad(this.planned)) {
      const pad = this.planned
      this.planned = undefined
      this.aim(pad)
    }
    const next = this.things.find((th) => th.popped < 0 && th.s + th.ds > r.s + 0.4)
    // Say the move while there's still time to find the landing. Slow down only on approach.
    if (next && next.s - r.s < 23) {
      if (next.teach && !this.warned.has(next.teach)) {
        this.warned.add(next.teach)
        this.events.moment(`teach-${next.teach}`)
      }
      if (!this.showedPad && next.kind === 'T') {
        this.showedPad = true
        this.events.moment('teach-pad')
      }
    }
    // Teaching a move (a jump, a second jump, a roll, a chop): time slows as the first one comes up, until he does it
    // or is past.
    const teach = this.things.find((th) => th.teach && !this.taught.has(th.teach) && th.s > r.s - 1 && th.s - r.s < 9)
    if (teach && teach.s - r.s < 7 && !this.taught.has(teach.teach!)) {
      const m = teach.teach!
      this.slow = Math.max(MOVES.teachSlow, this.slow - dt * 3)
      // Give control back on input, so the first chop has the same snap as every later one.
      if (m === 'jump' ? r.air : m === 'roll' ? r.roll > 0 : m === 'double' ? r.doubled : r.gate >= 0) this.taught.add(m)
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
    r.s += r.v * h * (1 + (KUNGFU.dash - 1) * r.surge)
    r.across(h)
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
    // A wall kick: his foot on the parapet.
    if (r.kickT < 0) this.kickHit = false
    else if (!this.kickHit && r.kickK >= 0.26) {
      this.kickHit = true
      c.pos(r.s, r.kickDir * (HALF - 0.1), r.y + 0.35, pt)
      this.fx.boing(tmp.set(pt[0], pt[1], pt[2]))
      wsfx.kick()
    }
    const contact = collide(this.things, sPrev, r.s, r.lat, latPrev, r.y, r.top, HELP.hitbox + this.ease * 0.04, r.air ? r.vy : 0, r.gate, KUNGFU.catch)
    const landed = r.step(h, () => contact.support)
    if (landed && !contact.bounce && !contact.stomp) {
      if (r.air) wsfx.hop()
      else wsfx.land()
    }
    if (this.kiteK < 0) {
      if (contact.bounce) this.bounced(contact.bounce)
      if (contact.stomp) this.stomped(contact.stomp)
      if (contact.chopped) this.split(contact.chopped)
    }
    // Up a cart's ramp: wooden knocks.
    if (contact.support > 0.05 && this.support <= 0.05 && !r.air) wsfx.ramp()
    this.support = contact.support
    // The kite: he grabs the string, it lifts him, and lets him down at the end.
    if (this.kite.mode === 'wait' && r.s >= this.kiteS[0]) {
      this.kite.mode = 'fly'
      this.kiteK = 0
      r.air = false
      r.roll = 0
      r.doubled = false
      r.flipT = -1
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
    if (r.s >= c.towers[TOWER_N].sOut + 1 && this.mode === 'run') {
      this.setMode('film')
      this.events.moment('summit')
      this.section = 'summit'
      this.events.section('summit', TOWER_N, this.lanterns.got)
      this.toNight()
      this.films.play(this.story.summit(), () => this.toSky(), this.rig.camera)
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

  /** A drum and a gate both lead into the next flight. A fast drop adds height. */
  private bounced(th: Live) {
    const r = this.runner
    const top = SIZE.T.top
    r.y = top
    r.bounce(KUNGFU.bounceH * (r.drop ? 1.18 : 1), th)
    th.wobble = 0.5
    this.course.pos(th.s, LANES[th.lane], top + 0.1, pt)
    this.fx.boing(tmp.set(pt[0], pt[1], pt[2]))
    wsfx.boing(r.chain)
    this.events.moment('bounce')
  }

  /** He came down on a low thing: it pops and he hops off it. */
  private stomped(th: Live) {
    th.popped = 0
    this.course.pos(th.s, LANES[th.lane], SIZE[th.kind].top, pt)
    this.fx.pop(lookOf(th), tmp.set(pt[0], pt[1], pt[2]))
    this.runner.y = SIZE[th.kind].top
    this.runner.bounce(KUNGFU.stompH, th)
    this.counts.stomps++
    wsfx.thing[lookOf(th)]?.()
    wsfx.hop()
    this.events.moment('stomp')
  }

  /** Carry the swing out the other side with a fresh jump and wall kick. */
  private split(th: Live) {
    th.popped = 0
    this.course.pos(th.s, LANES[th.lane], 1.055, pt)
    this.fx.chop(tmp.set(pt[0], pt[1], pt[2]), this.course.at(th.s).h)
    this.runner.bounce(KUNGFU.rebound, th)
    this.counts.chopped++
    wsfx.chop(this.runner.chain)
    this.events.moment('chop')
  }

  /** Target a row, never a single plank. She can finish the swing in a different lane. */
  private boardsAhead(): Live | undefined {
    const r = this.runner
    const reach = Math.max(8, r.v) * KUNGFU.chopReach
    return this.things.find((th) => th.kind === 'K' && th.popped < 0 && th.lane === r.lane && th.s - r.s > -0.2 && th.s - r.s < reach)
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
      if (this.chase <= 0) {
        this.chase = CHASE_S
        this.chases++
        // Enter on the unoccupied side. Otherwise a drum in the next lane can hide her face.
        const next = this.things.find((t) => t.s > th.s && t.popped < 0)
        this.cloudSide = Math.abs(r.lat) > 0.4 ? -Math.sign(r.lat) : next?.lane === 2 ? -1 : 1
        this.feng.giggle()
        if (this.chases % 2 === 1 && !speakingVoice()) void say(L.wall.puff[(this.chases >> 1) % L.wall.puff.length])
      }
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
    // Jump into the boards, or dive through them from a drum. Changing lanes mid-swing is free.
    const r = this.runner
    if (a === 'up' || (a === 'down' && r.air)) {
      const k = this.boardsAhead()
      if (k) {
        if (r.gate !== k.s) {
          r.chop(k.s)
          wsfx.swing()
        }
        return
      }
    }
    // (Hanging from the kite there's no wall to kick.)
    if (this.kiteK >= 0 && ((a === 'left' && this.runner.lane === 0) || (a === 'right' && this.runner.lane === 2))) return
    const did = this.runner.act(a)
    if (did === 'kick') this.events.moment('kick')
    else if (did === 'lane') wsfx.swish()
    else if (did === 'jump') wsfx.hop()
    else if (did === 'double') wsfx.double()
    else if (did === 'roll') wsfx.roll()
    else if (did === 'drop') wsfx.drop()
    else if (did === 'wall') this.events.moment('wall')
  }

  // ---------------------------------------------------------------- where everything is

  /** Feng Feng during the run: after a bonk she pops up beside Hou Hou, puffs at the flame, and drifts off again (the
   *  chaser who never catches him). In the sky, she floats beside Hou Hou and puffs when she taps. */
  private updateFeng(dt: number, t: number) {
    const f = this.feng
    const root = f.root
    const sky = this.mode === 'sky'
    root.scale.setScalar(this.mode === 'run' || this.mode === 'ready' ? 1 : sky && this.tall ? 1.26 : 1.7)
    if (this.mode === 'sky') {
      this.fengPuffT -= dt
      f.puff(this.fengPuffT > 0 ? 1 : 0)
      // Keep the curls on our side of the lanterns while aiming at the leading light.
      f.update(dt, t, tmp.copy(this.fx.windTarget).lerp(this.rig.camera.position, 0.31))
      return
    }
    if (this.mode === 'run' && this.chase > 0) {
      const r = this.runner
      this.chase = Math.max(0, this.chase - dt)
      const k = 1 - this.chase / CHASE_S
      const near = Math.min(1, k * 4, this.chase * 1.9)
      // Face in from the side of the path. Stay on the same side when she swipes past.
      const x = this.cloudSide * ((this.tall ? 1.72 : 2.13) + (1 - near) * 3) + r.lat * 0.3
      this.course.pos(r.s + 0.55, x, r.y * 0.52 + 1.5 + (1 - near) * 1.65, pt)
      root.visible = this.chase > 0
      root.position.set(...pt)
      root.rotation.y = this.course.at(r.s).h - this.cloudSide * (0.75 + 0.28 * near)
      const puff = k > 0.22 && k < 0.77
      f.puff(puff ? 1 : 0)
      if (puff && k > 0.3) this.flame = Math.min(this.flame, 0.45)
      if (puff && k - dt / CHASE_S <= 0.22) wsfx.gust()
      f.update(dt, t, this.hou.flameAt(hand))
      return
    }
    f.update(dt, t)
  }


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
      this.hou.root.localToWorld(tmp2.set(KITE_GRIP[0], KITE_GRIP[1], KITE_GRIP[2]))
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
      flip: r.flip,
      kick: r.kickK,
      kickDir: r.kickDir,
      spin: r.spin,
      chop: r.chopping,
      squash: r.squash,
      hop: hop.k < 1 ? hop.dir : 0,
      hopK: hop.k,
      hit: r.hit,
      hitK: r.hit === 'none' ? 0 : 1 - r.hitT / (r.hit === 'bonk' ? BONK_S : STUMBLE_S),
      flame: this.flame,
      lookBack: this.chase > 0 ? Math.min(1, (CHASE_S - this.chase) * 3) * Math.min(1, this.chase * 3) : 0,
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
    const half = this.tall ? tmp2.set(2.48, 1.1, 4.2) : tmp2.set(3.4, 1.2, 5)
    // (On the kite: wider and looking down more, so she sees the wall snaking over the mountains below.)
    half.multiplyScalar(1 + this.kiteCam * 0.35)
    // (Going down steep steps, the steps behind him rise up toward the camera: it must look down at least as steeply
    // as they climb behind, with a little to spare, or on a tall screen (further back) it ends up inside them.)
    let rise = 0
    for (let d = 2; d <= 18; d += 2) rise = Math.max(rise, -c.at(sAhead - d, behind).grade)
    const runPitch = Math.max(17 + Math.atan(grade) * TO_DEG * 0.7, Math.atan(rise + 0.14) * TO_DEG)
    const pitch = (runPitch * (1 - tun) + 7 * tun) * (1 - this.kiteCam) + 24 * this.kiteCam
    return { center: center.clone(), half: half.clone(), yaw: this.camYaw * TO_DEG, pitch, follow: true, maxDist: tun > 0.2 ? 4.5 + (1 - tun) * 6 : undefined }
  }

  /** The shadow-puppet screen over the world (GreatWall.tsx hands it to ShadowPlay). */
  get shadowPlay() {
    return this.story.shadow
  }

  render() {
    // (While the paper screen covers everything, there's nothing of the world to draw.)
    if (this.films.on && this.story.shadow.alpha >= 1) return
    this.bars.render(this.renderer, this.scene, this.rig.camera, this.w, this.h)
    this.stats.calls = this.renderer.info.render.calls
    this.stats.tris = this.renderer.info.render.triangles
  }

  // ---------------------------------------------------------------- her finger and the keys

  /** The next two beats are directly playable. Hit-test on press, before the pad moves
   *  under her finger, and let any swipe override it. A tap elsewhere still jumps. */
  private onPad(x: number, y: number): Live | undefined {
    const r = this.runner
    let best: Live | undefined
    let distance = Infinity
    for (const th of this.things) {
      if ((th.kind !== 'K' && th.kind !== 'T') || th.popped >= 0 || th.s - r.s < 0.45 || th.s - r.s > BEAT * 2) continue
      const center = this.padCenter(th)
      const edge = this.padCenter(th, 0.78)
      const radius = Math.max(this.w >= 768 && this.h >= 700 ? 44 : 36, Math.abs(edge.x - center.x))
      const d = Math.hypot(x - center.x, (y - center.y) * (th.kind === 'K' ? 0.71 : 1))
      if (d < radius && d < distance) {
        best = th
        distance = d
      }
    }
    return best
  }

  private padCenter(th: Live, offset = 0) {
    this.course.pos(th.s, LANES[th.lane] + offset, th.kind === 'K' ? 1.055 : SIZE.T.top, pt)
    return this.toScreen(tmp.set(...pt))
  }

  /** Preserve the current landing when she picks the one after it. */
  private beforePad(th: Live) {
    return this.things.some((t) => t.s < th.s && t.popped < 0 && t.s > this.runner.s)
  }

  private aim(th: Live) {
    const r = this.runner
    if (this.kiteK >= 0 || th.popped >= 0 || th.s < r.s + 0.45) return this.act('up')
    if (th.s - r.s > BEAT + 0.4 || this.beforePad(th)) {
      this.planned = th
      this.course.pos(th.s, LANES[th.lane], SIZE[th.kind].top, pt)
      this.fx.twinkle(tmp.set(...pt))
      wsfx.swish()
      return
    }
    r.steer(th.lane)
    if (th.kind === 'K') {
      if (r.gate === th.s) return
      r.chop(th.s)
      wsfx.swing()
    } else {
      const airborne = r.air
      r.aimDrum(th.s)
      if (airborne) wsfx.swish()
      else wsfx.hop()
    }
  }

  private skyX = 0
  private skyY = 0
  pointerDown(x: number, y: number) {
    this.skyX = x
    this.skyY = y
    this.pressed = this.mode === 'run' && this.kiteK < 0 ? this.onPad(x, y) : undefined
    this.swipe.press(x, y, this.time)
  }
  pointerMove(x: number, y: number) {
    const sw = this.swipe.move(x, y, SWIPE)
    if (sw) this.ask(sw)
  }
  pointerUp() {
    if (this.mode === 'sky') {
      this.swipe.release(this.time, SWIPE)
      this.skyTap(this.skyX, this.skyY)
      return
    }
    if (this.swipe.release(this.time, SWIPE) === 'tap') {
      this.counts.taps++
      if (this.pressed && this.mode === 'run') this.queue.push(this.pressed)
      else this.ask('up')
    }
  }
  /** The screen's hold-to-skip (FilmOverlay). */
  skipFilm() {
    this.films.skip()
  }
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
      state: { air: r.air, roll: r.roll > 0, drop: r.drop, kick: r.kickT >= 0, spin: r.spinT >= 0, chop: r.chopping !== null, stumble: r.hit === 'stumble', bonk: r.hit === 'bonk', invuln: r.invuln > 0 },
      towersLit: this.lit.filter((k, i) => i > 0 && k > 0).length,
      lanterns: { got: this.lanterns.got, missed: this.lanterns.missed },
      ease: this.ease,
      kite: { mode: this.kite.mode, k: +this.kiteK.toFixed(2) },
      film: this.films.now,
      shadow: { scene: this.story.shadow.scene, t: +this.story.shadow.t.toFixed(1), alpha: +this.story.shadow.alpha.toFixed(2) },
      films: { done: this.films.done, skipped: this.films.skipped },
      sky: { taps: this.skyTaps, left: this.skyLeft, up: this.fx.skyCount },
      chase: +this.chase.toFixed(2),
      at: {
        cam: this.rig.camera.position.toArray().map((v) => +v.toFixed(1)),
        hou: this.hou.root.position.toArray().map((v) => +v.toFixed(1)),
        nearest: (() => {
          const p = this.hou.root.position
          const n = this.course.nearest(p.x, p.z)
          return { s: +n.s.toFixed(1), lat: +n.lat.toFixed(1) }
        })(),
      },
      fireballs: this.fx.flying,
      hits: { bonks: this.counts.bonks, stumbles: this.counts.stumbles },
      kungFu: { chain: r.chain, best: r.bestChain, stomps: this.counts.stomps, chopped: this.counts.chopped, slow: +this.slow.toFixed(2) },
      counts: { swipes: { l: this.swipe.counts.left, r: this.swipe.counts.right, u: this.swipe.counts.up, d: this.swipe.counts.down }, keys: this.counts.keys, taps: this.counts.taps, ...r.counts },
      seed: this.seed,
      patterns: this.patterns,
      ahead: this.things.filter((th) => th.popped < 0 && th.s + th.ds > r.s && th.s + th.ds < r.s + 36)
        .map((th) => ({ kind: th.kind, look: lookOf(th), lane: th.lane, at: this.padCenter(th), ds: +(th.s + th.ds - r.s).toFixed(2) })),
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
    this.story.dispose()
    this.unwatch()
    this.offKeys()
    this.scene.clear()
    this.bag.dispose()
  }
}
