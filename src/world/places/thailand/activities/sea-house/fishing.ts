// Fishing off the jetty: she sits on the edge with a bamboo rod, clear water in front of her, eight sea animals in it
// and a raft of snacks. Everybody who bites is a friend: nobody is hurt, nothing is lost, and they all go home again.
//   snack     slid off the raft into the water, it's on her line and goes where her finger goes; the one who likes it
//             best sees it from far off, and comes after it. A tap on the water, a snack or a fish casts there
//   nibble    the float bobs, and down it goes
//   pull      she drags it in against its darting and leaping (a tap tugs too); it tires, and it always gets there
//   hello     held up high, each does its own trick; its picture lights up on the board; into the paddling pool
//   five in the pool: they all leap home, and a shadow comes. The whale shark takes the next snack; Dad and Mom hold on
//             behind her, they heave, it leaps out of the sea. The first time it brings her the golden fish
// Who she's met and the golden fish are saved with the house. What it's all made of: fishing-art.ts and sea-pets.ts.
import { Group, Plane, Raycaster, Vector3, type MeshBasicMaterial, type Object3D, type PerspectiveCamera } from 'three'
import { clamp, wobble, type Line } from '../../../../../sdk'
import type { Shot } from '../../../../engine3d/camera'
import type { Bag } from '../../../../engine3d/dispose'
import { Flights } from '../../../../engine3d/drag'
import { Floaters } from '../../../../engine3d/floaters'
import { knobs } from '../../../../kit/knobs'
import type { Avatar } from '../../characters/avatar'
import { waiHands } from '../../characters/kaylee-model'
import { L } from '../../lines'
import type { AnchorSpot } from '../../trip/legs/stage'
import type { Islander } from '../samet-trip/story/islander'
import { buildFishing, CUP_AT, medalAt, SNACK_BIG, SNACK_Y, TUB_Y, type FishingArt } from './fishing-art'
import { outline } from './house'
import { K } from './kit'
import { FISH_BOARD, FISH_SEAT, LIKES, POND, RAFT, SEA_PETS, SEA_Y, SNACKS, snackAt, TUB, type SeaPet, type Snack } from './layout'
import { seaPet, whaleShark, type PetModel } from './sea-pets'
import { PFFT_LEAD, sfx } from './sounds'

const V = (x: number, y: number, z: number) => new Vector3(x, y, z)
const ease = (u: number) => u * u * (3 - 2 * u)
const toward = (dt: number, k: number) => 1 - Math.exp(-dt * k)

/** How fishing feels under her finger (?feel=1). */
export const REEL = knobs('seaHouseFishing', 'Fishing', 'src/world/places/thailand/activities/sea-house/fishing.ts', {
  notice: { value: 2.9, min: 1, max: 6, step: 0.1, label: 'How far they see', unit: 'm', note: 'from how far off the one who likes this snack best comes for it', main: true },
  chase: { value: 1.9, min: 0.8, max: 4, step: 0.1, label: 'Chase', unit: 'm/s', note: 'how fast a fish follows the snack', main: true },
  pull: { value: 2.3, min: 1, max: 5, step: 0.1, label: 'Pull', unit: 'm/s', note: 'how fast a tired fish comes along with her finger', main: true },
  fight: { value: 1, min: 0, max: 2, step: 0.05, label: 'Fight', note: 'how hard they dart about on the line', main: true },
  tire: { value: 0.16, min: 0.1, max: 1, step: 0.02, label: 'Tiring', unit: '/s', note: 'how soon a fish on the line gets tired', main: true },
  heave: { value: 2.3, min: 0.6, max: 5, step: 0.1, label: 'The big one', unit: 'screens', note: 'how much dragging brings in the whale shark' },
}, { sections: ['fishing'] })

export interface FishingSave {
  /** Everyone she has met. */
  found: SeaPet[]
  /** The golden fish stands on the board. */
  cup: boolean
}
/** So many in the paddling pool, and they all go home. */
const POOL = 5
export const NEW_FISHING: FishingSave = { found: [], cup: false }
/** For a link: nobody met yet, the big one on its way, all but the unicorn, or everyone. */
export const pretendFishing = (how: string): FishingSave => (how === 'big' ? { found: SEA_PETS.slice(0, POOL), cup: false } : how === 'almost' ? { found: SEA_PETS.filter((p) => p !== 'unicorn'), cup: false } : how === 'all' ? { found: [...SEA_PETS], cup: true } : NEW_FISHING)

/** How they are on the line: how far they dart (m/s), how often (s), and whether they leap. */
const FIGHT: Record<SeaPet, { dart: number; every: number; leaps: boolean }> = {
  clown: { dart: 1.7, every: 0.45, leaps: true },
  puffer: { dart: 0.9, every: 0.9, leaps: false },
  parrot: { dart: 1.5, every: 0.6, leaps: true },
  octopus: { dart: 1.9, every: 0.8, leaps: false },
  ray: { dart: 1.6, every: 1.1, leaps: true },
  crab: { dart: 0.7, every: 0.5, leaps: false },
  seahorse: { dart: 1.3, every: 0.4, leaps: true },
  unicorn: { dart: 1.8, every: 0.55, leaps: true },
}
const SEAT = FISH_SEAT[0]
/** Where she holds up what she caught, and where a fish on the line is close enough to lift out. */
const HELD = V(FISH_SEAT[0], 1.62, FISH_SEAT[1] + 0.05)
const EDGE = V(FISH_SEAT[0] + 0.1, SEA_Y, 7.35)
/** The float when nothing's on the line. */
const REST = V(FISH_SEAT[0] + 0.75, SEA_Y, 7.7)
/** How big they are in the water, up in the air while they say hello, and in the paddling pool. */
const SIZE = { sea: 1.3, show: 1.35, pool: 0.5 }
/** Nearer the camera than this, a snack she carries is still over the raft. */
const OFF_RAFT = RAFT.z - 0.34
/** How big a snack is on her line. */
const HOOKED = 1.45
/** How deep a snack hangs. */
const DEEP = 0.2
/** The big one on the line: its middle, heading for her from the left so its whole side shows. */
const BIG_AT = V(SEAT - 1.25, SEA_Y - 0.5, 8.6)
const BIG_YAW = 1.85
/** Where the small ones wait while the big one is here. */
const WINGS: [number, number, number, number] = [SEAT + 3.5, SEAT + 5, 7.9, 9.9]

export interface FishingCtx {
  bag: Bag
  k: Avatar
  mom: Islander
  dad: Islander
  root: Group
  stars: Floaters
  drops: Floaters
  cam: PerspectiveCamera
  size(): { w: number; h: number }
  say(l: Line): void
  later(s: number, f: () => void): void
  splash(x: number, z: number, big: number): void
  /** Dad and Mom run to hold on behind her (true), or go back to their bench. */
  help(come: boolean): void
  save(f: FishingSave): void
}

type Act = 'swim' | 'come' | 'nibble' | 'line' | 'show' | 'fly' | 'pool'
interface Pet {
  kind: SeaPet
  m: PetModel
  act: Act
  at: Vector3
  to: Vector3
  yaw: number
  speed: number
  /** Seconds in this act. */
  t: number
  /** Not hungry for a while. */
  full: number
  pokes: number
  seed: number
  wob: number
  /** A flight through the air: to the pool, home again, or just a jump for joy. */
  air: { from: Vector3; to: Vector3; t: number; dur: number; arc: number; s0: number; s1: number; spin: number; then: () => void } | null
}
type Phase = 'fish' | 'line' | 'show' | 'bye' | 'shadow' | 'heave' | 'leap' | 'gift'

const ray = new Raycaster()
const plane = new Plane()
const UP = V(0, 1, 0)
const a = new Vector3()
const b = new Vector3()

export class Fishing {
  readonly art: FishingArt
  private pets: Pet[]
  private big: PetModel
  private bigAt = V(SEAT - 6.3, -2.5, 9.4)
  private bigYaw = Math.PI / 2
  private bigPitch = 0
  private bigGoal: { at: Vector3; yaw: number; k: number } | null = null
  private gape = 0
  /** The golden fish is on its way to her: the camera comes close for it. */
  private prize = false
  /** How long it has been after her snack. */
  private stalk = 0
  private hearts: Floaters
  private flights = new Flights()
  private phase: Phase = 'fish'
  private t = 0
  private found: Set<SeaPet>
  private cup: boolean
  private caught = 0
  private pool: Pet[] = []
  /** What's on her line: where it is, where it's going, and whether it has touched the water. */
  private bait: { kind: Snack; at: Vector3; to: Vector3; wet: boolean; slow: number; dry: number } | null = null
  /** Her finger: on a snack (or the one on the line), on the fish, or hauling the big one. */
  private hand: { what: 'snack' | 'pull'; x: number; y: number; last: [number, number]; at: Vector3; moved: boolean } | null = null
  private suitor: Pet | null = null
  /** How long the snack has hung there with nobody after it. */
  private bored = 0
  private on: { pet: Pet; left: number; dart: Vector3; next: number; v: Vector3; leap: number; leapt: boolean; kicks: number; time: number } | null = null
  private star: { at: Vector3; i: number; t: number } | null = null
  private float = REST.clone()
  private dip = 0
  private dipV = 0
  private load = 0
  private aside = 0
  private cheer = 0
  private lean = 0
  private pullK = 0
  private haul = 0
  private notch = 0
  private quiet = 0
  private idle = 0
  private note = 0
  private last: Snack = 'strawberry'
  private said = new Set<string>()
  private wob = new Map<Object3D, number>()
  private regrow: Record<Snack, number> = { strawberry: 1, donut: 1, shrimp: 1, star: 1 }
  private ringT = 0
  private turn = 0
  private sitting = false
  /** What was left for later belongs to this visit: once she gets up, none of it happens. */
  private visit = 0

  constructor(private c: FishingCtx, saved: FishingSave | undefined) {
    const models = {} as Record<SeaPet, PetModel>
    for (const p of SEA_PETS) models[p] = seaPet(p, c.bag)
    this.art = buildFishing(c.bag)
    c.root.add(this.art.root)
    this.found = new Set((saved?.found ?? []).filter((p) => SEA_PETS.includes(p)))
    this.cup = !!saved?.cup
    this.art.cup.visible = this.cup
    this.pets = SEA_PETS.map((kind, i) => {
      const at = V(POND[0] + 0.6 + (i % 4) * 1.2 + (i >> 2) * 0.45, this.depth(i), POND[2] + 0.55 + (i >> 2) * 1.35 + (i % 2) * 0.35)
      this.art.root.add(models[kind].root)
      if (this.found.has(kind)) this.art.light(i, true)
      return { kind, m: models[kind], act: 'swim', at, to: at.clone(), yaw: i * 1.3, speed: 0.4, t: i * 0.7, full: 0, pokes: 0, seed: i * 1.7, wob: 1, air: null }
    })
    this.big = whaleShark(c.bag)
    this.big.root.visible = false
    this.art.root.add(this.big.root)
    const heart = K.P.prism(outline('heart', 1), 0.3, '#FFFFFF')
    heart.deleteAttribute('grain')
    heart.deleteAttribute('color')
    this.hearts = new Floaters(heart, ['#FF6FA5', '#FF9CC3'], 40, c.bag, -0.3, 1.2)
    this.hearts.mesh.userData.castShadow = false
    this.art.root.add(this.hearts.mesh)
  }

  get started() {
    return this.found.size > 0
  }
  private depth(i: number) {
    return SEA_Y - 0.55 - (i % 4) * 0.14
  }
  private save() {
    // (Once the big one leaps the golden fish is hers, even if the app closes before it reaches her.)
    this.c.save({ found: [...this.found], cup: this.cup || this.phase === 'leap' || this.phase === 'gift' })
  }
  private once(key: string, l: Line) {
    if (this.said.has(key)) return false
    this.said.add(key)
    this.c.say(l)
    return true
  }
  private later(s: number, f: () => void) {
    const mine = this.visit
    this.c.later(s, () => mine === this.visit && f())
  }
  private enterPhase(p: Phase) {
    this.phase = p
    this.t = 0
    this.idle = 0
  }
  private tall() {
    const { w, h } = this.c.size()
    return w < h
  }
  /** Where they swim, as far as this screen shows it. */
  private pond(): [number, number, number, number] {
    return this.tall() ? [SEAT - 1.4, SEAT + 1.55, POND[2], POND[3]] : [...POND]
  }

  // ================================================================ the snack on her line

  /** A point of the sea under the finger. A thing she carries rides a little above it, so she can see it. */
  private water(x: number, y: number, lift = 0): Vector3 | null {
    const { w, h } = this.c.size()
    ray.setFromCamera({ x: (x / w) * 2 - 1, y: -(y / h) * 2 + 1 } as never, this.c.cam)
    plane.set(UP, -(SEA_Y - DEEP))
    const at = ray.ray.intersectPlane(plane, new Vector3())
    if (!at) return null
    const [x0, x1, z0] = this.pond()
    // (Off the raft is in the water, however near: a fish right beside it must be able to get at the snack.)
    const z = at.z - lift
    return at.set(clamp(at.x, x0, x1), SEA_Y, z > OFF_RAFT ? Math.min(z, RAFT.z) : clamp(z, z0 - 0.15, POND[3] + 0.2))
  }
  private screen(p: Vector3) {
    const { w, h } = this.c.size()
    b.copy(p).project(this.c.cam)
    return { x: ((b.x + 1) / 2) * w, y: ((1 - b.y) / 2) * h }
  }
  private raftSpot(k: Snack, out = new Vector3()) {
    return out.set(snackAt(SNACKS.indexOf(k))[0], SEA_Y + SNACK_Y, RAFT.z)
  }
  private get open() {
    return this.phase === 'fish' || this.phase === 'shadow'
  }
  /** Takes a snack off the raft; one that was on the line before is back in its place. */
  private take(k: Snack) {
    if (this.bait) this.drop()
    this.last = k
    const at = this.raftSpot(k)
    this.bait = { kind: k, at, to: at.clone(), wet: false, slow: 0, dry: 0 }
    for (const s of SNACKS) this.art.hook[s].visible = s === k
    this.art.snacks[k].visible = false
    sfx.pop()
  }
  /** The line is empty again (eaten, or changed for another), and a new one pops up on the raft. */
  private drop() {
    const o = this.bait
    if (!o) return
    this.bait = null
    this.art.hook[o.kind].visible = false
    this.regrow[o.kind] = -0.35
  }
  private castTo(k: Snack, x: number, z: number) {
    if (this.bait?.kind !== k) this.take(k)
    const [x0, x1, z0, z1] = this.pond()
    this.bait!.to.set(clamp(x, x0 + 0.1, x1 - 0.1), SEA_Y, clamp(z, z0 + 0.1, z1 - 0.1))
    sfx.cast()
  }
  /** The nearest one that likes it best. */
  private fan(k: Snack) {
    const fans = this.pets.filter((p) => p.act === 'swim' && LIKES[p.kind] === k)
    return fans.find((p) => !this.found.has(p.kind)) ?? fans[0] ?? null
  }
  private offer(k: Snack) {
    const p = this.fan(k)
    if (p) this.castTo(k, p.at.x + Math.sin(p.yaw) * 0.7, p.at.z + Math.cos(p.yaw) * 0.5)
    else this.castTo(k, FISH_SEAT[0] + 0.2, 8.8)
  }

  // ================================================================ touch

  down(x: number, y: number) {
    this.idle = 0
    const { w, h } = this.c.size()
    if (this.phase === 'line' || this.phase === 'heave') {
      this.hand = { what: 'pull', x, y, last: [x, y], at: this.water(x, y) ?? EDGE.clone(), moved: false }
      return
    }
    if (!this.open) return
    const reach = clamp(Math.min(w, h) * 0.085, 46, 84)
    let best: Snack | 'line' | null = null
    let near = reach
    for (const k of SNACKS) {
      if (this.bait?.kind === k || this.regrow[k] < 0) continue
      const s = this.screen(this.raftSpot(k, a))
      const d = Math.hypot(s.x - x, s.y - y)
      if (d < near) [near, best] = [d, k]
    }
    if (this.bait) {
      for (const p of [this.bait.at, this.float]) {
        const s = this.screen(p)
        const d = Math.hypot(s.x - x, s.y - y)
        if (d < near) [near, best] = [d, 'line']
      }
    }
    if (!best) return
    this.hand = { what: 'snack', x, y, last: [x, y], at: new Vector3(), moved: false }
    if (best !== 'line') this.picked = best
  }
  /** The snack under her finger: it comes off the raft once she moves it. */
  private picked: Snack | null = null
  move(x: number, y: number) {
    this.idle = 0
    const o = this.hand
    if (!o) return
    if (o.what === 'pull') {
      const at = this.water(x, y)
      if (at) o.at.copy(at)
      if (!o.moved && Math.hypot(x - o.x, y - o.y) > 10) o.moved = true
      const far = Math.hypot(x - o.last[0], y - o.last[1])
      o.last = [x, y]
      if (this.phase === 'heave') this.hauled(far / Math.min(...Object.values(this.c.size())) / REEL.heave)
      return
    }
    if (!this.open) return
    if (!o.moved) {
      if (Math.hypot(x - o.x, y - o.y) < 10) return
      o.moved = true
      if (this.picked) this.take(this.picked)
      this.picked = null
    }
    const at = this.water(x, y, 0.22)
    if (at && this.bait) this.bait.to.copy(at)
  }
  up() {
    const o = this.hand
    this.hand = null
    this.picked = null
    if (o?.what !== 'snack' || !o.moved || !this.bait || !this.open) return
    // Let go before it reached the water: it hops the rest of the way.
    if (this.bait.to.z > OFF_RAFT) this.castTo(this.bait.kind, this.bait.to.x, 9)
  }
  tap(id: string | null, x: number, y: number) {
    this.idle = 0
    const { c } = this
    if (this.phase === 'heave') {
      this.hauled(0.1)
      return
    }
    if (this.phase === 'line') return this.tug()
    if (id?.startsWith('snack:')) {
      const k = id.slice(6) as Snack
      if (this.open) this.offer(k)
      else this.poke(this.art.snacks[k])
      return
    }
    if (id?.startsWith('fish:')) {
      const p = this.pets.find((q) => q.kind === id.slice(5))!
      if (p.act === 'show') return this.again(p)
      this.giggle(p)
      if (this.open && p.act === 'swim') this.castTo(this.bait?.kind ?? LIKES[p.kind], p.at.x + Math.sin(p.yaw) * 0.6, p.at.z + Math.cos(p.yaw) * 0.4)
      return
    }
    // (Anywhere on the board will do: the picture nearest her finger.)
    if (id === 'fishboard') {
      // (From a keyboard or VoiceOver there's no finger: each in turn.)
      if (!x && !y) return this.medal(this.turn++ % SEA_PETS.length)
      const far = (i: number) => {
        const s = this.screen(medalAt(i, a))
        return Math.hypot(s.x - x, s.y - y)
      }
      return this.medal(SEA_PETS.reduce((best, _, i) => (far(i) < far(best) ? i : best), 0))
    }
    if (id?.startsWith('medal:')) return this.medal(SEA_PETS.indexOf(id.slice(6) as SeaPet))
    if (id === 'tub') {
      this.poke(this.art.tub)
      c.drops.burst(V(TUB.x, TUB_Y + 0.1, TUB.z), 16, 1.2, 1.6, 0.6, 0.08, 6)
      sfx.splash()
      this.pool.forEach((p, i) => this.later(i * 0.08, () => this.giggle(p)))
      return
    }
    if (id === 'cup') return this.shine()
    if (id === 'kaylee' || id === 'family:kaylee') {
      this.cheer = 1
      sfx.giggle()
      c.stars.burst(V(FISH_SEAT[0], 1.2, FISH_SEAT[1]), 8, 1, 1.2, 0.8, 0.11)
      return
    }
    const at = this.open && this.water(x, y)
    if (!at || at.z > OFF_RAFT) return
    this.castTo(this.bait?.kind ?? this.last, at.x, at.z)
  }
  private poke(o: Object3D) {
    this.wob.set(o, 0)
  }
  private giggle(p: Pet) {
    p.wob = 0
    if (p.kind === 'crab') sfx.snip()
    else if (p.kind === 'clown') sfx.honk()
    else sfx.squeak()
  }
  /** A picture on the board: who it is, or (still a shadow) the snack that would bring them. */
  private medal(i: number) {
    const kind = SEA_PETS[i]
    this.poke(this.art.medals[i].root)
    sfx.note(i)
    if (!this.found.has(kind)) {
      this.poke(this.art.snacks[LIKES[kind]])
      const p = this.pets[i]
      if (p.act === 'swim') this.love(p, 3)
      return
    }
    this.c.stars.burst(medalAt(i, a), 8, 0.8, 1, 0.7, 0.1)
    this.c.say(L.seaHouse.fishing[kind])
    const p = this.pets[i]
    if (p.act === 'swim' && this.open) this.jump(p)
  }
  private shine() {
    this.poke(this.art.cup)
    this.c.stars.burst(a.copy(CUP_AT).setY(CUP_AT.y + 0.35), 22, 1.4, 1.6, 1, 0.13)
    sfx.tada()
  }
  /** A little splash of drops (the foam of a big one would hide the fish). */
  private spray(x: number, z: number, n: number) {
    this.c.drops.burst(a.set(x, SEA_Y + 0.06, z), n, 1.1, 1.9, 0.55, 0.085, 6)
  }
  private love(p: Pet, n: number) {
    for (let i = 0; i < n; i++) this.hearts.emit(a.set(p.at.x + (Math.random() - 0.5) * 0.4, SEA_Y + 0.15 + Math.random() * 0.2, p.at.z), b.set((Math.random() - 0.5) * 0.5, 0.9 + Math.random() * 0.4, 0), 1, 0.11 + Math.random() * 0.05)
  }

  // ================================================================ a bite, and pulling it in

  private gulp(p: Pet) {
    this.suitor = null
    this.drop()
    p.act = 'line'
    p.t = 0
    p.wob = 0
    this.enterPhase('line')
    this.dipV = -7
    // (The first one is easy, and each after it a little stronger, till they all go home.)
    this.on = { pet: p, left: 0.8 + Math.min(4, this.caught % POOL) * 0.13, dart: V(0, 0, 0), next: 0, v: V(0, 0, 0), leap: -1, leapt: false, kicks: 0, time: 0 }
    sfx.gulp()
    sfx.thrash()
    this.spray(p.at.x, p.at.z, 14)
    this.ripple(p.at.x, p.at.z, 0.9)
    this.pullK = 1
    this.once('bite', L.seaHouse.fishing.bite)
    // The finger that brought the snack is the finger that pulls.
    if (this.hand) this.hand = { ...this.hand, what: 'pull', at: p.at.clone() }
  }
  /** A tap while one's on the line: a good tug toward her. */
  private tug() {
    const o = this.on
    if (!o) return
    o.left = Math.max(0, o.left - 0.13)
    o.v.add(a.subVectors(EDGE, o.pet.at).setY(0).normalize().multiplyScalar(4.4))
    this.pullK = 1
    o.pet.wob = 0
    sfx.thrash()
    this.spray(o.pet.at.x, o.pet.at.z, 10)
  }
  private fight(dt: number) {
    const o = this.on!
    const p = o.pet
    const how = FIGHT[p.kind]
    const [x0, x1, z0, z1] = this.pond()
    o.time += dt
    o.next -= dt
    // ---- it darts this way and that, less and less
    if (o.next < 0) {
      o.next = how.every * (0.7 + Math.random() * 0.6)
      const t = Math.random() * Math.PI * 2
      o.dart.set(Math.cos(t), 0, Math.sin(t) * 0.7).multiplyScalar(how.dart * REEL.fight)
      if (Math.random() < 0.6) this.spray(p.at.x, p.at.z, 7)
      if (p.kind === 'octopus' && Math.random() < 0.5) this.c.drops.burst(a.copy(p.at).setY(SEA_Y + 0.05), 12, 1, 0.9, 0.7, 0.13, 1)
    }
    const pulling = this.hand?.what === 'pull' && this.hand.moved
    const strong = o.left
    a.copy(o.dart).multiplyScalar(strong * (pulling ? 0.6 : 0.9))
    if (pulling) {
      b.subVectors(this.hand!.at, p.at).setY(0)
      const d = b.length()
      o.left = Math.max(0, o.left - dt * REEL.tire * (0.7 + Math.min(1, d)))
      if (d > 0.02) a.addScaledVector(b.divideScalar(d), Math.min(d * 9, REEL.pull * (1.9 - strong)))
      this.pullK = Math.max(this.pullK, Math.min(1, 0.35 + d * 0.5))
      sfx.reel(strong)
    } else a.z += strong * 0.35 * (p.at.z < z1 - 0.6 ? 1 : 0)
    // Worn out, or it's been long enough: the line brings it in by itself.
    if (o.left <= 0.02 || o.time > 10) a.addScaledVector(b.subVectors(EDGE, p.at).setY(0).normalize(), pulling ? 0.8 : 1.3)
    o.v.multiplyScalar(Math.exp(-dt * 4))
    p.at.addScaledVector(a.add(o.v), dt)
    p.at.x = clamp(p.at.x, x0, x1)
    p.at.z = clamp(p.at.z, z0 - 0.15, z1)
    p.yaw = turnTo(p.yaw, Math.atan2(a.x + Math.sin(this.time * 9) * 0.6 * strong, a.z), dt * 7)
    // ---- once, half tired: it leaps clean out of the water
    if (how.leaps && !o.leapt && o.left < 0.62) {
      o.leapt = true
      o.leap = 0
      sfx.leap()
      this.spray(p.at.x, p.at.z, 16)
    }
    let y = SEA_Y - 0.14 + Math.sin(this.time * 11) * 0.05 * (0.4 + strong)
    if (o.leap >= 0) {
      o.leap += dt / 0.8
      y += Math.sin(Math.min(1, o.leap) * Math.PI) * 1.15
      if (o.leap >= 1) {
        o.leap = -1
        sfx.thrash()
        this.c.splash(p.at.x, p.at.z, 0.45)
        this.ripple(p.at.x, p.at.z, 1.2)
      }
    } else if (Math.random() < dt * (3 + strong * 8)) this.c.drops.burst(a.set(p.at.x, SEA_Y + 0.05, p.at.z), 2, 0.9, 1.5, 0.45, 0.07, 6)
    p.at.y = y
    // ---- at the edge: up it comes, or one more dash
    const d = Math.hypot(p.at.x - EDGE.x, p.at.z - EDGE.z)
    if (d > 0.5 || o.leap >= 0 || o.v.z > 1) return
    if (o.left > 0.25 && o.kicks < 3) {
      o.kicks++
      o.left -= 0.16
      o.v.set((Math.random() - 0.5) * 7, 0, 8.5)
      p.wob = 0
      sfx.thrash()
      sfx.boing()
      this.spray(p.at.x, p.at.z, 20)
      return
    }
    this.land(p)
  }

  // ================================================================ hello

  private land(p: Pet) {
    const { c } = this
    this.on = null
    this.hand = null
    p.act = 'show'
    p.t = 0
    this.caught++
    this.enterPhase('show')
    sfx.landed()
    c.splash(p.at.x, p.at.z, 0.6)
    this.ripple(p.at.x, p.at.z, 1.5)
    const i = SEA_PETS.indexOf(p.kind)
    const fresh = !this.found.has(p.kind)
    p.air = { from: p.at.clone(), to: HELD.clone(), t: 0, dur: 0.5, arc: 0.55, s0: SIZE.sea, s1: SIZE.show, spin: 1, then: () => {
      p.t = 0
      p.wob = 0
      this.cheer = 1
      sfx.tada()
      c.stars.burst(a.copy(HELD), 18, 1.8, 1.5, 0.9, 0.13)
      this.trick(p)
    } }
    // Its name, every first time; its picture on the board lights up.
    if (fresh) this.later(0.55, () => c.say(L.seaHouse.fishing[p.kind]))
    else this.later(0.55, () => this.once(p.kind, L.seaHouse.fishing[p.kind]))
    if (fresh) this.said.add(p.kind)
    this.found.add(p.kind)
    this.save()
    const long = fresh ? 2.7 : 1.7
    this.later(long - 1.1, () => (this.star = { at: HELD.clone(), i, t: 0 }))
    this.later(long, () => this.toPool(p))
  }
  /** Each has its own: what you'd see at once. What goes on and on is in `perform`. */
  private trick(p: Pet) {
    const beats = (n: number, every: number, f: (i: number) => void, from = 0) => {
      for (let i = 0; i < n; i++) this.later(from + i * every, () => p.act === 'show' && f(i))
    }
    if (p.kind === 'clown') beats(3, 0.5, () => sfx.honk())
    else if (p.kind === 'puffer') {
      sfx.puffUp()
      beats(1, 0, () => sfx.pfft(), 1 - PFFT_LEAD)
    } else if (p.kind === 'parrot') beats(4, 0.4, () => sfx.sand(), 0.1)
    else if (p.kind === 'octopus') beats(3, 0.5, () => sfx.squeak(), 0.1)
    else if (p.kind === 'ray') beats(6, 0.3, () => sfx.flap())
    else if (p.kind === 'crab') beats(5, 0.36, () => sfx.snip())
    else if (p.kind === 'seahorse') beats(8, 0.22, () => sfx.hoof())
    else beats(5, 0.3, (i) => sfx.note(i * 2))
  }
  private again(p: Pet) {
    p.wob = 0
    p.t = 0
    this.trick(p)
  }
  /** Held up high, doing its thing: where it is round her hands, how it turns, what flies off it. */
  private perform(p: Pet, dt: number) {
    const { root, wings, puff } = p.m
    const { c } = this
    const t = p.t
    const w = p.wob < 1 ? wobble(p.wob, 2) * 0.3 : 0
    const s = SIZE.show
    root.position.copy(HELD)
    root.position.y += Math.sin(t * 7) * 0.04
    root.rotation.set(0, 0.85, 0, 'YXZ')
    root.scale.set(s * (1 - w * 0.5), s * (1 + w), s * (1 - w * 0.5))
    switch (p.kind) {
      case 'clown':
        // Round and round, a nose-boop at each honk.
        root.rotation.y = 0.5 + Math.sin(Math.min(1, t / 1.5) * Math.PI) * 0.4 + ease(clamp(t / 1.5)) * Math.PI * 4
        break
      case 'puffer': {
        const k = t < 0.5 ? 1 + ease(clamp(t / 0.5)) * 0.95 : t < 1 ? 1.95 + Math.sin(t * 30) * 0.04 : Math.max(1, 1.95 - (t - 1) * 1.1)
        puff!.scale.setScalar(k)
        root.rotation.y = 0.45
        if (t > 1 && k > 1) {
          // Pfffft: round in loops over her head.
          const q = (t - 1) * 13
          root.position.x += Math.sin(q) * 0.5 * (k - 1)
          root.position.y += (0.3 + Math.cos(q) * 0.3) * (k - 1)
          root.rotation.z = -q
          if (Math.random() < dt * 30) c.stars.emit(root.position, b.set(-Math.cos(q), 0.2, 0.3), 0.5, 0.09, 2)
        }
        break
      }
      case 'parrot':
        root.rotation.y = 1.15 + Math.sin(t * 9) * 0.12
        if (t > 0.1 && t < 2 && Math.random() < dt * 70) c.stars.emit(a.copy(root.position).add(b.set(-0.45, -0.12, 0)), b.set(-0.4 + Math.random() * 0.3, -0.2, 0.3), 0.8, 0.055 + Math.random() * 0.03, Math.random() < 0.7 ? 0 : 2)
        break
      case 'octopus':
        // It likes it up there: a hat with eight legs.
        root.position.set(FISH_SEAT[0], 1.2 + Math.abs(Math.sin(t * 6)) * 0.05, FISH_SEAT[1] - 0.06)
        root.rotation.set(0, Math.sin(t * 3) * 0.3, Math.sin(t * 6) * 0.1, 'YXZ')
        break
      case 'ray':
        // It tips up to show her its smile, and flies a little round.
        root.rotation.set(-0.95 - Math.sin(t * 4) * 0.12, Math.sin(t * 2.2) * 0.3, 0, 'YXZ')
        root.position.x += Math.sin(t * 2.6) * 0.32
        root.position.y += 0.12 + Math.sin(t * 5.2) * 0.12
        break
      case 'crab':
        root.rotation.y = 0.35
        root.rotation.z = Math.sin(t * 8.7) * 0.16
        break
      case 'seahorse':
        // Giddy up: a gallop from side to side.
        root.position.x += Math.sin(t * 3.4) * 0.4
        root.position.y += Math.abs(Math.sin(t * 14)) * 0.14
        root.rotation.set(Math.sin(t * 14) * 0.2, Math.cos(t * 3.4) > 0 ? 0.9 : -0.9, 0, 'YXZ')
        break
      case 'unicorn': {
        const q = t * 3.4
        root.position.x += Math.sin(q) * 0.42
        root.position.y += 0.2 - Math.cos(q) * 0.2
        root.rotation.set(0, Math.cos(q) > 0 ? 1.2 : -1.2, 0, 'YXZ')
        for (let i = 0; i < 2; i++) c.stars.emit(a.copy(root.position).add(b.set(Math.random() * 0.3 - 0.15, Math.random() * 0.3 - 0.15, 0)), b.set(0, 0.25, 0), 0.9, 0.1)
      }
    }
    if (wings) {
      const f = p.kind === 'crab' ? Math.max(0, Math.sin(t * 17)) * 0.5 : p.kind === 'ray' ? Math.sin(t * 10) * 0.6 : Math.sin(t * 16) * 0.5
      wings[0].rotation.z = f
      wings[1].rotation.z = -f
    }
  }
  private toPool(p: Pet) {
    if (p.act !== 'show') return
    p.act = 'fly'
    p.m.puff?.scale.setScalar(1)
    const last = this.caught % POOL === 0
    sfx.whoosh()
    this.fly(p, V(TUB.x, TUB_Y + 0.1, TUB.z), 0.55, 0.7, SIZE.show, SIZE.pool, 1, () => {
      p.act = 'pool'
      p.t = 0
      p.wob = 0
      this.pool.push(p)
      this.poke(this.art.tub)
      sfx.plop()
      this.c.drops.burst(V(TUB.x, TUB_Y + 0.1, TUB.z), 18, 1.1, 1.6, 0.6, 0.08, 6)
    })
    const all = this.found.size === SEA_PETS.length && !this.said.has('all')
    if (all) {
      this.said.add('all')
      this.later(0.9, () => this.everyone())
    }
    // ("You found them all!" first, all of it.)
    if (last) this.later(all ? 2.9 : 1.3, () => this.allHome())
    else this.enterPhase('fish')
  }
  /** All eight are on the board: everybody leaps for joy. */
  private everyone() {
    this.c.say(L.seaHouse.fishing.all)
    sfx.tada()
    this.cheer = 1.6
    this.art.medals.forEach((m, i) => this.later(i * 0.09, () => {
      this.poke(m.root)
      sfx.note(i)
      this.c.stars.burst(medalAt(i, a), 7, 1, 1.2, 0.8, 0.11)
    }))
    this.pets.forEach((p, i) => p.act === 'swim' && this.later(0.2 + i * 0.13, () => this.jump(p)))
  }
  private fly(p: Pet, to: Vector3, dur: number, arc: number, s0: number, s1: number, spin: number, then: () => void) {
    p.air = { from: p.m.root.position.clone(), to, t: 0, dur, arc, s0, s1, spin, then }
  }
  /** One jumps for joy, and is back in the water. */
  private jump(p: Pet) {
    if (p.air || p.act !== 'swim') return
    const [x0, x1, z0, z1] = this.pond()
    const to = V(clamp(p.at.x + Math.sin(p.yaw) * 1.1, x0, x1), SEA_Y - 0.3, clamp(p.at.z + Math.cos(p.yaw) * 0.5, z0, z1))
    this.spray(p.at.x, p.at.z, 12)
    sfx.leap()
    p.act = 'fly'
    this.fly(p, to, 0.9, 1.5, SIZE.sea, SIZE.sea, 0, () => this.splashIn(p))
  }
  private splashIn(p: Pet) {
    p.act = 'swim'
    p.at.copy(p.m.root.position)
    p.t = 0
    p.to.copy(p.at)
    this.c.splash(p.at.x, p.at.z, 0.4)
    this.ripple(p.at.x, p.at.z, 1)
    sfx.plop()
    sfx.note(this.note++ % 8)
  }

  // ================================================================ the big one

  /** The pool is full: bye bye, one leap after another. Then it's very quiet. */
  private allHome() {
    const f = L.seaHouse.fishing
    this.enterPhase('bye')
    this.drop()
    this.c.say(f.bye)
    const out = [...this.pool]
    this.pool = []
    out.forEach((p, i) => this.later(0.2 + i * 0.22, () => {
      const [x0, x1] = this.pond()
      p.act = 'fly'
      p.full = 2
      sfx.leap()
      this.poke(this.art.tub)
      this.fly(p, V(x0 + 0.5 + ((x1 - x0 - 1) * ((i * 2) % 5)) / 4, SEA_Y - 0.25, 7.9 + (i % 2) * 0.9), 1.05, 1.5, SIZE.pool, SIZE.sea, 1, () => this.splashIn(p))
    }))
    this.later(0.2 + out.length * 0.22 + 1, () => {
      this.enterPhase('shadow')
      this.big.root.visible = true
      // (Not still on its way home from last time.)
      this.bigGoal = null
      this.bigAt.set(SEAT - (this.tall() ? 4.8 : 5.8), SEA_Y - 1.35, 9.5)
      this.bigYaw = Math.PI / 2
      sfx.deep()
      this.later(1.3, () => this.c.say(f.big))
      // Nothing on her line yet? What it wants, and its mouth wide open.
      this.later(3.6, () => {
        if (this.phase !== 'shadow' || this.bait) return
        this.c.say(f.hungry)
        this.gape = 1
        this.later(1.4, () => (this.gape = 0))
      })
    })
  }
  private gulpBig() {
    const at = this.bait!.at.clone()
    this.enterPhase('heave')
    this.haul = this.notch = this.stalk = 0
    this.hand = this.hand && { ...this.hand, what: 'pull', at }
    this.bigGoal = { at: a.set(Math.sin(this.bigYaw), 0, Math.cos(this.bigYaw)).multiplyScalar(-1.7).add(at).setY(SEA_Y - 0.55).clone(), yaw: this.bigYaw, k: 9 }
    this.gape = 1
    this.later(0.35, () => {
      this.drop()
      this.gape = 0
      this.bigGoal = { at: BIG_AT.clone(), yaw: BIG_YAW, k: 3 }
      this.dipV = -9
      this.pullK = 1.3
      sfx.gulp()
      sfx.mega()
      this.c.splash(at.x, at.z, 2)
      this.ripple(at.x, at.z, 2.4)
      this.c.help(true)
      this.c.say(L.seaHouse.fishing.help)
      this.later(2.6, () => this.phase === 'heave' && this.once('heave', L.seaHouse.fishing.heave))
    })
  }
  /** She hauls (any way she drags, or a tap), and it comes a bit nearer. */
  private hauled(k: number) {
    if (this.phase !== 'heave' || this.t < 0.9) return
    this.quiet = 0
    this.haul = Math.min(1, this.haul + k)
    this.pullK = Math.min(1.5, this.pullK + k * 9)
    const n = Math.floor(this.haul * 6 + 1e-6)
    if (n <= this.notch) return
    // One more heave, all three together.
    this.notch = n
    sfx.heave()
    sfx.note(n + 1)
    this.c.splash(FISH_SEAT[0] - 0.1, 8.6, 0.9 + n * 0.12)
    this.c.stars.burst(a.set(FISH_SEAT[0], 1.4, FISH_SEAT[1]), 6, 1.2, 1, 0.7, 0.11)
    this.pullK = 1.5
    if (n >= 6) this.leap()
  }
  /** Out of the sea it comes, all of it, in one great slow arc. */
  private leap() {
    this.enterPhase('leap')
    this.save()
    this.hand = null
    this.bigGoal = null
    this.later(0.15, () => this.c.say(L.seaHouse.fishing.shark))
    sfx.breach()
    this.later(0.85, () => sfx.tada())
  }
  private arc(dt: number) {
    const u = clamp((this.t - 0.35) / 2.1)
    const g = this.bigAt
    if (this.t < 0.35) {
      // Down and back a bit first, for the run-up.
      g.lerp(a.set(SEAT - 2.9, SEA_Y - 1.5, 8.9), toward(dt, 9))
      this.bigYaw = turnTo(this.bigYaw, Math.PI / 2, dt * 6)
      return
    }
    // (Slower at the top: it hangs there and looks at her.)
    const e = u + Math.sin(u * Math.PI * 2) * 0.07
    const was = g.y
    g.set(SEAT - 2.9 + e * 6.4, SEA_Y - 1.4 + Math.sin(e * Math.PI) * 3.9, 8.9)
    this.bigYaw = Math.PI / 2 - Math.sin(u * Math.PI) * 0.35
    this.bigPitch = -Math.cos(e * Math.PI) * 0.85
    if (was < SEA_Y && g.y >= SEA_Y) {
      sfx.splash()
      this.c.splash(g.x, g.z, 3)
      this.cheer = 2
      this.c.mom.pull('wow')
      this.c.dad.pull('wow')
    }
    if (g.y > SEA_Y) for (let i = 0; i < 4; i++) {
      const k = Math.random() * 2 - 1
      this.c.drops.emit(a.set(g.x + k * 1.5 * Math.cos(this.bigPitch), g.y - k * 1.5 * Math.sin(this.bigPitch) - 0.4, g.z + 0.3), b.set((Math.random() - 0.5) * 0.8, 0.4, 0.5), 0.9, 0.08 + Math.random() * 0.07, i % 2 ? 6 : Math.floor(Math.random() * 7))
    }
    if (was > SEA_Y && g.y <= SEA_Y) {
      // The biggest splash there is, and everybody is soaked.
      sfx.mega()
      for (const [dx, big] of [[0, 4], [-1, 2.5], [-2.2, 2]]) this.c.splash(g.x + dx, g.z, big)
      this.ripple(g.x, g.z, 3.4)
      this.ripple(g.x - 1.2, g.z, 3)
      for (let i = 0; i < 5; i++) this.later(0.12 + i * 0.1, () => this.c.drops.burst(a.set(FISH_SEAT[0] + (Math.random() - 0.5) * 1.6, 2.3, FISH_SEAT[1] - 0.5), 22, 1.4, 0.2, 1, 0.1, 6))
      this.later(0.5, () => {
        sfx.giggle()
        this.c.mom.pull('happy')
        this.c.dad.pull('happy')
      })
    }
    if (u >= 1) this.gift()
  }
  /** It comes back up with its mouth full: the golden fish, or (she has that already) a good squirt for Dad. */
  private gift() {
    const { c } = this
    this.enterPhase('gift')
    this.bigPitch = 0
    this.bigAt.set(SEAT - 3.7, SEA_Y - 1.5, 8.9)
    this.bigYaw = Math.PI / 2
    this.bigGoal = { at: V(SEAT - 1.3, SEA_Y - 0.28, 8.75), yaw: 1.5, k: 2.6 }
    const mouth = () => a.set(Math.sin(this.bigYaw), 0, Math.cos(this.bigYaw)).multiplyScalar(1.75).add(this.bigAt).setY(SEA_Y + 0.15)
    this.later(1.3, () => (this.gape = 1))
    this.later(1.6, () => {
      sfx.squirt()
      if (this.cup) {
        for (let i = 0; i < 26; i++) this.later(i * 0.025, () => c.drops.emit(mouth(), b.set((c.dad.pos.x - mouth().x) * 1.5, 5.4, (c.dad.pos.z - mouth().z) * 1.5).addScalar((Math.random() - 0.5) * 0.5), 0.9, 0.13, 6))
        this.later(0.75, () => {
          sfx.splash()
          c.drops.burst(c.dad.pos.clone().setY(1.2), 34, 1.9, 1.6, 0.8, 0.1, 6)
          c.dad.m.react('hop')
          c.dad.pull('wow')
          this.cheer = 1
        })
        this.later(1.2, () => sfx.giggle())
        return
      }
      const { cup } = this.art
      const from = mouth().clone()
      c.drops.burst(from, 20, 1.2, 2, 0.7, 0.1, 6)
      cup.visible = true
      this.cup = true
      this.save()
      // Up it goes over her head, big and close, like everything else she has caught; then to its place on the board.
      this.prize = true
      this.flights.add(cup, from, HELD.clone(), { dur: 1, arc: 1.1, scaleFrom: 0.5, scaleTo: 2.4, spin: Math.PI * 4, then: () => {
        cup.rotation.y = 0
        sfx.tada()
        c.stars.burst(a.copy(HELD), 26, 2, 1.7, 1, 0.14)
        this.cheer = 2
        c.say(L.seaHouse.fishing.cup)
        this.later(1.7, () => this.flights.add(cup, HELD.clone(), CUP_AT.clone(), { dur: 0.7, arc: 0.5, scaleFrom: 2.4, scaleTo: 1, spin: Math.PI * 2, then: () => {
          cup.rotation.y = 0
          sfx.thump()
          this.shine()
        } }))
      } })
    })
    this.later(2.3, () => (this.gape = 0))
    this.later(this.cup ? 4 : 5.9, () => {
      // Off it goes, and Dad and Mom too.
      this.bigGoal = { at: V(SEAT - 7.3, SEA_Y - 1.9, 11), yaw: 0.9 - Math.PI, k: 0.8 }
      sfx.deep()
      c.help(false)
      this.prize = false
      this.enterPhase('fish')
      this.later(3, () => (this.big.root.visible = this.phase !== 'fish'))
    })
  }
  private bigStep(dt: number) {
    const g = this.big.root
    if (!g.visible) return
    const at = this.bigAt
    const t = this.time
    if (this.phase === 'shadow') {
      // Round and round underneath, till there's a snack.
      const q = this.t * 0.55 + Math.PI
      const c = this.bait?.wet && this.t > 1.6 ? this.bait : null
      if (c) {
        // (It turns its nose to the snack, and comes up, or backs off, till that's where its mouth is. Never for long.)
        this.stalk += dt
        b.subVectors(c.at, at).setY(0)
        const d = b.length()
        const yaw = d > 0.05 ? Math.atan2(b.x, b.z) : this.bigYaw
        this.bigYaw = turnTo(this.bigYaw, yaw, dt * 3)
        if (d > 0.05) at.addScaledVector(b.divideScalar(d), clamp(d - 1.95, -dt * 1.6, dt * 1.6))
        at.y += (SEA_Y - 0.95 - at.y) * toward(dt, 2)
        if ((Math.abs(d - 1.95) < 0.25 && Math.cos(this.bigYaw - yaw) > 0.9) || this.stalk > 4) this.gulpBig()
      } else {
        // (Well this side of the raft, so all of it shows.)
        a.set(SEAT + 0.1 + Math.cos(q) * (this.tall() ? 0.9 : 2.1), SEA_Y - 0.95, 8 - Math.sin(q) * 0.4)
        b.subVectors(a, at)
        const far = b.length()
        at.addScaledVector(b.normalize(), Math.min(far, dt * 1.9))
        if (far > 0.02) this.bigYaw = turnTo(this.bigYaw, Math.atan2(b.x, b.z), dt * 2)
      }
    } else if (this.phase === 'leap') this.arc(dt)
    if (this.bigGoal) {
      const o = this.bigGoal
      a.copy(o.at)
      if (this.phase === 'heave' && o.k === 3) {
        // Every heave brings it nearer and higher; it shakes its big head.
        a.x += this.haul * 0.7 + Math.sin(t * 2.6) * 0.1 - this.pullK * 0.05
        a.y += this.haul * 0.42 + Math.sin(t * 3.1) * 0.05
        a.z -= this.haul * 0.35
      }
      at.lerp(a, toward(dt, o.k))
      this.bigYaw = turnTo(this.bigYaw, o.yaw + (this.phase === 'heave' ? Math.sin(t * 4.2) * 0.12 : 0), dt * 2.4)
      this.bigPitch += ((this.phase === 'heave' ? -0.1 - this.haul * 0.22 : this.phase === 'gift' ? -0.16 : 0) - this.bigPitch) * toward(dt, 4)
    }
    g.position.copy(at)
    g.rotation.set(this.bigPitch, this.bigYaw, this.phase === 'leap' ? Math.sin(t * 2) * 0.1 : Math.sin(t * 1.3) * 0.04, 'YXZ')
    const hard = this.phase === 'heave' || this.phase === 'leap' ? 7 : 2.6
    this.big.tail!.rotation.y = Math.sin(t * hard) * 0.4
    this.big.wings![0].rotation.z = Math.sin(t * 1.9) * 0.16
    this.big.wings![1].rotation.z = -Math.sin(t * 1.9) * 0.16
    const p = this.big.puff!
    p.scale.y += ((this.gape ? 2.9 : this.phase === 'leap' ? 1.6 : 1) - p.scale.y) * toward(dt, 14)
    if (this.phase === 'heave' && this.t > 0.5 && Math.random() < dt * 14) this.c.drops.burst(a.set(at.x - 1.3 + Math.random() * 2.8, SEA_Y + 0.05, at.z), 3, 1.2, 2.1, 0.6, 0.1, 6)
  }

  // ================================================================ every frame

  private time = 0
  step(dt: number, t: number, on: boolean) {
    const { art, c } = this
    this.time = t
    this.t += dt
    if (on) this.idle += dt
    // From the house there's nobody to see down here.
    const near = on || c.k.position.x < -4.5
    this.pets.forEach((p) => (p.m.root.visible = near || p.act !== 'swim'))
    this.flights.update(dt)
    this.hearts.update(dt)
    this.baitStep(dt, on)
    if (this.phase === 'fish') this.court(dt)
    if (this.phase === 'line') this.fight(dt)
    if (this.phase === 'heave') {
      // Nothing for a while: Dad and Mom give it a pull themselves.
      this.quiet += dt
      if (this.quiet > 3.5) {
        this.quiet = 2
        this.hauled(0.17)
      }
    }
    for (const p of this.pets) if (near || p.act !== 'swim') this.petStep(p, dt)
    this.bigStep(dt)
    this.starStep(dt)
    this.her(dt, on)
    this.gear(dt, on)
    // ---- the raft and what's on it
    art.raft.position.y = SEA_Y + Math.sin(t * 1.3) * 0.03
    art.raft.rotation.z = Math.sin(t * 1.1) * 0.012
    art.raft.visible = near
    SNACKS.forEach((k, i) => {
      const g = art.snacks[k]
      const was = this.regrow[k]
      this.regrow[k] = Math.min(1, was + dt / 0.45)
      const r = this.regrow[k]
      if (was <= 0 && r > 0 && on) sfx.pop()
      g.visible = this.bait?.kind !== k && r > 0
      // In turn they hop, to be picked, while nothing's on the line.
      const turn = (t * 0.55 + 4 - i) % 4
      const hop = on && this.open && !this.bait && turn < 0.4 ? Math.sin((turn / 0.4) * Math.PI) : 0
      const o = this.wob.get(g)
      const w = (o === undefined ? 0 : wobble(o, 2) * 0.34) + (r < 1 ? wobble(clamp(r), 2) * 0.3 : 0)
      g.position.y = SNACK_Y + hop * 0.2 + (o === undefined ? 0 : Math.sin(Math.min(1, o * 1.6) * Math.PI) * 0.35)
      const s = SNACK_BIG * clamp(r * 3)
      g.scale.set(s * (1 - w * 0.5), s * (1 + w), s * (1 - w * 0.5))
      g.rotation.y = Math.sin(t * 0.9 + i) * 0.35
    })
    for (const [o, v] of this.wob) {
      const n = v + dt / 0.55
      const done = n >= 1
      if (done) this.wob.delete(o)
      else this.wob.set(o, n)
      if (Object.values(art.snacks).includes(o as Group)) continue
      const w = done ? 0 : wobble(n, 2) * (o === art.tub ? 0.1 : 0.22)
      o.scale.set(1 - w * 0.6, 1 + w, 1 - w * 0.6)
    }
    art.tubWater.position.y = TUB_Y + Math.sin(t * 3) * 0.006
    for (const r of art.ripples) {
      r.t = Math.min(1, r.t + dt / 1.1)
      r.mesh.visible = r.t < 1
      const e = 1 - (1 - r.t) ** 2
      r.mesh.scale.setScalar(0.12 + e * r.big)
      ;(r.mesh.material as MeshBasicMaterial).opacity = (1 - r.t) * 0.75
    }
  }
  private ripple(x: number, z: number, big: number) {
    const r = this.art.ripples.reduce((m, q) => (q.t > m.t ? q : m))
    r.t = 0
    r.big = big
    r.mesh.position.set(x, SEA_Y + 0.02, z)
  }
  private baitStep(dt: number, on: boolean) {
    const o = this.bait
    if (!o || !on) return
    const was = a.copy(o.at)
    const held = this.hand?.what === 'snack' && this.hand.moved
    // (Held over the raft's edge for a moment: that's near enough, in it goes.)
    if (!o.wet) o.dry += dt
    if (o.dry > 0.5) o.to.z = Math.min(o.to.z, POND[3] + 0.2)
    const wet = o.to.z < POND[3] + 0.28 && o.at.z < POND[3] + 0.28
    // In her hand it's where her finger is; cast, it flies there in a bow.
    const far = Math.hypot(o.to.x - o.at.x, o.to.z - o.at.z)
    const k = toward(dt, held ? 24 : 6)
    o.at.x += (o.to.x - o.at.x) * k
    o.at.z += (o.to.z - o.at.z) * k
    const y = held ? (wet ? SEA_Y - DEEP : SEA_Y + 0.5) : far > 0.35 ? SEA_Y + Math.min(1.1, far * 0.7) : SEA_Y - DEEP
    o.at.y += (y - o.at.y) * toward(dt, held || far > 0.35 ? 12 : 9)
    const v = Math.hypot(o.at.x - was.x, o.at.z - was.z) / Math.max(dt, 1e-3)
    o.slow += (v - o.slow) * toward(dt, 9)
    const inNow = o.at.y < SEA_Y + 0.02
    if (inNow && !o.wet) {
      sfx.plop()
      this.ripple(o.at.x, o.at.z, 0.8)
      this.spray(o.at.x, o.at.z, 6)
      this.bored = 0
      this.dipV = -3
    }
    o.wet = inNow
  }
  /** Who's coming for it? */
  private court(dt: number) {
    const o = this.bait
    if (!o?.wet) {
      if (this.suitor) {
        this.suitor.act = 'swim'
        this.suitor = null
      }
      return
    }
    if (this.suitor) return
    this.bored += dt
    let best: Pet | null = null
    let score = 9e9
    for (const p of this.pets) {
      if (p.act !== 'swim' || p.full > 0) continue
      const fan = LIKES[p.kind] === o.kind
      const d = Math.hypot(p.at.x - o.at.x, p.at.z - o.at.z)
      // (They all get curious in the end: something always bites.)
      if (!fan && this.bored < 1.1) continue
      if (d > REEL.notice * (fan ? 1 : 0.34) + Math.max(0, this.bored - 1.6) * (fan ? 2 : 0.9)) continue
      const s = d * (fan ? 0.4 : 1) * (this.found.has(p.kind) ? 1.5 : 1)
      if (s < score) [score, best] = [s, p]
    }
    if (!best) return
    this.suitor = best
    best.act = 'come'
    best.t = 0
    best.pokes = 0
    best.wob = 0
    if (LIKES[best.kind] === o.kind) {
      this.love(best, 5)
      sfx.squeak()
    }
  }
  private petStep(p: Pet, dt: number) {
    const { root, tail, arms, upright, nose } = p.m
    const t = this.time
    p.t += dt
    p.full = Math.max(0, p.full - dt)
    if (p.wob < 1) p.wob = Math.min(1, p.wob + dt / 0.55)
    // ---- through the air: up out of the water, to the pool, home again
    if (p.air) {
      const o = p.air
      o.t = Math.min(1, o.t + dt / o.dur)
      const e = o.t
      root.position.lerpVectors(o.from, o.to, e).y += Math.sin(e * Math.PI) * o.arc
      const s = o.s0 + (o.s1 - o.s0) * ease(e)
      root.scale.setScalar(s)
      const dir = Math.atan2(o.to.x - o.from.x, o.to.z - o.from.z)
      if (p.act === 'show') root.rotation.set(-0.9 * (1 - e), p.yaw + (0.85 - p.yaw) * ease(e), 0, 'YXZ')
      else root.rotation.set(upright ? 0 : -Math.cos(e * Math.PI) * 0.9, dir + (o.spin ? e * Math.PI * 2 : 0), 0, 'YXZ')
      if (Math.random() < dt * 40) this.c.drops.emit(root.position, b.set((Math.random() - 0.5) * 0.5, 0, 0.2), 0.6, 0.07, p.act === 'show' ? 6 : -1)
      this.wag(p, 15, 0.6)
      if (e >= 1) {
        p.air = null
        o.then()
      }
      return
    }
    if (p.act === 'show') {
      this.perform(p, dt)
      if (tail) tail.rotation.y = Math.sin(t * 15) * 0.5
      if (arms) arms.forEach((g, i) => (g.rotation.x = Math.sin(t * 7 + i * 1.6) * 0.28 - 0.1))
      return
    }
    if (p.act === 'pool') {
      // Round and round in the paddling pool, heads up.
      const n = Math.max(1, this.pool.length)
      const q = (this.pool.indexOf(p) / n) * Math.PI * 2 + t * 0.55
      const r = n === 1 ? 0.1 : 0.25
      a.set(TUB.x + Math.cos(q) * r, TUB_Y + (upright ? 0.07 : 0.03) + Math.sin(t * 3 + p.seed) * 0.025, TUB.z + Math.sin(q) * r)
      root.position.lerp(a, toward(dt, 10))
      root.rotation.set(-0.15, upright ? Math.sin(t + p.seed) * 0.4 : -q, 0, 'YXZ')
      const w = p.wob < 1 ? wobble(p.wob, 2) * 0.3 : 0
      root.scale.set(1 - w * 0.5, 1 + w, 1 - w * 0.5).multiplyScalar(SIZE.pool)
      this.wag(p, 7, 0.4)
      return
    }
    const bait = this.bait
    let goal = p.to
    let speed = 0.42 + Math.sin(p.seed + t * 0.3) * 0.1
    let deep = this.depth(Math.round(p.seed / 1.7)) + Math.sin(t * 0.9 + p.seed) * 0.06
    if ((p.act === 'come' || p.act === 'nibble') && bait?.wet) {
      // Its nose to the snack, whichever side it comes from.
      const dx = p.at.x - bait.at.x
      const dz = p.at.z - bait.at.z
      const d = Math.hypot(dx, dz) || 1e-3
      const mouth = (upright ? 0.3 : nose) * SIZE.sea + 0.1
      deep = bait.at.y - (upright ? 0.05 : 0)
      const eager = p.act === 'nibble' ? Math.abs(Math.sin(p.t * 7)) : 0
      // (It looks at her snack from the side of the screen, so she sees its face.)
      goal = a.set(bait.at.x + (dx / d) * (mouth + 0.2 * (1 - eager)), 0, bait.at.z + (dz / d) * (mouth + 0.2 * (1 - eager)))
      speed = p.act === 'nibble' ? 1.3 : REEL.chase * Math.min(1, 0.35 + p.t * 1.4)
      p.yaw = turnTo(p.yaw, Math.atan2(-dx, -dz), dt * 7)
      const gap = Math.hypot(goal.x - p.at.x, goal.z - p.at.z)
      const u = Math.min(gap, speed * dt) / (gap || 1)
      p.at.x += (goal.x - p.at.x) * u
      p.at.z += (goal.z - p.at.z) * u
      if (p.act === 'come' && d < mouth + 0.26 && bait.slow < 1.2) {
        p.act = 'nibble'
        p.t = 0
      } else if (p.act === 'nibble') {
        if (d > mouth + 0.7) p.act = 'come'
        // One nibble, two, (three) ... gulp.
        const n = Math.floor((p.t * 7) / Math.PI + 0.5)
        if (n > p.pokes) {
          p.pokes = n
          if (n > (LIKES[p.kind] === bait.kind ? 2 : 3)) return this.gulp(p)
          this.dipV = -2.6
          sfx.nibble()
          sfx.note(n + 1)
          this.ripple(bait.at.x, bait.at.z, 0.5)
          this.poke(this.art.hook[bait.kind])
        }
      }
    } else if (p.act === 'line') {
      deep = p.at.y
    } else {
      if (p.act !== 'swim') p.act = 'swim'
      // Everybody makes room for the big one: off to the side they go, and watch from there.
      const away = this.phase === 'shadow' || this.phase === 'heave' || this.phase === 'leap' || this.phase === 'gift'
      const [x0, x1, z0, z1] = away ? WINGS : this.pond()
      if (away) {
        speed = p.at.x < x0 ? 2.2 : 0.4
        if (p.to.x < x0) p.t = 9
      }
      if (Math.hypot(p.to.x - p.at.x, p.to.z - p.at.z) < 0.35 || p.t > 7) {
        p.t = 0
        p.to.set(x0 + 0.3 + Math.random() * (x1 - x0 - 0.6), 0, z0 + 0.35 + Math.random() * (z1 - z0 - 0.5))
      }
      p.yaw = turnTo(p.yaw, Math.atan2(p.to.x - p.at.x, p.to.z - p.at.z), dt * 1.9)
      p.speed += (speed - p.speed) * toward(dt, 3)
      p.at.x += Math.sin(p.yaw) * p.speed * dt
      p.at.z += Math.cos(p.yaw) * p.speed * dt
      // (A bit apart from each other.)
      for (const q of this.pets) {
        if (q === p || q.act !== 'swim') continue
        const dx = p.at.x - q.at.x
        const dz = p.at.z - q.at.z
        const d = Math.hypot(dx, dz)
        if (d < 1.15 && d > 1e-3) {
          p.at.x += (dx / d) * dt * 0.5
          p.at.z += (dz / d) * dt * 0.5
        }
      }
      // (Back from the side they swim: nobody jumps.)
      const edge = (v: number, lo: number, hi: number) => (v < lo ? Math.min(lo, v + dt * 2) : v > hi ? Math.max(hi, v - dt * 2) : v)
      if (!away) p.at.x = edge(p.at.x, x0, x1)
      p.at.z = edge(p.at.z, z0, z1)
    }
    p.at.y += (deep - p.at.y) * toward(dt, p.act === 'line' ? 30 : 4)
    const w = p.wob < 1 ? wobble(p.wob, 2) * 0.28 : 0
    root.position.copy(p.at)
    const o = p.act === 'line' ? this.on : null
    const wild = o ? 0.3 + o.left : 0
    root.rotation.set(o && o.leap >= 0 ? -Math.cos(o.leap * Math.PI) * 1.1 : upright ? 0 : -0.12, upright ? p.yaw * 0.25 * (Math.abs(p.yaw) < 3 ? 1 : 0) + Math.sin(t * 1.2 + p.seed) * 0.4 : p.yaw, Math.sin(t * (o ? 13 : 1.4) + p.seed) * (0.06 + wild * 0.3), 'YXZ')
    root.scale.set(1 - w * 0.5, 1 + w, 1 - w * 0.5).multiplyScalar(SIZE.sea)
    this.wag(p, o ? 19 : p.act === 'swim' ? 5 : 11, o ? 0.6 : 0.36)
  }
  private wag(p: Pet, fast: number, wide: number) {
    const { tail, wings, arms } = p.m
    const s = this.time * fast + p.seed
    if (tail) tail.rotation.y = Math.sin(s) * wide
    if (wings) {
      const f = Math.sin(s * (p.kind === 'ray' ? 0.6 : 0.8)) * wide * (p.kind === 'ray' ? 1.1 : 0.8)
      wings[0].rotation.z = f
      wings[1].rotation.z = -f
    }
    if (arms) arms.forEach((g, i) => (g.rotation.x = Math.sin(s * 0.55 + i * 0.4) * wide * 0.9 + 0.1))
  }
  /** The star from her catch to its picture on the board. */
  private starStep(dt: number) {
    const o = this.star
    if (!o) return
    o.t = Math.min(1, o.t + dt / 0.75)
    medalAt(o.i, b)
    a.lerpVectors(o.at, b, ease(o.t)).y += Math.sin(o.t * Math.PI) * 0.5
    for (let i = 0; i < 2; i++) this.c.stars.emit(a, b.set((Math.random() - 0.5) * 0.3, 0.1, 0.2), 0.45, 0.13, 0)
    if (o.t < 1) return
    this.star = null
    this.art.light(o.i, true)
    this.poke(this.art.medals[o.i].root)
    sfx.note(o.i + 2)
    sfx.latch()
    this.c.stars.burst(medalAt(o.i, a), 14, 1.1, 1.2, 0.8, 0.12)
  }
  /** Her, on the edge with her rod: she leans into it, throws her arms up, and the two behind her lean with her. */
  private her(dt: number, on: boolean) {
    const { k, mom, dad } = this.c
    this.cheer = Math.max(0, this.cheer - dt * 0.55)
    this.pullK = Math.max(0, this.pullK - dt * (this.phase === 'heave' ? 2.2 : 3.2))
    if (!on) return
    if (!this.sitting) return
    const big = this.phase === 'heave'
    const lean = this.phase === 'show' || this.phase === 'leap' || this.phase === 'gift' ? 0 : Math.min(1.5, this.pullK) * (big ? 0.34 : 0.2) + (big ? Math.sin(this.time * 2.4) * 0.03 - 0.06 : 0)
    this.lean += (lean - this.lean) * toward(dt, 13)
    const { armL, armR, body } = k.rig
    body.rotation.x -= this.lean
    // She can't sit still for joy.
    body.position.y += Math.abs(Math.sin(this.time * 8)) * 0.05 * ease(clamp(this.phase === 'show' ? 1 : this.cheer))
    const up = ease(clamp(this.phase === 'show' ? 1 : this.cheer * 2))
    // Both hands round the rod; or thrown up, waving.
    if (up < 0.5) waiHands(k.rig, 1 - up * 2)
    else {
      const wave = Math.sin(this.time * 12) * 0.14
      armL.rotation.set(0, 0, -2.05 * (up * 2 - 1) + wave)
      armR.rotation.set(0, 0, 2.05 * (up * 2 - 1) + wave)
    }
    const look = this.phase === 'show' ? a.copy(HELD) : this.phase === 'leap' || this.phase === 'gift' || big || this.phase === 'shadow' ? a.copy(this.bigAt) : this.on ? a.copy(this.on.pet.at) : this.suitor ? a.copy(this.suitor.at) : a.copy(this.float)
    k.lookAt(look.x, look.y, look.z)
    if (up > 0.05) k.life.gesture('delighted', up)
    else if (this.pullK > 0.9) k.life.gesture('surprised', 0.8)
    for (const g of [mom, dad]) {
      const here = Math.abs(g.pos.x - FISH_SEAT[0]) < 0.5 && g.pos.z > 4.2 && !g.walking
      const q = here && big ? this.lean * 1.15 : 0
      g.root.rotation.x += (-q - g.root.rotation.x) * toward(dt, 12)
      const hold = here && big ? 1 : 0
      const yay = here && !big && this.cheer > 0.1 ? 1 : 0
      if (!here && !this.held) continue
      for (const [arm, s] of [[g.m.rig.armL, 1], [g.m.rig.armR, -1]] as const) {
        arm.rotation.x += (-1.25 * hold - arm.rotation.x) * toward(dt, 10)
        arm.rotation.z += (s * (0.25 * hold - 2.2 * yay) - arm.rotation.z) * toward(dt, 10)
      }
      if (here) this.held = true
    }
  }
  /** Dad and Mom have had hold of her: their arms are ours until they're home. */
  private held = false
  /** The rod, the line, the float and what hangs on it. */
  private gear(dt: number, on: boolean) {
    const { art } = this
    const t = this.time
    const [sx, sz] = FISH_SEAT
    const shown = on && this.sitting
    art.ring.visible = shown && !this.on && this.phase !== 'heave'
    // ---- the float: over the snack, over the fish, or by itself
    const o = this.bait
    const free = this.phase === 'show' || this.phase === 'bye' || this.phase === 'leap' || this.phase === 'gift'
    const fish = this.on?.pet
    // (Over a snack it floats a little behind, so she can always see what's on her line.)
    const to = fish ? a.set(fish.at.x, Math.max(SEA_Y, fish.at.y + 0.32), fish.at.z) : this.phase === 'heave' ? a.set(this.bigAt.x + Math.sin(this.bigYaw) * 1.6, Math.max(SEA_Y, this.bigAt.y + 0.75), this.bigAt.z + Math.cos(this.bigYaw) * 1.6) : o ? a.set(o.at.x, Math.max(SEA_Y, o.at.y + 0.42), o.at.z - 0.34) : a.copy(REST)
    this.float.x += (to.x - this.float.x) * toward(dt, o || fish ? 26 : 5)
    this.float.z += (to.z - this.float.z) * toward(dt, o || fish ? 26 : 5)
    this.float.y += (to.y - this.float.y) * toward(dt, 22)
    // (A spring: a nibble pulls it under, and up it pops.)
    this.dipV += (-this.dip * 190 - this.dipV * 9) * dt
    this.dip += this.dipV * dt
    const bob = art.float
    bob.visible = this.phase !== 'heave' || this.t < 0.5
    bob.position.copy(this.float)
    bob.position.y += Math.sin(t * 2.2) * 0.025 + clamp(this.dip, -0.4, 0.15)
    const moving = o ? clamp((o.to.x - o.at.x) * 2, -0.5, 0.5) : 0
    bob.rotation.set(0.1 + Math.sin(t * 1.7) * 0.07, 0.2, Math.sin(t * 2.1) * 0.09 - moving, 'YXZ')
    this.ringT = (this.ringT + dt / 1.9) % 1
    art.ring.position.set(this.float.x, SEA_Y + 0.02, this.float.z)
    art.ring.scale.setScalar(0.18 + this.ringT * 0.35)
    ;(art.ring.material as MeshBasicMaterial).opacity = (1 - this.ringT) * 0.5
    // ---- the rod: in her hands, bending to the pull; stood beside her while she says hello
    const load = this.phase === 'heave' ? 0.75 + this.pullK * 0.3 : this.on ? 0.35 + this.on.left * 0.25 + this.pullK * 0.3 : this.suitor?.act === 'nibble' ? 0.1 - this.dip * 0.8 : 0.06
    this.load += (load - this.load) * toward(dt, 14)
    this.aside += ((this.phase === 'show' || this.cheer > 0.3 || free || !shown ? 1 : 0) - this.aside) * toward(dt, 10)
    const s = this.aside
    // (Off to her side a little: pointed straight at the camera it would be a dot in front of her face.)
    const side = 0.5 + clamp((this.float.x - sx) * 0.3, -0.35, 0.5)
    const lean = this.lean
    const from = V(sx + 0.03 + 0.44 * s, 0.47 - 0.35 * s - lean * 0.1, sz + 0.3 - 0.35 * s - lean * 0.5)
    const dir = V(side * (1 - s) + 0.36 * s, 0.9 + lean * 0.9 + 0.15 * s, (1.15 - lean * 0.4) * (1 - s) + 0.05 * s).normalize()
    const bend = b.copy(this.float).sub(from).addScaledVector(dir, -1.75).multiplyScalar(0.42 * this.load * (1 - s * 0.9)).clone()
    const along = (u: number, out: Vector3) => out.copy(from).addScaledVector(dir, 1.75 * u - 0.12).addScaledVector(bend, u * u)
    art.rod.lay(along)
    const tip = along(1, new Vector3())
    const top = bob.visible ? bob.position.clone().setY(bob.position.y + 0.38) : this.float.clone()
    const low = o ? o.at : fish ? fish.at : top
    const slack = Math.max(0, 0.28 - this.load * 0.5) + (free ? 0.2 : 0)
    art.line.lay((u, out) => {
      const k = Math.min(1, u / 0.8)
      if (u <= 0.8) return void (out.lerpVectors(tip, top, k).y -= Math.sin(k * Math.PI) * slack)
      out.lerpVectors(top, low, (u - 0.8) / 0.2)
    })
    art.line.mesh.visible = bob.visible || this.phase === 'heave' ? true : false
    if (!o) return
    const h = art.hook[o.kind]
    h.position.copy(o.at)
    const w = this.wob.get(h)
    const q = w === undefined ? 0 : wobble(w, 2) * 0.3
    h.scale.set(HOOKED * (1 - q * 0.5), HOOKED * (1 + q), HOOKED * (1 - q * 0.5))
    h.rotation.set(Math.sin(t * 2.3) * 0.12, Math.sin(t * 1.3) * 0.5, Math.sin(t * 2.7) * 0.16 - moving * 0.8)
  }

  // ================================================================ in and out, camera, tap targets

  enter(big = false) {
    this.visit++
    this.sitting = true
    this.enterPhase('fish')
    this.float.copy(REST)
    if (!this.started || !this.said.has('start')) this.once('start', L.seaHouse.fishing.start)
    // A link to the big one: the pool is full, and they all go home.
    if (!big) return
    this.caught = POOL
    this.pool = this.pets.slice(0, POOL)
    this.pool.forEach((p) => {
      p.act = 'pool'
      p.m.root.position.set(TUB.x, TUB_Y, TUB.z)
    })
    this.enterPhase('bye')
    this.later(0.9, () => this.allHome())
  }
  leave() {
    this.visit++
    this.sitting = false
    // Won is won: once it has leapt the golden fish is hers, on the board, wherever it was on its way.
    if (this.phase === 'leap' || this.phase === 'gift') this.cup = true
    if (this.cup) {
      this.art.cup.visible = true
      this.flights.cancel(this.art.cup)
      this.art.cup.position.copy(CUP_AT)
      this.art.cup.rotation.y = 0
      this.art.cup.scale.setScalar(1)
    }
    if (this.star) this.star = null
    this.found.forEach((p) => this.art.light(SEA_PETS.indexOf(p), true))
    this.hand = null
    this.picked = null
    this.on = null
    this.suitor = null
    this.drop()
    this.pool = []
    this.caught = 0
    this.pets.forEach((p, i) => {
      p.m.puff?.scale.setScalar(1)
      p.air = null
      if (p.act !== 'swim') p.at.set(POND[0] + 0.6 + (i % 4) * 1.2 + (i >> 2) * 0.45, this.depth(i), POND[2] + 0.55 + (i >> 2) * 1.35)
      p.act = 'swim'
      p.to.copy(p.at)
    })
    this.big.root.visible = false
    this.bigGoal = null
    this.gape = 0
    this.prize = false
    this.pullK = this.cheer = this.lean = 0
    for (const g of [this.c.mom, this.c.dad]) {
      g.root.rotation.x = 0
      if (this.held) for (const arm of [g.m.rig.armL, g.m.rig.armR]) arm.rotation.set(0, 0, 0)
    }
    this.held = false
    this.c.k.rig.armL.rotation.set(0, 0, 0)
    this.c.k.rig.armR.rotation.set(0, 0, 0)
    this.c.k.lookAway()
    this.enterPhase('fish')
    this.save()
  }
  shot(tall: boolean): Shot {
    const x = SEAT + 0.1
    if (this.phase === 'show' || this.prize) return { center: V(x - 0.25, 0.55, 6.5), half: tall ? V(1.95, 1.5, 0.9) : V(2.4, 1.15, 0.9), yaw: 0, pitch: 26, minDist: 4 }
    if (this.phase === 'leap') return { center: V(x, 0.35, 7.8), half: tall ? V(2.3, 2.5, 1.8) : V(3.7, 2.0, 1.8), yaw: 0, pitch: 15, minDist: 6 }
    if (this.phase === 'gift') return { center: V(x - 0.1, 0.0, 7.4), half: tall ? V(2.0, 1.9, 2.3) : V(3.0, 1.8, 2.3), yaw: 0, pitch: 28, minDist: 5 }
    if (this.phase === 'heave') return { center: V(x - 0.1, -0.45, 7.6), half: tall ? V(2.0, 1.6, 2.4) : V(2.9, 1.5, 2.4), yaw: 0, pitch: 32, minDist: 5 }
    // (A phone on its side: only what she needs, as big as it goes.)
    if (!tall && this.c.size().h < 500) return { center: V(x, -0.5, 8.6), half: V(2.3, 0.5, 2.25), yaw: 0, pitch: 42, minDist: 4 }
    return { center: V(x, -0.55, 7.8), half: tall ? V(1.95, 1.1, 2.7) : V(2.5, 1.05, 2.75), yaw: 0, pitch: tall ? 46 : 42, minDist: 5 }
  }
  anchor(id: string): AnchorSpot | null {
    if (id.startsWith('snack:')) {
      const k = id.slice(6) as Snack
      return this.open && !this.hand?.moved && this.bait?.kind !== k && this.regrow[k] > 0.5 ? { at: this.raftSpot(k), r: 0.37, max: 130, prio: 4, glow: !this.bait && this.idle > 3 } : null
    }
    if (id.startsWith('fish:')) {
      const p = this.pets.find((q) => q.kind === id.slice(5))!
      if (p.act === 'pool' || p.act === 'fly' || this.hand?.moved) return null
      if (p.act === 'show') return { at: p.m.root.position.clone(), r: 0.5, max: 200, prio: 4 }
      return p.act === 'line' ? { at: p.at.clone(), r: 0.5, max: 190, prio: 4, glow: true } : this.open ? { at: p.at.clone(), r: 0.36, max: 120, prio: 2 } : null
    }
    if (id === 'bigfish') return this.phase === 'heave' && !this.hand ? { at: this.bigAt.clone().setY(SEA_Y), r: 0.9, max: 260, prio: 3, glow: true } : null
    if (id === 'tub') return this.phase === 'fish' && !this.hand?.moved ? { at: V(TUB.x, 0.25, TUB.z), r: 0.45, max: 130, prio: 2 } : null
    if (id === 'fishboard') return this.phase === 'fish' && !this.hand?.moved ? { at: V(FISH_BOARD.x, medalAt(0, a).y - 0.17, FISH_BOARD.z), r: 0.5, max: 200, prio: 1 } : null
    if (id === 'cup') return this.cup && this.phase === 'fish' && !this.hand?.moved ? { at: CUP_AT.clone().setY(CUP_AT.y + 0.2), r: 0.3, max: 110, prio: 2 } : null
    return null
  }
  hint(): Vector3 | null {
    if (this.phase === 'line') return this.on!.pet.at.clone()
    if (this.phase === 'heave') return V(FISH_SEAT[0] - 0.2, SEA_Y, 8.6)
    if (this.open && !this.bait) return this.raftSpot(SNACKS.find((k) => this.pets.some((p) => LIKES[p.kind] === k && !this.found.has(p.kind) && p.act === 'swim')) ?? 'strawberry')
    return null
  }
  picks(): Object3D[] {
    return [this.art.board, this.art.tub, ...(this.cup ? [this.art.cup] : [])]
  }
  qa() {
    const at = (p: Vector3) => {
      const s = this.screen(p)
      return { x: Math.round(s.x), y: Math.round(s.y) }
    }
    return {
      phase: this.phase, t: +this.t.toFixed(2), found: [...this.found], cup: this.cup, caught: this.caught, pool: this.pool.length, bait: this.bait ? { kind: this.bait.kind, wet: this.bait.wet } : null,
      suitor: this.suitor?.kind ?? null, on: this.on ? { kind: this.on.pet.kind, left: +this.on.left.toFixed(2), time: +this.on.time.toFixed(1), at: at(this.on.pet.at) } : null, haul: +this.haul.toFixed(2),
      snacks: Object.fromEntries(SNACKS.map((k) => [k, at(this.raftSpot(k))])), edge: at(EDGE), pets: Object.fromEntries(this.pets.map((p) => [p.kind, { act: p.act, ...at(p.at) }])),
    }
  }
}

/** Turns an angle toward another, the short way round. */
function turnTo(from: number, to: number, k: number) {
  let d = (to - from) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return from + d * Math.min(1, k)
}
