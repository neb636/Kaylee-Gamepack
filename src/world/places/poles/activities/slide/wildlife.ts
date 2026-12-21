// Small features stay in the same merged mesh as their host. Only the ink eyes blink separately.
import { CatmullRomCurve3, Group, TubeGeometry, Vector3 } from 'three'
import { InkLids } from '../../../../engine3d/characters/inkLids'
import type { Bag } from '../../../../engine3d/dispose'
import { bake, merge, P, sculpt, solid, solidMix, type V3 } from '../../../../engine3d/geo'

export const sides = [-1, 1]
export const ink = '#281F32'
export const oval = (c: string, at: V3, scale: V3, rot?: V3, seg = 14) => P.sphere(1, c, { at, scale, rot }, seg)

export function stroke(points: V3[], width: number, color = ink) {
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)))
  return bake(new TubeGeometry(curve, 10, width, 6), color, {}, true)
}

// Shallow ink ovals follow the turn of the face. Keep both reflections under the same blink mask.
export function polarEyes(parent: Group, bag: Bag, x: number, y: number, z: number, r: number, yaw: number) {
  const pair = solid(
    merge(
      sides.flatMap((s) => {
        const turn = s * yaw
        const dot = (u: number, v: number, size: number) =>
          oval(
            '#FFFFFF',
            [
              s * x + r * (u * Math.cos(turn) + 0.31 * Math.sin(turn)),
              y + v * r,
              z + r * (0.31 * Math.cos(turn) - u * Math.sin(turn)),
            ],
            [size * r, size * r, 0.1 * r],
            [0, turn, 0],
            8,
          )
        return [
          oval(ink, [s * x, y, z], [r, r * 1.08, r * 0.36], [0, turn, 0], 18),
          dot(-0.27, 0.34, 0.26),
          dot(0.32, -0.36, 0.12),
        ]
      }),
    ),
    bag,
    false,
  )
  const lids = new InkLids(r, x, y)
  lids.cover(pair, bag)
  parent.add(pair)
  return lids
}

type SealKind = 'weddell' | 'elephant' | 'leopard'
const coats = {
  weddell: ['#A7B6CD', '#F5F6FF', '#7787A6'],
  elephant: ['#BC8B69', '#FFE1BC', '#906044'],
  leopard: ['#7086A5', '#E6F4FF', '#394760'],
}

// Head in cheek-radius units. Its parent is the seal's existing shoulder or barrel-roll pivot.
export function sealHead(parent: Group, bag: Bag, kind: SealKind, at: V3, radius: number) {
  const [coat, cream, shade] = coats[kind]
  const big = kind === 'elephant'
  const head = new Group()
  head.position.set(...at)
  head.scale.setScalar(radius)
  parent.add(head)
  const main = [oval(coat, [0, 0, 0], [1, 0.91, 1], undefined, 28), oval(cream, [0, -0.32, 0.69], [0.76, 0.48, 0.43])]
  const detail = []
  for (const s of sides) {
    main.push(oval(cream, [s * 0.22, -0.22, 0.94], [0.36, 0.27, 0.25]))
    detail.push(
      oval('#F2989D', [s * 0.67, -0.12, 0.735], [0.155, 0.075, 0.03], [0, s * 0.75, 0]),
      oval(shade, [s * 0.43, 0.45, 0.783], [0.135, 0.045, 0.035], [-0.5, s * 0.48, -s * 0.15]),
    )
    for (const [x, y] of [
      [0.28, -0.22],
      [0.39, -0.26],
      [0.3, -0.33],
    ]) {
      detail.push(
        P.sphere(
          0.024,
          shade,
          { at: [s * x, y, 0.94 + 0.25 * Math.sqrt(1 - ((x - 0.22) / 0.36) ** 2 - ((y + 0.22) / 0.27) ** 2)] },
          8,
        ),
      )
    }
    if (!big) {
      detail.push(
        stroke(
          [
            [0, -0.24, 1.145],
            [s * 0.135, -0.34, 1.16],
            [s * 0.245, -0.29, 1.185],
          ],
          0.022,
        ),
      )
      for (const d of [0, 1])
        detail.push(
          stroke(
            [
              [s * 0.46, -0.25 - d * 0.08, 1.1],
              [s * 0.68, -0.21 - d * 0.12, 1.04],
              [s * 0.88, -0.2 - d * 0.16, 0.94],
            ],
            0.012,
            shade,
          ),
        )
    }
  }
  if (big) {
    main.push(
      sculpt('#A66F50', 20, (p) => {
        p.set(p.x * 0.295 * (1 - 0.16 * p.y), p.y * 0.5 - 0.26, 1.14 + 0.29 * p.z - 0.15 * p.y)
      }),
    )
    for (const s of sides)
      detail.push(oval('#573B37', [s * 0.123, -0.55, 1.433], [0.071, 0.096, 0.035], [0, s * 0.32, -s * 0.25]))
  } else {
    main.push(sculpt(ink, 16, (p) => p.set(p.x * 0.174 * (1 + 0.32 * p.y), p.y * 0.116 - 0.095, 1.16 + p.z * 0.105)))
    detail.push(
      oval('#A297A7', [-0.047, -0.05, 1.25], [0.05, 0.021, 0.012]),
      stroke(
        [
          [0, -0.15, 1.18],
          [0, -0.21, 1.146],
          [0, -0.26, 1.145],
        ],
        0.022,
      ),
    )
  }
  head.add(solidMix(main, detail, bag))
  return polarEyes(head, bag, 0.45, 0.156, 0.884, big ? 0.155 : 0.177, 0.48)
}

// Taper towards the paired hind flippers. Spot centres follow the same surface as the back.
export function sealBody(kind: SealKind, bag: Bag) {
  const [coat, cream, shade] = coats[kind]
  const width = kind === 'elephant' ? 1.22 : 1.08
  const shape = (x: number, y: number, z: number): V3 => [
    width * x * (1 + 0.31 * z),
    0.81 + 0.82 * y * (1 + 0.2 * z) + 0.24 * z,
    2.25 * z - 0.5,
  ]
  const main = [
    sculpt(coat, 24, (p) => p.set(...shape(p.x, p.y, p.z))),
    oval(cream, [0, 0.48, -0.14], [width * 0.89, 0.57, 1.84]),
  ]
  const spots = []
  for (const s of sides) {
    main.push(oval(shade, [s * 0.31, 0.42, -2.84], [0.32, 0.135, 0.73], [0, s * 0.46, 0]))
    if (kind !== 'leopard') main.push(oval(shade, [s * 1.02, 0.28, 0.48], [0.39, 0.19, 0.86], [0, s * 0.85, s * -0.24]))
    if (kind === 'elephant') continue
    for (let i = 0; i < 12; i++) {
      const z = -0.82 + 0.117 * i
      const a = (i * 0.87 + s * 0.2) % 1.56
      const r = Math.sqrt(1 - z * z)
      const size = 0.085 + (i % 3) * 0.025
      spots.push(
        oval(shade, shape(s * r * Math.sin(a), r * Math.cos(a), z), [size, 0.034, size * 1.28], [-z * 0.5, 0, -s * a], 10),
      )
    }
  }
  return solidMix(main, spots, bag)
}
