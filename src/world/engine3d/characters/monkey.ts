// The Nan scooter monkey. Head coordinates are in skull radii, the body in heights.
import { CatmullRomCurve3, Color, MathUtils, Vector3 } from 'three'
import { P, sculpt, tint, type V3 } from '../geo'
import type { SpeciesKit } from './kit'
import type { Look } from './look'
import { skin } from './otter'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
const width = (y: number) => 1.045 + 0.16 * y * y + 0.072 * bell((y + 0.42) / 0.32)
const depth = (y: number) => 0.945 + 0.2 * y * y

// Round out the lower face, then lift the two little wings of the nose above it.
// The smile and nostrils follow this same surface.
function relief(x: number, y: number) {
  const cheek = bell((x / 0.8) ** 2) * bell((y + 0.565) / 0.33)
  const nose = bell((Math.abs(x) - 0.073) / 0.077) * bell((y + 0.224) / 0.068)
  return 0.29 * cheek + 0.065 * nose
}

function front(x: number, y: number) {
  return depth(y) * Math.sqrt(Math.max(0, 1 - (x / width(y)) ** 2 - (y / 0.96) ** 2)) + relief(x, y)
}

// Trace one continuous heart from the parting in the brow, round both cheeks
// to the chin. A row of the skull follows it exactly, so there is no seam or
// hard step between the sockets, the bridge and the broad peach muzzle.
function skull({ fur, light, blush }: Look) {
  const side = [[0.22, 0.454], [0.41, 0.48], [0.61, 0.401], [0.747, 0.218],
    [0.782, 0.018], [0.75, -0.14], [0.701, -0.22], [0.772, -0.34],
    [0.79, -0.476], [0.702, -0.636], [0.525, -0.746], [0.27, -0.806]]
  const border = new CatmullRomCurve3([
    [0, 0.358], ...side, [0, -0.83], ...side.slice().reverse().map(([x, y]) => [-x, y]),
  ].map(([x, y]) => new Vector3(x / width(y), y / 0.96)), true)
  // Sweep each meridian from the front pole to the back, crossing the
  // hairline together. A narrow band of warm shadow borders the fur.
  const meridians = Array.from({ length: 96 }, (_, i) => {
    const p = border.getPointAt(i / 96)
    return { angle: Math.asin(p.length()), dir: p.normalize() }
  })
  const maskRows = 26
  const furRows = 36
  const rings = Array.from({ length: maskRows + furRows }, (_, row) => meridians.map(({ dir, angle }) => {
    const a = row < maskRows ? angle * (row + 1) / maskRows : MathUtils.lerp(angle + 0.018, Math.PI - 0.04, (row - maskRows) / (furRows - 1))
    const y = 0.96 * dir.y * Math.sin(a)
    const x = width(y) * dir.x * Math.sin(a)
    const z = Math.cos(a)
    return new Vector3(x, y, depth(y) * z + relief(x, y) * smoothstep(z, 0, 0.4))
  }))
  const pink = new Color('#FF7885')
  const cream = new Color('#FFE2BB')
  return skin(rings, ({ x, y, z }, row) => {
    if (row >= maskRows) return new Color(fur).multiplyScalar(0.73 + 0.38 * smoothstep(y, -0.83, 0.63) + 0.12 * z)
    const flush = blush === false ? 0 : bell((Math.abs(x) - 0.541) / 0.214) * bell((y + 0.285) / 0.139)
    const nose = bell((y + 0.238) / 0.058) * bell(x / 0.167)
    return new Color(light).lerp(cream, 0.44 * bell((y + 0.5) / 0.25)).lerp(pink, flush * 0.86 + nose * 0.54)
      .multiplyScalar(1 - 0.13 * smoothstep(row, maskRows - 4, maskRows - 1))
  })
}

// Curl the rim toward the viewer, leaving a deep rose-coloured bowl.
function ear({ light, ear = light }: Look, side: number) {
  const cup = sculpt(light, 40, p => {
    const bowl = smoothstep(p.z, 0.4, 0.94)
    const fold = bell((p.x + side * 0.31) / 0.29) * bell((p.y + 0.13) / 0.36)
    p.set(0.357 * p.x, 0.373 * p.y, 0.222 * p.z - (0.197 - 0.112 * fold) * bowl)
  })
  const rose = new Color(ear)
  return tint(cup, (x, y, z) => {
    const r = Math.hypot(x / 0.357, y / 0.373)
    const inside = smoothstep(z, -0.03, 0.024) * (1 - smoothstep(r, 0.49, 0.85))
    return new Color(light).lerp(rose, inside).multiplyScalar(0.96 - 0.24 * inside * smoothstep(y, -0.12, 0.19))
  }).rotateY(0.44 * side).translate(side * 1.093, -0.19, 0.087)
}

const head: SpeciesKit['head'] = (look, { R, headY }) => {
  const face = skull(look)
  const outlined = [face, ear(look, -1), ear(look, 1)]
  // Two short wisps swept back over the crown.
  for (const [x, lift] of [[-0.105, 0.156], [0.085, 0.103]]) {
    outlined.push(sculpt(look.fur, 28, p => {
      const t = (1 + p.y) * 0.5
      const w = 0.197 * (1.54 - t)
      p.set(x + 0.152 * t ** 2 + w * p.x, 0.83 + (lift + 0.12) * t - 0.048 * t ** 3, 0.14 + w * p.z - 0.19 * t ** 2)
    }))
  }
  const plain = [-1, 1].map(s => sculpt(look.dark, 20, p => {
    const x = p.x * 0.034 + s * 0.071
    const y = p.y * 0.025 - 0.244 + (s * x - 0.071) * 0.42 - 0.009 * p.x ** 2
    p.set(x, y, front(x, y) + 0.011 * p.z)
  }))
  if (look.blush !== false) {
    for (const s of [-1, 1]) for (const [x, y, r] of [[0.49, -0.301, 0.009], [0.544, -0.337, 0.011], [0.586, -0.281, 0.008]]) {
      plain.push(P.sphere(r, '#E58172', { at: [s * x, y, front(x, y)] }, 10))
    }
  }
  const lip = -0.47
  const z = front(0, lip)
  const smile = sculpt(look.dark, 36, p => {
    const x = 0.266 * p.x
    const y = 0.011 * p.y + 0.081 * p.x ** 2
    p.set(x, y, front(x, lip + y) - z + 0.014 * p.z + 0.003)
  })
  for (const g of [...outlined, ...plain]) g.scale(R, R, R).translate(0, headY, 0)
  return {
    outlined, plain, eyesOn: [face], expressive: true,
    mouth: [0, headY + lip * R, z * R], rest: [smile.scale(R, R, R)],
  }
}

const body: SpeciesKit['body'] = ({ height: H, fur, light }, round) => {
  const coat = sculpt(fur, 48, p => {
    const w = 0.16 * (1 - 0.255 * p.y + 0.23 * p.y ** 2)
    p.set(p.x * w, 0.343 + 0.223 * p.y, 0.94 * p.z * w + 0.013)
  })
  const cream = new Color(light).lerp(new Color('#FFF1CC'), 0.57)
  tint(coat, (x, y, z) => {
    const bib = Math.hypot(x / 0.138, (y - 0.36) / 0.208)
    return new Color(fur).lerp(cream, 0.8 * smoothstep(z, 0, 0.09) * (1 - smoothstep(bib, 0.66, 1.04)))
      .multiplyScalar(1 - 0.27 * smoothstep(y, 0.415, 0.526))
  }).scale(...round).scale(H, H, H)

  // A tapering curl, with the tip just visible to one side.
  const root: V3 = [0, 0.224, -0.096 * round[2]]
  const path = new CatmullRomCurve3([root, [0.05, 0.194, -0.21], [0.19, 0.185, -0.303],
    [0.316, 0.256, -0.337], [0.333, 0.373, -0.32], [0.268, 0.412, -0.291],
    [0.223, 0.37, -0.272]].map(p => new Vector3(...p)))
  const steps = 40
  const { normals, binormals, tangents } = path.computeFrenetFrames(steps, false)
  // Continue the last cross-section round a hemisphere to close the tip.
  const rings = Array.from({ length: steps + 6 }, (_, row) => {
    const i = Math.min(row, steps)
    const t = i / steps
    const turn = (row - i) * 0.3
    const at = path.getPointAt(t).addScaledVector(tangents[i], 0.026 * Math.sin(turn))
    const r = (0.034 - 0.008 * t) * Math.cos(turn)
    return Array.from({ length: 16 }, (_, j) => {
      const a = j * Math.PI / 8
      return at.clone().addScaledVector(normals[i], r * Math.cos(a)).addScaledVector(binormals[i], r * Math.sin(a))
    })
  })
  const tail = [skin(rings, () => fur).scale(H, H, H)]
  return { outlined: [coat], tail, tailRoot: [0, root[1] * H, root[2] * H] }
}

// A bent elbow and a palm with four little fingers curled round toward the body.
const arm: SpeciesKit['arm'] = ({ height: H, fur, light }, s) => {
  const limb = sculpt(fur, 36, p => {
    const t = (1 - p.y) / 2
    const r = 0.064 * (1.06 + 0.45 * p.y ** 2)
    p.set(r * p.x + s * (0.089 * t - 0.02 + 0.019 * Math.sin(Math.PI * t)), 0.061 - 0.311 * t, p.z * r + 0.055 * t ** 3)
  })
  tint(limb, (_, y) => new Color(fur).multiplyScalar(0.83 + 0.34 * smoothstep(-y, 0.05, 0.23)))
  const hand = sculpt(light, 48, p => {
    const grooves = bell((Math.abs(p.x) - 0.465) / 0.088) + bell(p.x / 0.089)
    const bend = grooves * smoothstep(-p.y, -0.24, 0.71)
    p.set(0.064 * p.x + s * 0.068, -0.246 + 0.059 * p.y + 0.006 * bend, 0.064 + 0.059 * p.z - 0.006 * bend)
  })
  const thumb = P.sphere(0.03, light, { at: [s * 0.02, -0.24, 0.078], scale: [0.76, 1.35, 0.95], rot: [0.3, 0, s * 0.29] }, 24)
  const outlined = [limb, hand, thumb]
  for (const g of outlined) g.scale(H, H, H)
  return { outlined }
}

const leg: SpeciesKit['leg'] = ({ height: H, fur, light, chub = 1 }, s) => {
  const x = s * 0.083 * chub
  const limb = sculpt(fur, 36, p => {
    const w = 0.071 * (1 + 0.12 * p.y + 0.55 * p.y ** 2)
    p.set(x + w * p.x, 0.155 + 0.129 * p.y, 0.013 + w * p.z)
  })
  const foot = sculpt(light, 40, p => {
    const w = 0.067 * (1 + 0.17 * p.z)
    p.set(x + w * p.x, 0.048 + 0.055 * p.y + 0.007 * p.y ** 2, 0.038 + 0.093 * p.z)
  })
  const outlined = [limb, foot]
  for (const i of [-1.5, -0.5, 0.5, 1.5]) {
    const r = 0.021 - s * i * 0.002
    outlined.push(P.sphere(r, light, { at: [x + i * 0.029, 0.038, 0.121 - 0.009 * i * i], scale: [1, 1.23, 1.34] }, 20))
  }
  for (const g of outlined) g.scale(H, H, H)
  return { pivot: [x * H, 0.21 * H, 0.013 * H], outlined }
}

export const monkeyKit: SpeciesKit = {
  frame({ height: H, chub = 1 }, eye) {
    const R = 0.251 * H
    const headY = 0.952 * R
    return {
      H, R, headY, shoulder: [0.134 * H * chub, 0.446 * H, 0.008 * H],
      eyeX: 0.45 * R * eye.spacing, eyeY: (eye.y - 0.022) * R, eyeSize: 0.212 * R, lift: 0,
      on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
      turnTo: x => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
    }
  },
  head, body, arm, leg,
  wave: { lift: 1.53, flap: 0.26 },
  armLiftScale: 0.68,
}
