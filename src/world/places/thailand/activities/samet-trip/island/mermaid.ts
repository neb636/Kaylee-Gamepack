// The mermaid from the poem, cast in sea-green bronze. The face turns towards Sai Kaew.
// Keep the flukes on the island's splash pivot so the sculpture can flick them on a tap.
import { CatmullRomCurve3, Color, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../../../../../engine3d/dispose'
import { bake, merge, P, sculpt, solid, tint, type V3 } from '../../../../../engine3d/geo'

const jade = '#83C8B6'
const dark = '#256B6B'
const sea = '#39A499'
const high = '#6BD3BB'
const brass = '#EBB861'
const ink = '#214955'

/** A tapering sweep along a carved line. Radius samples are evenly spaced along its length. */
function sweep(path: V3[], radii: number[], color: string, sides = 8) {
  const line = new CatmullRomCurve3(path.map(p => new Vector3(...p)))
  const steps = (radii.length - 1) * 4
  const g = new TubeGeometry(line, steps, 1, sides)
  const { position: p, normal: n } = g.attributes
  const center = new Vector3()
  const v = new Vector3()
  for (let j = 0; j <= steps; j++) {
    line.getPointAt(j / steps, center)
    const k = Math.min(radii.length - 2, Math.floor(j / 4))
    const r = radii[k] + (radii[k + 1] - radii[k]) * (j / 4 - k)
    for (let i = 0; i <= sides; i++) {
      const index = j * (sides + 1) + i
      v.fromBufferAttribute(n, index).multiplyScalar(r).add(center)
      p.setXYZ(index, v.x, v.y, v.z)
    }
  }
  return bake(g, color, {}, true)
}

function head() {
  const parts = [
    sculpt(jade, 24, p => { p.x *= 0.54 + 0.05 * p.y; p.y *= 0.554; p.z *= 0.51 }),
    P.sphere(0.592, dark, { at: [0, 0.076, -0.106], scale: [1.019, 1, 0.98] }, 20),
    P.sphere(0.047, jade, { at: [0, -0.081, 0.51] }, 8),
    sweep([[-0.095, -0.18, 0.472], [0, -0.215, 0.472], [0.095, -0.18, 0.472]], [0, 0.015, 0.014, 0], ink),
  ]
  for (const s of [-1, 1]) {
    parts.push(
      sweep([[s * 0.11, -0.035, 0.502], [s * 0.204, -0.071, 0.473], [s * 0.298, -0.032, 0.42], [s * 0.336, 0.017, 0.401]], [0.002, 0.022, 0.023, 0.001], ink),
      sweep([[s * 0.135, 0.096, 0.488], [s * 0.22, 0.127, 0.45], [s * 0.298, 0.106, 0.41]], [0.001, 0.014, 0.001], dark),
      P.sphere(0.069, brass, { at: [s * 0.505, -0.175, 0.105] }, 10),
      sweep([[-0.15, 0.41, 0.297], [s * 0.25, 0.316, 0.38], [s * 0.474, 0.125, 0.224], [s * 0.57, -0.194, -0.06], [s * 0.519, -0.52, 0.067], [s * 0.427, -0.56, 0.215]],
        [0.082, 0.147, 0.129, 0.113, 0.084, 0.001], '#34847C', 12),
    )
  }
  // A starfish hair pin, with a tiny pearl.
  for (let j = 0; j < 5; j++)
    parts.push(P.sphere(0.074, brass, { at: [0, 0.081, 0], scale: [0.68, 1.58, 0.8] }, 8)
      .rotateZ(j * Math.PI * 0.4).rotateY(0.56).translate(0.394, 0.325, 0.427))
  parts.push(P.sphere(0.066, '#FFF0C3', { at: [0.42, 0.328, 0.465] }, 10))
  return merge(parts).rotateY(0.58).rotateX(-0.115).translate(-0.31, 3.25, -0.04)
}

function figure() {
  const parts = [head()]
  // The long locks fan out behind her and curl back up at the tips.
  for (let k = -2; k <= 2; k++) {
    const x = k * 0.206
    parts.push(sweep([
      [-0.52 + x, 3.51, -0.28], [-0.57 + x, 3.03, -0.406], [-0.785 + x, 2.64, -0.411],
      [-0.655 + x, 2.19, -0.574], [-0.92 + x, 1.947 + 0.055 * k, -0.695], [-1.184 + x, 1.977 - 0.065 * k, -0.643], [-1.281 + x, 2.108 - 0.068 * k, -0.492],
    ], [0.025, 0.24, 0.189, 0.21, 0.166, 0.115, 0.001], k % 2 ? '#377E79' : dark, 10))
  }
  parts.push(
    P.cyl(0.166, 0.198, 0.39, jade, { at: [-0.31, 2.763, -0.035] }),
    sculpt('#4CACA0', 18, p => { p.x *= 0.359 + p.y * 0.053; p.y *= 0.512; p.z *= 0.294 },
      { at: [-0.276, 2.359, 0.025], rot: [-0.14, 0.43, 0.09] }),
    P.torus(0.243, 0.048, brass, { at: [-0.309, 2.686, -0.017], rot: [1.36, 0, 0] }),
    P.sphere(0.088, '#FFEFC1', { at: [-0.211, 2.563, 0.226] }, 10),
    // One hand on the stone, the other on the bend of her tail.
    sweep([[-0.524, 2.56, 0.137], [-0.682, 2.296, 0.219], [-0.84, 2.036, 0.285], [-0.915, 1.792, 0.408]], [0.11, 0.124, 0.102, 0.102, 0.074], jade, 12),
    P.sphere(0.114, jade, { at: [-0.938, 1.763, 0.449], scale: [1.05, 0.85, 1.38] }, 12),
    sweep([[-0.044, 2.582, -0.048], [0.132, 2.368, 0.04], [0.202, 2.276, 0.151], [0.366, 2.231, 0.475]], [0.11, 0.132, 0.11, 0.1, 0.078], jade, 12),
    P.sphere(0.119, jade, { at: [0.399, 2.224, 0.508], scale: [0.94, 0.82, 1.31] }, 10),
    P.torus(0.345, 0.05, brass, { at: [-0.224, 2.174, 0.113], rot: [1.42, 0, 0] }),
  )
  // A continuous, narrowing tail over the lip of the rock. The flukes start at its last point.
  const body = sweep([[-0.483, 1.91, -0.132], [-0.128, 1.958, 0.282], [0.43, 1.88, 0.755],
    [1.08, 1.666, 1.024], [1.452, 1.274, 1.296], FIN], [0, 0.349, 0.432, 0.381, 0.323, 0.29, 0.201, 0.11], sea, 18)
  const pale = new Color(high), deep = new Color('#147E80'), c = new Color()
  parts.push(tint(body, (_, y, z) => c.copy(deep).lerp(pale, Math.max(0, y + z * 0.36 - 1.42))))
  // Low-relief scales follow the actual rings of the sweep, including the bend over the rock.
  const { position: p } = body.attributes
  const point = (row: number, around: number): V3 =>
    new Vector3().fromBufferAttribute(p, row * 19 + (around % 18)).toArray()
  for (let row = 11; row <= 23; row += 3) {
    for (let k = 0; k < 18; k += 3) {
      const start = k + (row % 2)
      const arc = [point(row, start), point(row + 1, start + 1), point(row + 1, start + 2), point(row, start + 3)]
      parts.push(sweep(arc, [0.003, 0.016, 0.016, 0.003], row < 17 ? '#93E0C6' : '#60C3B3', 5))
    }
  }
  return merge(parts)
}

const FIN: V3 = [1.394, 1.102, 1.588]

function flukes() {
  const parts = [P.sphere(0.114, '#208689', {}, 12)]
  for (const s of [-1, 1]) {
    const lobe = sculpt(sea, 16, p => {
      const t = (p.z + 1) / 2
      p.x = p.x * 0.285 + s * (0.92 * t - 0.205 * t * t)
      p.y = p.y * 0.105 + 0.59 * t * t - 0.34 * t
      p.z = t * 0.88
    })
    const a = new Color('#208689'), b = new Color('#88E3BC'), c = new Color()
    parts.push(tint(lobe, (_, __, z) => c.copy(a).lerp(b, z / 0.82)),
      sweep([[s * 0.04, 0.042, 0.03], [s * 0.443, 0.102, 0.461], [s * 0.675, 0.275, 0.82]], [0, 0.024, 0.001], '#B2E8C3'))
  }
  return merge(parts).rotateX(0.42).rotateZ(-0.21)
}

/** Rounded, water-worn granite. The darker band at the waterline is part of the stone. */
function rocks() {
  const parts: BufferGeometry[] = []
  const wet = new Color('#787E8C'), c = new Color()
  for (const [x, y, z, w, h, d] of [
    [-0.24, 0.425, -0.223, 2.14, 1.36, 1.88], [1.383, 0.286, 0.23, 0.994, 1.021, 1.084],
    [-1.45, 0.322, 0.856, 0.978, 0.74, 0.859], [-0.365, 0.149, 1.508, 1.153, 0.636, 0.804],
    [0.863, 0.145, 1.421, 0.666, 0.566, 0.604], [-1.489, 0.286, -1.086, 0.745, 0.642, 0.794],
  ]) {
    const stone = new Color(z > 0.5 ? '#D4B5A0' : '#E1C5AE')
    const g = sculpt('#FFFFFF', 14, p => {
      const k = 1 + 0.06 * Math.sin(4 * p.z + x) * Math.sin(5 * p.x - z)
      p.x *= k
      p.z *= k
      p.y = 1.19 * p.y - 0.19 * p.y ** 3 - 0.085 * p.x
    }, { at: [x, y, z], scale: [w, h, d] })
    parts.push(tint(g, (_, py) => c.copy(wet).lerp(stone, Math.max(0, Math.min(1, (py - 0.29) * 1.52)))))
  }
  return merge(parts)
}

export function mermaidStatue(bag: Bag) {
  const mermaid = solid(merge([rocks(), figure()]), bag)
  const tail = solid(flukes(), bag)
  tail.position.set(...FIN)
  mermaid.add(tail)
  return { mermaid, tail }
}
