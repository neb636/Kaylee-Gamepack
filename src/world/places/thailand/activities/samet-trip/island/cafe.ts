// A pretend purchase at Sai Kaew. The two models on the counter are the menu.
// The coin and cup are touch effects, like the ice cream, never walking obstacles.
import { Group, Vector3 } from 'three'
import { clamp, smoothstep } from '../../../../../../sdk/math'
import { buildAnimal, type Rig } from '../../../../../engine3d/characters/animal'
import { FaceLife } from '../../../../../engine3d/characters/face'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { drink, type Drink } from './kiosks'
import { BEACH_BAR, type XZ } from './layout'
import { islandSfx as sfx } from './sounds'

const front = BEACH_BAR.depth / 2
const matDistance = 2.4
const normal = { x: Math.sin(BEACH_BAR.face), z: Math.cos(BEACH_BAR.face) }
const menuX = { coffee: -1.72, juice: 1.72 }
const serveTime = 1.9
const holdTime = 9

export class Cafe {
  private counter = new Group()
  private vendor: Rig
  private life: FaceLife
  private coin: Group
  private menu: Record<Drink, Group>
  private cups: Record<Drink, Group>
  private origin = new Vector3()
  private hand = new Vector3()
  private till = new Vector3()
  readonly mat = new Vector3()
  order: Drink | null = null
  private elapsed = 0
  served = 0

  constructor(bag: Bag, shop: Group, scene: Group) {
    // Cull the vendor and displays along with the detailed kiosk.
    shop.add(this.counter)
    this.vendor = buildAnimal({
      species: 'monkey', height: 1.47, fur: '#AC603A', light: '#FFDC9F', ear: '#FF9C86', dark: '#572F32',
      outfit: { kind: 'tee', color: '#34BCB0', shorts: '#275580' }, extras: ['apron'], open: true,
    }, bag)
    this.vendor.root.position.set(0, 0.36, front - 0.41)
    this.life = new FaceLife(this.vendor, undefined, bag)
    this.counter.add(this.vendor.root)
    this.counter.add(solid(merge([
      P.rbox(0.51, 0.27, 0.35, 0.05, '#199F9E', { at: [0, 1.11, front + 0.23] }),
      P.box(0.28, 0.02, 0.076, '#473048', { at: [0, 1.25, front + 0.23] }),
      P.box(0.36, 0.07, 0.02, '#FFE79C', { at: [0, 1.11, front + 0.409] }),
      ...[-1, 1].map(s => P.cyl(0.53, 0.5, 0.075, '#16AAAA', { at: [s * menuX.juice, 1, front] }, 18)),
    ]), bag))
    const item = (kind: Drink) => {
      const g = solid(drink(kind), bag)
      g.position.set(menuX[kind], 1.05, front + 0.07)
      this.counter.add(g)
      return g
    }
    this.menu = { coffee: item('coffee'), juice: item('juice') }
    this.coin = solid(merge([
      P.cyl(0.22, 0.22, 0.055, '#FFAF1E', { rot: [Math.PI / 2, 0, 0] }),
      P.torus(0.187, 0.028, '#FFEC78'),
      P.cyl(0.105, 0.105, 0.078, '#FFF4A1', { rot: [Math.PI / 2, 0, 0] }, 5),
    ]), bag)
    this.cups = { coffee: solid(drink('coffee'), bag), juice: solid(drink('juice'), bag) }
    this.coin.visible = this.cups.coffee.visible = this.cups.juice.visible = false
    scene.add(this.coin, this.cups.coffee, this.cups.juice)
    this.counter.localToWorld(this.till.set(0, 1.25, front + 0.23))
    this.counter.localToWorld(this.mat.set(0, 0, front + matDistance))
  }

  // Work in the rotated stall's frame. The entire front of the counter is usable,
  // including the ends by the drinks, but never the back or sides of the shop.
  private across(p: XZ) {
    return (p.x - this.mat.x) * normal.z - (p.z - this.mat.z) * normal.x
  }

  private depth(p: XZ) {
    return (p.x - this.mat.x) * normal.x + (p.z - this.mat.z) * normal.z
  }

  inReach(p: XZ) {
    const d = this.depth(p)
    return d >= -matDistance && d <= 0.65 && Math.abs(this.across(p)) <= BEACH_BAR.width / 2
  }

  /** A finger pointing through the counter should stop her. Let her walk along it or away. */
  towardCounter(from: XZ, to: XZ) {
    const start = this.depth(from), end = this.depth(to)
    if (end >= start || end > -1) return false
    const x = this.across(from)
    const t = Math.min(1, (start + matDistance) / (start - end))
    return Math.abs(x + (this.across(to) - x) * t) <= BEACH_BAR.width / 2
  }

  beside(p: XZ, side: number): XZ {
    return { x: p.x + normal.z * side + normal.x, z: p.z - normal.x * side + normal.z }
  }

  target(kind: Drink | 'cafe-sign', out: Vector3) {
    if (kind === 'cafe-sign') return this.counter.localToWorld(out.set(0, 2.92, front + 0.42))
    return this.menu[kind].getWorldPosition(out)
  }

  buy(kind: Drink) {
    this.clear()
    this.order = kind
    this.elapsed = 0
    sfx.coin()
  }

  private clear() {
    if (!this.order) return
    this.menu[this.order].scale.setScalar(1)
    this.cups[this.order].visible = this.coin.visible = false
    this.order = null
  }

  /** Returns the drink just once, on the frame it reaches the hand. */
  update(dt: number, t: number, walking: boolean, kid: Rig, dad: Rig): Drink | null {
    if (!walking || this.elapsed > holdTime) this.clear()
    if (!this.counter.parent?.visible && !this.order) return null
    const kind = this.order
    const prev = this.elapsed
    this.elapsed += dt
    const a = this.elapsed
    const serving = kind && a < serveTime
    const reach = serving ? Math.sin(Math.PI * a / serveTime) : 0
    const side = kind === 'coffee' ? -1 : 1
    this.vendor.head.rotation.y = side * reach * 0.65 + 0.15 * Math.sin(t * 1.7)
    this.vendor.head.rotation.x = 0.28 * reach - 0.12
    this.vendor.armL.rotation.z = -(side < 0 ? reach * 1.7 : 0.25)
    this.vendor.armR.rotation.z = serving ? (side > 0 ? reach * 1.7 : 0.25) : 0.35 + Math.pow(Math.max(0, Math.sin(t * 1.8)), 4) * (1.9 + 0.3 * Math.sin(t * 13))
    this.life.express(serving ? 'focused' : 'delighted', serving ? 0.45 : 0.3)
    this.life.update(dt)
    if (!kind) return null
    this.coin.visible = a < 0.55
    if (this.coin.visible) {
      const k = a / 0.55
      kid.root.localToWorld(this.origin.set(0, 0.85, 0.3))
      this.coin.position.lerpVectors(this.origin, this.till, k)
      this.coin.position.y += 3.6 * k * (1 - k)
      this.coin.rotation.y = BEACH_BAR.face + k * Math.PI * 4
      this.coin.scale.setScalar(1 - smoothstep(0.4, 0.55, a))
    }
    if (prev < 0.55 && a >= 0.55) sfx.pour()
    const cup = this.cups[kind]
    this.menu[kind].scale.setScalar(1 + 0.14 * Math.sin(Math.PI * clamp(a / 0.55)))
    cup.visible = a >= 0.55
    if (!cup.visible) return null
    const recipient = kind === 'coffee' ? dad : kid
    const hand = recipient.hands?.[1] ?? recipient.armR
    hand.localToWorld(this.hand.set(0, recipient.hands ? 0 : -0.2 * recipient.height, 0.1))
    this.hand.y += 0.08
    const pass = smoothstep(1.24, serveTime, a)
    this.counter.localToWorld(cup.position.set(side * 0.68, 0.993, front + 0.16))
    cup.position.lerp(this.hand, pass)
    cup.position.y += 3.2 * pass * (1 - pass)
    cup.rotation.y = BEACH_BAR.face
    cup.scale.setScalar((0.67 - 0.24 * pass) * smoothstep(0.55, 1.1, a) * (1 - smoothstep(holdTime - 0.4, holdTime, a)))
    if (prev < serveTime && a >= serveTime) {
      this.served++
      return kind
    }
    return null
  }
}
