// Mounting is a walk to the kickstand, then a hop onto the saddle. Once on, a held
// direction always takes over from a tap path, even halfway across a bridge.
import { clamp, lerp, smooth, wrapAngle } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import type { NavGrid, XZ } from '../../../../../engine3d/nav'
import type { Avatar } from '../../../characters/avatar'
import { cyclist, type bicycle } from './bicycle'
import { CyclePath } from './cycle-path'
import { BIKE_START, BRIDGE, X, bridgeRise, floorAt, parkAt } from './layout'
import type { Stop } from './list'
import { FEEL } from './feel'
import { sfx } from './sounds'
import { v } from './shapes'

const HOP_OFF = 0.357

export class Cycling {
  readonly path: CyclePath
  private rider: ReturnType<typeof cyclist>
  private mode: 'parked' | 'up' | 'on' | 'down' = 'parked'
  private input?: XZ
  private landing?: { z: number; yaw: number; lean: number; elapsed: number }
  private over = false
  private lastBell = -1
  private lastBridge = -1
  constructor(
    private k: Avatar, bag: Bag, nav: NavGrid,
    private bike: ReturnType<typeof bicycle>,
    private change: () => void,
    private surprise: (x: number, t: number) => void,
  ) {
    this.path = new CyclePath(nav)
    this.rider = cyclist(bike, bag, k)
    this.parkAt('home')
  }
  get on() { return this.mode === 'on' }
  get hopping() { return this.mode === 'up' || this.mode === 'down' }
  get parked() { return this.mode === 'parked' }
  get nearBridge() { return Math.abs(Math.abs(this.path.x) - BRIDGE) < 3.438 }
  get speed() { return this.path.speed }
  get goal() { return this.path.foot() }
  get position() { return this.bike.root.position }
  get qa() {
    const p = this.path
    return { mode: this.mode, at: p.at, yaw: p.yaw, travel: p.distance, speed: p.speed, bell: this.lastBell, following: p.following }
  }
  // A set cut can bring the finished bike out of the shop, or a new visit can start at a curb.
  parkAt(stop: Stop) {
    this.path.park(...(stop === 'home' ? BIKE_START : [X[stop] + 2.35, 1.43] as XZ))
    this.rider.place(this.path, false)
  }
  hopOn(start?: Stop, after?: () => void) {
    if (!this.parked) return
    this.mode = 'up'
    this.path.unpark()
    const mount = () => {
      this.mode = 'on'
      this.rider.wear(true)
      this.rider.place(this.path, true)
      this.change()
      after?.()
    }
    if (start) {
      ;[this.path.x, this.path.z] = parkAt(start)
      this.path.yaw = start === 'juice' ? -1.4 : 1.4
      mount()
    } else {
      this.k.hopTo(this.rider.seat(), 0.4, 0.42, mount)
      sfx.hop()
    }
  }
  hopOff(after?: () => void) {
    if (!this.on) return
    this.brake()
    this.mode = 'down'
    this.landing = { z: this.path.z, yaw: this.path.yaw, lean: this.bike.frame.rotation.z, elapsed: 0 }
    this.rider.wear(false)
    this.path.park(this.path.x, this.path.z, true)
    const [x, z] = this.goal
    this.k.hopTo(v(x, floorAt(x, z), z), HOP_OFF, 0.358, () => {
      this.landing = undefined
      this.rider.place(this.path, false)
      this.mode = 'parked'
      this.path.block()
      this.k.face(0)
      sfx.wood()
      this.change()
      after?.()
    })
  }
  // A taxi skip is a cut even if she has only just started dismounting.
  cancelHop() {
    if (!this.hopping) return
    this.landing = undefined
    this.path.park()
    this.mode = 'parked'
    this.rider.wear(false)
    this.rider.place(this.path, false)
  }
  bell(t: number) {
    if (!this.on || t - this.lastBell < 0.26) return
    this.lastBell = t
    this.bike.ring()
    this.surprise(this.path.x, t)
    this.k.life.gesture('wink')
    sfx.bell()
  }
  steer(dx: number, dy: number, shortSide: number) {
    // A little vertical forgiveness keeps a sideways push going straight along the promenade.
    const z = Math.sign(dy) * Math.max(0, Math.abs(dy) - 0.185 * Math.abs(dx))
    const d = Math.hypot(dx, z)
    const reach = shortSide * FEEL.steerReach
    const k = clamp((d - 8) / reach) ** 1.32 / Math.max(1, d)
    this.input = [dx * k, z * k]
  }
  axes(dx: number, dz: number) {
    if (dx || dz) this.input = [dx, dz]
    else if (this.input) this.brake()
  }
  brake() { this.input = undefined; this.path.brake() }
  go(at: XZ, done?: () => void) {
    this.input = undefined
    return this.path.go(at, done)
  }
  step(dt: number, t: number) {
    if (this.landing) {
      // Swing the wheels parallel to the curb as she hops. Lower the stand
      // only once the turn is nearly complete and the front wheel is straight.
      const a = this.landing, p = this.path
      a.elapsed += dt
      const u = smooth(a.elapsed / HOP_OFF)
      this.rider.settle(p.x, lerp(a.z, p.z, u), a.yaw + wrapAngle(p.yaw - a.yaw) * u,
        lerp(a.lean, 0.063, u), smooth((u - 0.63) / 0.37))
    }
    if (this.on) {
      this.path.step(dt, this.input)
      if (this.on) {
        this.rider.place(this.path, true)
        if (this.speed > 0.07) sfx.roll(this.speed)
        const high = bridgeRise(...this.path.at) > 0.054
        if (high && !this.over && t - this.lastBridge > 1.47) {
          this.lastBridge = t
          sfx.bridge()
        }
        this.over = high
      }
    }
    this.bike.roll(dt, t, this.speed, this.path.bend)
  }
  pose(t: number) {
    if (!this.on) return
    this.rider.pose(this.path)
    if (t - this.lastBell < 0.62) this.k.life.gesture('delighted', 0.93)
  }
}
