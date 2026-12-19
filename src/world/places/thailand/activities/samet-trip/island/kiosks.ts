// Beach kiosks are little dollhouses. Build in the shop's own frame (+z is the serving hatch),
// then turn the whole thing once. The eaves, counter and lights share the shop's collision bounds.
import { Color, type BufferGeometry } from 'three'
import { merge, P, tint } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'

const cream = '#FFF6DA'
const teak = '#9A593C'
const honey = '#E8A461'
const stripes = { shell: '#EC5269', ring: '#27B6BE', star: '#F5A543', sun: '#F17D66' }
export type Sign = 'shell' | 'ring' | 'star' | 'sun'

function emblem(sign: Sign) {
  const parts = [P.cyl(0.34, 0.34, 0.09, cream, { rot: [Math.PI / 2, 0, 0] }, 20)]
  if (sign === 'ring') {
    parts.push(P.torus(0.2, 0.066, '#F45354', { at: [0, 0, 0.08] }))
    for (const a of [0, Math.PI / 2, Math.PI, 1.5 * Math.PI])
      parts.push(P.box(0.09, 0.14, 0.13, '#FFFFFF', { at: [0, 0.2, 0.08] }).rotateZ(a))
  } else if (sign === 'shell') {
    for (let j = -2; j <= 2; j++)
      parts.push(P.sphere(0.1, j % 2 ? '#FF9C8C' : '#FF6883', { at: [0, 0.21, 0], scale: [0.89, 2.22, 0.7] }, 8)
        .rotateZ(j * 0.49).translate(0, -0.16, 0.08))
    parts.push(P.sphere(0.085, '#FFF5F6', { at: [0, -0.15, 0.14] }, 8))
  } else {
    const n = sign === 'sun' ? 9 : 5
    for (let j = 0; j < n; j++)
      parts.push(P.sphere(0.08, n === 5 ? '#FF794B' : '#FFAC29', { at: [0, 0.14, 0.08], scale: [n === 5 ? 1 : 0.46, 1.85, 0.62] }, 8).rotateZ(j * Math.PI * 2 / n))
    parts.push(P.sphere(0.135, n === 5 ? '#FF8959' : '#FFD34E', { at: [0, 0, 0.1], scale: [1, 1, 0.6] }, 10))
  }
  return merge(parts)
}

// A double casement, half-open shutters, a box of flowers. The side a player sees first
// depends on which way she comes up the road.
function windowBox(accent: string, distant: boolean) {
  const parts = [
    P.box(1.36, 1.14, 0.09, cream),
    P.box(1.19, 0.99, 0.04, '#599CAA', { at: [0, 0, 0.058] }),
    P.box(0.065, 1, 0.05, cream, { at: [0, 0, 0.087] }),
    P.box(1.2, 0.055, 0.05, cream, { at: [0, 0.19, 0.087] }),
    P.box(1.56, 0.11, 0.19, honey, { at: [0, 0.59, 0.04] }),
  ]
  for (const side of [-1, 1]) {
    parts.push(P.box(0.44, 1.03, 0.07, accent, { at: [side * 0.9, 0, 0.06] }))
    for (let j = 0; j < 5; j++)
      parts.push(P.box(0.37, 0.134, 0.06, new Color(accent).lerp(new Color('white'), 0.2),
        { at: [side * 0.9, j * 0.18 - 0.36, 0.1], rot: [0.38, 0, 0] }))
    parts.push(P.prism([[-0.26, -0.44], [0.21, 0.12], [0.07, 0.12], [-0.26, -0.26]], 0.006, '#9FE2E3', { at: [0.31 * side, 0, 0.081] }))
  }
  parts.push(P.box(1.44, 0.23, 0.23, teak, { at: [0, -0.56, 0.08] }),
    P.box(1.52, 0.07, 0.26, honey, { at: [0, -0.49, 0.08] }))
  if (distant) {
    parts.push(P.box(1.38, 0.17, 0.21, '#FF7996', { at: [0, -0.36, 0.14] }))
    return merge(parts)
  }
  for (let j = 0; j < 9; j++) {
    const x = (j - 4) * 0.15
    const y = -0.4 + Math.cos(j * 1.5) * 0.057
    parts.push(P.sphere(0.12, j % 2 ? '#419C63' : '#78C657', { at: [x, y, 0.14], scale: [1.3, 0.97, 0.83] }, 6))
    for (let k = 0; k < 3; k++) {
      const a = (j + k) * 2.094
      parts.push(P.sphere(0.056, ['#FF497C', '#FFBCCD', '#FFDA66'][j % 3],
        { at: [x + 0.05 * Math.cos(a), y + 0.06 + 0.05 * Math.sin(a), 0.21] }, 5))
    }
  }
  return merge(parts)
}

/** Overlapping rows of tiles, with the lower edge lifted to catch the sun. */
function gable(w: number, d: number, roof: string, sign: Sign, distant = false) {
  const span = w / 2 + 0.34
  const run = Math.hypot(span, 1.06)
  const pitch = Math.atan2(1.06, span)
  const straw = sign === 'sun'
  const ridge = straw ? '#AF6439' : new Color(roof).multiplyScalar(0.74)
  const parts = [
    P.prism([[-span, 0], [span, 0], [0, 1.06]], d + 0.24, honey, { at: [0, 2.2, 0] }),
    P.box(2 * span, 0.13, d + 0.46, cream, { at: [0, 2.24, 0] }),
    P.cyl(0.11, 0.11, d + 0.78, ridge, { at: [0, 3.29, 0], rot: [Math.PI / 2, 0, 0] }, 10),
  ]
  for (const side of [-1, 1]) {
    const z = side * (d / 2 + 0.15)
    for (let j = 0; j < 4; j++)
      parts.push(P.box(span * (1.57 - 0.37 * j), 0.177, 0.08, j % 2 ? '#F6BC76' : '#F0AF69', { at: [0, 2.41 + j * 0.19, z] }))
    if (!distant) parts.push(emblem(sign).rotateY(side < 0 ? Math.PI : 0).translate(0, 2.68, z + side * 0.055))
    const slope: BufferGeometry[] = [P.box(run, 0.1, d + 0.67, ridge, { at: [run / 2, -0.005, 0] })]
    for (const end of [-1, 1])
      slope.push(P.box(run + 0.08, 0.17, 0.11, cream, { at: [run / 2, -0.03, end * (d / 2 + 0.31)] }))
    if (distant) slope.push(P.box(run, 0.08, d + 0.62, roof, { at: [run / 2, 0.073, 0] }))
    const rows = distant ? 0 : straw ? 6 : 5
    const count = straw ? 20 : 10
    const tile = (d + 0.62) / count
    for (let j = 0; j < rows; j++) {
      const overlap = j % 2 === 1
      for (let k = 0; k < count + Number(overlap); k++) {
        const edge = overlap && (k === 0 || k === count)
        const center = k - count / 2 + (overlap ? (edge ? (k ? -0.25 : 0.25) : 0) : 0.5)
        const col = new Color(roof).multiplyScalar(0.93 + 0.06 * ((k * 7 + j * 3) % 4))
        const len = run / rows + 0.046 + (straw ? 0.044 * Math.cos(k * 9 + j) : 0)
        const width = tile * (edge ? 0.5 : 1) - 0.008
        slope.push(P.box(len, 0.072, width, col, { at: [(j + 0.5) * run / rows, 0.073, center * tile], rot: [0, 0, 0.082] }))
      }
    }
    parts.push(merge(slope).rotateZ(-pitch).rotateY(side < 0 ? Math.PI : 0).translate(0, 3.26, 0))
  }
  return merge(parts)
}

export function kiosk(w: number, d: number, wall: string, roof: string, sign: Sign, distant = false) {
  const accent = stripes[sign]
  const front = d / 2
  const parts = [
    P.box(w - 0.06, 2.4, d - 0.06, new Color(wall).multiplyScalar(0.74), { at: [0, 1, 0] }),
    P.box(w, 0.4, d, teak, { at: [0, -0.07, 0] }),
    // Project past the corner posts (2 cm proud) so the trim never shares their faces.
    P.box(w + 0.1, 0.11, d + 0.1, honey, { at: [0, 0.14, 0] }),
    gable(w, d, roof, sign, distant),
  ]
  for (let j = 0; j < 9; j++) {
    const board = P.box(w, 0.22, d, wall, { at: [0, 0.3 + j * 0.224, 0] })
    const color = new Color(wall)
    parts.push(tint(board, (_, y) => color.clone().multiplyScalar(y > 0.3 + j * 0.224 ? 0.81 : 1)))
  }
  const casement = windowBox(accent, distant)
  for (const side of [-1, 1]) {
    for (const end of [-1, 1])
      parts.push(P.box(0.14, 2.18, 0.14, cream, { at: [(w / 2 - 0.05) * side, 1.22, (front - 0.05) * end] }))
    parts.push(casement.clone().rotateY(side * Math.PI / 2).translate(side * w / 2, 1.24, 0))
  }
  parts.push(casement.rotateY(Math.PI).translate(0, 1.21, -front))
  // Panelled teak door with a glass light and a little brass knob.
  const door = -w * 0.297
  parts.push(P.box(1.12, 1.88, 0.08, cream, { at: [door, 1.06, front + 0.02] }),
    P.box(0.93, 1.78, 0.07, teak, { at: [door, 1.05, front + 0.068] }),
    P.box(0.78, 0.68, 0.05, '#72BDD0', { at: [door, 1.45, front + 0.1] }),
    P.box(0.05, 0.7, 0.04, honey, { at: [door, 1.45, front + 0.125] }),
    P.box(0.8, 0.055, 0.04, honey, { at: [door, 1.45, front + 0.125] }))
  for (const x of [-0.2, 0.2]) parts.push(P.box(0.34, 0.69, 0.05, honey, { at: [door + x, 0.67, front + 0.11] }))
  parts.push(P.sphere(0.065, PAL.gold, { at: [door + 0.33, 0.94, front + 0.156] }, 8))
  // The serving hatch. Sun in front, deep shade behind the fruit.
  const hatch = w * 0.173
  const width = w * 0.52
  parts.push(P.box(width, 1.17, 0.08, cream, { at: [hatch, 1.39, front + 0.02] }),
    P.box(width - 0.16, 1.05, 0.08, '#6B4343', { at: [hatch, 1.39, front + 0.047] }),
    P.box(width + 0.12, 0.1, 0.31, honey, { at: [hatch, 0.88, front + 0.086] }),
    P.box(width, 0.09, 0.2, teak, { at: [hatch, 0.79, front + 0.09] }))
  for (let j = -1; j <= 1; j++) {
    const x = hatch + j * (width - 0.25) / 3
    parts.push(P.cyl(0.25, 0.184, 0.145, '#ECB060', { at: [x, 0.99, front + 0.13] }, 10))
    if (!distant) for (let k = 0; k < 4; k++)
      parts.push(P.sphere(0.098, ['#FFC641', '#FF6746', '#9ACE51'][j + 1], { at: [x + (k % 3 - 1) * 0.126 + (k === 3 ? 0.18 : 0), k === 3 ? 1.221 : 1.103, front + 0.162] }, 8))
  }
  // Sloping canvas, with a scallop at the foot of each stripe.
  const n = 11
  const stripe = (w + 0.56) / n
  for (let k = 0; k < n; k++) {
    const x = (k - 5) * stripe
    const col = k % 2 ? cream : accent
    parts.push(P.box(stripe, 0.055, 1.36, col, { at: [x, 2.05, front + 0.58], rot: [0.174, 0, 0] }),
      P.prism([[-stripe / 2, 0], [stripe / 2, 0], [stripe / 2, -0.072], [0.34 * stripe, -0.132], [0, -0.15], [-0.34 * stripe, -0.132], [-stripe / 2, -0.072]], 0.047, col, { at: [x, 1.958, front + 1.247] }))
  }
  return merge(parts)
}
