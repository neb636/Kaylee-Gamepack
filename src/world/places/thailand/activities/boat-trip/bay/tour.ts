// The big tour boat (a longtail full of tourists): it cruises a slow loop round the middle of the bay and leaves a wake behind it.
// Cross the wake fast and the longtail hops off it like a ramp. It's a soft wall too (boing), and toots when tapped.
import { Group } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { merge, P, solid } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'
import type { Particles } from '../../../../../engine3d/particles'
import { longtail, type LongtailColors } from '../../../trip/vehicles/boats'
import { TOUR } from './layout'

/** A ridge of its wake: where, which way the boat was going, and when. */
export interface Ridge {
  x: number
  z: number
  dx: number
  dz: number
  t: number
}

/** Koh Samet's longtail (8.4 m) made half as big again: about 13 m long, 2.9 m wide. */
const SCALE = 1.55
const LEN = 8.4 * SCALE
const TOUR_COLORS: LongtailColors = { bottom: '#3F7FC8', side: '#6FB4F0', stripe: PAL.hotpink, upper: '#FFFFFF', canopy: PAL.butter, fringe: PAL.hotpink }
export const WAKE_LIFE = 9

export class TourBoat {
  readonly root = new Group()
  x = 0
  z = 0
  heading = 0
  /** Its wake (newest last), for the jumps. */
  ridges: Ridge[] = []
  private lastRidge = -1
  private lastFoam = -1
  private bob = 0

  constructor(bag: Bag) {
    // A big tour longtail, like the ones that carry visitors round Phang Nga Bay: Koh Samet's lofted longtail (its
    // prow with ribbons and a garland, the canopy with its fringe, the engine on its pole) in sky blue and white,
    // half as big again, full of tourists in sun hats.
    const parts = longtail(TOUR_COLORS)
    const SKIN = ['#FFC2A8', '#F2D0B0', '#D9A67E', '#FFE0C8']
    const SHIRTS = [PAL.pink, PAL.butter, PAL.mint, PAL.lavender, '#FFFFFF', PAL.sky]
    const HATS = ['#FFF1C9', PAL.pink, '#FFFFFF', PAL.butter]
    let n = 0
    for (const z of [-2.2, -0.6, 1.0]) {
      for (const x of [-0.42, 0.42]) {
        const k = n++
        // Sitting on the bench: a body, a head, and a sun hat on most (the odd one in a cap).
        parts.push(P.capsule(0.17, 0.22, SHIRTS[k % SHIRTS.length], { at: [x, 1.12, z - 0.05] }))
        parts.push(P.sphere(0.17, SKIN[k % SKIN.length], { at: [x, 1.52, z - 0.02] }, 10))
        if (k % 3 === 2) parts.push(P.sphere(0.18, PAL.hotpink, { at: [x, 1.6, z - 0.02], scale: [1, 0.55, 1] }, 10), P.box(0.2, 0.03, 0.18, PAL.hotpink, { at: [x, 1.58, z + 0.14] }))
        else parts.push(P.cyl(0.33, 0.33, 0.03, HATS[k % HATS.length], { at: [x, 1.62, z - 0.02] }, 14), P.cyl(0.14, 0.17, 0.14, HATS[k % HATS.length], { at: [x, 1.7, z - 0.02] }, 12), P.cyl(0.175, 0.175, 0.04, k % 2 ? PAL.hotpink : PAL.sky, { at: [x, 1.66, z - 0.02] }, 12))
      }
    }
    // The driver at the back, by the engine, holding the tiller.
    parts.push(P.capsule(0.17, 0.3, '#7FB2E8', { at: [0, 1.32, -3.2] }), P.sphere(0.17, '#D9A67E', { at: [0, 1.78, -3.2] }, 10), P.cyl(0.3, 0.3, 0.03, '#F6EEDD', { at: [0, 1.88, -3.2] }, 14), P.cone(0.17, 0.2, '#F6EEDD', { at: [0, 1.98, -3.2] }, 12))
    const body = solid(merge(parts), bag, 2)
    body.scale.setScalar(SCALE)
    this.root.add(body)
    this.root.userData.pick = 'tour'
  }

  /** Bump circles along its length (world). */
  circles(): [number, number, number][] {
    const sx = Math.sin(this.heading)
    const sz = Math.cos(this.heading)
    return [-4.5, 0, 4.5].map((d) => [this.x + sx * d, this.z + sz * d, 2.3])
  }

  update(t: number, dt: number, foam: Particles) {
    const a = (t / TOUR.period) * Math.PI * 2
    const x = TOUR.x + Math.sin(a) * TOUR.rx
    const z = TOUR.z + Math.cos(a) * TOUR.rz
    this.heading = Math.atan2(Math.cos(a) * TOUR.rx, -Math.sin(a) * TOUR.rz)
    this.x = x
    this.z = z
    this.bob += dt
    this.root.position.set(x, Math.sin(this.bob * 1.4) * 0.06, z)
    this.root.rotation.set(0, this.heading, Math.sin(this.bob * 1.1) * 0.02)
    const sx = Math.sin(this.heading)
    const sz = Math.cos(this.heading)
    const sternX = x - sx * (LEN / 2)
    const sternZ = z - sz * (LEN / 2)
    // A V of foam spreading out behind it.
    if (t - this.lastFoam > 0.14) {
      this.lastFoam = t
      for (const s of [-1, 1]) foam.emit(sternX + sz * s * 1.6, 0.03, sternZ - sx * s * 1.6, sz * s * 1.3 - sx * 0.4, 0, -sx * s * 1.3 - sz * 0.4, WAKE_LIFE * 0.8, 2.6)
    }
    if (t - this.lastRidge > 0.4) {
      this.lastRidge = t
      this.ridges.push({ x: sternX, z: sternZ, dx: sx, dz: sz, t })
      while (this.ridges.length && t - this.ridges[0].t > WAKE_LIFE) this.ridges.shift()
    }
  }
}
