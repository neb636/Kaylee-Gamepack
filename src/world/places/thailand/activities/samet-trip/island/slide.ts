import type { Bag } from '../../../../../engine3d/dispose'
import { loft, merge, P, solid, type LoftRing } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'
import { slideHeight } from './ground'
import { SLIDE } from './layout'

/** The sand slide shares its grade with the dune and the rider. */
export function buildSlide(bag: Bag) {
  const half = SLIDE.w / 2
  const rim = half + 0.16
  const ring = (z: number, y: number): LoftRing => ({
    z,
    pts: [
      [-rim, y - 0.34], [rim, y - 0.34],
      [rim, y + 0.14], [half, y + 0.14], [half, y],
      [-half, y], [-half, y + 0.14], [-rim, y + 0.14],
    ],
  })
  const colors = ['#FFF8EC', PAL.pink, PAL.pink, PAL.pink, '#FFF8EC', PAL.pink, PAL.pink, PAL.pink]
  const parts = [loft([ring(0, slideHeight(0)), ring(SLIDE.length, slideHeight(1))], colors)]
  for (const x of [-rim, rim]) {
    parts.push(P.cyl(0.07, 0.08, 1.3, '#FFFFFF', { at: [x, slideHeight(0) + 0.6, 0] }, 8))
    parts.push(P.sphere(0.16, PAL.hotpink, { at: [x, slideHeight(0) + 1.31, 0] }, 10))
  }
  const slide = solid(merge(parts), bag, 2)
  slide.position.set(SLIDE.top.x, 0, SLIDE.top.z)
  slide.rotation.y = Math.atan2(SLIDE.dir.x, SLIDE.dir.z)
  return slide
}
