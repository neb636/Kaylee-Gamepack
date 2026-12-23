// The Poles' hub: a toy globe she grabs and spins, and a sun she drags. It is the map of the story (Pebble's Long Way
// Home): a ribbon winds down it with a snow globe at each chapter and Sparkle's balloon on the next one (trail.ts), and
// it always turns back to show them once she lets go of it for a while. Spin it down and the Arctic comes to
// the front: thin sea ice floating on the ocean, Pola with Pebble, the lost chick, beside her. Spin it up and it's
// Antarctica: a thick white land with mountains, and Papa looking up at the sky for him. Then the sun pops out beside the globe; drag it up and the north gets summer (daylight all
// the way round, the floes melt back, the snow line climbs) while the south goes dark (stars, southern lights), and the
// other way round. The light is real: the sun sits in the Earth's frame, tilted up to `SUN.tilt` (the Earth's 23.4°).
//
// Frames: `tilt` turns about the screen's x axis (her finger up and down: which pole faces her) and carries the sun, the
// stars and the auroras; `spin` turns inside it about the Earth's axis (her finger left and right: day and night go
// round). Spinning up or down is like the camera flying over the top or the bottom, so the seasons don't change when she
// does; only the sun does that. Built for engine3d/View3D.tsx; nothing here comes from Thailand.
import { BackSide, CanvasTexture, Color, CylinderGeometry, DoubleSide, Euler, Group, LatheGeometry, Mesh, MeshBasicMaterial, Object3D, Plane, Quaternion, Raycaster, Scene, ShaderMaterial, SphereGeometry, Sprite, SpriteMaterial, Vector2, Vector3, type BufferGeometry, type WebGLRenderer } from 'three'
import { bell, clamp, smooth, sounds, span, wobble } from '../../../../sdk'
import { knobs, watch } from '../../../kit/knobs'
import { sfx, tone } from '../../../kit/sfx'
import type { AnchorInfo } from '../../../engine3d/Anchors'
import { CameraRig, type Shot } from '../../../engine3d/camera'
import { buildAnimal, type Rig } from '../../../engine3d/characters/animal'
import { FaceLife } from '../../../engine3d/characters/face'
import { Bag } from '../../../engine3d/dispose'
import { bake, merge, P } from '../../../engine3d/geo'
import { radialAlpha, softTexture } from '../../../engine3d/softTexture'
import { makeLights, PAL } from '../../../engine3d/toon'
import type { World3D } from '../../../engine3d/View3D'
import { POLES_LOOKS } from '../characters/looks'
import { coastTexture, earthTexture, ll } from './earth'
import { GlobeExtras, type GlobeHost, type PokeId } from './extras'
import { globeMaterials } from './material'
import { hubSfx } from './sounds'
import { GlobeSky } from './sky'
import { GlobeTrail, STOP_R, TRAIL_LON, type TrailStop } from './trail'
import { DEG } from '../../../../sdk/math'

const FILE = 'src/world/places/poles/globe/globe.ts'
/** How the globe feels under her finger (live in the feel lab: ?feel=1 on the hub's links). */
const SPIN = knobs('globe', 'Spin the globe', FILE, {
  grip: { value: 1, min: 0.3, max: 2.5, step: 0.05, label: 'Grip', unit: '×', note: '1 = the spot under her finger stays under it; higher = the globe turns further than her finger', main: true },
  coast: { value: 1.4, min: 0.2, max: 5, step: 0.1, label: 'Coast', unit: 's', note: 'how long a flick sideways keeps it spinning', main: true },
  maxSpin: { value: 6, min: 1, max: 15, step: 0.5, label: 'Top flick speed', unit: 'rad/s', note: 'the fastest a flick can spin it', main: true },
  flick: { value: 0.06, min: 0, max: 0.3, step: 0.01, label: 'Flick smoothing', unit: 's', note: 'how much of her last moves count toward a flick (0 = only the very last)' },
  reach: { value: 0.25, min: 0, max: 0.8, step: 0.01, label: 'Flick reach', unit: 's', note: 'how far a flick up or down carries it when picking the pole it settles on' },
  poleView: { value: 28, min: 10, max: 70, step: 1, label: 'Pole view tilt', unit: '°', note: 'how far it tips to show a pole (90 = looking straight down on it)' },
  settle: { value: 7, min: 1, max: 20, step: 0.5, label: 'Settle speed', unit: '/s', note: 'how quickly it settles on a pole or back to the middle after she lets go', main: true },
  stretch: { value: 0.3, min: 0, max: 1, step: 0.05, label: 'Past the pole', note: 'how far she can pull past straight down on a pole (a rubber band)' },
  idle: { value: 0.06, min: 0, max: 0.5, step: 0.01, label: 'Idle spin', unit: 'rad/s', note: 'the Earth turning by itself when nobody holds it' },
}, { activity: 'hub', sections: ['globe'] })
/** How the sun feels. */
const SUN = knobs('sun', 'Drag the sun', FILE, {
  tilt: { value: 23.4, min: 10, max: 45, step: 0.1, label: "Earth's tilt", unit: '°', note: 'how far up or down the sun goes (the real Earth: 23.4°)' },
  follow: { value: 0.08, min: 0, max: 0.5, step: 0.01, label: 'Sun smoothing', unit: 's', note: 'how closely the sun follows her finger (0 = stuck to it)', main: true },
  season: { value: 1, min: 0.2, max: 4, step: 0.1, label: 'Season change', unit: 's', note: 'how long the ice, the snow and the night take to catch up with the sun', main: true },
}, { activity: 'hub', sections: ['sun'] })

export type Side = 'middle' | 'north' | 'south'
export interface GlobeStart {
  /** Which way the globe faces her. */
  side: Side
  /** The sun is already out (the `sun` section). */
  sun: boolean
  /** Where the sun shines. */
  summer: Side
  /** The story's trail: each stop, where it stands and whether it's done, next or still frosted (trail.ts). */
  stops: TrailStop[]
  /** The stop the balloon sits on. */
  next: number
  /** She has just arrived (not a link to a view): the globe swings the trail round to her and the balloon flies on. */
  arrive: boolean
}
export interface GlobeEvents {
  /** Another pole (or the middle) came to the front. */
  side(s: Side): void
  /** The sun popped out (step 2). */
  sunOut(): void
  /** Summer moved: north, south, or in between. */
  summer(s: Side): void
  /** She tapped something: a poke (`marker`, `seal`, `station`, `whale`, `ship`, `terry`), a friend (`pola`, `pebble`,
   *  `papa`), the `balloon`, a chapter's snow globe (`stop:<id>`), or the night sky so the lights flared (`lightsNorth`, `lightsSouth`). */
  poke(id: string): void
}

export const GLOBE_ANCHORS: AnchorInfo[] = [
  { id: 'globe', label: 'The globe: spin it', kind: 'thing' },
  { id: 'pola', label: 'Pola the polar bear cub', kind: 'thing' },
  { id: 'pebble', label: 'Pebble the penguin chick', kind: 'thing' },
  { id: 'papa', label: 'Papa the emperor penguin', kind: 'thing' },
  { id: 'balloon', label: "Sparkle's balloon: the next stop", kind: 'thing' },
  { id: 'sun', label: 'The sun: drag it up and down', kind: 'thing' },
  { id: 'marker', label: 'The North Pole', kind: 'thing' },
  { id: 'seal', label: 'A seal in its hole', kind: 'thing' },
  { id: 'station', label: 'The science station', kind: 'thing' },
  { id: 'whale', label: 'A whale', kind: 'thing' },
  { id: 'ship', label: "The scientists' red ship", kind: 'thing' },
  { id: 'terry', label: 'Terry the Arctic tern', kind: 'thing' },
]
const POKES = new Set<string>(['marker', 'seal', 'station', 'whale', 'ship', 'terry'])
const FRIENDS = ['pola', 'pebble', 'papa'] as const
type FriendId = (typeof FRIENDS)[number]
const isFriend = (id: string | null | undefined): id is FriendId => !!id && (FRIENDS as readonly string[]).includes(id)
/** The globe's turn that brings the trail's meridian to the front. */
const TRAIL_YAW = (() => {
  const p = ll(0, TRAIL_LON, 1)
  return Math.atan2(-p.x, p.z)
})()
/** Arriving: the globe starts turned this far away and swings round to the trail. */
const ARRIVE_FROM = 1.3
/** Left alone this long after she spun it, the globe brings the trail back to the front (so she never loses the way on). */
const COME_BACK_S = 5

const UP = new Vector3(0, 1, 0)
/** The sun's distance from the Earth's center (a little closer on a tall screen, so the globe can be bigger), and how
 *  far round toward her it sits (so most of what she sees is lit). */
const SUN_D = { wide: 1.75, tall: 1.42 }
const SUN_TOWARD = 30 * DEG
/** Pulled past straight down on a pole: as far as the rubber band goes. */
const PITCH_MAX = 90 * DEG
/** Antarctica's ice dome: how far from the pole it reaches, and how high it stands (the Earth is 1). */
const DOME_DEG = 22
const DOME_H = 0.085
const ICE = '#F4FBFF'
const LAND_ICE = '#FFF7F0'
/** No touch for this long: the globe or the sun gives a little nudge ("grab me"). */
const INVITE_S = 7

const tmp = new Vector3()
const tmp2 = new Vector3()
const tq = new Quaternion()
const tq2 = new Quaternion()
const toCam = new Vector3()

/** A little seeded random, so the floes are in the same places every time. */
function rng(seed: number) {
  let s = seed
  return () => ((s = (s * 9301 + 49297) % 233280) / 233280)
}

/** Antarctica's height at this many degrees from the South Pole. */
export const domeR = (deg: number) => 1 + DOME_H * Math.cos(Math.min(deg / DOME_DEG, 1) * (Math.PI / 2)) ** 2

/** A lathed cap round the +y axis: `outer(deg)` from the pole out to `maxDeg`, back along `inner`. */
function cap(maxDeg: number, outer: (deg: number) => number, inner: number) {
  const pts: Vector2[] = []
  const n = 14
  for (let i = 0; i <= n; i++) {
    const d = (maxDeg * i) / n
    pts.push(new Vector2(outer(d) * Math.sin(d * DEG), outer(d) * Math.cos(d * DEG)))
  }
  for (let i = n; i >= 0; i--) {
    const d = (maxDeg * i) / n
    pts.push(new Vector2(inner * Math.sin(d * DEG), inner * Math.cos(d * DEG)))
  }
  // (Lathe faces point outward when the outline runs from the bottom up.)
  return new LatheGeometry(pts.reverse(), 48)
}

/** Euler angles that turn +y to point along `dir` (for baking a part onto the globe's surface). */
function upTo(dir: Vector3): [number, number, number] {
  const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(UP, tmp2.copy(dir).normalize()))
  return [e.x, e.y, e.z]
}

/** Stands something on the globe at a latitude and longitude, `r` from the center, feet down. */
export function standOn(o: Object3D, lat: number, lon: number, r: number) {
  ll(lat, lon, r, o.position)
  o.quaternion.setFromUnitVectors(UP, tmp.copy(o.position).normalize())
}

/** Pola and Pebble, as placeholder shapes until the art gate: they turn to look at her, breathe, hop and wave. */
export class Critter {
  /** Stands on the globe (its up = away from the center). */
  readonly root = new Group()
  /** Turns to face her, hops and squashes. */
  readonly body = new Group()
  readonly arms: Group[] = []
  private hopT = -1
  private waveT = -1
  private face = 0
  private phase = Math.random() * 6

  /** The toy on the chibi rig (characters/looks.ts), and its blinks and talking mouth. */
  private life: FaceLife | null = null

  constructor(readonly height: number) {
    this.root.add(this.body)
  }

  /** Puts a friend from the character lab in it: its arms are the rig's, its face blinks, and with `voice` (a cast id)
   *  its mouth moves when that friend talks. */
  dress(rig: Rig, voice?: string) {
    rig.root.children[0].visible = false
    this.body.add(rig.root)
    this.arms.push(rig.armR, rig.armL)
    this.life = new FaceLife(rig, voice)
  }

  hop(wave = false) {
    if (this.hopT < 0 || this.hopT > HOP_S * 0.7) {
      this.hopT = 0
      sfx.boing()
    }
    if (wave) this.waveT = 0
  }
  get busy() {
    return this.hopT >= 0 || this.waveT >= 0
  }
  /** Where a finger finds it. */
  center(out: Vector3) {
    return this.root.localToWorld(out.set(0, this.height * 0.55, 0))
  }
  /** Which way is up for it, in the world (to know if it faces her). */
  up(out: Vector3) {
    return out.copy(UP).applyQuaternion(this.root.getWorldQuaternion(tq))
  }

  update(dt: number, t: number, cam: Vector3) {
    this.life?.update(dt)
    // Turn to look at her.
    this.root.worldToLocal(tmp.copy(cam))
    let d = Math.atan2(tmp.x, tmp.z) - this.face
    d = Math.atan2(Math.sin(d), Math.cos(d))
    this.face += d * (1 - Math.exp(-dt * 5))
    this.body.rotation.y = this.face
    // A hop: crouch, up, land with a squash, settle.
    let y = 0
    let sq = 0
    if (this.hopT >= 0) {
      this.hopT += dt
      const p = this.hopT / HOP_S
      if (p >= 1) this.hopT = -1
      else {
        const air = span(p, 0.18, 0.78)
        y = bell(air) * this.height * 0.5
        sq = p < 0.18 ? bell(p / 0.36) * 0.22 : p > 0.78 ? bell((p - 0.78) / 0.44) * 0.18 : -0.1 * bell(air)
      }
    }
    const breathe = 0.025 * Math.sin(t * 2.6 + this.phase)
    this.body.position.y = y
    this.body.scale.set(1 + sq * 0.6, 1 - sq + breathe, 1 + sq * 0.6)
    // Waving both arms (or flippers), then back down.
    if (this.waveT >= 0) {
      this.waveT += dt
      if (this.waveT > WAVE_S) this.waveT = -1
    }
    const w = this.waveT >= 0 ? bell(this.waveT / WAVE_S) : 0
    this.arms.forEach((a, i) => (a.rotation.z = (i ? -1 : 1) * (0.25 + w * (1.9 + 0.45 * Math.sin(this.waveT * 16)))))
  }
}
export const HOP_S = 0.7
const WAVE_S = 1.6

export interface Floe {
  o: Group
  dir: Vector3
  base: Quaternion
  phase: number
  /** How far into summer it melts (outer floes go first). */
  melt: number
}

// ---------------------------------------------------------------- the Earth's parts (shared with the finale)

/** Where the Earth's parts go and how they're drawn (in the globe's light). */
export interface EarthKit {
  spin: Group
  /** What the friends' rigs are disposed with. */
  bag: Bag
  prop(geometry: BufferGeometry): Group
}

/** The Arctic: a thin sheet of sea ice floating on the ocean, broken into floes round its edge. */
export function buildNorth(k: EarthKit) {
  const floes: Floe[] = []
  const capN = k.prop(bake(cap(13, () => 1.022, 0.996), ICE))
  k.spin.add(capN)
  const r = rng(7)
  const n = 18
  for (let i = 0; i < n; i++) {
    const fromPole = 14.5 + r() * 6
    const size = 0.035 + r() * 0.03
    const o = k.prop(bake(new CylinderGeometry(size, size, 0.02, 7), ICE, { scale: [1, 1, 0.65 + r() * 0.5], rot: [0, r() * 3, 0] }))
    standOn(o, 90 - fromPole, (360 * i) / n + r() * 12, 1.004)
    k.spin.add(o)
    floes.push({ o, dir: o.position.clone().normalize(), base: o.quaternion.clone(), phase: r() * 6, melt: 0.15 + 0.7 * (1 - (fromPole - 14.5) / 6) })
  }
  return { cap: capN, floes }
}

/** Antarctica: a high dome of ice on land, with mountains and the peninsula, ringed by sea ice that comes and goes. */
export function buildSouth(k: EarthKit) {
  const floes: Floe[] = []
  const south = (lat: number, lon: number) => ll(lat, lon, 1)
  const parts = [
    bake(cap(DOME_DEG, domeR, 0.99), LAND_ICE, { rot: [Math.PI, 0, 0] }),
    // East Antarctica bulges out further, and the peninsula reaches toward South America.
    bake(cap(13, (d) => 1 + 0.05 * Math.cos(Math.min(d / 13, 1) * (Math.PI / 2)) ** 2, 0.99), LAND_ICE, { rot: upTo(south(-73, 80)) }),
    bake(cap(5, (d) => 1 + 0.03 * Math.cos(Math.min(d / 5, 1) * (Math.PI / 2)) ** 2, 0.99), LAND_ICE, { rot: upTo(south(-67, -62)) }),
    bake(cap(4, (d) => 1 + 0.025 * Math.cos(Math.min(d / 4, 1) * (Math.PI / 2)) ** 2, 0.99), LAND_ICE, { rot: upTo(south(-71, -66)) }),
  ]
  // The Transantarctic Mountains, across the middle.
  for (const [lat, lon, s] of [[-84, -170, 1], [-85, 175, 1.2], [-83, 160, 0.9], [-80, 155, 1.1], [-86, -150, 0.8], [-78, 162, 0.8], [-82, -175, 0.7]] as const) {
    const fromPole = 90 + lat
    const dir = south(lat, lon)
    const at = dir.clone().multiplyScalar(domeR(fromPole) - 0.004)
    const h = 0.07 * s
    const up = upTo(dir)
    parts.push(bake(P.cone(0.032 * s, h, '#FFFFFF').translate(0, h / 2, 0), '#FFFFFF', { at: [at.x, at.y, at.z], rot: up }))
  }
  k.spin.add(k.prop(merge(parts)))
  const r = rng(11)
  const n = 24
  for (let i = 0; i < n; i++) {
    const fromPole = 23.5 + r() * 5
    const size = 0.035 + r() * 0.03
    const o = k.prop(bake(new CylinderGeometry(size, size, 0.02, 7), ICE, { scale: [1, 1, 0.65 + r() * 0.5], rot: [0, r() * 3, 0] }))
    standOn(o, -90 + fromPole, (360 * i) / n + r() * 10, 1.004)
    k.spin.add(o)
    floes.push({ o, dir: o.position.clone().normalize(), base: o.quaternion.clone(), phase: r() * 6, melt: 0.15 + 0.7 * (1 - (fromPole - 23.5) / 5) })
  }
  return floes
}

/** Pola, the toy polar bear cub from the character lab, small enough to stand on the globe. `voice`: his cast id, for
 *  the one who talks (the hub's Pola; the lost cubs and the quiz's piece don't). */
export function makePola(k: EarthKit, voice?: string) {
  const c = new Critter(0.17)
  c.dress(buildAnimal({ ...POLES_LOOKS.pola, height: 0.17 }, k.bag), voice)
  return c
}

/** Pebble, the toy emperor chick. */
export function makePebble(k: EarthKit, voice?: string) {
  const c = new Critter(0.155)
  c.dress(buildAnimal({ ...POLES_LOOKS.pebble, height: 0.155 }, k.bag), voice)
  return c
}

/** Papa, the toy emperor penguin, his head tipped back: he is looking up at the sky for Pebble. */
function makePapa(k: EarthKit, voice?: string) {
  const c = new Critter(0.21)
  const rig = buildAnimal({ ...POLES_LOOKS.papa, height: 0.21 }, k.bag)
  c.dress(rig, voice)
  rig.root.rotation.x = -0.2
  return c
}

export class PolesGlobe implements World3D {
  get collisions() { return this.bag.collisions }
  readonly scene = new Scene()
  readonly rig = new CameraRig()
  stats = { fps: 0, p95: 0, calls: 0, tris: 0 }
  private bag = new Bag()
  private mats: ReturnType<typeof globeMaterials>
  /** Turns the whole world about her line of sight: half a turn once she settles on the south, so Antarctica comes up
   *  to the top of the screen like the Arctic does (and the penguins stand up instead of hanging under the globe). */
  private roll = new Group()
  private rolled = 0
  private tilt = new Group()
  private spin = new Group()
  private w = 1
  private h = 1
  private tall = false
  private time = 0
  private lastTouch = 0
  private touches = 0
  private anchorEls = new Map<string, HTMLElement>()
  private raycaster = new Raycaster()
  private unwatch: () => void

  // ---- The globe: pitch (which pole faces her) and yaw (the Earth's own spin), in radians.
  private pitch = 0
  private pitchVel = 0
  private rest = 0
  /** While she drags: where her finger has pulled it (before the rubber band). */
  private pulled = 0
  private yaw = 0
  /** Where the globe turns to by itself (the trail to the front), until she spins it sideways herself. */
  private yawGoal: number | null = TRAIL_YAW
  /** She has turned or tapped it since the trail last came back (a link to one of its views holds still until then). */
  private touched = false
  /** The pole the next chapter is on. */
  private nextPole: Side
  private spinVel = 0
  private quarter = 0
  private side: Side = 'middle'
  private visited = new Set<Side>()
  private wobbleT = -1
  private inviteAt = INVITE_S

  // ---- Her finger.
  private grab: 'globe' | 'sun' | null = null
  private down = { x: 0, y: 0 }
  private last = { x: 0, y: 0, t: 0 }
  private vYaw = 0
  private vPitch = 0
  private fingerVy = 0

  // ---- The sun: declination (radians, + = shining on the north), and the seasons catching up with it (-1..1).
  private sunOut = false
  private sunT = 0
  private sunJiggle = -1
  private sunDragged = false
  private decl = 0
  private declGoal = 0
  private note = -1
  private season = 0
  private summer: Side = 'middle'
  private sunGroup = new Group()
  private sunFace = new Group()
  private rays = new Group()
  private revealIn = -1
  /** 0 = the friendly front light of step 1, 1 = the sun is the light. */
  private sunLight = 0

  // ---- What's on the globe.
  private floesN: Floe[] = []
  private floesS: Floe[] = []
  private capN!: Group
  private pola: Critter
  private pebble: Critter
  private papa: Critter
  private starsN: Sprite[] = []
  private starsS: Sprite[] = []
  private starMatN: SpriteMaterial
  private starMatS: SpriteMaterial
  private auroraN: ShaderMaterial
  private auroraS: ShaderMaterial
  /** A tap on the night sky: the lights flare up and ripple faster for a moment. */
  private flare = { n: 0, s: 0, tN: 0, tS: 0 }
  private sky: GlobeSky
  /** The chapter she picked: the camera flies in to it. */
  private diving: string | null = null
  /** The pokes (extras.ts) and the story's trail with the balloon (trail.ts). */
  private extras: GlobeExtras
  private trail: GlobeTrail

  constructor(
    private renderer: WebGLRenderer,
    start: GlobeStart,
    private events: GlobeEvents,
  ) {
    // The friends' toon rigs (characters/looks.ts) need the engine's ambient and sun; the globe draws its own light.
    makeLights(this.scene)
    this.sky = new GlobeSky(this.bag, start.side)
    this.scene.add(this.sky.mesh)
    this.rig.fov = 32
    this.rig.lag = 0.55
    this.mats = this.bag.add(globeMaterials(this.bag.add(earthTexture()), this.bag.add(coastTexture())))
    this.scene.add(this.roll)
    this.roll.add(this.tilt)
    this.tilt.add(this.spin)

    const sphere = this.bag.add(new SphereGeometry(1, 96, 64))
    this.spin.add(new Mesh(sphere, this.mats.land))
    this.scene.add(this.makeAir(sphere))

    const kit: EarthKit = { spin: this.spin, bag: this.bag, prop: (g) => this.prop(g) }
    ;({ cap: this.capN, floes: this.floesN } = buildNorth(kit))
    this.floesS = buildSouth(kit)
    this.pola = makePola(kit, 'pola')
    this.pebble = makePebble(kit, 'pebble')
    this.papa = makePapa(kit, 'papa')
    // Until he is home, Pebble is up north beside Pola (he is lost there: it's the story), and Papa waits down south.
    // (Side by side to the left of the trail when it faces her, clear of the balloon over the first stop.)
    standOn(this.pola.root, 84.5, -123, 1.022)
    standOn(this.pebble.root, 79.5, -88, 1.022)
    standOn(this.papa.root, -82, -75, domeR(8) - 0.002)
    this.spin.add(this.pola.root, this.pebble.root, this.papa.root)
    ;[this.starMatN, this.starsN] = this.makeStars(1)
    ;[this.starMatS, this.starsS] = this.makeStars(-1)
    this.auroraN = this.makeAurora(1, '#8FE3C8', '#FF8FB8')
    this.auroraS = this.makeAurora(-1, '#8FE3C8', '#B9A6F5')
    this.makeSun()
    const host: GlobeHost = {
      bag: this.bag,
      spin: this.spin,
      world: this.scene,
      camera: this.rig.camera,
      prop: (g) => this.prop(g),
      ground: (lat) => (lat < -68 ? domeR(90 + lat) : lat > 77 ? 1.022 : 1),
    }
    this.extras = new GlobeExtras(host)
    this.trail = new GlobeTrail(host, start.stops, start.next, start.arrive)

    this.nextPole = (start.stops[start.next]?.lat ?? 0) >= 0 ? 'north' : 'south'

    // Where the link starts.
    this.side = start.side
    if (start.side !== 'middle') this.visited.add(start.side)
    this.rest = this.pitch = this.restFor(start.side)
    this.rolled = start.side === 'south' ? Math.PI : 0
    this.roll.rotation.z = this.rolled
    this.sunOut = start.sun
    this.sunT = start.sun ? 9 : 0
    this.sunLight = start.sun ? 1 : 0
    // The trail faces her. Arriving, the globe swings round to it.
    this.yaw = TRAIL_YAW - (start.arrive ? ARRIVE_FROM : 0)
    const tilt = SUN.tilt * DEG
    this.decl = this.declGoal = start.summer === 'north' ? tilt : start.summer === 'south' ? -tilt : 0
    this.season = this.decl / tilt
    this.summer = start.summer
    this.applySeason()

    // The feel lab's graph: her finger up and down, the tilt it makes, the spin and the sun.
    this.unwatch = watch('globe', () => ({
      'finger up/down (px/s)': [this.fingerVy, 2500],
      'tilt (°)': [this.pitch / DEG, 90],
      'spin (rad/s)': [this.grab === 'globe' ? this.vYaw : this.spinVel, SPIN.maxSpin],
      'sun (°)': [this.decl / DEG, 45],
    }))
  }

  // ---------------------------------------------------------------- building

  /** A shape in the globe's light (the shared vertex-color material). */
  private prop(geometry: BufferGeometry) {
    const g = new Group()
    g.add(new Mesh(this.bag.add(geometry), this.mats.props))
    return g
  }

  /** The air round the world: a soft glow hugging its edge. */
  private makeAir(sphere: SphereGeometry) {
    const mat = this.bag.add(
      new ShaderMaterial({
        vertexShader: /* glsl */ `
          varying float vEdge;
          void main() {
            vec4 at = modelViewMatrix * vec4(position, 1.0);
            vEdge = dot(normalize(normalMatrix * normal), normalize(at.xyz));
            gl_Position = projectionMatrix * at;
          }
        `,
        fragmentShader: /* glsl */ `
          varying float vEdge;
          void main() {
            gl_FragColor = vec4(1.0, 0.93, 0.99, 0.5 * pow(smoothstep(0.0, 0.62, vEdge), 1.6));
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        side: BackSide,
      }),
    )
    const air = new Mesh(sphere, mat)
    air.scale.setScalar(1.14)
    air.renderOrder = -10
    return air
  }

  /** Stars over one pole (`y` = 1 north, -1 south), shown when it's night there. */
  private makeStars(y: 1 | -1): [SpriteMaterial, Sprite[]] {
    const mat = this.bag.add(new SpriteMaterial({ map: this.bag.add(starTexture()), transparent: true, depthWrite: false, opacity: 0 }))
    const r = rng(y > 0 ? 3 : 5)
    const out: Sprite[] = []
    for (let i = 0; i < 16; i++) {
      const s = new Sprite(mat)
      ll(y * (48 + r() * 34), r() * 360, 1.18 + r() * 0.28, s.position)
      s.userData.size = 0.045 + r() * 0.035
      s.userData.phase = r() * 6
      s.visible = false
      this.tilt.add(s)
      out.push(s)
    }
    return [mat, out]
  }

  /** The northern (or southern) lights: a ribbon round the pole that ripples, shown when it's night there. */
  private makeAurora(y: 1 | -1, low: string, high: string) {
    const mat = this.bag.add(
      new ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uOpacity: { value: 0 }, uLow: { value: new Color(low) }, uHigh: { value: new Color(high) } },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform float uOpacity;
          uniform vec3 uLow;
          uniform vec3 uHigh;
          varying vec2 vUv;
          void main() {
            float ripple = 0.55 + 0.45 * sin(vUv.x * 31.4 + uTime * 1.7) * sin(vUv.x * 12.6 - uTime * 0.9);
            float edge = smoothstep(0.0, 0.3, vUv.y) * (1.0 - smoothstep(0.6, 1.0, vUv.y));
            gl_FragColor = vec4(mix(uLow, uHigh, vUv.y), uOpacity * ripple * edge * 0.8);
            #include <colorspace_fragment>
          }
        `,
        transparent: true,
        depthWrite: false,
        side: DoubleSide,
      }),
    )
    const ring = new Mesh(this.bag.add(new CylinderGeometry(0.52, 0.43, 0.18, 64, 1, true)), mat)
    ring.position.y = y * 0.97
    if (y < 0) ring.rotation.x = Math.PI
    this.tilt.add(ring)
    return mat
  }

  /** The sun: a big butter ball with rays, always turned to face her. */
  private makeSun() {
    const ball = this.bag.add(new SphereGeometry(0.2, 32, 20))
    const yellow = this.bag.add(new MeshBasicMaterial({ color: '#FFD84D' }))
    const rays: BufferGeometry[] = []
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      rays.push(P.cone(0.045, 0.1, PAL.gold, { at: [Math.cos(a) * 0.29, Math.sin(a) * 0.29, -0.02], rot: [0, 0, a - Math.PI / 2] }))
    }
    const rayGeo = this.bag.add(merge(rays))
    this.rays.add(new Mesh(rayGeo, this.bag.add(new MeshBasicMaterial({ vertexColors: true }))))
    const halo = new Sprite(this.bag.add(new SpriteMaterial({ map: this.bag.add(haloTexture()), transparent: true, depthWrite: false })))
    halo.scale.setScalar(1.1)
    halo.position.z = -0.05
    this.sunFace.add(halo, this.rays)
    this.sunGroup.add(this.sunFace, new Mesh(ball, yellow))
    this.sunGroup.visible = false
    this.tilt.add(this.sunGroup)
  }

  // ---------------------------------------------------------------- the camera

  // (Shallow boxes: the globe's round, so only its outline has to fit.) A pole is always framed at the top of the screen: the south gets there by the world's roll. `withSun` is
  // the globe and the sun's whole path beside it; set for the screen's shape in setSize.
  private shots = {
    middle: { center: new Vector3(0, -0.06, 0), half: new Vector3(1.04, 1.2, 0.2), yaw: 0, pitch: 4 },
    withSun: { center: new Vector3(0.48, -0.06, 0.2), half: new Vector3(1.5, 1.2, 0.2), yaw: 0, pitch: 4 },
    pole: { center: new Vector3(0, 0.27, 0.3), half: new Vector3(0.95, 0.94, 0.3), yaw: 0, pitch: 6 },
    /** In close on the chapter she picked (centered on it every frame). */
    dive: { center: new Vector3(), half: new Vector3(STOP_R * 0.9, STOP_R * 0.9, 0.02), yaw: 0, pitch: 2 },
  } satisfies Record<string, Shot>

  /** Brings the way on back to the front (nothing to do when she can see it). */
  private showTrail() {
    this.touched = false
    this.yawGoal = TRAIL_YAW
    if (this.nextPole !== this.side) this.rest = 0
  }

  /** She picked a chapter: its snow globe rattles and the camera flies in to it. */
  dive(id: string) {
    this.trail.land()
    this.trail.globe(id)?.shake()
    this.diving = id
    this.grab = null
    this.spinVel = this.pitchVel = 0
    this.rest = this.pitch
    this.yawGoal = this.yaw
  }

  /** She picked one that is still frosted over: it rattles, and the balloon jumps on the one that's next. */
  notYet(id: string) {
    this.trail.notYet(id)
  }

  /** A friend hops and waves (Papa, when home is picked before he can be found). */
  cheer(id: FriendId) {
    this[id].hop(true)
  }

  private get sunD() {
    return this.tall ? SUN_D.tall : SUN_D.wide
  }

  private shot(): Shot {
    if (this.diving && this.trail.spot(this.diving, this.shots.dive.center)) return this.shots.dive
    if (this.side === 'middle') return this.sunOut ? this.shots.withSun : this.shots.middle
    return this.shots.pole
  }

  /** The globe's resting tilt for a side. */
  private restFor(s: Side) {
    return s === 'north' ? SPIN.poleView * DEG : s === 'south' ? -SPIN.poleView * DEG : 0
  }

  // ---------------------------------------------------------------- World3D

  setSize(w: number, h: number, top: number) {
    this.w = w
    this.h = h
    this.tall = h > w
    // The sun's right edge (its rays) and the globe's left edge.
    const right = this.sunD * Math.cos(SUN_TOWARD) + 0.32
    this.shots.withSun.center.x = (right - 1.04) / 2
    this.shots.withSun.half.x = (right + 1.04) / 2
    // A tall screen gets closer to the pole (the wide box would make it tiny).
    this.shots.pole.half.x = this.tall ? 0.86 : 0.95
    this.sky.setSize(w, h)
    this.rig.setSize(w, h, top)
    this.rig.setShot(this.shot(), true)
  }

  setAnchorElements(els: Map<string, HTMLElement>) {
    this.anchorEls = els
  }

  get calm() {
    return !this.grab && Math.abs(this.spinVel) < 0.02 && Math.abs(this.pitchVel) < 0.01 && Math.abs(this.roll.rotation.z - (this.side === 'south' ? Math.PI : 0)) < 0.01 && !this.diving && !this.pola.busy && !this.pebble.busy && !this.papa.busy && !this.extras.busy && !this.trail.busy && (!this.sunOut || this.sunT > 2)
  }

  update(dt: number) {
    const t = (this.time += dt)
    this.updateGlobe(dt)
    this.updateSide()
    this.updateSun(dt)
    this.applySeason(dt)

    const cam = this.rig.camera.position
    this.pola.update(dt, t, cam)
    this.pebble.update(dt, t, cam)
    this.papa.update(dt, t, cam)
    // (Only once she turns to the south: from the front he'd hang upside down under the world, below his own snow globe.)
    this.papa.root.visible = this.pitch < -6 * DEG
    this.trail.tick(dt, t)
    this.bobFloes(this.floesN, t)
    this.bobFloes(this.floesS, t)
    for (const [stars, mat] of [[this.starsN, this.starMatN], [this.starsS, this.starMatS]] as const) {
      for (const s of stars) {
        s.visible = mat.opacity > 0.01
        s.scale.setScalar(s.userData.size * (1 + 0.25 * Math.sin(t * 3 + s.userData.phase)))
      }
    }
    this.extras.tick(dt, t, this.side)
    const f = this.flare
    f.n = Math.max(0, f.n - dt * 0.6)
    f.s = Math.max(0, f.s - dt * 0.6)
    f.tN += dt * (1 + 3 * f.n)
    f.tS += dt * (1 + 3 * f.s)
    this.auroraN.uniforms.uTime.value = f.tN
    this.auroraS.uniforms.uTime.value = f.tS
    this.auroraN.uniforms.uOpacity.value = this.nightN * (1 + 0.8 * f.n)
    this.auroraS.uniforms.uOpacity.value = this.nightS * (1 + 0.8 * f.s)

    // The sky: the side's tint, deepening toward night when the pole in front of her is in the dark.
    const night = this.side === 'north' ? this.nightN : this.side === 'south' ? this.nightS : 0
    this.sky.tick(dt, t, this.side, night)

    this.rig.setShot(this.shot())
    this.rig.update(dt)
  }

  private updateGlobe(dt: number) {
    // The Earth's own slow turn, and a flick's spin dying away.
    // Left alone after she turned it: the trail comes back round to the front, and the whole globe with it if the next
    // chapter is out of sight at the other pole.
    if (this.touched && !this.grab && !this.diving && this.time - this.lastTouch > COME_BACK_S) this.showTrail()
    if (this.grab !== 'globe') {
      if (this.yawGoal !== null) {
        // The trail swings round to the front and stays there until she spins the globe herself.
        const d = this.yawGoal - this.yaw
        this.yaw += Math.atan2(Math.sin(d), Math.cos(d)) * (1 - Math.exp(-dt * 3))
      } else this.yaw += (this.spinVel + SPIN.idle) * dt
      this.spinVel *= Math.exp(-dt / Math.max(0.05, SPIN.coast))
      // A critically damped spring to where it settles.
      const k = SPIN.settle
      this.pitchVel += (k * k * (this.rest - this.pitch) - 2 * k * this.pitchVel) * dt
      this.pitch += this.pitchVel * dt
    }
    this.pitch = clamp(this.pitch, -PITCH_MAX - 25 * DEG, PITCH_MAX + 25 * DEG)
    // A whoosh each quarter turn of a fast spin.
    const q = Math.floor(this.yaw / (Math.PI / 2))
    if (q !== this.quarter) {
      this.quarter = q
      if (Math.abs(this.spinVel) > 2.5) sfx.fwip()
    }
    // A tap: a little squash. Left alone a while: a nudge that says "grab me".
    let s = 1
    if (this.wobbleT >= 0) {
      this.wobbleT += dt
      s = 1 + 0.045 * wobble(this.wobbleT / 0.6, 2)
      if (this.wobbleT > 0.6) this.wobbleT = -1
    }
    this.spin.scale.setScalar(s)
    if (!this.grab && !this.diving && this.time - this.lastTouch > this.inviteAt && (!this.sunOut || this.sunDragged)) {
      this.inviteAt = this.time - this.lastTouch + INVITE_S
      this.pitchVel += (this.side === 'north' ? -1 : 1) * 1.6
    }
    // The roll waits while she holds the globe, so it never turns the other way under her finger.
    if (this.grab !== 'globe') this.rolled += ((this.side === 'south' ? Math.PI : 0) - this.rolled) * (1 - Math.exp(-dt * 5))
    this.roll.rotation.z = this.rolled
    this.tilt.rotation.x = this.pitch
    this.spin.rotation.y = this.yaw
  }

  /** Which pole faces her, with a gap between coming and going so it doesn't flicker. */
  private updateSide() {
    const pv = SPIN.poleView * DEG
    const on = pv * 0.55
    const off = pv * 0.3
    let s = this.side
    if (this.pitch > on) s = 'north'
    else if (this.pitch < -on) s = 'south'
    else if (Math.abs(this.pitch) < off) s = 'middle'
    if (s === this.side) return
    this.side = s
    hubSfx.roll()
    if (s !== 'middle') {
      this.visited.add(s)
      if (s === 'north') {
        this.pola.hop(true)
        this.pebble.hop()
      } else this.papa.hop(true)
    }
    this.events.side(s)
  }

  private updateSun(dt: number) {
    // Step 2 starts once she has seen both poles and comes back to the middle (or after a long while anyway).
    if (!this.sunOut) {
      if (this.revealIn < 0 && ((this.visited.has('north') && this.visited.has('south') && this.side === 'middle') || this.time > 60)) this.revealIn = 0.8
      if (this.revealIn >= 0 && (this.revealIn -= dt) < 0) this.showSun()
    }
    this.sunGroup.visible = this.sunOut
    if (!this.sunOut) return
    this.sunT += dt
    this.sunLight = Math.min(1, this.sunLight + dt / 1.2)
    const tilt = SUN.tilt * DEG
    if (this.grab !== 'sun') this.declGoal = clamp(this.declGoal, -tilt, tilt)
    this.decl += (this.declGoal - this.decl) * (SUN.follow > 0 ? 1 - Math.exp(-dt / SUN.follow) : 1)
    this.sunGroup.position.set(this.sunD * Math.cos(this.decl) * Math.cos(SUN_TOWARD), this.sunD * Math.sin(this.decl), this.sunD * Math.cos(this.decl) * Math.sin(SUN_TOWARD))
    // Pops in with a wobble; jiggles when tapped; bobs to say "drag me" until she has.
    const t = this.sunT
    let s = t < 0.4 ? smooth(t / 0.4) * 1.15 : 1 + 0.15 * wobble((t - 0.4) / 0.8, 2)
    if (this.sunJiggle >= 0) {
      this.sunJiggle += dt
      s *= 1 + 0.18 * wobble(this.sunJiggle / 0.6, 2)
      if (this.sunJiggle > 0.6) this.sunJiggle = -1
    }
    if (!this.sunDragged && t > 1.2) s *= 1 + 0.06 * Math.sin(t * 4)
    this.sunGroup.scale.setScalar(Math.max(0.001, s))
    this.rays.rotation.z = this.time * 0.35
    // Its rays and glow face her (the ball looks the same from anywhere).
    this.tilt.getWorldQuaternion(tq)
    this.sunFace.quaternion.copy(tq.invert()).multiply(this.rig.camera.quaternion)
    // A happy note at each step of the sun's way up or down.
    const step = Math.round((this.decl / tilt + 1) * 4)
    if (this.grab === 'sun' && step !== this.note && this.note >= 0) sounds.note(step)
    this.note = step
  }

  private showSun() {
    this.sunOut = true
    this.sunT = 0
    sounds.sparkle()
    this.events.sunOut()
  }

  // The seasons follow the sun (slowly: `SUN.season`).
  private nightN = 0
  private nightS = 0
  private applySeason(dt = 1 / 60) {
    const tilt = SUN.tilt * DEG
    const goal = clamp(this.decl / tilt, -1, 1)
    this.season += (goal - this.season) * (1 - Math.exp(-dt / Math.max(0.05, SUN.season)))
    const s = this.season
    const meltN = clamp(s, 0, 1)
    const meltS = clamp(-s, 0, 1)
    this.nightN = this.sunOut ? smooth(clamp(-s * 1.4, 0, 1)) : 0
    this.nightS = this.sunOut ? smooth(clamp(s * 1.4, 0, 1)) : 0
    // The snow line climbs toward the pole in its summer, and comes down in its winter.
    this.mats.snow.north.value = 62 + 12 * s
    this.mats.snow.south.value = 62 - 12 * s
    this.capN.scale.set(1 - 0.18 * smooth(meltN), 1, 1 - 0.18 * smooth(meltN))
    this.melt(this.floesN, meltN)
    this.melt(this.floesS, meltS)
    this.starMatN.opacity = this.nightN
    this.starMatS.opacity = this.nightS
    this.auroraN.uniforms.uOpacity.value = this.nightN
    this.auroraS.uniforms.uOpacity.value = this.nightS
    this.auroraN.visible = this.nightN > 0.01
    this.auroraS.visible = this.nightS > 0.01
    // The light: a friendly light from her side until the sun comes out, then the sun's.
    const cam = this.rig.camera
    const front = tmp.copy(cam.position).normalize().addScaledVector(tmp2.set(1, 0, 0).applyQuaternion(cam.quaternion), 0.4).addScaledVector(UP, 0.25).normalize()
    this.sunGroup.getWorldPosition(tmp2)
    this.mats.sun.copy(front).lerp(tmp2.normalize(), this.sunOut ? smooth(this.sunLight) : 0).normalize()
    // Summer changed: say so to the screen around (with a gap so it doesn't flicker).
    const summer: Side = s > 0.4 ? 'north' : s < -0.4 ? 'south' : Math.abs(s) < 0.15 ? 'middle' : this.summer
    if (summer !== this.summer) {
      this.summer = summer
      if (summer === 'middle') tone(520, 660, 0.25, 0.06, 'triangle')
      else sounds.sparkle()
      this.events.summer(summer)
    }
  }

  private melt(floes: Floe[], melt: number) {
    for (const f of floes) {
      const k = 1 - smooth(span(melt, f.melt - 0.12, f.melt + 0.12))
      f.o.visible = k > 0.02
      f.o.scale.setScalar(Math.max(0.02, k))
      f.o.userData.k = k
    }
  }

  private bobFloes(floes: Floe[], t: number) {
    for (const f of floes) {
      if (!f.o.visible) continue
      const k = f.o.userData.k ?? 1
      f.o.position.copy(f.dir).multiplyScalar(1.004 + 0.004 * Math.sin(t * 1.4 + f.phase) - 0.012 * (1 - k))
      tq2.setFromAxisAngle(tmp.set(1, 0, 0), 0.08 * Math.sin(t * 1.1 + f.phase * 2))
      f.o.quaternion.copy(f.base).multiply(tq2)
    }
  }

  render() {
    this.renderer.render(this.scene, this.rig.camera)
    this.stats.calls = this.renderer.info.render.calls
    this.stats.tris = this.renderer.info.render.triangles
  }

  // ---------------------------------------------------------------- her finger

  /** The globe's middle on screen and its radius in pixels. */
  private globeOnScreen() {
    const cam = this.rig.camera
    const c = this.toScreen(tmp.set(0, 0, 0))
    const e = this.toScreen(tmp.set(1, 0, 0).applyQuaternion(cam.quaternion))
    return { x: c.x, y: c.y, r: Math.max(1, Math.hypot(e.x - c.x, e.y - c.y)) }
  }

  private toScreen(v: Vector3) {
    const p = v.clone().project(this.rig.camera)
    return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h, z: p.z }
  }

  private nearSun(x: number, y: number) {
    if (!this.sunOut) return false
    const s = this.toScreen(this.sunGroup.getWorldPosition(tmp))
    return Math.hypot(x - s.x, y - s.y) < Math.max(70, this.globeOnScreen().r * 0.4)
  }

  pointerDown(x: number, y: number, id?: string) {
    // (The camera is on its way into a snow globe: the world holds still.)
    if (this.diving) return
    this.touched = true
    this.lastTouch = this.time
    this.inviteAt = INVITE_S
    this.last = { x, y, t: performance.now() }
    this.vYaw = this.vPitch = this.fingerVy = 0
    this.down = { x, y }
    const g = this.globeOnScreen()
    if (id === 'sun' || (!id && this.nearSun(x, y))) {
      this.grab = 'sun'
      this.sunDragged = true
      // Back to the whole globe, so she sees both poles while she moves the sun.
      this.rest = 0
      sounds.pickup()
    } else if (id === 'globe' || id === 'balloon' || id?.startsWith('stop:') || isFriend(id) || (id && POKES.has(id)) || (!id && Math.hypot(x - g.x, y - g.y) < g.r * 1.15)) {
      this.grab = 'globe'
      this.pulled = this.pitch
      this.spinVel = 0
      this.pitchVel = 0
    } else this.grab = null
  }

  pointerMove(x: number, y: number, _dx: number, _dy: number, held: boolean) {
    if (!held || !this.grab) return
    const now = performance.now()
    const dt = Math.max(1, now - this.last.t) / 1000
    const mx = x - this.last.x
    const my = y - this.last.y
    this.last = { x, y, t: now }
    const smoothing = SPIN.flick > 0 ? 1 - Math.exp(-dt / SPIN.flick) : 1
    this.fingerVy += (my / dt - this.fingerVy) * smoothing
    if (this.grab === 'sun') return this.dragSun(x, y)
    // Spun sideways by her own hand: the globe is hers now (it stops turning back to the trail).
    if (Math.abs(x - this.down.x) > 18) this.yawGoal = null
    // The spot under her finger follows it (at grip 1): a move of one globe-radius turns it by one radian.
    // (Rolled upside down for the south: the same finger moves turn it the other way.)
    const k = (Math.cos(this.rolled) * SPIN.grip) / this.globeOnScreen().r
    const yawStep = mx * k
    const pitchStep = my * k
    this.yaw += yawStep
    this.pulled += pitchStep
    const before = this.pitch
    // Past straight down on a pole, a rubber band.
    const a = Math.abs(this.pulled)
    this.pitch = Math.sign(this.pulled) * (a <= PITCH_MAX ? a : PITCH_MAX + Math.min(25 * DEG, (a - PITCH_MAX) * SPIN.stretch))
    this.vYaw += (yawStep / dt - this.vYaw) * smoothing
    this.vPitch += ((this.pitch - before) / dt - this.vPitch) * smoothing
  }

  /** The sun goes where her finger is, up and down its path (the Earth's tilt at most, with a little give past it). */
  private dragSun(x: number, y: number) {
    const cam = this.rig.camera
    this.raycaster.setFromCamera(new Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), cam)
    const at = this.sunGroup.getWorldPosition(new Vector3())
    const plane = new Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(new Vector3()), at)
    const hit = this.raycaster.ray.intersectPlane(plane, new Vector3())
    if (!hit) return
    this.tilt.worldToLocal(hit)
    const tilt = SUN.tilt * DEG
    let d = Math.asin(clamp(hit.y / this.sunD, -1, 1))
    if (Math.abs(d) > tilt) d = Math.sign(d) * (tilt + Math.min(6 * DEG, (Math.abs(d) - tilt) * 0.25))
    this.declGoal = d
  }

  /** The point under her finger just in front of the globe (where a carried thing goes). */
  private inFront(x: number, y: number) {
    const cam = this.rig.camera
    this.raycaster.setFromCamera(new Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), cam)
    const plane = new Plane().setFromNormalAndCoplanarPoint(cam.getWorldDirection(new Vector3()), tmp.copy(cam.position).normalize().multiplyScalar(1.1))
    return this.raycaster.ray.intersectPlane(plane, new Vector3()) ?? tmp.set(0, 0, 1.1)
  }

  pointerUp() {
    const grab = this.grab
    this.grab = null
    if (grab !== 'globe') return
    // A finger that stopped before letting go doesn't flick.
    if (performance.now() - this.last.t > 90) this.vYaw = this.vPitch = 0
    const max = SPIN.maxSpin
    this.spinVel = clamp(this.vYaw, -max, max)
    this.pitchVel = clamp(this.vPitch, -max, max)
    // It settles on whichever view the flick carries it nearest to.
    const ahead = this.pitch + this.pitchVel * SPIN.reach
    const pv = SPIN.poleView * DEG
    this.rest = ahead > pv / 2 ? pv : ahead < -pv / 2 ? -pv : 0
  }

  tap(x: number, y: number, id?: string) {
    this.lastTouch = this.time
    this.touches++
    this.touched = true
    const hit = id ?? (this.nearSun(x, y) ? 'sun' : Math.hypot(x - this.globeOnScreen().x, y - this.globeOnScreen().y) < this.globeOnScreen().r ? 'globe' : null)
    if (this.diving) return
    if (hit && hit !== 'globe' && hit !== 'sun') this.events.poke(hit)
    if (hit && POKES.has(hit)) this.extras.poke(hit as PokeId)
    else if (isFriend(hit)) this[hit].hop(true)
    else if (hit === 'balloon') this.trail.poke()
    else if (hit === 'sun') {
      this.sunJiggle = 0
      sounds.sparkle()
    } else if (hit?.startsWith('stop:')) return
    else if (hit === 'globe') {
      this.wobbleT = 0
      sfx.pop()
      // A tap on the Earth itself turns back to the way on, if it's out of sight (the keyboard's way back too).
      this.showTrail()
    } else this.skyTap(x, y)
  }

  /** A tap on the empty sky: snowflakes burst, and on a pole's night the lights flare up. */
  private skyTap(x: number, y: number) {
    this.extras.snow(this.inFront(x, y))
    const night = this.side === 'north' ? this.nightN : this.side === 'south' ? this.nightS : 0
    if (night > 0.4) {
      if (this.side === 'north') this.flare.n = 1
      else this.flare.s = 1
      this.events.poke(this.side === 'north' ? 'lightsNorth' : 'lightsSouth')
      hubSfx.lights()
    }
  }

  // ---------------------------------------------------------------- tap targets

  placeAnchors() {
    const min = Math.min(this.w, this.h) < 500 ? 64 : 88
    const g = this.globeOnScreen()
    const cam = this.rig.camera.position
    for (const [id, el] of this.anchorEls) {
      let spot: { x: number; y: number; size: number; z: number } | null = null
      if (id === 'globe') spot = { x: g.x, y: g.y, size: Math.max(min, g.r * 2.04), z: 1 }
      else if (id === 'sun' && this.sunOut && this.sunT > 0.3) {
        const s = this.toScreen(this.sunGroup.getWorldPosition(tmp))
        if (s.z < 1) spot = { x: s.x, y: s.y, size: Math.max(min, g.r * 0.62), z: 9000 }
      } else if (POKES.has(id)) {
        const s = this.extras.spot(id as PokeId, tmp)
        if (s && s.facing > 0.2) {
          const p = this.toScreen(tmp)
          // Above the globe and the friends.
          if (p.z < 1) spot = { x: p.x, y: p.y, size: Math.max(min, g.r * s.size), z: 6000 }
        }
      } else if (id === 'balloon') {
        const s = this.trail.balloonSpot(tmp)
        const p = this.toScreen(tmp)
        if (s.facing > 0.05 && p.z < 1) spot = { x: p.x, y: p.y, size: Math.max(min, g.r * s.size), z: 7000 }
      } else if (id.startsWith('stop:')) {
        // The way on: above everything else on the globe (and the nearer of two that overlap on top).
        const s = this.trail.spot(id.slice(5), tmp)
        if (s) {
          const p = this.toScreen(tmp)
          // (It floats off the ground, so past the Earth's edge it still shows against the sky until the Earth hides it.)
          if (p.z < 1 && (s.facing > 0 || Math.hypot(p.x - g.x, p.y - g.y) > g.r * 1.05)) spot = { x: p.x, y: p.y, size: Math.max(min, g.r * STOP_R * 2.5), z: 8000 + Math.round(s.facing * 100) }
        }
      } else if (isFriend(id) && this[id].root.visible) {
        const c = this[id]
        const at = c.center(tmp)
        // Only when she can see it: on the side of the globe facing her, or standing up past its edge against the sky.
        const facing = c.up(tmp2).dot(toCam.subVectors(cam, at).normalize())
        const s = this.toScreen(at)
        if ((facing > 0.2 || Math.hypot(s.x - g.x, s.y - g.y) > g.r * 1.02) && s.z < 1) spot = { x: s.x, y: s.y, size: Math.max(min, g.r * (id === 'papa' ? 0.36 : 0.3)), z: id === 'pebble' ? 5001 : 5000 }
      }
      const show = !!spot && spot.x > -spot.size / 2 && spot.x < this.w + spot.size / 2 && spot.y > -spot.size / 2 && spot.y < this.h + spot.size / 2
      if (show && spot) {
        el.style.transform = `translate3d(${(spot.x - spot.size / 2).toFixed(1)}px, ${(spot.y - spot.size / 2).toFixed(1)}px, 0)`
        el.style.width = el.style.height = `${spot.size.toFixed(0)}px`
        el.style.zIndex = String(spot.z)
      }
      const want = show ? '' : 'none'
      if (el.style.display !== want) el.style.display = want
    }
  }

  // ---------------------------------------------------------------- QA

  qa() {
    return {
      side: this.side,
      tilt: Math.round(this.pitch / DEG),
      spin: +this.spinVel.toFixed(2),
      grab: this.grab,
      visited: [...this.visited],
      sunOut: this.sunOut,
      sun: Math.round(this.decl / DEG),
      summer: this.summer,
      season: +this.season.toFixed(2),
      floesNorth: this.floesN.filter((f) => f.o.visible).length,
      floesSouth: this.floesS.filter((f) => f.o.visible).length,
      touches: this.touches,
      trailInFront: this.yawGoal !== null,
      ...this.trail.qa(),
      ...this.extras.qa(),
    }
  }

  memory() {
    return { ...this.renderer.info.memory }
  }

  dispose() {
    this.unwatch()
    this.scene.clear()
    this.bag.dispose()
  }
}

/** A five-point butter star with an ink line, for the night sky. */
function starTexture() {
  const c = document.createElement('canvas')
  c.width = c.height = 64
  const g = c.getContext('2d')!
  g.beginPath()
  for (let i = 0; i < 10; i++) {
    const r = i % 2 ? 12 : 28
    const a = (Math.PI * i) / 5 - Math.PI / 2
    g.lineTo(32 + r * Math.cos(a), 32 + r * Math.sin(a))
  }
  g.closePath()
  g.fillStyle = '#FBEA9A'
  g.fill()
  g.lineWidth = 4
  g.lineJoin = 'round'
  g.strokeStyle = PAL.ink
  g.stroke()
  return new CanvasTexture(c)
}

/** The sun's soft glow (pixels by hand, not a canvas gradient: softTexture.ts says why). */
const haloTexture = () => softTexture(128, 128, [255, 236, 170], (x, y) => radialAlpha(Math.hypot(x - 64, y - 64), 64, [[0, 0.95], [0.5, 0.55], [1, 0]]))
