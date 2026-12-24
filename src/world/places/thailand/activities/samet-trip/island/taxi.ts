// Koh Samet's green taxi: a songthaew (trip/vehicles/songthaew.ts, painted island green) waiting by the road at one
// of its four stops (layout.ts TAXI_STOPS: Na Dan pier, Sai Kaew, Ao Prao, Ao Wong Duan), its driver (a sun bear)
// blinking and waving. A picture picked on the board (Board.tsx) and it drives the family up the
// road and in at the stop nearest that beach (island.ts ride(), a little film: drive()); then it waits there. A tap honks it (it bounces on its springs). Faces +x
// in its own frame, so it is turned by -90°.
import type { Group } from 'three'
import { damp } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import { buildAnimal, type Rig } from '../../../../../engine3d/characters/animal'
import { FaceLife } from '../../../../../engine3d/characters/face'
import { ARM_ANGLE } from '../../../../../engine3d/characters/roundBody'
import { TAXI_DRIVER } from '../cast'
import { DRIVER_SEAT, SAMET_GREEN, buildSongthaew, type Songthaew } from '../../../trip/vehicles/songthaew'
import { TAXI_STOPS } from './layout'
import { taxiPose, parkedPose } from './taxiPath'
import { type Route } from './route'

/** The driver: a sun bear in an island-green shirt (cast.ts). */
const DRIVER_LOOK = TAXI_DRIVER

export class Taxi {
  readonly root: Group
  readonly st: Songthaew
  readonly driver: Rig
  /** Which stop it waits at. */
  stop = 0
  private bounce = 0
  private bounceV = 0
  private wave = -1
  private parked = true
  /** His blinks, and his mouth with his own voice ('sunbear'). */
  private life: FaceLife

  constructor(bag: Bag, start = 0, paint = SAMET_GREEN) {
    this.st = buildSongthaew(bag, paint)
    this.root = this.st.root
    this.driver = buildAnimal({ ...DRIVER_LOOK, height: 1.13 }, bag)
    const { legL, legR, tail, armL, armR } = this.driver
    const seat = DRIVER_SEAT
    this.driver.root.position.set(seat.x, seat.y - (legL?.position.y ?? 0.16), seat.z)
    if (legL && legR) legL.rotation.x = legR.rotation.x = -1.25
    if (tail) tail.visible = false
    armL.rotation.x = armR.rotation.x = -1.32
    // Turn the resting splay of the bear's arms back in to grip the wheel.
    armL.rotation.z = ARM_ANGLE
    armR.rotation.z = -ARM_ANGLE
    this.driver.root.rotation.y = Math.PI / 2
    this.st.body.add(this.driver.root)
    this.life = new FaceLife(this.driver, 'sunbear')
    this.root.userData.pick = 'taxi'
    this.park(start)
  }

  /** Where it waits at stop `i`. */
  static stopAt(i: number) {
    return TAXI_STOPS[i]
  }
  get stopId() {
    return TAXI_STOPS[this.stop].id
  }
  /** Parked at stop `i` at once (the end of a ride, or a link), nose along
   *  +z, tipped to the slope of the road. */
  park(i: number, ground?: (x: number, z: number) => number) {
    this.parked = true
    this.stop = i
    const p = parkedPose(i, ground ?? (() => 0))
    this.root.position.set(p.x, p.y, p.z)
    this.root.rotation.set(0, p.yaw, p.pitch)
  }
  /** Driving: at `s` m along `road` (from its stop inland), heading inland (`dir` 1) or toward the stop (-1), tipped
   *  to the slope; the wheels turn with the distance. */
  drive(road: Route, s: number, dir: 1 | -1, ground: (x: number, z: number) => number) {
    this.parked = false
    const p = taxiPose(road, s, dir, ground)
    this.root.position.set(p.x, p.y, p.z)
    this.root.rotation.set(0, p.yaw, p.pitch)
    for (const w of this.st.wheels) w.rotation.z = -s * dir / 0.34
  }
  honk() {
    this.bounceV += 1.6
  }
  waveHello() {
    this.wave = 0
  }

  update(dt: number) {
    this.life.update(dt)
    // A little spring under the body, kicked by a honk.
    this.bounceV += (-this.bounce * 90 - this.bounceV * 9) * dt
    this.bounce += this.bounceV * dt
    this.st.body.position.y = this.bounce * 0.06
    this.st.body.rotation.x = this.bounce * 0.02
    // Look out at the waiting passengers, then ahead onto the road.
    this.driver.head.rotation.y += ((this.parked ? -0.44 : 0) - this.driver.head.rotation.y) * damp(dt, 7)
    if (this.wave >= 0) {
      this.wave += dt / 1.4
      const p = Math.min(1, this.wave)
      // The window-side paw leaves the wheel and comes back to it.
      const lift = Math.sin(Math.PI * p)
      this.driver.armL.rotation.x = -1.32 * (1 - lift)
      // Wave out beside the cheek, then settle back onto the rim.
      this.driver.armL.rotation.z = ARM_ANGLE * (1 - lift) - lift * (1.56 + Math.sin(p * Math.PI * 6) * 0.2)
      this.driver.head.rotation.y = -0.44 - lift * 0.45
      if (p >= 1) this.wave = -1
    }
  }
}
