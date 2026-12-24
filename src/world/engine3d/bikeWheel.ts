// The same 31 cm spoked wheel on Maple’s mountain bike and the cove’s little street bike.
import { merge, P, solid } from './geo'
import type { Bag } from './dispose'
import { PAL } from './toon'

const TIRE = '#3E3646'
const WHITE = '#FFFFFF'
const SILVER = '#D6D2E2'
export const WHEEL_R = 0.31

export function bikeWheel(bag: Bag, front: boolean, knobbly = true) {
  const spokes = Array.from({ length: 8 }, (_, i) => P.box(0.008, (WHEEL_R - 0.06) * 2, 0.008, '#F2EEF8', { rot: [(i * Math.PI) / 8, 0, 0] }))
  // Knobbly tire: chunky bumps all the way round the tread.
  const knobs = !knobbly ? [] : Array.from({ length: 22 }, (_, i) => {
    const a = (i / 22) * Math.PI * 2
    const x = i % 2 ? 0.022 : -0.022
    return P.rbox(0.035, 0.03, 0.04, 0.01, TIRE, { at: [x, Math.cos(a) * (WHEEL_R - 0.002), Math.sin(a) * (WHEEL_R - 0.002)], rot: [a, 0, 0] })
  })
  const parts = [
    P.torus(WHEEL_R - 0.04, 0.045, TIRE, { rot: [0, Math.PI / 2, 0] }),
    P.torus(WHEEL_R - 0.085, 0.016, WHITE, { rot: [0, Math.PI / 2, 0] }),
    P.cyl(0.03, 0.03, 0.13, PAL.hotpink, { rot: [0, 0, Math.PI / 2] }, 10),
    ...spokes,
    ...knobs,
  ]
  // The front wheel's disc rotor (the rear one is on the frame, so it doesn't spin with the spokes).
  if (front) parts.push(P.cyl(0.075, 0.075, 0.008, SILVER, { at: [-0.07, 0, 0], rot: [0, 0, Math.PI / 2] }, 16))
  return solid(merge(parts), bag)
}
