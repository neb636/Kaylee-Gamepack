import { disc, box, contact } from '../../../../../engine3d/collisions'
// Soft bumps for the boats: no damage, no crash, ever. A boat overlapping a circle (a rock tower, a post, the tour boat)
// or a box (a stilt house, the floating field) is pushed back out and bounces off with a little turn along the surface
// (so pushing into the same rock again slides round it: drive.ts), the shore behind the pier pushes it back, and at
// the bay's edge a current turns it round. Anything hard enough is a bonk (boing, spray, wiggles: bay.ts).
import { BOUNDS, SHORE_Z } from './layout'
import type { Box, Circle, Ride } from './part'

/** `bonk(x, z, speed)` for every bump hard enough; `each(at, px, pz)` for each of the hull's circles (the buoys). */
export function collide(ride: Ride, circles: Circle[], boxes: Box[], bonk: (x: number, z: number, hit: number) => void, each?: (at: number, px: number, pz: number) => void) {
  const d = ride.d
  const v = ride.v
  const sx = Math.sin(d.heading)
  const sz = Math.cos(d.heading)
  const push = (px: number, pz: number, nx: number, nz: number, depth: number) => {
    d.x += nx * depth
    d.z += nz * depth
    const hit = d.bounce(nx, nz)
    if (hit > 1.2) bonk(px - nx * v.hull.r, pz - nz * v.hull.r, hit)
  }
  // Moving boats and the current stop's extra walls share the same contact math as the fixed towers.
  const live = [
    ...circles.map(([x, z, r]) => disc('boat or post', x, z, r)),
    ...boxes.map(([x, z, hx, hz]) => box('house or field', x, z, hx, hz, 0, 3)),
  ]
  for (const at of v.hull.at) {
    const px = d.x + sx * at
    const pz = d.z + sz * at
    for (const s of live) {
      const n = contact(s, px, pz, v.hull.r, 0, 2)
      if (n) push(px, pz, n.nx, n.nz, n.depth)
    }
    each?.(at, px, pz)
    // The shore behind the pier.
    if (pz > SHORE_Z - 2) {
      d.z -= pz - (SHORE_Z - 2)
      const hit = d.bounce(0, -1)
      if (hit > 1.2) bonk(px, SHORE_Z - 2, hit)
    }
  }
  // The bay's edge: a current turns her back.
  const ex = d.x - BOUNDS.x
  const ez = d.z - BOUNDS.z
  const e = Math.hypot(ex, ez)
  if (e > BOUNDS.r) {
    d.x -= (ex / e) * (e - BOUNDS.r)
    d.z -= (ez / e) * (e - BOUNDS.r)
    d.bounce(-ex / e, -ez / e, 0.6)
  }
}
