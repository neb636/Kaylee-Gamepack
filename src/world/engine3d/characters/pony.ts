// A foal on the shared rig. Face and mane in head radii, body and tail in heights.
// The coat fits inside the standard outfits. All the markings are in the skin.
import { CatmullRomCurve3, Color, MathUtils, TubeGeometry, Vector3, type BufferGeometry } from 'three'
import { bake, P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { Look } from './look'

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

// Stretch the lower rings into a broad jaw. The nose grows from the same skin as the
// forehead, with a narrower bridge between the eyes and a rounder end below them.
const headHeight = 0.94
function cheekWidth(y: number) {
  const jaw = Math.max(0, -y)
  return 1 - 0.135 * y + 0.16 * jaw ** 2 + 0.23 * jaw ** 4
}

function profile(x: number, y: number, z: number) {
  const jaw = Math.max(0, -y)
  const bridge = 0.15 * bell((y + 0.28) / 0.35) * bell(x / 0.28)
  const nose = 0.355 * bell((y + 0.485) / 0.225) * bell(x / 0.465)
  const chin = 0.31 * bell((y + 0.726) / 0.19) * bell(x / 0.55)
  return z + 0.46 * jaw ** 3 + (bridge + nose + chin) * smoothstep(z, 0, 0.56)
}

// Place the smile and nostrils on the same contour, in head radii.
function front(x: number, y: number) {
  const v = y / headHeight
  return profile(x, v, Math.sqrt(1 - v * v - (x / cheekWidth(v)) ** 2))
}

export function ponyHead(look: Look, { R, headY }: Frame) {
  const { fur, light, dark } = look
  const [root, streak = root] = look.mane ?? [dark]
  const head: BufferGeometry[] = []
  const detail: BufferGeometry[] = []
  const cream = new Color(light)
  const rose = new Color('#F77E81')
  const skull = sculpt(fur, 96, (p) => {
    // Concentrate each ring's vertices at the front for a smooth blaze and smile.
    const angle = -0.52 * p.x
    const z = p.z * Math.cos(angle) - p.x * Math.sin(angle)
    p.x = (p.x * Math.cos(angle) + p.z * Math.sin(angle)) * cheekWidth(p.y)
    p.z = profile(p.x, p.y, z)
    p.y *= headHeight
  })
  head.push(
    paint(skull, (x, y, z) => {
      const side = Math.abs(x)
      const blaze = 0.1 + 0.09 * bell((y - 0.28) / 0.13) + 0.33 * smoothstep(-y, 0.1, 0.39)
      const white = Math.max(
        smoothstep(blaze - side, -0.055, 0.055) * smoothstep(0.47 - y, 0, 0.12),
        smoothstep(-y - 0.34 - 0.155 * bell((side - 0.65) / 0.24), -0.055, 0.055),
      )
      const blush = look.blush === false ? 0 : bell((side - 0.6) / 0.24) * bell((y + 0.28) / 0.12)
      const pink = 0.5 * smoothstep(z, 1.21, 1.405) * smoothstep(y, -0.57, -0.38)
      return new Color(fur).lerp(cream, white * smoothstep(z, 0.1, 0.62)).lerp(rose, pink + blush * smoothstep(z, 0, 0.6))
    }),
  )
  for (const s of [-1, 1]) {
    const x = s * 0.145
    const y = -0.35
    detail.push(P.sphere(0.048, dark, { at: [x, y, front(x, y)], rot: [-0.58, s * 0.62, -s * 0.35], scale: [1, 0.72, 0.45] }))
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
  const mane = [
    lock(
      root,
      [
        [0, 1.005, 0.2],
        [0, 0.89, -0.4],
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
        [-0.16, 0.99, 0.27],
        [-0.12, 0.81, 0.57],
        [0, 0.58, 0.82],
        [0.215, 0.345, 0.978],
      ],
      0.21,
      0.17,
    ),
    lock(
      streak,
      [
        [-0.15, 0.975, 0.37],
        [-0.08, 0.815, 0.655],
        [0.13, 0.7, 0.755],
        [0.415, 0.59, 0.806],
      ],
      0.15,
      0.135,
    ),
    lock(
      root,
      [
        [0.135, 1.115, -0.045],
        [-0.01, 0.995, 0.03],
        [-0.12, 0.9, 0.26],
        [-0.09, 0.7, 0.39],
      ],
      0.14,
      0.24,
    ),
  ]
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++) {
      const y = 0.91 - i * 0.42
      mane.push(
        lock(
          i === 1 ? streak : root,
          [
            [0, y, -0.45],
            [s * 0.24, y - 0.32, -0.81],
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

  const mouthZ = front(0, -0.55)
  const smile = new CatmullRomCurve3(
    Array.from({ length: 13 }, (_, i) => {
      const t = i / 6 - 1
      const x = 0.25 * t
      const y = -0.584 + 0.077 * t * t
      const z = front(x, y) + 0.004
      return new Vector3(x, y + 0.55, z - mouthZ).multiplyScalar(R)
    }),
  )
  const rest = [bake(new TubeGeometry(smile, 24, 0.019 * R, 8), '#652F37', {}, true)]
  for (const t of [0, 1]) rest.push(P.sphere(0.023 * R, '#652F37', { at: smile.getPoint(t).toArray() }))
  const mouth: V3 = [0, headY - 0.55 * R, mouthZ * R]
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
