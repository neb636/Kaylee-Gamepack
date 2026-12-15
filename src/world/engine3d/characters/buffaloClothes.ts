// Clothes for the base water buffalo (buffaloBase.ts), cut to its body and kept apart from it: every buffalo shares the
// one bare body and gets its own outfit from its Look (`outfit.kind`, `color`, `shorts`, `lace`) and extras (`cone-hat`,
// `bracelet`). The cloth is the body's own surface a little further out, so it fits a chubby buffalo too. To give a
// buffalo something new to wear, add it here and leave the body alone. Sizes are in heights H, like the body's.
import { Color, TorusGeometry, Vector3, type BufferGeometry } from 'three'
import { smoothstep } from '../../../sdk/math'
import { bake, P, sculpt, type V3 } from '../geo'
import { BUFFALO_TRUNK as BODY, buffaloArmLine, buffaloArmThick, buffaloLegX, LEG_R } from './buffaloBase'
import type { Look } from './look'
import { limb, shell, trunkAt } from './rings'

/** How far the cloth stands off the fur. */
const CLOTH = 0.011
/** Where the tummy is fullest: below it a top hangs straight down instead of following the fur back in. */
const FULL = 0.25
const GOLD = '#E8B85C'
const STRAW = '#F2D38B'
const light = (c: string) => '#' + new Color(c).lerp(new Color('#FFFFFF'), 0.3).getHexString()
const dark = (c: string, k = 0.16) => '#' + new Color(c).lerp(new Color('#1E1830'), k).getHexString()

const HEM = { tee: 0.2, polo: 0.2, blouse: 0.2, shirt: 0.205, dress: 0.115 } as const

/** The top, the shorts and their trimmings. `plain`: the little flat things (buttons), which never glow. */
export function buffaloOutfit(look: Look, round: V3): { main: BufferGeometry[]; plain: BufferGeometry[] } {
  const main: BufferGeometry[] = []
  const plain: BufferGeometry[] = []
  const o = look.outfit
  if (!o) return { main, plain }
  const H = look.height
  const chub = look.chub ?? 1
  const k = 1 + (chub - 1) * 0.6
  const hem = HEM[o.kind]
  /** Extra room at a height: the cloth hangs from the tummy, and a dress swings out. */
  const room = (y: number) => {
    const hang = y < FULL ? BODY.wide(FULL) - BODY.wide(y) : 0
    return hang + (o.kind === 'dress' ? 0.06 * smoothstep(0.36, hem, y) : 0.006 * smoothstep(FULL + 0.04, hem, y))
  }
  const trimmed = dark(o.color, 0.1)
  main.push(shell(BODY, H, round, 0.535, hem, CLOTH, 34, 72, (_p, y) => (o.kind !== 'dress' && y < hem + 0.016 ? trimmed : o.color), room))

  /** A point on the cloth at (x, y), `out` off it. */
  const on = (x: number, y: number, out = 0) => {
    const turn = Math.asin(Math.max(-1, Math.min(1, x / (BODY.wide(y) + CLOTH + room(y)))))
    return trunkAt(BODY, H, round, y, turn, CLOTH + room(y) + out)
  }
  /** A flat piece sewn on the front: a soft-cornered patch between four corners (x, y), from a top one going round. */
  const patch = (color: string, corners: [number, number][], thick: number, out = 0, square = 0.85) => {
    // (The left twin of a pair comes mirrored: turned round, or its faces would point in.)
    const c = corners[0][0] > corners[1][0] ? [corners[1], corners[0], corners[3], corners[2]] : corners
    return sculpt(color, 36, (p) => {
      const long = Math.max(Math.abs(p.x), Math.abs(p.y))
      const grow = long > 1e-4 ? 1 + (Math.hypot(p.x, p.y) / long - 1) * square : 1
      const u = (p.x * grow + 1) / 2
      const v = (1 - p.y * grow) / 2
      const at = (i: 0 | 1) => (c[0][i] * (1 - u) + c[1][i] * u) * (1 - v) + (c[3][i] * (1 - u) + c[2][i] * u) * v
      p.copy(on(at(0), at(1), out + p.z * thick))
    })
  }
  const button = (y: number, color: string, r = 0.0115) => {
    const p = on(0, y, 0.004)
    plain.push(P.sphere(r * H, color, { at: [p.x, p.y, p.z], scale: [1, 1, 0.55] }, 18))
  }
  const collar = (color: string) => {
    for (const s of [-1, 1]) main.push(patch(color, [[s * 0.006, 0.478], [s * 0.098, 0.5], [s * 0.088, 0.444], [s * 0.044, 0.418]], 0.007, 0.006, 0.7))
  }

  if (o.kind === 'shirt') {
    // A fisherman's shirt: an open collar, a placket with gold buttons, and a chest pocket.
    main.push(patch(trimmed, [[-0.015, 0.46], [0.015, 0.46], [0.015, hem + 0.004], [-0.015, hem + 0.004]], 0.004, 0, 1))
    collar(light(o.color))
    for (const y of [0.4, 0.35, 0.3, 0.25]) button(y, GOLD)
    main.push(patch(o.color, [[0.045, 0.385], [0.112, 0.385], [0.108, 0.315], [0.049, 0.315]], 0.005, 0.002))
    main.push(patch(trimmed, [[0.043, 0.389], [0.114, 0.389], [0.113, 0.371], [0.044, 0.371]], 0.005, 0.005, 1))
  } else if (o.kind === 'polo') {
    collar(light(o.color))
    for (const y of [0.405, 0.36]) button(y, '#FFFFFF', 0.0095)
  } else if (o.kind === 'blouse' || o.kind === 'dress') {
    const trim = o.lace ?? '#FFFFFF'
    for (const s of [-1, 1]) main.push(patch(trim, [[s * 0.004, 0.476], [s * 0.1, 0.498], [s * 0.088, 0.438], [s * 0.012, 0.424]], 0.006, 0.005, 0.25))
    if (o.kind === 'blouse') for (const y of [0.385, 0.325, 0.265]) button(y, o.lace ?? '#FFE7A8', 0.0095)
  }

  if (o.shorts) {
    // Round the hips, then two short straight legs, each with a hem.
    const shorts = o.shorts
    main.push(shell(BODY, H, round, 0.29, 0.11, 0.007, 18, 64, () => shorts))
    for (const s of [-1, 1]) main.push(limb((t) => new Vector3(s * buffaloLegX(chub), 0.215 - 0.11 * t, 0.002).multiplyScalar(H), (t) => (LEG_R + 0.013 + 0.008 * t) * k * H, 12, 44, { from: shorts, to: dark(shorts), edge: 0.84, tuck: 0.016 * H, upright: true }))
  }
  return { main, plain }
}

/** What an arm wears, on its pivot: the sleeve, and gold beads round the wrist (`bracelet`). */
export function buffaloArmWear(look: Look, s: number): BufferGeometry[] {
  return [...sleeve(look, s), ...(look.extras?.includes('bracelet') ? bracelet(look.height, s) : [])]
}

function bracelet(H: number, s: number) {
  const path = buffaloArmLine(H, s)
  const at = 0.625
  const mid = path(at)
  const along = path(at + 0.02).sub(path(at - 0.02)).normalize()
  const side = new Vector3().crossVectors(along, new Vector3(0, 0, 1)).normalize()
  const up = new Vector3().crossVectors(side, along)
  const r = (buffaloArmThick(at) + 0.003) * H
  return Array.from({ length: 16 }, (_, i) => {
    const a = (i / 16) * Math.PI * 2
    const p = mid.clone().addScaledVector(side, Math.cos(a) * r).addScaledVector(up, Math.sin(a) * r)
    return P.sphere(0.0125 * H, GOLD, { at: [p.x, p.y, p.z] }, 14)
  })
}

/** A fisherman's straw hat (head-local): a cone sitting between the horns, tipped back a little off the brows, with a
 *  rolled rim and two woven rings. The hair tucks in under it (buffaloBase.ts HATS). */
export function buffaloConeHat({ R, headY }: { R: number; headY: number }): BufferGeometry[] {
  const [wide, tall] = [1.12, 0.74]
  const woven = dark(STRAW, 0.12)
  const ring = (k: number, tube: number, color: string) => bake(new TorusGeometry(wide * k, tube, 8, 64), color, { at: [0, tall * (0.5 - k), 0], rot: [Math.PI / 2, 0, 0] }, true)
  const parts = [P.cone(wide, tall, STRAW, {}, 64), ring(0.985, 0.035, woven), ring(0.68, 0.014, woven), ring(0.36, 0.014, woven)]
  for (const g of parts) g.rotateX(-0.1).scale(R, R, R).translate(0, headY + (0.8 + tall / 2) * R, -0.02 * R)
  return parts
}

/** A short sleeve (none with no outfit). It starts as a ball round the pivot, so it meets the top in the
 *  same line wherever the arm swings, and its end tucks in, so the cuff is a real edge. */
function sleeve(look: Look, s: number): BufferGeometry[] {
  const o = look.outfit
  if (!o) return []
  const H = look.height
  const path = buffaloArmLine(H, s)
  const to = o.kind === 'shirt' ? 0.46 : 0.38
  const ball = 0.069 * H
  const out = path(0.2).normalize()
  const cuff = path(to)
  const reach = cuff.length()
  const along = (t: number) => (reach + ball) * t - ball
  const line = (t: number) => {
    const d = along(t)
    return d <= 0 ? out.clone().multiplyScalar(d) : out.clone().multiplyScalar(d).lerp(cuff.clone().multiplyScalar(d / reach), d / reach)
  }
  const radius = (t: number) => {
    const d = along(t)
    return d < 0 ? Math.sqrt(Math.max(0, ball ** 2 - d * d)) : ball + ((buffaloArmThick(to) + 0.015) * H - ball) * (d / reach)
  }
  return [limb(line, radius, 24, 40, { from: o.color, to: o.lace ?? dark(o.color, 0.1), edge: 0.9, tuck: 0.018 * H, upright: true })]
}
