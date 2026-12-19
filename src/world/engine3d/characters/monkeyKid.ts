// The little monkey riding pillion. Head coordinates are in skull radii.
import { CatmullRomCurve3, TubeGeometry, Vector3 } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'
import { roundClothes, roundCoat } from './roundCoat'

// One continuous peach face. The muzzle rounds forward just below the eyes.
function front(x: number, y: number) {
  return 0.12 + 0.95 * Math.sqrt(Math.max(0, 1 - x * x - y * y))
    + 0.105 * Math.exp(-((y + 0.4) ** 2) / 0.065)
}

function mask(color: string) {
  const side = [[0, 0.33], [0.29, 0.48], [0.55, 0.44], [0.72, 0.24], [0.76, -0.04],
    [0.7, -0.23], [0.77, -0.4], [0.68, -0.62], [0.4, -0.79], [0, -0.86]]
  const edge = new CatmullRomCurve3([...side, ...side.slice(1, -1).reverse().map(([x, y]) => [-x, y])]
    .map(([x, y]) => new Vector3(x, y)), true).getPoints(72).slice(0, -1)
  // Roll the outer edge back into the fur, with closer rings around the turn.
  const rings = Array.from({ length: 19 }, (_, i) => edge.map(p => {
    const r = 1 - (1 - (i + 1) / 19) ** 1.4
    const x = r * p.x, y = r * (p.y + 0.22) - 0.22
    return new Vector3(x, y, front(x, y) - 0.2 * r ** 18)
  }))
  return skin(rings, () => color)
}

// A rounded rim folding back into a shallow pink cup, facing slightly out.
function ear({ fur, light, ear = light }: Look, side: number) {
  const profile = [[0.06, -0.16], [0.25, -0.12], [0.35, -0.05], [0.37, 0.03],
    [0.35, 0.1], [0.31, 0.14], [0.27, 0.14], [0.27, 0.14], [0.23, 0.1], [0.19, 0.04], [0.09, 0.01]]
  const rings = profile.map(([r, z]) => Array.from({ length: 28 }, (_, j) => {
    const a = j * Math.PI / 14
    return new Vector3(0.94 * r * Math.cos(a), r * Math.sin(a), z)
  }))
  return skin(rings, (_, i) => i < 4 ? fur : i < 7 ? light : ear)
    .rotateY(side * 0.62).translate(side * 1.075, -0.21, 0.14)
}

function grin(y0: number) {
  // Both the smile and the tongue follow the same curve as the cheeks.
  const inside = sculpt('#531E28', 28, p => {
    const x = 0.305 * p.x, y = 0.091 * p.y + (0.131 - 0.065 * p.y) * p.x ** 2
    p.set(x, y, front(x, y0 + y) - front(0, y0) + 0.02 * p.z + 0.004)
  })
  const tongue = sculpt('#F27A83', 20, p => {
    const x = 0.148 * p.x, y = -0.047 + 0.037 * p.y + 0.016 * p.x ** 2
    p.set(x, y, front(x, y0 + y) - front(0, y0) + 0.026 + 0.012 * p.z)
  })
  return [inside, tongue]
}

export const monkeyKidKit: SpeciesKit = {
  ...roundCoat,
  clothes: roundClothes('monkey'),
  head(look, { R, headY }) {
    const face = mask(look.light)
    const outlined = [P.sphere(1, look.fur, {}, 36)]
    const plain = [face]
    for (const s of [-1, 1]) {
      outlined.push(ear(look, s))
      plain.push(P.sphere(0.031, look.dark, { at: [s * 0.07, -0.265, front(0.07, -0.265)], scale: [1, 0.6, 0.7], rot: [0, 0, 0.48 * s] }, 12))
      if (look.blush !== false) plain.push(sculpt('#FF9B91', 16, p => {
        const x = 0.51 * s + p.x * 0.138, y = -0.38 + p.y * 0.074
        p.set(x, y, front(x, y) + 0.014 * p.z)
      }))
    }
    // A swept curl that fits under the scooter helmet.
    outlined.push(sculpt('#C6824D', 24, p => {
      const t = (p.y + 1) / 2
      p.set(0.235 * p.x * (1 - 0.75 * t) + 0.15 * Math.sin(4.4 * t - 1),
        0.84 + 0.35 * t, 0.38 + 0.25 * p.z * (1 - 0.65 * t) - 0.21 * t)
    }))
    for (const g of [...outlined, ...plain]) g.scale(R, R, R).translate(0, headY, 0)
    const y = -0.535
    const mouth: V3 = [0, headY + y * R, front(0, y) * R]
    const head = { outlined, plain, eyesOn: [face], mouth }
    if (!look.open || look.smile) return { ...head, smile: 'rig' }
    return { ...head, rest: grin(y).map(g => g.scale(R, R, R)), expressive: true }
  },
  tail({ height: H, fur }) {
    const root: V3 = [0, 0.22 * H, -0.14 * H]
    const path = new CatmullRomCurve3([[0, 0.22, -0.14], [0.09, 0.195, -0.28], [0.225, 0.23, -0.34],
      [0.302, 0.365, -0.315], [0.275, 0.462, -0.278], [0.198, 0.48, -0.254], [0.142, 0.43, -0.24]].map(p => new Vector3(...p)))
    const curl = bake(new TubeGeometry(path, 36, 0.029, 10), fur, {}, true)
    const tip = P.sphere(0.029, fur, { at: path.getPoint(1).toArray() }, 12)
    return { root, parts: [curl, tip].map(g => g.scale(H, H, H)) }
  },
}
