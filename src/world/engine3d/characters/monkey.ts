// A young macaque. Build the muzzle and heart-shaped marking in the same skin as
// the cheeks so there are no intersecting balls or seams when he turns his head.
import { CatmullRomCurve3, MathUtils, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import { skin } from './otter'
import { roundClothes, roundCoat } from './roundCoat'

const bell = (t: number) => Math.exp(-t * t)
const width = (y: number) => 1.02 + 0.105 * bell((y + 0.4) / 0.43)
const muzzle = (x: number, y: number) => 0.26 * bell((x / 0.57) ** 2) * bell((y + 0.43) / 0.35)
const front = (x: number, y: number) => Math.sqrt(Math.max(0, 1 - (x / width(y)) ** 2 - y * y)) + muzzle(x, y)

// Trace half the marking from the hairline to the chin, then mirror. Each
// spoke runs from the bridge of the nose through this edge to the back.
const outline = new CatmullRomCurve3([
  [0, 0.36], [0.18, 0.49], [0.39, 0.53], [0.58, 0.47], [0.72, 0.31],
  [0.77, 0.09], [0.73, -0.09], [0.58, -0.21], [0.625, -0.42],
  [0.53, -0.62], [0.29, -0.8], [0, -0.88],
].map(([x, y]) => new Vector3(x, y, 0))).getPoints(32)
const mask = [...outline, ...outline.slice(1, -1).reverse().map(p => new Vector3(-p.x, p.y, 0))]

function head(fur: string, light: string) {
  const rings: Vector3[][] = []
  const edge = 14
  for (let i = 1; i < 38; i++) {
    const row = mask.map(p => {
      const seam = Math.asin(p.length())
      const a = i <= edge ? seam * i / edge : MathUtils.lerp(seam, Math.PI, (i - edge) / (38 - edge))
      const r = Math.sin(a) / p.length()
      const y = r * p.y
      const x = r * p.x * width(y)
      const z = Math.cos(a)
      return new Vector3(x, y, z + muzzle(x, y) * MathUtils.smoothstep(z, 0, 0.4))
    })
    rings.push(row)
    if (i === edge) rings.push(row)
  }
  return skin(rings, (_, i) => i < edge ? light : fur)
}

// Turn a peach bowl back on itself to form a thick rolled rim.
function ear(rim: string, inside: string) {
  const rings = [[0.08, 0], [0.38, 0.02], [0.58, 0.1], [0.7, 0.26], [0.76, 0.32],
    [0.86, 0.33], [0.95, 0.24], [1, 0.06], [0.96, -0.15], [0.78, -0.33], [0.45, -0.45], [0.08, -0.49]]
    .map(([r, z]) => Array.from({ length: 28 }, (_, j) => {
      const a = j * Math.PI / 14
      return new Vector3(r * Math.cos(a), r * Math.sin(a), z)
    }))
  return skin(rings, (_, i) => i < 4 ? inside : rim)
}

export const monkeyKit: SpeciesKit = {
  ...roundCoat,
  clothes: roundClothes('monkey'),
  head(look, { R, headY }, { hatted }) {
    const at = (x: number, y: number, z: number): V3 => [x * R, headY + y * R, z * R]
    const skull = head(look.fur, look.light).scale(R, R, R).translate(0, headY, 0)
    const outlined = [skull]
    const plain = []
    for (const s of [-1, 1]) {
      outlined.push(ear(look.light, look.ear ?? look.light)
        .scale(0.38 * R, 0.43 * R, 0.42 * R).rotateY(s * 0.21).translate(...at(s * 1.02, 0.01, 0.235)))
    }

    // The swept crest stays inside the rider's open-face helmet.
    if (!hatted && !look.hairdo) outlined.push(sculpt(look.fur, 26, p => {
      const t = (p.y + 1) / 2
      p.set(p.x * (0.39 - 0.24 * t) - 0.145 * t ** 4, 0.77 + 0.48 * t, 0.18 + p.z * (0.49 - 0.29 * t) - 0.2 * t)
    }, { at: at(0, 0, 0), scale: [R, R, R] }))

    // A rounded triangle with two little upturned nostrils.
    const nose = front(0, -0.23)
    outlined.push(sculpt(look.ear ?? look.light, 22, p => { p.x *= 1 + 0.35 * p.y },
      { at: at(0, -0.23, nose), scale: [0.153 * R, 0.105 * R, 0.1 * R] }))
    for (const s of [-1, 1]) plain.push(P.sphere(0.039 * R, look.dark,
      { at: at(s * 0.069, -0.256, nose + 0.078), scale: [1.1, 0.68, 0.4], rot: [0.24, s * 0.4, s * 0.55] }, 14))

    const lip = -0.55
    const z = front(0, lip)
    const mouth = at(0, lip, z)
    const face = { outlined, plain, mouth, eyesOn: [skull] }
    if (look.open || look.smile) return { ...face, smile: 'rig' }
    const smile = sculpt(look.dark, 32, p => {
      const x = 0.295 * p.x
      const y = 0.024 * p.y + 0.09 * p.x ** 2
      p.set(x, y, front(x, lip + y) - z + 0.017 * p.z + 0.005)
    }, { scale: [R, R, R] })
    return { ...face, rest: [smile], expressive: true }
  },
  tail({ height: H, fur }) {
    // A single curling tube, tucked behind the seat.
    const path = new CatmullRomCurve3([
      [0, 0.21, -0.12], [0.04, 0.15, -0.24], [0.14, 0.18, -0.33],
      [0.23, 0.3, -0.34], [0.29, 0.4, -0.29], [0.36, 0.37, -0.25], [0.345, 0.31, -0.23],
    ].map(([x, y, z]) => new Vector3(x * H, y * H, z * H)))
    const root: V3 = path.getPoint(0).toArray()
    const tube = bake(new TubeGeometry(path, 32, 0.029 * H, 10), fur, {}, true)
    return { root, parts: [tube, P.sphere(0.029 * H, fur, { at: path.getPoint(1).toArray() }, 12)] }
  },
}
