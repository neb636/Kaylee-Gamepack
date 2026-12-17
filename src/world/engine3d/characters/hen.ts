// A hen on the shared rig. The cheek and bill are in head radii R, the body in heights H.
// All the plumage belongs to the bird. A top, when requested, goes over the bare torso.
import { beginLeg } from './legs'
import { Color, MathUtils, Vector3, type BufferGeometry } from 'three'
import type { Bag } from '../dispose'
import { P, sculpt, solidMix, type V3 } from '../geo'
import type { Frame, Rig } from './animal'
import type { EyeProps, Look } from './look'
import { birdSkin } from './pelican'
import type { SpeciesKit } from './kit'

const { smoothstep } = MathUtils

// The head is broadest just below the eyes, with a shorter, flatter sweep to the chin.
const breadth = (t: number) => 1 - 0.16 * t + 0.09 * t * t
const depth = (t: number) => 0.88 - 0.07 * t
const cheek = (t: number) => 0.82 * t + 0.07 * t * t
function front(x: number, y: number) {
  const t = 2 * y / (0.82 + Math.sqrt(Math.max(0, 0.82 ** 2 + 0.28 * y)))
  return 0.09 + depth(t) * Math.sqrt(Math.max(0, 1 - t * t - (x / breadth(t)) ** 2))
}

export function henFrame(look: Look, eye: EyeProps): Frame {
  const H = look.height, R = 0.262 * H, headY = 0.194 * H
  return {
    H, R, headY,
    shoulder: [0.185 * H * (look.chub ?? 1), 0.46 * H, 0.041 * H],
    eyeX: 0.45 * R * eye.spacing, eyeY: (0.096 + eye.y) * R, eyeSize: 0.19 * R, lift: 0,
    on: (x, y, lift = 0) => [x, headY + y, front(x / R, y / R) * R + lift],
    turnTo: (x) => [0, Math.asin(MathUtils.clamp(x / R, -1, 1)), 0],
  }
}

export function henHead(look: Look, { R, headY, on }: Frame) {
  const { fur } = look
  const scale: V3 = [R, R, R]
  const skull = sculpt(fur, 64, (p) => p.set(p.x * breadth(p.y), cheek(p.y), 0.09 + p.z * depth(p.y)))
  const main = [skull]
  const plain: BufferGeometry[] = []
  // Diffuse blush painted into the cheeks, so a turn never shows the edge of a disc.
  if (look.blush !== false) {
    const { position: p, color } = skull.attributes
    const rose = new Color('#FF8792'), tint = new Color()
    for (let i = 0; i < p.count; i++) {
      if (p.getZ(i) < 0.32) continue
      const d = ((Math.abs(p.getX(i)) - 0.606) / 0.258) ** 2 + ((p.getY(i) + 0.226) / 0.172) ** 2
      tint.set(fur).lerp(rose, 0.89 * (1 - smoothstep(d, 0, 1.12)))
      color.setXYZ(i, tint.r, tint.g, tint.b)
    }
    for (const s of [-1, 1]) for (const dx of [-0.052, 0.052]) {
      const x = (s * 0.61 + dx) * R
      plain.push(P.sphere(0.012 * R, '#FFE3D6', { at: on(x, -0.2 * R, 0.002 * R), rot: [0, s * 0.56, -0.38], scale: [0.75, 1.65, 0.5] }, 8))
    }
  }
  skull.scale(...scale).translate(0, headY, 0)

  // Short down sweeping back from the cheeks in three soft points.
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) {
    main.push(sculpt(fur, 14, (p) => {
      const t = (1 - p.y) / 2
      const taper = 1.22 - 0.45 * t
      const curl = (1 - i / 3) * 0.089 * t ** 3
      p.set(s * (0.792 - i * 0.04 + 0.217 * t) + p.x * 0.142 * taper,
        0.084 - i * 0.077 - t * (0.357 + 0.078 * i) + curl,
        0.035 - 0.399 * t + p.z * 0.209 * taper)
    }, { scale, at: [0, headY, 0] }))
  }

  // Scallops follow the crown front to back. The high middle lobe leans a little to one side.
  const comb = look.cap ?? '#ED4644'
  for (const [x, y, z, h, lean] of [
    [0.082, 0.855, 0.47, 0.237, -0.16], [-0.006, 0.973, 0.208, 0.334, 0.13],
    [-0.125, 0.944, -0.064, 0.274, 0.2], [-0.185, 0.826, -0.315, 0.187, 0.27],
  ]) {
    main.push(sculpt(comb, 20, (p) => {
      const t = (p.y + 1) / 2
      p.set(x + p.x * (0.118 + 0.04 * t) - lean * 0.26 * t, y + h * p.y, z + 0.208 * p.z - lean * h * p.y)
    }, { scale, at: [0, headY, 0] }))
  }
  const mouth: V3 = [0, headY - 0.085 * R, 0.922 * R]
  return { main, plain, mouth }
}

// A short bill, curved up at both corners. Each section runs round the bill in the y-z plane.
// The inside of the lower bill runs right back to the hinge, keeping the smile filled at every opening.
export function henBeak(look: Look, R: number, bag: Bag): NonNullable<Rig['beak']> {
  const { dark: gold, open: smiling } = look
  const upper = sculpt(gold, 32, (p) => {
    const w = 1 - p.y * p.y
    const ridge = 0.025 * w ** 5 - 0.032 * w
    p.set(0.255 * p.y, ridge + p.z * (0.034 + (p.z > 0 ? 0.119 * w ** 2 : 0)), 0.014 + 0.24 * p.x)
  }).scale(R, R, R)
  const top = solidMix([upper], [], bag)
  const profile = [
    [0.015, -0.08], [0.008, 0.108], [-0.08, 0.104], [-0.18, 0.117],
    [-0.222, 0.157], [-0.231, 0.184], [-0.245, 0.191], [-0.261, 0.193],
    [-0.274, 0.177], [-0.282, 0.14], [-0.268, 0.048], [-0.194, -0.103],
  ]
  const rings = Array.from({ length: 33 }, (_, i) => {
    const a = (i / 32 - 0.5) * Math.PI * 0.99
    const q = Math.cos(a)
    return profile.map(([y, z]) => new Vector3(0.237 * Math.sin(a), y * q, z * q + 0.01))
  })
  const lower = birdSkin(rings, (_, j) => j <= 2 ? '#471628' : j <= 5 ? '#802536' : gold)
  lower.scale(R, R, R)
  const tongue = P.sphere(0.137 * R, '#FF7183', { at: [0, -0.19 * R, 0.118 * R], scale: [1, 0.52, 0.35], rot: [0.46, 0, 0] }, 22)
  const bottom = solidMix([lower], [tongue], bag)
  return {
    top, bottom, k: 0,
    open(k) {
      this.k = k
      top.rotation.x = -0.11 * k
      bottom.rotation.x = 0.17 * k
      bottom.scale.y = smiling ? 1 + 0.26 * k : 0.22 + 0.98 * k
    },
  }
}

/** A folded wing, hanging down and back from the shoulder. The short rows overlap the long flight feathers. */
export function henWing(look: Look, s: number) {
  const { height: H, fur, light } = look
  const [peach, lilac, rose] = look.plumage ?? [light, fur, light]
  const scale: V3 = [H, H, H]
  const parts = [sculpt(fur, 24, (p) => {
    const t = (1 - p.y) / 2
    p.set(s * (0.043 * Math.sin(Math.PI * t)) + p.x * 0.057,
      0.05 - 0.253 * t - p.z * 0.057, 0.021 - 0.136 * t + p.z * 0.087)
  }, { scale })]
  // Sweep the outer face over the belly and tuck its tips back in.
  const feather = (color: string, start: number, end: number, z: number, back: number, out: number, wide: number) =>
    sculpt(color, 12, (p) => {
      const t = (1 - p.y) / 2
      const d = start + (end - start) * t
      const span = p.z * wide * (1.24 - 0.55 * t)
      const x = out * (0.49 + 0.51 * smoothstep(t, 0, 0.46)) + 0.047 * Math.sin(10 * d) - 0.62 * (z - back * t + 0.07) ** 2
      p.set(s * x + p.x * 0.024, -d - 0.65 * span, z - back * t + 0.78 * span)
    }, { scale })
  for (let i = 0; i < 4; i++) {
    const a = i / 3
    parts.push(feather(rose, 0.029 + 0.034 * a, 0.175 + 0.093 * a + 0.024 * Math.sin(a * Math.PI), -0.076 + 0.158 * a, 0.166, 0.043, 0.053))
    parts.push(feather(i % 2 ? peach : lilac, 0.02, 0.126 + 0.084 * a, -0.062 + 0.147 * a, 0.12, 0.061, 0.05))
    parts.push(feather(i % 2 ? lilac : peach, -0.007, 0.09 + 0.055 * a, -0.052 + 0.141 * a, 0.088, 0.076, 0.043))
  }
  // Small cream coverts soften the join between the folded feathers and the shoulder.
  for (let i = 0; i < 3; i++) {
    parts.push(feather(fur, -0.038, 0.041 + i * 0.022, -0.029 + 0.055 * i, 0.061, 0.094, 0.046))
  }
  return parts
}

export function henTail(look: Look) {
  const { height: H, fur, light } = look
  const [peach, lilac, rose] = look.plumage ?? [light, fur, light]
  const root: V3 = [0, 0.303 * H, -0.175 * H]
  // Arch over, then curl down at the tips. The thick axis of each plume follows the bend.
  const plume = (color: string, spread: number, rise: number, length: number, arch: number) =>
    sculpt(color, 18, (p) => {
      const t = (1 - p.y) / 2
      const dy = rise + arch * 4 * (1 - 2 * t)
      const w = (1.36 - 0.83 * t) * p.z * 0.065 / Math.hypot(dy, length)
      p.set(spread * t + p.x * 0.06, t * (rise + arch * 4 * (1 - t)) - w * length, -length * t - w * dy)
    }, { scale: [H, H, H], at: root })
  const parts = [plume(peach, 0, 0.164, 0.319, 0.141)]
  for (const s of [-1, 1]) {
    parts.push(plume(lilac, 0.137 * s, 0.067, 0.302, 0.14))
    parts.push(plume(rose, 0.162 * s, -0.016, 0.239, 0.097))
  }
  return { root, parts }
}

// One profile for the down, breast feathers and anything worn on top.
function breast(y: number, angle: number, chub: number, offset = 0) {
  const t = (y - 0.346) / 0.234
  const r = Math.sqrt(Math.max(0, 1 - t * t)) * (1 - 0.108 * t) * 0.246 * chub + offset
  return new Vector3(r * Math.sin(angle), y, r * 1.07 * Math.cos(angle) - 0.018 + 0.028 * t)
}

/** Optional sleeveless top, on its own mesh. The hem turns under and the neck tucks under the ruff. */
export function henTop(look: Look, color: string) {
  const H = look.height
  const cut = [[0.225, -0.004], [0.217, 0.006], [0.221, 0.012], [0.235, 0.013]]
  for (let i = 0; i <= 15; i++) cut.push([0.25 + i * 0.019, 0.008])
  cut.push([0.549, -0.003])
  const rings = cut.map(([y, offset]) => Array.from({ length: 40 }, (_, j) =>
    breast(y, j / 40 * Math.PI * 2, look.chub ?? 1, offset)))
  return birdSkin(rings, () => color).scale(H, H, H)
}

export function henBody(look: Look) {
  const { height: H, fur, light, chub = 1 } = look
  const scale: V3 = [H, H, H]
  const leg = look.ear ?? look.dark
  const parts = [sculpt(fur, 40, (p) => {
    p.copy(breast(0.346 + 0.234 * p.y, Math.atan2(p.x, p.z), chub))
  }, { scale })]
  // Warm shadow beneath the overlapping feathers and a pale patch over the breast.
  const { position: p, color } = parts[0].attributes
  const cream = new Color(fur), honey = new Color(light), tint = new Color()
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i) / H
    const chest = smoothstep(p.getZ(i) / H, 0, 0.19)
    tint.copy(cream).lerp(honey, 0.21 * (1 - chest))
    tint.multiplyScalar(1 - 0.19 * smoothstep(y, 0.4, 0.52) - 0.07 * (1 - chest))
    color.setXYZ(i, tint.r, tint.g, tint.b)
  }
  // The soft ruff falls from the throat and follows the curve of the breast.
  for (let i = -4; i <= 4; i++) {
    const a = i * 0.292
    parts.push(sculpt(light, 12, (p) => {
      const t = (1 - p.y) / 2
      const y = 0.567 - (0.134 - 0.038 * Math.abs(a) + (i % 2 ? 0 : 0.012)) * t
      const angle = a * (0.79 + t * 0.21) + p.x * (0.26 - 0.105 * t)
      p.copy(breast(y, angle, chub, 0.018 * p.z + 0.015 * t))
    }, { scale }))
  }

  // Ankles widen into a foot with three splayed toes and a shorter toe behind.
  for (const s of [-1, 1]) {
    const endLeg = beginLeg(s, parts)
    const x = 0.08 * s
    parts.push(sculpt(leg, 16, (p) => {
      const r = 0.019 + 0.011 * p.y ** 2
      p.set(x + p.x * r - s * p.y * 0.006, 0.096 + 0.091 * p.y, p.z * r - 0.01 * p.y - 0.006 * (1 - p.y ** 2))
    }, { scale }))
    parts.push(P.sphere(0.03 * H, leg, { at: [(x + 0.005 * s) * H, 0.023 * H, 0.012 * H], scale: [1, 0.76, 1.3] }, 16))
    for (const a of [-0.74, 0, 0.74, Math.PI]) {
      const length = a === Math.PI ? 0.052 : a ? 0.089 : 0.106
      const rot: V3 = [Math.PI / 2, 0, -(a + 0.1 * s)]
      parts.push(sculpt(leg, 12, (p) => {
        const t = (1 + p.y) / 2
        const r = 0.021 - 0.005 * t
        p.set(p.x * r, t * length, p.z * r - 0.005 * (1 - t))
      }, { at: [(x + s * 0.005) * H, 0.016 * H, 0.009 * H], scale, rot }))
    }
    endLeg()
  }
  return parts
}

export const henKit: SpeciesKit = {
  frame: henFrame,
  body: (look) => ({ outlined: henBody(look) }),
  arm: (look, s) => ({ outlined: henWing(look, s) }),
  head(look, f) {
    const face = henHead(look, f)
    return { outlined: face.main, plain: face.plain, mouth: face.mouth }
  },
  tail: henTail,
  clothes: { top: { name: 'hen', build: henTop } },
  // The cooks' tasting faces squash the whole mouth. Both halves follow that pose as well as the voice.
  beak: henBeak,
  // Turn the folded feathers forward so the whole fan shows beside the cheek.
  wave: { pitch: 1.32, lift: 1.97, flap: 0.22 },
  walkStyle: 'bird',
  radius: 0.272,
}
