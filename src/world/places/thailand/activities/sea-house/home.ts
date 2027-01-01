// The sea house, all of it in one world: she walks up the jetty to an old house on stilts where Mom and Dad are waiting,
// fixes it with her own hands (jobs.ts), moves in, and lives there.
//   roam       she walks anywhere, swims, and every single thing answers a tap (the roof lifts off when she's inside)
//   a job      a close-up: porch, roof, paint, windows, and the party lights last
//   fridge     its doors swing open: eat, and meet who lives in the freezer
//   coffee     hold a button to pour, layer on layer; drink it (zoomies!) or take it to Dad (Dad zoomies!)
//   decorate   tap a thing for its next look, slide it where she wants it, open the moving box
//   wardrobe   her wardrobe in the bedroom: dress up (closet.ts)
//   garden     the bed on the island: sow, water, pull (garden.ts)
//   fishing    on the edge of the jetty with her rod: snacks, the sea animals, the big one (fishing.ts)
//   party      the lights are on, friends come, and she sets off the fireworks
// Everything she makes is saved by the screen (`save`).
import { Color, Group, Mesh, MeshBasicMaterial, type MeshToonMaterial, PlaneGeometry, Plane, Raycaster, SphereGeometry, Vector3, type CanvasTexture, type Object3D, type WebGLRenderer } from 'three'
import { clamp, sounds, wobble, type Line } from '../../../../../sdk'
import type { AnchorInfo } from '../../../../engine3d/Anchors'
import type { Roam, Shot } from '../../../../engine3d/camera'
import { Bag } from '../../../../engine3d/dispose'
import { Flights } from '../../../../engine3d/drag'
import { Floaters } from '../../../../engine3d/floaters'
import { WIND } from '../../../../engine3d/foliage'
import { setGlow } from '../../../../engine3d/glow'
import { TapMarker } from '../../../../engine3d/marker'
import { NavGrid } from '../../../../engine3d/nav'
import { Particles } from '../../../../engine3d/particles'
import { snapPhoto } from '../../../../engine3d/photo'
import { PAL, toon } from '../../../../engine3d/toon'
import { knobs } from '../../../../kit/knobs'
import type { Avatar } from '../../characters/avatar'
import type { Style } from '../../characters/style'
import { L } from '../../lines'
import { Stage, type AnchorSpot, type LegEvents } from '../../trip/legs/stage'
import { Walker, type Link } from '../../trip/walk'
import { turtle } from '../hub/map/toys'
import type { DoorPhoto } from '../hub/wardrobe/door'
import type { DrawerId } from '../hub/wardrobe/furniture'
import { WARDROBE_ANCHORS } from '../hub/wardrobe/plugin'
import { Fish } from '../samet-trip/jetski/critters'
import { familyIslander, Islander, makeGeckos } from '../samet-trip/story/islander'
import { Closet } from './closet'
import { makePiece, treasure, type Piece } from './furniture'
import { buildHouse, glassShape, outline, type House } from './house'
import { DeckWork, haloMat, lightBulb, LightsWork, PaintWork, parkPots, RoofWork, WindowWork, workLine, type Ctx, type Work } from './jobs'
import { Fishing, NEW_FISHING, type FishingSave } from './fishing'
import { Garden, NEW_GARDEN, type GardenSave } from './garden'
import { buildKitchen, COFFEE_C, FOODS, GLASS_H, LAYERS, MILK_C, type Food, type Kitchen } from './kitchen'
import { K, PAINTS, RAINBOW } from './kit'
import { BED_Y, BENCH, BENCH_AT, BOARD, BOARD_AT, BOXED, BULBS, COFFEE, COFFEE_AT, COUNTER, DAD_SEAT, DIVE_AT, DIVIDER, DOOR, FISH_AT, FISH_BOARD, FISH_DECK, FISH_POSTS, FISH_SEAT, FRIDGE, FRIDGE_AT, FRONT_Z, HAMMOCK, HAMMOCK_AT, ARCH, BALL, BASKET_AT, BURROW, CAN_AT, FENCE, GARDEN, GARDEN_AT, HELPERS, ISLET, ISLET_FLOORS, LANDING, LANTERN, PACKETS, PALMS, PARASOL, PLOTS, SANDCASTLE, SEA_PETS, SEEDS, SNACKS, STOOLS, TUB, frontOf, ITEM_IDS, ITEMS, JETTY, JOBS, KITCHEN, LADDER, LADDER_DECK, LADDER_SEA, MOM_SEAT, MOVING_BOX, PORCH, RADIO, ROOM, SEA_Y, SHELLS, SHOWER, SHOWER_AT, SIDE, SINK, SLIDE_OUT, START, SWIM, SWIM_Y, TINS, WALL_H, ZOOM_LOOP, WARDROBE, WARDROBE_BODY, WARDROBE_FLOOR, type ItemId, type Job, type XZ } from './layout'
import { canvas, drawShow, SHOWS, texture } from './paint'
import { bigBulb, hammer, paintRoller, sponge } from './tools'
import { bedAt, buildScenery, type Scenery } from './scenery'
import { lagoonBed, radioBeat, sfx } from './sounds'

const { P, merge, solid } = K
const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const UP = V(0, 1, 0)
const plane = new Plane()

const FILE = 'src/world/places/thailand/activities/sea-house/home.ts'
/** How living there feels (?feel=1). */
export const LIFE = knobs('seaHouseLife', 'At the sea house', FILE, {
  walk: { value: 1.5, min: 1, max: 2.2, step: 0.05, label: 'Walk outside', note: 'times her usual walk, on the porch, the jetty and the island', main: true },
  swim: { value: 1.15, min: 0.5, max: 2, step: 0.05, label: 'Swim speed', note: 'times her walk', main: true },
  pour: { value: 0.2, min: 0.05, max: 0.6, step: 0.01, label: 'Pour speed', unit: 'glass/s', note: 'how fast the glass fills while she holds', main: true },
  zoom: { value: 2.3, min: 1.2, max: 3, step: 0.1, label: 'Coffee zoomies', note: 'times her walk, after a coffee', main: true },
  splash: { value: 1, min: 0.3, max: 2, step: 0.1, label: 'Cannonball', note: 'how big the splash is' },
}, { sections: ['home', 'coffee', 'swim', 'arrive'] })

export type Mode = 'roam' | Job | 'lights' | 'fridge' | 'coffee' | 'decorate' | 'wardrobe' | 'garden' | 'fishing' | 'party'
/** Everything she's done to the house. */
export interface HomeSave {
  fixed: Job[]
  paint: string | null
  color: string
  wall: number
  floor: number
  kitchen: number
  /** Where she put each thing and its look. */
  items: Partial<Record<ItemId, [x: number, z: number, look: number]>>
  /** How many surprises are out of the moving box. */
  out: number
  shells: string[]
  party: boolean
  /** What grows in the garden on the island. */
  garden: GardenSave
  /** Who she's met fishing off the jetty. */
  fishing: FishingSave
  /** The room its furniture stands in: 2 since it grew (without it: the old, smaller one; SeaHouse.tsx moves it out). */
  room?: 2
}
export const NEW_HOME: HomeSave = { fixed: [], paint: null, color: PAINTS[0], wall: 0, floor: 0, kitchen: 0, items: {}, out: 0, shells: [], party: false, garden: NEW_GARDEN, fishing: NEW_FISHING, room: 2 }

export interface HomeEvents extends LegEvents {
  save(patch: Partial<HomeSave>): void
  mode(m: Mode): void
  /** The screen goes dark for a nap (true) and bright again. */
  sleep(on: boolean): void
  /** She changed her look at her wardrobe. */
  look(s: Style): void
  /** The pictures on its door changed. */
  photos(l: DoorPhoto[]): void
  /** The drawer that's out (null: none). */
  drawer(d: DrawerId | null): void
  /** The party's over: the stamp. */
  over(): void
}
export interface HomeStart {
  save: HomeSave
  mode: Mode
  at: 'jetty' | 'porch' | 'home' | 'sea' | 'islet'
  /** She has only just got here: Mom and Dad show her the house. */
  intro: boolean
  /** Fishing opens with the paddling pool full: the big one is next. */
  big?: boolean
  /** The pictures on her wardrobe's door, and the drawer a link pulls out. */
  door?: DoorPhoto[]
  drawer?: DrawerId | null
}

/** How high she sits on her fishing cushion. */
const FISH_SIT = 0.12
/** Her fireworks, then the stamp. */
const SHOW_SHOTS = 6

/** The lagoon's dolphin: a round pink-bellied one with a smile (nose toward +z). */
function dolphin(bag: Bag) {
  const c = '#7FA9E0'
  const g = solid(
    merge([
      P.sphere(0.3, c, { scale: [0.88, 0.9, 1.9] }, 22),
      P.sphere(0.27, '#FFE3EC', { at: [0, -0.07, 0.07], scale: [0.86, 0.86, 1.75] }, 20),
      P.sphere(0.2, c, { at: [0, 0.03, -0.5], scale: [0.7, 0.75, 1.8] }, 16),
      P.sphere(0.21, c, { at: [0, 0.07, 0.42], scale: [0.98, 0.9, 1] }, 18),
      P.capsule(0.06, 0.15, c, { at: [0, 0.0, 0.67], rot: [Math.PI / 2, 0, 0], scale: [1.35, 1, 0.8] }),
      P.capsule(0.05, 0.13, '#FFE3EC', { at: [0, -0.045, 0.655], rot: [Math.PI / 2, 0, 0], scale: [1.3, 1, 0.7] }),
      P.prism([[-0.16, 0], [0.12, 0], [-0.14, 0.27], [-0.2, 0.27]], 0.05, c, { at: [0, 0.22, -0.08], rot: [0, -Math.PI / 2, 0] }),
      ...[-1, 1].flatMap((s) => [
        P.sphere(0.13, c, { at: [s * 0.3, -0.12, 0.16], scale: [1.35, 0.28, 0.7], rot: [0, s * 0.5, s * -0.5] }, 10),
        P.sphere(0.15, c, { at: [s * 0.16, 0.03, -0.92], scale: [1.35, 0.24, 0.75], rot: [0, s * 0.55, 0] }, 10),
        P.sphere(0.036, '#2B2330', { at: [s * 0.186, 0.1, 0.5] }, 10),
        P.sphere(0.013, '#FFFFFF', { at: [s * 0.207, 0.117, 0.52] }, 6),
        P.sphere(0.045, '#FF9CC3', { at: [s * 0.185, 0.015, 0.49], scale: [0.4, 0.7, 1] }, 8),
      ]),
    ]),
    bag,
  )
  const root = new Group()
  root.add(g)
  root.scale.setScalar(1.35)
  root.userData.pick = 'dolphin'
  return root
}

const roam = (yaw: number, lo: number, hi: number): Roam => ({ yaw: [-yaw, yaw], pitch: [lo, hi], zoom: [0.6, 1.5] })
const IDS: [string, string][] = [
  ['family:kaylee', 'You'], ['family:ji', 'Mom'], ['family:nick', 'Dad'], ['tuk', 'Tuk'], ['kae', 'Kae'],
  ...JOBS.map((j): [string, string] => [`job:${j}`, { deck: 'Fix the porch', roof: 'Fix the roof', paint: 'Paint the house', windows: 'Wash the windows' }[j]]),
  ['job:lights', 'Turn on the party lights'],
  ['door', 'Front door'], ['board', 'Diving board'], ['ladder', 'Ladder'], ['radio', 'Radio'], ['shower', 'Shower'], ['hammock', 'Hammock'], ['boat', 'Boat'],
  ['fridge', 'Fridge'], ['coffee', 'Coffee machine'], ['sink', 'Sink'], ['box', 'Moving box'], ['wardrobe', 'Your wardrobe'], ['penguin', 'Penguin in the freezer'], ['fridge:low', 'Fridge door'], ['fridge:top', 'Freezer door'],
  ...FOODS.map((f): [string, string] => [`food:${f.id}`, f.id]),
  ['btn:coffee', 'Coffee button'], ['btn:milk', 'Pink milk button'], ['glass', 'Your glass'],
  ...ITEM_IDS.filter((i) => i !== 'rug').map((i): [string, string] => [`item:${i}`, i]),
  ...SHELLS.map((s, i): [string, string] => [`shell:${i}`, `Treasure: ${s.kind}`]),
  ['dolphin', 'Dolphin'], ['turtle', 'Sea turtle'],
  ['garden', 'The garden'], ['can', 'Watering can'], ['basket', 'Flower basket'], ['bunny', 'Bunny'],
  ...SEEDS.map((s): [string, string] => [`seed:${s}`, `${s} seeds`]),
  ...PLOTS.map((_, i): [string, string] => [`plot:${i}`, 'Garden plant']),
  ['fishing', 'Go fishing'], ['tub', 'Paddling pool'], ['bigfish', 'Something very big'], ['fishboard', 'Board of fish'], ['cup', 'Golden fish'],
  ...SNACKS.map((s): [string, string] => [`snack:${s}`, `Snack: ${s}`]),
  ...SEA_PETS.map((s): [string, string] => [`fish:${s}`, { clown: 'Clownfish', puffer: 'Pufferfish', parrot: 'Parrotfish', octopus: 'Octopus', ray: 'Stingray', crab: 'Crab in a boot', seahorse: 'Seahorse', unicorn: 'Unicorn fish' }[s]]),
  ['work:plank', 'New plank'], ['nail:0', 'Nail'], ['nail:1', 'Nail'],
  ...[0, 1, 2, 3, 4].map((i): [string, string] => [`glass:${i}`, 'Colored glass']),
  ...PAINTS.map((_, i): [string, string] => [`pot:${i}`, 'Paint pot']),
  ...Array.from({ length: BULBS }, (_, i): [string, string] => [`bulb:${i}`, 'Light bulb']),
]
export const HOME_ANCHORS: AnchorInfo[] = [...IDS.map(([id, label]): AnchorInfo => ({ id, label, kind: id.startsWith('family') ? 'family' : 'thing' })), ...WARDROBE_ANCHORS]

/** Where the tool of each job floats. */
const TOOL_AT: Record<Job | 'lights', [number, number, number]> = { deck: [2.2, 0.95, 4.0], roof: [0, 3.95, 2.2], paint: [-1.6, 1.3, 2.8], windows: [3.4, 1.55, 2.6], lights: [0.3, 2.05, 5.6] }

export class SeaHome extends Stage {
  private s: HomeSave
  private house: House
  private sea: Scenery
  private garden: Garden
  private fishing: Fishing
  private kitchen: Kitchen
  private kitchenBag: Bag
  private closet: Closet
  /** 1: the low wall beside her open wardrobe is out of the way. */
  private dressK = 0
  private k: Avatar
  private mom: Islander
  private dad: Islander
  private guests: Islander[] = []
  private nav: NavGrid
  private walker: Walker
  override get collisions() { return this.nav.collisions }
  private marker: TapMarker
  private stars: Floaters
  private drops: Floaters
  private rockets: Floaters
  private foam: Particles
  private flights = new Flights()
  private root = new Group()
  private ray = new Raycaster()
  mode: Mode = 'roam'
  private work: Work | null = null
  private tools = {} as Record<Job | 'lights', Group>
  private pieces = new Map<ItemId, Piece>()
  private tv: CanvasTexture
  private tvArt: CanvasRenderingContext2D
  private show = -1
  private tvT = 0
  private box: Group
  /** The moving box still stands there (out of sight while her wardrobe is open). */
  private boxed = false
  private boxT = 1
  private openK = 0
  private beats: { at: number; run: () => void }[] = []
  private duskGoal = 0
  private duskK = 0
  private ring: Group
  /** The treasures' paint while they lie on the bed. */
  private shine: MeshToonMaterial
  private under: { i: number; back: boolean } | null = null
  private shells: Group[]
  private boardT = 1
  private doorK = 0
  private doors = { low: 0, lowGoal: 0, top: 0, topGoal: 0 }
  private eaten = new Set<Food>()
  private popT = new Map<Object3D, number>()
  private pour: { which: 'coffee' | 'milk' | null; layers: { c: 'coffee' | 'milk'; h: number }[]; over: number } = { which: null, layers: [], over: 0 }
  /** The glass in her hand (or Dad's). */
  private carry: Group | null = null
  private zoom = 0
  private dadZoom = -1
  private jobBag: Bag
  private dadPath: XZ[] = []
  /** Dad and Mom on their way to her fishing spot, standing there, or going back to sit (null: on their bench). */
  private helping: { g: Islander; path: XZ[]; speed: number; wait: number; seat: XZ | null }[] | null = null
  private wash = 0
  private washT = 0
  private radio = { on: false, t: 0, beat: 0 }
  private lamp = false
  private asleep = false
  private bounces = 0
  private onItem: ItemId | null = null
  private swingT = 0
  private inHammock = false
  /** The close-up job she's in (null: none), and whether its work is all done. */
  private job: { done: boolean } | null = null
  /** Each piece of furniture owns its shapes, so a new look lets the old one go. */
  private pieceBags = new Map<ItemId, Bag>()
  private boatT = 1
  private fish: Fish
  private fishAt = 3
  private feed = 0
  private dol: { g: Group; t: number; x: number; z: number; dir: number; next: number }
  private tur: { t: ReturnType<typeof turtle>; spin: number }
  private hold: { id: ItemId; off: Vector3; moved: boolean; from: [number, number]; ok: [number, number]; x: number; y: number } | null = null
  private pan: { x: number; from: number } | null = null
  private panX = 0
  private party = { shots: 0, t: 0, done: false }
  private introT = -1
  private said = new Map<string, number>()
  private turn = { mom: 0, dad: 0, dive: 0 }
  private discoDots: Mesh[] = []
  private isTall = false
  private splashes = 0
  private wrote = 0
  private clear = 0.68

  constructor(renderer: WebGLRenderer, private hev: HomeEvents, start: HomeStart) {
    super(renderer, hev, 'andaman')
    const { scene, bag } = this
    this.s = { ...NEW_HOME, ...start.save, fixed: [...start.save.fixed], items: { ...start.save.items }, shells: [...start.save.shells] }
    this.rig.fov = 32
    this.rig.camera.far = 900
    scene.add(this.root)
    scene.userData.sunReach = { at: V(0, 0, 1), r: 15 }
    this.sea = buildScenery(scene, bag, this.lights)
    const has = (j: Job) => this.s.fixed.includes(j)
    this.house = buildHouse(bag, { paint: this.s.paint, wall: this.s.wall, floor: this.s.floor, clean: has('windows') })
    this.root.add(this.sea.root, this.house.root)
    if (has('deck')) this.house.planks.forEach((p) => (p.visible = true))
    if (has('roof')) this.house.shapes.forEach((p) => (p.visible = true))
    if (has('paint')) {
      this.house.sidePaint(this.s.color)
      if (!this.s.paint) for (let y = 0.1; y < WALL_H; y += 0.2) this.house.paint.roll(ROOM[0] - 0.15, y, ROOM[1] + 0.15, y, 0.3, this.s.color)
    }
    parkPots(this.sea)
    this.kitchenBag = bag.add(new Bag())
    this.kitchen = buildKitchen(this.kitchenBag, this.s.kitchen)
    this.root.add(this.kitchen.root)
    const tv = canvas(160, 120)
    this.tvArt = tv.g
    drawShow(tv.g, -1, 0)
    this.tv = texture(tv.c, bag)
    for (const id of ITEM_IDS) if (!BOXED.includes(id) || BOXED.indexOf(id) < this.s.out) this.make(id)
    this.box = this.makeBox()
    this.root.add(this.box)
    this.makeWay()

    // ---------------------------------------------------------------- the things that fly
    const five = P.prism(outline('star', 1), 0.3, '#FFFFFF')
    five.deleteAttribute('grain')
    five.deleteAttribute('color')
    const ball = new SphereGeometry(1, 8, 6)
    this.stars = new Floaters(five, ['#FFE08A', '#FF9CC3', '#FFFFFF', '#C7B5FF', '#8FE3C8'], 160, bag, 1.2, 1.4)
    this.drops = new Floaters(ball, [...RAINBOW.slice(0, 1), '#C7B5FF', '#8FE3C8', '#FFE08A', '#8FD0FF', '#FF9CC3', '#F4FCFF'], 260, bag, 6, 0.4)
    this.rockets = new Floaters(ball.clone(), RAINBOW, 500, bag, 1.6, 1.1)
    this.foam = new Particles({ kind: 'foam', count: 90, opacity: 0.8 }, bag)
    this.root.add(this.stars.mesh, this.drops.mesh, this.rockets.mesh, this.foam.mesh)
    for (const m of [this.stars.mesh, this.drops.mesh, this.rockets.mesh, this.foam.mesh]) m.userData.castShadow = false
    this.marker = new TapMarker(bag)
    this.root.add(this.marker.root)

    // ---------------------------------------------------------------- who's here
    this.jobBag = bag.add(new Bag())
    this.k = this.makeFamily([]).kaylee
    this.mom = familyIslander('ji', bag)
    this.dad = familyIslander('nick', bag)
    this.seatFolks()
    this.root.add(this.k.root, this.mom.root, this.dad.root)
    this.closet = new Closet({
      bag, scene, k: this.k, rig: this.rig,
      size: () => ({ w: this.w, h: this.h }),
      say: (l) => this.hev.say(l),
      snapCamera: () => this.rig.setShot(this.shot(), true),
      snap: (cam, size) => snapPhoto(this.renderer, this.scene, cam, size),
      place: (x, z, face) => {
        this.onItem = null
        this.inHammock = false
        this.k.standPoint = null
        this.k.setPose('stand')
        this.onDeck(x, z, face)
        this.walker.stop()
      },
      walk: (to, then) => {
        const p = this.k.standPoint ?? this.k.position
        if (this.walker.floor.id === 'deck' && !this.nav.path([p.x, p.z], to)) return false
        this.rise(() => this.walker.goTo('deck', to, then))
        return true
      },
      state: (open, drawer) => this.dressing(open, drawer),
      look: (s) => this.hev.look(s),
      photos: (l) => this.hev.photos(l),
      poked: () => {
        this.jiggle(this.closet.root)
        sfx.latch()
      },
    }, start.door ?? [])
    this.garden = new Garden({
      bag, k: this.k, root: this.root, stars: this.stars, drops: this.drops, cam: this.rig.camera,
      size: () => ({ w: this.w, h: this.h }),
      say: (l) => this.hev.say(l),
      later: (s, f) => this.later(s, f),
      walk: (to) => void (this.mode === 'garden' && this.walker.goTo('deck', to, () => this.mode === 'garden' && this.k.face(0))),
      save: (garden) => this.save({ garden }),
    }, this.s.garden)
    this.fishing = new Fishing({
      bag, k: this.k, mom: this.mom, dad: this.dad, root: this.root, stars: this.stars, drops: this.drops, cam: this.rig.camera,
      size: () => ({ w: this.w, h: this.h }),
      say: (l) => this.hev.say(l),
      later: (s, f) => this.later(s, f),
      splash: (x, z, big) => this.splash(x, z, big),
      help: (come) => this.help(come),
      save: (fishing) => this.save({ fishing }),
    }, this.s.fishing)
    this.ring = new Group()
    const donut = [P.torus(0.44, 0.15, '#FF9CC3', { rot: [Math.PI / 2, 0, 0] })]
    for (let i = 0; i < 22; i++) {
      const a = i * 0.89
      const b = 0.5 + (i % 5) * 0.45
      donut.push(P.capsule(0.016, 0.05, ['#FFFFFF', '#FFE08A', '#8FD0FF', '#8FE3C8'][i % 4], { at: [Math.cos(a) * (0.44 + Math.cos(b) * 0.15), Math.sin(b) * 0.152, Math.sin(a) * (0.44 + Math.cos(b) * 0.15)], rot: [Math.PI / 2, 0, a * 3] }))
    }
    this.ring.add(solid(merge(donut), bag))
    this.ring.visible = false
    this.root.add(this.ring)
    const shine = this.shine = bag.add((toon('#ffffff', true) as MeshToonMaterial).clone())
    shine.transparent = true
    shine.opacity = 0.9
    // Its depth is taken 4 m nearer the camera (only its depth: it's drawn where it lies), so the water can't hide it.
    shine.onBeforeCompile = (sh) => {
      sh.vertexShader = sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
        vec4 nearer = projectionMatrix * vec4(mvPosition.xyz * (1.0 - 4.0 / length(mvPosition.xyz)), 1.0);
        gl_Position.z = nearer.z / nearer.w * gl_Position.w;`)
    }
    shine.customProgramCacheKey = () => 'sea-house-treasure'
    this.shells = SHELLS.map((h, i) => {
      const g = treasure(h.kind, bag)
      // Drawn over the water, not under its tint: bright little things to spot from the porch.
      g.traverse((o) => {
        if (!(o instanceof Mesh)) return
        o.material = shine
        o.renderOrder = 6
      })
      g.position.set(h.x, bedAt(h.x, h.z) + 0.02, h.z)
      g.rotation.y = (i % 3 - 1) * 0.4
      g.scale.setScalar(1.7)
      g.visible = !this.s.shells.includes(h.kind)
      const halo = new Mesh(bag.add(new PlaneGeometry(1.3, 1.3)), haloMat(bag))
      halo.rotation.x = -Math.PI / 3
      halo.position.set(0, 0.25, 0.1)
      g.add(halo)
      this.root.add(g)
      return g
    })
    this.fish = new Fish(bag, 6)
    const d = dolphin(bag)
    d.visible = false
    this.dol = { g: d, t: 1, x: -3, z: 15.5, dir: 1, next: 4 }
    const tur = turtle(bag)
    tur.root.scale.setScalar(4.2)
    this.tur = { t: tur, spin: 0 }
    this.root.add(this.fish.root, d, tur.root)

    // ---------------------------------------------------------------- where she can go
    // Grow the grid in whole rows so the house and its furniture keep the same cell boundaries.
    const cell = 0.2
    const north = ROOM[2] - Math.ceil((ROOM[2] - (ISLET.z - ISLET.rz)) / cell) * cell
    const g = new NavGrid(ISLET.x - ISLET.rx, north, PORCH[1] + 0.4, ISLET.z + ISLET.rz, cell, 0.22)
    g.carve(ROOM[0], ROOM[1], ROOM[2], ROOM[3])
    g.carve(DOOR.x - DOOR.w / 2, DOOR.x + DOOR.w / 2, 1.0, 3)
    g.carve(PORCH[0], PORCH[1], PORCH[2] + 0.18, PORCH[3])
    g.carve(SIDE[0] + 0.18, SIDE[1], SIDE[2], 3)
    g.carve(LANDING[0], JETTY[1] + 1, JETTY[2], JETTY[3])
    for (const r of ISLET_FLOORS) g.carve(...r)
    g.carve(FISH_DECK[0], FISH_DECK[1], FISH_DECK[2] - 0.6, FISH_DECK[3])
    // The walls (the doorway stays open), the rails, and what's always there.
    const [x0, x1, z0, z1] = ROOM
    const t = 0.16
    g.block(x0 - t, DOOR.x - DOOR.w / 2, z1, z1 + t)
    g.block(DOOR.x + DOOR.w / 2, x1 + t, z1, z1 + t)
    g.block(x0 - t, x1 + t, z0 - t, z0)
    g.block(x0 - t, x0, z0, z1)
    g.block(x1, x1 + t, z0, z1)
    g.block(DIVIDER.x - 0.06, DIVIDER.x + 0.06, DIVIDER.z0, DIVIDER.z1)
    g.block(WARDROBE_BODY[0], WARDROBE_BODY[1], WARDROBE_BODY[2], WARDROBE_BODY[3])
    g.block(FRIDGE.x - FRIDGE.w / 2, FRIDGE.x + FRIDGE.w / 2, ROOM[2], FRIDGE.z + FRIDGE.d / 2)
    g.block(COUNTER.x0, COUNTER.x1, ROOM[2], COUNTER.z + COUNTER.d / 2)
    g.block(PORCH[0], LADDER.x - 0.6, PORCH[3] - 0.12, PORCH[3])
    g.block(LADDER.x + 0.6, BOARD.x - 0.7, PORCH[3] - 0.12, PORCH[3])
    g.block(BOARD.x - 0.36, BOARD.x + 0.36, BOARD.z0 - 0.45, PORCH[3])
    g.blockCircle(RADIO.x, RADIO.z, 0.32)
    for (const [x, z] of [MOM_SEAT, DAD_SEAT]) g.blockCircle(x, z, 0.42)
    g.block(TINS.x - 0.25, TINS.x + TINS.dx * (TINS.cols - 1) + 0.25, TINS.z - 0.25, TINS.z + TINS.dz * (Math.ceil(PAINTS.length / TINS.cols) - 1) + 0.25)
    g.block(HAMMOCK.x - HAMMOCK.len / 2 - 0.2, HAMMOCK.x + HAMMOCK.len / 2 + 0.2, HAMMOCK.z - 0.4, HAMMOCK.z + 0.4)
    for (const [px, pz] of [...PALMS, PARASOL]) g.blockCircle(px, pz, 0.24)
    g.block(SANDCASTLE[0] - 0.72, SANDCASTLE[0] + 0.72, SANDCASTLE[1] - 0.56, SANDCASTLE[1] + 0.56)
    g.blockCircle(BALL[0], BALL[1], 0.34)
    // The garden: its bed, the shelf in front of it, the fence (open at the arch and along the front), what stands by it.
    g.block(GARDEN.x - GARDEN.w / 2 - 0.1, GARDEN.x + GARDEN.w / 2 + 0.1, GARDEN.z - GARDEN.d / 2 - 0.1, GARDEN.z + GARDEN.d / 2 + 0.1)
    g.block(GARDEN.x - (PACKETS.step * SEEDS.length) / 2 - 0.05, GARDEN.x + (PACKETS.step * SEEDS.length) / 2 + 0.05, PACKETS.z - 0.25, PACKETS.z + 0.25)
    const e = 0.06
    for (const [[ax, az], [bx, bz]] of FENCE) g.block(Math.min(ax, bx) - e, Math.max(ax, bx) + e, Math.min(az, bz) - e, Math.max(az, bz) + e)
    for (const [px, pz] of ARCH.posts) g.blockCircle(px, pz, 0.36)
    g.blockCircle(LANTERN[0], LANTERN[1], 0.14)
    g.blockCircle(CAN_AT[0], CAN_AT[1], 0.3)
    g.blockCircle(BURROW[0], BURROW[1], 0.36)
    g.blockCircle(BASKET_AT[0], BASKET_AT[1], 0.36)
    for (const [px, pz, s] of STOOLS) g.blockCircle(px, pz, 0.34 * s)
    // The fishing deck: the two posts at its corners, its board, the paddling pool, her cushion on the edge.
    g.block(FISH_BOARD.x - FISH_BOARD.w / 2 - 0.08, FISH_BOARD.x + FISH_BOARD.w / 2 + 0.08, FISH_BOARD.z - 0.12, FISH_BOARD.z + 0.12)
    for (const [x, z] of FISH_POSTS) g.blockCircle(x, z, 0.14)
    g.blockCircle(TUB.x, TUB.z, TUB.r + 0.04)
    g.block(FISH_SEAT[0] - 0.31, FISH_SEAT[0] + 0.31, FISH_SEAT[1] - 0.37, FISH_SEAT[1] + 0.09)
    this.nav = g
    this.furnish()
    bag.collisions = g.collisions
    const sn = new NavGrid(SWIM[0] - 0.4, SWIM[2] - 0.4, SWIM[1] + 0.4, SWIM[3] + 0.4, 0.25, 0.22)
    sn.carve(SWIM[0], SWIM[1], SWIM[2], SWIM[3])
    sn.commit()
    const links: Link[] = [
      { id: 'ladder', from: 'deck', at: LADDER_DECK, to: 'sea', end: LADDER_SEA, twoWay: true, cost: 4, run: (back, done) => this.climb(back, done) },
      { id: 'board', from: 'deck', at: BOARD_AT, to: 'sea', end: DIVE_AT, cost: 1, run: (_b, done) => this.dive(done) },
    ]
    this.walker = new Walker(this.k, [
      { id: 'deck', y: 0, nav: g, rects: [ROOM, PORCH, SIDE, JETTY, FISH_DECK, ...ISLET_FLOORS].map((r) => [...r] as [number, number, number, number]) },
      { id: 'sea', y: SWIM_Y, nav: sn, rects: [[...SWIM] as [number, number, number, number]], lift: (x, z) => Math.sin(this.time * 1.9 + x + z * 0.5) * 0.045 },
    ], links, 'deck')

    // ---------------------------------------------------------------- the tools of each job, floating where it's needed
    for (const j of [...JOBS, 'lights'] as const) {
      const tool = this.makeTool(j)
      tool.userData.pick = `job:${j}`
      const halo = new Mesh(bag.add(new PlaneGeometry(1.7, 1.7)), haloMat(bag))
      halo.position.z = -0.2
      tool.add(halo)
      this.root.add(tool)
      this.tools[j] = tool
    }
    const dots = bag.add(new PlaneGeometry(0.34, 0.34).rotateX(-Math.PI / 2))
    this.discoDots = Array.from({ length: 14 }, (_, i) => {
      const m = new Mesh(dots, bag.add(new MeshBasicMaterial({ color: RAINBOW[i % 6], transparent: true, opacity: 0, depthWrite: false })))
      m.position.y = 0.045
      m.renderOrder = 3
      this.root.add(m)
      return m
    })

    // ---------------------------------------------------------------- where it opens
    const spots: Record<HomeStart['at'], [string, number, number, number]> = { jetty: ['deck', START[0], START[1], 90], porch: ['deck', 0.4, 4.2, 0], home: ['deck', -0.3, 0.6, 10], sea: ['sea', 4.2, 8.7, 0], islet: ['deck', ...LANDING, -65] }
    const [f, x, z, face] = spots[start.at]
    this.walker.place(f, x, z, face)
    if (this.s.party) for (let i = 0; i < BULBS; i++) lightBulb(this.house, i, bag)
    if (start.mode === 'party') {
      for (let i = 0; i < BULBS; i++) lightBulb(this.house, i, bag)
      this.duskK = this.duskGoal = 1
    }
    bag.add({ dispose: lagoonBed() })
    this.sea.sky.set(this.duskK)
    this.openK = this.inside() || start.mode === 'wardrobe' || start.mode === 'decorate' || start.mode === 'fridge' || start.mode === 'coffee' ? 1 : 0
    this.house.open(this.openK, 0)
    if (start.mode === 'wardrobe') this.closet.openNow(start.drawer ?? null)
    else if (start.mode !== 'roam') this.go(start.mode, true, start.big)
    else if (start.intro) this.intro()
  }

  // ================================================================ little helpers

  private later(s: number, run: () => void) {
    this.beats.push({ at: this.time + s, run })
  }
  private talk(who: string, l: Line, every = 2.5) {
    if (this.time - (this.said.get(who) ?? -99) < every) return false
    this.said.set(who, this.time)
    this.hev.say(l)
    return true
  }
  private save(patch: Partial<HomeSave>) {
    Object.assign(this.s, patch)
    this.hev.save(patch)
  }
  private inside() {
    const p = this.k.position
    return this.walker?.floor.id !== 'sea' && p.x > ROOM[0] - 0.1 && p.x < ROOM[1] + 0.1 && p.z < ROOM[3] + 0.12 && p.z > ROOM[2] - 0.1
  }
  private get swimming() {
    return this.walker.floor.id === 'sea' && !this.walker.riding
  }
  private jiggle(o: Object3D) {
    this.popT.set(o, 0)
  }
  /** Up off the bed, the sofa or the hammock first (its own spot isn't on her walking grid), then `run`. */
  private rise(run: () => void) {
    const k = this.k
    const to = k.pose === 'stand' ? null : k.standPoint
    this.onItem = null
    this.inHammock = false
    if (!to) return run()
    k.standPoint = null
    k.setPose('stand')
    k.hopTo(to, 0.28, 0.18, run)
  }
  /** Mom and Dad on their bench, side by side. */
  private seatFolks() {
    this.sitDown(this.mom, MOM_SEAT)
    this.sitDown(this.dad, DAD_SEAT)
  }
  /** Dad and Mom run along the jetty to hold on behind her (the big one's on her line), or stroll back to their bench. */
  private help(come: boolean) {
    this.helping = [this.mom, this.dad].map((g, i) => {
      const seat = i ? DAD_SEAT : MOM_SEAT
      const from = this.nav.nearestFree(g.pos.x, g.pos.z) ?? BENCH_AT
      g.root.rotation.x = 0
      g.place(from[0], 0, from[1], 0)
      g.m.place(from[0], 0, from[1], 0, 'stand')
      return { g, path: this.nav.path(from, come ? HELPERS[i] : seat) ?? [], speed: come ? 3.4 : 1.9, wait: come ? i * 0.15 : i * 0.3, seat: come ? null : seat }
    })
  }
  private helpers(dt: number) {
    for (const h of this.helping ?? []) {
      if (h.g.walking) continue
      if (h.wait > 0) h.wait -= dt
      else if (h.path.length) {
        const [x, z] = h.path.shift()!
        h.g.walkTo(x, z, Math.max(0.05, Math.hypot(x - h.g.pos.x, z - h.g.pos.z) / h.speed), 0, () => 0)
      } else if (h.seat) {
        this.sitDown(h.g, h.seat)
        h.seat = null
      }
    }
    if (this.helping?.every((h) => !h.path.length && !h.g.walking && !h.seat && Math.abs(h.g.pos.z - MOM_SEAT[1]) < 0.8)) this.helping = null
  }
  private sitDown(g: Islander, [x, z]: XZ) {
    g.place(x, 0, z, BENCH.face)
    g.m.place(x, BENCH.seat - 0.1 * g.m.height, z, BENCH.face, 'sit')
    g.root.rotation.z = 0
  }
  private setMode(m: Mode) {
    if (this.mode === m) return
    this.mode = m
    this.hev.mode(m)
  }

  // ================================================================ building

  /** The tool floating by a job: the very one she'll hold (the roof's is one of its pieces of glass). */
  private makeTool(j: Job | 'lights') {
    const g = new Group()
    const t = j === 'deck' ? hammer(this.bag) : j === 'roof' ? glassShape('star', 0.46, this.bag) : j === 'paint' ? paintRoller(this.bag, PAINTS[0]).root : j === 'windows' ? sponge(this.bag) : bigBulb(this.bag)
    if (j === 'deck') {
      t.rotation.z = 0.5
      t.position.set(0.2, -0.4, 0)
    } else if (j === 'roof') t.rotation.x = Math.PI / 2
    else if (j === 'paint') t.position.y = 0.32
    else if (j === 'windows') {
      t.rotation.set(0.35, -0.4, 0)
      t.scale.setScalar(1.2)
    }
    g.add(t)
    return g
  }
  private makeBox() {
    const g = new Group()
    g.position.set(MOVING_BOX.x, 0, MOVING_BOX.z)
    g.add(solid(merge([P.rbox(0.78, 0.6, 0.62, 0.03, '#D9AE7B', { at: [0, 0.31, 0] }), P.rbox(0.8, 0.02, 0.13, 0.005, '#F6E2BF', { at: [0, 0.615, 0] }), P.prism(outline('heart', 0.17), 0.02, '#FF6FA5', { at: [0, 0.32, 0.315] }), ...[-1, 1].map((s) => P.box(0.78, 0.02, 0.3, '#E5BD8C', { at: [0, 0.7, s * 0.4], rot: [s * 0.7, 0, 0] }))]), this.bag))
    g.userData.pick = 'box'
    g.visible = this.boxed = this.s.out < BOXED.length
    return g
  }
  /** Builds one piece of furniture (again) in its look, where she put it. */
  private make(id: ItemId) {
    const old = this.pieces.get(id)
    if (old) this.root.remove(old.root)
    this.pieceBags.get(id)?.dispose()
    if (!this.pieceBags.has(id)) this.pieceBags.set(id, this.bag.add(new Bag()))
    const [x, z, look] = this.placeOf(id)
    const p = makePiece(id, look, this.pieceBags.get(id)!, { tv: this.tv, shells: this.s.shells })
    p.root.position.set(x, 0.005, z)
    this.root.add(p.root)
    this.pieces.set(id, p)
    if (p.glow) (p.glow.material as MeshBasicMaterial).opacity = this.lamp ? 0.4 : 0
    return p
  }
  private placeOf(id: ItemId): [number, number, number] {
    return this.s.items[id] ?? [ITEMS[id].x, ITEMS[id].z, 0]
  }
  private foot(id: ItemId, x: number, z: number): [number, number, number, number] {
    const f = ITEMS[id]
    return [x - f.w / 2, x + f.w / 2, z - f.d / 2, z + f.d / 2]
  }
  /** The floor a thing keeps to itself while decorating: the slide's reaches to where she lands and hops off. */
  private claim(id: ItemId, x: number, z: number): [number, number, number, number] {
    const [a, b, c, d] = this.foot(id, x, z)
    return [a, b, c, id === 'slide' ? z + frontOf(id) : d]
  }
  /** The furniture's footprints go into her walking grid. */
  private furnish() {
    const rects = [...this.pieces.keys()].filter((id) => id !== 'rug').map((id) => {
      const [x, z] = this.placeOf(id)
      const [a, b, c, d] = this.foot(id, x, z)
      return [a + 0.08, b - 0.08, c + 0.08, d - 0.08] as [number, number, number, number]
    })
    if (this.boxed) rects.push([MOVING_BOX.x - 0.3, MOVING_BOX.x + 0.3, MOVING_BOX.z - 0.25, MOVING_BOX.z + 0.25])
    this.nav.setDynamic(rects)
  }

  // ================================================================ getting there

  /** Up the jetty: the whole old house, then over to Mom and Dad on their bench. */
  private intro() {
    this.introT = 0
    for (const g of [this.mom, this.dad]) g.m.lookAt(START[0], 0.8, START[1])
    this.later(0.7, () => this.walker.goTo('deck', BENCH_AT, () => {
      this.k.faceToward(BENCH.x, BENCH.z)
      this.k.setPose('wai')
      this.later(1.5, () => this.k.pose === 'wai' && this.k.setPose('stand'))
    }))
    this.later(1.0, () => this.introT >= 0 && this.hev.say(L.seaHouse.hello))
    this.later(4.6, () => {
      if (this.introT < 0) return
      this.endIntro()
      this.hev.say(L.seaHouse.start)
    })
  }
  private endIntro() {
    this.introT = -1
    if (this.k.pose === 'wai') this.k.setPose('stand')
  }

  // ================================================================ in and out of a close-up

  private ctx(): Ctx {
    // What a job left for later is its own: once she's out of its close-up, none of it may touch the next one.
    const job = { done: false }
    this.job = job
    const mine = (f: () => void) => () => {
      if (this.job === job) f()
    }
    return {
      bag: this.jobBag, keep: this.bag, house: this.house, sea: this.sea, k: this.k, root: this.root, stars: this.stars, drops: this.drops, flights: this.flights, cam: this.rig.camera,
      size: () => ({ w: this.w, h: this.h }),
      say: (l) => this.hev.say(l),
      later: (s, f) => this.later(s, mine(f)),
      walk: (to, then) => void this.walker.goTo('deck', to, then && mine(then)),
      finish: (after) => {
        job.done = true
        this.later(after, mine(() => this.fixedIt()))
      },
      dusk: (k) => (this.duskGoal = k),
      savePaint: (paint, color) => this.save({ paint, color }),
    }
  }
  /** Opens a mode (a tool, the fridge, the paintbrush button...). `now`: a link, she's there at once. */
  go(m: Mode, now = false, big = false) {
    if (this.work) {
      // Out of the close-up during the last cheer: the work is done, so it counts.
      if (this.job?.done) {
        const party = this.work.id === 'lights'
        this.fixedIt()
        if (party || m === 'roam') return
      } else this.leaveWork()
    }
    this.introT = -1
    this.letGo()
    this.lastTouch = this.time
    if (m === 'roam') {
      this.toRoam()
      return
    }
    // Something to do with her hands: the coffee wears off, and Dad is back on the bench, off the porch.
    this.zoom = 0
    this.wash = 0
    // (Her hands are needed: she drinks up the coffee she was carrying, and the glass goes back to the machine.)
    if (this.carry && m !== 'fridge' && m !== 'decorate') {
      if (m !== 'coffee') sfx.slurp()
      this.dropGlass()
    }
    if (this.dadZoom >= 0 && m !== 'fridge' && m !== 'coffee' && m !== 'decorate') {
      this.dadZoom = -1
      this.sitDown(this.dad, DAD_SEAT)
    }
    if (m !== 'fridge' && m !== 'coffee' && m !== 'wardrobe' && m !== 'garden' && m !== 'fishing') {
      this.onItem = null
      this.inHammock = false
      if (this.k.pose !== 'stand') this.k.setPose('stand')
    }
    if (m === 'deck' || m === 'roof' || m === 'paint' || m === 'windows' || m === 'lights') {
      // (From the sea, the room or the side deck she's on the porch at once: the jobs only walk her along it.)
      const { x, z } = this.k.position
      if (this.walker.floor.id === 'sea' || z < FRONT_Z || x < ROOM[0] || x > ROOM[1] || this.k.busy || now) this.onDeck(0.2, 3.6, 0)
      this.walker.stop()
      const c = this.ctx()
      this.work = m === 'deck' ? new DeckWork(c) : m === 'roof' ? new RoofWork(c) : m === 'paint' ? new PaintWork(c, this.s.color, this.s.fixed.includes('paint')) : m === 'windows' ? new WindowWork(c) : new LightsWork(c)
      if (!(m === 'paint' && this.s.fixed.includes('paint'))) this.hev.say(workLine(m))
      sfx.whoosh()
    } else if (m === 'fridge') {
      const at = () => {
        this.k.face(-1.15)
        this.doors.lowGoal = 1
        sfx.fridge()
        this.setMode('fridge')
      }
      if (now) {
        this.walker.place('deck', FRIDGE_AT[0], FRIDGE_AT[1], -65)
        at()
      } else this.rise(() => this.walker.goTo('deck', FRIDGE_AT, at))
      return
    } else if (m === 'coffee') {
      const at = () => {
        this.k.face(-0.75)
        this.setMode('coffee')
        this.dropGlass()
        this.hev.say(L.seaHouse.coffee)
      }
      if (now) {
        this.walker.place('deck', COFFEE_AT[0], COFFEE_AT[1], -45)
        at()
      } else this.rise(() => this.walker.goTo('deck', COFFEE_AT, at))
      return
    } else if (m === 'wardrobe') {
      if (now) this.closet.openNow(null)
      else this.closet.walk()
      return
    } else if (m === 'decorate') {
      if (!this.inside() || now) this.onDeck(0, 1.35, 180)
      this.walker.stop()
      this.panX = this.isTall ? -2 : 0
      if (!this.said.has('decorate')) this.talk('decorate', L.seaHouse.decorate)
      sfx.whoosh()
    } else if (m === 'garden') {
      const at = () => {
        this.k.face(0)
        this.setMode('garden')
        this.garden.enter()
      }
      if (now) {
        this.walker.place('deck', GARDEN_AT[0], GARDEN_AT[1], 0)
        at()
      } else this.rise(() => this.walker.goTo('deck', GARDEN_AT, at))
      return
    } else if (m === 'fishing') {
      const seat = V(FISH_SEAT[0], FISH_SIT, FISH_SEAT[1])
      const sit = () => {
        if (this.mode !== 'fishing') return
        this.k.position.copy(seat)
        this.k.standPoint = V(FISH_AT[0], 0, FISH_AT[1])
        this.k.setPose('sit')
        this.k.face(0)
        this.fishing.enter(big)
      }
      if (now) {
        this.walker.place('deck', FISH_AT[0], FISH_AT[1], 0)
        this.setMode('fishing')
        sit()
      } else this.rise(() => this.walker.goTo('deck', FISH_AT, () => {
        this.k.face(0)
        this.setMode('fishing')
        this.k.hopTo(seat, 0.4, 0.3, sit)
      }))
      return
    } else if (m === 'party') this.startParty()
    this.setMode(m)
  }
  /** Puts her on the deck at once. A dive for a treasure she was in the middle of is called off: it's still down there. */
  private onDeck(x: number, z: number, face: number) {
    if (this.under) {
      this.dress(this.under.i, true)
      this.under = null
    }
    this.walker.place('deck', x, z, face)
  }
  /** A treasure's paint: shining through the water, or an ordinary thing in it (while she's down there with it). */
  private dress(i: number, shining: boolean) {
    const plain = toon('#ffffff', true)
    this.shells[i].traverse((o) => {
      if (o instanceof Mesh && o.material === (shining ? plain : this.shine)) o.material = shining ? this.shine : plain
    })
  }
  private toRoam() {
    if (this.mode === 'wardrobe') return this.closet.close()
    this.doors.lowGoal = this.doors.topGoal = 0
    this.pour.which = null
    if (this.mode === 'fridge' || this.mode === 'coffee') sfx.pop()
    if (this.mode === 'decorate') this.furnish()
    if (this.mode === 'garden') this.garden.leave()
    if (this.mode === 'fishing') {
      this.fishing.leave()
      this.k.standPoint = null
      this.k.setPose('stand')
      this.walker.place('deck', FISH_AT[0], FISH_AT[1], 0)
      if (this.helping) this.seatFolks()
      this.helping = null
    }
    // The dancing's over: Mom and Dad sit down again.
    if (this.mode === 'party') {
      this.seatFolks()
      for (const g of this.guests) g.root.rotation.z = 0
    }
    // (On her way from the fridge to the coffee machine, or back: she stays out, it doesn't open after all.)
    this.walker.stop()
    this.setMode('roam')
    if (!this.nav.free(this.k.position.x, this.k.position.z) && this.walker.floor.id === 'deck') {
      const p = this.nav.nearestFree(this.k.position.x, this.k.position.z)
      if (p) this.k.place(p[0], 0, p[1], 0)
    }
  }
  /** Her wardrobe's doors opened or closed, or another drawer is out. */
  private dressing(open: boolean, drawer: DrawerId | null) {
    this.hev.drawer(drawer)
    if (open) return this.setMode('wardrobe')
    this.walker.stop()
    this.setMode('roam')
    // (Walled in by her own furniture, she'd have no way out of the bedroom.)
    const { x, z } = this.k.position
    if (!this.nav.path([x, z], [0, 1.35])) this.onDeck(0, 1.35, 0)
  }
  private leaveWork() {
    this.job = null
    this.flights.clear()
    this.work?.leave()
    this.work = null
    this.jobBag.dispose()
    if (this.walker.floor.id === 'deck') this.k.position.y = 0
  }
  /** A job's done: a cheer, it's saved, and back to walking round. The fourth one brings the bulbs. */
  private fixedIt() {
    const w = this.work
    if (!w) return
    this.leaveWork()
    sfx.tada()
    this.stars.burst(this.k.position.clone().setY(1.4), 26, 2.6, 2.6, 1.2, 0.16)
    this.k.react('hop')
    if (w.id === 'lights') {
      this.go('party')
      return
    }
    if (!this.s.fixed.includes(w.id)) this.save({ fixed: [...this.s.fixed, w.id] })
    if (w.id === 'windows') this.house.blooms.forEach((b) => b.scale.setScalar(1))
    this.setMode('roam')
    for (const g of [this.mom, this.dad]) {
      g.pull('happy')
      g.m.react('hop')
    }
    const n = this.s.fixed.length
    this.later(0.5, () => {
      if (n >= JOBS.length && !this.s.party) this.hev.say(L.seaHouse.all)
      else this.hev.say(L.seaHouse.fixed[(n - 1) % L.seaHouse.fixed.length])
    })
  }

  // ================================================================ the party

  private startParty() {
    this.duskGoal = 1
    this.onDeck(0.2, 4.7, 0)
    if (!this.guests.length) {
      const { tuk, kae } = makeGeckos(this.bag)
      this.guests = [tuk, kae]
      this.root.add(tuk.root, kae.root)
    }
    const [tuk, kae] = this.guests
    tuk.place(PORCH[0], 0, 4.2, 90)
    kae.place(PORCH[0] - 0.8, 0, 4.5, 90)
    tuk.walkTo(-1.7, 4.5, 2.2, 20)
    kae.walkTo(2.0, 4.6, 2.8, -20)
    // Mom and Dad dance right behind her.
    this.mom.place(-0.75, 0, 3.6, 5)
    this.dad.place(1.05, 0, 3.6, -5)
    this.radio.on = true
    this.party = { shots: 0, t: 0, done: false }
    this.later(0.5, () => this.hev.say(L.seaHouse.party.mom))
    this.later(2.6, () => this.party.shots === 0 && this.hev.say(L.seaHouse.party.sky))
  }
  private firework(x: number, y: number) {
    this.ray.setFromCamera(this.ndc(x, y), this.rig.camera)
    plane.setFromNormalAndCoplanarPoint(V(0, 0, 1), V(0, 0, -9))
    const at = this.ray.ray.intersectPlane(plane, new Vector3())
    if (!at) return
    at.y = Math.max(6.4, Math.min(12, at.y))
    this.party.shots++
    sfx.firework()
    const c = this.party.shots % 6
    // Its tail going up, then the flower: two rings, or a heart every third one.
    for (let i = 0; i < 9; i++) this.later(i * 0.045, () => this.rockets.emit(V(at.x + Math.sin(i) * 0.05, 2.5 + ((at.y - 2.5) * i) / 9, at.z), V(0, 0.5, 0), 0.5, 0.1, 2))
    this.later(0.42, () => {
      const n = 58
      const heart = this.party.shots % 3 === 0 ? outline('heart', 1) : null
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2
        const r = i % 2 ? 1 : 0.55
        const v = heart ? V(heart[Math.floor((i / n) * heart.length)][0] * 5.4 * r, heart[Math.floor((i / n) * heart.length)][1] * 5.4 * r + 0.5, 0) : V(Math.cos(a) * 5.6 * r, Math.sin(a) * 5.6 * r + 0.6, (Math.random() - 0.5) * 2)
        this.rockets.emit(at, v, 1.5 + Math.random() * 0.5, 0.24, i % 2 ? c : (c + 2) % 6)
      }
      for (const g of [this.mom, this.dad, ...this.guests]) if (Math.random() < 0.6) g.m.react('hop')
      this.k.react('hop')
    })
    if (this.party.shots === 2) this.later(0.8, () => this.hev.say(L.seaHouse.party.kae))
    if (this.party.shots >= SHOW_SHOTS && !this.party.done) {
      this.party.done = true
      this.later(1.6, () => {
        sounds.fanfare()
        sfx.tada()
        for (let i = 0; i < 5; i++) this.later(i * 0.25, () => this.stars.burst(V(-3 + i * 1.6, 2.4, 3.6), 16, 2.4, 2, 1.4, 0.16))
        this.k.twirl()
        for (const g of [this.mom, this.dad, ...this.guests]) g.pull('happy')
      })
      this.later(4.2, () => {
        this.save({ party: true })
        this.radio.on = false
        this.hev.over()
      })
    }
  }

  // ================================================================ the sea

  private splash(x: number, z: number, big: number) {
    this.splashes++
    const n = Math.round(16 * big)
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2
      const s = (0.5 + Math.random()) * 1.5 * Math.sqrt(big)
      this.drops.emit(V(x + Math.cos(a) * 0.2, SEA_Y + 0.05, z + Math.sin(a) * 0.2), V(Math.cos(a) * s, 2.2 * Math.sqrt(big) * (0.6 + Math.random() * 0.9), Math.sin(a) * s), 0.7 + 0.4 * big, 0.09 + Math.random() * 0.1, 6)
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2
      this.foam.emit(x + Math.cos(a) * 0.3, SEA_Y + 0.03, z + Math.sin(a) * 0.3, Math.cos(a) * 1.3 * big, 0, Math.sin(a) * 1.3 * big, 0.9 + 0.3 * big, 0.5 + 0.3 * big)
    }
  }
  private climb(back: boolean, done: () => void) {
    const k = this.k
    if (back) {
      this.ring.visible = false
      sfx.paddle()
      k.face(Math.PI)
      const up = [V(LADDER.x, SWIM_Y + 0.25, LADDER.z + 0.42), V(LADDER.x, SWIM_Y + 0.85, LADDER.z + 0.38), V(LADDER.x, SWIM_Y + 1.35, LADDER.z + 0.36)]
      up.forEach((p) => k.hopTo(p, 0.24, 0.08, () => sfx.thump()))
      k.hopTo(V(LADDER_DECK[0], 0, LADDER_DECK[1]), 0.36, 0.4, () => {
        k.react('wiggle')
        this.drops.burst(V(LADDER_DECK[0], 0.8, LADDER_DECK[1]), 18, 1.6, 1.4, 0.6, 0.07, 6)
        done()
      })
    } else {
      k.hopTo(V(LADDER_SEA[0], SWIM_Y, LADDER_SEA[1]), 0.55, 0.6, () => {
        this.splash(LADDER_SEA[0], LADDER_SEA[1], 0.8)
        sfx.splash()
        done()
      })
    }
  }
  /** Up onto the diving board, a bounce, another, and a cannonball. */
  private dive(done: () => void) {
    const k = this.k
    const top = BOARD.y + 0.06
    k.face(0)
    k.hopTo(V(BOARD.x, top, BOARD.z0 + 0.1), 0.34, 0.45, () => sfx.thump())
    k.hopTo(V(BOARD.x, top, BOARD.z1 - 0.3), 0.5, 0.3, () => {
      this.boardT = 0
      sfx.board()
    })
    k.hopTo(V(BOARD.x, top, BOARD.z1 - 0.3), 0.6, 0.9, () => {
      this.boardT = 0
      sfx.board()
      k.setPose('sit')
      sfx.giggle()
    })
    k.hopTo(V(DIVE_AT[0], SWIM_Y - 0.5, DIVE_AT[1]), 0.95, 2.3, () => {
      k.setPose('stand')
      this.splash(DIVE_AT[0], DIVE_AT[1], 2.6 * LIFE.splash)
      sfx.cannonball()
      this.jumpFish(DIVE_AT[0], DIVE_AT[1])
      this.later(0.7, () => {
        if (this.dadZoom < 0) this.dad.m.react('hop')
        this.mom.m.react('hop')
        this.talk('dive', L.seaHouse.dive[this.turn.dive++ % L.seaHouse.dive.length], 6)
      })
    })
    k.hopTo(V(DIVE_AT[0], SWIM_Y, DIVE_AT[1]), 0.5, 0, done)
  }
  private jumpFish(x: number, z: number) {
    for (let i = 0; i < 3; i++) this.later(0.2 + i * 0.16, () => this.fish.jump(x + (i - 1) * 1.6, z + 1.2, Math.random() * 6, 1))
  }
  /** Down to a treasure on the bed, and back up with it. */
  private fetch(i: number) {
    const s = SHELLS[i]
    if (!this.shells[i].visible || this.under) return
    const down = () => {
      if (this.under || !this.shells[i].visible) return
      this.under = { i, back: false }
      // (She's going down to it: from here on it's an ordinary thing in the water, behind her hands.)
      this.dress(i, false)
      this.splash(s.x, s.z, 0.6)
      sfx.under()
      const k = this.k
      const at = V(s.x, bedAt(s.x, s.z) + 0.35, s.z + 0.35)
      k.hopTo(at, 1.0, 0, () => {
        sfx.shell()
        sfx.note(this.s.shells.length * 2)
        this.stars.burst(at.clone().setY(at.y + 0.6), 16, 1.2, 1.2, 1, 0.13)
        this.under = { i, back: true }
        k.hopTo(V(s.x, SWIM_Y, s.z + 0.35), 0.85, 0, () => {
          this.splash(s.x, s.z, 1)
          sfx.splash()
          this.under = null
          this.shells[i].visible = false
          this.save({ shells: [...this.s.shells, s.kind] })
          this.make('shelf')
          k.react('wiggle')
          if (this.s.shells.length === 1) this.hev.say(L.seaHouse.treasure)
          else if (this.s.shells.length === SHELLS.length) {
            sfx.tada()
            this.stars.burst(V(s.x, 0, s.z), 40, 3, 3, 1.4, 0.17)
          }
        })
      })
    }
    this.walker.goTo('sea', [clamp(s.x, SWIM[0] + 0.4, SWIM[1] - 0.4), clamp(s.z + 0.35, SWIM[2] + 0.4, SWIM[3] - 0.4)], down)
  }

  // ================================================================ living in it

  /** Where she stands to use a thing: in front of it if there's room. */
  private near(id: ItemId): XZ | null {
    const [x, z] = this.placeOf(id)
    const f = ITEMS[id]
    for (const [dx, dz] of [[0, f.d / 2 + 0.35], [f.w / 2 + 0.35, 0], [-f.w / 2 - 0.35, 0], [0, -f.d / 2 - 0.35]]) if (this.nav.free(x + dx, z + dz) && this.sameSide(x, z, x + dx, z + dz)) return [x + dx, z + dz]
    const free = this.nav.nearestFree(x, z)
    return free && this.sameSide(x, z, ...free) ? free : null
  }
  /** Can she hop from here to there without going through a wall or the kitchen's divider? */
  private sameSide(x: number, z: number, x2: number, z2: number) {
    if (x2 < ROOM[0] || x2 > ROOM[1] || z2 < ROOM[2] || z2 > ROOM[3]) return false
    if (x < DIVIDER.x === x2 < DIVIDER.x) return true
    return z + ((z2 - z) * (DIVIDER.x - x)) / (x2 - x) > DIVIDER.z1 + 0.2
  }
  private settle(id: ItemId, y: number, dz: number, pose: 'sit' | 'bounce' | 'lie', face = 0) {
    const [x, z] = this.placeOf(id)
    const k = this.k
    const stand = k.position.clone()
    k.hopTo(V(x, y, z + dz), 0.36, 0.45, () => {
      k.standPoint = stand
      k.setPose(pose)
      k.face(face)
      this.onItem = id
      sfx.boing()
      const p = this.pieces.get(id)
      if (p) this.jiggle(p.root)
    })
  }
  private use(id: ItemId) {
    const p = this.pieces.get(id)
    if (!p) return
    const k = this.k
    this.jiggle(p.root)
    const walk = (then: () => void) => {
      const to = this.near(id)
      if (!to) return this.heartsAt(this.placeOf(id), 0.9)
      this.rise(() => this.walker.goTo('deck', to, () => {
        const [x, z] = this.placeOf(id)
        k.faceToward(x, z)
        then()
      }))
    }
    switch (id) {
      case 'bed':
        if (this.asleep) return
        if (this.onItem === 'bed') {
          this.bounces++
          if (this.bounces > 4) return this.nap()
          sfx.boingAt(k.bounceHigher())
          return
        }
        this.bounces = 0
        return walk(() => this.settle('bed', 0.6, 0.25, 'bounce'))
      case 'sofa':
        if (this.onItem === 'sofa') {
          k.react('wiggle')
          sfx.boing()
          return
        }
        return walk(() => {
          this.settle('sofa', 0.6, 0.12, 'sit')
          if (this.show < 0) this.later(0.7, () => this.nextShow())
        })
      case 'beanbag':
        return walk(() => this.settle('beanbag', 0.42, 0.05, 'sit'))
      case 'tv':
        return this.nextShow()
      case 'lamp':
        this.lamp = !this.lamp
        if (p.glow) (p.glow.material as MeshBasicMaterial).opacity = this.lamp ? 0.4 : 0
        sfx.latch()
        return
      case 'tank': {
        this.feed = 3
        sfx.under()
        const [x, z] = this.placeOf('tank')
        this.stars.burst(V(x, 1.35, z), 5, 0.4, 0.3, 0.6, 0.06)
        return
      }
      case 'shelf':
        this.s.shells.forEach((_, i) => this.later(i * 0.12, () => sfx.note(i * 2)))
        if (!this.s.shells.length) sfx.creak()
        else this.stars.burst(V(...([this.placeOf('shelf')[0], 1.1, this.placeOf('shelf')[1] + 0.3] as const)), 10, 1, 1, 0.8, 0.1)
        return
      case 'teddy':
        return walk(() => {
          k.react('wiggle')
          sfx.squeak()
          this.heartsAt(this.placeOf('teddy'), 0.9)
        })
      case 'slide':
        return walk(() => this.slideDown())
      case 'gum': {
        const [x, z] = this.placeOf('gum')
        sfx.pop()
        this.drops.emit(V(x, 0.6, z + 0.25), V(0.5, 1.6, 1.4), 1.2, 0.2, Math.floor(Math.random() * 5))
        this.later(0.5, () => sfx.munch())
        return
      }
      case 'disco':
        this.radio.on = !this.radio.on
        if (this.radio.on) k.twirl()
        sfx.latch()
        return
      case 'castle':
        ;[0, 2, 4, 7].forEach((n, i) => this.later(i * 0.1, () => sfx.note(n)))
        this.heartsAt(this.placeOf('castle'), 1)
        return
      default:
        sfx.pop()
        this.heartsAt(this.placeOf(id), 0.8)
    }
  }
  private heartsAt([x, z]: readonly [number, number, ...unknown[]], y: number) {
    this.stars.burst(V(x, y, z), 7, 0.9, 1.1, 0.8, 0.1)
  }
  private slideDown() {
    const k = this.k
    const [x, z] = this.placeOf('slide')
    k.face(0)
    k.hopTo(V(x, 1.05, z - 0.5), 0.45, 0.7, () => {
      k.setPose('sit')
      sfx.whoosh()
    })
    k.hopTo(V(x, 0.12, z + 0.75), 0.55, -0.12, () => {
      k.setPose('stand')
      sfx.thump()
      sfx.giggle()
    })
    k.hopTo(V(x, 0, z + SLIDE_OUT), 0.25, 0.2)
  }
  private nextShow() {
    this.show = this.show + 1 >= SHOWS ? -1 : this.show + 1
    this.tvT = 0
    sfx.latch()
    if (this.show >= 0) sfx.note(this.show * 2)
    drawShow(this.tvArt, this.show, 0)
    this.tv.needsUpdate = true
  }
  /** Tired out: she flops down, it goes dark, she snores, and it's morning (after the party too, when it was night). */
  private nap() {
    const k = this.k
    this.asleep = true
    this.bounces = 0
    k.setPose('lie')
    sfx.snore()
    this.later(0.5, () => this.hev.sleep(true))
    this.later(1.6, () => {
      sfx.snore()
      this.duskK = this.duskGoal = 0
    })
    this.later(3.2, () => {
      this.hev.sleep(false)
      sfx.tada()
      k.setPose('bounce')
      this.asleep = false
    })
  }
  private inShower() {
    this.rise(() => this.walker.goTo('deck', SHOWER_AT, () => {
      this.k.face(0)
      this.wash = 4.5
      this.washT = 0
      sfx.squeak()
    }))
  }
  private danceAt() {
    this.radio.on = !this.radio.on
    sfx.latch()
    this.jiggle(this.sea.radio)
    if (this.radio.on) {
      this.k.twirl()
      this.mom.m.react('hop')
      if (this.dadZoom < 0) this.dad.m.react('hop')
    }
  }

  // ---------------------------------------------------------------- the fridge

  private eat(id: Food) {
    if (this.eaten.has(id) || this.doors.lowGoal < 1) return
    this.eaten.add(id)
    const g = this.kitchen.foods[id]
    const from = g.getWorldPosition(new Vector3())
    this.root.attach(g)
    const mouth = this.k.position.clone().add(V(-0.2, 0.62, 0.1))
    sfx.pop()
    this.flights.add(g, from, mouth, {
      dur: 0.5, arc: 0.35, scaleFrom: 1, scaleTo: 0.55,
      then: () => {
        g.visible = false
        sfx.munch()
        this.k.react('wiggle')
        this.drops.burst(mouth, 9, 1, 1, 0.5, 0.05)
        // The last bite: a tiny burp, and the fridge fills itself up again.
        if (this.eaten.size === FOODS.length) this.later(0.9, () => {
          sfx.boing()
          this.k.react('hop')
          this.refill()
        })
      },
    })
  }
  private refill() {
    this.eaten.clear()
    FOODS.forEach((f, i) => {
      const g = this.kitchen.foods[f.id]
      this.kitchen.fridge.attach(g)
      g.position.set(f.x, f.y - 0.01, 0.05)
      g.rotation.set(0, 0, 0)
      g.scale.setScalar(1)
      g.visible = false
      this.later(0.4 + i * 0.12, () => {
        g.visible = true
        this.jiggle(g)
        sfx.note(i)
      })
    })
  }

  // ---------------------------------------------------------------- the coffee machine

  private level() {
    return this.pour.layers.reduce((s, l) => s + l.h, 0)
  }
  private dropGlass() {
    this.pour = { which: null, layers: [], over: 0 }
    if (this.carry) {
      this.carry.removeFromParent()
      this.carry = null
    }
    const m = this.kitchen.mug
    this.kitchen.machine.add(m)
    m.position.set(0, 0.105, 0.09)
    m.rotation.set(0, 0, 0)
    m.scale.setScalar(1)
    m.visible = true
    this.kitchen.foam.visible = false
    this.drawGlass()
  }
  private drawGlass() {
    let y = 0.02
    this.kitchen.layers.forEach((m, i) => {
      const l = this.pour.layers[i]
      m.visible = !!l
      if (!l) return
      m.material = toon(l.c === 'coffee' ? (i % 2 ? '#9A6240' : COFFEE_C) : i % 2 ? '#FFB3D1' : MILK_C)
      m.position.y = y
      m.scale.y = Math.max(0.002, l.h * GLASS_H * 0.96)
      y += m.scale.y
    })
  }
  private press(which: 'coffee' | 'milk' | null) {
    if (this.pour.which === which) return
    this.pour.which = which
    if (!which) return
    sfx.latch()
    const { layers } = this.pour
    const last = layers[layers.length - 1]
    if ((last && last.c === which) || this.level() >= 1) return
    // As many stripes as the glass can show: the bottom one stirs into the next of its own color to make room.
    if (layers.length === LAYERS) {
      const [bottom] = layers.splice(0, 1)
      layers[1].h += bottom.h
    }
    layers.push({ c: which, h: 0 })
  }
  /** She takes the glass: in her hand, off to drink it or share it. */
  private take() {
    if (this.level() < 0.15) {
      this.jiggle(this.kitchen.mug)
      sfx.pop()
      return
    }
    const m = this.kitchen.mug
    this.carry = m
    this.jiggle(m)
    this.k.rig.armR.attach(m)
    m.position.set(-0.02, -0.34, 0.16)
    m.rotation.set(0, 0, 0)
    m.scale.setScalar(1)
    sfx.pop()
    this.toRoam()
  }
  private drink() {
    const m = this.carry
    if (!m) return
    const k = this.k
    const milky = this.pour.layers.filter((l) => l.c === 'milk').reduce((s, l) => s + l.h, 0) / Math.max(0.01, this.level())
    this.carry = null
    k.stop()
    sfx.slurp()
    this.root.attach(m)
    this.flights.add(m, m.position.clone(), k.position.clone().add(V(0, k.position.y + 0.85, 0.2)), {
      dur: 0.35, arc: 0.1,
      then: () => this.later(0.7, () => {
        m.visible = false
        this.dropGlass()
        if (milky > 0.75) {
          // All pink milk: hiccup, bubbles.
          for (let i = 0; i < 3; i++) this.later(i * 0.45, () => {
            sfx.pop()
            k.react('hop')
            this.drops.emit(k.position.clone().add(V(0.1, 1, 0.3)), V(0.2, 2.2, 0.3), 1.6, 0.22, 5)
          })
        } else {
          this.zoom = 8
          sfx.zoom()
          k.react('hop')
        }
      }),
    })
  }
  private share() {
    const m = this.carry
    if (!m) return
    this.walker.goTo('deck', BENCH_AT, () => {
      if (this.carry !== m) return
      this.carry = null
      this.k.faceToward(this.dad.pos.x, this.dad.pos.z)
      this.root.attach(m)
      this.hev.say(L.seaHouse.sip)
      this.flights.add(m, m.position.clone(), this.dad.pos.clone().add(V(0.12, 0.72, 0.42)), {
        dur: 0.5, arc: 0.3,
        then: () => {
          this.later(1.5, () => sfx.slurp())
          this.later(2.3, () => {
            this.dropGlass()
            this.dad.pull('wow')
            sfx.boing()
          })
          this.later(3.0, () => this.dadGo())
        },
      })
    })
  }
  /** Dad has had a very strong coffee. */
  private dadGo() {
    this.dadZoom = 0
    // (Clear of the bench with Mom on it, Kaylee beside it and the radio's barrel.)
    this.dadPath = ZOOM_LOOP.map((p) => [...p] as XZ)
    this.hev.say(L.seaHouse.zoom)
    sfx.zoom()
    this.k.react('hop')
  }

  // ================================================================ decorating

  private restyle(id: ItemId) {
    const [x, z, look] = this.placeOf(id)
    this.save({ items: { ...this.s.items, [id]: [x, z, (look + 1) % 5] } })
    const p = this.make(id)
    this.jiggle(p.root)
    sfx.pop()
    sfx.note((look + 1) % 5)
    this.stars.burst(V(x, 0.8, z), 9, 1.3, 1.4, 0.7, 0.11)
  }
  private unpack() {
    if (this.s.out >= BOXED.length || !this.boxed) return
    const id = BOXED[this.s.out]
    this.save({ out: this.s.out + 1 })
    this.boxT = 0
    sfx.box()
    const [x, z] = this.freeSpot(id)
    this.save({ items: { ...this.s.items, [id]: [x, z, this.s.out % 5] } })
    const p = this.make(id)
    this.flights.add(p.root, V(MOVING_BOX.x, 0.5, MOVING_BOX.z), V(x, 0.005, z), {
      dur: 0.7, arc: 1.5, scaleFrom: 0.15, scaleTo: 1, spin: Math.PI * 2,
      then: () => {
        p.root.rotation.y = 0
        sfx.thump()
        sfx.tada()
        this.jiggle(p.root)
        this.stars.burst(V(x, 0.7, z), 18, 1.8, 1.8, 0.9, 0.13)
        this.furnish()
      },
    })
    if (this.s.out >= BOXED.length) this.later(0.9, () => {
      this.boxed = false
      this.stars.burst(V(MOVING_BOX.x, 0.4, MOVING_BOX.z), 12, 1.4, 1.4, 0.7, 0.1)
      this.furnish()
    })
  }
  /** Does a thing fit here: in the room, off the other things, clear of the doorway and the kitchen? */
  private fits(id: ItemId, x: number, z: number, but?: Set<ItemId>) {
    const [a, b, c, d] = this.claim(id, x, z)
    if (a < ROOM[0] || b > ROOM[1] || c < ROOM[2] || d > ROOM[3]) return false
    if (id === 'rug') return true
    const hit = (r: readonly number[]) => a < r[1] - 0.03 && b > r[0] + 0.03 && c < r[3] - 0.03 && d > r[2] + 0.03
    if (hit([-0.85, 0.85, 1.0, ROOM[3]]) || hit(KITCHEN) || hit(WARDROBE_FLOOR) || hit([DIVIDER.x - 0.06, DIVIDER.x + 0.06, DIVIDER.z0, DIVIDER.z1])) return false
    if (this.boxed && hit([MOVING_BOX.x - 0.4, MOVING_BOX.x + 0.4, MOVING_BOX.z - 0.31, MOVING_BOX.z + 0.31])) return false
    for (const o of this.pieces.keys()) if (o !== id && o !== 'rug' && !but?.has(o) && hit(this.claim(o, ...(this.placeOf(o).slice(0, 2) as [number, number])))) return false
    return true
  }
  /** Furniture she had already put where her wardrobe stands now (it came later) steps aside, the biggest first: to its
   *  usual place, or else to the nearest free floor, and in the bedroom if there's any. The rest stays where she put it. */
  private makeWay() {
    const [a, b, c, d] = WARDROBE_FLOOR
    const over = new Set([...this.pieces.keys()].filter((id) => {
      const [x, z] = this.placeOf(id)
      const f = this.claim(id, x, z)
      return id !== 'rug' && f[0] < b - 0.03 && f[1] > a + 0.03 && f[2] < d - 0.03 && f[3] > c + 0.03
    }))
    const size = (id: ItemId) => ITEMS[id].w * ITEMS[id].d
    for (const id of [...over].sort((p, q) => size(q) - size(p))) {
      const [x0, z0, look] = this.placeOf(id)
      const side = (x: number) => x > DIVIDER.x
      const usual = ITEMS[id]
      let best: XZ | null = side(usual.x) === side(x0) && this.fits(id, usual.x, usual.z, over) ? [usual.x, usual.z] : null
      let near = best ? 0 : Infinity
      for (let x = ROOM[0]; x <= ROOM[1]; x += 0.05) for (let z = ROOM[2]; z <= ROOM[3]; z += 0.05) {
        const far = Math.hypot(x - x0, z - z0) + (side(x) === side(x0) ? 0 : 20)
        if (far < near && this.fits(id, x, z, over)) {
          near = far
          best = [x, z]
        }
      }
      over.delete(id)
      if (!best) continue
      // (Saved with the next thing she moves; until then it steps aside the same way each time.)
      this.s.items = { ...this.s.items, [id]: [best[0], best[1], look] }
      this.pieces.get(id)?.root.position.set(best[0], 0.005, best[1])
    }
  }
  private freeSpot(id: ItemId): [number, number] {
    const f = ITEMS[id]
    if (this.fits(id, f.x, f.z)) return [f.x, f.z]
    for (let r = 0.3; r < 6; r += 0.3) for (let a = 0; a < 6.28; a += 0.4) {
      const [x, z] = [f.x + Math.cos(a) * r, f.z + Math.sin(a) * r]
      if (this.fits(id, x, z)) return [x, z]
    }
    return [f.x, f.z]
  }
  private floorAt(x: number, y: number, h = 0) {
    this.ray.setFromCamera(this.ndc(x, y), this.rig.camera)
    plane.setFromNormalAndCoplanarPoint(UP, V(0, h, 0))
    return this.ray.ray.intersectPlane(plane, new Vector3())
  }
  private letGo() {
    const h = this.hold
    this.hold = null
    if (!h) return
    const p = this.pieces.get(h.id)
    if (!p) return
    setGlow(p.root, null)
    if (!h.moved) return
    const [, , look] = this.placeOf(h.id)
    const from = p.root.position.clone()
    this.save({ items: { ...this.s.items, [h.id]: [h.ok[0], h.ok[1], look] } })
    this.flights.add(p.root, from, V(h.ok[0], 0.005, h.ok[1]), { dur: 0.2, arc: 0.05, then: () => {
      sfx.thump()
      this.jiggle(p.root)
      this.furnish()
    } })
  }

  // ================================================================ touch

  protected pickRoots(): Object3D[] {
    if (this.mode === 'wardrobe') return [this.k.root, ...this.closet.roots]
    if (this.mode === 'decorate') return [...[...this.pieces.values()].map((p) => p.root), this.box, this.closet.root, this.kitchen.fridge, this.kitchen.root, this.house.floor, ...this.house.walls]
    if (this.mode === 'fridge' || this.mode === 'coffee') return [this.kitchen.root]
    if (this.mode === 'garden') return [this.k.root, ...this.garden.picks()]
    if (this.mode === 'fishing') return [this.k.root, ...this.fishing.picks()]
    return [this.k.root, this.mom.root, this.dad.root, ...this.guests.map((g) => g.root), ...Object.values(this.tools).filter((t) => t.visible), ...[...this.pieces].filter(([id]) => id !== 'rug').map(([, p]) => p.root), this.box, this.kitchen.root, this.sea.radio, this.sea.shower, this.sea.hammock, this.sea.boat, this.sea.board, ...this.sea.pots, ...this.shells, this.dol.g, this.tur.t.root, ...this.garden.picks(true), ...this.fishing.picks()]
  }
  protected roams() {
    return this.mode === 'roam' && this.introT < 0 && !this.asleep && !this.under
  }
  protected roamer() {
    if (this.walker.riding || this.under || this.asleep) return null
    const w = this.walker
    return { k: this.k, free: (x: number, z: number) => w.floor.nav.free(x, z), stop: () => {
      this.onItem = null
      this.inHammock = false
      w.stop()
    } }
  }
  /** She has hold of something: the camera and the thumbstick stay out of it (View3D). */
  roamGrabbed() {
    return this.mode !== 'roam'
  }
  pointerDown(x = -1, y = -1, id?: string) {
    super.pointerDown()
    if (x < 0) return
    if (this.work) this.work.down(x, y)
    else if (this.mode === 'wardrobe') this.closet.down(x, y, id)
    else if (this.mode === 'garden') this.garden.down(x, y)
    else if (this.mode === 'fishing') this.fishing.down(x, y)
    else if (this.mode === 'coffee') {
      const id = this.pick(x, y)
      const b = this.kitchen
      const near = (o: Group) => {
        const s = this.toScreen(o.getWorldPosition(new Vector3()), 0.16, 200)
        return s && Math.hypot(s.x - x, s.y - y) < Math.max(46, s.size * 0.62)
      }
      if (id === 'btn:coffee' || near(b.btnCoffee)) this.press('coffee')
      else if (id === 'btn:milk' || near(b.btnMilk)) this.press('milk')
    } else if (this.mode === 'decorate') {
      const id = this.pick(x, y)
      if (id?.startsWith('item:')) {
        const it = id.slice(5) as ItemId
        const p = this.pieces.get(it)!
        const at = this.floorAt(x, y)
        this.flights.cancel(p.root)
        if (at) {
          this.hold = { id: it, off: at.sub(p.root.position).setY(0), moved: false, from: [p.root.position.x, p.root.position.z], ok: [p.root.position.x, p.root.position.z], x, y }
          setGlow(p.root, PAL.hotpink)
        }
      } else this.pan = { x, from: this.panX }
    }
  }
  pointerMove(x: number, y: number, dx: number, dy: number, held: boolean) {
    if (!held) return
    this.lastTouch = this.time
    if (this.work) return this.work.move(x, y)
    if (this.mode === 'wardrobe') return this.closet.move(x, y)
    if (this.mode === 'garden') return this.garden.move(x, y, dx, dy)
    if (this.mode === 'fishing') return this.fishing.move(x, y)
    const h = this.hold
    if (h) {
      if (!h.moved && Math.hypot(x - h.x, y - h.y) < 14) return
      if (!h.moved) sfx.fwip()
      h.moved = true
      const at = this.floorAt(x, y)
      const p = this.pieces.get(h.id)
      if (!at || !p) return
      const f = ITEMS[h.id]
      const nx = clamp(at.x - h.off.x, ROOM[0] + f.w / 2 + 0.02, ROOM[1] - f.w / 2 - 0.02)
      const nz = clamp(at.z - h.off.z, ROOM[2] + f.d / 2 + 0.02, ROOM[3] - frontOf(h.id) - 0.02)
      p.root.position.set(nx, h.id === 'rug' ? 0.04 : 0.16, nz)
      const ok = this.fits(h.id, nx, nz)
      if (ok) h.ok = [nx, nz]
      setGlow(p.root, ok ? '#5FD3AE' : PAL.hotpink)
      return
    }
    if (this.pan && this.isTall) this.panX = clamp(this.pan.from - (x - this.pan.x) * 0.012, -2.7, 2.7)
  }
  pointerUp() {
    this.work?.up()
    if (this.mode === 'coffee') this.press(null)
    if (this.mode === 'wardrobe') this.closet.up()
    if (this.mode === 'garden') this.garden.up()
    if (this.mode === 'fishing') this.fishing.up()
    this.letGo()
    this.pan = null
  }

  protected onTap(id: string | null, x: number, y: number) {
    if (this.introT >= 0) this.endIntro()
    if (this.work) return this.work.tap(id, x, y)
    if (this.asleep) return
    if (this.mode === 'party') return this.tapParty(id, x, y)
    if (this.mode === 'wardrobe') return this.closet.tap(id, x, y)
    if (this.mode === 'decorate') return this.tapDecorate(id)
    if (this.mode === 'fridge') return this.tapFridge(id)
    if (this.mode === 'coffee') return this.tapCoffee(id)
    if (this.mode === 'garden') return this.garden.tap(id)
    if (this.mode === 'fishing') return this.fishing.tap(id, x, y)
    if (this.under) return
    if (id === 'wardrobe') return this.go('wardrobe')
    if (id?.startsWith('job:')) return this.go(id.slice(4) as Mode)
    if (id?.startsWith('item:')) return this.use(id.slice(5) as ItemId)
    if (id?.startsWith('shell:')) return this.fetch(Number(id.slice(6)))
    if (id?.startsWith('pot:')) return this.go('paint')
    if (id?.startsWith('poke:')) return this.garden.pokeAt(id)
    if (id === 'garden') return this.go('garden')
    if (id === 'fishing' || id === 'tub' || id === 'cup' || id === 'fishboard' || id?.startsWith('medal:')) return this.go('fishing')
    const k = this.k
    switch (id) {
      case 'kaylee':
      case 'family:kaylee':
        if (this.carry) return this.drink()
        if (this.swimming) {
          this.splash(k.position.x, k.position.z, 0.8)
          sfx.splash()
          return
        }
        k.react('hop')
        sfx.giggle()
        return
      case 'family:ji':
        this.mom.m.react('wave')
        this.mom.pull('happy')
        this.talk('mom', this.chat('mom'))
        return
      case 'family:nick':
        if (this.dadZoom >= 0) return
        if (this.carry) return this.share()
        this.dad.m.react('wave')
        this.dad.pull('happy')
        this.talk('dad', this.chat('dad'))
        return
      case 'door':
        this.rise(() => this.walker.goTo('deck', this.inside() ? [0, 3.1] : [0, 0.9]))
        return
      case 'board':
        this.rise(() => this.walker.ride(this.walker.links[1]))
        return
      case 'ladder':
        this.rise(() => this.walker.ride(this.walker.links[0]))
        return
      case 'radio':
        return this.danceAt()
      case 'shower':
        return this.inShower()
      case 'hammock':
        if (this.inHammock) {
          this.swingT = 1
          sfx.creak()
          return
        }
        this.rise(() => this.walker.goTo('deck', HAMMOCK_AT, () => {
          k.hopTo(V(HAMMOCK.x, 0.68, HAMMOCK.z), 0.4, 0.5, () => {
            k.standPoint = V(HAMMOCK_AT[0], 0, HAMMOCK_AT[1])
            k.setPose('sit')
            k.face(0)
            this.inHammock = true
            this.swingT = 1
            sfx.creak()
          })
        }))
        return
      case 'boat':
        this.boatT = 0
        sfx.boat()
        return
      case 'fridge':
      case 'penguin':
        return this.go('fridge')
      case 'coffee':
        return this.go('coffee')
      case 'sink':
        this.jiggle(this.kitchen.tap)
        this.drops.burst(this.kitchen.tap.getWorldPosition(new Vector3()).add(V(0, 0.2, 0.15)), 14, 0.5, 0.4, 0.5, 0.06, 6)
        sfx.splash()
        return
      case 'box':
        return this.unpack()
      case 'dolphin':
        this.leap()
        return
      case 'turtle':
        this.tur.spin = 1
        sfx.squeak()
        sfx.paddle()
        return
    }
    if (id?.startsWith('food:') || id?.startsWith('fridge:')) return this.go('fridge')
    if (id?.startsWith('btn:')) return this.go('coffee')
    this.ray.setFromCamera(this.ndc(x, y), this.rig.camera)
    let hit = this.walker.hit(this.ray.ray)
    if (!hit) {
      // A tap on the sloping sand beyond the flat floor still takes her to the shore.
      const sand = this.ray.intersectObject(this.sea.sand, false)[0]?.point
      if (!sand || sand.y < SEA_Y) return
      hit = { floor: this.walker.get('deck'), at: [sand.x, sand.z] }
    }
    const { floor, at } = hit
    const target = floor.nav.nearestFree(...at)
    if (!target) return
    this.rise(() => {
      if (this.walker.goTo(floor.id, target)) this.marker.show(target[0], floor.id === 'sea' ? SEA_Y : 0.03, target[1])
    })
  }
  private leap() {
    const d = this.dol
    if (d.t < 1) return
    d.t = 0
    d.dir = Math.random() < 0.5 ? -1 : 1
    // Beside her, never over her.
    const px = this.k.position.x
    d.x = this.swimming ? px + (px > 2.5 ? -2.9 : 2.9) : clamp(d.x, -4, 10)
    d.z = this.swimming ? this.k.position.z - 2.4 : 14.5
    if (d.z < 8.3) d.z = this.k.position.z + 2
    sfx.splash()
    sfx.squeak()
  }
  /** Who that is at the party (never Kaylee). */
  private guest(id: string | null) {
    return id === 'family:ji' ? this.mom : id === 'family:nick' ? this.dad : id === 'tuk' ? this.guests[0] : id === 'kae' ? this.guests[1] : null
  }
  /** What Mom or Dad says from the bench, one thing after another: never a wish for something she has already done. */
  private chat(who: 'mom' | 'dad'): Line {
    const { mom, dad, garden, fishing } = L.seaHouse
    const [hello, treasures, needs] = mom
    const [coffee, board, hungry] = dad
    const list = who === 'mom'
      ? [hello, ...(this.s.shells.length < SHELLS.length ? [treasures] : []), ...(!this.garden.started ? [needs] : this.garden.bloomed ? [garden.full] : [])]
      : [coffee, board, this.s.fishing.found.length < SEA_PETS.length ? hungry : fishing.all]
    return list[this.turn[who]++ % list.length]
  }
  private tapParty(id: string | null, x: number, y: number) {
    const g = this.guest(id)
    if (g) {
      g.m.react('hop')
      g.pull('happy')
      sfx.giggle()
      return
    }
    if (id === 'kaylee' || id === 'family:kaylee') {
      this.k.twirl()
      sfx.giggle()
      return
    }
    this.firework(x, y)
  }
  private tapDecorate(id: string | null) {
    if (id === 'box') return this.unpack()
    if (id === 'wardrobe') {
      this.jiggle(this.closet.root)
      sfx.latch()
      return
    }
    if (id?.startsWith('item:')) return this.restyle(id.slice(5) as ItemId)
    if (id === 'floor') {
      const k = (this.s.floor + 1) % 5
      this.save({ floor: k })
      this.house.setFloor(k)
      sfx.plank()
      sfx.note(k)
      for (let i = 0; i < 4; i++) this.stars.burst(V(-4.2 + i * 2.8, 0.2, -1), 5, 1.2, 1.4, 0.7, 0.1)
      return
    }
    if (id === 'wall') {
      const k = (this.s.wall + 1) % 5
      this.save({ wall: k })
      this.house.setWalls(k)
      sfx.whoosh()
      sfx.note(k + 3)
      for (let i = 0; i < 4; i++) this.stars.burst(V(-4.2 + i * 2.8, 1.6, ROOM[2] + 0.3), 5, 1.2, 0.8, 0.7, 0.1)
      return
    }
    if (id) {
      // Anything in the kitchen: the whole kitchen changes together.
      const k = (this.s.kitchen + 1) % 5
      this.save({ kitchen: k })
      this.root.remove(this.kitchen.root)
      this.kitchenBag.dispose()
      this.kitchen = buildKitchen(this.kitchenBag, k)
      this.root.add(this.kitchen.root)
      this.eaten.clear()
      this.dropGlass()
      this.jiggle(this.kitchen.root)
      sfx.pop()
      sfx.note(k + 1)
      this.stars.burst(V(COFFEE.x, 1.4, COUNTER.z + 0.6), 14, 1.8, 1.4, 0.8, 0.12)
    }
  }
  private tapFridge(id: string | null) {
    const d = this.doors
    if (id?.startsWith('food:') && d.low > 0.5) return this.eat(id.slice(5) as Food)
    if (id === 'penguin' || id === 'fridge:top') {
      if (!d.topGoal) {
        d.topGoal = 1
        sfx.fridge()
        this.later(0.35, () => {
          this.jiggle(this.kitchen.penguin)
          sfx.squeak()
          this.k.react('hop')
          for (let i = 0; i < 12; i++) this.drops.emit(V(FRIDGE.x + (Math.random() - 0.5) * 0.6, 1.7, FRIDGE.z + 0.4), V((Math.random() - 0.5) * 0.8, 0.5, 0.9 + Math.random()), 1.1, 0.07, 6)
        })
      } else {
        this.jiggle(this.kitchen.penguin)
        sfx.squeak()
        this.later(0.2, () => sfx.giggle())
      }
      return
    }
    if (id === 'fridge:low' || id === 'fridge') {
      d.lowGoal = d.lowGoal ? 0 : 1
      sfx.fridge()
      return
    }
    if (id === 'coffee' || id?.startsWith('btn:')) return this.go('coffee')
  }
  private tapCoffee(id: string | null) {
    if (id === 'glass' || (id === 'coffee' && this.level() > 0.9)) return this.take()
    if (id === 'fridge') return this.go('fridge')
  }

  // ================================================================ every frame

  protected step(dt: number, t: number) {
    const k = this.k
    this.isTall = this.w < this.h
    for (const b of [...this.beats]) {
      if (this.time < b.at) continue
      this.beats.splice(this.beats.indexOf(b), 1)
      b.run()
    }
    if (this.disposed) return
    if (this.introT >= 0) this.introT += dt
    k.pace = this.zoom > 0 ? LIFE.zoom : this.walker.floor.id === 'sea' ? LIFE.swim : this.inside() ? 1.25 : LIFE.walk
    const inWork = !!this.work
    if (!this.under && !inWork && !this.onItem && !this.inHammock && k.pose === 'stand' && !k.busy) this.walker.update()
    else if (this.walker.floor.id === 'sea' && !this.under && !this.walker.riding) this.walker.update()
    k.update(dt, t)
    this.flights.update(dt)
    this.work?.step(dt, t)
    this.stars.update(dt)
    this.drops.update(dt)
    this.rockets.update(dt)
    this.foam.update(dt)
    this.marker.update(dt)
    WIND.value = t
    this.swim(dt, t)
    this.creatures(dt, t)
    this.people(dt, t)
    this.garden.step(dt, t, this.duskK, this.mode === 'garden')
    this.fishing.step(dt, t, this.mode === 'fishing')
    this.room(dt, t)
    this.closet.step(dt)
    // (Her open left door swings over the low wall, and her camera looks across it.)
    this.dressK = clamp(this.dressK + (this.mode === 'wardrobe' ? dt : -dt) / 0.35)
    this.house.divider.scale.y = Math.max(0.01, 1 - this.dressK)
    this.house.divider.visible = this.dressK < 1

    // ---- the sky, and everything that lights up with it
    this.duskK += clamp(this.duskGoal - this.duskK, -dt * 0.5, dt * 0.5)
    this.sea.sky.set(this.duskK)
    this.sea.sky.update(dt, 0, 0)
    this.house.glow(this.duskK)
    this.sea.water.update(t)
    // The lagoon goes clearer when she's in it, or fishing: what's down there shows.
    this.clear += ((this.under ? 0.3 : this.mode === 'fishing' ? 0.27 : this.walker.floor.id === 'sea' ? 0.44 : 0.68) - this.clear) * (1 - Math.exp(-dt * 2.5))
    this.sea.water.opacity = this.clear
    const p = this.rig.shot?.center ?? k.position
    this.lights.follow(p.x, 0, p.z)
    ;(this.scene.userData.sunReach.at as Vector3).set(clamp(p.x, ISLET.x - 8, 8), 0, clamp(p.z, -4, 10))

    // ---- the roof and the walls
    const m = this.mode
    const want = this.inside() || m === 'wardrobe' || m === 'decorate' || m === 'fridge' || m === 'coffee' ? 1 : 0
    if (want && this.openK === 0) sfx.roof()
    this.openK = clamp(this.openK + (want ? dt : -dt) / 0.6)
    this.house.open(this.openK, this.rig.yaw)
    if (!this.work) this.house.lights.visible = this.openK < 0.4
    const nearDoor = Math.abs(k.position.x) < 1.3 && Math.abs(k.position.z - FRONT_Z) < 1.5 && this.walker.floor.id === 'deck'
    this.doorK += ((nearDoor || want ? 1 : 0) - this.doorK) * (1 - Math.exp(-dt * 7))
    this.house.door.rotation.y = this.doorK * 1.75

    // ---- the tools
    for (const j of [...JOBS, 'lights'] as const) {
      const g = this.tools[j]
      const [x, y, z] = TOOL_AT[j]
      g.visible = this.toolUp(j)
      if (!g.visible) continue
      g.position.set(x, y + Math.sin(t * 2.4 + x) * 0.09, z)
      g.rotation.set(0, Math.sin(t * 1.6 + x) * 0.45, Math.sin(t * 1.9 + z) * 0.1)
      g.scale.setScalar(1.4 + Math.max(0, Math.sin(t * 3 + x)) * 0.12)
    }
    for (const [o, v] of this.popT) {
      const n = v + dt / 0.55
      if (n >= 1) {
        this.popT.delete(o)
        o.scale.set(1, 1, 1)
      } else {
        this.popT.set(o, n)
        const w = wobble(n, 2) * 0.16
        o.scale.set(1 - w * 0.6, 1 + w, 1 - w * 0.6)
      }
    }
    // ---- a coffee: she's off
    if (this.zoom > 0) {
      this.zoom -= dt
      if (Math.random() < dt * 24) this.stars.emit(k.position.clone().add(V((Math.random() - 0.5) * 0.4, 0.3 + Math.random() * 0.6, 0)), V(0, 0.6, 0), 0.7, 0.11)
      // (Only on her own two feet: never out of a close-up, a bed or the hammock.)
      if (this.roams() && k.pose === 'stand' && !this.onItem && !this.inHammock && !this.walker.busy && !k.steering && this.walker.floor.id === 'deck') {
        const loop: XZ[] = [[0, 4], [-4.6, 4.4], [6, 3.6], [0, 1], [2.6, 5.2], [-3, 3.2]]
        this.walker.goTo('deck', loop[Math.floor(this.zoom * 1.7) % loop.length])
      }
      if (this.zoom <= 0) {
        k.react('wiggle')
        sfx.giggle()
      }
    }
    // ---- a paint pot's reflection of time: the party's own clock
    if (m === 'party') this.party.t += dt
  }
  private toolUp(j: Job | 'lights') {
    if (this.mode !== 'roam' || this.introT >= 0) return false
    if (j === 'lights') return !this.s.party && this.s.fixed.length >= JOBS.length && this.openK < 0.5
    return !this.s.fixed.includes(j) && this.openK < 0.5
  }

  private swim(dt: number, t: number) {
    const k = this.k
    const p = k.position
    const wet = this.swimming || !!this.under
    this.ring.visible = wet
    if (!wet) return
    const u = this.under
    if (!u) this.ring.position.set(p.x, SEA_Y + 0.05 + Math.sin(t * 1.9 + p.x + p.z * 0.5) * 0.045, p.z)
    this.ring.rotation.set(Math.sin(t * 1.7) * 0.07, this.ring.rotation.y + dt * 0.25, Math.sin(t * 1.3) * 0.07)
    if (u) {
      if (Math.random() < dt * 14) this.drops.emit(V(p.x + (Math.random() - 0.5) * 0.3, p.y + 0.9, p.z), V(0, 5.5, 0), 0.5, 0.08, 6)
      if (u.back) this.shells[u.i].position.set(p.x, p.y + 1.15, p.z + 0.15)
      return
    }
    this.wrote += dt
    if (k.walking || k.steering) {
      if (this.wrote > 0.16) {
        this.wrote = 0
        this.foam.emit(p.x + (Math.random() - 0.5) * 0.3, SEA_Y + 0.03, p.z + (Math.random() - 0.5) * 0.3, 0, 0, 0, 1.1, 0.5)
        if (Math.random() < 0.2) sfx.paddle()
      }
    } else if (this.wrote > 1.2) {
      this.wrote = 0
      this.foam.emit(p.x, SEA_Y + 0.02, p.z, 0, 0, 0, 1.6, 1.1)
    }
  }
  private creatures(dt: number, t: number) {
    this.fish.update(dt, () => SEA_Y)
    for (const q of this.fish.plips) this.splash(q.x, q.z, 0.18)
    this.fishAt -= dt
    if (this.fishAt < 0) {
      this.fishAt = 3 + Math.random() * 4
      this.fish.jump(-4 + Math.random() * 14, 10.5 + Math.random() * 5)
    }
    const d = this.dol
    if (d.t >= 1) {
      d.next -= dt
      d.g.visible = false
      if (d.next < 0) {
        d.next = 9 + Math.random() * 8
        d.x = -2 + Math.random() * 9
        this.leap()
      }
    } else {
      const was = d.t
      d.t = Math.min(1, d.t + dt / 1.25)
      d.g.visible = true
      const a = d.t * Math.PI
      d.g.position.set(d.x + d.dir * (d.t - 0.5) * 4.6, SEA_Y - 0.5 + Math.sin(a) * 2.2, d.z)
      d.g.rotation.set(-Math.cos(a) * 1.0, (d.dir * Math.PI) / 2, 0, 'YXZ')
      if (was < 0.12 && d.t >= 0.12) this.splash(d.x - d.dir * 1.8, d.z, 0.9)
      if (was < 0.88 && d.t >= 0.88) {
        this.splash(d.x + d.dir * 1.8, d.z, 1.3)
        sfx.splash()
      }
    }
    const tu = this.tur
    const a = t * 0.16
    tu.spin = Math.max(0, tu.spin - dt / 1.1)
    tu.t.root.position.set(8.2 + Math.cos(a) * 3.2, SEA_Y - 0.06, 10.3 + Math.sin(a) * 2.6)
    tu.t.root.rotation.y = -a + tu.spin * Math.PI * 4
    const flap = Math.sin(t * 2.4) * 0.5
    tu.t.flipL.rotation.z = flap
    tu.t.flipR.rotation.z = -flap
    this.sea.kelp.forEach((g, i) => (g.rotation.z = Math.sin(t * 1.1 + i) * 0.12))
    this.shells.forEach((g, i) => {
      if (this.under?.i === i && this.under.back) g.rotation.y += dt * 4
      else g.rotation.y = i * 1.3 + Math.sin(t * 0.8 + i) * 0.3
    })
    // A treasure winks up at her through the water.
    if (this.swimming && Math.random() < dt * 5) {
      const g = this.shells[Math.floor(Math.random() * this.shells.length)]
      if (g.visible) this.stars.emit(V(g.position.x + (Math.random() - 0.5) * 0.5, SEA_Y + 0.05, g.position.z), V(0, 0.9, 0), 0.9, 0.12)
    }
    this.boatT = Math.min(1, this.boatT + dt / 1.8)
    const rock = (1 - this.boatT) * Math.sin(this.boatT * 26) * 0.18
    this.sea.boat.position.y = SEA_Y + Math.sin(t * 1.2) * 0.05
    this.sea.boat.rotation.x = Math.sin(t * 0.9) * 0.02 + rock
    this.boardT = Math.min(1, this.boardT + dt / 1.1)
    this.sea.board.rotation.x = this.boardT < 1 ? Math.sin(this.boardT * 34) * 0.13 * (1 - this.boardT) ** 2 : 0
    this.swingT = Math.max(0, this.swingT - dt / 9)
    this.sea.hammock.rotation.x = Math.sin(t * 2.1) * (0.03 + this.swingT * 0.32)
    if (this.inHammock) {
      const r = this.sea.hammock.rotation.x
      this.k.position.set(HAMMOCK.x, 1.35 - 0.68 * Math.cos(r), HAMMOCK.z - 0.68 * Math.sin(r))
      if (this.k.pose !== 'sit') this.inHammock = false
    }
  }
  private people(dt: number, t: number) {
    const kp = this.k.position
    const { mom, dad } = this
    if (this.mode !== 'party') mom.m.lookAt(kp.x, kp.y + 0.7, kp.z)
    if (this.dadZoom >= 0) {
      // Round and round the porch in a blur.
      if (!dad.walking) {
        const n = this.dadPath.shift()
        if (n) {
          const d = Math.hypot(n[0] - dad.pos.x, n[1] - dad.pos.z)
          if (this.dadZoom === 0) dad.m.place(dad.pos.x, 0, dad.pos.z, 0)
          this.dadZoom++
          dad.walkTo(n[0], n[1], d / 9.5, 0, () => 0)
          if (this.dadZoom % 3 === 0) sfx.whoosh()
        } else {
          this.dadZoom = -1
          this.sitDown(dad, DAD_SEAT)
          dad.pull('happy')
          sfx.thump()
          this.later(0.6, () => this.hev.say(L.seaHouse.after))
        }
      }
      if (Math.random() < dt * 40) this.stars.emit(dad.pos.clone().add(V(0, 0.4 + Math.random() * 0.5, 0)), V(0, 0.5, 0), 0.6, 0.13)
    } else if (this.mode !== 'party') dad.m.lookAt(kp.x, kp.y + 0.7, kp.z)
    this.helpers(dt)
    mom.update(dt, t)
    dad.update(dt, t)
    for (const g of this.guests) g.update(dt, t)
    if (this.mode === 'party') {
      // Everybody dances to the radio.
      ;[mom, dad, ...this.guests].forEach((g, i) => {
        if (g.walking) return
        g.pos.y = Math.abs(Math.sin(t * 4 + i * 0.8)) * 0.12
        g.root.rotation.z = Math.sin(t * 4 + i) * 0.06
      })
    }
    if (this.radio.on) {
      this.radio.t += dt
      if (this.radio.t > 0.21) {
        this.radio.t = 0
        radioBeat(this.radio.beat++)
        if (this.radio.beat % 4 === 0) this.jiggle(this.sea.radio)
        if (this.radio.beat % 8 === 0) {
          this.stars.emit(V(RADIO.x + (Math.random() - 0.5) * 0.4, 1.3, RADIO.z), V((Math.random() - 0.5) * 0.4, 1, 0), 1.2, 0.13)
          // She can't stand still while it plays.
          if (!this.walker.busy && !this.k.steering && this.k.pose === 'stand' && this.mode === 'roam' && !this.swimming) this.k.react(this.radio.beat % 32 === 0 ? 'hop' : 'wiggle')
          if (this.radio.beat % 48 === 0 && this.mode === 'roam') this.k.twirl()
        }
      }
    }
    if (this.wash > 0) {
      this.wash -= dt
      this.washT += dt
      sfx.shower()
      for (let i = 0; i < 2; i++) this.drops.emit(V(SHOWER.x + (Math.random() - 0.5) * 0.5, 2.1, SHOWER.z + 0.05 + (Math.random() - 0.5) * 0.4), V(0, -1.4, 0), 0.62, 0.05, 6)
      if (Math.random() < dt * 9) this.drops.emit(V(SHOWER.x + (Math.random() - 0.5) * 0.9, 0.8 + Math.random() * 0.4, SHOWER.z + 0.6), V((Math.random() - 0.5) * 0.4, 3.2, 0.2), 1.2, 0.16, 6)
      if (this.washT > 1) {
        this.washT = 0
        this.k.react('wiggle')
      }
      if (this.walker.busy || this.k.steering) this.wash = 0
      if (this.wash <= 0) {
        this.k.twirl()
        this.stars.burst(this.k.position.clone().setY(1), 14, 1.6, 1.6, 0.9, 0.12)
        sfx.note(7)
      }
    }
  }
  private room(dt: number, t: number) {
    const { kitchen: kt, doors: d } = this
    // ---- the fridge's doors, its light and its lodger
    d.low += (d.lowGoal - d.low) * (1 - Math.exp(-dt * 8))
    d.top += (d.topGoal - d.top) * (1 - Math.exp(-dt * 8))
    kt.doorLow.rotation.y = -d.low * 1.95
    kt.doorTop.rotation.y = -d.top * 1.95
    ;(kt.light.material as MeshBasicMaterial).opacity = d.low * 0.9
    kt.penguin.position.z = d.top * 0.16
    kt.penguin.rotation.z = Math.sin(t * 6) * 0.1 * d.top
    kt.penguin.visible = d.top > 0.05
    for (const f of FOODS) if (!this.eaten.has(f.id)) kt.foods[f.id].visible = d.low > 0.04 || kt.foods[f.id].visible && d.low > 0.02
    // ---- the coffee machine
    const po = this.pour
    const l = this.level()
    kt.btnCoffee.position.z = po.which === 'coffee' ? 0.2 : 0.23
    kt.btnMilk.position.z = po.which === 'milk' ? 0.2 : 0.23
    kt.stream.visible = !!po.which && this.mode === 'coffee'
    if (this.mode === 'coffee' && po.which) {
      sfx.pour()
      ;(kt.stream.material as unknown as { color: Color }).color.set(po.which === 'coffee' ? COFFEE_C : MILK_C)
      kt.stream.scale.set(1 + Math.sin(t * 30) * 0.12, Math.max(0.05, 0.48 - 0.125 - Math.min(1, l) * GLASS_H * 0.96), 1)
      kt.machine.rotation.z = Math.sin(t * 40) * 0.006
      const top = po.layers[po.layers.length - 1]
      if (l < 1 && top) {
        top.h += dt * LIFE.pour
        this.drawGlass()
        if (this.level() >= 1) {
          kt.foam.visible = true
          this.jiggle(kt.foam)
          sfx.note(7)
          this.stars.burst(kt.mug.getWorldPosition(new Vector3()).add(V(0, 0.4, 0.1)), 12, 1, 1.2, 0.8, 0.09)
        }
      } else {
        // Too full: the foam grows and grows, and slides off with a plop.
        po.over += dt
        kt.foam.scale.setScalar(1 + po.over * 0.9)
        if (Math.random() < dt * 14) this.drops.emit(kt.mug.getWorldPosition(new Vector3()).add(V((Math.random() - 0.5) * 0.2, 0.3, 0.12)), V((Math.random() - 0.5) * 0.7, 0.7, 0.5), 0.6, 0.05, 6)
        if (po.over > 1.3) {
          po.over = 0
          kt.foam.scale.setScalar(1)
          sfx.splash()
          sfx.giggle()
          this.k.react('wiggle')
          this.drops.burst(kt.mug.getWorldPosition(new Vector3()).add(V(0, 0.3, 0.1)), 26, 1.6, 1.8, 0.7, 0.08, 6)
        }
      }
    } else kt.machine.rotation.z = 0
    // ---- the TV, the fish, the disco ball, the moving box
    if (this.show >= 0) {
      this.tvT += dt
      drawShow(this.tvArt, this.show, this.tvT)
      this.tv.needsUpdate = true
    }
    this.feed = Math.max(0, this.feed - dt)
    const tank = this.pieces.get('tank')
    tank?.fish?.forEach((f, i) => {
      const s = 0.5 + i * 0.13 + (this.feed > 0 ? 1.6 : 0)
      const u = t * s + i * 1.7
      const x = Math.sin(u) * 0.36
      f.rotation.y = Math.cos(u) >= 0 ? 0 : Math.PI
      f.position.set(x, 0.78 + (i % 3) * 0.12 + Math.sin(t * 1.7 + i) * 0.03 + (this.feed > 0 ? 0.12 : 0), -0.02 + i * 0.03)
    })
    const ball = this.pieces.get('disco')
    const on = this.radio.on && !!ball
    if (ball?.spin) ball.spin.rotation.y += dt * (on ? 2.6 : 0.3)
    this.discoDots.forEach((m, i) => {
      const mat = m.material as MeshBasicMaterial
      mat.opacity += ((on && this.openK > 0.5 ? 0.6 : 0) - mat.opacity) * dt * 4
      const a = t * 0.9 + i * 0.9
      m.position.set(clamp(Math.sin(a) * (1 + (i % 4)) * 1.3, -5.4, 5.4), 0.05, -1.3 + Math.cos(a * 0.8 + i) * 2.5)
    })
    // (Close up at the fridge, the coffee machine or her wardrobe, nothing she put in front of it is in the way.)
    const near = this.mode === 'fridge' || this.mode === 'coffee' || this.mode === 'wardrobe'
    const dress = this.mode === 'wardrobe'
    for (const [id, p] of this.pieces) {
      const [x, z] = this.placeOf(id)
      // (Nor anything the wardrobe's left door swings out over.)
      const swing = dress && x < WARDROBE.x && x + ITEMS[id].w / 2 > DIVIDER.x - 0.6
      p.root.visible = !near || id === 'rug' || (z < ROOM[2] + 1.7 && !swing)
    }
    this.box.visible = !dress && this.boxed
    this.boxT = Math.min(1, this.boxT + dt / 0.5)
    const b = wobble(this.boxT, 2) * 0.25 + Math.max(0, Math.sin(t * 3)) * (this.mode === 'decorate' ? 0.22 : 0.1)
    this.box.scale.set(1 - b * 0.4, 1 + b, 1 - b * 0.4)
  }

  // ================================================================ camera, tap targets

  /** Walking outside: how far the finger may turn the view. */
  protected shot(): Shot {
    const tall = this.w < this.h
    const short = this.w > this.h * 1.7
    const p = this.k.position
    if (this.work) return this.work.shot(tall)
    switch (this.mode) {
      case 'wardrobe':
        return this.closet.shot()!
      case 'garden':
        return this.garden.shot(tall)
      case 'fishing':
        return this.fishing.shot(tall)
      case 'party':
        return { center: V(0, 3.0, 2), half: tall ? V(3.3, 4.2, 2) : V(5.4, 3.5, 2), yaw: 0, pitch: 3, minDist: 8 }
      case 'fridge':
        return { center: V(FRIDGE.x + (tall ? 0.45 : 0.6), 1.02, FRIDGE.z + 0.52), half: tall ? V(1.05, 1.15, 0.7) : V(1.7, 1.12, 0.7), yaw: 12, pitch: 9, minDist: 3 }
      case 'coffee':
        return { center: V(COFFEE.x + (tall ? 0 : 0.1), 1.36, COFFEE.z + 0.23), half: tall ? V(0.66, 0.78, 0.4) : V(1.1, 0.72, 0.4), yaw: 0, pitch: 12, minDist: 2.2 }
      case 'decorate':
        return tall ? { center: V(this.panX, 0.7, -1.38), half: V(3.0, 1.2, 3.3), yaw: 0, pitch: 46, minDist: 7 } : { center: V(0, 0.62, -1.43), half: V(5.6, 0.9, 3.2), yaw: 0, pitch: short ? 42 : 47, minDist: 7 }
    }
    if (this.introT >= 0 && this.introT < 4.2) return { center: V(tall ? -3.6 : -2.3, 1.3, 2), half: tall ? V(7, 3.4, 2.8) : V(9.2, 3.0, 2.8), yaw: -14, pitch: 13, minDist: 9 }
    // Dad's zoomies: the whole porch, to watch him go round.
    if (this.dadZoom >= 0) return { center: V(0.2, 1.4, 3.6), half: tall ? V(5.8, 3, 2.4) : V(8.7, 2.4, 2.4), yaw: 0, pitch: 20, minDist: 9 }
    if (this.under) return { center: V(p.x, -2.0, p.z), half: tall ? V(1.9, 1.7, 1.4) : V(2.9, 1.5, 1.4), yaw: 0, pitch: 38, minDist: 5 }
    if (this.walker.floor.id === 'sea' || this.walker.riding) return { center: V(clamp(p.x, -5, 11), SEA_Y + 0.5, p.z - 0.3), half: tall ? V(2.6, 2.4, 2.4) : V(4.0, 1.8, 2.4), yaw: 0, pitch: 34, minDist: 7, roam: roam(50, -14, 25) }
    if (this.inside()) return { center: V(clamp(p.x, tall ? -4 : -2.4, tall ? 4 : 2.4), 0.75, -0.93), half: tall ? V(2.4, 1.3, 3.3) : V(4.2, 1.15, 3.3), yaw: 0, pitch: 36, minDist: 6, roam: roam(40, -14, 24) }
    // Round the side by the shower: from the corner, so the house is beside her and not in front.
    if (p.x > ROOM[1] && p.z < 2) return { center: V(p.x - 1.1, 1.15, p.z + 0.5), half: tall ? V(2.3, 2.3, 2) : V(3.4, 1.9, 2), yaw: 26, pitch: 24, minDist: 7, roam: roam(40, -12, 30) }
    // From the landing, look along the trail. Stay over the sand at either shore so the way back
    // remains on screen, and look down far enough that the path behind the bed is easy to touch.
    if (p.x < JETTY[0]) {
      const inset = tall ? 3.8 : 5.4
      const x = clamp(p.x, ISLET.x - ISLET.rx + inset, JETTY[0] - inset)
      const z = clamp(p.z, -3.5, 9)
      return { center: V(x, 0.6, z), half: tall ? V(3.8, 1.65, 3.8) : V(6.35, 1.9, 4.2), yaw: 0, pitch: short ? 31 : 35, minDist: 8, roam: roam(60, -16, 26) }
    }
    if (p.x < PORCH[0] - 0.4) {
      // Line up with the planks all the way from the porch. Holding left keeps her on the path.
      const lead = clamp((JETTY[0] + 4 - p.x) / 4) * (tall ? 1.6 : 3)
      return { center: V(p.x - lead, 1.2, 2.9 + clamp(p.z - 4.4, 0, 5) * 0.75), half: tall ? V(2.4, 2.6, 2.4) : V(4.4, 2.2, 2.4), yaw: 0, pitch: 24, minDist: 7, roam: roam(60, -14, 30) }
    }
    // (From well above: looked at from the side, the deck is a thin strip that's hard to put a finger on.)
    return { center: V(clamp(p.x * 0.85, -6.8, 6.8), 1.05, 3 + clamp(p.z - 3.4, 0, 2.6) * 0.4), half: tall ? V(2.8, 2.6, 2.8) : V(4.6, 2.0, 2.8), yaw: 0, pitch: short ? 22 : 24, minDist: 8, roam: roam(55, -12, 30) }
  }

  protected anchorAt(id: string): AnchorSpot | null {
    const m = this.mode
    if (id === 'family:kaylee') return m === 'coffee' || m === 'decorate' || m === 'wardrobe' || this.asleep ? null : { at: this.k.position.clone().setY(this.k.position.y + 0.6), r: 0.34, max: 120, prio: 1, glow: !!this.carry }
    if (this.work) return this.work.anchor(id)
    if (id.startsWith('job:')) {
      const j = id.slice(4) as Job
      return this.toolUp(j) ? { at: this.tools[j].position.clone(), r: 0.62, glow: false, max: 170, prio: 4 } : null
    }
    if (m === 'party') {
      const g = this.guest(id)
      return g ? { at: g.pos.clone().setY(0.7), r: 0.36, max: 120 } : null
    }
    if (m === 'fridge') {
      const f = this.kitchen.fridge.position
      if (id.startsWith('food:')) {
        const q = FOODS.find((x) => x.id === id.slice(5))
        return q && this.doors.low > 0.5 && !this.eaten.has(q.id) ? { at: V(f.x + q.x, q.y + 0.1, f.z + 0.1), r: 0.17, max: 110, prio: 3 } : null
      }
      if (id === 'fridge:top') return { at: V(f.x + (this.doors.topGoal ? 0 : 0.1), 1.65, f.z + 0.35), r: 0.24, max: 130, prio: 3, glow: !this.doors.topGoal && this.eaten.size > 1 }
      if (id === 'fridge:low') return this.doors.lowGoal ? null : { at: V(f.x, 0.8, f.z + 0.4), r: 0.3, max: 160 }
      return null
    }
    if (m === 'coffee') {
      if (id === 'btn:coffee' || id === 'btn:milk') {
        const b = id === 'btn:coffee' ? this.kitchen.btnCoffee : this.kitchen.btnMilk
        return { at: b.getWorldPosition(new Vector3()), r: 0.13, max: 150, prio: 3, glow: this.level() < 0.05 }
      }
      if (id === 'glass') return this.level() > 0.12 ? { at: this.kitchen.mug.getWorldPosition(new Vector3()).add(V(0, 0.13, 0)), r: 0.15, max: 150, prio: 2, glow: this.level() >= 1 && !this.pour.which } : null
      return null
    }
    if (m === 'wardrobe') return this.closet.anchor(id)
    if (m === 'garden') return this.garden.anchor(id)
    if (m === 'fishing') return this.fishing.anchor(id)
    if (m === 'decorate') return id === 'box' && this.boxed ? { at: V(MOVING_BOX.x, 0.4, MOVING_BOX.z), r: 0.4, max: 110 } : null
    if (this.introT >= 0) return null
    const open = this.openK > 0.6
    if (id.startsWith('shell:')) {
      const i = Number(id.slice(6))
      return this.walker.floor.id === 'sea' && this.shells[i].visible && !this.under ? { at: this.shells[i].position.clone().setY(this.shells[i].position.y + 0.25), r: 0.45, max: 110, prio: 3, glow: this.s.shells.length === 0 } : null
    }
    if (id.startsWith('item:')) {
      const it = id.slice(5) as ItemId
      const p = this.pieces.get(it)
      if (!p || !open) return null
      const f = ITEMS[it]
      return { at: V(p.root.position.x, it === 'bed' ? 0.6 : it === 'sofa' ? 0.55 : 0.7, p.root.position.z), r: Math.min(0.55, Math.max(f.w, f.d) * 0.4), max: 130 }
    }
    const q = this.walker.floor.id === 'sea'
    switch (id) {
      case 'family:ji':
        return open ? null : { at: this.mom.pos.clone().setY(this.mom.pos.y + 0.75), r: 0.4, max: 130, prio: 2 }
      case 'family:nick':
        return this.dadZoom < 0 && !open ? { at: this.dad.pos.clone().setY(this.dad.pos.y + 0.8), r: 0.4, max: 130, prio: 2, glow: !!this.carry } : null
      case 'door':
        return open ? { at: V(0, 0.05, 2.35), r: 0.42, max: 110, prio: 2 } : { at: V(0, 1.0, FRONT_Z + 0.1), r: 0.6, max: 140, prio: 1 }
      case 'board':
        return open || q ? null : { at: V(BOARD.x, BOARD.y + 0.1, BOARD.z0 + 0.5), r: 0.5, max: 130 }
      case 'ladder':
        return open ? null : { at: V(LADDER.x, q ? -0.3 : 0.6, LADDER.z), r: 0.42, max: 120, glow: false }
      case 'radio':
        return open ? null : { at: V(RADIO.x, 0.95, RADIO.z), r: 0.4, max: 110 }
      case 'shower':
        return open ? null : { at: V(SHOWER.x, 1.3, SHOWER.z), r: 0.5, max: 120 }
      case 'hammock':
        return { at: V(HAMMOCK.x, 0.8, HAMMOCK.z), r: 0.7, max: 140 }
      case 'garden':
        return open ? null : { at: V(GARDEN.x, 0.6, GARDEN.z), r: 1.1, max: 210, prio: 1, glow: !this.garden.started }
      case 'fishing':
        return open ? null : { at: V(FISH_SEAT[0], 0.5, FISH_SEAT[1] - 0.6), r: 1, max: 190, prio: 1, glow: !this.fishing.started }
      case 'boat':
        return open ? null : { at: this.sea.boat.position.clone().setY(-0.2), r: 0.8, max: 140 }
      case 'fridge':
        return open ? { at: V(FRIDGE.x, 1.1, FRIDGE.z + 0.3), r: 0.55, max: 140 } : null
      case 'coffee':
        return open ? { at: V(COFFEE.x, COUNTER.h + 0.5, COFFEE.z + 0.1), r: 0.45, max: 130 } : null
      case 'sink':
        return open ? { at: V(SINK.x, COUNTER.h + 0.2, COUNTER.z), r: 0.28, max: 90 } : null
      case 'box':
        return open && this.boxed ? { at: V(MOVING_BOX.x, 0.4, MOVING_BOX.z), r: 0.42, max: 120 } : null
      case 'wardrobe':
        return open ? { at: V(WARDROBE.x, 1.1, WARDROBE.z + 0.3), r: 0.6, max: 150 } : null
      case 'dolphin':
        return this.dol.t < 1 && this.dol.g.position.y > SEA_Y ? { at: this.dol.g.position.clone(), r: 0.7, max: 150 } : null
      case 'turtle':
        return q ? { at: this.tur.t.root.position.clone(), r: 0.55, max: 120, prio: 1 } : null
    }
    return null
  }
  protected hintAt() {
    if (this.work) return this.work.hint()
    if (this.mode === 'party') return this.party.done ? null : V(-2, 6.5, -4)
    if (this.mode === 'coffee') return this.level() < 0.05 ? this.kitchen.btnMilk.getWorldPosition(new Vector3()) : null
    if (this.mode === 'garden') return this.garden.hint()
    if (this.mode === 'fishing') return this.fishing.hint()
    if (this.mode !== 'roam' || this.introT >= 0) return null
    // On the island, with nothing growing yet: the garden.
    if (this.k.position.x < JETTY[0] && !this.garden.started) return V(GARDEN.x, 0.6, GARDEN.z)
    // On the jetty, with nobody met yet: the fishing spot.
    if (this.k.position.x < PORCH[0] && this.k.position.x > JETTY[0] && !this.fishing.started) return V(FISH_SEAT[0], 0.5, FISH_SEAT[1] - 0.6)
    const j = ([...JOBS, 'lights'] as const).find((q) => this.toolUp(q))
    return j ? this.tools[j].position.clone() : null
  }

  qa() {
    const p = this.k.position
    return {
      mode: this.mode, fixed: this.s.fixed, at: { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2) }, floor: this.walker.floor.id, inside: this.inside(), open: +this.openK.toFixed(2),
      btnAt: this.mode === 'coffee' ? this.toScreen(this.kitchen.btnCoffee.getWorldPosition(new Vector3()), 0.16, 200) : null,
      dad: { x: this.dad.pos.x, z: this.dad.pos.z }, work: this.work?.qa() ?? null, garden: this.garden.qa(), closet: this.closet.qa(), her: this.toScreen(p.clone().setY(p.y + 0.8), 0.3), fishing: this.fishing.qa(), glass: +this.level().toFixed(2), layers: this.pour.layers.length, carrying: !!this.carry, zoom: +this.zoom.toFixed(1), dadZoom: this.dadZoom, shells: this.s.shells, eaten: [...this.eaten], out: this.s.out, items: this.s.items, wall: this.s.wall, floorLook: this.s.floor,
      shots: this.party.shots, dusk: +this.duskK.toFixed(2), show: this.show, splashes: this.splashes, plan: this.walker.plan, asleep: this.asleep, pose: this.k.pose, touches: this.touches, dolphin: this.dol.t < 1, bed: BED_Y, box: this.boxed,
    }
  }
}
