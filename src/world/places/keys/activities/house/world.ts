// Her beach house on Flamingo Key: she walks around it the way she does at Agong's (tap to walk, hold to lead, or the
// thumbstick), up the stairs, up the ladder onto the tin roof, down the painted chute into the sea, and swims in the
// shallows. Everything she plays with is a toy (toys/), and each one takes the camera and her finger while she uses it.
// The day drifts from morning to a golden evening as she plays; sleeping brings the night and a new day.
import { Plane, Raycaster, Vector3, type Object3D, type PerspectiveCamera, type WebGLRenderer } from 'three'
import { bell, clamp, damp, type Line } from '../../../../../sdk'
import type { Roam, Shot } from '../../../../engine3d/camera'
import type { Bag } from '../../../../engine3d/dispose'
import { WIND } from '../../../../engine3d/foliage'
import { snapPhoto } from '../../../../engine3d/photo'
import { TapMarker } from '../../../../engine3d/marker'
import { NavGrid, type XZ } from '../../../../engine3d/nav'
import { Particles } from '../../../../engine3d/particles'
import type { Avatar } from '../../../thailand/characters/avatar'
import { Stage, type AnchorSpot, type LegEvents } from '../../../thailand/trip/legs/stage'
import { Walker, type Link } from '../../../thailand/trip/walk'
import { SwimRope } from '../../../thailand/activities/samet-trip/island/swimrope'
import { knobs } from '../../../../kit/knobs'
import { buildLand, type Land } from './build/land'
import { buildShell, type Shell } from './build/shell'
import { Sky } from './build/sky'
import type { ClosetStart, Host, Toy } from './host'
import { BED, BIRDS, COFFEE, FLOOR, GROUND_BOX, LADDER, PERCH, PORCH, POSTS, RADIO, roofAt, ROOF, ROOM, shoreAt, SLIDE, SPYGLASS, STAIRS, stepAt, STOOL, SWIM, TREE, WALLS, WARDROBE, type FloorId } from './layout'
import type { HouseSave } from './save'
import { L } from '../../lines'
import { houseSfx as sfx, seaBed } from './sounds'
import { makeToys } from './toys'
import type { Parcel } from './toys/parcel'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const FILE = 'src/world/places/keys/activities/house/world.ts'
export const FEEL = knobs('keysHouse', 'The beach house', FILE, {
  swim: { value: 0.8, min: 0.4, max: 1.6, step: 0.05, label: 'Swim speed', unit: '× walk', note: 'paddling in the floatie', main: true },
  slide: { value: 1.35, min: 0.7, max: 3, step: 0.05, label: 'Roof slide takes', unit: 's', main: true },
  leap: { value: 2.4, min: 0.5, max: 5, step: 0.1, label: 'Leap off the roof', unit: 'm', note: 'how high she flies over the porch' },
  evening: { value: 7, min: 1, max: 20, step: 0.5, label: 'Golden evening after', unit: 'min', note: 'how long playing takes the sun down to golden' },
}, { sections: ['house', 'roof', 'swim'] })
const ROAM: Roam = { yaw: [-50, 50], pitch: [-8, 28], zoom: [0.55, 1.4] }
const WADING = 0.42
/** From here on it's evening (`dayTime`: 2 is golden). */
const DUSK = 1.6
/** What the finger points at when she's just standing there, the first she hasn't tried today. */
const FIRST = ['noodle', 'paint', 'coffee', 'wardrobe', 'radio', 'swim', 'lift', 'spyglass', 'fix']

export interface HouseEvents extends LegEvents {
  section(id: string, link?: Record<string, string>): void
  /** She started or stopped using a toy. */
  using(id: string | null): void
  keep(s: HouseSave): void
  /** She has slept here, and has had time for her parcel: the stamp. */
  slept(): void
  /** Nothing on the screen can cut her night short. */
  asleep(on: boolean): void
}
export interface HouseStart {
  saved: HouseSave
  /** She has this house's stamp already. */
  stamped?: boolean
  /** Her own house, not one a link made up. */
  real?: boolean
  closet?: ClosetStart
  /** Which wall to paint, or which thing to fix, when it starts at one. */
  which?: string
  /** Start using this toy, or standing on this floor. */
  at?: string
  /** 0 morning .. 2 golden, 3 night. */
  time?: number
}

/** Toys at the back of the room, or painting the front of the house: the porch's posts, railing and lights would stand in the camera's way. */
const INSIDE = new Set(['noodle', 'paint', 'wardrobe', 'coffee', 'sleep'])

export class BeachHouse extends Stage implements Host {
  // (The toys use these two; a Stage keeps them to itself.)
  declare readonly bag: Bag
  declare time: number
  readonly land: Land
  readonly shell: Shell
  readonly her: Avatar
  readonly sparkle: Particles
  readonly spray: Particles
  saved: HouseSave
  readonly closet: ClosetStart
  dayTime = 0
  swimming = false
  using: string | null = null
  private sky: Sky
  private toys: Toy[]
  private walker: Walker
  private marker: TapMarker
  private rope: SwimRope
  private beats: { at: number; run: () => void }[] = []
  private told = new Set<Line>()
  private lead: { last: number } | null = null
  private ride: { link: string; t: number; back: boolean; dur: number; step(k: number): void; done(): void } | null = null
  private last = new Vector3()
  private vel = new Vector3()
  private stroke = 0
  /** The camera looking at something by itself, until then. */
  private look: { at: Shot; until: number } | null = null
  /** When the stamp comes (0: not waiting for one). */
  private stampAt = 0
  private stamped = false
  private sleeping = false
  private nudged = 0
  /** What she has played with today: the more, the later it gets. */
  private played = new Set<string>()
  /** When the bed last asked for her this evening (0: not yet). */
  private dusk = 0
  private seaside = false
  private aim = new Raycaster()
  private plane = new Plane()

  private bedNow: { night: boolean; stop: () => void } | null = null

  constructor(renderer: WebGLRenderer, start: HouseStart, private hev: HouseEvents) {
    super(renderer, hev, 'gulf')
    const { scene, bag } = this
    this.rig.fov = 32
    this.saved = start.saved
    this.stamped = !!start.stamped
    // (She closed the app between her first night and its stamp.)
    if (!this.stamped && start.saved.day > 1 && start.real) this.stampAt = 6
    this.closet = start.closet ?? { door: [], drawer: null, onLook() {}, onPhotos() {}, onDrawer() {} }
    this.land = buildLand(bag)
    this.shell = buildShell(bag)
    this.sky = new Sky(bag, this.land.sea)
    scene.background = null
    scene.add(...this.land.roots, this.shell.root, this.sky.root)
    this.her = this.makeFamily([]).kaylee
    scene.add(this.her.root)
    this.sparkle = new Particles({ kind: 'spray', count: 220, colors: ['#FFFFFF', '#FFE36E', '#FF8FD0', '#B9A6F5', '#8FE3C8'], gravity: 3 }, bag)
    this.spray = new Particles({ kind: 'spray', count: 200, color: '#F2FEFF' }, bag)
    this.marker = new TapMarker(bag)
    this.rope = new SwimRope(bag, scene)
    scene.add(this.sparkle.mesh, this.spray.mesh, this.marker.root)

    bag.add({ dispose: () => this.bedNow?.stop() })
    this.walker = this.floors()
    this.toys = makeToys(this)
    this.dayTime = start.time ?? 0
    this.begin(start.at, start.which)
    this.last.copy(this.her.position)
    this.sky.set(this.dayTime)
  }

  /** The three floors she walks on, and the ways between them. */
  private floors() {
    const { her, bag } = this
    const G = GROUND_BOX
    // The sand and the sea, one floor: it follows the ground down, and floats her when it's deep.
    const ground = new NavGrid(G.x0, G.z0, G.x1, G.z1)
    ground.carve(G.x0, G.x1, G.z0, G.z1)
    for (let z = G.z0; z < G.z1; z += 0.4) for (let x = G.x0; x < G.x1; x += 0.4) if (shoreAt(x + 0.2, z + 0.2) > SWIM.far) ground.block(x + 0.05, x + 0.35, z + 0.05, z + 0.35)
    ground.block(G.x0, STAIRS.x - STAIRS.w / 2, G.z0, PORCH.z1 + 0.4)
    ground.block(STAIRS.x + STAIRS.w / 2, PORCH.x1 + 0.2, G.z0, PORCH.z1 + 0.4)
    ground.block(STAIRS.x - STAIRS.w / 2 - 0.05, STAIRS.x + STAIRS.w / 2 + 0.05, G.z0, STAIRS.z1)
    ground.blockCircle(PERCH.x, PERCH.z, 0.25)
    for (const { position: p } of this.land.palms) if (p.x > G.x0 && p.x < G.x1 && p.z > G.z0 && p.z < G.z1) ground.blockCircle(p.x, p.z, 0.3)
    for (const b of BIRDS) ground.blockCircle(b.x, b.z, 0.16 * b.s)
    ground.commit()
    const house = new NavGrid(PORCH.x0, ROOM.z0, PORCH.x1, PORCH.z1)
    house.carve(ROOM.x0 + 0.05, ROOM.x1 - 0.05, ROOM.z0, PORCH.z1 - 0.1)
    house.carve(PORCH.x0 + 0.05, PORCH.x1 - 0.05, 0.1, PORCH.z1 - 0.1)
    house.block(COFFEE.x - COFFEE.w / 2 - 0.1, COFFEE.x + COFFEE.w / 2 + 0.05, ROOM.z0, COFFEE.z + COFFEE.d / 2)
    house.block(WALLS.room.x - WALLS.room.w / 2, WALLS.room.x + WALLS.room.w / 2, ROOM.z0, -3.6)
    house.blockCircle(TREE.x, TREE.z, TREE.r)
    house.blockCircle(STOOL.x, STOOL.z, STOOL.r)
    for (const x of POSTS.xs) house.blockCircle(x, POSTS.z, POSTS.r)
    house.block(WARDROBE.x - 0.78, WARDROBE.x + 0.78, ROOM.z0, WARDROBE.z + 0.32)
    house.block(BED.x - BED.w / 2, ROOM.x1, ROOM.z0, BED.z + BED.d / 2)
    house.blockCircle(RADIO.x, RADIO.z, 0.24)
    house.block(LADDER.x - 0.3, LADDER.x + 0.3, 0.65, LADDER.z)
    house.commit()
    const roof = new NavGrid(ROOF.x0, ROOF.ridgeZ, ROOF.x1, ROOF.eaveZ)
    roof.carve(ROOF.x0, ROOF.x1, ROOF.ridgeZ - 0.1, ROOF.eaveZ)
    roof.blockCircle(SPYGLASS[0], SPYGLASS[1] - 0.1, 0.12)
    roof.commit()
    // One index for the house's solids (the camera and the films read it); each floor keeps its own for walking.
    bag.collisions = house.collisions

    const stairs: Link = { id: 'stairs', from: 'ground', at: [STAIRS.x, STAIRS.z1 + 0.35], to: 'house', end: [STAIRS.x, PORCH.z1 - 0.5], twoWay: true, cost: 2, run: (back, done) => this.climbStairs(back, done) }
    const ladder: Link = { id: 'ladder', from: 'house', at: [LADDER.x, LADDER.z + 0.42], to: 'roof', end: [LADDER.x, 0.2], twoWay: true, cost: 3, run: (back, done) => this.climbLadder(back, done) }
    const chute: Link = { id: 'chute', from: 'roof', at: SLIDE.from, to: 'ground', end: SLIDE.lands, cost: 0.5, run: (_, done) => this.chute(done) }
    const w = new Walker(
      her,
      [
        { id: 'ground', y: 0, nav: ground, rects: [[G.x0, G.x1, PORCH.z1 + 0.3, G.z1]], lift: (x, z) => this.standAt(x, z) },
        { id: 'house', y: FLOOR, nav: house, rects: [[ROOM.x0, ROOM.x1, ROOM.z0, ROOM.z1], [PORCH.x0, PORCH.x1, 0, PORCH.z1]] },
        { id: 'roof', y: 0, nav: roof, rects: [], lift: (_, z) => roofAt(z) },
      ],
      [stairs, ladder, chute],
      'house',
    )
    w.onFloor = (f) => {
      if (f.id !== 'roof') this.shell.roofFront.visible = true
      if (!this.using) this.hev.section(this.spot())
    }
    return w
  }

  /** Her feet on the sand, or floating with the water at her middle. */
  private standAt(x: number, z: number) {
    const g = this.land.groundY(x, z)
    // Out of her depth she sits up in her floaties, so her face stays well clear of the water.
    const deep = clamp((-g - SWIM.deep) / 0.35)
    return Math.max(g, this.water(x, z) - this.her.height * (WADING - 0.3 * deep))
  }
  private water(x: number, z: number) {
    return this.land.sea.heightAt(x, z, this.time, shoreAt(x, z))
  }

  /** The section for where she's standing, with nothing in use. */
  private spot() {
    return { ground: 'beach', house: 'house', roof: 'roof' }[this.floor]
  }
  private begin(at?: string, which?: string) {
    const w = this.walker
    const toy = this.toys.find((t) => t.id === at)
    if (at === 'roof') w.place('roof', 5.7, -0.4, 0)
    else if (at === 'beach') w.place('ground', -2.2, 6.2, 20)
    // (Behind the porch's posts, so a push to either side walks clear of them.)
    else w.place('house', -0.6, 0.1, 0)
    if (toy) {
      // From a link: she's already standing at it.
      const picky = toy as Toy & { pick?(w: string): void; next?: string | null }
      const what = which || picky.next
      // (A reload at the repairs with everything fixed: nothing to do there.)
      if (what === null) return
      if (what) picky.pick?.(what)
      const s = toy.stand?.(what)
      if (s) w.place(s.floor, s.at[0], s.at[1], s.face ?? 180)
      this.use(toy.id)
    }
  }

  // ---------------------------------------------------------------- Host

  get floor() {
    return this.walker.floor.id as FloorId
  }
  get tall() {
    return this.w < this.h
  }
  get size() {
    return { w: this.w, h: this.h }
  }
  get camera() {
    return this.rig.camera
  }
  snapCamera() {
    this.rig.setShot(this.shot(), true)
  }
  keep(patch: Partial<HouseSave>) {
    this.saved = { ...this.saved, ...patch }
    this.hev.keep(this.saved)
  }
  say(l: Line) {
    this.hev.say(l)
  }
  once(l: Line) {
    if (this.told.has(l)) return
    this.told.add(l)
    this.say(l)
  }
  after(s: number, run: () => void) {
    this.beats.push({ at: this.time + s, run })
  }
  walkTo(floor: FloorId, at: XZ, then?: () => void) {
    return this.walker.goTo(floor, at, then)
  }
  /** Puts her somewhere at once. */
  place(floor: FloorId, at: XZ, face: number) {
    this.walker.place(floor, at[0], at[1], face)
  }
  ray(x: number, y: number) {
    this.aim.setFromCamera(this.ndc(x, y), this.rig.camera)
    return this.aim.ray
  }
  onPlane(x: number, y: number, through: Vector3) {
    const n = this.rig.camera.getWorldDirection(new Vector3()).setY(0).normalize()
    this.plane.setFromNormalAndCoplanarPoint(n, through)
    return this.ray(x, y).intersectPlane(this.plane, new Vector3()) ?? through.clone()
  }
  onScreen(at: Vector3) {
    const p = at.clone().project(this.rig.camera)
    return p.z > 1 ? null : { x: ((p.x + 1) / 2) * this.w, y: ((1 - p.y) / 2) * this.h }
  }
  photo(cam: PerspectiveCamera, size: { w: number; h: number }) {
    return snapPhoto(this.renderer, this.scene, cam, size)
  }
  use(id: string | null) {
    if (this.using === id || this.sleeping) return
    const was = this.toys.find((t) => t.id === this.using)
    this.using = id
    was?.close?.()
    this.walker.stop()
    this.lead = null
    const now = this.toys.find((t) => t.id === id)
    now?.open?.()
    this.look = null
    if (id) this.played.add(id)
    this.lastTouch = this.time
    this.hev.using(id)
    this.hev.section(id ?? this.spot(), now?.link)
  }
  glance(at: Shot, secs: number) {
    if (!this.using && !this.ride) this.look = { at, until: this.time + secs }
  }
  asleep(on: boolean) {
    this.sleeping = on
    this.hev.asleep(on)
  }
  slept(secs: number) {
    this.played.clear()
    this.dusk = 0
    if (!this.stamped) this.stampAt = this.time + secs
  }
  holdStamp(secs: number) {
    if (this.stampAt) this.stampAt = this.time + secs
  }
  toy<T extends Toy>(id: string) {
    return this.toys.find((t) => t.id === id) as T
  }
  get anchorList() {
    return this.toys.flatMap((t) => t.anchors)
  }

  // ---------------------------------------------------------------- the ways between floors

  private play(link: string, back: boolean, dur: number, step: (k: number) => void, done: () => void) {
    this.her.stop()
    this.ride = { link, t: 0, back, dur, step, done }
  }
  /** One hop per step. */
  private climbStairs(back: boolean, done: () => void) {
    const marks: Vector3[] = [V(STAIRS.x, this.standAt(STAIRS.x, STAIRS.z1 + 0.35), STAIRS.z1 + 0.35)]
    for (let i = STAIRS.n - 1; i >= 0; i--) marks.push(V(...stepAt(i)).setY(stepAt(i)[1] + 0.05))
    marks.push(V(STAIRS.x, FLOOR, PORCH.z1 - 0.5))
    if (back) marks.reverse()
    let on = 0
    const n = marks.length - 1
    this.play('stairs', back, n * 0.24, (k) => {
      const f = Math.min(n - 0.001, k * n)
      const i = Math.floor(f)
      if (i !== on) {
        on = i
        sfx.step()
        this.toy<Toy & { stepped?(i: number): void }>('fix')?.stepped?.(back ? i - 1 : n - 1 - i)
      }
      const p = this.her.root.position.lerpVectors(marks[i], marks[i + 1], f - i)
      p.y += bell(f - i) * 0.16
      this.her.face(back ? 0 : Math.PI)
    }, done)
  }
  private climbLadder(back: boolean, done: () => void) {
    const a = V(LADDER.x, FLOOR, LADDER.z + 0.42)
    const b = V(LADDER.x, ROOF.eave + 0.05, 1.0)
    const c = V(LADDER.x, roofAt(0.2), 0.2)
    let rung = 0
    this.play('ladder', back, 1.9, (k0) => {
      const k = back ? 1 - k0 : k0
      const p = this.her.root.position
      if (k < 0.8) p.lerpVectors(a, b, k / 0.8)
      else {
        p.lerpVectors(b, c, (k - 0.8) / 0.2)
        p.y += bell((k - 0.8) / 0.2) * 0.22
      }
      p.y += Math.abs(Math.sin(k * 25)) * 0.03
      const r = Math.floor(k * 8)
      if (r !== rung) {
        rung = r
        sfx.rung(r)
      }
      this.her.face(Math.PI)
    }, done)
  }
  /** Down the painted chute, off its lip, over the porch and into the sea. */
  private chute(done: () => void) {
    const [x, z] = SLIDE.from
    const lip = V(SLIDE.x, ROOF.eave + 0.12, ROOF.eaveZ + 0.4)
    const land = V(SLIDE.lands[0], 0, SLIDE.lands[1])
    sfx.slide()
    this.her.react('wiggle')
    this.play('chute', false, FEEL.slide + 0.95, (k) => {
      const s = k * (FEEL.slide + 0.95)
      const p = this.her.root.position
      if (s < FEEL.slide) {
        const q = (s / FEEL.slide) ** 2
        const zz = z + (lip.z - z) * q
        p.set(x + (SLIDE.x - x) * q, Math.max(roofAt(zz) + 0.04, lip.y), zz)
        this.her.setPose('sit')
      } else {
        const q = Math.min(1, (s - FEEL.slide) / 0.95)
        p.lerpVectors(lip, land.setY(this.standAt(land.x, land.z)), q)
        p.y += bell(q) * FEEL.leap * 0.5
      }
      this.her.face(0)
    }, () => {
      this.her.setPose('stand')
      this.splashAt(land.x, land.z, 1.6)
      this.her.react('wiggle')
      this.sparkle.burst(land.x, 0.8, land.z, 24, 1.8, 2.2, 0.06)
      done()
    })
  }
  splashAt(x: number, z: number, big = 1) {
    const y = this.water(x, z)
    this.spray.burst(x, y, z, Math.round(26 * big), 2.1 * big, 3.2 * big, 0.17)
    sfx.splash(Math.min(1.5, big))
  }

  // ---------------------------------------------------------------- touch

  protected roamer() {
    if (this.using || this.ride) return null
    const w = this.walker
    return { k: this.her, free: (x: number, z: number) => w.floor.nav.free(x, z), stop: () => w.stop() }
  }
  /** Steering gives the camera back to her. */
  roamStick(x: number, y: number) {
    if (x || y) this.look = null
    super.roamStick(x, y)
  }
  private get toyNow() {
    return this.using ? this.toys.find((t) => t.id === this.using) : undefined
  }
  pointerDown(...a: unknown[]) {
    const [x, y, id] = a as [number, number, string | undefined]
    this.lastTouch = this.time
    this.look = null
    const toy = this.toyNow
    if (toy) return toy.down?.(x, y, id)
    this.lead = id ? null : { last: performance.now() + 220 }
  }
  pointerMove(x: number, y: number, downX: number, downY: number, held: boolean) {
    if (!held) return
    const toy = this.toyNow
    if (toy) {
      this.lastTouch = this.time
      return toy.move?.(x, y)
    }
    if (!this.lead || Math.hypot(x - downX, y - downY) < 12) return
    this.lastTouch = this.time
    const now = performance.now()
    if (now - this.lead.last < 150) return
    this.lead.last = now
    const hit = this.floorHit(x, y)
    if (hit) this.walker.goTo(hit.floor, hit.at, undefined, true)
  }
  pointerUp() {
    this.lead = null
    this.toyNow?.up?.()
  }
  /** The floor under a finger: the nearest of the roof's slope, the boards and the sand (or the sea). */
  private floorHit(x: number, y: number): { floor: FloorId; at: XZ } | null {
    const ray = this.ray(x, y)
    if (this.shell.roofFront.visible) {
      // The slope is y = eave + (eaveZ - z) × slope.
      const d = ray.direction.y + ROOF.slope * ray.direction.z
      const t = (ROOF.eave + (ROOF.eaveZ - ray.origin.z) * ROOF.slope - ray.origin.y) / d
      const at = ray.at(t, new Vector3())
      if (t > 0 && at.x > ROOF.x0 && at.x < ROOF.x1 && at.z > ROOF.ridgeZ && at.z < ROOF.eaveZ) return { floor: 'roof', at: this.near('roof', at.x, at.z) }
    }
    const hit = this.walker.hit(ray)
    return hit ? { floor: hit.floor.id as FloorId, at: this.near(hit.floor.id as FloorId, hit.at[0], hit.at[1]) } : null
  }
  private near(floor: FloorId, x: number, z: number): XZ {
    const nav = this.walker.get(floor).nav
    return nav.free(x, z) ? [x, z] : nav.nearestFree(x, z) ?? [x, z]
  }
  protected pickRoots(): Object3D[] {
    return [this.her.root, this.shell.ladder, this.shell.chime, this.shell.glass, this.land.palms[0], this.land.shell, ...this.toys.flatMap((t) => t.roots ?? [])]
  }
  protected onTap(id: string | null, x: number, y: number) {
    const now = this.toyNow
    if (now) {
      now.tap?.(id, x, y)
      return
    }
    // (With no id too: bubbles and ducks find the finger themselves.)
    for (const t of this.toys) if (t.tap?.(id, x, y)) return
    if (id === 'ladder') return void this.walker.ride(this.walker.links[1])
    if (id === 'chute') return void this.walker.ride(this.walker.links[2])
    const hit = this.floorHit(x, y)
    if (!hit) return
    if (this.walker.goTo(hit.floor, hit.at)) {
      const y0 = hit.floor === 'roof' ? roofAt(hit.at[1]) : hit.floor === 'house' ? FLOOR : Math.max(this.land.groundY(...hit.at), this.water(...hit.at))
      this.marker.show(hit.at[0], y0, hit.at[1])
    }
  }
  protected anchorAt(id: string): AnchorSpot | null {
    for (const t of this.toys) {
      if (!t.anchors.some((a) => a.id === id)) continue
      if (this.using && t.id !== this.using) return null
      return t.anchorAt(id)
    }
    return null
  }
  /** Nothing touched for a while: the finger points into the toy she's at, or at one she hasn't tried today. */
  protected hintAt() {
    if (this.using) return this.toyNow?.hintAt?.() ?? null
    if (this.ride || this.sleeping || this.vel.length() > 0.05) return null
    const seen = (t: Toy) => {
      for (const a of t.anchors) {
        const at = t.anchorAt(a.id)?.at
        const p = at && this.onScreen(at)
        if (p && p.x > 70 && p.x < this.w - 70 && p.y > 110 && p.y < this.h - 110) return at
      }
      return null
    }
    const order = [...(this.dayTime > DUSK ? ['parcel', 'sleep'] : ['parcel']), ...FIRST]
    // (A parcel out of sight comes first: `nudge` shows her where it is.)
    if (this.toy<Parcel>('parcel').anchorAt() && !seen(this.toy<Parcel>('parcel'))) return null
    for (const id of order) {
      const t = this.toys.find((x) => x.id === id)
      const at = t && !this.played.has(id) && seen(t)
      if (at) return at
    }
    return null
  }
  /** Playing makes it later: after a handful of toys the sun is low, and the bed asks for her once. */
  private pass(dt: number) {
    if (this.sleeping || this.dayTime >= 2) return
    const busy = Math.min(1.9, this.played.size * 0.34)
    this.dayTime = Math.min(2, this.dayTime + (dt / 60) * (2 / FEEL.evening) + (this.dayTime < busy ? dt * 0.05 : 0))
  }
  /** A parcel is waiting where she can't see it: after a while with nothing touched, the camera shows her. */
  private nudge() {
    if (this.using || this.ride || this.sleeping || this.look || this.time - Math.max(this.lastTouch, this.nudged) < 9) return
    const parcel = this.toy<Parcel>('parcel')
    const at = parcel.anchorAt()?.at
    const p = at && this.onScreen(at)
    if (!at || (p && p.x > 0 && p.x < this.w && p.y > 0 && p.y < this.h)) return
    this.nudged = this.time
    this.glance(parcel.porch(), 4)
  }
  private evening() {
    // Asked once out loud; left alone, she's shown the bed again now and then.
    if ((this.dusk && (this.time - this.dusk < 45 || this.time - this.lastTouch < 7)) || this.using || this.ride || this.sleeping || this.dayTime < DUSK || this.floor !== 'house' || this.played.has('sleep') || this.time - this.lastTouch < 1.5) return
    this.dusk = this.time
    this.once(L.house.sleep.evening)
    this.glance({ center: V(BED.x - 0.5, FLOOR + 1, BED.z + 0.4), half: this.tall ? V(1.6, 1.7, 0.8) : V(2.4, 1.3, 0.8), yaw: 0, pitch: 12, minDist: 6 }, 3.6)
  }

  // ---------------------------------------------------------------- every frame

  protected step(dt: number, t: number) {
    // A toy, a ride or a glance took over while she was being steered: the stick lets go of her.
    if (this.her.steering && !this.roam()?.walk) this.her.steer(0, 0, 0, () => false)
    for (const b of [...this.beats]) {
      if (this.time < b.at) continue
      this.beats.splice(this.beats.indexOf(b), 1)
      b.run()
    }
    const her = this.her
    const r = this.ride
    if (r) {
      r.t = Math.min(1, r.t + dt / r.dur)
      r.step(r.t)
      if (r.t >= 1) {
        this.ride = null
        r.done()
      }
    }
    if (!this.using) this.walker.update()
    this.wade(dt)
    for (const toy of this.toys) toy.update(dt, t)
    her.update(dt, t)
    for (const toy of this.toys) toy.pose?.(dt, t)
    const p = her.position
    if (dt > 0) {
      const v = p.clone().sub(this.last).divideScalar(dt)
      if (v.lengthSq() > 90) v.set(0, 0, 0)
      this.vel.lerp(v, damp(dt, 2.5))
      this.last.copy(p)
    }
    this.pass(dt)
    this.evening()
    this.nudge()
    if (this.look && this.time > this.look.until) this.look = null
    if (this.stampAt && this.time > this.stampAt && !this.using && !this.ride) {
      this.stampAt = 0
      this.stamped = true
      this.hev.slept()
    }
    WIND.value = t
    this.land.sea.update(t, p.x, p.z)
    this.sky.set(this.dayTime)
    this.listen()
    this.lights.follow(p.x, p.y, p.z)
    this.sky.update(dt, p.x, p.z, this.lights)
    this.rope.update(dt, t, p.x, p.z, this.swimming && shoreAt(p.x, p.z) > SWIM.far - 4, SWIM.far + 0.6, shoreAt, (x, z) => this.water(x, z))
    this.marker.update(dt)
    this.sparkle.update(dt)
    this.spray.update(dt)
    // Looking in from high up, the front of the roof is out of the way while she's inside.
    this.shell.roofFront.visible = this.floor === 'roof' || !!r || p.z > ROOF.eaveZ || !this.overhead()
    const inside = !!this.using && INSIDE.has(this.using)
    this.shell.porchFront.visible = this.shell.ladder.visible = !inside
    // (Up at the spyglass, no leaf across the view.)
    for (const p of this.land.palms) p.visible = this.using !== 'spyglass'
    this.shell.railing.visible = !inside && this.using !== 'radio'
    if (inside && !this.toyNow?.outside) this.shell.roofFront.visible = false
    this.shell.glass.visible = this.shell.roofFront.visible
  }
  /** The sea by day, or the crickets by night. */
  private listen() {
    const night = this.sky.dark > 0.5
    if (this.bedNow?.night === night) return
    this.bedNow?.stop()
    this.bedNow = { night, stop: seaBed(night) }
  }
  /** The camera is up by the eave, or above it: the front roof would be in its way. */
  private overhead() {
    const c = this.rig.camera.position
    return c.y > ROOF.eave + 0.2 || (c.z < 2.6 && c.y > ROOF.eave - 0.9)
  }
  get dark() {
    return this.sky.dark
  }

  /** The sea around her: the floatie pops on when it's deep, ripples while she paddles. */
  private wade(dt: number) {
    const her = this.her
    const p = her.position
    const sea = this.floor === 'ground' && !this.ride
    const deep = sea && this.land.groundY(p.x, p.z) < -SWIM.deep
    if (deep !== this.swimming) {
      this.swimming = deep
      if (deep) {
        if (!her.wearing.includes('floaties')) her.putOn(['floaties'])
        this.splashAt(p.x, p.z, 0.7)
      } else if (sea) sfx.pop()
      her.pace = deep ? FEEL.swim : 1
      if (!this.using) her.setPose(deep ? 'sit' : 'stand')
    }
    // Dry and up in the house: the floaties come off.
    if (this.floor === 'house' && !this.ride && her.wearing.includes('floaties')) her.wear([])
    const moved = Math.hypot(this.vel.x, this.vel.z) * dt
    if (sea && this.land.groundY(p.x, p.z) < -0.06) {
      this.stroke += moved
      if (this.stroke > 0.6) {
        this.stroke = 0
        this.spray.burst(p.x, this.water(p.x, p.z), p.z, 4, 0.7, 1, 0.09)
        sfx.paddle()
      }
    }
  }

  protected shot(): Shot {
    const own = this.toyNow?.shot?.()
    if (own) return own
    if (this.look) return this.look.at
    const p = this.her.position
    const { tall } = this
    const wide = this.w > this.h * 1.7
    const lead = clamp(this.vel.x * 0.4, -1, 1)
    if (this.ride?.link === 'chute') return { center: V(SLIDE.x - 0.4, 2.2, 3.4), half: tall ? V(3, 4, 3.6) : V(4.6, 2.9, 3), yaw: 24, pitch: 12 }
    if (this.floor === 'roof' || this.ride?.link === 'ladder') return { center: V(clamp(p.x + lead, -3, 5.6), p.y + 0.5, -0.4), half: tall ? V(2.2, 2.6, 1.6) : V(3.6, wide ? 1.4 : 1.9, 1.6), yaw: 10, pitch: 13, minDist: 7, roam: ROAM }
    const out = this.floor === 'ground'
    // On the beach: the house stands behind her. In the house: the room, the porch and a strip of sky.
    this.seaside = out && p.z > 7.6
    if (out) return { center: V(clamp(p.x + lead, -8, 14), 1.0 + (this.seaside ? 0 : 0.25), p.z - 0.9), half: tall ? V(2.3, 2.7, 1.8) : V(4, wide ? 1.5 : 2.1, 2), yaw: 0, pitch: 15, minDist: 7, roam: ROAM }
    return { center: V(clamp(p.x + lead, -6, 5.4), FLOOR + (tall ? 1.35 : 1.15), clamp(p.z * 0.5 - 0.9, -2, 0.4)), half: tall ? V(2.1, 2.3, 1.9) : V(3.7, wide ? 1.35 : 1.75, 1.9), yaw: 0, pitch: 12, minDist: 7, roam: ROAM }
  }

  qa() {
    const p = this.her.position
    const toys: Record<string, unknown> = {}
    for (const t of this.toys) toys[t.id] = t.qa()
    return { x: +p.x.toFixed(2), y: +p.y.toFixed(2), z: +p.z.toFixed(2), floor: this.floor, riding: this.ride?.link ?? null, using: this.using, swimming: this.swimming, day: this.saved.day, time: +this.dayTime.toFixed(2), fixed: this.saved.fixed, plan: this.walker.plan, toys }
  }
}
