// Same open-backed pickup as on Samet. Its own lane is clear end to end, including its mirrors,
// the rear step, the approach and departure. Both ends line up with the little shell on the curb.
import type { Group } from 'three'
import { clamp, lerp, smooth } from '../../../../../../sdk/math'
import type { Bag } from '../../../../../engine3d/dispose'
import type { Avatar } from '../../../characters/avatar'
import { Taxi } from '../../samet-trip/island/taxi'
import { C, v } from './shapes'
import { CURB, LANE, ROAD, X } from './layout'
import type { Stop } from './list'
import type { Targets } from './targets'
import { sfx } from './sounds'
import { FEEL } from './feel'

export class Ride {
  readonly taxi: Taxi
  from: Stop = 'home'
  to: Stop = 'shop'
  phase: 'off' | 'arrive' | 'board' | 'ride' | 'alight' | 'leave' = 'off'
  private progress = 0
  private sign = 1
  constructor(parent: Group, bag: Bag, marks: Targets) {
    this.taxi = new Taxi(bag, 0, { body: C.rose, stripe: C.milk, roof: C.gold, seat: C.iris })
    parent.add(this.taxi.root)
    this.cancel()
    marks.add('taxi', this.taxi.root, [0, 1.21, 0], 1.67)
  }
  get busy() { return this.phase !== 'off' && this.phase !== 'leave' }
  private center(stop: Stop) { return X[stop] + 2.743 * this.sign }
  private move(x: number) {
    this.taxi.root.position.set(x, ROAD.y, ROAD.z)
    for (const w of this.taxi.st.wheels) w.rotation.z = -x * this.sign / 0.34
  }
  start(from: Stop, to: Stop) {
    this.from = from
    this.to = to
    this.sign = Math.sign(X[to] - X[from]) || 1
    this.taxi.root.rotation.set(0, this.sign === 1 ? 0 : Math.PI, 0)
    this.taxi.root.visible = true
    this.progress = 0
    this.phase = 'arrive'
    this.move(this.center(from) - this.sign * 14)
  }
  cancel() {
    this.taxi.root.visible = false
    this.phase = 'off'
  }
  honk() {
    this.taxi.honk()
    sfx.toot()
  }

  // Come around the open back before stepping inside. Keep the rider in world space throughout so the
  // same collision world checks her whole transfer, including both hops and every meter of the ride.
  private passenger(k: Avatar, curbX: number, u: number) {
    const seat = this.taxi.st.seats.kaylee.position
    const at = this.taxi.st.body.localToWorld(v(seat.x, seat.y, seat.z * this.sign))
    const cross = smooth(u / 0.47), climb = smooth((u - 0.47) / 0.53)
    const first = u < 0.47
    const h = Math.sin(Math.PI * (first ? cross : climb)) * (first ? 0.25 : 0.17)
    const stepY = ROAD.y + 0.687
    k.place(lerp(curbX, at.x, climb), lerp(lerp(LANE, stepY, cross), at.y, climb) + h,
      lerp(lerp(CURB, ROAD.z, cross), at.z, climb), this.sign * 83 * Math.sin(u * Math.PI))
    k.setPose(u >= 0.947 ? 'sit' : 'stand')
  }
  update(dt: number, k: Avatar, say: (s: Stop | 'ride') => void) {
    if (this.phase === 'off') return
    this.taxi.update(dt)
    const x0 = this.center(this.from), x1 = this.center(this.to)
    const dur = this.phase === 'ride' ? 1.4 + Math.abs(x1 - x0) / FEEL.speed
      : this.phase === 'arrive' || this.phase === 'leave' ? 1.76 : 1.045
    const u = this.progress = clamp(this.progress + dt / dur)
    switch (this.phase) {
      case 'arrive':
        this.move(x0 - this.sign * 14 * (1 - u) ** 2)
        sfx.engine()
        if (u >= 1) {
          this.taxi.waveHello()
          this.honk()
          say('ride')
          this.phase = 'board'
        }
        break
      case 'board':
        this.passenger(k, X[this.from], u)
        if (u >= 1) { this.phase = 'ride'; sfx.wood() }
        break
      case 'ride':
        this.move(lerp(x0, x1, smooth(u)))
        this.passenger(k, X[this.from], 1)
        sfx.engine()
        if (u >= 1) {
          say(this.to)
          this.phase = 'alight'
          this.taxi.waveHello()
        }
        break
      case 'alight':
        this.passenger(k, X[this.to], 1 - u)
        if (u >= 1) { this.phase = 'leave'; sfx.wood() }
        break
      case 'leave':
        this.move(x1 + this.sign * u ** 2 * 15)
        sfx.engine()
        if (u >= 1) this.cancel()
        break
    }
    if (u >= 1) this.progress = 0
  }
}
