// The garden on the island: she slides a sack of seeds over the soil (one drops in every hole it passes), slides the
// watering can over them and watches them shoot up, then pulls them out with a pop. Nothing is ever wrong:
//   sow        a sack of seeds dragged over the bed; a tap on it (or on an empty hole) plants one by itself
//   water      the can dragged over the bed: whatever is under its shower grows, blooms, and keeps on growing if she
//              goes on (giants!); a tap on the can, or on a thirsty plant, and it goes there by itself
//   pull       a grown plant dragged out: strawberries and melons go in her mouth, carrots to the bunny, flowers in the
//              basket. A tap on a flower makes it sing; a tap on the basket throws all its flowers in the air
//   all twelve in bloom: a rainbow over the garden (it can be seen from the house), until something is pulled
// What grows there is saved with the house. It's always in the scene; `step(.., true)` while she's gardening.
import { Group, Plane, Raycaster, Vector3, type MeshBasicMaterial, type Object3D, type PerspectiveCamera } from 'three'
import { clamp, wobble, type Line } from '../../../../../sdk'
import type { Shot } from '../../../../engine3d/camera'
import type { Bag } from '../../../../engine3d/dispose'
import { Flights } from '../../../../engine3d/drag'
import type { Floaters } from '../../../../engine3d/floaters'
import { knobs } from '../../../../kit/knobs'
import type { Avatar } from '../../characters/avatar'
import { L } from '../../lines'
import type { AnchorSpot } from '../../trip/legs/stage'
import { buildGarden, CAN_Y, FOOD, LOOKS, Nursery, sprout, type GardenArt, type PlantPart } from './garden-art'
import { BASKET_AT, BURROW, CAN_AT, GARDEN, GARDEN_AT, packetAt, PACKETS, PLOTS, SEEDS, type Seed, type XZ } from './layout'
import { sfx } from './sounds'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)

/** How gardening feels under her finger (?feel=1). */
export const GROW = knobs('seaHouseGarden', 'The garden', 'src/world/places/thailand/activities/sea-house/garden.ts', {
  grow: { value: 0.62, min: 0.2, max: 2, step: 0.02, label: 'Growing', unit: 'plant/s', note: 'how fast a plant shoots up under the shower', main: true },
  shower: { value: 0.62, min: 0.3, max: 1.4, step: 0.02, label: 'Shower width', unit: 'm', note: 'how far round the water a plant still drinks', main: true },
  sow: { value: 0.46, min: 0.2, max: 0.8, step: 0.02, label: 'Sowing', unit: 'm', note: 'how near a hole the seeds must pass to drop in', main: true },
  pull: { value: 58, min: 20, max: 140, step: 2, label: 'Pull', unit: 'px', note: 'how far she drags a plant before it pops out', main: true },
}, { sections: ['garden'] })

/** What's in a hole: its seed, its look, how grown it is (0 a seed, 1 in bloom, up to BIG). */
export type Planted = [seed: Seed, look: number, grown: number]
export interface GardenSave {
  plots: (Planted | null)[]
  basket: [Seed, number][]
}
export const NEW_GARDEN: GardenSave = { plots: [], basket: [] }
/** A garden for a link: empty, sown, or in bloom. */
export const pretendGarden = (how: string): GardenSave =>
  how === 'sown' || how === 'bloom' || how === 'almost' ? { basket: [], plots: PLOTS.map((_, i) => [SEEDS[i % SEEDS.length], i % LOOKS[SEEDS[i % SEEDS.length]], how === 'sown' ? 0 : how === 'almost' && i === 9 ? 0.4 : 1]) } : NEW_GARDEN

/** How big the ones she goes on watering get. */
const BIG = 1.6
/** When the first leaves turn into a plant. */
const UP = 0.34
const BASKET_FULL = 9
/** How high she holds the can and the sack. */
const HAND = { can: 1.05, sack: 0.62 }

export interface GardenCtx {
  bag: Bag
  k: Avatar
  root: Group
  stars: Floaters
  drops: Floaters
  cam: PerspectiveCamera
  size(): { w: number; h: number }
  say(l: Line): void
  later(s: number, f: () => void): void
  walk(to: XZ): void
  save(g: GardenSave): void
}

interface Plot {
  at: Vector3
  root: Group
  leaves: Group
  plant: PlantPart | null
  has: Planted | null
  /** Its last wobble (0..1), and how far it's being pulled up (0..1). */
  wob: number
  lift: number
  lean: number
}

const ray = new Raycaster()
const plane = new Plane()
const tmp = new Vector3()

export class Garden {
  readonly art: GardenArt
  private nursery: Nursery
  private plots: Plot[]
  private inBasket: { g: Group; kind: Seed; look: number }[] = []
  private flights = new Flights()
  private hand: { what: 'can' | Seed; grab: Vector3; moved: boolean } | null = null
  /** The sack in her hand. */
  private sack: { kind: Seed; g: Group; last?: Vector3 } | null = null
  private pull: { i: number; x: number; y: number } | null = null
  /** The can going somewhere by itself. */
  private auto: { i: number; t: number } | null = null
  private last: Seed = 'tulip'
  private wet = 0
  private pouring = false
  private notes = 0
  private full = false
  private bow = 0
  private lit = 0
  private bun = { up: 0, hop: 1, want: false, seen: false }
  private pokeT = new Map<Object3D, number>()
  private said = new Set<string>()
  private col = -9
  private pulled = 0
  private idle = 0
  /** The beach ball's hop (0..1, 1 = lying there). */
  private ball = 1

  constructor(private c: GardenCtx, saved: GardenSave | undefined) {
    this.nursery = new Nursery(c.bag)
    this.art = buildGarden(c.bag, this.nursery)
    c.root.add(this.art.root)
    const first = sprout(c.bag)
    this.plots = PLOTS.map(([x, z], i) => {
      const root = new Group()
      root.position.set(x, GARDEN.h + 0.05, z)
      root.rotation.y = ((i * 7) % 5) * 0.12 - 0.24
      const leaves = first.clone()
      leaves.visible = false
      root.add(leaves)
      this.art.root.add(root)
      return { at: root.position.clone(), root, leaves, plant: null, has: null, wob: 1, lift: 0, lean: 0 }
    })
    for (const o of this.gardenPicks()) o.userData.pick = 'garden'
    saved?.plots.slice(0, PLOTS.length).forEach((p, i) => {
      if (p && SEEDS.includes(p[0])) this.plant(i, [p[0], p[1] % LOOKS[p[0]], clamp(p[2], 0, BIG)])
    })
    for (const [kind, look] of saved?.basket.slice(0, BASKET_FULL) ?? []) if (SEEDS.includes(kind)) this.stow(kind, look % LOOKS[kind])
    this.full = this.bloomed === PLOTS.length
    this.bow = this.full ? 1 : 0
  }

  get started() {
    return this.plots.some((p) => p.has)
  }
  get bloomed() {
    return this.plots.filter((p) => p.has && p.has[2] >= 1).length
  }
  private save() {
    this.c.save({ plots: this.plots.map((p) => (p.has ? [p.has[0], p.has[1], +p.has[2].toFixed(2)] : null)), basket: this.inBasket.map((b) => [b.kind, b.look]) })
  }
  private once(key: string, l: Line) {
    if (this.said.has(key)) return
    this.said.add(key)
    this.c.say(l)
  }

  // ================================================================ growing

  private plant(i: number, has: Planted) {
    const p = this.plots[i]
    p.has = has
    p.plant = this.nursery.grow(has[0], has[1])
    p.root.add(p.plant.root)
    this.draw(p)
  }
  private clear(p: Plot) {
    if (p.plant) p.root.remove(p.plant.root)
    p.plant = null
    p.has = null
    p.lift = 0
    p.leaves.visible = false
  }
  /** Its size for how grown it is: two leaves, then the plant shooting up, its flower opening last of all. */
  private draw(p: Plot) {
    const { has, plant } = p
    if (!has || !plant) return
    const g = has[2]
    const w = p.wob < 1 ? wobble(p.wob, 2) * 0.26 : 0
    p.leaves.visible = g < UP
    p.leaves.scale.setScalar(0.35 + (g / UP) * 1.1)
    p.leaves.scale.y *= 1 + w
    plant.root.visible = g >= UP
    if (g < UP) return
    const u = Math.min(1, (g - UP) / (1 - UP))
    const s = (0.4 + 0.6 * u) * Math.max(1, g)
    plant.root.scale.set(s * (1 - w * 0.5 - p.lift * 0.16), s * (0.75 + 0.25 * u) * (1 + w + p.lift * 0.42), s * (1 - w * 0.5 - p.lift * 0.16))
    // A bud, a bit bigger all the time; it springs open at the end.
    plant.head.scale.setScalar(g >= 1 ? 1 + (p.wob < 1 ? wobble(p.wob, 2) * 0.35 : 0) : 0.22 + 0.4 * u * u)
    if (has[0] === 'carrot') plant.root.position.y = p.lift * 0.2
  }
  private sow(i: number, kind: Seed) {
    const p = this.plots[i]
    if (p.has) return false
    this.last = kind
    this.plant(i, [kind, Math.floor(Math.random() * LOOKS[kind]), 0])
    p.wob = 0
    sfx.seed()
    sfx.note(this.notes++ % 8)
    const from = p.at.clone().setY(p.at.y + 0.5)
    for (let n = 0; n < 4; n++) this.c.drops.emit(from, V((Math.random() - 0.5) * 0.5, 0.3, (Math.random() - 0.5) * 0.5), 0.45, 0.06, kind === 'magic' ? n : 3)
    this.puff(p, 5)
    return true
  }
  /** A bit of soil thrown up. */
  private puff(p: Plot, n: number) {
    this.c.stars.burst(p.at.clone().setY(p.at.y + 0.12), n, 0.7, 0.9, 0.45, 0.07, 0)
  }
  /** Water on the spot under the can's rose: what stands there grows. */
  private drink(x: number, z: number, dt: number) {
    for (const p of this.plots) {
      const { has } = p
      if (!has) continue
      const d = Math.hypot(p.at.x - x, p.at.z - z)
      if (d > GROW.shower) continue
      const was = has[2]
      if (was >= BIG) {
        // As big as it gets: it can't stop wiggling.
        if (p.wob >= 1) {
          p.wob = 0
          sfx.giggle()
        }
        continue
      }
      has[2] = Math.min(BIG, was + dt * GROW.grow * (was >= 1 ? 0.3 : 1) * (1 - (d / GROW.shower) * 0.5))
      const now = has[2]
      if (was < 0.02 && now >= 0.02) {
        p.wob = 0
        sfx.sprout()
      }
      if (was < UP && now >= UP) {
        p.wob = 0
        sfx.sprout()
        this.puff(p, 4)
      }
      if (was < 1 && now >= 1) this.bloom(p)
      if (was < BIG && now >= BIG) {
        p.wob = 0
        sfx.boing()
        this.c.stars.burst(this.top(p), 14, 1.6, 1.4, 0.8, 0.12)
      }
    }
  }
  private top(p: Plot) {
    return p.at.clone().setY(p.at.y + (p.plant?.y ?? 0.1) * (p.plant?.root.scale.y ?? 1) + 0.08)
  }
  private bloom(p: Plot) {
    const { c } = this
    p.wob = 0
    sfx.bloom()
    sfx.note(this.notes++ % 11)
    c.stars.burst(this.top(p), p.has![0] === 'magic' ? 26 : 13, 1.6, 1.8, 0.9, 0.13)
    if (!c.k.busy && !c.k.walking) c.k.react('hop')
    const n = this.bloomed
    if (n === PLOTS.length && !this.full) {
      this.full = true
      c.later(0.5, () => {
        sfx.tada()
        sfx.rainbow()
        c.k.twirl()
        for (let i = 0; i < 6; i++) c.later(i * 0.12, () => c.stars.burst(V(GARDEN.x - 2.4 + i * 0.96, 1.6, GARDEN.z - 1), 12, 1.8, 1.8, 1.2, 0.15))
        this.plots.forEach((q, i) => c.later(0.3 + i * 0.07, () => (q.wob = 0)))
      })
      c.later(1.4, () => this.once('full', L.seaHouse.garden.full))
    } else if (n === 3 && !this.pulled) c.later(1.2, () => !this.pulled && this.once('pull', L.seaHouse.garden.pull))
  }

  // ================================================================ out it comes

  private harvest(i: number) {
    const p = this.plots[i]
    if (!p.has || !p.plant || p.has[2] < 1) return
    const [kind, look] = p.has
    const { c } = this
    const g = p.plant.root
    // (It flies on its own from here, out of the soil.)
    const size = g.scale.x
    this.art.root.attach(g)
    g.rotation.set(0, 0, 0)
    g.scale.setScalar(size)
    const from = g.position.clone()
    p.plant = null
    this.clear(p)
    p.wob = 0
    this.full = false
    this.pulled++
    sfx.pluck()
    this.puff(p, 12)
    const gone = () => this.art.root.remove(g)
    if (kind === 'carrot' && this.bun.up > 0.5) {
      this.flights.add(g, from, V(BURROW[0], 0.62, BURROW[1] + 0.3), { dur: 0.6, arc: 0.9, scaleFrom: size, scaleTo: 0.55, then: () => {
        this.bun.hop = 0
        sfx.munch()
        c.later(0.35, () => sfx.munch())
        c.later(0.7, () => {
          gone()
          sfx.bunny()
          c.stars.burst(V(BURROW[0], 0.9, BURROW[1]), 9, 1, 1.2, 0.9, 0.12, 1)
        })
      } })
    } else if (FOOD.includes(kind)) {
      const mouth = c.k.position.clone().add(V(0, 0.68, 0.24))
      this.flights.add(g, from, mouth, { dur: 0.6, arc: 0.8, scaleFrom: size, scaleTo: 0.45, then: () => {
        gone()
        sfx.munch()
        c.k.react('wiggle')
        c.drops.burst(mouth, 10, 1.1, 1.1, 0.5, 0.06, kind === 'melon' ? 2 : 0)
      } })
    } else {
      if (this.inBasket.length >= BASKET_FULL) this.toss()
      this.flights.add(g, from, V(BASKET_AT[0], 0.35, BASKET_AT[1]), { dur: 0.6, arc: 1.1, scaleFrom: size, scaleTo: 0.6, then: () => {
        gone()
        this.stow(kind, look)
        this.poke(this.art.basket)
        sfx.pop()
        this.save()
      } })
    }
    this.save()
  }
  private stow(kind: Seed, look: number) {
    const n = this.inBasket.length
    const g = this.nursery.grow(kind, look).root
    const a = n * 2.4
    const r = n ? 0.17 : 0
    g.position.set(Math.sin(a) * r, 0.2, Math.cos(a) * r)
    g.rotation.set(Math.cos(a) * r * 1.6, 0, -Math.sin(a) * r * 1.6)
    g.scale.setScalar(kind === 'tulip' ? 0.85 : 0.6)
    this.art.basket.add(g)
    this.inBasket.push({ g, kind, look })
  }
  /** Up in the air with all of them: it rains flowers. */
  private toss() {
    const { c } = this
    this.poke(this.art.basket)
    const list = this.inBasket
    this.inBasket = []
    if (!list.length) return sfx.pop()
    sfx.whoosh()
    c.k.twirl()
    list.forEach(({ g }, i) => {
      const s = g.scale.x
      this.art.root.attach(g)
      const to = c.k.position.clone().add(V((i % 3 - 1) * 0.9, 0.2, 0.5 + (i % 2) * 0.5))
      this.flights.add(g, g.position.clone(), to, { dur: 1.1 + i * 0.06, arc: 2.3, scaleFrom: s, scaleTo: 0.15, spin: 9, then: () => {
        this.art.root.remove(g)
        c.stars.burst(to, 8, 1.2, 1.4, 1, 0.12)
        sfx.note(i)
      } })
      c.later(0.45, () => c.stars.burst(V(to.x, 2.2, to.z), 9, 1.4, 0.4, 1.5, 0.13))
    })
    this.save()
  }

  // ================================================================ her finger

  private onPlane(x: number, y: number, h: number) {
    const { w, h: H } = this.c.size()
    ray.setFromCamera({ x: (x / w) * 2 - 1, y: -(y / H) * 2 + 1 } as never, this.c.cam)
    plane.setFromNormalAndCoplanarPoint(V(0, 1, 0), tmp.set(0, h, 0))
    return ray.ray.intersectPlane(plane, new Vector3())
  }
  private px(p: Vector3) {
    const { w, h } = this.c.size()
    const v = p.clone().project(this.c.cam)
    return { x: ((v.x + 1) / 2) * w, y: ((1 - v.y) / 2) * h }
  }
  private packetSpot(i: number) {
    const [x, z] = packetAt(i)
    return V(x, PACKETS.y + 0.3, z)
  }
  private middle(p: Plot) {
    return p.at.clone().lerp(this.top(p), 0.6)
  }
  down(x: number, y: number) {
    // Whatever is nearest under her finger: the can, a sack, or a grown plant.
    const { w, h } = this.c.size()
    let best = clamp(Math.min(w, h) * 0.07, 40, 74)
    let what: 'can' | Seed | number | null = null
    const near = (p: Vector3, id: 'can' | Seed | number, k = 1) => {
      const s = this.px(p)
      const d = Math.hypot(s.x - x, s.y - y) * k
      if (d < best) {
        best = d
        what = id
      }
    }
    near(this.art.can.position, 'can', 0.75)
    SEEDS.forEach((s, i) => near(this.packetSpot(i), s, 0.9))
    this.plots.forEach((p, i) => p.has && p.has[2] >= 1 && near(this.middle(p), i))
    if (what === null) return
    this.idle = 0
    if (typeof what === 'number') {
      this.pull = { i: what, x, y }
      return
    }
    const kind = what as 'can' | Seed
    const at = this.onPlane(x, y, kind === 'can' ? HAND.can : HAND.sack)
    if (!at) return
    this.auto = null
    this.hand = { what: kind, grab: at, moved: false }
  }
  move(x: number, y: number, dx: number, dy: number) {
    this.idle = 0
    if (this.pull) {
      const p = this.plots[this.pull.i]
      const d = Math.hypot(x - this.pull.x, y - this.pull.y)
      p.lift = clamp(d / GROW.pull)
      p.lean = clamp((this.pull.x - x) / 160, -0.5, 0.5)
      if (d >= GROW.pull) {
        const { i } = this.pull
        this.pull = null
        p.lean = 0
        this.harvest(i)
      }
      return
    }
    const o = this.hand
    if (!o) return
    if (!o.moved) {
      if (Math.hypot(x - dx, y - dy) < 12) return
      o.moved = true
      sfx.pop()
      if (o.what === 'can') this.flights.cancel(this.art.can)
      else {
        const g = this.art.packets[o.what]
        this.flights.cancel(g)
        this.sack = { kind: o.what, g }
      }
    }
    const at = this.onPlane(x, y, o.what === 'can' ? HAND.can : HAND.sack)
    if (at) o.grab.set(clamp(at.x, GARDEN.x - 3.2, GARDEN.x + 3.4), at.y, clamp(at.z, GARDEN.z - 2.6, GARDEN.z + 3.6))
    if (this.sack) {
      const on = this.onPlane(x, y, GARDEN.h)
      if (!on) return
      // (All along the way from where the finger was: a quick swipe jumps from one hole to past the next.)
      const from = this.sack.last ?? on
      const [ax, az] = [on.x - from.x, on.z - from.z]
      const long = ax * ax + az * az
      this.plots.forEach((p, i) => {
        const u = long ? clamp(((p.at.x - from.x) * ax + (p.at.z - from.z) * az) / long) : 0
        if (!p.has && Math.hypot(p.at.x - from.x - ax * u, p.at.z - from.z - az * u) < GROW.sow) this.sow(i, this.sack!.kind)
      })
      this.sack.last = on
    }
  }
  up() {
    if (this.pull) {
      const p = this.plots[this.pull.i]
      if (p.lift > 0.15) {
        p.wob = 0
        sfx.boing()
      }
      p.lift = p.lean = 0
      this.pull = null
    }
    const o = this.hand
    this.hand = null
    if (!o?.moved) return
    if (o.what === 'can') this.canHome()
    else {
      this.sackHome()
      if (this.plots.filter((p) => p.has).length >= 2) this.once('water', L.seaHouse.garden.water)
    }
    this.save()
  }
  private canHome() {
    this.flights.add(this.art.can, this.art.can.position.clone(), V(CAN_AT[0], CAN_Y, CAN_AT[1]), { dur: 0.35, arc: 0.2, scaleFrom: 1, scaleTo: 1, then: () => {
      sfx.thump()
      this.poke(this.art.can)
    } })
  }
  /** The sack goes back to its place on the shelf. */
  private sackHome() {
    const s = this.sack
    this.sack = null
    if (!s) return
    s.g.rotation.z = 0
    const [x, z] = packetAt(SEEDS.indexOf(s.kind))
    this.flights.add(s.g, s.g.position.clone(), V(x, PACKETS.y, z), { dur: 0.3, arc: 0.3, scaleFrom: 1, scaleTo: 1, then: () => this.poke(s.g) })
  }
  private poke(o: Object3D) {
    this.pokeT.set(o, 0)
  }
  /** The can goes to a plant by itself, and stays till it's in bloom. */
  private send(i: number) {
    if (i < 0) return this.poke(this.art.can)
    this.auto = { i, t: 0 }
    this.flights.cancel(this.art.can)
  }
  private get thirsty() {
    return this.plots.findIndex((p) => p.has && p.has[2] < 1)
  }
  tap(id: string | null) {
    const { c } = this
    this.idle = 0
    if (id?.startsWith('seed:')) {
      const kind = id.slice(5) as Seed
      this.poke(this.art.packets[kind])
      const i = this.plots.findIndex((p) => !p.has)
      if (i < 0) return sfx.pop()
      this.sow(i, kind)
      this.save()
      if (this.plots.filter((p) => p.has).length >= 3) this.once('water', L.seaHouse.garden.water)
    } else if (id === 'can') {
      sfx.pop()
      this.send(this.thirsty)
    } else if (id === 'basket') this.toss()
    else if (id === 'bunny') this.pet()
    else if (id?.startsWith('plot:')) {
      const i = Number(id.slice(5))
      const p = this.plots[i]
      if (!p?.has) {
        this.sow(i, this.last)
        this.save()
      } else if (p.has[2] < 1) this.send(i)
      else if (FOOD.includes(p.has[0])) this.harvest(i)
      else {
        // It sings, and so do the ones next to it.
        p.wob = 0
        sfx.note(SEEDS.indexOf(p.has[0]) * 2 + p.has[1])
        c.stars.burst(this.top(p), 8, 1, 1.2, 0.8, 0.11)
        const next = this.plots.filter((q) => q !== p && q.has && q.has[2] >= 1 && Math.hypot(q.at.x - p.at.x, q.at.z - p.at.z) < 1.2)
        next.forEach((q, n) => c.later(0.12 + n * 0.1, () => (q.wob = 0)))
      }
    } else if (id?.startsWith('poke:')) this.pokeAt(id)
    else if (id === 'kaylee' || id === 'family:kaylee') {
      c.k.twirl()
      sfx.giggle()
    }
  }
  /** The things round the garden, from inside it or walking by. */
  pokeAt(id: string) {
    const g = this.art.pokes[id.slice(5) as keyof GardenArt['pokes']]
    if (!g) return
    this.poke(g)
    if (id === 'poke:lantern') {
      sfx.latch()
      this.lit = this.lit ? 0 : 1
    } else if (id === 'poke:snail') sfx.squeak()
    else if (id === 'poke:ball') {
      this.ball = 0
      sfx.boing()
    } else if (id === 'poke:castle') {
      sfx.pop()
      sfx.note(this.notes++ % 8)
    }
    else sfx.boing()
    this.c.stars.burst(g.position.clone().setY(g.position.y + 0.6), 6, 0.8, 1, 0.8, 0.1)
  }
  private pet() {
    this.bun.hop = 0
    sfx.bunny()
    this.c.stars.burst(V(BURROW[0], 0.8, BURROW[1]), 6, 0.8, 1.1, 0.8, 0.11, 1)
  }

  // ================================================================ every frame

  /** `dusk`: 0 day .. 1 sunset. `on`: she's gardening. */
  step(dt: number, t: number, dusk: number, on: boolean) {
    const { c, art } = this
    this.flights.update(dt)
    this.idle += dt
    const can = art.can
    // ---- the can: in her hand, or on its way by itself
    this.pouring = false
    let goal: Vector3 | null = null
    if (on && this.hand?.what === 'can' && this.hand.moved) goal = this.hand.grab
    else if (on && this.auto) {
      const p = this.plots[this.auto.i]
      this.auto.t += dt
      if (!p.has || p.has[2] >= 1 || this.auto.t > 6) {
        this.auto = null
        this.canHome()
        this.save()
      } else goal = V(p.at.x + ROSE, HAND.can + 0.25, p.at.z + 0.05)
    }
    if (goal) {
      can.position.lerp(goal, 1 - Math.exp(-dt * (this.auto ? 7 : 32)))
      const over = this.over(can.position.x - ROSE, can.position.z)
      // By itself it pours once it's there.
      if (over && (!this.auto || can.position.distanceTo(goal) < 0.25)) {
        this.pouring = true
        this.shower(can.position, dt)
        this.follow(can.position.x - ROSE)
      }
    }
    this.wet += ((this.pouring ? 1 : 0) - this.wet) * (1 - Math.exp(-dt * 14))
    can.rotation.z = this.wet * 0.5
    // ---- the sack: seeds trickling out of it
    if (this.sack && this.hand?.moved) {
      const g = this.sack.g
      g.position.lerp(tmp.copy(this.hand.grab).setY(this.hand.grab.y - 0.2), 1 - Math.exp(-dt * 32))
      g.rotation.z = 0.35 + Math.sin(t * 16) * 0.09
    }
    // ---- the plants
    for (const p of this.plots) {
      if (p.wob < 1) p.wob = Math.min(1, p.wob + dt / 0.6)
      if (!p.has) continue
      this.draw(p)
      p.root.rotation.z = Math.sin(t * 1.5 + p.at.x * 2 + p.at.z) * 0.045 + p.lean
    }
    for (const [o, v] of this.pokeT) {
      const n = v + dt / 0.5
      if (n >= 1) {
        this.pokeT.delete(o)
        o.scale.set(1, 1, 1)
      } else {
        this.pokeT.set(o, n)
        const w = wobble(n, 2) * 0.2
        o.scale.set(1 - w * 0.6, 1 + w, 1 - w * 0.6)
      }
    }
    // ---- the beach ball: up, and two smaller bounces
    if (this.ball < 1) {
      const was = this.ball
      this.ball = Math.min(1, was + dt / 1.5)
      const u = this.ball
      const [a, n, h] = u < 0.5 ? [0, 0.5, 1.7] : u < 0.8 ? [0.5, 0.3, 0.6] : [0.8, 0.2, 0.2]
      const g = art.pokes.ball
      g.position.y = 0.03 + Math.sin(((u - a) / n) * Math.PI) * h
      g.rotation.y = u * 9
      if ((was < 0.5 && u >= 0.5) || (was < 0.8 && u >= 0.8)) {
        sfx.boing()
        this.poke(g)
      }
    }
    this.bunnyStep(dt, t, on)
    this.fly(t)
    // ---- the rainbow and the lights
    this.bow = clamp(this.bow + (this.full ? dt / 1.6 : -dt / 0.8))
    art.rainbow.visible = this.bow > 0.01
    ;(art.rainbow.material as MeshBasicMaterial).opacity = this.bow * 0.62
    const s = 0.7 + 0.3 * (1 - (1 - this.bow) ** 3)
    art.rainbow.scale.set(s, s, 1)
    const twinkle = this.full || this.lit || dusk > 0.3 ? 0.75 + 0.25 * Math.sin(t * 3) : 0
    art.glow(Math.max(dusk, twinkle))
    if (this.full && Math.random() < dt * 2.5) c.stars.emit(V(GARDEN.x + (Math.random() - 0.5) * 4.6, 0.6 + Math.random(), GARDEN.z + (Math.random() - 0.5) * 2.8), V(0, 0.5, 0), 1.3, 0.09)
  }
  private over(x: number, z: number) {
    return Math.abs(x - GARDEN.x) < GARDEN.w / 2 + 0.25 && Math.abs(z - GARDEN.z) < GARDEN.d / 2 + 0.35
  }
  private shower(at: Vector3, dt: number) {
    const { drops } = this.c
    const [x, z] = [at.x - ROSE, at.z]
    sfx.water()
    for (let i = 0; i < 3; i++) drops.emit(V(x + (Math.random() - 0.5) * 0.16, at.y - 0.08, z + (Math.random() - 0.5) * 0.16), V((Math.random() - 0.5) * 1.1 - 0.15, -0.8, (Math.random() - 0.5) * 1.1), 0.5, 0.055, i % 2 ? 4 : 6)
    this.drink(x, z, dt)
  }
  /** She walks along the back of the bed with whatever is being watered. */
  private follow(x: number) {
    const { k } = this.c
    k.lookAt(x, 0.4, GARDEN.z)
    const to = clamp(x, GARDEN.x - 1.7, GARDEN.x + 1.7)
    if (Math.abs(to - this.col) < 0.9 || k.busy) return
    this.col = to
    this.c.walk([to, GARDEN_AT[1]])
  }
  private bunnyStep(dt: number, t: number, on: boolean) {
    const b = this.bun
    const { g, ears } = this.art.bunny
    // It smells a carrot (or something new: it looks out once a few flowers are up).
    b.want = on && (this.bloomed >= 3 || this.plots.some((p) => p.has?.[0] === 'carrot' && p.has[2] >= 1))
    const stay = b.hop < 1 || this.flights.busy
    b.up = clamp(b.up + (b.want || (stay && b.up > 0) ? dt / 0.4 : -dt / 0.5))
    if (b.up > 0.4 && !b.seen) {
      b.seen = true
      sfx.bunny()
      this.puffAt(BURROW)
    }
    if (!b.want && b.up === 0) b.seen = false
    b.hop = Math.min(1, b.hop + dt / 0.9)
    g.visible = b.up > 0.01
    const e = b.up * b.up * (3 - 2 * b.up)
    g.position.y = -0.75 + e * 0.9 + (b.hop < 1 ? Math.abs(Math.sin(b.hop * Math.PI * 2)) * 0.28 : 0)
    g.rotation.y = Math.sin(t * 0.7) * 0.25
    const flick = Math.max(0, Math.sin(t * 1.9)) ** 12 * 0.5
    ears[0].rotation.x = -flick
    ears[1].rotation.x = -(Math.max(0, Math.sin(t * 1.3 + 1)) ** 12) * 0.5
  }
  private puffAt([x, z]: XZ) {
    this.c.stars.burst(V(x, 0.3, z), 8, 0.9, 1, 0.5, 0.08, 0)
  }
  /** A butterfly for every flower in bloom (up to five), from one flower to the next. */
  private fly(t: number) {
    const open = this.plots.filter((p) => p.has && p.has[2] >= 1 && !FOOD.includes(p.has[0]))
    this.art.butterflies.forEach((b, i) => {
      b.g.visible = i < open.length
      if (!b.g.visible) return
      const turn = t * 0.16 + i * 1.7
      const n = Math.floor(turn)
      const f = clamp((turn - n) * 3 - 2)
      const e = f * f * (3 - 2 * f)
      const a = this.top(open[(n * 2 + i) % open.length])
      const to = this.top(open[(n * 2 + 2 + i) % open.length])
      const at = a.lerp(to, e)
      const [ox, oz] = [Math.sin(t * 1.3 + i * 2) * 0.28, Math.cos(t * 1.1 + i) * 0.22]
      const x = at.x + ox
      const z = at.z + oz + 0.1
      b.g.rotation.y = Math.atan2(x - b.g.position.x, z - b.g.position.z)
      b.g.position.set(x, at.y + 0.28 + Math.sin(t * 2.3 + i) * 0.1 + Math.sin(e * Math.PI) * 0.3, z)
      const flap = 0.35 + Math.sin(t * 13 + i) * 0.75
      b.wings[0].rotation.z = flap
      b.wings[1].rotation.z = -flap
    })
  }

  // ================================================================ in and out, camera, tap targets

  enter() {
    this.idle = 0
    this.col = this.c.k.position.x
    if (!this.started) this.once('sow', L.seaHouse.garden.sow)
  }
  leave() {
    const busy = this.hand?.moved || this.auto
    this.pull = null
    this.up()
    this.auto = null
    for (const p of this.plots) p.lift = p.lean = 0
    if (busy) this.canHome()
    this.c.k.lookAway()
    this.save()
  }
  shot(tall: boolean): Shot {
    // All in bloom: the camera leans back to take in the rainbow.
    if (this.full) return { center: V(GARDEN.x, 1.15, GARDEN.z + 0.2), half: tall ? V(2.9, 2.3, 2.9) : V(4.2, 2.2, 2.9), yaw: 0, pitch: 30, minDist: 7 }
    return { center: V(GARDEN.x, 0.35, GARDEN.z + 0.65), half: tall ? V(2.65, 0.8, 2.9) : V(3.3, 0.75, 2.9), yaw: 0, pitch: tall ? 48 : 44, minDist: 6 }
  }
  anchor(id: string): AnchorSpot | null {
    if (this.hand?.moved) return null
    if (id.startsWith('seed:')) {
      const i = SEEDS.indexOf(id.slice(5) as Seed)
      return { at: this.packetSpot(i), r: 0.36, max: 130, prio: 4 }
    }
    if (id === 'can') return { at: this.art.can.position.clone(), r: 0.38, max: 140, prio: 4, glow: !this.auto && this.idle > 4 && this.plots.every((p) => p.has) && this.thirsty >= 0 }
    if (id === 'basket') return { at: V(BASKET_AT[0], 0.35, BASKET_AT[1]), r: 0.42, max: 140, prio: 4 }
    if (id === 'bunny') return this.bun.up > 0.6 ? { at: V(BURROW[0], 0.45, BURROW[1]), r: 0.36, max: 130, prio: 4 } : null
    if (id.startsWith('plot:')) {
      const p = this.plots[Number(id.slice(5))]
      return { at: p.has && p.has[2] >= UP ? this.middle(p) : p.at.clone(), r: 0.42, max: 120, prio: 3 }
    }
    return null
  }
  hint(): Vector3 | null {
    if (this.plots.filter((p) => p.has).length < 3) return this.packetSpot(0)
    if (this.thirsty >= 0) return this.art.can.position.clone()
    return this.plots.some((p) => !p.has) ? this.packetSpot(3) : null
  }
  private gardenPicks() {
    const { bed, can, basket, packets } = this.art
    return [bed, can, basket, ...Object.values(packets), ...this.plots.map(p => p.root)]
  }
  picks(roaming = false): Object3D[] {
    const pokes = Object.values(this.art.pokes)
    return roaming ? [...pokes, ...this.gardenPicks()] : pokes
  }
  qa() {
    return { plots: this.plots.map((p) => (p.has ? [p.has[0], +p.has[2].toFixed(2)] : null)), bloomed: this.bloomed, full: this.full, basket: this.inBasket.length, bunny: this.bun.up > 0.6, pouring: this.pouring, pulled: this.pulled }
  }
}
/** How far to the left of the can's middle its water comes out. */
const ROSE = 0.56
