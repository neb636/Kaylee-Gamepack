// A point on the path is the steering input. Letting go brakes immediately. A quick tap
// instead follows a checked path to that spot. Both modes use the same swept wheel envelope.
import { clamp, damp, wrapAngle } from '../../../../../../sdk/math'
import { DRIVE } from '../../../../../engine3d/collisions'
import type { NavGrid, XZ } from '../../../../../engine3d/nav'
import { BIKE_RADIUS, BIKE_START, BRIDGE, END, RAIL_HALF, RIDE_Z, floor, floorAt, overhead } from './layout'
import { FEEL } from './feel'

export class CyclePath {
  readonly lanes = floor('outside', true)
  private path: XZ[] = []
  private arrive?: () => void
  x = BIKE_START[0]
  z = BIKE_START[1]
  yaw = 1.34
  bend = 0
  speed = 0
  distance = 0
  get at(): XZ { return [this.x, this.z] }
  get following() { return !!this.path.length }

  constructor(private shore: NavGrid) {}

  // Keep the parked bike solid for walkers, even when out of view. It rests broadside to
  // the path on the kickstand. Keep the strip beside the curb open for boarding at every stop.
  park(x = this.x, z = this.z, landing = false) {
    this.brake()
    this.x = x
    this.z = Math.min(z, RIDE_Z)
    // The bicycle shifts toward the curb's centre line during the hop. Its
    // turning envelope has to clear the entire shift, including the bank edge.
    if (this.z !== z && (!this.lanes.clear([x, z], this.at) || !this.clear(x, z, x, this.z))) this.z = z
    this.yaw = Math.sin(this.yaw) < 0 ? -1.38 : 1.38
    // The unicorn is still in contact with the saddle until her feet reach the path.
    if (!landing) this.block()
  }
  private footprint() {
    const x = this.x
    const side = Math.sign(this.yaw)
    return [-1, 0, 1].map((i): [number, number, number, number] => {
      const cx = x + side * i * 0.5, cz = this.z + i * 0.099
      const r = i > 0 ? 0.313 : i ? 0.132 : 0.206
      return [cx - 0.254, cx + 0.254, cz - r, cz + r]
    })
  }
  block() {
    this.shore.setDynamic(this.footprint())
    overhead(this.shore)
  }
  unpark() {
    this.shore.setDynamic([])
    overhead(this.shore)
  }
  // Prefer the camera side, a little behind the saddle so that even a full
  // basket leaves room for her and for reaching the drink in her hand.
  foot(): XZ {
    // Choose the landing *before* moving off the saddle. Check both the spot and
    // its cell against the exact rectangles setDynamic is about to install.
    const bike = this.footprint(), r = this.shore.radius
    const clear = ([x, z]: XZ) => bike.every(([l, h, a, b]) => x < l - r || x > h + r || z < a - r || z > b + r)
    for (const [u, dz] of [[-0.276, 0.724], [0, 0.756], [0, -0.673], [-0.192, 0.637], [-0.16, -0.572], [-0.13, 0.557], [0.224, -0.578]]) {
      const at: XZ = [this.x + u * Math.sign(this.yaw), this.z + dz]
      if (clear(at) && clear(this.shore.center(...this.shore.cellOf(...at))) && this.shore.free(...at)) return at
    }
    return this.shore.nearestFree(this.x, this.z) ?? this.at
  }
  brake() {
    this.path = []
    this.arrive = undefined
    this.speed = this.bend = 0
  }
  go(to: XZ, done?: () => void) {
    this.brake()
    const x = clamp(to[0], -END, END)
    const z = clamp(to[1], -6.7, 2.15)
    const path = this.lanes.path(this.at, [x, z])
    if (!path?.length) return
    this.path = path
    this.arrive = done
    // A tap beyond a railing settles on the closest safe patch of path.
    return path[path.length - 1]
  }
  // The bike turns inside this disc, including the swung front wheel, basket and streamers.
  // Check both the carved dry path and the *active* world, including tall obstacles.
  private clear(x: number, z: number, nx: number, nz: number) {
    const y = floorAt(x, z), ny = floorAt(nx, nz)
    return this.lanes.freeCell(...this.lanes.cellOf(nx, nz)) &&
      !this.shore.collisions.sweep({ x, z }, { x: nx, z: nz }, BIKE_RADIUS, Math.min(y, ny), Math.max(y, ny) + 1.93, DRIVE, true)
  }
  // Where the rail widens beyond the lily pond, the shell marks curve around the end post.
  // Guide a straight push along that curve. Diagonal steering and tap routes stay entirely hers.
  // The adjusted direction still goes through the regular clearance sweep on each substep.
  private approach(input: XZ): XZ {
    const [dx, dz] = input
    const u = this.x - Math.sign(this.x) * BRIDGE
    const edge = RAIL_HALF + BIKE_RADIUS + this.lanes.cell
    const gap = Math.abs(u) - edge
    if (gap > 1.1 || gap < -0.82) return input
    if (Math.abs(dx) < Math.abs(dz) * 0.22 && gap < 0 &&
        (dz > 0 ? this.z > -1.95 && this.z < 0.3 : this.z > 0.3)) {
      return [Math.sign(u) * Math.abs(dz) * Math.min(0.82, -gap * 2.5), dz]
    }
    if (dx * u < 0 && Math.abs(dz) < Math.abs(dx) * 0.22 && this.z > 0.68) {
      const side = this.z - RIDE_Z
      if (Math.abs(side) > 0.21) return [dx, -Math.sign(side) * Math.abs(dx) * (Math.abs(side) - 0.21) * 2.5]
    }
    return input
  }
  // A slanted push against the edge still rolls along it. Split long frames so
  // even a full-speed reversal cannot cross a dry-path boundary or cut a corner.
  step(dt: number, input?: XZ) {
    let rolled = 0
    let turn = 0
    if (input) { this.path = []; this.arrive = undefined }
    const steps = Math.max(1, Math.ceil(dt * FEEL.pedal / 0.057))
    const tick = dt / steps
    for (let i = 0; i < steps; i++) {
      const to = this.path[0]
      if (!to && !input) break
      const [dx, dz] = input ? this.approach(input) : [to[0] - this.x, to[1] - this.z]
      const d = Math.hypot(dx, dz)
      if (to && d === 0) { this.path.shift(); continue }
      if (input && d < 0.001) break
      const amount = input ? clamp(Math.hypot(...input)) : this.path.length > 1 ? 1 : clamp(d / 0.79, 0.23, 1)
      const stride = Math.min(to ? d : Infinity, FEEL.pedal * tick * amount)
      const x = this.x, z = this.z
      const nx = to && d <= stride ? to[0] : x + stride * dx / d
      const nz = to && d <= stride ? to[1] : z + stride * dz / d
      if (this.clear(x, z, nx, nz)) { this.x = nx; this.z = nz }
      else if (input && Math.abs(dx) > 0.04 && this.clear(x, z, nx, z)) this.x = nx
      else if (input && Math.abs(dz) > 0.04 && this.clear(x, z, x, nz)) this.z = nz
      else { this.brake(); break }
      const delta = wrapAngle(Math.atan2(this.x - x, this.z - z) - this.yaw)
      const change = delta * damp(tick, FEEL.snap)
      this.yaw = wrapAngle(this.yaw + change)
      turn += change
      rolled += Math.hypot(this.x - x, this.z - z)
      if (to && d <= stride) this.path.shift()
    }
    this.bend += (clamp(turn / Math.max(0.001, dt * 5), -1, 1) - this.bend) * damp(dt, 13)
    this.speed = rolled / Math.max(0.001, dt)
    this.distance += rolled
    if (!this.following && this.arrive) {
      const fn = this.arrive
      this.arrive = undefined
      fn()
    }
  }
}
