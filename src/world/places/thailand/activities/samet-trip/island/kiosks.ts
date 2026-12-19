// Open counters, facing local +Z. Each beach has a different trade, drawn on its sign.
import { Color, type BufferGeometry } from 'three'
import { merge, P } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'

const cream = '#FFF6DA'
const teak = '#9A593C'
const honey = '#E8A461'
const stripes = { snorkel: '#1CB9C4', tickets: '#188DA9', fruit: '#F17D66', cafe: '#F45481' }
export type Sign = keyof typeof stripes

// Headroom under the lamps, including for the tall glass with its straw.
export const canopyLift = (sign: Sign) => sign === 'cafe' ? 0.58 : 0.26

function ring() {
  const parts = [P.torus(0.31, 0.092, '#FF504F')]
  for (let k = 0; k < 4; k++)
    parts.push(P.torus(0.31, 0.097, cream, {}, 0.52).rotateZ(k * Math.PI / 2 - 0.26))
  return merge(parts)
}

// A tiny ferry on a perforated ticket.
function ticket() {
  const parts = [
    P.rbox(1.66, 0.8, 0.12, 0.06, '#15537F'),
    P.box(1.54, 0.68, 0.06, '#FFDB6C', { at: [0, 0, 0.08] }),
    P.prism([[-0.47, -0.02], [0.42, -0.02], [0.26, -0.23], [-0.33, -0.23]], 0.05, '#147B9B', { at: [-0.12, 0, 0.14] }),
    P.box(0.57, 0.21, 0.05, cream, { at: [-0.15, 0.09, 0.14] }),
    P.box(0.7, 0.065, 0.05, '#F3574C', { at: [-0.15, 0.21, 0.14] }),
  ]
  for (const x of [-0.33, -0.15, 0.03]) parts.push(P.box(0.11, 0.12, 0.04, '#15537F', { at: [x, 0.09, 0.17] }))
  for (let i = -2; i <= 2; i++) parts.push(P.box(0.034, 0.084, 0.04, teak, { at: [0.43, i * 0.139, 0.11] }))
  return merge(parts).rotateZ(0.07)
}

function mask() {
  const parts = [
    P.rbox(1.17, 0.62, 0.2, 0.1, '#143D65'),
    P.rbox(1.1, 0.55, 0.14, 0.07, '#29E9D8', { at: [0, 0, 0.08] }),
    P.cyl(0.06, 0.067, 0.84, '#FFC42F', { at: [0.72, 0.08, 0], rot: [0, 0, -0.14] }),
    P.cyl(0.08, 0.08, 0.16, '#FC5643', { at: [0.78, 0.47, 0], rot: [0, 0, -0.14] }),
    P.rbox(0.3, 0.13, 0.13, 0.06, '#143D65', { at: [0.58, -0.3, 0] }),
  ]
  for (const side of [-1, 1]) {
    parts.push(P.rbox(0.41, 0.39, 0.1, 0.05, '#1674A8', { at: [side * 0.248, 0, 0.14] }),
      P.box(0.067, 0.29, 0.02, '#A3F5FF', { at: [side * 0.248, 0, 0.194], rot: [0, 0, -0.53] }))
  }
  return merge(parts)
}

function emblem(sign: Sign) {
  if (sign === 'tickets') return ticket()
  if (sign === 'snorkel') return mask()
  if (sign === 'cafe') return drink('coffee').translate(0, -0.28, 0)
  const parts = [P.cyl(0.38, 0.38, 0.09, cream, { rot: [Math.PI / 2, 0, 0] }, 20)]
  for (let j = 0; j < 9; j++)
    parts.push(P.sphere(0.08, '#FFAC29', { at: [0, 0.2, 0.08], scale: [0.46, 1.48, 0.62] }, 8).rotateZ(j * Math.PI * 2 / 9))
  parts.push(P.sphere(0.15, '#FFD34E', { at: [0, 0, 0.1], scale: [1, 1, 0.6] }, 10))
  return merge(parts)
}

export type Drink = 'coffee' | 'juice'
/** Counter models doubled as the takeaway in her or Dad's hand, origin on the saucer. */
export function drink(kind: Drink) {
  const flat: [number, number, number] = [Math.PI / 2, 0, 0]
  if (kind === 'coffee') return merge([
    P.cyl(0.51, 0.38, 0.074, cream),
    P.torus(0.228, 0.065, '#FF7897', { at: [0.385, 0.333, 0], scale: [1, 0.82, 1] }),
    P.cyl(0.41, 0.295, 0.51, '#FF648B', { at: [0, 0.295, 0] }),
    P.torus(0.385, 0.044, cream, { at: [0, 0.55, 0], rot: flat }),
    P.cyl(0.357, 0.35, 0.04, '#703B2C', { at: [0, 0.536, 0] }),
    ...[-1, 1].map(side => P.sphere(0.112, cream, { at: [side * 0.09, 0.559, 0], scale: [0.91, 0.1, 1.6] }, 10).rotateY(-side * 0.59)),
  ])
  return merge([
    P.cyl(0.322, 0.235, 0.71, '#FFAD16', { at: [0, 0.36, 0] }),
    P.cyl(0.291, 0.27, 0.14, '#FF7437', { at: [0, 0.39, 0] }),
    P.cyl(0.34, 0.34, 0.065, cream, { at: [0, 0.72, 0] }),
    P.cyl(0.036, 0.036, 0.52, '#F83766', { at: [-0.13, 0.95, 0], rot: [0, 0, 0.21] }, 9),
    P.cyl(0.22, 0.22, 0.082, '#FF7636', { at: [0.211, 0.75, 0.17], rot: flat }),
    P.cyl(0.176, 0.176, 0.09, '#FFE979', { at: [0.211, 0.75, 0.17], rot: flat }),
    P.sphere(0.129, '#66C558', { at: [0.26, 0.94, 0], scale: [1.45, 0.65, 0.55], rot: [0, 0, 0.77] }, 9),
  ])
}

/** Overlapping rows of tiles, with the lower edge lifted to catch the sun. */
function gable(w: number, d: number, roof: string, sign: Sign, distant = false) {
  const span = w / 2 + 0.34
  const run = Math.hypot(span, 1.06)
  const pitch = Math.atan2(1.06, span)
  const straw = sign === 'fruit' || sign === 'cafe'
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
    if (side > 0 && !distant) parts.push(emblem(sign).translate(0, 2.73, z + 0.18))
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
  const lift = canopyLift(sign)
  const accent = stripes[sign]
  const front = d / 2
  const parts = [
    // A low wraparound counter, open above the rail. Keep the base deep enough for sloping sand.
    P.box(w, 0.78, d, teak, { at: [0, -0.23, 0] }),
    P.box(w, 0.77, d, wall, { at: [0, 0.505, 0] }),
    P.box(w, 1.36 + lift, 0.13, wall, { at: [0, 1.54 + lift / 2, -front + 0.066] }),
    P.box(w + 0.1, 0.1, d + 0.1, accent, { at: [0, 0.18, 0] }),
    P.box(w + 0.12, 0.11, d + 0.12, honey, { at: [0, 0.84, 0] }),
    P.box(w + 0.16, 0.13, 0.82, teak, { at: [0, 0.86, front + 0.05] }),
    P.box(w + 0.2, 0.055, 0.87, honey, { at: [0, 0.947, front + 0.05] }),
    gable(w, d, roof, sign, distant).translate(0, lift, 0),
  ]
  for (const side of [-1, 1]) {
    for (const end of [-1, 1]) {
      const x = (w / 2 - 0.08) * side, z = (front - 0.08) * end
      parts.push(P.box(0.173, 2.18 + lift, 0.173, cream, { at: [x, 1.22 + lift / 2, z] }),
        P.box(0.21, 0.15, 0.21, accent, { at: [x, 1.08, z] }))
    }
    if (!distant) {
      for (let j = 1; j < 10; j++) parts.push(P.box(0.04, 0.58, 0.03, cream, { at: [w * (j / 10 - 0.5), 0.501, side * front] }))
      for (let j = 1; j < 6; j++) parts.push(P.box(0.03, 0.58, 0.04, cream, { at: [side * w / 2, 0.501, d * (j / 6 - 0.5)] }))
    }
  }
  if (!distant && sign === 'tickets') {
    // Ring buoys at each end, an island chart and two stacks of striped ferry tickets.
    for (const side of [-1, 1]) {
      parts.push(ring().translate(side * (w / 2 - 0.51), 1.48, front),
        P.box(0.04, 0.38 + lift, 0.04, teak, { at: [side * (w / 2 - 0.51), 2.01 + lift / 2, front] }))
      for (let i = 0; i < 3; i++) parts.push(P.box(0.48, 0.054, 0.29, i === 1 ? cream : side > 0 ? PAL.pink : PAL.gold,
        { at: [side * 0.85, 1.01 + i * 0.054, front + 0.22], rot: [0, i * side * 0.09, 0] }))
    }
    parts.push(P.box(1.65, 1.13, 0.09, cream, { at: [0, 1.56, -front + 0.18] }),
      P.box(1.51, 1, 0.045, '#58D8EB', { at: [0, 1.56, -front + 0.24] }),
      P.prism([[-0.61, 0.24], [-0.44, 0.4], [0.52, 0.33], [-0.05, 0.12], [-0.39, -0.44], [-0.48, -0.18]], 0.04, '#82C751', { at: [0, 1.56, -front + 0.28] }),
      ticket().scale(0.6, 0.6, 0.6).translate(0, 1.27, front + 0.28))
  }
  if (!distant && sign === 'snorkel') {
    // Rental masks and pairs of long swim fins hung from a rail.
    parts.push(P.box(w - 0.15, 0.074, 0.074, teak, { at: [0, 2, front - 0.16] }))
    for (const side of [-1, 1]) {
      parts.push(mask().scale(0.83, 0.83, 0.83).translate(side * 0.78, 1.27, front + 0.19))
      for (const x of [1.47, 1.85]) {
        const c = side > 0 ? '#FFCF34' : '#FF6686'
        parts.push(P.prism([[-0.18, -0.46], [0, -0.4], [0.18, -0.46], [0.12, 0.42], [-0.12, 0.42]], 0.085, c, { at: [x * side, 1.55, front - 0.16] }),
          P.rbox(0.18, 0.32, 0.095, 0.046, '#214764', { at: [x * side, 1.81, front - 0.12] }))
      }
    }
  }
  if (!distant && sign === 'cafe') {
    // Beans in the grinder and oranges in a crate, one station behind each sample drink.
    parts.push(P.rbox(1, 0.73, 0.55, 0.08, '#2B999D', { at: [-1.47, 1.23, front - 1.1] }),
      P.box(0.84, 0.38, 0.09, '#453445', { at: [-1.47, 1.14, front - 0.81] }),
      P.cyl(0.21, 0.15, 0.31, '#814833', { at: [-1.66, 1.74, front - 1.1] }),
      P.cyl(0.24, 0.24, 0.07, cream, { at: [-1.66, 1.91, front - 1.1] }),
      P.box(1.03, 0.28, 0.69, honey, { at: [1.5, 1.01, front - 1.03] }))
    for (const x of [-1.7, -1.25]) parts.push(P.cyl(0.055, 0.055, 0.16, '#BEE0E7', { at: [x, 1.29, front - 0.73] }))
    for (let i = 0; i < 5; i++) parts.push(P.sphere(0.18, i % 2 ? '#FFAA39' : '#FF7A23',
      { at: [1.5 + (i - 2) * 0.174, i % 2 ? 1.45 : 1.18, front - 1.03] }, 9))
  }
  if (!distant && sign === 'fruit') {
    for (let j = -1; j <= 1; j++) {
      parts.push(P.cyl(0.37, 0.27, 0.19, '#ECB060', { at: [j, 1.06, front + 0.04] }, 10))
      for (let k = 0; k < 4; k++)
        parts.push(P.sphere(0.136, ['#FFC641', '#FF6746', '#9ACE51'][j + 1], { at: [j + (k < 3 ? k - 1 : 0.1) * 0.19, k === 3 ? 1.36 : 1.195, front + 0.05] }, 8))
    }
  }
  // Short canvas sunshade so a visitor looking down can still see the counter.
  const stripe = (w + 0.56) / 11
  for (let k = 0; k < 11; k++) {
    const x = (k - 5) * stripe
    const col = k % 2 ? cream : accent
    parts.push(P.box(stripe, 0.065, 0.88, col, { at: [x, 2.18 + lift, front + 0.4], rot: [0.14, 0, 0] }),
      P.prism([[-stripe / 2, 0], [stripe / 2, 0], [stripe / 2, -0.072], [0.34 * stripe, -0.132], [0, -0.16], [-0.34 * stripe, -0.132], [-stripe / 2, -0.072]], 0.047, col, { at: [x, 2.132 + lift, front + 0.826] }))
  }
  return merge(parts)
}
