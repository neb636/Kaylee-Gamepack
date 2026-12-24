// A single player and a continuous, walkable shore. The doors are cuts to dollhouse interiors.
// Everything that transports her uses the same walk, including using a toy or going to meet the taxi.
import { Color, Fog, Group, Plane, Raycaster, type Vector3, type WebGLRenderer } from 'three'
import { clamp, smoothstep } from '../../../../../../sdk/math'
import type { XZ } from '../../../../../engine3d/nav'
import { TapMarker } from '../../../../../engine3d/marker'
import { Stage, type LegEvents, type AnchorSpot } from '../../../trip/legs/stage'
import { Avatar } from '../../../characters/avatar'
import { formatLook, itemById, withItem, type Style } from '../../../characters/style'
import { L } from '../../../lines'
import { ROOM_TOYS, TOYS, type CovePage, type MapFrom, type Stop, type Toy } from './list'
import { addToBag, clean, paint, type Focus, type Keepsakes, type Start } from './state'
import { dances, exercises } from './moves'
import { porch } from './porch'
import { terrace } from './terrace'
import {
  ARCH, BASKET, BED, CURB, DECK, DOWN, END, EXIT, FIRST_STEP, HAMMOCK, LAND, LANE, LAST_STEP, PORCH_EXIT,
  SEAT, STAIRS, STORES, USE, X, floor, floorAt, nearest, parkAt, shopX, shoreAt, type Building, type SetId,
} from './layout'
import { CLOTHES, Targets } from './targets'
import { atBench, GARDEN, WORK_Z } from './repairs'
import { Cycling } from './cycling'
import { outside } from './outside'
import { room, BACK, HEIGHT, PANEL } from './room'
import { shop } from './shop'
import { CLOSE_Z, specialty } from './specialty'
import { atStand } from './workshop'
import { takeaway } from './takeaway'
import { atBar } from './smoothies'
import { sfx } from './sounds'
import { trail } from './trail'
import { parcel, v } from './shapes'
import { frame } from './shots'
import { FEEL } from './feel'

export interface View {
  section: CovePage
  set: SetId
  from?: MapFrom
  at: Focus | 'swim'
  near: Stop
  pin?: Stop
  riding: boolean
  dusk: boolean
  saved: Keepsakes
}
export interface CoveEvents extends LegEvents {
  view(state: View): void
  save(state: Keepsakes): void
  look(style: Style): void
}
type Door = { leaf: Group; t: number; enter: () => void }
const pos = (at: Vector3): XZ => [at.x, at.z]
const bottles = ['jug', 'sauce', 'whisk', 'sip']
// Leave a finger-width between her face and the three dance badges on a phone.
const porchLanding: XZ = [0.753, 1.083]
const vista = ['dolphin', 'boat', 'sail', 'skiff', 'sun']
const radio = ['radio', 'tune', 'power']
const food = ['noodle-head', 'snack', 'jam', 'flower', 'cuddle']
const focal = (id: string) => id.startsWith('pot-') || id.startsWith('wall-') || id.startsWith('wear-')
const closeTo = (a: XZ, b: XZ, r: number) => Math.hypot(a[0] - b[0], a[1] - b[1]) < r

function stage(id: SetId) {
  const root = new Group()
  root.name = 'Pink Shell Cove · ' + id
  return { id, root, nav: floor(id), marks: new Targets() }
}

export class CoveWorld extends Stage {
  private terrain = stage('outside')
  private current = this.terrain
  private shore = outside(this.terrain.root, this.bag, this.terrain.marks)
  private interior?: { set: ReturnType<typeof stage>; scene: ReturnType<typeof room> }
  private market?: { set: ReturnType<typeof stage>; scene: ReturnType<typeof shop> }
  private patio?: { set: ReturnType<typeof stage>; scene: ReturnType<typeof porch> }
  private roof?: { set: ReturnType<typeof stage>; scene: ReturnType<typeof terrace> }
  private fog = new Fog('#C6F4FF', 25, 97)
  private roomReturn = false
  private arriveUp = false
  private shops = new Map<SetId, { set: ReturnType<typeof stage>; scene: ReturnType<typeof specialty> }>()
  private get shopfront() { return this.shops.get(this.current.id)?.scene }
  private k = new Avatar(this.bag)
  private cycle = new Cycling(this.k, this.bag, this.terrain.nav, this.shore.bike, () => {
    this.hand = undefined
    if (this.cycle.on && this.time > 0) this.tell('cycle')
    this.notify()
  }, this.shore.gardens.bell)
  private carried = parcel(this.bag)
  private carry = 0
  private marker = new TapMarker(this.bag)
  private moving = new Targets()
  private cup = takeaway(this.k, this.shore.bike.fork, this.bag, this.moving)
  private shells = trail(this.bag, this.moving)
  private viewCut = true
  private ambience?: () => void
  private saved: Keepsakes
  private focus: Focus = ''
  private swimming = false
  private night = 0
  private mount = false
  private door?: Door
  private pin?: Stop
  private map = false
  private priorPin?: Stop
  private pickup?: Stop
  private previous = ''
  private lastStop?: Stop
  private dusk = false
  private consumedPress = false
  private told = new Set<string>()
  private hand?: { x: number; y: number; id: string; down: number; dragging: boolean }
  private hanger?: { item: Group; start: Vector3 }
  private lastMove = 0
  private ray = new Raycaster()
  private tmp = v()

  constructor(renderer: WebGLRenderer, start: Start, private ev: CoveEvents) {
    super(renderer, ev, 'andaman')
    this.scene.fog = this.fog
    this.scene.add(this.terrain.root, this.k.root, this.marker.root, this.shells.root)
    this.k.root.add(this.carried.root)
    this.moving.add('unicorn', this.k.root, [0, 0.614, 0], 0.422, 1)
    this.moving.add('tote', this.carried.root, [0, 0.181, 0], 0.229, 1)
    this.saved = clean(start.saved)
    this.dusk = !!start.dusk
    this.shore.home.paint(this.saved.walls)
    this.shore.bike.fit(this.saved.cycle)
    this.shore.yard.set(this.saved.garden, true)
    this.shore.home.shade(+this.shore.yard.code[8])
    this.pin = start.pin
    // Build the set behind a map first. Closing a shared link or recovering
    // a canvas should put her back indoors, on her bicycle or in the waves.
    this.map = start.section === 'cove-map'
    const origin = this.map ? start.from : undefined
    const st: CovePage = !origin ? start.section : origin === 'swim' ? 'cove-beach' : `cove-${origin}`
    const at = this.map ? undefined : TOYS.find(t => t === start.at)
    const first = start.near ?? (st === 'cove-lane' || st === 'cove-shop' ? 'shop' : st === 'cove-beach' ? 'beach' : 'home')
    if (st === 'cove-room') {
      this.changeSet('room', [0, -0.49])
      if (at && ROOM_TOYS.some(v => v === at)) this.play(at, true)
    } else if (st === 'cove-porch') {
      this.changeSet('porch', porchLanding)
      if (at === 'dance' || at === 'exercise') this.play(at, true)
    } else if (st === 'cove-roof') {
      this.changeSet('roof', [-1.056, 0.224])
      if (at === 'binoculars' || at === 'lounge') this.play(at, true)
    } else if (st === 'cove-shop') {
      this.changeSet('shop', [0, -0.36])
    } else if (st === 'cove-bikes' || st === 'cove-juice') {
      const bikes = st === 'cove-bikes'
      this.changeSet(bikes ? 'bikes' : 'juice', [0, -0.367])
      if (at && at === (bikes ? 'custom' : 'blend')) this.play(at, true)
    } else {
      const from: XZ = st === 'cove-taxi' ? [X[first], CURB] : st === 'cove-beach'
        ? start.at === 'swim' || origin === 'swim' ? [0.19, -12.71] : LAND.beach : [X[first], -0.643]
      this.changeSet('outside', from)
      if (st === 'cove-bike') this.cycle.hopOn(first)
      if (st === 'cove' && (at === 'hammock' || at === 'repairs')) this.play(at, true)
      if (st === 'cove-taxi') {
        this.pin = start.pin && start.pin !== first ? start.pin : first === 'shop' ? 'home' : 'shop'
        this.pickup = first
        this.shore.ride.start(first, this.pin)
      }
    }
    if (this.current.id !== 'room' && start.saved?.bag && first === 'shop') this.pack(+this.saved.bag.slice(-1))
    this.rig.lag = 0.17
    this.notify()
  }

  get collisions() { return this.current.nav.collisions }
  setSize(w: number, h: number, top: number) {
    super.setSize(w, h, top)
    this.interior?.scene.art.fit(w)
  }
  private get here(): Stop {
    return this.pickup ?? (this.current.id === 'outside' ? nearest(this.cycle.on ? this.cycle.path.x : this.k.position.x)
      : this.current.id === 'room' || this.current.id === 'porch' || this.current.id === 'roof' ? 'home' : this.current.id)
  }
  private get page(): CovePage {
    if (this.map) return 'cove-map'
    if (this.pickup) return 'cove-taxi'
    if (this.cycle.on) return 'cove-bike'
    if (this.current.id === 'room') return 'cove-room'
    if (this.current.id !== 'outside') return `cove-${this.current.id}`
    if (this.here === 'beach') return 'cove-beach'
    return this.here === 'home' ? 'cove' : 'cove-lane'
  }
  private get view(): View {
    const from = !this.map ? undefined : this.current.id !== 'outside' ? this.current.id
      : this.cycle.on ? 'bike' : this.swimming ? 'swim' : undefined
    return { section: this.page, from, riding: this.cycle.on, dusk: this.dusk, set: this.current.id, near: this.here, at: this.focus || (this.swimming ? 'swim' : ''), pin: this.pin, saved: this.saved }
  }
  private notify() {
    this.previous = this.page
    this.lastStop = this.here
    this.ev.view(this.view)
  }
  private remember(s: Keepsakes) {
    this.saved = s
    this.ev.save(s)
    this.notify()
  }
  private tell(line: keyof typeof L.cove, again = false) {
    if (this.told.has(line) && !again) return
    this.told.add(line)
    this.ev.say(L.cove[line])
  }
  private pack(id: number) {
    this.carry = id
    this.carried.set(id)
    this.carried.root.visible = !!id
  }

  private changeSet(id: SetId, at: XZ) {
    if (this.current.id === 'porch') this.patio!.scene.music.stop()
    if (this.current.id === 'roof') this.roof!.scene.leave(this.fog)
    this.scene.remove(this.current.root)
    if (id === 'room') {
      if (!this.interior) {
        const set = stage(id)
        this.interior = { set, scene: room(set.root, this.bag, set.marks) }
      }
      this.current = this.interior.set
      this.interior.scene.art.fit(this.w)
      this.interior.scene.art.show(false, this.saved)
      this.interior.scene.noodle.display(false, this.saved.bag)
      this.pack(0)
    } else if (id === 'porch') {
      if (!this.patio) {
        const set = stage(id)
        this.patio = { set, scene: porch(set.root, this.bag, set.marks, this.k) }
      }
      this.current = this.patio.set
    } else if (id === 'roof') {
      if (!this.roof) {
        const set = stage(id)
        this.roof = { set, scene: terrace(set.root, this.bag, set.marks, this.shore, this.lights) }
      }
      this.current = this.roof.set
    } else if (id === 'shop') {
      if (!this.market) {
        const set = stage(id)
        this.market = { set, scene: shop(set.root, this.bag, set.marks) }
      }
      this.current = this.market.set
      this.market.scene.waveHello()
    } else if (id === 'bikes' || id === 'juice') {
      let shop = this.shops.get(id)
      if (!shop) {
        const set = stage(id)
        const scene = specialty(set.root, this.bag, set.marks, id, cycle => {
          this.shore.bike.fit(cycle)
          if (cycle !== this.saved.cycle) this.remember({ ...this.saved, cycle })
        }, () => { if (this.focus === 'blend') this.tell('drink') })
        shop = { set, scene }
        this.shops.set(id, shop)
      }
      this.current = shop.set
      shop.scene.waveHello(this.saved.cycle)
    } else {
      this.current = this.terrain
      this.shore.home.paint(this.saved.walls)
    }
    this.scene.add(this.current.root)
    const coast = this.shore.water.coast
    if (id === 'outside') {
      this.terrain.root.add(coast)
      coast.position.set(0, 0, 0)
    } else {
      this.scene.add(coast)
      coast.position.set(0, -1.01, 3.35)
    }
    this.scene.background = new Color('#C6F4FF')
    if (id === 'roof') this.roof!.scene.begin(this.fog, this.dusk)
    this.marker.root.visible = false
    this.hand = undefined
    this.viewCut = true
    this.ambience?.()
    this.ambience = id === 'shop' || this.shopfront ? sfx.shop() : sfx.surf(id)
    this.k.setPose('stand')
    this.k.place(at[0], id === 'outside' ? floorAt(...at) : 0, at[1], 0)
    this.k.lookAway()
    if (this.time > 0) {
      if (id === 'room') this.tell('noodle')
      if (id === 'porch' && !this.mount) this.tell('porch')
      if (id === 'roof') this.tell('roof')
      if (id === 'shop') this.tell('helloShop')
      if (id === 'bikes') this.tell('mechanic')
      if (id === 'juice') this.tell('barista')
      this.notify()
    }
  }
  private height = (x: number, z: number) => {
    if (this.current.id !== 'outside') return 0.035
    const y = floorAt(x, z)
    return y < 0 ? Math.max(y, this.shore.water.seaY(x, z, this.time)) : y
  }
  private walk(to: XZ, done?: () => void, show = false) {
    const path = this.current.nav.path(pos(this.k.position), to)
    if (!path?.length) return false
    const end = path[path.length - 1]
    if (show) {
      this.marker.show(end[0], this.height(...end), end[1])
      if (this.current.id === 'outside' && shoreAt(...end) > 0) this.shore.splash(...end, this.time)
      else sfx.sand()
    }
    this.k.walk(path, done)
    return true
  }
  private backPorch() {
    this.roomReturn = this.current.id === 'room'
    this.walk(this.roomReturn ? PORCH_EXIT : ARCH, () => {
      sfx.creak()
      this.changeSet('porch', porchLanding)
    }, true)
  }
  private stairs(up: boolean, after?: () => void) {
    const { x, z, count, rise, depth } = STAIRS
    return this.walk(up ? FIRST_STEP : DOWN, () => {
      this.mount = true
      this.k.tuck = true
      this.marker.root.visible = false
      if (!up) {
        this.changeSet('porch', LAST_STEP)
        this.k.position.y = rise * count
      }
      // A tread is a landing surface for a short hop. Its centre is between two solid rails.
      for (let i = 1; i <= count; i++) {
        const n = up ? i : count - i
        const at = v(x, n * rise, n ? z - (n - 0.5) * depth : FIRST_STEP[1])
        this.k.hopTo(at, 0.159, 0.084, () => {
          if (i % 2) sfx.wood()
          if (i !== count) return
          this.k.tuck = this.mount = false
          if (up) this.arriveUp = true // Check the last tread before exchanging collision worlds.
          else { this.k.face(0); after?.() }
        })
      }
    }, true)
  }
  private cross(door: Building | 'exit', after?: () => void) {
    if (this.current.id === 'roof') return this.stairs(false, after ? () => this.cross('exit', after) : undefined)
    if (this.current.id === 'porch') {
      return this.walk(PORCH_EXIT, () => {
        sfx.creak()
        if (this.roomReturn && !after) this.changeSet('room', PORCH_EXIT)
        else this.changeSet('outside', ARCH)
        after?.()
      }, true)
    }
    const leaving = door === 'exit'
    const inside = this.current.id
    const stop = leaving ? inside === 'bikes' || inside === 'juice' || inside === 'shop' ? inside : 'home' : door
    const leaf = leaving ? (stop === 'home' ? this.interior!.scene.leaf : this.shopfront?.leaf ?? this.market!.scene.leaf) : this.shore[stop].front
    return this.walk(leaving ? EXIT : LAND[stop], () => {
      this.k.face(Math.PI)
      if (stop === 'home') sfx.creak()
      else sfx.door()
      this.door = { leaf, t: 0, enter: () => {
        if (this.pin === stop && !this.pickup) this.pin = undefined
        if (leaving) {
          // The mechanic wheels the finished bike to the curb even if she came by taxi.
          if (stop === 'bikes') this.cycle.parkAt(stop)
          this.changeSet('outside', LAND[stop])
        } else this.changeSet(stop === 'home' ? 'room' : stop, [0, -0.49])
        after?.()
      } }
    })
  }

  // The map can open in either building or in the water. Leaving it without choosing keeps the old trail.
  openMap() {
    if (this.focus || this.map || this.pickup || this.door || this.mount || this.cycle.hopping) return
    this.cycle.brake()
    this.k.stop()
    this.hand = undefined
    this.map = true
    this.priorPin = this.pin
    this.pin = undefined
    this.tell('map')
    this.notify()
  }
  choose(stop: Stop) {
    if (!this.map) return
    this.pin = stop
    sfx.plop()
    if (stop !== this.here) this.tell('pin')
    this.notify()
  }
  // The bicycle picture also works when she has forgotten where she left it.
  // Walk to the actual kickstand via the current doorway, then ride to her pin.
  findBike() {
    if (!this.map || !this.cycle.parked) return
    this.map = false
    this.lastTouch = this.time
    // The trail to a destination should only appear once she's riding. She might
    // pass that very door on the way to fetch her bike from across the street.
    const destination = this.pin
    this.pin = undefined
    const mount = () => this.walk(this.cycle.goal, () => this.cycle.hopOn(undefined, () => {
      if (!destination) return
      this.pin = destination
      this.notify()
      this.follow()
    }), true)
    this.notify()
    if (this.current.id === 'outside') mount()
    else this.cross('exit', mount)
  }
  travel(taxi: boolean) {
    if (!this.map || !this.pin) return
    this.lastTouch = this.time
    this.map = false
    const from = this.here, to = this.pin
    if (!taxi || from === to) {
      this.notify()
      this.follow()
      return
    }
    this.pickup = from
    this.shore.ride.cancel()
    const meet = () => {
      if (!this.walk([X[from], CURB], () => {
        this.k.face(0)
        this.shore.ride.start(from, to)
      })) this.skip()
    }
    this.notify()
    if (this.cycle.on) this.cycle.hopOff(meet)
    else if (this.current.id === 'outside') meet()
    else if (!this.cross('exit', meet)) this.skip()
  }
  private follow() {
    const stop = this.pin
    if (!stop) return
    if (this.cycle.on) {
      this.cycle.go(parkAt(stop), () => {
        this.pin = undefined
        this.ring()
        this.notify()
      })
      return
    }
    if (this.current.id !== 'outside') {
      if (this.here !== stop) this.cross('exit', () => this.follow())
      else { this.pin = undefined; this.k.react('wave'); this.notify() }
      return
    }
    this.walk(LAND[stop], () => {
      this.pin = undefined
      this.k.face(0)
      this.k.react('wave')
      sfx.plop()
      this.notify()
    })
  }
  skip() {
    if (!this.pickup || !this.pin) return
    this.shore.ride.cancel()
    if (this.door) { this.door.leaf.rotation.y = 0; this.door = undefined }
    this.swimming = false
    this.mount = this.arriveUp = this.k.tuck = false
    this.cycle.cancelHop()
    this.k.wear([])
    this.pickup = undefined
    this.changeSet('outside', [X[this.pin], CURB])
    this.notify()
  }
  back() {
    if (this.pickup) this.skip()
    else if (this.map) {
      this.map = false
      this.pin = this.priorPin
      this.lastTouch = this.time
      this.notify()
    } else if (this.focus) this.finish()
    else if (this.cycle.on) this.dismount()
    else if (this.current.id !== 'outside' && !this.door && !this.mount) this.cross('exit')
  }

  ring() {
    if (this.map) return
    if (this.cycle.nearBridge) this.told.add('duck')
    this.cycle.bell(this.time)
    this.lastTouch = this.time
  }
  dismount(after?: () => void) {
    if (this.map || !this.cycle.on) return
    this.hand = undefined
    this.marker.root.visible = false
    this.cycle.hopOff(after)
  }
  private rideTo(point: XZ) {
    const goal = this.cycle.go(point)
    if (!goal) { this.ring(); return }
    const [x, z] = goal
    this.marker.show(x, floorAt(x, z), z)
  }

  private play(toy: Toy, jump = false, move?: string) {
    const k = this.k
    const enter = () => {
      this.focus = toy
      this.marker.root.visible = false
      this.lastTouch = this.time
      k.face(0)
      const home = this.interior?.scene
      if (toy === 'dance' || toy === 'exercise') {
        this.patio!.scene.start(toy, move)
        this.viewCut = true
      }
      if (toy === 'binoculars' || toy === 'lounge') this.roof!.scene.view(toy)
      if (toy === 'binoculars') {
        k.root.visible = false
        k.face(Math.PI)
        sfx.zoom()
        this.viewCut = true
      }
      if (toy === 'lounge') {
        const at = v(SEAT[0], 0.512, SEAT[1])
        const sit = () => {
          this.mount = false
          k.place(at.x, at.y, at.z, 180)
          k.setPose('sit')
          this.dusk = true
          this.notify()
        }
        if (jump) sit()
        else { this.mount = true; k.hopTo(at, 0.427, 0.457, sit) }
      }
      if (toy === 'custom' || toy === 'blend') {
        this.shopfront!.show(true)
        k.root.visible = false
        this.viewCut = true
      }
      if (toy === 'repairs') {
        this.shore.yard.show(true)
        k.root.visible = false
        this.viewCut = true
      }
      if (toy === 'paint') {
        home!.art.show(true, this.saved)
        k.root.visible = false
        this.viewCut = true
      }
      if (toy === 'noodle') {
        home!.noodle.display(true, this.saved.bag)
        k.faceToward(...BASKET)
      }
      if (toy === 'bed' || toy === 'hammock') {
        const swing = toy === 'hammock'
        const at = swing ? v(HAMMOCK[0], DECK + 0.488, HAMMOCK[1]) : v(BED[0], 0.681, BED[1] + 0.414)
        const rest = () => {
          this.mount = false
          k.place(at.x, at.y, at.z, 0)
          k.setPose(swing ? 'sit' : 'lie')
          if (swing) this.shore.rock()
          this.night = 0
        }
        if (jump) rest()
        else { this.mount = true; k.hopTo(at, 0.47, 0.559, rest) }
      }
      if (!jump && toy !== 'hammock' && toy !== 'lounge') this.tell(toy === 'noodle' ? 'feed' : toy)
      this.notify()
    }
    if (!jump) this.walk(USE[toy], enter, true)
    else {
      const [x, z] = USE[toy]
      k.place(x, this.current.id === 'outside' ? floorAt(x, z) : 0, z, 0)
      enter()
    }
  }
  private finish() {
    if (!this.focus) return
    // A second finger can press Done while a tool or a fruit is still in hand.
    // Put it down here so the old press can't reopen the counter on release.
    if (this.hand) {
      this.pointerUp()
      this.consumedPress = true
    }
    this.returnClothes()
    const old = this.focus
    const k = this.k
    this.hand = undefined
    this.focus = ''
    this.lastTouch = this.time
    if (old === 'dance' || old === 'exercise') this.patio!.scene.finish()
    if (old === 'lounge' || old === 'binoculars') this.roof!.scene.view()
    if (old === 'binoculars') {
      k.root.visible = true
      this.viewCut = true
      this.k.face(0)
      sfx.zoom()
    }
    if (old === 'hammock' || old === 'bed' || old === 'lounge') {
      this.night = 0
      this.mount = true
      const [x, z] = USE[old]
      // Going back while she's still hopping on cancels that hop, then returns from her actual position.
      k.place(k.position.x, k.position.y, k.position.z, 0)
      k.setPose('stand')
      k.hopTo(v(x, old === 'hammock' ? DECK : 0, z), 0.423, 0.392, () => {
        this.mount = false
        k.face(0)
        sfx.wood()
      })
    }
    if (old === 'custom' || old === 'blend') {
      this.shopfront!.show(false)
      const drink = this.shopfront!.bar?.take()
      if (drink) { this.cup.fill(drink); this.tell('toGo') }
      k.root.visible = true
      this.viewCut = true
    }
    if (old === 'repairs') {
      this.shore.yard.show(false)
      k.root.visible = true
      this.viewCut = true
    }
    if (old === 'paint') {
      this.interior!.scene.art.show(false, this.saved)
      k.root.visible = true
      this.viewCut = true
    }
    if (old === 'noodle') {
      this.interior!.scene.noodle.display(false, this.saved.bag)
      k.face(0)
    }
    this.notify()
  }

  private wear(id: string) {
    const name = CLOTHES[+id.slice(5)]
    const item = itemById(name)
    if (!item) return
    const look = this.k.myLook
    const next = withItem(look, name, look.on[item.slot] !== name)
    this.k.setLook(next, true)
    this.k.showOff(item.pose)
    this.ev.look(next)
    sfx.flutter()
  }
  private returnClothes() {
    if (!this.hanger) return
    this.hanger.item.position.copy(this.hanger.start)
    this.hanger = undefined
  }
  private select(i: number) {
    if (!('01' + this.saved.bag).includes(String(i)) || i > 4) return
    this.remember({ ...this.saved, brush: i })
    this.interior!.scene.art.show(true, this.saved)
    sfx.plop()
  }
  private roll(x: number, y: number, all = false) {
    if (y < -0.3 || y > HEIGHT + 0.3 || Math.abs(x) > 5.1) return
    const panel = clamp(Math.floor(x / PANEL + 1.5), 0, 2)
    const row = all ? null : clamp(Math.floor(y * 6 / HEIGHT), 0, 5)
    const walls = paint(this.saved.walls, panel, row, this.saved.brush)
    const art = this.interior!.scene.art
    art.roll(clamp(x, -4.347, 4.347), clamp(y, 0.247, HEIGHT - 0.221))
    if (walls === this.saved.walls) return
    this.remember({ ...this.saved, walls })
    art.paint(walls)
    this.shore.home.paint(walls)
  }
  private keepYard() {
    const garden = this.shore.yard.code
    const old = this.saved.garden ?? GARDEN
    if (old === garden) return
    if (old[8] !== garden[8]) this.shore.home.shade(+garden[8])
    // The can, the pot and dragging the spout all water the very same flowers.
    if (old[4] !== garden[4] || old[5] !== garden[5]) this.tell('flowers')
    this.remember({ ...this.saved, garden })
  }
  private look(id: string) {
    if (id === 'sun' || id === 'lantern') {
      this.dusk = !this.dusk
      this.notify()
    }
    return this.roof!.scene.poke(id, this.time)
  }
  private use(id: string, x: number, y: number) {
    const home = this.interior?.scene
    switch (this.focus) {
      case 'lounge':
        if (!this.look(id)) this.look('sun')
        return
      case 'binoculars':
        if (!this.look(id)) {
          this.roof!.scene.pan((x / this.w - 0.5) * 11, (0.5 - y / this.h) * 2.71)
          sfx.zoom()
        }
        return
      case 'dance': case 'exercise':
        if (!this.patio!.scene.poke(id)) this.patio!.scene.action.choose(id === 'rack' ? 'weights' : id)
        return
      case 'custom': this.shopfront!.stand!.tap(id); return
      case 'blend': this.shopfront!.bar!.tap(id); return
      case 'repairs':
        this.shore.yard.tap(id)
        this.keepYard()
        return
      case 'hammock': this.shore.rock(); return
      case 'bed': this.finish(); return
      case 'dress':
        if (id.startsWith('wear-')) this.wear(id)
        else { this.k.twirl(); sfx.flutter() }
        return
      case 'milk': {
        const m = home!.milk
        if (id === 'jug' || id === 'sauce') m.pour(id === 'jug' ? 0 : 1)
        else if (id === 'whisk') m.stir()
        else m.sip()
        return
      }
      case 'noodle': {
        const n = home!.noodle
        if (n.grab(id)) n.release()
        else n.pet(id === 'cuddle')
        return
      }
      case 'paint': {
        if (id.startsWith('pot-')) this.select(+id.slice(4))
        else if (!x && !y && id.startsWith('wall-')) this.roll((+id.slice(5) - 1) * PANEL, 1.934, true)
        else {
          const pt = this.onPlane(x, y, BACK, true)
          if (pt) this.roll(pt.x, pt.y, true)
        }
      }
    }
  }
  // The boats cross one another, the dolphin swims past the binoculars and a
  // drink can overlap the parked bike. Preserve a direct tap on either centre
  // while leaving the rest of the normal target (and keyboard input) intact.
  private closest(id: string, x: number, y: number, choices: string[]) {
    const distance = (name: string) => {
      const a = this.anchorAt(name)
      const p = a && this.toScreen(a.at, a.r)
      return p ? Math.hypot(x - p.x, y - p.y) : Infinity
    }
    let best = distance(id)
    for (const name of choices) {
      if (name === id) continue
      const d = distance(name)
      if (d <= 32 && d < best) { id = name; best = d }
    }
    return id
  }
  protected onTap(hit: string | null, x: number, y: number) {
    if (this.map || this.door || this.mount || this.cycle.hopping || (this.consumedPress && (x || y))) return
    // View3D remembers the object under a finger at press time. A door can take her to another set
    // before she lets go, so an old handle (or any other prop left behind) must no longer act.
    if (hit && !this.current.marks.has(hit) && !this.moving.has(hit)) return
    let id = hit ?? ''
    if (x || y) {
      if (this.current.id === 'roof') id = this.closest(id, x, y, vista)
      if (!this.focus && this.cup.flavor && this.cycle.parked) id = this.closest(id, x, y, ['takeaway'])
    }
    if (this.pickup) {
      if (this.shore.ride.busy) this.shore.ride.honk()
      return
    }
    if (this.focus) { this.use(id, x, y); return }
    if (id === 'guide') { this.follow(); return }
    if (id === 'post') { this.openMap(); return }
    const door = STORES.find(d => d === id)
    if (this.cycle.on) {
      if (id === 'bicycle' || id === 'unicorn') { this.ring(); return }
      if (door) {
        this.cycle.go(parkAt(door), () => this.dismount(() => this.cross(door)))
        return
      }
      if (this.shore.poke(id, this.time)) return
      const p = this.onPlane(x, y, LANE)
      if (p) this.rideTo(pos(p))
      return
    }
    if (door || id === 'exit') { this.cross(door ?? 'exit'); return }
    if (id === 'bicycle' && this.current.id === 'outside') {
      this.walk(this.cycle.goal, () => this.cycle.hopOn(), true)
      return
    }
    if (id === 'porch') { this.backPorch(); return }
    if (id === 'home-light' || id === 'mat-color' || id === 'awning') {
      this.shore.yard.decorate(id)
      this.keepYard()
      return
    }
    if (id === 'home-pot' || id.startsWith('loose-')) id = 'repairs'
    if (id === 'taxi') { this.shore.ride.honk(); return }
    if (id === 'takeaway') { this.cup.sip(); return }
    if (id === 'tote') { sfx.bag(); this.k.react('wiggle'); return }
    if (id === 'unicorn' || id === 'paddle') {
      if (this.swimming) {
        this.shore.splash(this.k.position.x, this.k.position.z, this.time)
        this.k.react('wiggle')
      } else { this.k.twirl(); sfx.flutter() }
      return
    }
    if (this.current.id === 'porch') {
      if (id === 'stairs') { this.stairs(true); return }
      if (id === 'front') { this.cross('exit'); return }
      if (id === 'radio' || dances.includes(id)) { this.play('dance', false, id === 'radio' ? undefined : id); return }
      if (id === 'rack' || exercises.includes(id)) { this.play('exercise', false, id === 'rack' ? 'weights' : id); return }
      if (this.patio!.scene.poke(id)) return
    } else if (this.current.id === 'roof') {
      if (id === 'down') { this.stairs(false); return }
      if (this.look(id)) return
    } else if (this.shopfront) {
      const bikes = this.current.id === 'bikes'
      if (id === 'friend') this.tell(bikes ? 'mechanic' : 'barista', true)
      if (id === 'horn') this.tell('squeak')
      if (this.shopfront.poke(id)) return
      if (bikes && atStand(id)) id = 'custom'
      else if (!bikes && atBar(id)) id = 'blend'
    } else if (this.current.id === 'shop') {
      if (id.startsWith('buy-')) {
        const i = +id.slice(4)
        this.walk([shopX(i), -0.314], () => {
          this.k.face(0)
          this.market!.scene.take(i)
          this.pack(i)
          this.remember(addToBag(this.saved, i))
          this.tell('bag')
          this.k.react('wiggle')
        }, true)
        return
      }
      if (id === 'friend') this.tell('helloShop', true)
      if (this.market!.scene.poke(id)) return
    } else if (this.current.id === 'room') {
      if (id.startsWith('wear-')) id = 'dress'
      if (food.includes(id)) id = 'noodle'
      if (bottles.includes(id)) id = 'milk'
      if (id.startsWith('wall-')) id = 'paint'
      if (this.interior!.scene.poke(id)) return
    } else if (this.shore.poke(id, this.time)) {
      if (id.startsWith('fish-')) {
        const fish = this.terrain.marks.location(id)
        if (fish) this.walk(pos(fish))
      }
      return
    }
    const toy = TOYS.find(t => t === id)
    if (toy) { this.play(toy); return }
    this.lead(x, y, true)
  }
  private onPlane(x: number, y: number, coord: number, vertical = false) {
    this.ray.setFromCamera(this.ndc(x, y), this.rig.camera)
    return this.ray.ray.intersectPlane(new Plane(vertical ? v(0, 0, 1) : v(0, 1, 0), -coord), v())
  }
  private lead(x: number, y: number, show: boolean) {
    let pt = this.onPlane(x, y, this.current.id === 'outside' ? LANE : 0)
    if (!pt) return
    if (this.current.id === 'outside') {
      pt = this.onPlane(x, y, this.height(pt.x, pt.z)) ?? pt
      pt.x = clamp(pt.x, -END, END)
      pt.z = clamp(pt.z, -20, 2.653)
    }
    if (!this.walk(pos(pt), undefined, show) && show) this.k.react('wave')
  }
  // View3D forwards arrows and WASD through the same input as the walk pad.
  // A drag on either side of the screen still points at the place to ride.
  roam() { return this.cycle.on && !this.map ? { walk: true } : null }
  roamGrabbed() { return this.cycle.on }
  roamStick(x: number, y: number) {
    if (!this.cycle.on || this.map || this.hand) return
    this.lastTouch = this.time
    this.cycle.axes(x, -y)
  }

  pointerDown(x = 0, y = 0, id?: string) {
    super.pointerDown()
    this.returnClothes()
    this.consumedPress = false
    if (this.pickup || this.map || this.door || this.mount || this.cycle.hopping) return
    if (this.cycle.on) this.cycle.brake()
    this.hand = { x, y, id: id ?? this.pick(x, y) ?? '', down: this.time, dragging: false }
  }
  pointerMove(x: number, y: number, dx: number, dy: number, held: boolean) {
    const h = this.hand
    if (!held || !h) return
    const mx = x - h.x, my = y - h.y
    h.x = x
    h.y = y
    if (!h.dragging && Math.hypot(x - dx, y - dy) < 14) return
    if (!h.dragging) {
      h.dragging = true
      this.touches++
      if (this.focus === 'noodle') this.interior!.scene.noodle.grab(h.id)
      if (this.focus === 'dress' && h.id.startsWith('wear-')) {
        const item = this.interior!.scene.clothes[+h.id.slice(5)]
        this.hanger = { item, start: item.position.clone() }
      }
      if (this.focus === 'paint' && h.id.startsWith('pot-')) this.select(+h.id.slice(4))
    }
    this.lastTouch = this.time
    if (this.focus === 'binoculars') {
      this.roof!.scene.pan(-mx * 14 / this.w, my * 6 / this.h)
    } else if (this.focus === 'dance' || this.focus === 'exercise') {
      const action = this.patio!.scene.action
      if (h.id === 'unicorn') {
        const reach = Math.min(this.w, this.h) * 0.305
        action.guide((x - dx) / reach, (y - dy) / reach)
      } else action.lean((x - dx) * 6 / this.w)
    } else if (this.focus === 'custom' || this.focus === 'blend') {
      const point = this.onPlane(x, y, CLOSE_Z + 0.462, true)
      if (point) {
        this.shopfront?.bar?.drag(h.id, point)
        this.shopfront?.stand?.drag(h.id, point)
      }
    } else if (this.focus === 'repairs') {
      const point = this.onPlane(x, y, WORK_Z + 0.32, true)
      if (point) this.shore.yard.drag(h.id, point)
      this.keepYard()
    } else if (this.focus === 'noodle') {
      const p = this.onPlane(x, y, BASKET[1] + 0.58, true)
      if (p) this.interior!.scene.noodle.move(p.x, p.y)
    } else if (this.hanger) {
      const { item } = this.hanger
      const point = this.onPlane(x, y, USE.dress[1] + 0.52, true)
      if (point) {
        point.y -= 0.183
        item.position.copy(item.parent!.worldToLocal(point))
      }
    } else if (this.focus === 'paint') {
      const p = this.onPlane(x, y, BACK, true)
      if (p) this.roll(p.x, p.y)
    } else if (this.focus === 'milk') {
      if (h.id === 'jug' || h.id === 'sauce') this.use(h.id, x, y)
      else this.interior!.scene.milk.stir()
    } else if (this.focus === 'hammock' && this.time - this.lastMove > 0.517) {
      this.lastMove = this.time
      this.shore.rock()
    }
  }
  pointerUp() {
    this.returnClothes()
    const h = this.hand
    this.hand = undefined
    // A drag that comes back to its starting spot can also arrive as a tap
    // from View3D. A single gesture should only change one bow or add one fruit.
    if (h?.dragging) this.consumedPress = true
    if (this.cycle.on) {
      if (h) this.cycle.brake()
      return
    }
    if (!h?.dragging) return
    if (this.focus === 'exercise' || this.focus === 'dance') {
      this.patio!.scene.action.release()
      if (h.id !== 'unicorn') this.use(h.id, h.x, h.y)
    }
    if (this.focus === 'custom') this.shopfront!.stand!.release()
    if (this.focus === 'blend') this.shopfront!.bar!.release(h.id)
    if (this.focus === 'repairs') this.shore.yard.release()
    if (this.focus === 'noodle') this.interior!.scene.noodle.release()
    if (this.focus === 'dress') this.use(h.id, h.x, h.y)
    if (!this.focus && !this.pickup && !this.door && !this.mount) this.lead(h.x, h.y, true)
  }

  protected shot() {
    return frame(this.current.id, this.k.position, this.focus, this.shore.ride, this.w / this.h, this.cycle.on, this.roof?.scene.aim)
  }
  protected snap() {
    const cut = this.viewCut
    this.viewCut = false
    return cut
  }
  protected pickRoots() {
    return [this.k.root, this.shells.root, this.current.root]
  }
  private enabled(id: string) {
    if (this.map || this.door || this.mount || this.cycle.hopping) return false
    if (this.cycle.on) return id === 'bicycle' || id === 'guide' || id === 'post' ||
      STORES.some(s => s === id) || id.startsWith('duck-') || id.startsWith('wind-') || id.startsWith('bubble-') || id === 'turtle' || id === 'ball' || id === 'crab'
    if (this.pickup) return id === 'taxi'
    if (!this.focus && this.current.id === 'porch') {
      return !dances.includes(id) && !exercises.includes(id) && !['power', 'tune'].includes(id)
    }
    if (!this.focus) return !atBench(id) && !atStand(id) && !atBar(id) && !focal(id) && !bottles.includes(id) && !food.includes(id)
    switch (this.focus) {
      case 'lounge': case 'binoculars': return vista.includes(id)
      case 'dance': return id === 'unicorn' || radio.includes(id) || dances.includes(id) || id === 'crab'
      case 'exercise': return id === 'unicorn' || id === 'rack' || exercises.includes(id)
      case 'custom': return atStand(id)
      case 'blend': return atBar(id)
      case 'repairs': return atBench(id)
      case 'noodle': return food.includes(id)
      case 'dress': return id.startsWith('wear-') || id === 'unicorn'
      case 'paint': return id.startsWith('pot-') || id.startsWith('wall-')
      case 'milk': return bottles.includes(id)
      case 'bed': return id === 'bed'
      case 'hammock': return id === 'hammock'
    }
  }
  protected anchorAt(id: string): AnchorSpot | null {
    if (!this.enabled(id)) return null
    const marks = this.moving.has(id) ? this.moving : this.current.marks
    const info = marks.get(id)
    const at = info && marks.location(id)
    if (!at || !info) return null
    // A far offshore fish or the boat mustn't catch a walk tap on the porch.
    if (this.current.id === 'outside') {
      if ((id.startsWith('fish-') || id === 'boat') && this.k.position.z > -2.5) return null
      if (['crab', 'parasol', 'sandcastle', 'ball'].includes(id) && Math.abs(this.k.position.x) > 8.5) return null
    }
    return { at, r: info.radius, prio: info.priority, max: id.startsWith('wall-') ? 240 : 136 }
  }
  protected hintAt() {
    if (this.k.walking || this.map || this.pickup || this.door || this.cycle.on) return null
    const s = this.interior?.scene.milk.status
    const id = this.focus === 'binoculars' ? 'dolphin' : this.focus === 'dance' ? 'duck-dance' : this.focus === 'exercise' ? 'weights'
      : this.focus === 'custom' ? this.shopfront!.stand!.hint : this.focus === 'blend' ? this.shopfront!.bar!.hint
      : this.focus === 'repairs' ? this.shore.yard.hint : this.focus === 'milk' ? !s?.milk ? 'jug' : !s.choc ? 'sauce' : !s.stir ? 'whisk' : 'sip'
      : this.focus === 'paint' ? 'wall-1' : this.focus === 'dress' ? 'wear-0'
      : this.focus === 'noodle' ? 'snack' : this.focus || (this.pin ? 'guide' :
        this.current.id === 'porch' ? 'radio' : this.current.id === 'roof' ? 'binoculars' :
        this.current.id === 'bikes' ? 'custom' : this.current.id === 'juice' ? 'blend' :
        this.current.id === 'shop' ? 'buy-5' : this.current.id === 'room' ? 'noodle' :
          this.here === 'beach' ? 'fish-1' : this.here === 'home' && this.cycle.path.distance < 1 ? 'bicycle' : this.here)
    return this.anchorAt(id)?.at ?? null
  }
  private greeting() {
    if (this.map) this.tell(this.pin ? 'pin' : 'map')
    else if (this.cycle.on) this.tell('cycle')
    else if (this.pickup || this.focus === 'hammock' || this.focus === 'lounge') return
    else if (this.focus) this.tell(this.focus === 'noodle' ? 'feed' : this.focus)
    else if (this.current.id === 'roof') this.tell('roof')
    else if (this.current.id === 'porch') this.tell('porch')
    else if (this.current.id === 'bikes') this.tell('mechanic')
    else if (this.current.id === 'juice') this.tell('barista')
    else if (this.current.id === 'shop') this.tell('helloShop')
    else if (this.current.id === 'room') this.tell('noodle')
    else if (this.here === 'home') this.tell('hello')
  }
  private waterLevel(x: number, z: number, t: number) {
    const k = this.k
    const was = this.swimming
    const shore = shoreAt(x, z)
    this.swimming = shore > (was ? 1.34 : 1.691)
    if (was !== this.swimming) {
      if (was) k.wear([])
      else {
        k.putOn(['floaties'])
        this.tell('swim')
      }
      this.shore.splash(x, z, t)
      this.notify()
    }
    if (this.swimming) {
      if (k.pose !== 'sit') k.setPose('sit')
      k.position.y = this.shore.water.seaY(x, z, t) - 0.142
    } else {
      if (was) k.setPose('stand')
      k.position.y = floorAt(x, z)
    }
  }

  protected step(dt: number, t: number) {
    const k = this.k, ride = this.shore.ride
    if (t - dt < 0.292 && t >= 0.292 && this.touches === 0) this.greeting()
    if (this.door) {
      this.door.t += dt
      this.door.leaf.rotation.y = 1.356 * smoothstep(0, 0.438, this.door.t)
      if (this.door.t >= 0.498) {
        const { enter, leaf } = this.door
        this.door = undefined
        leaf.rotation.y = 0
        enter()
      }
    }
    const initialSet = this.current
    const outside = initialSet.id === 'outside'
    if (!outside) this.shore.water.update(dt, t, 0, this.current.id === 'roof' ? -16 : -7, false, 0)
    const h = this.hand
    const leading = h && (h.dragging || (t - h.down > 0.257 && (!h.id || h.id.startsWith('fish-'))))
    // A bare path answers on the first frame. Preserve a short tap to cruise,
    // and give her time to lift a finger from a shop door without rolling past.
    if (this.cycle.on && h && (h.dragging || !h.id || t - h.down > 0.323)) {
      const p = this.cycle.position.clone()
      p.y += 0.48
      p.project(this.rig.camera)
      this.cycle.steer(h.x - (1 + p.x) * this.w / 2, h.y - (1 - p.y) * this.h / 2, Math.min(this.w, this.h))
      this.consumedPress = h.dragging || t - h.down > 0.164
      this.lastTouch = t
    } else if (leading && !this.focus && !this.pickup && !this.door && !this.mount && t - this.lastMove > 0.072) {
      this.lastMove = this.lastTouch = t
      this.lead(h.x, h.y, false)
    }
    const before = this.tmp.copy(k.position)
    const moving = k.walking, riding = ride.busy, cycling = this.cycle.on
    if (outside) this.cycle.step(dt, t)
    if (outside) ride.update(dt, k, line => this.tell(line))
    if (riding && !ride.busy) { this.pickup = undefined; this.notify() }
    k.pace = this.swimming ? FEEL.paddle : FEEL.pace
    k.update(dt, t)
    if (initialSet !== this.current) return // Crossing between local coordinate systems is a cut.
    if (outside) this.cycle.pose(t)
    const { x, z } = k.position
    const speed = Math.hypot(x - before.x, z - before.z) / Math.max(0.001, dt)
    this.lights.follow(x, k.position.y, z)
    if (outside) {
      // Let her try the bell herself first. No instructions over a passing bike or the ducks' reply.
      // An invitation only if she lingers on the first doorstep. As soon as
      // she chooses anything, leave her to play. The normal idle hand points here too.
      if (t - this.lastTouch > 7.48 && !this.touches && !this.hand && !this.map && !this.pickup && !this.focus &&
          this.cycle.parked && this.here === 'home' && this.told.has('hello') && !this.told.has('bikeHere')) {
        this.shore.bike.ring()
        this.tell('bikeHere')
      }
      if (this.cycle.on && !this.map && this.cycle.nearBridge && this.cycle.speed < 0.5 && t - this.lastTouch > 1.24) this.tell('duck')
      if (!riding && !this.mount && this.cycle.parked && this.focus !== 'hammock') this.waterLevel(x, z, t)
      if (!this.map && !this.pickup && !this.told.has('swim') && this.here === 'beach' && z < -5.87 && t > 0.42) this.tell('steer')
      const swinging = this.focus === 'hammock' && !this.mount
      this.shore.update(dt, t, x, z, this.swimming, speed, swinging)
      if (swinging) {
        const hammock = this.shore.hammock
        k.position.copy(hammock.localToWorld(v(0, -0.798, 0)))
        k.root.rotation.z = hammock.rotation.z * 0.835
      } else if (!this.cycle.on) k.root.rotation.z = 0
      if (this.pin && !this.pickup && !this.map && closeTo(pos(k.position), LAND[this.pin], 0.416)) {
        this.pin = undefined
        this.notify()
      }
    } else if (this.current.id === 'porch') {
      this.patio!.scene.update(dt)
    } else if (this.current.id === 'roof') {
      this.roof!.scene.update(dt, t, this.dusk, this.fog)
    } else if (this.shopfront) {
      this.shopfront.update(dt, t, k.position)
    } else if (this.current.id === 'shop') {
      this.market!.scene.update(dt, t, k.position)
    } else {
      if (this.focus === 'bed' && !this.mount) {
        const prev = this.night
        this.night += dt
        if (prev < 1.416 && this.night >= 1.416) sfx.snore()
        if (this.night > 6.4) { sfx.flutter(); this.finish() }
      }
      const dusk = this.interior!.scene.update(dt, t, this.night, FEEL.chase)
      this.lights.sun.intensity *= 1 - 0.91 * dusk
      this.lights.ambient.intensity *= 1 - 0.424 * dusk
      if (this.night > 0) k.life.gesture('relieved', clamp(this.night * 2))
    }
    if ((moving || riding || cycling || this.mount || this.focus === 'hammock') && before.distanceToSquared(k.position) > 0) {
      this.collisions.filmStep(cycling ? 'Cycle' : riding ? 'Board, ride and leave' : this.focus || 'Walk', before, k.position, k.height)
    }
    if (this.arriveUp) {
      this.arriveUp = false
      this.changeSet('roof', DOWN)
      return
    }
    this.cup.update(dt, this.cycle.on, !!this.focus || !!this.pickup || this.mount || this.swimming || this.cycle.hopping)
    if (this.carry) {
      const bag = this.carried.root
      bag.visible = !this.swimming && !this.focus
      bag.position.set(0.367, 0.093, 0.23)
      bag.rotation.z = Math.sin(t * 8) * clamp(speed * 0.04, 0, 0.153) - 0.21
    } else this.carried.root.visible = false
    if (!riding && !cycling && !this.swimming && moving && k.footfall(this.tmp)) {
      if (!outside || Math.abs(x) > 7 || z > 0.9) sfx.wood()
      else sfx.sand()
    }
    const exit = this.current.id === 'roof' ? DOWN : this.current.id === 'porch' ? PORCH_EXIT : EXIT
    const target = this.pin && !this.pickup && !this.map && !this.focus && !this.door
      ? this.cycle.on ? parkAt(this.pin) : outside ? LAND[this.pin] : exit : undefined
    const following = this.cycle.on
    this.shells.update(following ? this.cycle.path.lanes : this.current.nav,
      following ? this.cycle.path.at : pos(k.position), target, t, this.height)
    if (this.page !== this.previous || this.here !== this.lastStop) this.notify()
    this.marker.update(dt)
  }

  qa() {
    const k = this.k, room = this.interior?.scene
    return {
      ...this.view, bike: this.cycle.qa, touches: this.touches, pos: k.position.toArray(), walking: k.walking, pose: k.pose,
      look: formatLook(k.myLook), carrying: this.carry, door: !!this.door, night: this.night,
      taxi: this.pickup ? this.shore.ride.busy ? this.shore.ride.phase : 'pickup' : null,
      porch: this.current.id === 'porch' ? this.patio!.scene.qa : undefined,
      terrace: this.current.id === 'roof' ? { light: this.roof!.scene.gold, ...this.roof!.scene.aim } : undefined,
      takeaway: this.cup.flavor, smoothie: this.shopfront?.bar?.qa,
      swimming: this.swimming, fed: room?.noodle.fed, asleep: room?.noodle.asleep, milk: room?.milk.status,
      filmSteps: this.collisions.filmSteps, hits: [...this.collisions.hits.values()],
    }
  }
  dispose() {
    this.ambience?.()
    this.patio?.scene.music.stop()
    super.dispose()
  }
}
