// Khaothong Hill, a cafe on a cliff over Phang Nga Bay (the Krabi map's third place), a world of its own inside the
// boat trip. The toy: dip a french fry in a glass of juice and paint the real sky with it. The sea, the islands and the
// family glow in her colors at once (sky.ts), the juices blend where they meet (paint.ts), and higher in the sky plays
// higher notes. There is no meter and nothing to fill: a big button offers the next part once she has painted a while.
//
//   hill     the family sit down to pizza and fries on a sunny day, and a storm rolls in: thunder, a quick shower, and
//            the sky and Pui, a little pink cloud, are washed grey. Pui wants her color back: she paints Pui (it tickles, and she sneezes juice on Dad), then the sky
//   juices   dragonfruit and blue pea flower join the mango; lime turns the blue purple, as it does in the real drink
//   clouds   coconut milk paints clouds, and each puffs up into an animal by its shape: wide a whale, tall a bunny,
//            round an elephant, tiny a chick. They wander, soak up the colors round them and want fries
//   stars    she pulls the sun down into the sea, night comes over her painting, and the fry leaves stars; then the
//            photo with everyone
// All along, Dad eats her paintbrushes and his mouth turns their color.
import { Color, Fog, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, MeshToonMaterial, Quaternion, Raycaster, SRGBColorSpace, Vector3, type Object3D, type WebGLRenderer } from 'three'
import { bell, clamp, damp, sounds, speakingVoice, spendHint, type Line } from '../../../../../../sdk'
import { IS_MOUSE } from '../../../../../../sdk/device'
import type { AnchorInfo } from '../../../../../engine3d/Anchors'
import type { Shot } from '../../../../../engine3d/camera'
import { merge, P } from '../../../../../engine3d/geo'
import { Particles } from '../../../../../engine3d/particles'
import { photoCamera, snapPhoto } from '../../../../../engine3d/photo'
import { toonGradient } from '../../../../../engine3d/toon'
import { Water } from '../../../../../engine3d/water'
import { watch } from '../../../../../kit/knobs'
import type { Avatar } from '../../../characters/avatar'
import type { Member } from '../../../characters/member'
import { L } from '../../../lines'
import { Stage, type AnchorSpot, type LegEvents } from '../../../trip/legs/stage'
import { wearing } from '../../../trip/packing'
import { hillSfx as sfx, stormRain, terraceBed } from '../sounds'
import { HILL } from './feel'
import { EYE, FOV, GLASSES, HILL_SECTIONS, LOOK, OUT, PUI, SEA_Y, SEATS, SEAT_H, SITTERS as WHO, spreadFor, STORM, SUN, TABLE, type HillSection, type Sitter as Who } from './layout'
import { cloudOf, JUICES, Painting, trailDots, type CloudKind, type Dip, type Juice, type Spot } from './paint'
import { Puff } from './puffs'
import { dirOf, HillSky, juiceColor, spotOf } from './sky'
import { buildRain, type Rain } from './rain'
import { buildFry, buildTerrace, DIP_COLOR, type Terrace } from './terrace'

export interface HillEvents extends LegEvents {
  /** The way on is open (the big button), or closed again. */
  ready(on: boolean): void
  /** A white flash: the camera's. */
  flash(): void
  photo(src: string): void
  /** Her sky as a tiny picture, for the Krabi map. */
  painted(src: string): void
}

const CLOUDS = 8
const KINDS: CloudKind[] = ['whale', 'bunny', 'elephant', 'chick']
export const HILL_ANCHORS: AnchorInfo[] = [
  { id: 'dip:mango', label: 'Mango juice', kind: 'thing' },
  { id: 'dip:dragon', label: 'Dragonfruit juice', kind: 'thing' },
  { id: 'dip:pea', label: 'Blue flower juice', kind: 'thing' },
  { id: 'dip:lime', label: 'Lime', kind: 'thing' },
  { id: 'dip:coconut', label: 'Coconut milk', kind: 'thing' },
  { id: 'dip:star', label: 'Starlight', kind: 'thing' },
  { id: 'pui', label: 'Pui the little cloud', kind: 'thing' },
  { id: 'sun', label: 'The sun', kind: 'thing' },
  { id: 'pizza', label: 'Pizza', kind: 'thing' },
  { id: 'fries', label: 'French fries', kind: 'thing' },
  { id: 'boat', label: 'Longtail boat', kind: 'thing' },
  ...Array.from({ length: CLOUDS }, (_, i): AnchorInfo => ({ id: `cloud:${i}`, label: 'Cloud animal', kind: 'thing' })),
  { id: 'family:ji', label: 'Mom', kind: 'family' },
  { id: 'family:nick', label: 'Dad', kind: 'family' },
  { id: 'family:joy', label: 'Aunt Joy', kind: 'family' },
  { id: 'family:kaylee', label: 'You', kind: 'family' },
]

/** Degrees of painting before each part offers the next (she can always go on painting). */
const ENOUGH = { hill: 125, juices: 215 }
const ANIMALS_ENOUGH = 3
const STARS_ENOUGH = 12
/** How far away the cloud animals float (m), and how big one is there. */
const CLOUD_D = 26
const CLOUD_S = 3
const STAR_D = 420
const STARS = 140
const TRAIL = 60
const STUCK_S = 8
const STUCK_EVERY = 22
const GREY = new Color('#A5A8BA')
/** Pui before the storm. */
const ROSY = new Color('#FFB3D1')
const WHITE = new Color('#FFFFFF')

interface Animal {
  puff: Puff
  live: boolean
  at: Spot
  /** Degrees a second it drifts. */
  drift: number
  born: number
  next: number
}
/** Something flying in an arc from one place to another (a fry to a mouth). */
interface Flight {
  o: Object3D
  from: Vector3
  to: () => Vector3
  t: number
  dur: number
  arc: number
  done: () => void
}
/** Her finger: where it is, what it holds, and the last spot it painted. */
interface Finger {
  x: number
  y: number
  sx: number
  sy: number
  mode: 'wait' | 'paint' | 'sun'
  last: Spot | null
  stroke: Spot[]
  carry: number
  /** For the sun: how far off its middle she grabbed it (degrees). */
  off: number
}

const v = new Vector3()
const v2 = new Vector3()
const q = new Quaternion()
const m4 = new Matrix4()

export class HillTerrace extends Stage {
  private at: HillSection
  private painting = new Painting()
  private sky: HillSky
  private water: Water
  private t3: Terrace
  private riders: { kaylee: Avatar; ji: Member; nick: Member; joy: Member }
  private pui: Puff
  private puiPos = new Vector3(...PUI.rail)
  /** How much of her grey is painted over (0..1), and with what. */
  private puiPaint = 0
  private puiMix = { m: 0, d: 0, p: 0 }
  private sneezed = false
  /** Seconds into the storm (-1: still sunny). Until Pui has been washed grey there's no color to give back. */
  private stormT = -1
  private washed = true
  private shower: Rain
  private hushRain: (() => void) | null = null
  private dip: Dip = 'mango'
  private fry: ReturnType<typeof buildFry>
  private snack: ReturnType<typeof buildFry>
  private dipT = 1
  private glassScale = 1
  private blue: Spot | null = null
  private finger: Finger | null = null
  private flights: Flight[] = []
  private animals: Animal[] = []
  /** Clouds she has painted. */
  private cloudN = 0
  private trail: InstancedMesh
  private trailAt: { s: Spot; t: number }[] = []
  /** The coconut trail gathering into an animal: seconds in, and where. */
  private gather: { t: number; at: Spot } | null = null
  private starMesh: InstancedMesh
  private stars: { s: Spot; t: number; r: number }[] = []
  private starN = 0
  private sunset = false
  private ended = false
  private drops: Particles
  private rain: { t: number; at: Spot } | null = null
  private smear: { mesh: Mesh; mat: MeshToonMaterial; until: number }
  private splats: Group
  private splatUntil = 0
  private eatAt = 26
  private eaten = 0
  /** Degrees painted in this part, juices used, and whether the way on shows. */
  private painted = 0
  private used = new Set<Dip>()
  private open = false
  private waitingForLime = false
  private since = 0
  private noteGap = 0
  private lastNote = -1
  private told = new Set<string>()
  private lastStuck = -99
  private stuckN = 0
  private spread = 2.4
  private shots = 0
  private ray = new Raycaster()
  private sliceT = -1
  private friesT = 1
  private boatT = 1
  private unwatch: () => void

  constructor(renderer: WebGLRenderer, protected events: HillEvents, section: HillSection, packed: string[]) {
    super(renderer, events, 'andaman')
    const { scene, bag } = this
    this.at = section
    bag.add({ dispose: terraceBed() })
    this.rig.fov = FOV
    this.rig.camera.far = 900
    scene.fog = new Fog('#C6C9D5', 110, 620)
    scene.userData.sunReach = { at: new Vector3(0, 0, -0.5), r: 7 }
    this.water = new Water({ size: 1700, deep: '#7F93A3', shallow: '#93A5B2', haze: '#C6C9D5', hazeNear: 120, hazeFar: 620 }, bag)
    this.water.mesh.position.y = SEA_Y
    scene.add(this.water.mesh)
    this.sky = new HillSky(bag, this.painting, scene.fog as Fog, this.water, this.lights)
    scene.add(this.sky.root)
    this.t3 = buildTerrace(bag)
    scene.add(this.t3.root)
    const { kaylee, members } = this.makeFamily(['ji', 'nick', 'joy'])
    kaylee.wear(wearing(packed))
    this.riders = { kaylee, ji: members.get('ji')!, nick: members.get('nick')!, joy: members.get('joy')! }
    for (const id of WHO) {
      this.riders[id].root.userData.pick = `family:${id}`
      scene.add(this.riders[id].root)
    }
    this.pui = new Puff('pui', bag, 'pui')
    this.pui.root.userData.pick = 'pui'
    scene.add(this.pui.root)
    this.fry = buildFry(bag)
    this.snack = buildFry(bag)
    this.snack.root.visible = false
    scene.add(this.fry.root, this.snack.root)
    this.drops = new Particles({ kind: 'spray', count: 90, colors: [DIP_COLOR.mango, DIP_COLOR.dragon, DIP_COLOR.pea, DIP_COLOR.lime, DIP_COLOR.coconut, DIP_COLOR.star, '#BFE3FF'], gravity: 5 }, bag)
    scene.add(this.drops.mesh)
    for (let i = 0; i < CLOUDS; i++) {
      const puff = new Puff(KINDS[i % KINDS.length], bag)
      puff.root.visible = false
      puff.root.userData.pick = `cloud:${i}`
      scene.add(puff.root)
      this.animals.push({ puff, live: false, at: { az: 0, el: 12 }, drift: 1, born: 0, next: 0 })
    }
    this.shower = buildRain(bag)
    scene.add(this.shower.mesh)
    this.trail = bag.add(new InstancedMesh(bag.add(P.sphere(1, '#FFFFFF', {}, 12)), bag.add(new MeshToonMaterial({ gradientMap: toonGradient(), fog: false })), TRAIL))
    const star = P.prism(Array.from({ length: 10 }, (_, i) => [Math.sin((i / 5) * Math.PI) * (i % 2 ? 0.46 : 1), Math.cos((i / 5) * Math.PI) * (i % 2 ? 0.46 : 1)] as [number, number]), 0.2, '#FFFFFF')
    this.starMesh = bag.add(new InstancedMesh(bag.add(star), bag.add(new MeshBasicMaterial({ color: '#FFF3B0', fog: false })), STARS))
    for (const im of [this.trail, this.starMesh]) {
      im.count = 0
      im.frustumCulled = false
      im.userData.castShadow = false
      scene.add(im)
    }
    // Dad's mouth after a painted fry, and Pui's sneeze all over his face.
    const nick = this.riders.nick.rig
    const [mx, my, mz] = nick.face.mouth
    const R = nick.face.R
    const mat = bag.add(new MeshToonMaterial({ color: DIP_COLOR.mango, gradientMap: toonGradient() }))
    const mesh = new Mesh(bag.add(merge([P.sphere(R * 0.2, '#fff', { at: [0, R * 0.12, 0], scale: [1.7, 0.4, 0.35] }, 12), P.sphere(R * 0.12, '#fff', { at: [R * 0.3, 0, -R * 0.03], scale: [1, 1, 0.4] }, 10), P.sphere(R * 0.1, '#fff', { at: [-R * 0.3, -R * 0.03, -R * 0.03], scale: [1, 1, 0.4] }, 10)])), mat)
    mesh.position.set(mx, my, mz + R * 0.03)
    mesh.visible = false
    nick.head.add(mesh)
    this.smear = { mesh, mat, until: 0 }
    this.splats = new Group()
    this.splats.add(new Mesh(bag.add(merge(([[0.42, 0.62, 0.72, 0.2], [-0.46, 0.4, 0.7, 0.24], [0.08, 0.98, 0.56, 0.17], [-0.2, 0.86, 0.66, 0.1], [0.62, 0.22, 0.62, 0.12]] as const).map(([x, y, z, r]) => P.sphere(R * r, '#fff', { at: [x * R, nick.face.headY + (y - 0.42) * R, z * R * 1.12], scale: [1, 1.15, 0.45] }, 12)))), bag.add(new MeshToonMaterial({ color: DIP_COLOR.mango, gradientMap: toonGradient() }))))
    this.splats.visible = false
    nick.head.add(this.splats)
    this.unwatch = watch('hillPaint', () => ({ 'painted (°)': [this.painted, 300] }))
    this.seed(section)
    this.layout()
    this.begin(section, true)
  }

  // ---------------------------------------------------------------- the parts

  /** A link into a later part starts with a sky she could have painted by then. */
  private seed(s: HillSection) {
    const n = HILL_SECTIONS.indexOf(s)
    if (n < 1) return
    const b = { r: 9, soft: 0.9, flow: 0.4 }
    const go = (dip: Juice, el: number, wave: number, r = 9) => {
      let from: Spot = { az: -62, el }
      for (let az = -58; az <= 62; az += 4) {
        const to = { az, el: el + Math.sin(az * 0.09 + el) * wave }
        this.painting.stroke(from, to, dip, { ...b, r })
        from = to
      }
    }
    go('mango', 5, 2)
    go('mango', 13, 3)
    if (n > 1) {
      go('dragon', 20, 3)
      go('dragon', 27, 3)
      go('pea', 38, 3, 11)
      go('pea', 45, 2, 11)
    }
    this.puiPaint = 1
    this.sneezed = true
    this.puiMix = n > 1 ? { m: 0, d: 1, p: 0 } : { m: 1, d: 0, p: 0 }
    this.pui.setColor(this.puiColor())
    this.sky.shine = 1
  }

  private begin(s: HillSection, first = false) {
    this.at = s
    this.since = this.time
    this.painted = 0
    this.used.clear()
    this.open = false
    this.stuckN = 0
    this.lastStuck = -99
    this.events.ready(false)
    if (!first) this.events.section(s)
    const out = OUT[s]
    for (const d of GLASSES) this.t3.glasses[d].visible = out.includes(d)
    if (s === 'hill') {
      this.choose('mango', false)
      this.puiPos.set(...PUI.close).add(v.set(0, 2.5, -2))
      this.washed = false
      this.sky.storm = 0
      this.pui.setColor(ROSY)
      this.later(500, () => this.stormT < 0 && this.events.say(L.hill.fries))
    } else if (s === 'juices') {
      this.choose('dragon', false)
      this.later(500, () => this.events.say(L.hill.pink))
    } else if (s === 'clouds') {
      this.choose('coconut', false)
      // (Aunt Joy's treat. Sparkle says what to do with it, unless she's already painting.)
      this.later(500, () => {
        this.events.say(L.hill.treat)
        this.riders.joy.react('wave')
      })
      this.later(2900, () => this.at === 'clouds' && !this.cloudN && !this.finger && this.events.say(L.hill.coconut))
    } else {
      this.fry.root.visible = false
      this.t3.glasses.star.visible = false
      this.later(500, () => !this.sunset && this.events.say(L.hill.sun))
    }
    if (!first) this.layout()
    for (const d of out) if (!first) this.hopGlass(d)
  }

  /** The storm: thunder, the clouds roll over, a shower washes the sky and Pui grey, and it's done. (It comes at once
   *  if she starts painting first, so she never waits for it.) */
  private rollIn() {
    if (this.stormT >= 0 || this.washed) return
    this.stormT = 0
    sfx.thunder()
    this.events.say(L.hill.storm)
    this.later(350, () => {
      for (const id of WHO) this.riders[id].react(id === 'nick' ? 'wiggle' : 'hop')
    })
    this.later(STORM.rainAt * 1000, () => (this.hushRain = stormRain()))
  }

  private stepStorm(dt: number, t: number) {
    // (By the scene's own clock, not a timer: a slow load never eats the sunny part.)
    if (this.stormT < 0 && !this.washed && t - this.since > STORM.after) this.rollIn()
    if (this.stormT >= 0 && this.stormT < STORM.end + 1) {
      const s = (this.stormT += dt)
      this.sky.storm = clamp(s / STORM.roll)
      this.sky.rain = clamp((s - STORM.rainAt) / 0.7) * clamp((STORM.end + 0.6 - s) / 1.2)
      const wash = clamp((s - STORM.washAt) / STORM.wash)
      if (!this.washed) {
        this.pui.goal.copy(ROSY).lerp(GREY, wash)
        if (wash > 0 && wash < 1) this.pui.wiggle()
        if (wash >= 1) {
          this.washed = true
          this.events.say(L.hill.grey)
          this.later(2100, () => this.at === 'hill' && !this.sneezed && this.puiPaint < 0.2 && this.events.say(L.hill.paint))
        }
      }
      if (s >= STORM.end) {
        this.hushRain?.()
        this.hushRain = null
      }
    }
    this.shower.update(t, this.sky.rain)
  }

  /** The big button: on to the next part (from the last, BoatTrip goes back to the map). */
  onward() {
    const next = HILL_SECTIONS[HILL_SECTIONS.indexOf(this.at) + 1]
    if (!next || !this.open) return
    this.finger = null
    this.keep()
    sfx.whoosh()
    this.begin(next)
  }

  private offer() {
    if (this.open) return
    this.open = true
    this.keep()
    sounds.sparkle()
    this.events.ready(true)
  }

  /** Her sky as a tiny picture (64 by 32), for the Krabi map. */
  private keep() {
    const c = document.createElement('canvas')
    c.width = 64
    c.height = 32
    const g = c.getContext('2d')
    if (!g) return
    for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) {
      const a = this.painting.at({ az: (x / 63 - 0.5) * this.wide * 2, el: 27 * (1 - y / 31) })
      const mix = a.rgb.map((n, i) => Math.round([205, 207, 218][i] + (n - [205, 207, 218][i]) * Math.min(1, a.cover * 1.2)))
      g.fillStyle = `rgb(${mix.join()})`
      g.fillRect(x, y, 1, 1)
    }
    this.events.painted(c.toDataURL('image/png'))
  }

  private later(ms: number, fn: () => void) {
    this.timers.later(() => !this.disposed && fn(), ms)
  }
  private once(key: string, l: Line) {
    if (this.told.has(key)) return
    this.told.add(key)
    this.events.say(l)
  }

  // ---------------------------------------------------------------- where everything stands

  private layout() {
    const s = (this.spread = spreadFor(this.w / Math.max(1, this.h)))
    // Keep the middle gap in the palette in front of her face, even when a phone
    // shifts the glasses right to make room for Sparkle.
    const out = OUT[this.at].filter((d) => d !== 'star' || this.sunset)
    const px = this.h / (2 * Math.tan(FOV * Math.PI / 360) * (EYE.z - TABLE.z - 0.25))
    const narrow = this.w < 560
    const middle = narrow ? Math.min(0.28, 41 / px) : 0
    const mid = out.length > 1 ? middle : -Math.min(0.6, s * 0.42)
    WHO.forEach((id, i) => {
      const seat = SEATS[id]
      const x = id === 'kaylee' ? middle * 1.27 : seat.x * s
      this.t3.bags[i].position.set(x, 0, seat.z)
      this.t3.bags[i].rotation.y = (seat.face * Math.PI) / 180
      // (A little forward in the bag, so their feet come out over its front.)
      const a = (seat.face * Math.PI) / 180
      this.put(this.riders[id], x + Math.sin(a) * 0.2, SEAT_H + seat.up, seat.z + Math.cos(a) * 0.2, 'sit', seat.face)
    })
    // Keep the glasses at least a fingertip apart, including on short landscape phones.
    // Stretch only the tabletop. The food stays on its back edge, out of the way of the fry.
    const gap = Math.min(1.22, Math.max(0.55, 78 / px), (this.w - (narrow ? 135 : 50)) / (3 * px))
    this.glassScale = clamp(gap * 1.7, 1, 1.68)
    const wide = Math.min(2.42, s * 0.85, Math.max(1.28, 1.5 * gap + 0.62))
    this.t3.board.scale.x = Math.max(1, (wide + 0.42) / 1.65, (gap * 1.5 + 0.45) / 1.65)
    this.t3.pizza.root.position.set(-wide, TABLE.top, -0.21)
    this.t3.fries.position.set(wide, TABLE.top, -0.21)
    out.forEach((d, i) => this.t3.glasses[d].position.set(mid + (i - (out.length - 1) / 2) * gap, TABLE.top + 0.02, 0.25))
    const half = (Math.atan(Math.tan((FOV * Math.PI) / 360) * (this.w / Math.max(1, this.h))) * 180) / Math.PI
    this.wide = half
    this.sky.setWide(half)
  }
  private wide = 40

  setSize(w: number, h: number, top: number) {
    this.w = w
    this.h = h
    this.layout()
    super.setSize(w, h, top)
  }

  protected shot(): Shot {
    const d = Math.hypot(EYE.z - LOOK.z, EYE.y - LOOK.y)
    return { center: new Vector3(0, LOOK.y, LOOK.z), half: new Vector3(0.1, 0.1, 0.1), yaw: 0, pitch: (Math.asin((EYE.y - LOOK.y) / d) * 180) / Math.PI, minDist: d, maxDist: d }
  }

  // ---------------------------------------------------------------- painting

  private hopGlass(d: Dip) {
    this.t3.glasses[d].userData.hop = 0
  }

  /** The fry goes into another glass. */
  private choose(d: Dip, sound = true) {
    this.dip = d
    this.lastNote = -1
    this.dipT = 0
    this.fry.tint(DIP_COLOR[d])
    this.fry.root.visible = true
    this.hopGlass(d)
    if (sound) {
      sfx.dip()
      const p = this.t3.glasses[d].getWorldPosition(v)
      this.drops.burst(p.x, p.y + 0.34 * this.glassScale, p.z, 6, 0.52, 1.1, 0.065, GLASSES.indexOf(d))
    }
  }

  /** The spot in the sky under a point on the screen (below the horizon: the horizon). */
  private spotAt(x: number, y: number, floor = 0.5): Spot {
    this.ray.setFromCamera(this.ndc(x, y), this.rig.camera)
    const s = spotOf(this.ray.ray.direction)
    return { az: s.az, el: Math.max(floor, s.el) }
  }
  private get lift() {
    return IS_MOUSE ? 0 : HILL.lift
  }

  pointerDown(x = 0, y = 0, id?: string) {
    super.pointerDown()
    const what = id ?? this.pick(x, y)
    this.finger = { x, y, sx: x, sy: y, mode: 'wait', last: null, stroke: [], carry: 0, off: 0 }
    if (what?.startsWith('dip:')) return this.choose(what.slice(4) as Dip)
    if (what === 'pui' && !this.sneezed) {
      this.colorPui(0.35)
      this.pui.hop()
      sfx.squeak()
      return
    }
    if (what === 'sun') {
      this.finger.mode = 'sun'
      this.finger.off = this.sky.sunEl - this.spotAt(x, y, -90).el
      return
    }
    // The open sky (or the bay): paint from the first touch. On a thing: a tap pokes it, a drag paints.
    if (!what || what === 'isles') this.startPaint(x, y)
  }

  pointerMove(x: number, y: number, _dx: number, _dy: number, down: boolean) {
    const f = this.finger
    if (!down || !f) return
    f.x = x
    f.y = y
    this.lastTouch = this.time
    if (f.mode === 'sun') {
      this.sky.sunEl = clamp(this.spotAt(x, y, -90).el + f.off, SUN.down, SUN.el)
      if (this.sky.sunEl < 2.5) this.sunDown()
      return
    }
    if (f.mode === 'wait' && Math.hypot(x - f.sx, y - f.sy) >= 14) {
      this.startPaint(x, y)
    } else if (f.mode === 'paint') this.paintTo(x, y)
  }

  pointerUp() {
    const f = this.finger
    this.finger = null
    this.lastTouch = this.time
    if (!f || f.mode !== 'paint') return
    this.dipT = 0
    if (this.dip === 'coconut' && f.stroke.length) this.puffUp(f.stroke)
  }

  private startPaint(x: number, y: number) {
    const f = this.finger!
    // (Nothing to paint with until the sun is down: then it's starlight.)
    if (this.at === 'stars' && !this.sunset) return
    if (this.dip === 'coconut' && this.gather) {
      this.gather = null
      this.trailAt = []
    }
    this.fry.root.visible = true
    this.lastNote = -1
    f.mode = 'paint'
    this.touches++
    f.last = null
    this.paintTo(x, y)
  }

  private paintTo(x: number, y: number) {
    const f = this.finger!
    const py = Math.max(0, y - this.lift)
    const to = this.spotAt(x, py, this.dip === 'star' ? 4 : 0.5)
    const from = f.last ?? to
    const far = Math.hypot(to.az - from.az, to.el - from.el)
    f.last = to
    const first = !f.stroke.length
    if (first || this.dip === 'coconut') f.stroke.push(to)
    const d = this.dip
    if (d === 'coconut' || d === 'star') {
      const dot = (s: Spot) => {
        if (d === 'star') return this.starTo(s)
        this.trailAt.push({ s, t: this.time })
        if (this.trailAt.length > TRAIL) this.trailAt.shift()
      }
      if (first) dot(to)
      else f.carry = trailDots(from, to, d === 'star' ? 4.6 : 2, f.carry, dot)
    } else {
      const b = { r: HILL.size, soft: HILL.soft, flow: HILL.flow }
      const pui = this.toScreen(this.pui.root.position, 0.64 * this.pui.size, 999)
      const over = pui && Math.hypot(pui.x - x, pui.y - py) < pui.size * 0.62
      // Pui can also soak up the mango from the sky. A child who starts painting right
      // away still gets the sneeze, and never loses a stroke for helping her.
      if (over || !this.sneezed) this.colorPui(over ? 0.04 + far / 30 : (first ? 8 : far) / 90)
      if (first) for (let i = 0; i < 3; i++) this.painting.dab(to, d, b)
      else this.painting.stroke(from, to, d, b)
      if (d === 'pea') this.blue = to
      // A squeeze away from the blue still scatters lime juice at the brush.
      if (d === 'lime' && (first || this.noteGap + far >= 5)) {
        const p = dirOf(to, v).multiplyScalar(4).add(this.rig.camera.position)
        this.drops.burst(p.x, p.y, p.z, 4, 0.5, 0.8, 0.046, 3)
      }
    }
    // A dotted sunset is a painting too. Scale the invitation to a portrait sky. (The sunset waits for the storm.)
    if (this.washed) this.painted += first ? 12 : far
    this.used.add(d)
    this.sing(to, far)
    this.progress()
  }

  /** The painting's music: each juice has its own sound, and higher in the sky is a higher note. */
  private sing(s: Spot, far: number) {
    this.noteGap += far
    const step = Math.round(clamp(s.el / 34) * 10)
    if (this.lastNote >= 0 && (this.noteGap < 5 || (step === this.lastNote && this.noteGap < 11))) return
    this.noteGap = 0
    this.lastNote = step
    sfx.brush(this.dip, step)
  }

  private get canvasScale() {
    return clamp(this.wide / 37, 0.65, 1)
  }

  private progress() {
    if (this.at === 'hill') {
      this.sky.shine = Math.max(this.sky.shine, clamp((this.painted - 30) / 100))
      if (this.sneezed && this.painted >= ENOUGH.hill * this.canvasScale) this.offer()
    } else if (this.at === 'juices') {
      if (JUICES.filter(d => this.used.has(d)).length >= 2 && this.painted > 60) this.once('mix', L.hill.mix)
      if (this.used.has('pea') && this.painted > 95 * this.canvasScale && !this.used.has('lime')) this.once('lime', L.hill.lime)
      if (this.painting.turned > 4) this.once('purple', L.hill.purple)
      // Give the blue-to-purple trick a turn before inviting her on. Mixing is
      // optional, including when she keeps the same color for the whole sky.
      if (!this.open && this.painted >= ENOUGH.juices * this.canvasScale) {
        if (this.painting.turned > 4) this.offer()
        else if (!this.waitingForLime) {
          this.waitingForLime = true
          this.later(5200, () => this.at === 'juices' && this.offer())
        }
      }
    }
  }

  // ---------------------------------------------------------------- Pui

  private puiColor() {
    const { m, d, p } = this.puiMix
    const c = juiceColor(m, d, p).lerp(WHITE, 0.22)
    return GREY.clone().lerp(c, clamp(this.puiPaint))
  }

  /** The fry on Pui: she takes the color, and it tickles. */
  private colorPui(amount: number) {
    if (!this.washed) return this.rollIn()
    const k = JUICES.indexOf(this.dip as Juice)
    if (k < 0) return
    const mix = this.puiMix
    const a = Math.min(1, amount * 2)
    mix.m += ((k === 0 ? 1 : 0) - mix.m) * a
    mix.d += ((k === 1 ? 1 : 0) - mix.d) * a
    mix.p += ((k === 2 ? 1 : 0) - mix.p) * a
    this.puiPaint = Math.min(1, this.puiPaint + amount)
    this.pui.goal.copy(this.puiColor())
    this.pui.wiggle()
    if (this.puiPaint > 0.3) this.once('tickle', L.hill.tickle)
    if (this.puiPaint >= 1 && !this.sneezed) this.sneeze()
  }

  /** All painted: ah, ah, CHOO, juice all over Dad, and she floats off to sit on the rail. */
  private sneeze() {
    this.sneezed = true
    this.pui.gape = 0.8
    this.events.say(L.hill.sneeze)
    this.later(1350, () => {
      this.pui.gape = 0
      this.pui.hop()
      sfx.achoo()
      const from = this.pui.mouthAt(v)
      const to = this.riders.nick.root.getWorldPosition(v2).setY(1.3)
      for (let i = 0; i < 34; i++) {
        const s = 2.1 + Math.random() * 1.2
        this.drops.emit(from.x, from.y, from.z, (to.x - from.x) * s * 0.75 + (Math.random() - 0.5), (to.y - from.y) * 0.5 + 1.6 + Math.random(), (to.z - from.z + 0.5) * s * 0.7, 0.9, 0.09 + Math.random() * 0.1, 0)
      }
    })
    this.later(1850, () => {
      sfx.splat()
      this.splats.visible = true
      this.splatUntil = this.time + 11
      this.riders.nick.react('wiggle')
      this.riders.kaylee.react('hop')
      this.riders.joy.react('hop')
      sfx.giggle()
    })
    this.later(2300, () => this.at === 'hill' && this.events.say(L.hill.splat))
    this.later(4600, () => this.at === 'hill' && !this.open && this.events.say(L.hill.sky))
  }

  // ---------------------------------------------------------------- cloud animals

  /** The stroke of coconut milk rolls together and an animal puffs up. */
  private puffUp(stroke: Spot[]) {
    const c = cloudOf(stroke)
    this.gather = { t: 0, at: c.at }
    sfx.puff()
    // The one of that kind that isn't out, else the oldest of them.
    const all = this.animals.filter((a) => a.puff.kind === c.kind)
    const a = all.find((x) => !x.live) ?? all.sort((x, y) => x.born - y.born)[0]
    this.later(380, () => {
      a.live = true
      a.born = this.time
      a.next = this.time + 5 + Math.random() * 6
      a.at = { az: clamp(c.at.az, -this.wide + 7, this.wide - 7), el: clamp(c.at.el, 6, 18) }
      a.drift = (Math.random() < 0.5 ? -1 : 1) * (0.7 + Math.random() * 0.8)
      a.puff.size = CLOUD_S * c.size * Math.min(1, 0.55 + this.spread / 5)
      a.puff.setColor(WHITE)
      a.puff.root.visible = true
      a.puff.pop()
      sfx.animal(c.kind)
      this.riders.kaylee.react('hop')
      // (Every cloud she paints counts, also the same shape again and again.)
      const n = ++this.cloudN
      if (n === 1) this.later(700, () => this.at === 'clouds' && this.once('alive', L.hill.alive))
      if (n === 2) this.later(900, () => this.at === 'clouds' && this.once('beg', L.hill.beg))
      if (n >= ANIMALS_ENOUGH) this.later(1200, () => this.at === 'clouds' && this.offer())
    })
  }

  /** Tap a cloud animal: a fry flies up from the table and it munches. */
  private feed(i: number) {
    const a = this.animals[i]
    if (!a?.live) return
    a.puff.hop()
    sfx.animal(a.puff.kind as CloudKind)
    if (this.snack.root.visible) return
    this.friesT = 0
    this.throwFry(this.t3.fries.getWorldPosition(new Vector3()).add(v.set(0, 0.4, 0)), () => a.puff.mouthAt(v2), 0.8, 3, 3.4, '#FFD468', () => {
      a.puff.munch()
      sfx.munch()
    })
  }

  private throwFry(from: Vector3, to: () => Vector3, dur: number, arc: number, grow: number, tint: string, done: () => void) {
    const o = this.snack.root
    this.snack.tint(tint)
    o.visible = true
    o.userData.grow = grow
    sfx.fwip()
    this.flights.push({ o, from, to, t: 0, dur, arc, done: () => ((o.visible = false), done()) })
  }

  // ---------------------------------------------------------------- the sun, the stars, the photo

  /** She pulled the sun into the sea: night comes over her painting, and the glass of starlight. */
  private sunDown() {
    if (this.sunset) return
    this.sunset = true
    this.finger = null
    this.choose('star', false)
    this.t3.glasses.star.visible = true
    this.layout()
    sfx.sundown()
    this.later(900, () => {
      sounds.sparkle()
      this.events.say(L.hill.stars)
    })
  }

  private starTo(s: Spot) {
    this.stars.push({ s, t: this.time, r: 0.75 + Math.random() * 0.6 })
    if (this.stars.length > STARS) this.stars.shift()
    this.starN++
    if (this.starN === STARS_ENOUGH) this.finale()
  }

  /** Everyone cheers, and the photo under her stars. */
  private finale() {
    if (this.ended) return
    this.ended = true
    this.later(1600, () => {
      this.events.say(L.hill.best)
      for (const id of WHO) this.riders[id].react('hop')
      for (const a of this.animals) if (a.live) a.puff.hop()
      this.pui.hop()
      sfx.cheer()
    })
    this.later(4300, () => this.events.say(L.hill.cheese))
    this.later(6700, () => {
      sfx.shutter()
      this.events.flash()
      this.shots++
    })
    this.later(7600, () => this.events.say(L.hill.glad))
    this.later(9400, () => this.offer())
  }

  render() {
    if (this.shots > 0) {
      this.shots = 0
      const fry = this.fry.root.visible
      this.fry.root.visible = false
      const s = this.spread
      const cam = photoCamera(54, 0, 2.6, Math.max(4.4, 1.2 + s * 1.5), 0, 2.8, -4)
      cam.far = 900
      this.events.photo(snapPhoto(this.renderer, this.scene, cam))
      this.fry.root.visible = fry
    }
    super.render()
  }

  // ---------------------------------------------------------------- Dad's snacks

  /** Dad eats her paintbrush when she isn't using it, and his mouth turns that color. */
  private dadSnacks() {
    if (this.time < this.eatAt || this.finger || !this.sneezed || this.time - this.lastTouch < 2.2 || this.dip === 'star' || this.snack.root.visible || !this.fry.root.visible || speakingVoice()) return
    this.eatAt = this.time + 30 + Math.random() * 14
    const color = this.dip === 'coconut' ? '#FFFFFF' : DIP_COLOR[this.dip]
    const nick = this.riders.nick
    const from = this.fry.root.position.clone()
    this.fry.root.visible = false
    this.throwFry(from, () => nick.rig.head.localToWorld(v2.set(...nick.rig.face.mouth)), 0.65, 0.5, 0.5, color, () => {
      sfx.munch()
      nick.react('wiggle')
      this.smear.mat.color.set(color)
      this.smear.mesh.visible = true
      this.smear.until = this.time + 16
      this.events.say([L.hill.yum, L.hill.oops, L.hill.crunchy][this.eaten++ % 3])
      this.later(500, () => this.riders.kaylee.react('hop'))
      this.later(700, () => !this.fry.root.visible && this.at !== 'stars' && this.choose(this.dip, false))
    })
  }

  // ---------------------------------------------------------------- taps

  protected pickRoots(): Object3D[] {
    return [...GLASSES.filter((d) => this.t3.glasses[d].visible).map((d) => this.t3.glasses[d]), this.pui.root, this.t3.pizza.root, this.t3.fries, ...WHO.map((id) => this.riders[id].root), ...this.t3.bags, this.t3.boat, ...this.animals.filter((a) => a.live).map((a) => a.puff.root)]
  }

  protected onTap(id: string | null) {
    if (!id) return
    if (id.startsWith('dip:')) {
      const dip = id.slice(4) as Dip
      if (this.dip !== dip) this.choose(dip)
      return
    }
    if (id === 'pui') {
      // Once she's painted, a tap makes her rain: it washes a streak of the sky clean, to paint again.
      if (!this.sneezed || this.pui.gape) return
      this.pui.hop()
      sfx.rain()
      this.rain ??= { t: 0, at: spotOf(v.copy(this.pui.root.position).sub(this.rig.camera.position)) }
      return
    }
    if (id === 'sun') {
      // A tap nudges it down (dragging is quicker).
      if (!this.sunset) this.sky.sunEl -= 5
      sfx.boing()
      if (this.sky.sunEl < 2.5) this.sunDown()
      return
    }
    if (id.startsWith('cloud:')) return this.feed(Number(id.slice(6)))
    if (id === 'pizza') {
      this.sliceT = 0
      return sfx.stretch()
    }
    if (id === 'fries') {
      this.friesT = 0
      return sfx.crunch()
    }
    if (id === 'boat') {
      this.boatT = 0
      return sfx.toot()
    }
    if (id.startsWith('bag:')) {
      const who = id.slice(4) as Who
      this.riders[who].react('hop')
      return sfx.boing()
    }
    if (id.startsWith('family:')) {
      const who = id.slice(7) as Who
      this.riders[who].react(who === 'nick' ? 'wiggle' : 'hop')
      if (who === 'kaylee' || who === 'joy') sfx.giggle()
      else sfx.pop()
    }
  }

  // ---------------------------------------------------------------- every frame

  protected step(dt: number, t: number) {
    const cam = this.rig.camera
    const eye = cam.position
    this.water.update(t)
    if (this.sunset) {
      this.sky.sunEl = Math.max(SUN.down, this.sky.sunEl - dt * 4)
      this.sky.night += (1 - this.sky.night) * damp(dt, 0.9)
    }
    this.stepStorm(dt, t)
    this.sky.update(dt, t, eye)
    this.stepFry(dt, eye)
    this.stepPui(dt, t, eye)
    this.stepAnimals(dt, t, eye)
    this.stepTrail(dt, eye)
    this.stepStars(t, eye)
    this.drops.update(dt)
    for (const f of [...this.flights]) {
      f.t = Math.min(1, f.t + dt / f.dur)
      f.o.position.lerpVectors(f.from, f.to(), f.t).y += bell(f.t) * f.arc
      f.o.rotation.set(f.t * 9, 0, f.t * 5)
      f.o.scale.setScalar(1 + ((f.o.userData.grow as number) - 1) * f.t)
      if (f.t >= 1) {
        this.flights.splice(this.flights.indexOf(f), 1)
        f.done()
      }
    }
    // The table's little reactions.
    for (const d of GLASSES) {
      const g = this.t3.glasses[d]
      const h = Math.min(1, ((g.userData.hop as number | undefined) ?? 1) + dt / 0.4)
      g.userData.hop = h
      const s = 1 + bell(h) * 0.12
      g.scale.set(2 - s, s, 2 - s).multiplyScalar(this.glassScale)
      if (d === this.dip) {
        const plate = this.t3.saucer
        plate.visible = g.visible
        plate.position.copy(g.position)
        plate.position.y -= 0.01
        plate.scale.setScalar(this.glassScale * (1 + 0.055 * Math.sin(t * 5)))
      }
    }
    if (this.sliceT >= 0) {
      this.sliceT += dt / 1.5
      const s = this.t3.pizza.slices[0].root
      s.position.y = 0.085 + bell(clamp(this.sliceT)) * 0.42
      s.scale.y = 1 + bell(clamp(this.sliceT)) * 0.5
      if (this.sliceT >= 1) this.sliceT = -1
    }
    this.friesT = Math.min(1, this.friesT + dt / 0.6)
    this.t3.fries.rotation.z = Math.sin(this.friesT * Math.PI * 5) * 0.2 * (1 - this.friesT)
    this.boatT = Math.min(1, this.boatT + dt / 1.2)
    const bx = ((t * 3.2) % 220) - 110
    this.t3.boat.position.set(bx, SEA_Y + 0.5 + bell(this.boatT) * 5, -150)
    this.t3.boat.rotation.x = Math.sin(t * 1.3) * 0.05
    // Everyone watches the fry while she paints, else the camera or Pui.
    const f = this.finger?.mode === 'paint' ? this.fry.root.position : this.ended ? eye : t % 11 < 6 ? this.pui.root.position : eye
    for (const id of WHO) {
      this.riders[id].lookAt(f.x, f.y, f.z)
      this.riders[id].update(dt, t)
    }
    if (this.smear.mesh.visible && t > this.smear.until) this.smear.mesh.visible = false
    if (this.splats.visible && t > this.splatUntil) this.splats.visible = false
    this.dadSnacks()
    this.stuck()
  }

  private stepFry(dt: number, eye: Vector3) {
    const o = this.fry.root
    this.dipT = Math.min(1, this.dipT + dt / 0.45)
    const f = this.finger
    if (f?.mode === 'paint') {
      // In her hand: its tip where the paint goes on, its other end toward her.
      this.ray.setFromCamera(this.ndc(f.x, Math.max(0, f.y - this.lift)), this.rig.camera)
      o.position.copy(eye).addScaledVector(this.ray.ray.direction, 3)
      o.quaternion.copy(this.rig.camera.quaternion).multiply(q.setFromAxisAngle(v.set(0, 0, 1), -2.55))
      o.scale.setScalar(0.92)
      return
    }
    const g = this.t3.glasses[this.dip]
    g.getWorldPosition(o.position)
    o.position.y += this.glassScale * ((this.dip === 'lime' ? 0.24 : 0.18) + bell(this.dipT) * 0.16 + 0.025 * Math.sin(this.time * 4))
    const tilt = this.w < 560 && (this.at === 'hill' || this.at === 'stars') ? -0.12 : this.dip === 'pea' ? -0.34 : 0.34
    o.rotation.set(0, 0.4, tilt)
    o.scale.setScalar(this.glassScale * 1.35)
  }

  private stepPui(dt: number, t: number, eye: Vector3) {
    const p = this.pui
    const s = this.spread
    const goal = this.sneezed ? v.set(PUI.rail[0] * s, PUI.rail[1], PUI.rail[2]) : v.set(...PUI.close)
    p.size += ((this.sneezed ? 0.8 : 1.12) - p.size) * damp(dt, 3)
    this.puiPos.lerp(goal, damp(dt, this.sneezed && this.time - this.since > 3 ? 1.6 : 1.3))
    p.root.position.copy(this.puiPos).add(v2.set(Math.sin(t * 0.7) * 0.07, Math.sin(t * 1.5) * 0.06, 0))
    p.faceTo(eye)
    if (this.pui.gape && this.pui.gape < 1) p.wiggle()
    p.sad = this.puiPaint < 0.25 && (this.washed || this.stormT > STORM.washAt)
    p.update(dt, t)
    // Her rain, falling through the paint.
    const r = this.rain
    if (r) {
      const was = r.t
      r.t += dt / 1.3
      this.painting.stroke({ az: r.at.az, el: 30 - was * 30 }, { az: r.at.az, el: 30 - r.t * 30 }, 'water', { r: 5, soft: 0.7, flow: 0.5 })
      for (let i = 0; i < 2; i++) this.drops.emit(p.root.position.x + (Math.random() - 0.5) * 0.8, p.root.position.y - 0.35, p.root.position.z, 0, -1.5, 0, 0.6, 0.07, 6)
      if (r.t >= 1) this.rain = null
    }
  }

  private stepAnimals(dt: number, t: number, eye: Vector3) {
    this.animals.forEach((a, i) => {
      if (!a.live) return
      const edge = Math.max(2, this.wide - (a.puff.kind === 'whale' ? 13 : 10))
      a.at.az += a.drift * dt
      if (Math.abs(a.at.az) > edge) {
        a.at.az = clamp(a.at.az, -edge, edge)
        a.drift = -Math.sign(a.at.az) * Math.abs(a.drift)
      }
      // They give each other room.
      for (const b of this.animals) {
        if (b === a || !b.live) continue
        const dx = a.at.az - b.at.az
        const dy = a.at.el - b.at.el
        const d = Math.hypot(dx, dy) || 1
        if (d < 7 + 1.6 * (a.puff.size + b.puff.size)) {
          a.at.az += (dx / d) * dt * 2.6
          a.at.el = clamp(a.at.el + (dy / d || 0.3) * dt * 1.6, 5, 19)
        }
      }
      // The lens stretches the edges. Keep ears and spray below the top and
      // let the animals float clear of the sun when it is time to pull it down.
      const cos = Math.cos(a.at.az * Math.PI / 180)
      a.at.el = Math.min(a.at.el, 15 * cos)
      if (this.at === 'stars' && !this.sunset && Math.abs(a.at.az - SUN.az) < 12) {
        a.at.el += (Math.min(a.at.el, 4) - a.at.el) * damp(dt, 3)
      }
      const s = { az: a.at.az, el: a.at.el + Math.sin(t * 0.8 + i * 2) * 0.5 }
      a.puff.root.position.copy(dirOf(s, v)).multiplyScalar(CLOUD_D + i * 0.7).add(eye)
      a.puff.faceTo(eye)
      // The paint round them soaks in.
      if ((Math.floor(t * 4) + i) % 5 === 0) {
        const c = this.painting.at(s)
        a.puff.goal.setRGB(c.rgb[0] / 255, c.rgb[1] / 255, c.rgb[2] / 255, SRGBColorSpace).lerp(WHITE, 1 - 0.55 * c.cover * clamp((t - a.born) / 6))
        if (this.sunset) a.puff.goal.lerp(NIGHTY, 0.35 * this.sky.night)
      }
      // Now and then one opens its mouth for a fry.
      if (t > a.next) a.next = t + 9 + Math.random() * 9
      a.puff.gape = a.next - t < 1.6 ? 0.8 : 0
      a.puff.update(dt, t)
    })
  }

  private stepTrail(dt: number, eye: Vector3) {
    const g = this.gather
    if (g) {
      g.t += dt / 0.42
      if (g.t >= 1) {
        this.gather = null
        this.trailAt = []
      }
    }
    this.trailAt.forEach((p, i) => {
      const k = g ? clamp(g.t) ** 2 : 0
      const s = { az: p.s.az + ((g?.at.az ?? 0) - p.s.az) * k, el: p.s.el + ((g?.at.el ?? 0) - p.s.el) * k }
      const age = clamp((this.time - p.t) / 0.25)
      const r = (0.95 + ((i * 7) % 5) * 0.16) * (1 - (1 - age) ** 3) * Math.min(1, 0.55 + this.spread / 5)
      this.trail.setMatrixAt(i, m4.makeScale(r, r * 0.9, r).setPosition(dirOf(s, v).multiplyScalar(CLOUD_D).add(eye)))
    })
    this.trail.count = this.trailAt.length
    this.trail.instanceMatrix.needsUpdate = true
  }

  private stepStars(t: number, eye: Vector3) {
    this.stars.forEach((s, i) => {
      const age = clamp((t - s.t) / 0.45)
      const pop = age < 1 ? 1 + Math.sin(age * Math.PI) * 0.9 : 1
      const r = 7.4 * s.r * age * pop * (0.86 + 0.14 * Math.sin(t * 2.4 + i * 1.9))
      q.copy(this.rig.camera.quaternion).multiply(q2.setFromAxisAngle(v2.set(0, 0, 1), (i % 5) * 0.25 + Math.sin(t * 0.6 + i) * 0.12))
      this.starMesh.setMatrixAt(i, m4.compose(dirOf(s.s, v).multiplyScalar(STAR_D).add(eye), q, v2.setScalar(Math.max(0.001, r))))
    })
    this.starMesh.count = this.stars.length
    this.starMesh.instanceMatrix.needsUpdate = true
  }

  // ---------------------------------------------------------------- tap targets, hints

  protected anchorAt(id: string): AnchorSpot | null {
    if (id.startsWith('dip:')) {
      const d = id.slice(4) as Dip
      const g = this.t3.glasses[d]
      if (!g.visible) return null
      const fresh = this.at === 'juices' || this.at === 'clouds' ? !this.used.has(d) && d !== 'mango' && (d !== 'lime' || this.used.has('pea')) : !this.used.has(d)
      const lime = d === 'lime' && this.blue && this.painting.turned < 4
      const invite = lime || (fresh && (this.at !== 'clouds' || d === 'coconut'))
      return {
        at: g.getWorldPosition(new Vector3()).add(v.set(0, 0.22 * this.glassScale, 0)),
        r: 0.26 * this.glassScale, prio: 3, max: 104,
        glow: !!invite && !this.finger && this.time - this.lastTouch > (lime ? 1 : 4) && this.dip !== d,
      }
    }
    // (Her finger is busy: nothing gets in its way.)
    if (this.finger?.mode === 'paint') return null
    if (id === 'pui') return { at: this.pui.root.position.clone(), r: 0.55 * this.pui.size, prio: 2, max: 170 }
    if (id === 'sun') return this.at === 'stars' && !this.sunset ? { at: this.sky.sunAt(new Vector3()), r: 46, prio: 2, max: 170, glow: this.time - this.lastTouch > 4 } : null
    if (id === 'pizza') return { at: this.t3.pizza.root.getWorldPosition(new Vector3()).add(v.set(0, 0.1, 0)), r: 0.34, prio: 1, max: 130 }
    if (id === 'fries') return { at: this.t3.fries.getWorldPosition(new Vector3()).add(v.set(0, 0.3, 0)), r: 0.24, prio: 1, max: 120 }
    if (id === 'boat') return { at: this.t3.boat.position.clone().setY(SEA_Y + 3), r: 8, prio: 0, max: 80 }
    if (id.startsWith('cloud:')) {
      const a = this.animals[Number(id.slice(6))]
      // (With coconut milk on the fry she can paint right over them; a tap still feeds one.)
      return a?.live ? { at: a.puff.root.position.clone(), r: 0.62 * a.puff.size, prio: 1, max: 150 } : null
    }
    if (id.startsWith('family:')) {
      const c = this.riders[id.slice(7) as Who]
      return c ? { at: c.root.getWorldPosition(new Vector3()).add(v.set(0, c.height * 0.55, 0)), r: c.height * 0.27, max: 120 } : null
    }
    return null
  }

  private stuck() {
    if (this.finger || this.open || this.ended) return
    if (this.time - Math.max(this.lastTouch, this.since + 5) < STUCK_S || this.time - this.lastStuck < STUCK_EVERY || this.stuckN >= 3) return
    const l = this.at === 'hill' ? (this.sneezed ? L.hill.sky : L.hill.paint) : this.at === 'juices' ? L.hill.hint.glass : this.at === 'clouds' ? L.hill.coconut : this.sunset ? L.hill.stars : L.hill.sun
    this.lastStuck = this.time
    this.stuckN++
    if (spendHint(l)) this.events.say(l)
  }

  protected hintAt(): Vector3 | null {
    if (this.finger || this.open || this.ended) return null
    // Demonstrate the gesture from the actual glass to the sky. The hand animates
    // independently of the brush: watching never paints for her.
    const k = clamp(((this.time - this.lastTouch - 7) % 3.2 - 0.55) / 1.7)
    const eye = this.rig.camera.position
    if (this.at === 'stars' && !this.sunset) {
      return dirOf({ az: SUN.az, el: this.sky.sunEl * (1 - k) }, new Vector3()).multiplyScalar(30).add(eye)
    }
    const tryLime = this.at === 'juices' && this.blue && this.painting.turned < 4
    const d = this.at === 'clouds' ? 'coconut' : tryLime ? 'lime' : this.dip === 'lime' && !this.blue ? 'pea' : this.dip
    const start = this.t3.glasses[d].getWorldPosition(new Vector3()).sub(eye)
    start.y += 0.32
    const target = this.at === 'hill' && !this.sneezed
      ? this.pui.root.position.clone().sub(eye).normalize()
      : dirOf(d === 'lime' && this.blue ? this.blue : { az: (k - 0.65) * this.wide, el: 12 + 4 * Math.sin(k * Math.PI) })
    return start.normalize().lerp(target, k).multiplyScalar(6).add(eye)
  }

  dispose() {
    this.unwatch()
    this.hushRain?.()
    super.dispose()
  }

  qa() {
    const mood = this.sky.mood
    return {
      leg: 'hill',
      section: this.at,
      dip: this.dip,
      painted: Math.round(this.painted),
      cover: +mood.cover.toFixed(2),
      storm: +this.sky.storm.toFixed(2),
      pui: { washed: this.washed, paint: +this.puiPaint.toFixed(2), sneezed: this.sneezed },
      animals: this.animals.filter((a) => a.live).map((a) => a.puff.kind),
      sun: +this.sky.sunEl.toFixed(1),
      night: +this.sky.night.toFixed(2),
      stars: this.starN,
      eaten: this.eaten,
      ready: this.open,
      ended: this.ended,
      touches: this.touches,
    }
  }
}
const q2 = new Quaternion()
const NIGHTY = new Color('#8F8AD8')
