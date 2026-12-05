// Life on the street: now and then a scooter or a pink car drives past on the far lane, with a little putt-putt as it
// goes by, and the folk aboard wave to her. They're the Nan roads' toys (trip/vehicles/locals.ts): a step-through
// scooter with a rider (and sometimes a little one behind), a single rider on another, and the round little car.
// Only while she's outside; not tappable (it doesn't stop).
import { Group } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { sfx } from '../../../sfx'
import { buildMiniCar, buildScooter, type Local } from '../../../trip/vehicles/locals'

const LANE_Z = 6.7
const FROM = 30

interface Car {
  ride: Local
  speed: number
  /** Wheel radius, so they roll at the speed they go. */
  r: number
  /** Seconds until it sets off again (while waiting off-screen). */
  wait: number
  honked: boolean
}

export class Traffic {
  readonly root = new Group()
  private cars: Car[]
  private t = 0

  constructor(kit: { bag: Bag }) {
    // They're built facing +z; turned to drive toward -x.
    this.cars = [
      { ride: buildScooter(0, kit.bag), speed: 6, r: 0.27, wait: 3, honked: false },
      { ride: buildMiniCar(2, kit.bag), speed: 4.6, r: 0.36, wait: 11, honked: false },
      { ride: buildScooter(1, kit.bag), speed: 6.5, r: 0.27, wait: 20, honked: false },
    ]
    for (const c of this.cars) {
      c.ride.root.rotation.y = -Math.PI / 2
      // (A touch smaller than on the Nan roads: this close to the camera the car hid the whole house going by.)
      c.ride.root.scale.setScalar(0.85)
      c.ride.root.position.set(FROM, 0, LANE_Z)
      this.root.add(c.ride.root)
    }
  }

  /** `audible`: she's outside to hear it go by. */
  update(dt: number, audible: boolean) {
    this.t += dt
    for (const c of this.cars) {
      if (c.wait > 0) {
        c.wait -= dt
        continue
      }
      const p = c.ride.root.position
      p.x -= c.speed * dt
      c.ride.body.position.y = Math.abs(Math.sin(p.x * 3)) * 0.015
      for (const w of c.ride.wheels) w.rotation.x += (c.speed * dt) / (c.r * 0.85)
      c.ride.update(dt, this.t)
      if (!c.honked && p.x < 4) {
        c.honked = true
        c.ride.wave = 1.8
        if (audible) sfx.putt()
      }
      if (p.x < -FROM) {
        p.x = FROM
        c.honked = false
        c.wait = 6 + Math.random() * 10
      }
    }
  }
}
