// Festival props. A blossom marks a spring drum. A gold flash on the red practice seal
// shows exactly where the wood will split. Each model merges once for the instance pool.
import type { BufferGeometry } from 'three'
import { merge, P, type V3 } from '../../../../engine3d/geo'

const GOLD = '#FFBE38'
const LIGHT = '#FFF3A2'
const LACQUER = '#CE2444'
const DARK = '#792544'
const MINT = '#52D0AB'
const JADE = '#137477'
const CREAM = '#FFF3CD'
const UP: V3 = [Math.PI / 2, 0, 0]

export function bamboo() {
  const parts: BufferGeometry[] = []
  // Hollow cut ends at different heights, with a pale ridge and a shadow under each node.
  for (let i = -2; i <= 2; i++) {
    const h = [1.48, 1.89, 1.73, 2.04, 1.57][i + 2]
    const stalk: BufferGeometry[] = [
      P.cyl(0.115, 0.128, h, ['#66BD65', '#369C60', '#97D35C', '#41AE72', '#78C854'][i + 2], { at: [0, h / 2, 0] }, 12),
      P.cyl(0.117, 0.122, 0.045, '#FFE097', { at: [0, h, 0] }, 12),
      P.cyl(0.079, 0.079, 0.015, '#49713C', { at: [0, h + 0.019, 0] }, 12),
      P.box(0.028, h - 0.11, 0.015, '#CBED83', { at: [-0.046, h / 2, 0.11] }),
    ]
    for (let y = 0.22 + (i % 2) * 0.12; y < h - 0.14; y += 0.54) {
      stalk.push(P.cyl(0.132, 0.122, 0.073, '#287351', { at: [0, y, 0] }, 12),
        P.cyl(0.126, 0.135, 0.036, '#CEF180', { at: [0, y + 0.034, 0] }, 12))
    }
    parts.push(merge(stalk).rotateX(-0.12).rotateZ(-i * 0.06).translate(i * 0.18, 0, Math.abs(i) === 1 ? -0.12 : 0.055))
  }
  // A wide band of silk, gold piping and the two loops of a bow.
  for (const [y, r, c] of [[0.74, 0.045, GOLD], [0.83, 0.105, LACQUER], [0.92, 0.045, GOLD]] as const) {
    parts.push(P.torus(0.525, r, c, { at: [0, y, -0.09], rot: UP, scale: [1, 0.57, 1] }))
  }
  for (const s of [-1, 1]) {
    parts.push(
      P.torus(0.11, 0.042, '#FF4753', { at: [s * 0.15, 0.88, 0.265], scale: [1.42, 0.77, 1], rot: [0, 0, s * 0.4] }),
      P.prism([[-0.06, 0], [0.06, 0], [0.08, -0.34], [0, -0.28], [-0.08, -0.34]], 0.025, LACQUER, { at: [s * 0.045, 0.82, 0.255], rot: [0, 0, s * 0.47] }),
    )
    for (let i = 0; i < 3; i++) {
      parts.push(P.prism([[0, 0], [-0.053, 0.18], [-0.038, 0.28], [0.02, 0.41], [0.055, 0.17]], 0.018,
        ['#238558', '#9BD748', '#46C06A'][i], { at: [s * 0.4, s === 1 ? 1.57 : 1.3, -0.065], rot: [-0.23, 0, -s * (0.55 + i * 0.71)] }))
    }
  }
  parts.push(P.sphere(0.093, GOLD, { at: [0, 0.85, 0.31] }, 10))
  return merge(parts)
}

export function drum() {
  const parts = [
    P.cyl(0.69, 0.61, 0.25, DARK, { at: [0, 0.165, 0] }, 24),
    P.cyl(0.66, 0.7, 0.23, LACQUER, { at: [0, 0.36, 0] }, 24),
    P.torus(0.62, 0.053, GOLD, { at: [0, 0.1, 0], rot: UP }),
    P.torus(0.69, 0.044, MINT, { at: [0, 0.25, 0], rot: UP }),
    P.cyl(0.74, 0.7, 0.09, GOLD, { at: [0, 0.46, 0] }, 32),
    P.cyl(0.67, 0.67, 0.052, CREAM, { at: [0, 0.515, 0] }, 32),
    P.torus(0.69, 0.024, LIGHT, { at: [0, 0.52, 0], rot: UP }),
    P.torus(0.56, 0.014, LACQUER, { at: [0, 0.541, 0], rot: UP }),
    P.cyl(0.124, 0.129, 0.038, GOLD, { at: [0, 0.564, 0] }, 16),
    P.cyl(0.068, 0.073, 0.02, LIGHT, { at: [0, 0.583, 0] }, 12),
  ]
  for (let i = 0; i < 5; i++) {
    const a = i * 2 * Math.PI / 5
    const petal = (r: number, size: number, y: number, c: string) => P.sphere(size, c, { at: [r * Math.sin(a), y, r * Math.cos(a)], rot: [0, a, 0], scale: [0.84, 0.09, 1.22] }, 10)
    parts.push(petal(0.26, 0.202, 0.546, '#F34375'), petal(0.29, 0.145, 0.556, '#FF99B8'))
  }
  for (let i = 0; i < 16; i++) {
    const a = i * Math.PI / 8
    parts.push(P.sphere(0.046, LIGHT, { at: [Math.cos(a) * 0.687, 0.35, Math.sin(a) * 0.687] }, 7))
  }
  return merge(parts)
}

/** Two matching halves. These are the pieces that actually peel away from the palm strike. */
export function gateHalf(side: number) {
  const x = side * 0.676
  const parts = [
    P.cyl(0.074, 0.09, 1.96, JADE, { at: [x, 0.98, 0] }, 12),
    P.cyl(0.12, 0.13, 0.23, DARK, { at: [x, 0.125, 0] }, 10),
    P.cyl(0.104, 0.116, 0.11, GOLD, { at: [x, 1.9, 0] }, 10),
    P.sphere(0.105, LACQUER, { at: [x, 2.02, 0] }, 12),
  ]
  for (const y of [0.23, 0.35, 1.7, 1.8]) parts.push(P.cyl(0.098, 0.098, 0.052, GOLD, { at: [x, y, 0] }, 10))
  for (let k = 0; k < 4; k++) {
    const y = 0.49 + k * 0.378
    const seam = k % 2 ? -0.048 : 0.048
    const edge = side * 0.636
    const plank = (inset: number, z: number, color: string) =>
      P.prism([[edge, -0.18], [seam + inset, -0.18], [-seam + inset, 0.025], [seam + inset, 0.18], [edge, 0.18]],
        0.09, color, { at: [0, y, z] })
    parts.push(plank(0, 0, DARK), plank(side * 0.02, 0.014, k % 2 ? '#EE9356' : '#FFB764'))
    parts.push(P.box(0.59, 0.027, 0.01, '#FFDC8A', { at: [side * 0.333, y + 0.14, 0.065] }),
      P.sphere(0.033, DARK, { at: [side * 0.55, y, 0.068] }, 8))
  }
  // Half of a lacquer seal with a gold lightning-shaped cut straight through the center.
  for (const [r, depth, c] of [[0.513, 0.08, DARK], [0.478, 0.101, GOLD], [0.426, 0.121, LACQUER]] as const) {
    const pts: [number, number][] = []
    for (let i = 0; i <= 18; i++) pts.push([side * r * Math.sin(i * Math.PI / 18), r * Math.cos(i * Math.PI / 18)])
    parts.push(P.prism(pts, 0.028, c, { at: [0, 1.055, depth] }))
  }
  parts.push(P.prism([[0, 0.42], [side * 0.18, -0.044], [side * 0.07, -0.02], [0, -0.42]], 0.025, LIGHT, { at: [0, 1.055, 0.151] }))
  for (const y of [0.946, 1.16]) {
    parts.push(P.sphere(0.064, '#FFB254', { at: [side * 0.269, y, 0.14], scale: [1.06, 0.48, 0.27], rot: [0, 0, side * (y < 1 ? -0.5 : 0.5)] }, 8))
  }
  return merge(parts)
}

/** The upright drums are for weaving around. A painted lion-dance mask, a fringed skirt
 *  and little turned feet distinguish them from the flat blossom drums. */
export function lionDrum() {
  const parts = [
    P.rbox(1.3, 0.15, 0.87, 0.06, DARK, { at: [0, 0.55, 0] }),
    P.box(1.26, 0.05, 0.88, GOLD, { at: [0, 0.58, 0] }),
    P.cyl(0.615, 0.615, 0.88, LACQUER, { at: [0, 1.18, 0], rot: UP }, 28),
    P.cyl(0.58, 0.58, 0.07, '#FE5451', { at: [0, 1.18, 0.46], rot: UP }, 28),
    P.torus(0.592, 0.047, GOLD, { at: [0, 1.18, 0.456] }),
    P.sphere(0.168, DARK, { at: [0, 1, 0.501], scale: [1.48, 0.7, 0.13] }, 14),
    P.sphere(0.13, JADE, { at: [0, 1.15, 0.6], scale: [1.3, 0.72, 0.58] }, 14),
    P.sphere(0.112, GOLD, { at: [0, 1.61, 0.54] }, 12),
    P.sphere(0.068, MINT, { at: [0, 1.63, 0.623] }, 12),
    P.sphere(0.132, '#FF8799', { at: [0, 1.84, 0.29] }, 14),
  ]
  for (let i = -2; i <= 2; i++) {
    parts.push(P.sphere(0.098, CREAM, { at: [i * 0.145, 0.87 + i * i * 0.038, 0.526], scale: [1, 0.74, 0.53] }, 10))
    parts.push(P.prism([[-0.114, 0], [0.114, 0], [0.107, -0.17], [0, -0.24], [-0.107, -0.17]], 0.06,
      i % 2 ? '#F56D54' : LACQUER, { at: [i * 0.24, 0.49, 0.41] }))
  }
  for (const side of [-1, 1]) {
    for (const z of [-0.32, 0.32]) {
      const x = side * 0.49
      parts.push(P.cyl(0.082, 0.099, 0.51, JADE, { at: [x, 0.27, z] }, 10),
        P.cyl(0.116, 0.12, 0.1, GOLD, { at: [x, 0.07, z] }, 10))
    }
    const x = side * 0.244
    parts.push(
      P.sphere(0.21, LACQUER, { at: [side * 0.493, 1.57, 0.24], scale: [0.78, 1, 0.45], rot: [0, 0, -side * 0.54] }, 12),
      P.sphere(0.13, GOLD, { at: [side * 0.493, 1.57, 0.285], scale: [0.75, 1, 0.5], rot: [0, 0, -side * 0.54] }, 10),
      P.sphere(0.21, CREAM, { at: [x, 1.315, 0.525], scale: [1, 1, 0.36] }, 16),
      P.sphere(0.14, DARK, { at: [x * 0.92, 1.31, 0.58], scale: [1, 1, 0.38] }, 16),
      P.sphere(0.055, '#FFFFFF', { at: [x * 0.92 - 0.036, 1.363, 0.622] }, 10),
      P.sphere(0.18, MINT, { at: [x * 1.22, 1.523, 0.544], scale: [1, 0.41, 0.45], rot: [0, 0, -side * 0.22] }, 12),
      P.sphere(0.097, CREAM, { at: [side * 0.121, 1.06, 0.54], scale: [1.75, 0.74, 0.76] }, 12),
    )
  }
  return merge(parts)
}
