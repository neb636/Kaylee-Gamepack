// Repeated beach furniture and the jet ski stand. All fixed pieces merge into the existing
// scenery batches. Only the fabric canopies and the brass bell move independently.
import { BufferGeometry, Color, Float32BufferAttribute } from 'three'
import { bake, merge, P, type V3 } from '../../../../../engine3d/geo'
import { PAL } from '../../../../../engine3d/toon'

const ivory = '#FFF8E4'
const rope = '#FFD589'
const timber = '#B66C42'

/** A curved canvas panel with a scalloped edge. The piping follows the lower hem. */
function panel(col: string) {
  const positions: number[] = []
  const index: number[] = []
  const folds = 6
  const rows = [[0.03, 0.34], [0.49, 0.23], [0.97, 0.05], [1.52, -0.25], [1.55, -0.299], [1.55, -0.426], [1.55, -0.463]]
  for (let i = 0; i < rows.length; i++) {
    const [r, h] = rows[i]
    for (let j = 0; j <= folds; j++) {
      const a = (j / folds - 0.5) * Math.PI / 5
      const bow = Math.sin(j / folds * Math.PI)
      const y = h + (i < 4 ? 0.037 * r : i > 4 ? -0.115 : 0) * bow
      positions.push(r * Math.sin(a), y, r * Math.cos(a))
      if (!i || !j) continue
      const end = positions.length / 3 - 1
      const prev = end - (folds + 1)
      // Draw the underside too, for shots looking up the beach from the water.
      index.push(prev - 1, end - 1, end, end, prev, prev - 1, end, end - 1, prev - 1, prev - 1, prev, end)
    }
  }
  const geo = new BufferGeometry()
  geo.setAttribute('position', new Float32BufferAttribute(positions, 3))
  // Normals follow the outside of the fabric.
  geo.setIndex(index.filter((_, i) => i % 12 < 6))
  geo.computeVertexNormals()
  geo.setIndex(index)
  const g = bake(geo, col, {}, true)
  const edge = new Color(ivory)
  for (let j = 0; j <= folds; j++) {
    const last = g.attributes.color.count - j - 1
    g.attributes.color.setXYZ(last, edge.r, edge.g, edge.b)
  }
  return g
}

export function parasol(col: string, alt = ivory) {
  const panels = [panel(col), panel(alt)]
  const parts = [P.sphere(0.098, rope, { at: [0, 0.38, 0] }, 10), P.cyl(0.106, 0.19, 0.094, ivory, { at: [0, 0.321, 0] }, 12)]
  for (let j = 0; j < 10; j++) parts.push(panels[j % 2].clone().rotateY(j * Math.PI / 5))
  for (const g of panels) g.dispose()
  return merge(parts)
}

/** Pink and orange life jackets with dark straps and gold buckles, hung from a bamboo rail. */
function jackets() {
  const parts = [P.box(3.54, 0.087, 0.092, timber, { at: [0, 2.234, -1.39] })]
  for (let j = 0; j < 4; j++) {
    const x = (j - 1.5) * 0.674
    const col = j % 2 ? '#FF8F36' : PAL.hotpink
    parts.push(P.torus(0.083, 0.021, rope, { at: [x, 2.188, -1.39], rot: [0, Math.PI / 2, 0] }))
    for (const side of [-1, 1]) {
      parts.push(P.rbox(0.232, 0.59, 0.17, 0.07, col, { at: [x + side * 0.13, 1.837, -1.39], rot: [0, 0, side * 0.08] }))
      parts.push(P.box(0.122, 0.052, 0.181, ivory, { at: [x + side * 0.124, 2, -1.39] }))
    }
    for (const y of [1.677, 1.808])
      parts.push(P.box(0.54, 0.056, 0.19, '#365170', { at: [x, y, -1.39] }), P.box(0.083, 0.079, 0.206, PAL.gold, { at: [x, y, -1.39] }))
  }
  return merge(parts)
}

export function jetHut() {
  const parts: BufferGeometry[] = [jackets()]
  for (let j = 0; j < 12; j++)
    parts.push(P.box(0.318, 0.18, 3.2, j % 2 ? '#E8AB70' : '#FFD18C', { at: [(j - 5.5) * 0.325, 0.077, 0] }))
  for (const x of [-1.8, 1.8]) for (const z of [-1.4, 1.4]) {
    parts.push(P.cyl(0.094, 0.118, 2.64, timber, { at: [x, 1.27, z] }, 9))
    for (const y of [0.32, 0.413, 2.279, 2.376])
      parts.push(P.cyl(0.147, 0.147, 0.082, rope, { at: [x, y, z] }, 9))
  }
  // Four tiers of overlapping palm thatch, with the cut ends showing on each face.
  for (let j = 0; j < 4; j++) {
    const width = 2.228 - j * 0.557
    const y = 2.52 + j * 0.366
    const col = ['#D79546', '#ECAF53', '#F7BF61', '#FFD579'][j]
    parts.push(P.cyl((width - 0.557) * Math.SQRT2, (width + 0.084) * Math.SQRT2, 0.406, col,
      { at: [0, y + 0.195, 0], rot: [0, Math.PI / 4, 0] }, 4))
    const n = 24 - j * 6
    for (let k = 0; k < n; k++) {
      const x = (k + 0.5 - n / 2) * (2 * width / n)
      const len = 0.222 + 0.043 * Math.sin(k * 4.87 + j)
      const shade = new Color(col).multiplyScalar(0.975 + 0.208 * Math.sin(k * 3.87 + j))
      for (let side = 0; side < 4; side++)
        parts.push(P.box(0.178, 0.06, len, shade, { at: [x, y + 0.035, width + 0.041], rot: [0.6, 0, 0] }).rotateY(side * Math.PI / 2))
    }
  }
  parts.push(P.cyl(0.042, 0.064, 0.64, timber, { at: [0, 4.175, 0] }, 7),
    P.prism([[0, 0], [0.68, -0.16], [0, -0.33]], 0.041, PAL.hotpink, { at: [0, 4.438, 0] }),
    P.sphere(0.073, PAL.gold, { at: [0, 4.517, 0] }, 8))
  // Bamboo counter, painted trim and a life ring.
  parts.push(P.box(3.25, 0.951, 0.47, timber, { at: [0, 0.637, 1.2] }),
    P.rbox(3.43, 0.121, 0.68, 0.047, ivory, { at: [0, 1.151, 1.2] }))
  for (let j = 0; j < 19; j++)
    parts.push(P.box(0.165, 0.925, 0.495, j % 2 ? '#4ECBBB' : '#84E6CE', { at: [(j - 9) * 0.17, 0.64, 1.21] }))
  for (const y of [0.26, 1.012]) parts.push(P.box(3.258, 0.098, 0.52, ivory, { at: [0, y, 1.209] }))
  parts.push(P.torus(0.334, 0.095, '#FE544E', { at: [0, 0.701, 1.54] }))
  for (let k = 0; k < 4; k++) parts.push(P.cyl(0.099, 0.099, 0.16, ivory, { at: [0.328, 0, 0] }, 10).rotateZ(k * Math.PI / 2).translate(0, 0.701, 1.54))
  // A strand of pennants below the eaves, clear of the swinging bell on the right.
  parts.push(P.box(3.73, 0.087, 0.147, timber, { at: [0, 2.37, 1.415] }),
    P.box(0.12, 0.119, 0.554, timber, { at: [1.8, 2.436, 1.59] }))
  for (let k = 0; k < 9; k++)
    parts.push(P.prism([[-0.163, 0], [0.163, 0], [0, -0.279]], 0.025, [PAL.hotpink, PAL.gold, ivory, '#1FCFC4'][k % 4], { at: [(k - 4) * 0.362, 2.359, 1.498] }))
  return merge(parts)
}

export function brassBell() {
  return merge([
    P.torus(0.067, 0.023, '#9C5735', { at: [0, -0.058, 0] }),
    P.sphere(0.175, PAL.gold, { at: [0, -0.252, 0], scale: [1, 1.08, 1] }, 14),
    P.cyl(0.166, 0.239, 0.197, PAL.gold, { at: [0, -0.334, 0] }, 16),
    P.torus(0.239, 0.037, '#FFE591', { at: [0, -0.434, 0], rot: [Math.PI / 2, 0, 0] }),
    P.sphere(0.083, '#B46429', { at: [0, -0.497, 0] }, 10),
  ])
}

/** A pillow tucked into the raised back and two contrasting woven stripes at the foot. */
export function loungerTrim(col: string, face: number, at: (x: number, y: number, z: number) => V3) {
  const contrast = col === '#FFFFFF' ? '#4CC8BC' : ivory
  return [
    P.rbox(0.479, 0.136, 0.215, 0.067, contrast, { at: at(0, 0.814, -0.934), rot: [0.75, face, 0], order: 'YXZ' }),
    ...[0.524, 0.683].map(z => P.box(0.597, 0.095, 0.092, contrast, { at: at(0, 0.408, z), rot: [0, face, 0] })),
  ]
}
