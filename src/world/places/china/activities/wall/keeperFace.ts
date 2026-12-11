import { Color, type Group, type Vector3 } from 'three'
import { addBrows, addEyes, browProps, eyeProps } from '../../../../engine3d/characters/eyes'
import type { EyeProps } from '../../../../engine3d/characters/look'
import type { Bag } from '../../../../engine3d/dispose'
import { Sculpt, cream, fur, gold, joint, mix, peach } from './keeperArt'

const honey = '#ffce51'
const locks = (_p: Vector3, t: number) => mix('#ef7813', '#ffe582', t ** 1.7)
const spot = (x: number, y: number) => Math.exp(-x * x - y * y)

// A heart of pale fur, fading to powder blue around the eyes and warm coral on the cheeks.
function coat(p: Vector3) {
  const x = Math.abs(p.x)
  const y = p.y
  const c = fur(p, 0)
  if (p.z < 0) return c
  const mask = Math.min(Math.hypot((x - 0.347) / 0.427, (y + 0.04) / 0.646), Math.hypot(x / 0.65, (y + 0.39) / 0.49))
  c.lerp(new Color(cream), Math.min(1, Math.max(0, (1.06 - mask) * 10)))
  c.lerp(new Color('#a5deea'), 0.8 * spot((x - 0.29) / 0.37, (y + 0.056) / 0.35))
  return c.lerp(new Color('#ff8464'), 0.97 * spot((x - 0.52) / 0.165, (y + 0.34) / 0.115))
}

export function keeperFace(head: Group, bag: Bag, props?: Partial<EyeProps>) {
  const a = new Sculpt(bag)
  const skull = a.oval([0, 0, 0], [0.325, 0.302, 0.279], coat, 0, 144, p => {
    p.x *= 1 + 0.09 * spot(0, (p.y + 0.32) * 4)
    if (p.z > 0) p.z += 0.08 * p.z * (1 - p.z)
  })
  for (const s of [-1, 1]) {
    // Deep, curled ears with a sunlit rim.
    a.oval([s * 0.333, -0.021, 0], [0.118, 0.134, 0.065], fur, -s * 0.55, 40)
    a.oval([s * 0.347, -0.02, 0.029], [0.089, 0.106, 0.045],
      p => mix('#b73f32', '#ffcf91', 1.14 - p.z * 0.86 - p.y * 0.29), -s * 0.55, 40)
    a.oval([s * 0.319, -0.054, 0.062], [0.037, 0.043, 0.019], peach, s * 0.5)
    for (let i = 0; i < 3; i++) {
      const h = -0.025 - i * 0.053
      a.stroke([[s * 0.175, h, 0.101], [s * (0.256 - i * 0.015), h - 0.057, 0.11],
        [s * (0.371 - i * 0.036), h - 0.01 - i * 0.034, 0.098]], [0.094, 0.082, 0.049, 0.001], locks, 16)
    }
    // Side-swept locks, with tips that break the outline from behind as well.
    for (let i = 0; i < 3; i++) {
      const z = 0.09 - i * 0.098
      a.stroke([[s * 0.103, 0.121, z], [s * 0.201, 0.175, z], [s * 0.279, 0.256 - i * 0.019, z - 0.062]],
        [0.062, 0.084, 0.045, 0.001], locks, 16)
    }
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.073
    const y = 0.454 - 0.044 * Math.abs(i) + i * 0.008
    a.stroke([[x - 0.038, 0.151, 0.039], [x - 0.021, 0.244, 0.044], [x + 0.022, y - 0.05, 0.008],
      [x + 0.097, y, -0.058]], [0.095, 0.102, 0.085, 0.045, 0.001], locks, 20)
  }
  // Smaller flicks at the edge of the crest. Carry the sweep over the crown to the nape.
  for (let i = -3; i <= 3; i++) {
    const x = 0.057 * i
    const y = 0.392 - 0.013 * i * i
    a.stroke([[x - 0.04, 0.172, 0.083], [x - 0.03, 0.259 - i * i * 0.01, 0.122],
      [x, y - 0.043, 0.084], [x + 0.052, y + 0.018 * Math.cos(i * 4), 0.027]],
      [0.025, 0.052, 0.031, 0.001], locks)
    a.stroke([[x, 0.116, -0.105], [x, 0.212 - 0.008 * i * i, -0.142],
      [x + 0.068, y - 0.05, -0.152]], [0.027, 0.079, 0.047, 0.001], locks)
  }
  a.oval([0, -0.129, 0.234], [0.137, 0.09, 0.074], p => mix('#ffc08b', '#fff3d5', 0.6 + p.y * 0.46), 0, 48)
  a.oval([0, -0.079, 0.296], [0.039, 0.019, 0.019], p => mix('#bf6661', '#ffb29b', 0.5 + p.y * 0.55), 0, 32, p => { p.x *= 1 + 0.42 * p.y })
  for (const s of [-1, 1]) a.oval([s * 0.016, -0.08, 0.312], [0.006, 0.003, 0.003], '#81352e', s * 0.57)
  a.finish(head)

  // Paired cloud scrolls on a fine gold band.
  for (const s of [-1, 1]) {
    const points: [number, number, number][] = [[s * 0.306, 0.073, -0.071], [s * 0.298, 0.1, 0.066],
      [s * 0.225, 0.157, 0.168], [s * 0.123, 0.192, 0.204]]
    for (let i = 1; i <= 12; i++) {
      const angle = i * Math.PI / 24
      points.unshift([s * 0.31 * Math.cos(angle), 0.073, -0.071 - 0.21 * Math.sin(angle)])
    }
    for (let i = 0; i <= 20; i++) {
      const t = i / 20
      const angle = -1.19 - t * 5.94
      const r = 0.059 - 0.043 * t
      points.push([s * (0.059 + r * Math.cos(angle)), 0.24 + r * Math.sin(angle), 0.204 - 0.023 * Math.sin(angle)])
    }
    a.stroke(points, [0.009, 0.013, 0.014, 0.01], honey)
    a.oval(points[points.length - 1], [0.012, 0.012, 0.012], gold)
  }
  a.finish(head, true)

  const eye = eyeProps({ style: 'round', color: '#984415', iris: 1.04, pupil: 0.67, cheek: 0.08, ...props })
  const o = { x: 0.109 * eye.spacing, y: -0.017, size: 0.081, R: 0.325, yaw: (x: number) => x * 3 }
  const eyes = joint(head, 0, o.y, 0)
  addEyes(eyes, eye, [skull], o, bag)
  const brow = browProps(eye.brow === undefined ? { color: '#854025', length: 0.8, angle: -5 } : eye.brow)
  if (brow) addBrows(joint(head, 0, 0, 0), brow, eye, [skull], o, bag)

  const mouth = joint(head, 0, -0.145, 0.306)
  a.oval([0, 0, 0], [0.079, 0.027, 0.009], '#61202a', 0, 40, p => {
    p.y += p.x * p.x * (1.06 - p.y * 0.72)
    p.z -= 1.37 * p.x * p.x
  })
  a.oval([0.002, -0.015, 0.006], [0.04, 0.012, 0.004], '#ff7880')
  a.oval([0, 0.023, 0.004], [0.037, 0.006, 0.004], '#fff9df')
  a.finish(mouth)
  return { eyes, mouth }
}
