// What the race ground is dressed with, in the village's own stuff (trip/road/laneHouses.ts): strings of cloth flags,
// painted tyres, straw bales. Used where the drive into town ends (drive/raceground.ts) and in the race ground itself
// (groundSet.ts), so both are the same place.
import { Vector3, type BufferGeometry } from 'three'
import { FRAME, K, THATCH } from '../../../trip/road/laneHouses'

const { P } = K
export const INK = '#3B3638'
export const CREAM = '#E4DCCB'
export const BAMBOO = '#A07C58'
/** Cloth and paper, a little faded by the sun. */
export const CLOTH = ['#D4608F', '#D9A23E', '#5F8F9A', '#E4DCCB', '#7E9E4A', '#9A7FB0']

type At = [number, number, number]

/** Little cloth flags along a string from a to b, sagging `sag` meters; `from`: the first flag's color. */
export function flagString(a: At, b: At, sag: number, n: number, from = 0): BufferGeometry[] {
  const parts: BufferGeometry[] = []
  const at = (u: number) => new Vector3(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - 4 * u * (1 - u) * sag, a[2] + (b[2] - a[2]) * u)
  const turn = -Math.atan2(b[2] - a[2], b[0] - a[0])
  for (let i = 0; i < n; i++) {
    const p = at(i / n)
    const q = at((i + 1) / n)
    const d = q.clone().sub(p)
    const m = p.clone().add(q).multiplyScalar(0.5)
    const rise = Math.asin(d.y / d.length())
    parts.push(P.box(d.length() + 0.02, 0.025, 0.025, FRAME, { at: [m.x, m.y, m.z], rot: [0, turn, rise], order: 'YXZ' }))
    // (Thinner than the string it hangs from, so the string shows in front of it and the two don't flicker.)
    parts.push(P.prism([[-0.19, 0], [0.19, 0], [0, -0.46]], 0.01, CLOTH[(i + from) % CLOTH.length], { at: [m.x, m.y, m.z], rot: [(i % 3) * 0.12 - 0.12, turn, rise], order: 'YXZ' }))
  }
  return parts
}

/** A stack of `n` painted tyres round the origin; `i` picks its colors. */
export const tyreStack = (n: number, i: number) => Array.from({ length: n }, (_, k) => P.torus(0.3, 0.145, (k + i) % 2 ? CREAM : ['#A83A36', '#C2507F'][i % 2], { at: [k % 2 ? 0.03 : -0.02, 0.13 + k * 0.27, 0], rot: [Math.PI / 2, 0, 0] }))

/** One straw bale, tied twice, its middle at (x, y, 0). */
const bale = (y: number, x = 0, turn = 0) => [
  P.box(1.25, 0.55, 0.65, THATCH, { at: [x, y, 0], rot: [0, turn, 0] }),
  ...[-0.32, 0.32].map((k) => P.box(0.05, 0.57, 0.67, FRAME, { at: [x + k * Math.cos(turn), y, -k * Math.sin(turn)], rot: [0, turn, 0] })),
]
/** Two bales side by side and one on top. */
export const strawBales = () => [...bale(0.26, -0.68), ...bale(0.26, 0.68), ...bale(0.8, 0.05, 0.12)]
