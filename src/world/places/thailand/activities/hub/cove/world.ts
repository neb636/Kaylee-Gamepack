// A single player and a continuous, walkable shore. The two doors are cuts to dollhouse interiors.
// Everything that transports her uses the same walk, including using a toy or going to meet the taxi.
import { Color, Fog, Group, Plane, Raycaster, type Vector3, type WebGLRenderer } from 'three'
import { clamp, smoothstep } from '../../../../../../sdk/math'
import type { XZ } from '../../../../../engine3d/nav'
import { TapMarker } from '../../../../../engine3d/marker'
import { Stage, type LegEvents, type AnchorSpot } from '../../../trip/legs/stage'
import { Avatar } from '../../../characters/avatar'
import { formatLook, itemById, withItem, type Style } from '../../../characters/style'
import { L } from '../../../lines'
import { TOYS, type CovePage, type Stop, type Toy } from './list'
import { addToBag, clean, paint, type Focus, type Keepsakes, type Start } from './state'
import { BASKET, BED, CURB, DECK, EXIT, HAMMOCK, LAND, LANE, USE, X, floor, floorAt, shopX, shoreAt, type SetId } from './layout'
import { CLOTHES, Targets } from './targets'
import { outside } from './outside'
import { room, BACK, HEIGHT, PANEL } from './room'
import { shop } from './shop'
import { sfx } from './sounds'
import { trail } from './trail'
import { parcel, v } from './shapes'
import { frame } from './shots'
import { FEEL } from './feel'

export interface View {
  section: CovePage
  set: SetId
  at: Focus | 'swim'
  near: Stop
  pin?: Stop
  saved: Keepsakes
}
export interface CoveEvents extends LegEvents {
  view(state: View): void
  save(state: Keepsakes): void
  look(style: Style): void
}
type Door = { leaf: Group; t: number; enter: () => void }
const pos = (at: Vector3): XZ => [at.x, at.z]
const near = (x: number): Stop => x < -6 ? 'home' : x > 6 ? 'shop' : 'beach'
const bottles = ['jug', 'sauce', 'whisk', 'sip']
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
  private k = new Avatar(this.bag)
  private carried = parcel(this.bag)
  private carry = 0
  private marker = new TapMarker(this.bag)
  private moving = new Targets()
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
  private told = new Set<string>()
  private hand?: { x: number; y: number; id: string; down: number; dragging: boolean }
  private hanger?: { item: Group; start: Vector3 }
  private lastMove = 0
  private ray = new Raycaster()
  private tmp = v()

  constructor(renderer: WebGLRenderer, start: Start, private ev: CoveEvents) {
    super(renderer, ev, 'andaman')
    this.scene.add(this.terrain.root, this.k.root, this.marker.root, this.shells.root)
    this.k.root.add(this.carried.root)
    this.moving.add('unicorn', this.k.root, [0, 0.614, 0], 0.422, 1)
    this.moving.add('tote', this.carried.root, [0, 0.181, 0], 0.229, 1)
    this.saved = clean(start.saved)
    this.shore.home.paint(this.saved.walls)
    this.pin = start.pin
    const st = start.section
    const at = TOYS.find(t => t === start.at)
    const first = start.near ?? (st === 'cove-lane' || st === 'cove-shop' ? 'shop' : st === 'cove-beach' ? 'beach' : 'home')
    if (st === 'cove-room') {
      this.changeSet('room', [0, -0.49])
      if (at && at !== 'hammock') this.play(at, true)
    } else if (st === 'cove-shop') {
      this.changeSet('shop', [0, -0.36])
    } else {
      const from: XZ = st === 'cove-taxi' ? [X[first], CURB] : st === 'cove-beach'
        ? start.at === 'swim' ? [0.19, -12.71] : LAND.beach : [X[first], -0.643]
      this.changeSet('outside', from)
      if (st === 'cove' && at === 'hammock') this.play(at, true)
      if (st === 'cove-map') this.map = true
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
    return this.pickup ?? (this.current.id === 'room' ? 'home' : this.current.id === 'shop' ? 'shop' : near(this.k.position.x))
  }
  private get page(): CovePage {
    if (this.map) return 'cove-map'
    if (this.pickup) return 'cove-taxi'
    if (this.current.id === 'room') return 'cove-room'
    if (this.current.id === 'shop') return 'cove-shop'
    if (this.here === 'beach') return 'cove-beach'
    return this.here === 'home' ? 'cove' : 'cove-lane'
  }
  private get view(): View {
    return { section: this.page, set: this.current.id, near: this.here, at: this.focus || (this.swimming ? 'swim' : ''), pin: this.pin, saved: this.saved }
  }
  private notify() {
    this.previous = this.page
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
    } else if (id === 'shop') {
      if (!this.market) {
        const set = stage(id)
        this.market = { set, scene: shop(set.root, this.bag, set.marks) }
      }
      this.current = this.market.set
      this.market.scene.waveHello()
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
    this.scene.fog = new Fog('#C6F4FF', 25, 97)
    this.marker.root.visible = false
    this.hand = undefined
    this.viewCut = true
    this.ambience?.()
    this.ambience = id === 'shop' ? sfx.shop() : sfx.surf(id === 'room')
    this.k.setPose('stand')
    this.k.place(at[0], id === 'outside' ? floorAt(...at) : 0, at[1], 0)
    this.k.lookAway()
    if (this.time > 0) {
      if (id === 'room') this.tell('noodle')
      if (id === 'shop') this.tell('helloShop')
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
  private cross(door: 'home' | 'shop' | 'exit', after?: () => void) {
    const leaving = door === 'exit'
    const stop = leaving ? (this.current.id === 'room' ? 'home' : 'shop') : door
    const leaf = leaving ? (stop === 'home' ? this.interior!.scene.leaf : this.market!.scene.leaf) : this.shore[stop].front
    return this.walk(leaving ? EXIT : LAND[stop], () => {
      this.k.face(Math.PI)
      if (stop === 'home') sfx.creak()
      else sfx.door()
      this.door = { leaf, t: 0, enter: () => {
        if (this.pin === stop && !this.pickup) this.pin = undefined
        if (leaving) this.changeSet('outside', LAND[stop])
        else this.changeSet(stop === 'home' ? 'room' : 'shop', [0, -0.49])
        after?.()
      } }
    })
  }

  // The map can open in either building or in the water. Leaving it without choosing keeps the old trail.
  openMap() {
    if (this.focus || this.map || this.pickup || this.door || this.mount) return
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
    if (this.current.id === 'outside') meet()
    else if (!this.cross('exit', meet)) this.skip()
  }
  private follow() {
    const stop = this.pin
    if (!stop) return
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
    else if (this.current.id !== 'outside' && !this.door) this.cross('exit')
  }

  private play(toy: Toy, jump = false) {
    const k = this.k
    const enter = () => {
      this.focus = toy
      this.marker.root.visible = false
      this.lastTouch = this.time
      k.face(0)
      const home = this.interior?.scene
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
      if (!jump && toy !== 'hammock') this.tell(toy === 'noodle' ? 'feed' : toy)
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
    this.returnClothes()
    const old = this.focus
    const k = this.k
    this.hand = undefined
    this.focus = ''
    this.lastTouch = this.time
    if (old === 'hammock' || old === 'bed') {
      this.night = 0
      this.mount = true
      const [x, z] = USE[old]
      // Going back while she's still hopping on cancels that hop, then returns from her actual position.
      k.place(k.position.x, k.position.y, k.position.z, 0)
      k.setPose('stand')
      k.hopTo(v(x, old === 'bed' ? 0 : DECK, z), 0.423, 0.392, () => {
        this.mount = false
        k.face(0)
        sfx.wood()
      })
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
  private use(id: string, x: number, y: number) {
    const home = this.interior?.scene
    switch (this.focus) {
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
  protected onTap(hit: string | null, x: number, y: number) {
    if (this.map || this.door || this.mount) return
    // View3D remembers the object under a finger at press time. A door can take her to another set
    // before she lets go, so an old handle (or any other prop left behind) must no longer act.
    if (hit && !this.current.marks.has(hit) && !this.moving.has(hit)) return
    let id = hit ?? ''
    if (this.pickup) {
      if (this.shore.ride.busy) this.shore.ride.honk()
      return
    }
    if (this.focus) { this.use(id, x, y); return }
    if (id === 'guide') { this.follow(); return }
    if (id === 'post') { this.openMap(); return }
    if (id === 'home' || id === 'shop' || id === 'exit') { this.cross(id); return }
    if (id === 'taxi') { this.shore.ride.honk(); return }
    if (id === 'tote') { sfx.bag(); this.k.react('wiggle'); return }
    if (id === 'unicorn' || id === 'paddle') {
      if (this.swimming) {
        this.shore.splash(this.k.position.x, this.k.position.z, this.time)
        this.k.react('wiggle')
      } else { this.k.twirl(); sfx.flutter() }
      return
    }
    if (this.current.id === 'shop') {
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
      pt.x = clamp(pt.x, -19, 19)
      pt.z = clamp(pt.z, -20, 2.653)
    }
    if (!this.walk(pos(pt), undefined, show) && show) this.k.react('wave')
  }
  pointerDown(x = 0, y = 0, id?: string) {
    super.pointerDown()
    this.returnClothes()
    if (this.pickup || this.map || this.door || this.mount) return
    this.hand = { x, y, id: id ?? this.pick(x, y) ?? '', down: this.time, dragging: false }
  }
  pointerMove(x: number, y: number, dx: number, dy: number, held: boolean) {
    const h = this.hand
    if (!held || !h) return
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
    if (this.focus === 'noodle') {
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
    if (!h?.dragging) return
    if (this.focus === 'noodle') this.interior!.scene.noodle.release()
    if (this.focus === 'dress') this.use(h.id, h.x, h.y)
    if (!this.focus && !this.pickup && !this.door && !this.mount) this.lead(h.x, h.y, true)
  }

  protected shot() {
    return frame(this.current.id, this.k.position, this.focus, this.shore.ride, this.w / this.h)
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
    if (this.map || this.door || this.mount) return false
    if (this.pickup) return id === 'taxi'
    if (!this.focus) return !focal(id) && !bottles.includes(id) && !food.includes(id)
    switch (this.focus) {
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
    if (this.k.walking || this.map || this.pickup || this.door) return null
    const s = this.interior?.scene.milk.status
    const id = this.focus === 'milk' ? !s?.milk ? 'jug' : !s.choc ? 'sauce' : !s.stir ? 'whisk' : 'sip'
      : this.focus === 'paint' ? 'wall-1' : this.focus === 'dress' ? 'wear-0'
      : this.focus === 'noodle' ? 'snack' : this.focus || (this.pin ? 'guide' :
        this.current.id === 'shop' ? 'buy-5' : this.current.id === 'room' ? 'noodle' :
          this.here === 'beach' ? 'fish-1' : this.here)
    return this.anchorAt(id)?.at ?? null
  }
  private greeting() {
    if (this.map) this.tell(this.pin ? 'pin' : 'map')
    else if (this.pickup || this.focus === 'hammock') return
    else if (this.focus) this.tell(this.focus === 'noodle' ? 'feed' : this.focus)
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
    const outside = this.current.id === 'outside'
    if (!outside) this.shore.water.update(dt, t, 0, 0, false, 0)
    const h = this.hand
    const leading = h && (h.dragging || (t - h.down > 0.257 && (!h.id || h.id.startsWith('fish-'))))
    if (leading && !this.focus && !this.pickup && !this.door && !this.mount && t - this.lastMove > 0.072) {
      this.lastMove = this.lastTouch = t
      this.lead(h.x, h.y, false)
    }
    const before = this.tmp.copy(k.position)
    const moving = k.walking, riding = ride.busy
    if (outside) ride.update(dt, k, line => this.tell(line))
    if (riding && !ride.busy) { this.pickup = undefined; this.notify() }
    k.pace = this.swimming ? FEEL.paddle : FEEL.pace
    k.update(dt, t)
    const { x, z } = k.position
    const speed = Math.hypot(x - before.x, z - before.z) / Math.max(0.001, dt)
    this.lights.follow(x, k.position.y, z)
    if (outside) {
      if (!riding && !this.mount && this.focus !== 'hammock') this.waterLevel(x, z, t)
      if (!this.map && !this.pickup && !this.told.has('swim') && this.here === 'beach' && z < -5.87 && t > 0.42) this.tell('steer')
      const swinging = this.focus === 'hammock' && !this.mount
      this.shore.update(dt, t, x, z, this.swimming, speed, swinging)
      if (swinging) {
        const hammock = this.shore.hammock
        k.position.copy(hammock.localToWorld(v(0, -0.798, 0)))
        k.root.rotation.z = hammock.rotation.z * 0.835
      } else k.root.rotation.z = 0
      if (this.pin && !this.pickup && !this.map && closeTo(pos(k.position), LAND[this.pin], 0.416)) {
        this.pin = undefined
        this.notify()
      }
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
    if ((moving || riding || this.mount || this.focus === 'hammock') && before.distanceToSquared(k.position) > 0) {
      this.collisions.filmStep(riding ? 'Board, ride and leave' : this.focus || 'Walk', before, k.position, k.height)
    }
    if (this.carry) {
      const bag = this.carried.root
      bag.visible = !this.swimming && !this.focus
      bag.position.set(0.367, 0.093, 0.23)
      bag.rotation.z = Math.sin(t * 8) * clamp(speed * 0.04, 0, 0.153) - 0.21
    } else this.carried.root.visible = false
    if (!riding && !this.swimming && moving && k.footfall(this.tmp)) {
      if (!outside || Math.abs(x) > 7 || z > 0.9) sfx.wood()
      else sfx.sand()
    }
    const target = this.pin && !this.pickup && !this.map && !this.focus && !this.door
      ? outside ? LAND[this.pin] : EXIT : undefined
    this.shells.update(this.current.nav, pos(k.position), target, t, this.height)
    if (this.page !== this.previous) this.notify()
    this.marker.update(dt)
  }

  qa() {
    const k = this.k, room = this.interior?.scene
    return {
      ...this.view, touches: this.touches, pos: k.position.toArray(), walking: k.walking, pose: k.pose,
      look: formatLook(k.myLook), carrying: this.carry, door: !!this.door, night: this.night,
      taxi: this.pickup ? this.shore.ride.busy ? this.shore.ride.phase : 'pickup' : null,
      swimming: this.swimming, fed: room?.noodle.fed, asleep: room?.noodle.asleep, milk: room?.milk.status,
      filmSteps: this.collisions.filmSteps, hits: [...this.collisions.hits.values()],
    }
  }
  dispose() {
    this.ambience?.()
    super.dispose()
  }
}
