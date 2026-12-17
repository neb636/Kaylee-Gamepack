// Every pony in the game, on the shared rig (2026-12-14: first the vet's patient, then the base for all of them). A new
// pony needs only `species: 'pony'`, its colors (`fur`, `light`, `dark` hooves, `ear`, `mane`) and its clothes.
// Face and mane in head radii, body and tail in heights. The coat fits inside the standard outfits, and all the markings
// are in the skin.
import { beginLeg } from './legs'
import { CatmullRomCurve3, Color, MathUtils, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { Extra, Look } from './look'
import type { SpeciesKit } from './kit'

const { smoothstep } = MathUtils
const bell = (x: number) => Math.exp(-x * x)
function paint(g: BufferGeometry, shade: (x: number, y: number, z: number) => Color) {
  const { position: p, color } = g.attributes
  for (let i = 0; i < p.count; i++) {
    const c = shade(p.getX(i), p.getY(i), p.getZ(i))
    color.setXYZ(i, c.r, c.g, c.b)
  }
  return g
}

// Sweep a full root into a flicked tip. Each lock follows a curve from crown to nape,
// or from the rump down to the tip of the tail.
function lock(color: string, path: V3[], width: number, depth: number) {
  const line = new CatmullRomCurve3(path.map((p) => new Vector3(...p)))
  const center = new Vector3()
  return sculpt(color, 32, (p) => {
    const t = (1 - p.y) / 2
    line.getPoint(t, center)
    const k = Math.pow(1 - t, 0.42) * 1.3
    p.set(p.x * width * k, 0, p.z * depth * k).add(center)
  })
}

/** Hats that cover the crown: the mane tucks in under them, so no hair comes through the straw. */
const HATS: readonly Extra[] = ['sunhat', 'spare-hat', 'scrub-cap', 'chef-hat', 'cap', 'officer-cap']
/** Just under a sun hat's brim, in head radii. */
const BRIM = 0.6

export function ponyHead(look: Look, { R, headY }: Frame) {
  const { fur, light, dark } = look
  const [root, streak = root] = look.mane ?? [dark]
  const head: BufferGeometry[] = []
  const detail: BufferGeometry[] = []
  const cream = new Color(light)
  const rose = new Color('#F77E81')
  // Widen below eye level and carry the bridge forward into the muzzle.
  const skull = sculpt(fur, 96, (p) => {
    const cheek = bell((p.y + 0.41) / 0.32)
    p.x *= 1 + 0.095 * cheek
    p.z *= 1 + 0.085 * cheek + 0.25 * cheek * bell(p.x / 0.39) * Math.max(p.z, 0)
    p.y *= 0.94
  })
  head.push(
    paint(skull, (x, y, z) => {
      const side = Math.abs(x)
      const blaze = 0.1 + 0.09 * bell((y - 0.28) / 0.13) + 0.37 * smoothstep(-y, 0.05, 0.38)
      const white = Math.max(
        smoothstep(blaze - side, -0.035, 0.035) * smoothstep(0.47 - y, 0, 0.12),
        smoothstep(-y - 0.42 - 0.16 * side, -0.05, 0.05),
      )
      const blush = look.blush === false ? 0 : bell((side - 0.6) / 0.24) * bell((y + 0.28) / 0.12)
      return new Color(fur).lerp(cream, white * smoothstep(z, 0.1, 0.62)).lerp(rose, blush * smoothstep(z, 0, 0.6))
    }),
  )
  const muzzle = P.sphere(1, light, { at: [0, -0.42, 0.995], scale: [0.46, 0.325, 0.335] }, 48)
  head.push(paint(muzzle, (_, y, z) => new Color(light).lerp(rose, 0.48 * smoothstep(z, 1.13, 1.31) * smoothstep(y, -0.51, -0.31))))
  for (const s of [-1, 1]) {
    detail.push(P.sphere(0.048, dark, { at: [s * 0.166, -0.325, 1.29], rot: [-0.33, s * 0.32, -s * 0.35], scale: [1, 0.72, 0.45] }))
    const ear = sculpt(fur, 40, (p) => {
      const taper = 1 - 0.55 * p.y
      p.set(p.x * taper, p.y, p.z * taper - 0.65 * Math.max(0, p.z) ** 4)
    })
    paint(ear, (x, y, z) =>
      new Color(fur).lerp(
        new Color(look.ear ?? light),
        smoothstep(z, 0, 0.24) * (1 - smoothstep(Math.hypot(x / (1 - 0.55 * y), y), 0.62, 0.79)),
      ),
    )
    head.push(
      ear
        .scale(0.21, 0.39, 0.16)
        .rotateZ(-s * 0.32)
        .rotateY(s * 0.32)
        .translate(s * 0.57, 0.923, 0.01),
    )
  }
  const hat = look.extras?.some((e) => HATS.includes(e))
  const mane = hat ? [
    lock(root, [[0, BRIM, -0.58], [0, 0.24, -0.86], [0, -0.46, -0.9], [0, -0.95, -1.2]], 0.39, 0.41),
    lock(root, [[-0.16, BRIM, 0.7], [-0.06, 0.54, 0.83], [0.08, 0.42, 0.94], [0.24, 0.25, 1.01]], 0.22, 0.16),
    lock(streak, [[-0.12, BRIM, 0.76], [0.06, 0.57, 0.85], [0.24, 0.52, 0.9], [0.44, 0.46, 0.89]], 0.14, 0.12),
  ] : [
    lock(
      root,
      [
        [0, 1.1, 0.26],
        [0, 0.92, -0.4],
        [0, 0.24, -0.86],
        [0, -0.46, -0.9],
        [0, -0.95, -1.2],
      ],
      0.39,
      0.41,
    ),
    lock(
      root,
      [
        [-0.19, 1.06, 0.34],
        [-0.12, 0.84, 0.59],
        [0.03, 0.56, 0.85],
        [0.24, 0.3, 1.01],
      ],
      0.24,
      0.19,
    ),
    lock(
      streak,
      [
        [-0.18, 1.04, 0.44],
        [-0.08, 0.85, 0.68],
        [0.16, 0.68, 0.8],
        [0.46, 0.58, 0.84],
      ],
      0.17,
      0.15,
    ),
    lock(
      root,
      [
        [0.21, 1.24, -0.08],
        [-0.01, 1.08, 0.03],
        [-0.12, 0.9, 0.26],
        [-0.09, 0.7, 0.39],
      ],
      0.19,
      0.32,
    ),
  ]
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = 0.91 - i * 0.42
      const top = hat ? BRIM : y
      mane.push(
        lock(
          i === 1 ? streak : root,
          [
            [0, Math.min(top, y), -0.45],
            [s * 0.24, Math.min(top, y) - (hat && i === 0 ? 0.1 : 0.32), -0.81],
            [s * 0.29, y - 0.68, -1],
            [s * 0.41, y - 0.83, -1.32],
          ],
          0.17,
          0.26,
        ),
      )
    }
  }
  for (const g of [...head, ...detail, ...mane]) g.scale(R, R, R).translate(0, headY, 0)

  const smile = new CatmullRomCurve3(
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 6 - 1
      const x = 0.23 * t
      const y = -0.584 + 0.077 * t * t
      const z = 1 + 0.335 * Math.sqrt(1 - (x / 0.46) ** 2 - ((y + 0.42) / 0.325) ** 2)
      return new Vector3(x, y + 0.55, z - 1.3).multiplyScalar(R)
    }),
  )
  const rest = [bake(new TubeGeometry(smile, 24, 0.019 * R, 8), '#652F37', {}, true)]
  for (const t of [0, 1]) rest.push(P.sphere(0.023 * R, '#652F37', { at: smile.getPoint(t).toArray() }))
  if (look.open) {
    // A happy open mouth under the smile line, lying on the muzzle's curve: flat along the top lip, round below.
    const lip = (color: string, w: number, drop: number, y: number, out: number) =>
      sculpt(color, 32, (p) => {
        const x = p.x * w
        const down = p.y > 0 ? 0.01 * p.y : drop * p.y
        const at = y + down + 1.456 * x * x
        const bulge = 1 - (x / 0.46) ** 2 - ((at - 0.55 + 0.42) / 0.325) ** 2
        p.set(x, at, 1 + 0.335 * Math.sqrt(Math.max(0, bulge)) - 1.3 + out * p.z)
      }).scale(R, R, R)
    rest.push(lip('#7A2745', 0.19, 0.1, -0.034, 0.012), lip('#FF8FA8', 0.09, 0.034, -0.086, 0.02))
  }
  const mouth: V3 = [0, headY - 0.55 * R, 1.3 * R]
  return { head, detail, mane, rest, mouth }
}

export function ponyBody(look: Look, round: V3) {
  const { fur, dark, light, height: H } = look
  const [root, streak = root] = look.mane ?? [dark]
  const body = sculpt(fur, 48, (p) => {
    const width = 1 - 0.098 * p.y
    p.set(p.x * 0.154 * width, 0.35 + 0.196 * p.y, p.z * 0.148 * width)
  })
  const torso = [
    paint(body, (x, y, z) =>
      new Color(fur).lerp(new Color(light), smoothstep(z, 0, 0.08) * (1 - smoothstep(Math.hypot(x / 0.093, (y - 0.319) / 0.136), 0.85, 1.05))),
    ).scale(...round),
  ]
  for (const s of [-1, 1]) {
    const endLeg = beginLeg(s, torso)
    const x = s * 0.085 * (1 + (round[0] - 1) * 0.7)
    torso.push(
      sculpt(fur, 28, (p) => {
        p.set(x + 0.072 * p.x - s * 0.013 * p.y, 0.14 + 0.132 * p.y, 0.078 * p.z)
      }),
    )
    torso.push(
      sculpt(dark, 32, (p) => {
        p.set(x + s * 0.01 + 0.075 * p.x, 0.04 + 0.04 * Math.sign(p.y) * Math.abs(p.y) ** 0.65, 0.023 + 0.093 * p.z)
      }),
    )
    endLeg()
  }
  const tail = [
    lock(
      root,
      [
        [0, 0.31, -0.11],
        [0, 0.28, -0.225],
        [0, 0.12, -0.29],
        [-0.055, 0.055, -0.38],
      ],
      0.081,
      0.08,
    ),
    lock(
      streak,
      [
        [0, 0.3, -0.17],
        [0.035, 0.25, -0.26],
        [0.045, 0.14, -0.334],
        [0.02, 0.103, -0.4],
      ],
      0.042,
      0.046,
    ),
  ]
  for (const g of [...torso, ...tail]) g.scale(H, H, H)
  return { torso, tail }
}

export function ponyArm(look: Look, s: number) {
  const H = look.height
  const arm = P.capsule(0.05, 0.112, look.fur, { at: [0, -0.063, 0] })
  const hoof = P.sphere(0.052, look.dark, { at: [0, -0.154, 0], scale: [1, 0.91, 1.06] }, 24)
  return [arm, hoof].map((g) => g.rotateZ(s * 0.56).scale(H, H, H))
}

export const ponyKit: SpeciesKit = {
  body(look, round) {
    const b = ponyBody(look, round)
    return { outlined: b.torso, tail: b.tail, tailRoot: [0, 0.26 * look.height, -0.13 * look.height] }
  },
  arm: (look, s) => ({ outlined: ponyArm(look, s) }),
  head(look, f) {
    const face = ponyHead(look, f)
    return { outlined: face.head, plain: face.detail, mane: face.mane, rest: face.rest, mouth: face.mouth, expressive: true }
  },
  // Its cheeks widen below its eyes: the frames stand out a little and lean, so the rims clear them.
  glasses: { out: 0.12, bridge: 0.08, tilt: -0.2 },
  mouthTilt: () => ({ talk: 0.42 }),
  voice: (look, { mouth }) => (look.open ? (level) => void (mouth.scale.y = 1 + 0.45 * level) : undefined),
  lips: 'pony',
}
