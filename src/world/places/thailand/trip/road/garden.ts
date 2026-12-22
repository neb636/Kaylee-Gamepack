// Plants set by hand beside the Nan roads: hedges (in flower with `bloom`), clumps of bananas, garden palms, dracaenas.
// The village lane (lane.ts) plants its own as it goes; the other roads list theirs (`look.garden`, roads.ts).
import type { Group } from 'three'
import { box, disc } from '../../../../engine3d/collisions'
import type { Bag } from '../../../../engine3d/dispose'
import { planted, type Spot } from '../../../../engine3d/foliage'
import type { HeightField } from './build'
import type { Clear } from './forest'
import { areca, banana, blossoms, bush, spiky } from './greens'
import type { Road } from './road'

export const GREENS = ['#4E8044', '#41713F', '#5C8E49', '#3A6A45', '#6B9A4C']
export const HIBISCUS = ['#E0667F', '#E98A78', '#DE5B8E']

/** One planting: `s` along the road she drives, `lat` meters left of its middle (minus: right). */
export type Bed =
  | { kind: 'hedge'; from: number; to: number; lat: number; size: number; bloom?: number }
  | { kind: 'bananas' | 'palm' | 'spiky'; s: number; lat: number }

interface At {
  x: number
  y: number
  z: number
  heading: number
}

/** Plants things at the places `spot` gives, solid, and keeps the forest off them (`clears`). `plant()` draws them all. */
export class Garden {
  readonly hedge: Spot[] = []
  private flowers: Spot[] = []
  private bananas: Spot[] = []
  private palms: Spot[] = []
  private spikes: Spot[] = []

  constructor(
    private spot: (s: number, lat: number) => At,
    private rand: () => number,
    private clears: Clear[],
    private bag: Bag,
  ) {}

  /** A bush; `bloom`: how likely it's in flower. */
  shrub(s: number, lat: number, size: number, bloom = 0) {
    const { rand } = this
    const p = this.spot(s, lat)
    const c = GREENS[Math.floor(rand() * GREENS.length)]
    const turn = rand() * 6.3
    this.hedge.push({ at: [p.x, p.y - 0.12, p.z], s: size, turn, c })
    if (rand() < bloom) this.flowers.push({ at: [p.x, p.y - 0.12, p.z], s: size, turn, c: HIBISCUS[Math.floor(rand() * 3)] })
    this.clears.push({ x: p.x, z: p.z, r: 0.8 })
  }
  /** A hedge along the road: two rows of bushes grown into each other, a solid strip. */
  hedgeRow(from: number, to: number, lat: number, size: number, bloom = 0) {
    const { rand } = this
    const side = Math.sign(lat)
    for (let s = from; s <= to; s += size * 1.05) {
      this.shrub(s, lat + (rand() - 0.5) * 0.3, size * (0.8 + rand() * 0.4), bloom)
      this.shrub(s + 0.6, lat + side * (0.9 + rand() * 0.5), size * (1 + rand() * 0.45), bloom)
    }
    // (Solid as far as the leaves reach: a bush is about 1.1 m round at size 1, the front row up to 1.2 times `size`, the
    // back row 1.45 times and up to 1.4 m further out.)
    const front = -(0.15 + size * 1.32)
    const back = 1.4 + size * 1.6
    for (let s = from - size; s < to + size; s += 3) {
      const p = this.spot(s + 1.5, lat + (side * (front + back)) / 2)
      const strip = box('hedge', p.x, p.z, (back - front) / 2, 1.5, p.y - 0.5, p.y + size * 1.5, p.heading)
      this.bag.collisions.add(strip)
    }
  }
  private tree(list: Spot[], s: number, lat: number, size: number, c: string) {
    const p = this.spot(s, lat)
    const stem = disc('garden plant', p.x, p.z, 0.3, p.y - 0.3, p.y + 2.4 * size)
    this.bag.collisions.add(stem)
    list.push({ at: [p.x, p.y - 0.1, p.z], s: size, turn: this.rand() * 6.3, c })
    this.clears.push({ x: p.x, z: p.z, r: 1 })
  }
  palm(s: number, lat: number, size: number, c: string) {
    this.tree(this.palms, s, lat, size, c)
  }
  spiky(s: number, lat: number, size: number, c: string) {
    this.tree(this.spikes, s, lat, size, c)
  }
  bananaClump(s: number, lat: number) {
    for (const [a, b, k] of [[0, 0, 1.05], [1.5, 0.7, 0.85], [-1.2, 1.1, 0.7]]) this.tree(this.bananas, s + a, lat + Math.sign(lat) * b, k, ['#6AA046', '#5D9444', '#78AA4C'][Math.floor(this.rand() * 3)])
  }

  plant(root: Group) {
    const { bag } = this
    root.add(planted(bush(33), this.hedge, bag, { tile: 30 }), planted(blossoms(), this.flowers, bag, { tile: 30, shade: false }))
    root.add(planted(banana(), this.bananas, bag), planted(areca(), this.palms, bag), planted(spiky(), this.spikes, bag))
  }
}

/** A road's listed beds, standing on the ground as it lies. */
export function buildGarden(road: Road, field: HeightField, s0: number, beds: Bed[], rand: () => number, clears: Clear[], root: Group, bag: Bag) {
  const garden = new Garden((s, lat) => {
    const p = road.spotAt(s + s0, lat)
    return { x: p.x, z: p.z, y: field.at(p.x, p.z), heading: p.heading }
  }, rand, clears, bag)
  for (const b of beds) {
    if (b.kind === 'hedge') garden.hedgeRow(b.from, b.to, b.lat, b.size, b.bloom)
    else if (b.kind === 'bananas') garden.bananaClump(b.s, b.lat)
    else if (b.kind === 'palm') garden.palm(b.s, b.lat, 0.95 + rand() * 0.2, '#5C9248')
    else garden.spiky(b.s, b.lat, 1 + rand() * 0.15, '#5F8E4C')
  }
  garden.plant(root)
}
