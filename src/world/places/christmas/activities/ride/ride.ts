// Santa's Sleigh Ride: the world. One long way (course.ts) in one piece, no loading between its parts: a snowy lane, a
// frozen river, the flight over the village and the big tree.
//
// The toy (core verb): steer. Her finger goes down anywhere, the wheel appears under it, and she slides that way for as
// long as it's held; the running (and the flying) is done for her. It gets richer three times. On the lane every
// present she runs through hops onto the tower on her head, and at a pair of arches the side she picks changes what she
// wears. On the river things move (rolling snowballs, skating penguins), and one bite of the giant cookie makes her
// tall enough to bowl snowmen over. Then the same steering drives Santa's sleigh, and flying near a chimney drops a
// present down it: the dark house lights up. The payoff: the big tree lights ring by ring under her finger.
//
// Nothing can be lost or failed. A bump is a silly moment (a snowman's head pops off and lands back on, the tower
// jumps); a missed chimney is just a dark house. She is her own unicorn, in her own saved look.
import { AdditiveBlending, BufferAttribute, BufferGeometry, CanvasTexture, Color, DoubleSide, Fog, Group, InstancedMesh, Matrix4, Mesh, MeshBasicMaterial, CylinderGeometry, Object3D, Quaternion, Raycaster, Scene, Sprite, SpriteMaterial, SRGBColorSpace, Vector2, Vector3, CircleGeometry, type WebGLRenderer } from 'three'
import { bell, clamp, smooth, span } from '../../../../../sdk'
import { TO_DEG } from '../../../../../sdk/math'
import type { AnchorInfo } from '../../../../engine3d/Anchors'
import { CameraRig, type Shot } from '../../../../engine3d/camera'
import { FilmActor } from '../../../../engine3d/characters/actor'
import type { Look } from '../../../../engine3d/characters/look'
import { Bag } from '../../../../engine3d/dispose'
import { blobShadow, merge, P, solid } from '../../../../engine3d/geo'
import { Particles } from '../../../../engine3d/particles'
import { applyBands, makeLights, toon } from '../../../../engine3d/toon'
import type { World3D } from '../../../../engine3d/View3D'
import { FingerWheel } from '../../../../engine3d/wheel'
import { knobs, watch } from '../../../../kit/knobs'
import { Avatar } from '../../../thailand/characters/avatar'
import { base, BRIDGE, CHIMNEYS, COOKIE, cx, dcx, FLY, FLY_RANGE, GATES, partWay, GIANT_S, ground, LANE_END, LANE_HOUSES, PRESENTS, RANGE, SKATERS, SLEIGH, SNOWBALLS, SNOWMEN, SPILL, spillAt, spillTime, STARS, TREE_S, type WearId } from './course'
import { bigTree, C, cookie, cottage, finish, gift, glowMaterials, houseLights, HOUSE, light, ringAt, sack, skyStar, sleigh, snowman, train, TREE, treeRing, treeStar } from './props'
import { Reindeer } from './reindeer'
import { Santa } from './santa'
import { air, buildSet, circlePath, TARGET_SIZE, targetAt } from './scenery'
import type { RideSection } from './sections'
import { HAZE, NightSky } from './sky'
import { Carol, rideSfx, windBed } from './sounds'
import { Tower } from './tower'
import { Costume, showpiece } from './wear'

const FILE = 'src/world/places/christmas/activities/ride/ride.ts'
const STEER = knobs('christmasSteer', 'Steering', FILE, {
  slide: { value: 7, min: 1, max: 12, step: 0.1, label: 'Slide speed', unit: 'm/s', note: 'how fast a full push slides her across', main: true },
  reach: { value: 1.2, min: 0.4, max: 2.5, step: 0.05, label: 'Wheel size', unit: '×', note: 'how far her finger moves for a full push (smaller = touchier)', main: true },
  dead: { value: 0.12, min: 0, max: 0.25, step: 0.01, label: 'Dead middle', note: 'share of the wheel near the middle that counts as straight' },
  curve: { value: 1.3, min: 1, max: 2, step: 0.05, label: 'Gentle small pushes', note: '1 = even all the way; higher = a small push barely steers' },
  lead: { value: 3, min: 2, max: 5, step: 0.25, label: 'Answer at once', unit: 'm', note: 'a full push aims her this much further over straight away', main: true },
  snap: { value: 16, min: 12, max: 24, step: 1, label: 'Quick swerve', unit: '/s', note: 'how soon she starts to swerve' },
  ease: { value: 0.03, min: 0, max: 0.05, step: 0.01, label: 'Smoothing', unit: 's', note: 'how long a quick flick takes to count in full (0 = none)' },
  aim: { value: 5, min: 3, max: 14, step: 0.5, label: 'Aim ahead', unit: 'm', note: 'the nearest point she steers toward: closer = sharper' },
  turn: { value: 0.8, min: 0.4, max: 1.2, step: 0.02, label: 'Sharpest swerve', unit: 'rad', note: 'how steeply she can cut across', main: true },
}, { sections: ['lane', 'ice', 'fly'] })
const PACE = knobs('christmasPace', 'The ride', FILE, {
  lane: { value: 7.2, min: 3, max: 14, step: 0.2, label: 'Down the lane', unit: 'm/s', note: 'how fast she runs', main: true },
  ice: { value: 8.2, min: 3, max: 16, step: 0.2, label: 'On the river', unit: 'm/s', note: 'how fast she skates', main: true },
  fly: { value: 11.5, min: 5, max: 24, step: 0.5, label: 'The sleigh', unit: 'm/s', note: 'how fast the sleigh flies', main: true },
  magnet: { value: 1.25, min: 0.6, max: 3, step: 0.05, label: 'Presents come to her', unit: 'm', note: 'a present this close hops on' },
  chimney: { value: 2.3, min: 1, max: 6, step: 0.1, label: 'Near a chimney', unit: 'm', note: 'flying this close drops a present in' },
}, { sections: ['lane', 'ice', 'fly'] })

export interface RideStart { section: RideSection; gifts: number; wear: string; lit: number }
export type Poke = 'santa' | 'pip' | 'elf' | 'reindeer' | 'snowman' | 'house' | 'train' | 'penguin' | 'tree' | 'moon'
export type Moment = 'go' | 'first' | 'golden' | 'gate' | 'bump' | 'snowball' | 'cookie' | 'giant' | 'train' | 'aboard' | 'job' | 'takeoff' | 'house' | 'halfway' | 'arrive' | 'ring' | 'star'
export interface RideEvents {
  section(s: RideSection): void
  /** Her tower, her clothes, the houses lit, the rings lit, whenever one changes. */
  state(s: { gifts: number; wear: string; houses: number; lit: number }): void
  moment(m: Moment, detail?: string | number): void
  poke(id: Poke): void
  /** The star is on the tree and everyone has cheered. */
  finale(): void
}
type Mode = 'ready' | 'run' | 'board' | 'fly' | 'circle' | 'tree' | 'star' | 'done'

const ELF_LOOKS: (Look & { name: string })[] = [
  { name: 'pip', species: 'penguin', height: 0.95, fur: '#4B4378', light: '#FFF6EC', dark: '#FFA640' },
  { name: 'fox', species: 'fox', height: 0.95, fur: '#FF9A4D', light: '#FFF1E2', dark: '#2B2330', ear: '#FFE6CC' },
  { name: 'bear', species: 'polarbear', height: 1.05, chub: 1.1, fur: '#FFFDF8', light: '#FFF3E8', dark: '#4A3F4F', ear: '#FFC2CE', open: true },
  { name: 'pup', species: 'puppy', height: 0.95, fur: '#FFE5C5', light: '#FFFAEC', dark: '#392526', ear: '#BD7140', open: true },
]
/** Elves by the lane, waving her on: s, side, which look. */
const FANS: [number, number, number][] = [[22, 1, 0], [70, -1, 1], [118, 1, 2], [150, -1, 3], [196, 1, 1]]
/** Where everyone stands for the tree: x across and z toward the camera, from the tree's middle. */
const STAGE = { her: [-0.66, 15.7], santa: [0.72, 14.7], elves: [[-1.95, 14.4], [2.25, 14.6], [-3.1, 13.6], [3.4, 13.6]], sleigh: [-7.4, 9.4], deer: [[5.8, 10.6], [7.2, 9.4]] } as const
export const HOUSE_ANCHORS = LANE_HOUSES.length

export const RIDE_ANCHORS: AnchorInfo[] = [
  { id: 'tree', label: 'The big tree', kind: 'thing' },
  { id: 'santa', label: 'Santa', kind: 'thing' },
  ...ELF_LOOKS.map((_, i) => ({ id: `elf:${i}`, label: 'An elf', kind: 'thing' as const })),
  ...FANS.map((_, i) => ({ id: `fan:${i}`, label: 'An elf', kind: 'thing' as const })),
  ...[0, 1, 2, 3].map((i) => ({ id: `deer:${i}`, label: 'A reindeer', kind: 'thing' as const })),
  ...SNOWMEN.map((_, i) => ({ id: `snowman:${i}`, label: 'A snowman', kind: 'thing' as const })),
  ...SKATERS.map((_, i) => ({ id: `skater:${i}`, label: 'A skating penguin', kind: 'thing' as const })),
  ...LANE_HOUSES.map((_, i) => ({ id: `house:${i}`, label: 'A cottage', kind: 'thing' as const })),
  { id: 'train', label: 'The toy train', kind: 'thing' },
]

/** A present leaves the sleigh this far before its chimney, so she sees the house wake up in front of her. */
const DROP = 14
const tmp = new Vector3()
const tmp2 = new Vector3()
const mtx = new Matrix4()
const quat = new Quaternion()
const scl = new Vector3()
const UP = new Vector3(0, 1, 0)
const SPARK = ['#FFD24A', '#FF8FC4', '#8FE8FF', '#C9A8FF', '#FFFFFF']

/** Colors a column from bright at its foot to nothing at its top (for additive light). */
function fade(g: BufferGeometry) {
  const p = g.attributes.position
  g.computeBoundingBox()
  const { min, max } = g.boundingBox!
  const col = new Float32Array(p.count * 3)
  for (let i = 0; i < p.count; i++) col.fill((1 - (p.getY(i) - min.y) / (max.y - min.y)) ** 1.6, i * 3, i * 3 + 3)
  g.setAttribute('color', new BufferAttribute(col, 3))
  return g
}
/** Twelve wedges of light, long and short, bright at the star and gone at their ends. */
function starRays() {
  const pos: number[] = []
  const col: number[] = []
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2
    const r = i % 2 ? 6 : 9.5
    const w = i % 2 ? 0.05 : 0.075
    pos.push(0, 0, 0, Math.cos(a - w) * r, Math.sin(a - w) * r, 0, Math.cos(a + w) * r, Math.sin(a + w) * r, 0)
    col.push(1, 1, 1, 0, 0, 0, 0, 0, 0)
  }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(new Float32Array(pos), 3))
  g.setAttribute('color', new BufferAttribute(new Float32Array(col), 3))
  return g
}

/** An elf's hat: a green cone that flops, a white pompom, two felt ears at the sides. */
function elfHat(bag: Bag, r: number, i: number) {
  const c = ['#2FA37C', '#E8344E', '#7C6BF2', '#2FA37C'][i % 4]
  return solid(merge([
    P.torus(r * 0.72, r * 0.15, '#FFFFFF', { rot: [Math.PI / 2, 0, 0] }), P.cone(r * 0.72, r * 0.9, c, { at: [0, r * 0.42, 0] }, 18),
    P.cone(r * 0.36, r * 0.75, c, { at: [r * 0.17, r * 0.9, 0], rot: [0, 0, -0.75] }, 14), P.sphere(r * 0.17, C.gold, { at: [r * 0.5, r * 1.1, 0] }, 12),
  ]), bag)
}

export class RideWorld implements World3D {
  get collisions() { return this.bag.collisions }
  readonly scene = new Scene()
  readonly rig = new CameraRig()
  readonly calm = false
  stats = { fps: 0, p95: 0, calls: 0, tris: 0 }
  private bag = new Bag()
  private lights = makeLights(this.scene, 'snownight')
  private glow = glowMaterials(this.bag)
  private sky = new NightSky(this.bag)
  private wheel = new FingerWheel()
  private wheelEl: HTMLElement | null = null
  private hintEl: HTMLElement | null = null
  private anchorEls = new Map<string, HTMLElement>()
  private raycaster = new Raycaster()
  private floor: Object3D
  private set: ReturnType<typeof buildSet>
  private sunAt = new Vector3()
  private carol = new Carol()
  private windStop = windBed()
  private unwatch: () => void
  private w = 1
  private h = 1
  private tall = false
  private time = 0
  private mode: Mode = 'ready'
  private modeT = 0
  private section: RideSection

  // ---- Her.
  private avatar: Avatar
  private her = new Group()
  private costume: Costume
  private tower: Tower
  private s = 0
  private lat = 0
  private latV = 0
  private steerLat = 0
  private v = 0
  private hopY = 0
  private hopV = 0
  private size = 1
  private giantT = -1
  private slowT = 0
  /** She says hello to the camera, then turns and runs. */
  private yaw = 0
  private roll = 0
  private lastSteer = -99
  /** Santa has said what the presents are for; she has steered the sleigh (until then the finger shows her how). */
  private told = false
  private flown = true
  /** Seconds into the story's start (the presents falling off the sleigh), or -1 once Santa has flown on. */
  private spillT = -1
  private bumpCool = 0

  // ---- On the way.
  private giftMeshes: InstancedMesh[] = []
  private taken = PRESENTS.map(() => false)
  private landed = PRESENTS.map(() => false)
  private gates: { group: Group; items: [Group, Group]; portals: [Mesh, Mesh]; used: number }[] = []
  private men: { root: Group; body: Group; head: Group; s: number; lat: number; big: boolean; t: number; y: number; hit: boolean; away: Vector3 | null }[] = []
  private balls: { root: Group; ball: Group; s: number; lat: number; from: number; state: 'wait' | 'roll' | 'gone' }[] = []
  private skaters: { a: FilmActor; s: number; lat: number; spinT: number }[] = []
  private fans: FilmActor[] = []
  private cookie: Group
  private cookieEaten = -1
  private train: Group[]
  private trainX = 26
  private trainGo = false
  private pulses: { x: number; y: number; z: number; t: number }[] = []

  // ---- The sleigh.
  private sled = new Group()
  private santa: Santa
  private deer: Reindeer[] = []
  private reins: Mesh[] = []
  private houses: { root: Group; lights: Group; beam: Mesh; lit: number; s: number; lat: number; x: number }[] = []
  private housesLit = 0
  private misses = 0
  private drops: { g: Group; from: Vector3; to: Vector3; t: number; dur: number; done(): void }[] = []
  private stars: InstancedMesh
  private starGot = STARS.map(() => false)
  private starRun = 0
  private circle: ReturnType<typeof circlePath>
  private loads: { g: Group; from: Vector3; t: number; wait: number }[] = []

  // ---- The tree.
  private rings: { g: Group; t: number }[] = []
  private star: Group
  private starHalo: Mesh
  private rays: Mesh
  private lit = 0
  private ringBusy = 0
  private hushed = false
  private elves: FilmActor[] = []
  private fireT = 0

  private sparks: Particles
  private flakes: Particles
  private pluses: { sprite: Sprite; t: number; at: Vector3 }[] = []
  private counts = { steered: 0, gifts: 0, bumps: 0, houses: 0, stars: 0, taps: 0, pokes: 0 }

  constructor(private renderer: WebGLRenderer, start: RideStart, private events: RideEvents) {
    const { scene, bag, glow } = this
    this.section = start.section
    scene.fog = new Fog(HAZE, 45, 160)
    scene.background = new Color(HAZE)
    applyBands()
    this.rig.fov = 48
    this.rig.lag = 0.26
    scene.add(this.sky.dome, this.sky.snow)
    const set = buildSet(bag, glow)
    this.set = set
    this.floor = set.root.getObjectByName('snow')!
    scene.add(set.root)
    scene.userData.sunReach = { at: this.sunAt, r: 34 }

    // ---- Presents: one instanced mesh per paper, bobbing over the snow.
    for (let k = 0; k < 6; k++) {
      const n = PRESENTS.filter((_, i) => i % 6 === k).length
      const m = bag.add(new InstancedMesh(bag.add(merge(gift(k, 0.62))), toon('#ffffff', true), n))
      m.frustumCulled = false
      this.giftMeshes.push(m)
      scene.add(m)
    }
    // ---- The arches' middles: a sheet of light, and what she'll wear turning in it.
    for (const [i, g] of GATES.entries()) {
      const group = new Group()
      group.position.set(cx(g.s), base(g.s), -g.s)
      group.rotation.y = -Math.atan(dcx(g.s))
      const items = [g.left, g.right].map((id, k) => {
        const it = showpiece(id, bag)
        it.position.set(k ? 2 : -2, 1.55, 0)
        group.add(it)
        return it
      }) as [Group, Group]
      const portals = [0, 1].map((k) => {
        const m = new Mesh(bag.add(new CircleGeometry(1.45, 36)), bag.add(new MeshBasicMaterial({ color: k ? '#4FB4FF' : '#FF6A9A', transparent: true, opacity: 0.2, side: DoubleSide, depthWrite: false, blending: AdditiveBlending })))
        m.position.set(k ? 2 : -2, 1.62, -0.05)
        m.scale.y = 1.12
        group.add(m)
        const halo = light(k ? '#7FD0FF' : '#FF9AC0', 5, 0.2, bag, true)
        halo.position.set(k ? 2 : -2, 1.6, -0.2)
        group.add(halo)
        return m
      }) as unknown as [Mesh, Mesh]
      scene.add(group)
      this.gates.push({ group, items, portals, used: start.section === 'lane' ? 0 : i < 2 || start.section !== 'ice' ? 1 : 0 })
    }
    for (const d of SNOWMEN) {
      const m = snowman(bag)
      const k = d.big ? 1.25 : 1
      m.root.position.set(cx(d.s) + d.lat, base(d.s), -d.s)
      m.root.scale.setScalar(k)
      scene.add(m.root)
      this.men.push({ ...m, s: d.s, lat: d.lat, big: !!d.big, t: -1, y: 0, hit: false, away: null })
    }
    for (const d of SNOWBALLS) {
      const ball = solid(merge([P.sphere(0.72, C.snow, {}, 22), ...[0, 1, 2, 3, 4].map((i) => P.sphere(0.2, i % 2 ? '#DDE4FF' : '#FFFFFF', { at: [Math.sin(i * 1.3) * 0.6, Math.cos(i * 1.3) * 0.6, (i % 3 - 1) * 0.3] }, 10))]), bag)
      const root = new Group()
      root.add(ball, blobShadow(0.8, bag))
      ball.position.y = 0.7
      root.visible = false
      scene.add(root)
      this.balls.push({ root, ball, s: d.s, lat: d.lat, from: d.s, state: 'wait' })
    }
    for (const [i, d] of SKATERS.entries()) {
      const a = new FilmActor({ species: 'penguin', height: 1, fur: ['#4B4378', '#3F6E9E', '#6B4A8A'][i], light: '#FFF6EC', dark: '#FFA640' }, bag, { voice: null })
      a.place(cx(d.s) + d.lat, 0, -d.s)
      const scarf = solid(merge([P.torus(0.22, 0.06, [C.red, '#FFC83D', '#FF8FB8'][i], { rot: [Math.PI / 2, 0, 0], scale: [1, 1, 1] })]), bag)
      a.rig.head.add(scarf)
      scene.add(a.root)
      this.skaters.push({ a, s: d.s, lat: d.lat, spinT: -1 })
    }
    const elf = (look: Look & { name: string }, i: number) => {
      const a = new FilmActor(look, bag, { voice: look.name === 'pip' ? 'pip' : null })
      const { R, headY } = a.rig.face
      const hat = elfHat(bag, R, i)
      hat.position.set(0, headY + R * 0.72, -R * 0.12)
      hat.rotation.x = -0.12
      a.rig.head.add(hat)
      scene.add(a.root)
      return a
    }
    this.fans = FANS.map(([s, side, k], i) => elf(ELF_LOOKS[k], i).place(cx(s) + side * 5.6, ground(s, side * 5.6), -s, side < 0 ? 55 : -55))
    this.elves = ELF_LOOKS.map((l, i) => {
      const a = elf(l, i)
      a.root.visible = false
      return a
    })
    this.cookie = cookie(bag)
    this.cookie.position.set(cx(COOKIE), 1.5, -COOKIE)
    this.cookie.scale.setScalar(1.25)
    const crumbGlow = light('#FFD27A', 4.6, 0.5, bag, true)
    crumbGlow.position.z = -0.4
    this.cookie.add(crumbGlow)
    scene.add(this.cookie)
    this.train = train(bag, glow.steady)
    this.train.forEach((c) => scene.add(c))

    // ---- The sleigh, Santa in it, four reindeer in front.
    const body = sleigh(bag, glow.steady)
    this.sled.add(body, sack(bag), blobShadow(1.7, bag))
    this.santa = new Santa(bag)
    this.santa.sitting = true
    this.santa.reins = 0.8
    this.santa.root.scale.setScalar(0.78)
    this.santa.root.position.set(-0.42, 0.62, -0.18)
    this.santa.root.rotation.y = Math.PI
    this.sled.add(this.santa.root)
    const lamplight = light('#FFD27A', 5, 0.35, bag, true)
    lamplight.position.set(0, 1.4, -1.8)
    this.sled.add(lamplight)
    scene.add(this.sled)
    for (let i = 0; i < 4; i++) {
      const d = new Reindeer(i, bag)
      d.root.add(blobShadow(0.5, bag))
      this.deer.push(d)
      scene.add(d.root)
    }
    const strap = bag.add(new CylinderGeometry(0.022, 0.022, 1, 6))
    for (let i = 0; i < 6; i++) {
      const m = new Mesh(strap, toon(i < 4 ? C.red : C.gold))
      this.reins.push(m)
      scene.add(m)
    }

    // ---- The houses she visits.
    for (const [i, h] of CHIMNEYS.entries()) {
      const root = new Group()
      const p = targetAt(h)
      root.position.set(p.x, 0, p.z)
      root.scale.setScalar(TARGET_SIZE)
      root.add(finish(cottage(i % 6, true, false), bag, glow.steady))
      const on = new Group()
      on.add(new Mesh(bag.add(merge(houseLights())), i % 2 ? glow.a : glow.b))
      const pool = light('#FFC05E', 11, 0.6, bag)
      pool.position.y = 0.14
      const halo = light('#FFC46A', 9, 0.4, bag, true)
      halo.position.set(0, 2, 1.6)
      on.add(pool, halo)
      on.visible = false
      root.add(on)
      // A column of light over a chimney still waiting for its present.
      const beam = new Mesh(bag.add(fade(new CylinderGeometry(0.85, 0.4, 8, 24, 6, true))), bag.add(new MeshBasicMaterial({ color: '#FF8F1C', vertexColors: true, transparent: true, opacity: 0.25, side: DoubleSide, depthWrite: false, blending: AdditiveBlending })))
      beam.position.set(HOUSE.chimney[0], HOUSE.chimney[1] + 4, HOUSE.chimney[2])
      const call = light('#FFC24A', 3.4, 0.8, bag, true)
      call.position.y = -3.8
      beam.add(call)
      root.add(beam)
      scene.add(root)
      this.houses.push({ root, lights: on, beam, lit: -1, s: h.s, lat: h.lat, x: cx(h.s) + h.lat })
    }
    this.stars = bag.add(new InstancedMesh(bag.add(skyStar()), glow.steady, STARS.length))
    this.stars.frustumCulled = false
    scene.add(this.stars)

    // ---- The big tree, dark, and everything that lights up on it.
    const at = new Vector3(cx(TREE_S), 0, -TREE_S)
    const tree = bigTree(bag)
    tree.position.copy(at)
    scene.add(tree)
    for (let i = 0; i < TREE.rings; i++) {
      const g = finish(treeRing(i), bag, i % 2 ? glow.a : glow.b)
      const { y, r } = ringAt(i)
      const halo = light(['#FF9AC0', '#FFD27A', '#8FD0FF', '#C9A8FF', '#FFE29A'][i], r * 3.4, 0.3, bag, true)
      halo.position.set(0, y + 0.6, r * 0.7)
      g.add(halo)
      g.position.copy(at)
      g.visible = false
      scene.add(g)
      this.rings.push({ g, t: -1 })
    }
    this.star = treeStar(bag, glow.steady)
    this.star.visible = false
    this.starHalo = light('#FFE08A', 9, 0.7, bag, true)
    this.star.add(this.starHalo)
    this.rays = new Mesh(bag.add(starRays()), bag.add(new MeshBasicMaterial({ color: '#FFE09A', vertexColors: true, transparent: true, opacity: 0, depthWrite: false, blending: AdditiveBlending, side: DoubleSide, fog: false })))
    this.rays.position.z = -0.3
    this.star.add(this.rays)
    scene.add(this.star)
    this.circle = circlePath()

    // ---- Her, last: the unicorn in her own look, dressed as the link (or the gates) say.
    this.avatar = new Avatar(bag)
    this.avatar.place(0, 0, 0, 0)
    this.her.add(this.avatar.root)
    this.her.add(blobShadow(0.5, bag))
    scene.add(this.her)
    this.costume = new Costume(this.avatar, bag, start.wear)
    this.tower = new Tower(bag, start.section === 'lane' || start.section === 'ice' ? start.gifts : 0)
    this.tower.onGold = (p) => {
      this.sparks.burst(p.x, p.y, p.z, 26, 3.4, 4, 0.2, 0)
      rideSfx.golden()
      this.events.moment('golden')
    }
    scene.add(this.tower.root)
    this.sparks = new Particles({ kind: 'spray', count: 420, colors: SPARK, gravity: 5 }, bag)
    this.flakes = new Particles({ kind: 'spray', count: 180, color: '#FFFFFF', gravity: 9 }, bag)
    scene.add(this.sparks.mesh, this.flakes.mesh)
    this.buildPluses()
    this.unwatch = watch('christmasSteer', () => ({ lat: [this.lat, RANGE], speed: [this.v, 14] }))

    // ---- Where the link starts.
    this.lit = start.lit
    if (start.section === 'ice') this.s = LANE_END + 1
    if (start.section === 'fly') {
      this.s = SLEIGH
      this.climbIn(true)
      this.setMode('board')
      this.modeT = 2.4
    }
    if (start.section === 'tree') this.stage()
    if (start.section === 'lane') {
      this.s = 0
      this.spillT = 0
    }
    this.taken = PRESENTS.map((p) => p.s < this.s)
    this.men.forEach((m) => (m.hit = m.s < this.s))
    if (this.s > 1) this.yaw = Math.PI
    this.avatar.react('wave')
    this.update(0)
    this.report()
  }

  private buildPluses() {
    const cv = document.createElement('canvas')
    cv.width = 192
    cv.height = 128
    const g = cv.getContext('2d')!
    g.font = '900 104px "Baloo 2", "Arial Rounded MT Bold", system-ui, sans-serif'
    g.textAlign = 'center'
    g.textBaseline = 'middle'
    g.lineJoin = 'round'
    g.lineWidth = 22
    g.strokeStyle = '#FFFFFF'
    g.strokeText('+1', 96, 68)
    g.fillStyle = '#FF4F9A'
    g.fillText('+1', 96, 68)
    const tex = this.bag.add(new CanvasTexture(cv))
    tex.colorSpace = SRGBColorSpace
    for (let i = 0; i < 6; i++) {
      const sprite = new Sprite(this.bag.add(new SpriteMaterial({ map: tex, transparent: true, depthTest: false, fog: false })))
      sprite.visible = false
      sprite.renderOrder = 20
      this.scene.add(sprite)
      this.pluses.push({ sprite, t: 1, at: new Vector3() })
    }
  }

  // ---------------------------------------------------------------- World3D

  setSize(w: number, h: number, top: number) {
    this.w = w
    this.h = h
    this.tall = h > w
    this.wheel.setSize(w, h)
    this.rig.setSize(w, h, top)
    this.rig.setShot(this.shot(), true)
  }
  setAnchorElements(els: Map<string, HTMLElement>) { this.anchorEls = els }
  setWheelElement(el: HTMLElement | null) { this.wheelEl = el }
  /** The stamp and the trophy cover the tree: no more music or fireworks under them. */
  hush() { this.hushed = true }
  setHintElement(el: HTMLElement | null) { this.hintEl = el }

  private setMode(m: Mode) {
    this.mode = m
    this.modeT = 0
  }
  private enter(s: RideSection) {
    if (this.section === s) return
    this.section = s
    this.events.section(s)
  }
  private report() {
    this.events.state({ gifts: this.tower.count, wear: this.costume.code, houses: this.housesLit, lit: this.lit })
  }
  /** Where she is on the ground (or in the air) now. */
  private spot(out = tmp) {
    return out.set(cx(this.s) + this.lat, base(this.s) + this.hopY, -this.s)
  }

  update(dt: number) {
    const t = (this.time += dt)
    this.modeT += dt
    this.bumpCool -= dt
    if (this.spillT >= 0 && (this.spillT += dt) > SPILL.gone) this.spillT = -1
    const k = this.wheel.update(dt, t, STEER)
    if (Math.abs(k) > 0.05) {
      this.counts.steered += dt
      this.lastSteer = t
      if (this.mode === 'fly') this.flown = true
    }
    switch (this.mode) {
      case 'ready':
        if (!this.told && this.spillT > 0.25) {
          this.told = true
          rideSfx.takeoff()
        }
        if (this.modeT > SPILL.run) {
          this.told = false
          this.setMode('run')
          this.v = 2.5
          this.avatar.lookAway()
          rideSfx.bells()
          this.events.moment('go')
        }
        break
      case 'run': this.run(dt, k); break
      case 'board': this.board(dt); break
      case 'fly': this.fly(dt, k); break
      case 'circle': if (this.modeT > 6.8) this.stage(); break
      case 'star': this.starUp(); break
      case 'tree': case 'done': break
    }
    if (this.mode === 'ready' && this.spillT > 0.7) this.avatar.lookAt(this.sled.position.x, this.sled.position.y, this.sled.position.z)
    this.placeHer(dt, t)
    this.placeSleigh(dt, t)
    this.updateWay(dt, t)
    this.updateVillage(dt, t)
    this.updateTree(dt, t)
    this.updateBits(dt, t)
    const p = this.her.getWorldPosition(tmp)
    this.lights.follow(p.x, p.y, p.z)
    this.sunAt.copy(p).z -= 14
    this.set.show(this.mode === 'circle' ? this.s - 80 : this.s - 24, this.s + 150, this.s)
    this.carol.energy = { lane: 0, ice: 1, fly: 2, tree: this.lit >= TREE.rings ? 3 : 1 }[this.section]
    if (dt && !this.hushed) this.carol.update()
    this.glow.a.color.setScalar(1.06 + 0.3 * Math.sin(t * 2.6))
    this.glow.b.color.setScalar(1.06 - 0.3 * Math.sin(t * 2.6))
    this.glow.steady.color.setScalar(1.16 + 0.04 * Math.sin(t * 7))
    if (this.mode === 'tree' || this.mode === 'star' || this.mode === 'done') this.treeCamera(dt)
    else {
      this.rig.setCine(null)
      this.rig.setShot(this.shot())
    }
    this.rig.update(dt)
    this.sky.update(t, this.rig.camera, this.h, this.section === 'lane' ? 0.4 : this.section === 'ice' ? 0.55 : 0.75)
    this.wheel.draw(this.wheelEl, this.mode === 'run' || this.mode === 'fly', STEER.reach)
    this.wheel.hint(this.hintEl, (this.mode === 'run' || this.mode === 'fly') && !this.wheel.finger && t - this.lastSteer > (this.counts.steered < 0.5 || !this.flown ? 1.2 : 9), t, STEER.reach)
    if (this.mode === 'tree') this.pointAtTree()
  }

  /** The dark tree asks for her finger: the 👆 on it, and a twinkle where the next ring goes, until she taps. */
  private pointAtTree() {
    const show = this.modeT > 1 && this.ringBusy < (this.lit ? -4 : 0)
    if (!this.hintEl || !show) return
    const c = this.toScreen(tmp2.set(cx(TREE_S), ringAt(Math.min(this.lit, TREE.rings - 1)).y + 5, -TREE_S + 4))
    this.hintEl.style.display = ''
    this.hintEl.style.transform = `translate3d(${c.x.toFixed(1)}px, ${c.y.toFixed(1)}px, 0)`
    if (Math.random() < 0.3) {
      const { y, r } = ringAt(Math.min(this.lit, TREE.rings - 1))
      const a = Math.random() * Math.PI
      this.sparks.emit(cx(TREE_S) + Math.cos(a) * r, y, -TREE_S + Math.sin(a) * r, 0, 0.9, 0.3, 0.8, 0.22)
    }
  }

  // ---------------------------------------------------------------- the core verb

  /** Her push slides her across at once; let go and she keeps her place (nothing pulls her off a present). */
  private steer(dt: number, k: number, range: number) {
    if (this.wheel.steering) this.steerLat = clamp(this.steerLat + k * STEER.slide * dt, -range, range)
    const aim = clamp(this.steerLat + k * STEER.lead, -range, range)
    const max = Math.max(6, this.v) * Math.tan(STEER.turn)
    const want = clamp((Math.max(6, this.v) * (aim - this.lat)) / STEER.aim, -max, max)
    this.latV += (want - this.latV) * (1 - Math.exp(-dt * STEER.snap))
    this.lat = clamp(this.lat + this.latV * dt, -range, range)
  }

  private run(dt: number, k: number) {
    const ice = this.s > LANE_END
    this.slowT -= dt
    const stop = SLEIGH - 3.4
    const top = (ice ? PACE.ice : PACE.lane) * (this.giantT >= 0 ? 1.12 : 1) * (this.slowT > 0 ? 0.55 : 1)
    this.v += (top - this.v) * (1 - Math.exp(-dt * 2.6))
    const left = stop - this.s
    if (left < 9) this.v = Math.min(this.v, Math.max(1.4, left * 1.3))
    const was = this.s
    this.s = Math.min(stop, this.s + this.v * dt)
    const from = this.lat
    this.steer(dt, left < 10 ? 0 : k, RANGE)
    const round = partWay(this.s, this.lat, from)
    if (round !== this.lat) {
      this.lat = round
      this.latV = 0
      this.steerLat = partWay(this.s, this.steerLat, from)
    }
    if (left < 10) {
      this.steerLat += (1.6 - this.steerLat) * (1 - Math.exp(-dt * 2))
    }
    if (was <= LANE_END && this.s > LANE_END) this.enter('ice')
    this.collect(dt)
    this.throughGates(was)
    this.bumps()
    if (this.cookieEaten < 0 && this.s > COOKIE - 0.7 && this.s < COOKIE + 6) {
      this.cookieEaten = 0
      this.giantT = 0
      const p = this.cookie.position
      for (let i = 0; i < 26; i++) this.sparks.emit(p.x, p.y, p.z, (Math.random() - 0.5) * 6, Math.random() * 5, -4 + Math.random() * 3, 0.9, 0.24, i % 2 ? 0 : 1)
      rideSfx.munch()
      rideSfx.grow()
      this.tower.jump(1.2)
      this.events.moment('cookie')
    }
    if (!this.trainGo && this.s > BRIDGE - 44) {
      this.trainGo = true
      rideSfx.train()
      this.events.moment('train')
    }
    if (left < 0.05) {
      this.setMode('board')
      this.rig.setShot(this.shot(), true)
      this.v = 0
      this.latV = 0
      this.santa.wave()
      this.events.moment('aboard')
      // The tower hops into the sack, top box first.
      let i = 0
      for (let b = this.tower.take(); b; b = this.tower.take()) {
        const g = solid(merge(gift(b.kind, b.kind === 6 ? 0.52 : 0.36)), this.bag)
        g.position.copy(b.at)
        this.scene.add(g)
        this.loads.push({ g, from: b.at, t: 0, wait: 0.35 + i++ * 0.09 })
      }
    }
  }

  private collect(dt: number) {
    void dt
    const reach = PACE.magnet * (this.size > 1.3 ? 1.5 : 1)
    PRESENTS.forEach((p, i) => {
      if (this.taken[i] || Math.abs(p.s - this.s - 0.4) > 0.9 || Math.abs(p.lat - this.lat) > reach) return
      this.taken[i] = true
      this.counts.gifts++
      const at = tmp2.set(cx(p.s) + p.lat, base(p.s) + 0.5, -p.s)
      this.tower.add(i % 6, at)
      this.plus(at)
      this.sparks.burst(at.x, at.y + 0.2, at.z, 9, 2.6, 3.2, 0.15)
      rideSfx.plus(this.tower.count - 1)
      if (this.counts.gifts === 1) this.events.moment('first')
      this.report()
    })
  }
  private plus(at: Vector3) {
    const p = this.pluses.reduce((a, b) => (b.t > a.t ? b : a))
    p.t = 0
    p.at.copy(at).y += 1
  }

  private throughGates(was: number) {
    GATES.forEach((g, i) => {
      const gate = this.gates[i]
      if (gate.used || was > g.s || this.s < g.s) return
      const right = this.lat >= 0
      const id: WearId = right ? g.right : g.left
      gate.used = 1
      gate.items[right ? 1 : 0].visible = false
      this.costume.put(id)
      this.avatar.twirl()
      const p = this.spot(tmp2)
      for (let n = 0; n < 60; n++) {
        const a = (n / 60) * Math.PI * 6
        this.sparks.emit(p.x + Math.cos(a) * 0.8, p.y + 0.2 + (n / 60) * 1.7, p.z - 0.6 + Math.sin(a) * 0.8, Math.cos(a) * 1.4, 1 + Math.random() * 2, -this.v * 0.8 + Math.sin(a) * 1.4, 0.7 + Math.random() * 0.5, 0.2, n)
      }
      rideSfx.gate()
      this.events.moment('gate', id)
      this.report()
    })
  }

  private bumps() {
    const giant = this.size > 1.4
    for (const m of this.men) {
      if (m.hit || Math.abs(m.s - this.s - 0.3) > 0.8 || Math.abs(m.lat - this.lat) > (giant ? 2.3 : 0.85)) continue
      m.hit = true
      this.counts.bumps++
      const p = m.root.position
      if (giant) {
        // She's enormous: the snowman flies off into the bank, laughing in snow.
        m.t = 0
        m.away = new Vector3(Math.sign(m.lat - this.lat || 1) * (3 + Math.random() * 2), 6.5, -9)
        this.flakes.burst(p.x, p.y + 0.8, p.z, 24, 4, 5, 0.34)
        rideSfx.poof()
        this.events.moment('giant')
      } else {
        m.t = 0
        this.slowT = 0.45
        this.jolt(3.2)
        this.flakes.burst(p.x, p.y + 0.9, p.z, 14, 2.4, 3.4, 0.24)
        rideSfx.snowman()
        this.events.moment('bump')
      }
    }
    for (const b of this.balls) {
      if (b.state !== 'roll' || Math.abs(b.s - this.s) > 0.9 || Math.abs(b.lat - this.lat) > (giant ? 2 : 1)) continue
      b.state = 'gone'
      b.root.visible = false
      this.counts.bumps++
      const p = b.root.position
      this.flakes.burst(p.x, p.y + 0.8, p.z, 34, 3.6, 4.6, 0.36)
      rideSfx.poof()
      if (!giant) {
        this.slowT = 0.4
        this.jolt(3.6)
        this.avatar.twirl()
      }
      this.events.moment('snowball')
    }
    for (const k of this.skaters) {
      if (k.spinT >= 0 || Math.abs(k.s - this.s) > 0.8 || Math.abs(k.lat - this.lat) > 0.9) continue
      k.spinT = 0
      k.a.hop()
      rideSfx.penguin()
      this.jolt(2)
    }
  }
  private jolt(v: number) {
    if (this.hopY < 0.05) this.hopV = v
    this.tower.jump(v / 3.2)
  }

  // ---------------------------------------------------------------- aboard, and up

  private climbIn(now = false) {
    this.sled.add(this.her)
    this.her.scale.setScalar(1)
    this.her.position.set(0.46, 0.9, -0.3)
    this.her.rotation.set(0, Math.PI, 0)
    this.avatar.place(0, 0, 0, 0)
    this.avatar.setPose('sit')
    this.lat = this.steerLat = this.latV = 0
    this.hopY = this.hopV = 0
    this.size = 1
    this.giantT = -1
    if (!now) {
      const p = this.her.getWorldPosition(tmp)
      this.sparks.burst(p.x, p.y + 0.5, p.z, 20, 2.4, 3, 0.18)
    }
  }
  private board(dt: number) {
    // She hops up beside Santa once the presents are in, and off they go.
    const t = this.modeT
    if (this.her.parent !== this.sled) {
      const k = clamp((t - 1.7) / 0.6)
      if (k > 0) {
        const to = this.sled.localToWorld(tmp2.set(0.46, 0.9, -0.3))
        const from = tmp.set(cx(SLEIGH - 3.4) + this.steerLat, 0, -(SLEIGH - 3.4))
        this.her.position.lerpVectors(from, to, smooth(k))
        this.her.position.y += bell(k) * 1.3
      }
      if (k >= 1) this.climbIn()
      void dt
      return
    }
    if (!this.told) {
      this.told = true
      this.santa.wave()
      this.events.moment('job')
    }
    // (Long enough for Santa's two lines, so Sparkle's how-to is over before the first chimney.)
    if (t > 6.4) {
      this.setMode('fly')
      this.lastSteer = this.time
      this.flown = false
      this.s = SLEIGH
      this.v = 1.5
      this.steerLat = this.lat = 0
      rideSfx.takeoff()
      this.santa.laugh()
      // (Santa has said what the presents are for; now Sparkle says how, before the first chimney.)
      this.events.moment('takeoff')
      this.enter('fly')
      this.deer.forEach((d) => d.hop())
    }
  }

  private fly(dt: number, k: number) {
    this.v += (PACE.fly - this.v) * (1 - Math.exp(-dt * 0.9))
    const was = this.s
    this.s += this.v * dt
    this.steer(dt, k, FLY_RANGE)
    const ending = this.s > FLY.to - 26
    if (ending) this.steerLat *= Math.exp(-dt * 2.4)
    for (const [i, h] of this.houses.entries()) {
      const line = h.s - DROP
      if (h.lit >= 0 || was > line || this.s < line) continue
      // A chimney or two missed: the next ones come from further off (nobody says so).
      if (Math.abs(h.lat - this.lat) > PACE.chimney + Math.min(2.4, this.misses * 0.8)) {
        this.misses++
        continue
      }
      this.misses = 0
      h.lit = 0
      const [x, y, z] = HOUSE.chimney
      const to = h.root.localToWorld(new Vector3(x, y + 0.1, z))
      const from = this.sled.localToWorld(new Vector3(0, 1.2, 0.6))
      rideSfx.drop()
      this.throw(i % 6, 0.6, from, to, 0.68, () => {
        h.lit = 0.001
        h.lights.visible = true
        this.set.awake[i].visible = true
        h.beam.visible = false
        this.housesLit++
        this.counts.houses++
        rideSfx.house(this.housesLit - 1)
        this.sparks.burst(to.x, to.y + 0.3, to.z, 34, 3, 7, 0.26)
        this.events.moment(this.housesLit === 7 ? 'halfway' : 'house', this.housesLit)
        this.report()
      })
    }
    const y = this.air()
    STARS.forEach((st, i) => {
      if (this.starGot[i] || was > st.s || this.s < st.s) return
      if (Math.abs(st.lat - this.lat) > 1.7) {
        this.starRun = 0
        return
      }
      this.starGot[i] = true
      this.counts.stars++
      rideSfx.star(this.starRun++)
      this.sparks.burst(cx(st.s) + st.lat, y + 1.2, -st.s, 12, 3, 3, 0.2, 0)
    })
    if (this.s >= FLY.to) {
      this.setMode('circle')
      this.events.moment('arrive')
      this.santa.laugh()
    }
  }
  private air() { return air(this.s) }
  private throw(kind: number, size: number, from: Vector3, to: Vector3, dur: number, done: () => void) {
    const g = solid(merge(gift(kind, size)), this.bag)
    g.position.copy(from)
    this.scene.add(g)
    this.drops.push({ g, from: from.clone(), to: to.clone(), t: 0, dur, done })
  }

  // ---------------------------------------------------------------- the big tree

  /** Everyone in front of the tree (a cut: they've landed). */
  private stage() {
    const c = tmp2.set(cx(TREE_S), 0, -TREE_S).clone()
    this.scene.add(this.her)
    this.her.scale.setScalar(1)
    this.her.position.set(c.x + STAGE.her[0], 0, c.z + STAGE.her[1])
    this.her.rotation.set(0, 0, 0)
    this.avatar.place(0, 0, 0, 0)
    this.avatar.setPose('stand')
    this.scene.add(this.santa.root)
    this.santa.sitting = false
    this.santa.reins = 0
    this.santa.root.scale.setScalar(1)
    this.santa.root.position.set(c.x + STAGE.santa[0], 0, c.z + STAGE.santa[1])
    this.santa.root.rotation.y = -0.1
    const up = ([x, z]: readonly [number, number]) => ground(TREE_S - z, x)
    this.elves.forEach((e, i) => e.place(c.x + STAGE.elves[i][0], up(STAGE.elves[i]), c.z + STAGE.elves[i][1], -STAGE.elves[i][0] * 7))
    this.sled.position.set(c.x + STAGE.sleigh[0], up(STAGE.sleigh), c.z + STAGE.sleigh[1])
    this.sled.rotation.set(0, -2.2, 0)
    this.deer.forEach((d, i) => {
      const [x, z] = i < 2 ? STAGE.deer[i] : [-4.9 - (i - 2) * 1.4, 12 - (i - 2) * 1.1]
      d.root.position.set(c.x + x, up([x, z]), c.z + z)
      d.root.rotation.set(0, Math.PI + (i < 2 ? -0.45 : 0.5), 0)
      d.run = 0
    })
    this.reins.forEach((r) => (r.visible = false))
    this.s = TREE_S - 13
    this.setMode('tree')
    this.enter('tree')
    this.rings.forEach((r, i) => {
      if (i < this.lit) {
        r.g.visible = true
        r.t = 1
      }
    })
    this.sparks.burst(c.x, 1.5, c.z + 14, 40, 6, 5, 0.25)
    this.report()
    if (this.lit >= TREE.rings) this.setMode('star')
  }
  private light() {
    if (this.mode !== 'tree' || this.ringBusy > 0 || this.lit >= TREE.rings) return
    const i = this.lit
    this.ringBusy = 0.75
    this.lit++
    const c = tmp.set(cx(TREE_S), 0, -TREE_S)
    const { y, r } = ringAt(i)
    // She points her horn, presents fly up out of the sack, and the ring comes on where they land.
    this.avatar.react('hop')
    for (let k = 0; k < 4; k++) {
      const a = 0.5 + k * 0.72
      const to = new Vector3(c.x + Math.cos(a) * r * 0.9, y + 0.6, c.z + Math.sin(a) * r * 0.9)
      this.throw((i + k) % 6, 0.6, this.her.position.clone().add(tmp2.set(0, 1.3, 0.1)), to, 0.45 + k * 0.05, () => {
        this.sparks.burst(to.x, to.y, to.z, 16, 3.4, 3.4, 0.26)
        if (k) return
        const ring = this.rings[i]
        ring.g.visible = true
        ring.t = 0
        rideSfx.ring(i)
        this.elves[i % this.elves.length].hop()
        this.santa.hop()
        this.events.moment('ring', this.lit)
        this.report()
        if (this.lit >= TREE.rings) {
          this.setMode('star')
          this.modeT = -0.7
        }
      })
    }
  }
  /** The last thing: a star flies out of her horn, up the tree and onto its top. */
  private starUp() {
    const c = tmp.set(cx(TREE_S), 0, -TREE_S)
    const t = this.modeT
    const k = clamp(t / 1.7)
    if (t < 0) return
    if (!this.star.visible) {
      this.star.visible = true
      rideSfx.gate()
      this.events.moment('star')
    }
    const from = tmp2.copy(this.her.position).add(new Vector3(0, 1.5, 0.2))
    const a = (1 - k) * 7
    const top = new Vector3(c.x, ringAt(5).y + 2.6, c.z)
    this.star.position.lerpVectors(from, top, smooth(k))
    this.star.position.x += Math.sin(a) * 2.6 * bell(k)
    this.star.position.z += 3.2 * bell(k)
    this.star.scale.setScalar(0.25 + 0.95 * smooth(k))
    if (k < 1) this.sparks.emit(this.star.position.x, this.star.position.y, this.star.position.z, (Math.random() - 0.5) * 2, -1, (Math.random() - 0.5) * 2, 0.9, 0.24, 0)
    else {
      this.setMode('done')
      rideSfx.top()
      rideSfx.cheer()
      this.sparks.burst(top.x, top.y, top.z, 90, 7, 7, 0.34)
      this.avatar.showOff('curtsy')
      this.elves.forEach((e) => { e.pull('happy', true); e.hop() })
      this.santa.laugh()
      this.events.finale()
    }
  }

  // ---------------------------------------------------------------- drawing her

  private placeHer(dt: number, t: number) {
    const running = this.mode === 'run' || this.mode === 'ready'
    if (this.giantT >= 0 && running) {
      this.giantT += dt
      if (this.giantT > GIANT_S) {
        this.giantT = -1
        rideSfx.shrink()
      }
    }
    const big = this.giantT >= 0 ? 2.1 : 1
    this.size += (big - this.size) * (dt ? 1 - Math.exp(-dt * 5) : 1)
    this.hopV -= 13 * dt
    this.hopY = Math.max(0, this.hopY + this.hopV * dt)
    if (this.hopY === 0) this.hopV = Math.max(0, this.hopV)
    let speed = 0
    if (this.mode === 'run' || this.mode === 'ready' || (this.mode === 'board' && this.modeT <= 1.7 && this.her.parent === this.scene)) {
      this.spot(this.her.position)
      this.her.scale.setScalar(this.size * (1 + (this.size > 1.05 ? 0.02 * Math.sin(t * 20) * (big - this.size) : 0)))
      // (She waves hello, then turns to watch the sleigh go over.)
      const want = this.mode === 'ready' ? (this.spillT > 0.7 ? Math.PI - 0.5 : 0) : this.mode === 'board' ? Math.PI - 0.35 : Math.PI + Math.atan2(-(dcx(this.s) * this.v + this.latV), Math.max(3, this.v))
      this.yaw += (want - this.yaw) * (dt ? 1 - Math.exp(-dt * 12) : 1)
      const lean = clamp(this.latV / 12, -0.5, 0.5)
      this.roll += (lean - this.roll) * (dt ? 1 - Math.exp(-dt * 9) : 1)
      // On the river she skates: long leans from side to side in place of steps.
      const ice = this.mode === 'run' && this.s > LANE_END + 2 && this.s < SLEIGH - 12
      const glide = ice ? Math.sin(t * 4.4) * 0.13 : 0
      this.her.rotation.set(0, this.yaw + glide * 0.8, -this.roll - glide, 'YXZ')
      speed = this.mode === 'run' ? (ice ? 0.9 : this.v * 0.62) : 0
      this.avatar.setWind(clamp(this.v / 9))
      if (this.mode === 'run' && dt && Math.random() < dt * 26) {
        const p = this.her.position
        if (ice) this.flakes.emit(p.x + (Math.random() - 0.5) * 0.4, p.y + 0.06, p.z + 0.2, -this.latV * 0.3 + (Math.random() - 0.5), 1.1, 1, 0.5, 0.12)
        else this.flakes.emit(p.x + (Math.random() - 0.5) * 0.5, p.y + 0.05, p.z + 0.3, (Math.random() - 0.5) * 1.4, 1.5 + Math.random(), 0.6, 0.5, 0.15)
        if (this.costume.code) this.sparks.emit(p.x + (Math.random() - 0.5) * 0.7, p.y + 0.3 + Math.random() * 0.8, p.z + 0.3, (Math.random() - 0.5) * 0.6, 0.8, 0.5, 0.8, 0.11)
      }
    }
    this.avatar.update(dt, t, speed)
    this.costume.update(dt, t, clamp(this.v / 9) * (this.mode === 'run' || this.mode === 'fly' || this.mode === 'circle' ? 1 : 0))
    if (this.tower.boxes.length) {
      const { head } = this.avatar.rig
      this.her.updateMatrixWorld(true)
      const foot = head.localToWorld(tmp2.set(0, 0.5, 0.02))
      this.tower.update(dt, t, foot, 0.8 + 0.2 * this.size, this.yaw)
    }
  }

  private placeSleigh(dt: number, t: number) {
    const m = this.mode
    if (m === 'tree' || m === 'star' || m === 'done') {
      this.santa.cheer += ((m === 'done' ? 1 : 0) - this.santa.cheer) * (1 - Math.exp(-dt * 5))
      this.santa.update(dt, t)
      this.deer.forEach((d) => d.update(dt, t))
      return
    }
    const spill = this.spillT
    const flying = m === 'fly' || m === 'circle' || spill >= 0
    /** A point `d` m ahead of the sleigh on its way, and which way it heads there. */
    const ahead = (d: number, out: Vector3) => {
      if (m === 'circle') return this.circle.getPointAt(clamp((this.modeT * 16.7 + 6 + d) / this.circleLength), out)
      if (spill >= 0) {
        const p = spillAt(spill + d / spillAt(spill).v)
        return out.set(cx(p.s) + p.lat, p.y, -p.s)
      }
      const s = (flying ? this.s : SLEIGH) + d
      return out.set(cx(s) + (flying ? this.lat + this.latV * (d / Math.max(5, this.v)) * 0.75 : 0), flying ? air(s) : 0, -s)
    }
    const turn = (o: Object3D, d: number, roll: number) => {
      ahead(d + 0.7, tmp)
      ahead(d - 0.7, tmp2)
      const [dx, dy, dz] = [tmp.x - tmp2.x, tmp.y - tmp2.y, tmp.z - tmp2.z]
      o.rotation.set(Math.atan2(dy, Math.hypot(dx, dz)), Math.atan2(-dx, -dz), roll, 'YXZ')
      ahead(d, o.position)
    }
    // (On the way over it rocks in the wind: that's what tips the presents out.)
    const rock = spill >= 0 ? 0.34 * Math.sin(spill * 5.5) * clamp(2.4 - spill / 2.5) : 0
    const roll = flying && spill < 0 ? clamp(-this.latV / 14, -0.42, 0.42) + (m === 'circle' ? 0.22 : 0) : 0
    // (On the lane the roll is hers: placeHer.)
    if (m === 'fly' || m === 'circle' || m === 'board') this.roll += (roll - this.roll) * (dt ? 1 - Math.exp(-dt * 8) : 1)
    turn(this.sled, 0, spill >= 0 ? rock : flying ? this.roll : 0)
    if (flying) this.sled.position.y += 0.05 * Math.sin(t * 5)
    this.deer.forEach((d, i) => {
      const far = i < 2 ? 3.5 : 5.6
      turn(d.root, far, spill >= 0 ? rock * 0.4 : flying ? this.roll * 0.7 : 0)
      tmp.set(i % 2 ? 0.5 : -0.5, flying ? 0.12 : 0, 0).applyQuaternion(d.root.quaternion)
      d.root.position.add(tmp)
      d.run += ((flying ? 1 : 0) - d.run) * (1 - Math.exp(-dt * 4))
      d.update(dt, t)
    })
    this.santa.update(dt, t)
    // The reins: his mittens to each pair, and pair to pair.
    this.sled.updateMatrixWorld(true)
    this.deer.forEach((d) => d.root.updateMatrixWorld(true))
    const strand = (i: number, a: Vector3, b: Vector3) => {
      const r = this.reins[i]
      r.position.lerpVectors(a, b, 0.5)
      const d = b.clone().sub(a)
      r.scale.set(1, d.length(), 1)
      r.quaternion.setFromUnitVectors(UP, d.normalize())
    }
    for (const s of [0, 1]) {
      const x = s ? 0.24 : -0.24
      const back = this.deer[s].root.localToWorld(new Vector3(-x * 0.9, 0.95, 0.1))
      strand(s, this.sled.localToWorld(new Vector3(x * 2.4, 1.3, -1.35)), back)
      strand(2 + s, back, this.deer[2 + s].root.localToWorld(new Vector3(-x * 0.9, 0.95, 0.1)))
      strand(4 + s, this.sled.localToWorld(new Vector3(-0.42 + x * 1.1, 1.42, -0.72)), this.sled.localToWorld(new Vector3(x * 2.4, 1.3, -1.35)))
    }
    // Stardust off the runners.
    if (flying && dt) for (const s of [-1, 1]) {
      const p = this.sled.localToWorld(tmp.set(s * 0.8, 0.05, 1.5))
      if (Math.random() < dt * 80) this.sparks.emit(p.x, p.y, p.z, (Math.random() - 0.5) * 0.8, -0.2 + Math.random() * 0.6, 1.4, 1.3, 0.09 + Math.random() * 0.08)
    }
  }
  private get circleLength() { return (this.circleL ??= this.circle.getLength()) }
  private circleL: number | undefined

  // ---------------------------------------------------------------- the way

  private updateWay(dt: number, t: number) {
    const on = this.section === 'lane' || this.section === 'ice'
    // The presents: near ones only.
    const n = new Array(6).fill(0)
    if (on) PRESENTS.forEach((p, i) => {
      if (this.taken[i] || p.s < this.s - 6 || p.s > this.s + 75) return
      const k = 1 + 0.06 * Math.sin(t * 4 + i)
      // At the start each one tumbles off Santa's sleigh as it goes over, and bounces once.
      let up = 0
      if (this.spillT >= 0) {
        const f = (this.spillT - spillTime(p.s)) / SPILL.drop
        if (f <= 0) return
        up = f < 1 ? (SPILL.high + 0.4) * (1 - f * f) : f < 1.5 ? 0.7 * bell((f - 1) * 2) : 0
        if (f >= 1 && !this.landed[i]) {
          this.landed[i] = true
          this.flakes.burst(cx(p.s) + p.lat, base(p.s) + 0.1, -p.s, 7, 1.6, 2, 0.16)
          if (p.s < 45) rideSfx.snow()
        }
      }
      mtx.compose(tmp.set(cx(p.s) + p.lat * clamp(1 - up / 9), base(p.s) + 0.22 + 0.13 * Math.sin(t * 3 + i * 0.7) + up, -p.s), quat.setFromAxisAngle(UP, t * 1.4 + i), scl.set(k, k, k))
      this.giftMeshes[i % 6].setMatrixAt(n[i % 6]++, mtx)
    })
    this.giftMeshes.forEach((m, k) => {
      m.count = n[k]
      m.visible = n[k] > 0
      m.instanceMatrix.needsUpdate = true
    })
    this.gates.forEach((g, i) => {
      g.group.visible = Math.abs(GATES[i].s - this.s) < 90
      g.items.forEach((it, k) => {
        it.rotation.y = Math.sin(t * 1.5 + k * 1.4) * 0.65
        it.position.y = 1.55 + 0.08 * Math.sin(t * 2.4 + k)
      })
      g.portals.forEach((p, k) => ((p.material as MeshBasicMaterial).opacity = (g.used ? 0.06 : 0.17) + 0.05 * Math.sin(t * 3 + k)))
    })
    for (const m of this.men) {
      m.root.visible = m.s > this.s - 14 && m.s < this.s + 95 && on
      if (!m.root.visible) continue
      if (m.t >= 0) m.t += dt
      if (m.away) {
        const p = m.root.position
        p.addScaledVector(m.away, dt)
        m.away.y -= 12 * dt
        m.root.rotation.x -= dt * 9
        m.root.rotation.z += dt * 5
        if (p.y < -1) m.s = -999
        continue
      }
      // The head pops off, spins twice and lands back on; the rest wobbles like jelly.
      const k = m.t < 0 ? 0 : clamp(m.t / 1.05)
      m.head.position.y = 1.24 + (k > 0 && k < 1 ? Math.sin(k * Math.PI) * 1.9 : 0)
      m.head.rotation.y = k * Math.PI * 4
      const w = m.t < 0 ? 0 : Math.exp(-m.t * 2.4)
      m.root.rotation.z = 0.035 * Math.sin(t * 1.6 + m.s) + w * 0.4 * Math.sin(m.t * 15)
      m.body.scale.y = 1 + w * 0.14 * Math.sin(m.t * 19)
      if (m.t > 3) m.t = -1
    }
    for (const b of this.balls) {
      if (b.state === 'wait' && this.section !== 'fly' && this.s > b.from - 34 && this.s < b.from) {
        b.state = 'roll'
        b.s = b.from + 20
        b.root.visible = true
      }
      if (b.state !== 'roll') continue
      b.s -= 5.2 * dt
      if (b.s < this.s - 9) {
        b.state = 'gone'
        b.root.visible = false
      }
      b.root.position.set(cx(b.s) + b.lat, 0, -b.s)
      b.ball.rotation.x += (5.2 * dt) / 0.72
      if (dt && Math.random() < dt * 14) this.flakes.emit(b.root.position.x + (Math.random() - 0.5), 0.15, b.root.position.z - 0.4, (Math.random() - 0.5) * 2, 1.6, -1, 0.5, 0.18)
    }
    this.skaters.forEach((k, i) => {
      k.a.root.visible = on && Math.abs(k.s - this.s) < 70
      if (!k.a.root.visible) return
      const w = t * 0.95 + i * 2
      k.lat = SKATERS[i].lat + 2.1 * Math.sin(w)
      k.a.root.position.set(cx(k.s) + k.lat, 0, -k.s)
      k.a.root.rotation.y = Math.cos(w) > 0 ? 1.1 : -1.1
      k.a.lean = 0.14
      if (k.spinT >= 0) {
        k.spinT += dt
        k.a.root.rotation.y += k.spinT * 15 * Math.max(0, 1 - k.spinT / 1.4)
        if (k.spinT > 3) k.spinT = -1
      }
      k.a.update(dt, t)
    })
    this.fans.forEach((f, i) => {
      const ds = FANS[i][0] - this.s
      f.root.visible = on && ds > -12 && ds < 70
      if (!f.root.visible) return
      f.turnTo(this.her.position.x, this.her.position.z)
      if (dt && ds < 24 && ds > 0 && Math.random() < dt * 1.1) f.wave()
      f.armsUp += ((ds < 11 && ds > -8 ? 1 : 0) - f.armsUp) * (1 - Math.exp(-dt * 6))
      if (dt && ds < 9 && ds > -6 && Math.random() < dt * 2.2) f.hop()
      f.update(dt, t)
    })
    this.cookie.visible = on && this.cookieEaten < 0 && Math.abs(COOKIE - this.s) < 90
    this.cookie.rotation.set(0, Math.sin(t * 1.3) * 0.5, Math.sin(t * 0.9) * 0.15)
    // It slides over to wherever she is: nobody misses the giant cookie.
    if (this.cookie.visible) this.cookie.position.x += (cx(COOKIE) + this.lat * smooth(clamp(1 - (COOKIE - this.s) / 22)) - this.cookie.position.x) * Math.min(1, dt * 8)
    this.cookie.position.y = 1.55 + 0.12 * Math.sin(t * 2)
    const near = on && Math.abs(BRIDGE - this.s) < 110
    if (this.trainGo && dt) this.trainX -= 4.4 * dt
    if (this.trainX < -34) {
      this.trainX = 34
      this.trainGo = false
    }
    this.train.forEach((c, i) => {
      const x = this.trainX + i * 2.05
      c.visible = near && Math.abs(x) < 17
      c.position.set(cx(BRIDGE) + x, 5.72 + 0.03 * Math.abs(Math.sin(t * 9 + i)), -BRIDGE)
      c.rotation.set(0, Math.PI, 0.012 * Math.sin(t * 8 + i))
    })
    if (this.trainGo && near && dt && Math.random() < dt * 9 && Math.abs(this.trainX) < 16) this.flakes.emit(cx(BRIDGE) + this.trainX - 0.85, 7.7, -BRIDGE, 1.6, 3.2, 0, 1.1, 0.5)
    // Presents leaving her tower for the sack.
    this.loads = this.loads.filter((l) => {
      if ((l.wait -= dt) > 0) return true
      l.t += dt / 0.5
      const to = this.sled.localToWorld(tmp2.set(0, 1.35, 0.86))
      l.g.position.lerpVectors(l.from, to, smooth(clamp(l.t)))
      l.g.position.y += bell(clamp(l.t)) * 1.7
      l.g.rotation.y += dt * 9
      if (l.t < 1) return true
      l.g.removeFromParent()
      rideSfx.plus(this.loads.length)
      this.sparks.burst(to.x, to.y, to.z, 6, 2, 3, 0.16)
      return false
    })
  }

  private updateVillage(dt: number, t: number) {
    const on = this.section === 'fly'
    for (const h of this.houses) {
      h.root.visible = on && h.s > this.s - 22 && h.s < this.s + 130 || this.mode === 'circle' && h.s > FLY.to - 120
      if (!h.root.visible) continue
      if (h.lit < 0) (h.beam.material as MeshBasicMaterial).opacity = 0.46 + 0.14 * Math.sin(t * 4 + h.s)
      if (h.lit > 0 && h.lit < 1) {
        h.lit = Math.min(1, h.lit + dt / 0.6)
        const k = 1 - Math.exp(-6 * h.lit) * Math.cos(h.lit * 15)
        h.root.scale.set(TARGET_SIZE * (2 - k), TARGET_SIZE * k, TARGET_SIZE * (2 - k))
        if (h.lit >= 1) h.root.scale.setScalar(TARGET_SIZE)
      }
    }
    let n = 0
    if (on) STARS.forEach((s, i) => {
      if (this.starGot[i] || s.s < this.s - 3 || s.s > this.s + 95) return
      mtx.compose(tmp.set(cx(s.s) + s.lat, FLY.y + 1.15 + 0.3 * Math.sin(s.s / 9), -s.s), quat.setFromAxisAngle(UP, Math.sin(t * 2 + i) * 0.7), scl.setScalar(1 + 0.1 * Math.sin(t * 5 + i)))
      this.stars.setMatrixAt(n++, mtx)
    })
    this.stars.count = n
    this.stars.visible = n > 0
    this.stars.instanceMatrix.needsUpdate = true
  }

  private updateTree(dt: number, t: number) {
    this.ringBusy -= dt
    for (const r of this.rings) if (r.t >= 0 && r.t < 1) {
      r.t = Math.min(1, r.t + dt / 0.55)
      const k = r.t >= 1 ? 1 : 1 - Math.exp(-5.5 * r.t) * Math.cos(r.t * 13)
      r.g.scale.set(0.8 + 0.2 * k, 1, 0.8 + 0.2 * k)
    }
    this.star.rotation.y = Math.sin(t * 0.9) * 0.35
    this.rays.rotation.z = t * 0.12
    const done = this.mode === 'done'
    ;(this.rays.material as MeshBasicMaterial).opacity += ((done ? 0.5 : 0) - (this.rays.material as MeshBasicMaterial).opacity) * 0.05
    if (this.mode !== 'tree' && this.mode !== 'star' && !done) return
    this.elves.forEach((e, i) => {
      e.armsUp += ((done ? 1 : 0) - e.armsUp) * (1 - Math.exp(-dt * 6))
      if (dt && Math.random() < dt * (done ? 1.3 : 0.1)) e.hop()
      if (dt && !done && Math.random() < dt * 0.09) e.wave()
      e.headTurn = done ? 0 : 0.25 * Math.sin(t * 0.7 + i * 2)
      e.update(dt, t)
    })
    // Fireworks over the village.
    if (done && dt && (this.fireT -= dt) <= 0) {
      this.fireT = 0.42 + Math.random() * 0.4
      const c = tmp.set(cx(TREE_S), 0, -TREE_S)
      const p = tmp2.set(c.x + (Math.random() - 0.5) * 19, 10 + Math.random() * 8, c.z - 3 + Math.random() * 6)
      const color = Math.floor(Math.random() * 4)
      for (let i = 0; i < 46; i++) {
        const a = Math.acos(1 - (2 * (i + 0.5)) / 46)
        const b = i * 2.39996
        const v = 7 + Math.random() * 1.5
        this.sparks.emit(p.x, p.y, p.z, Math.sin(a) * Math.cos(b) * v, Math.cos(a) * v + 1.5, Math.sin(a) * Math.sin(b) * v, 1.1 + Math.random() * 0.4, 0.3, i % 5 ? color : 0)
      }
      if (this.modeT < 6) if (!this.hushed) rideSfx.firework()
    }
  }

  private updateBits(dt: number, t: number) {
    void t
    this.drops = this.drops.filter((d) => {
      d.t += dt / d.dur
      const k = clamp(d.t)
      d.g.position.lerpVectors(d.from, d.to, k)
      d.g.position.y += bell(k) * 1.4
      d.g.rotation.set(k * 5, k * 7, 0)
      if (d.t < 1) return true
      d.g.removeFromParent()
      d.done()
      return false
    })
    for (const p of this.pluses) {
      p.sprite.visible = p.t < 1
      if (p.t >= 1) continue
      p.t += dt / 0.75
      const k = clamp(p.t)
      p.sprite.position.copy(p.at)
      p.sprite.position.y += k * 1.5
      p.sprite.position.z -= this.v * k * 0.72
      const size = (0.9 + 0.35 * Math.sin(Math.min(1, k * 3) * Math.PI)) * 0.95
      p.sprite.scale.set(size * 1.5, size, 1)
      p.sprite.material.opacity = 1 - span(k, 0.65, 1)
    }
    this.pulses = this.pulses.filter((p) => {
      p.t -= dt
      if (Math.random() < dt * 22) this.sparks.emit(p.x + (Math.random() - 0.5) * 0.3, p.y, p.z, (Math.random() - 0.5) * 1.4, 3.4 + Math.random() * 1.6, (Math.random() - 0.5) * 1.4, 1.2, 0.3)
      return p.t > 0
    })
    this.sparks.update(dt)
    this.flakes.update(dt)
  }

  // ---------------------------------------------------------------- the camera

  private shot(): Shot {
    const { tall, mode } = this
    if (mode === 'board') {
      // From the side, so she sees his face and the presents fly in; then round behind for the ride.
      const out = smooth(clamp((this.modeT - 4.7) / 1.3))
      const top = clamp(1 - this.modeT / 1.2) * Math.min(5, this.tower.height)
      const c = new Vector3(cx(SLEIGH) + 0.3, 1.35 + top * 0.3, -(SLEIGH - 0.4 + out * 1.6))
      return { center: c, half: tall ? new Vector3(2.5, 1.9 + top * 0.3, 2.6) : new Vector3(3.4, 1.6 + top * 0.3, 2.4), yaw: 128 * (1 - out), pitch: 11 + 2 * out }
    }
    if (mode === 'circle') {
      const c = new Vector3(cx(TREE_S), 8.4, -TREE_S + 4)
      const k = clamp(this.modeT / 2)
      const p = this.sled.position
      return { center: c.lerpVectors(p, c, 0.25 + 0.75 * smooth(k)), half: tall ? new Vector3(13.5, 10, 6) : new Vector3(12.5, 8.6, 6), yaw: 6, pitch: 8, maxDist: 60 }
    }
    if (mode === 'fly') {
      const s = this.s + 5.5
      const low = 1 - smooth(clamp((this.s - SLEIGH) / 30))
      const c = new Vector3(cx(s) + this.lat * 0.62, this.air() - 0.1 + low, -s)
      return { center: c, half: tall ? new Vector3(3.7, 1.9, 6.6) : new Vector3(6, 1.9, 5), yaw: -Math.atan(dcx(this.s)) * TO_DEG * 0.8, pitch: 17 - 4 * low, maxDist: 24 }
    }
    const top = this.tower.height * (0.8 + 0.2 * this.size) + (this.size - 1) * 1.25
    const ahead = 4 + this.v * this.rig.lag
    const s = this.s + ahead
    const c = new Vector3(cx(s) + this.lat * 0.45, base(this.s + 2) + 1 + top * 0.18, -s)
    if (mode === 'ready') {
      // Close on her for her wave, then back and up to see the sleigh go over and the presents come down.
      const k = smooth(clamp((this.spillT - 0.3) / 0.9))
      return { center: new Vector3(cx(1.5) + 0.2 * k, 0.95 + (tall ? 2.3 : 2.2) * k, -1.5 - 2.5 * k), half: tall ? new Vector3(1.9 + 1.2 * k, 1.1 + 2.4 * k, 2 + 2 * k) : new Vector3(2.8 + 2 * k, 1.1 + 2.1 * k, 2 + 2 * k), yaw: 0, pitch: 13 - 8 * k }
    }
    // (A phone on its side is so wide and low that her feet would be cut off: step back.)
    const k = (1 + top * 0.13) * (this.w > this.h * 1.8 ? 1.3 : 1)
    return { center: c, half: tall ? new Vector3(2.9 * k, 1.3 * k, 5.6) : new Vector3(4.4 * k, 1.3 * k, 3.9), yaw: -Math.atan(dcx(this.s)) * TO_DEG * 0.75, pitch: 12 + Math.min(8, top * 2.2), maxDist: 24 }
  }

  /** The tree from low down, everyone small in front of it, looking up. The star's climb lifts the view a little. */
  private treeCamera(dt: number) {
    const c = tmp.set(cx(TREE_S), 0, -TREE_S)
    const aspect = this.w / Math.max(1, this.h)
    const fov = aspect < 0.62 ? 68 : aspect < 1 ? 62 : 56
    const push = this.mode === 'done' ? smooth(clamp(this.modeT / 5)) : 0
    const z = (aspect < 0.62 ? 26.5 : aspect < 1 ? 25 : 23.4) + push * 1.2
    const drift = Math.sin(this.time * 0.16) * 0.5
    void dt
    this.rig.setCine({ eye: new Vector3(c.x + drift, 1.7, c.z + z), look: new Vector3(c.x + drift * 0.3, 1.7 + (aspect < 1 ? 1.9 : aspect > 1.8 ? 1.2 : 1.4), c.z + z - 10), fov, roll: 0 })
  }

  render() {
    this.renderer.render(this.scene, this.rig.camera)
    this.stats.calls = this.renderer.info.render.calls
    this.stats.tris = this.renderer.info.render.triangles
  }

  // ---------------------------------------------------------------- her finger

  private toScreen(v: Vector3) {
    const p = v.clone().project(this.rig.camera)
    return { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h, z: p.z }
  }
  pointerDown(x: number, y: number, id?: string) {
    this.wheel.down(x, y, this.time, id)
    this.steerLat = this.lat
  }
  pointerMove(x: number, y: number, downX: number, downY: number, held: boolean) { this.wheel.move(x, y, downX, downY, held) }
  pointerUp() { this.wheel.up() }

  tap(x: number, y: number, id?: string) {
    this.counts.taps++
    const staged = this.mode === 'tree' || this.mode === 'star' || this.mode === 'done'
    const n = id ? +id.split(':')[1] : 0
    const poked = (who: Poke) => {
      this.counts.pokes++
      this.events.poke(who)
    }
    if (id === 'santa') {
      this.santa.laugh()
      this.santa.hop()
      return poked('santa')
    }
    if (id?.startsWith('elf:') || id?.startsWith('fan:')) {
      const a = id.startsWith('elf:') ? this.elves[n] : this.fans[n]
      a.hop()
      a.wave()
      rideSfx.bells()
      return poked((id.startsWith('elf:') ? n : FANS[n][2]) === 0 ? 'pip' : 'elf')
    }
    if (id?.startsWith('deer:')) {
      this.deer[n].hop()
      rideSfx.reindeer()
      return poked('reindeer')
    }
    if (id?.startsWith('snowman:')) {
      this.men[n].t = 0
      rideSfx.snowman()
      return poked('snowman')
    }
    if (id?.startsWith('skater:')) {
      this.skaters[n].spinT = 0
      this.skaters[n].a.hop()
      rideSfx.penguin()
      return poked('penguin')
    }
    if (id?.startsWith('house:')) {
      const h = LANE_HOUSES[n]
      this.pulses.push({ x: cx(h.s) + h.lat, y: ground(h.s, h.lat) + 4.4, z: -h.s, t: 1.3 })
      rideSfx.knock()
      return poked('house')
    }
    if (id === 'train') {
      this.train.forEach((c, i) => this.sparks.burst(c.position.x, c.position.y + 1.2, c.position.z, i ? 4 : 10, 2, 3, 0.22))
      rideSfx.train()
      return poked('train')
    }
    if (staged) {
      if (this.mode === 'tree') {
        rideSfx.bells()
        // (Taps while the last ring is still flying up jingle and shake off a little snow.)
        if (this.ringBusy > 0) this.flakes.burst(cx(TREE_S) + (Math.random() - 0.5) * 5, 5 + Math.random() * 5, -TREE_S + 5, 10, 2, 1, 0.24)
        return this.light()
      }
      const c = tmp.set(cx(TREE_S), 6 + Math.random() * 6, -TREE_S + 4)
      this.sparks.burst(c.x + (Math.random() - 0.5) * 6, c.y, c.z, 24, 4, 4, 0.3)
      rideSfx.bells()
      return poked('tree')
    }
    // Under the sleigh every house answers: a knock, and magic up its chimney.
    if (this.mode === 'fly' || this.mode === 'circle') {
      const near = this.houses
        .map((h) => ({ h, at: h.root.localToWorld(new Vector3(...HOUSE.chimney)) }))
        .map((o) => ({ ...o, c: this.toScreen(o.at) }))
        .filter((o) => o.c.z < 1 && Math.hypot(o.c.x - x, o.c.y + 40 - y) < 90)
        .sort((a, b) => b.h.s - a.h.s)[0]
      if (near) {
        this.pulses.push({ x: near.at.x, y: near.at.y, z: near.at.z, t: 1 })
        rideSfx.knock()
        return poked('house')
      }
    }
    // The snow puffs where she pokes it, and the sky twinkles.
    this.raycaster.setFromCamera(new Vector2((x / this.w) * 2 - 1, -(y / this.h) * 2 + 1), this.rig.camera)
    const hit = this.raycaster.intersectObject(this.floor)[0]
    if (!hit || hit.distance > 60) {
      const p = this.raycaster.ray.at(24, tmp)
      this.sparks.burst(p.x, p.y, p.z, 18, 4, 3, 0.3, 0)
      return rideSfx.star(this.counts.taps % 10)
    }
    this.flakes.burst(hit.point.x, hit.point.y + 0.1, hit.point.z, 12, 2, 3.2, 0.24)
    rideSfx.snow()
  }

  placeAnchors() {
    const min = Math.min(this.w, this.h) < 500 ? 64 : 88
    const running = this.mode === 'run' || this.mode === 'ready'
    const staged = this.mode === 'tree' || this.mode === 'star' || this.mode === 'done'
    const riding = this.mode === 'board' || this.mode === 'fly' || this.mode === 'circle'
    const place = (el: HTMLElement, at: Vector3 | null, height: number) => {
      let show = false
      if (at) {
        const c = this.toScreen(at)
        const top = this.toScreen(tmp2.copy(at).setY(at.y + height / 2))
        const size = clamp(Math.abs(c.y - top.y) * 2.6, min, Math.min(this.w, this.h) * 0.8)
        show = c.z < 1 && c.x > -size / 2 && c.x < this.w + size / 2 && c.y > 0 && c.y < this.h + size / 2
        if (show) {
          el.style.transform = `translate3d(${(c.x - size / 2).toFixed(1)}px, ${(c.y - size / 2).toFixed(1)}px, 0)`
          el.style.width = el.style.height = `${size.toFixed(0)}px`
        }
      }
      const want = show ? '' : 'none'
      if (el.style.display !== want) el.style.display = want
    }
    const over = (o: Object3D, y: number) => o.getWorldPosition(new Vector3()).setY(o.getWorldPosition(tmp).y + y)
    for (const [id, el] of this.anchorEls) {
      const n = +(id.split(':')[1] ?? 0)
      const near = (s: number, far = 34) => running && s > this.s + 1 && s < this.s + far
      if (id === 'tree') place(el, staged ? new Vector3(cx(TREE_S), 8.5, -TREE_S) : null, 9)
      else if (id === 'santa') place(el, staged || riding ? over(this.santa.root, 1) : null, 1.7)
      else if (id.startsWith('elf:')) place(el, staged ? over(this.elves[n].root, 0.5) : null, 0.9)
      else if (id.startsWith('fan:')) place(el, near(FANS[n][0]) ? over(this.fans[n].root, 0.5) : null, 1)
      else if (id.startsWith('deer:')) place(el, staged || riding ? over(this.deer[n].root, 0.8) : null, 1.1)
      else if (id.startsWith('snowman:')) place(el, near(this.men[n].s, 28) && !this.men[n].away ? over(this.men[n].root, 0.8) : null, 1.4)
      else if (id.startsWith('skater:')) place(el, near(this.skaters[n].s) ? over(this.skaters[n].a.root, 0.5) : null, 1)
      else if (id.startsWith('house:')) place(el, near(LANE_HOUSES[n].s) ? new Vector3(cx(LANE_HOUSES[n].s) + LANE_HOUSES[n].lat, ground(LANE_HOUSES[n].s, LANE_HOUSES[n].lat) + 1.8, -LANE_HOUSES[n].s) : null, 2.2)
      else if (id === 'train') place(el, near(BRIDGE, 60) && Math.abs(this.trainX) < 14 ? over(this.train[0], 0.9) : null, 1.8)
      el.style.zIndex = id === 'tree' || id.startsWith('house:') ? '1' : '2'
    }
  }

  // ---------------------------------------------------------------- QA

  qa() {
    const gate = GATES.find((g) => g.s > this.s)
    const next = PRESENTS.find((p, i) => !this.taken[i] && p.s > this.s + 1.5)
    const house = this.houses.find((h) => h.lit < 0 && h.s - DROP > this.s)
    return {
      section: this.section, mode: this.mode, s: +this.s.toFixed(1), lat: +this.lat.toFixed(2), speed: +this.v.toFixed(1),
      tower: this.tower.count, wear: this.costume.code, housesLit: this.housesLit, lit: this.lit, size: +this.size.toFixed(2),
      // What a child would steer for next.
      want: this.mode === 'fly' ? (house?.lat ?? null) : gate && gate.s - this.s < 16 ? 2 : (next?.lat ?? null),
      ...this.counts, steered: +this.counts.steered.toFixed(1),
    }
  }
  perfFocus() { return this.toScreen(this.her.getWorldPosition(new Vector3())) }
  memory() { return { ...this.renderer.info.memory } }
  dispose() {
    this.unwatch()
    this.windStop()
    this.scene.clear()
    this.bag.dispose()
  }
}
