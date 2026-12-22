// The storybook penguin's head and knitted scarf (`sculpted: true` on a penguin look; from the user's reference
// picture). The body, flippers and feet stay the sea birds' (seaBird.ts), so it waddles and waves like the others.
import { Color, Vector3, type BufferGeometry } from 'three'
import { P, sculpt, type V3 } from '../geo'
import type { Frame } from './animal'
import type { Look } from './look'
import { skin } from './otter'

const AROUND = 120
/** Where the face's middle looks: a little below straight ahead (radians). */
const DIP = 0.3

/** How far the white face reaches from its middle at each angle round it (radians): a tall oval over each eye and wide
 *  cheeks under them, so the dark crown comes down to the beak in a point. */
const EDGE = (() => {
  const ovals = [[0.46, 0.36, 0.42, 0.47], [-0.46, 0.36, 0.42, 0.47], [0, -0.2, 0.98, 0.5]]
  const reach = Array.from({ length: AROUND }, (_, j) => {
    const a = (j / AROUND) * Math.PI * 2
    return Math.max(...ovals.map(([x, y, rx, ry]) => {
      // The far side of the oval along this ray.
      const [dx, dy, cx, cy] = [Math.sin(a) / rx, Math.cos(a) / ry, x / rx, y / ry]
      const d = dx * dx + dy * dy
      const b = dx * cx + dy * cy
      const root = b * b - d * (cx * cx + cy * cy - 1)
      return root < 0 ? 0 : (b + Math.sqrt(root)) / d
    }))
  })
  // Round off the corners where the ovals meet.
  for (let k = 0; k < 10; k++) {
    const r = [...reach]
    for (let j = 0; j < AROUND; j++) reach[j] = (r[(j + AROUND - 1) % AROUND] + 2 * r[j] + r[(j + 1) % AROUND]) / 4
  }
  return reach
})()

/** The head: one smooth skin with the face's edge running along a row of it. */
function skull(look: Look, { R, headY }: Frame) {
  const point = (away: number, j: number) => {
    const a = (j / AROUND) * Math.PI * 2
    const x = Math.sin(away) * Math.sin(a)
    const up = Math.sin(away) * Math.cos(a)
    const p = new Vector3(x, up * Math.cos(DIP) - Math.cos(away) * Math.sin(DIP), up * Math.sin(DIP) + Math.cos(away) * Math.cos(DIP))
    // Plump cheeks and a fuller front.
    const cheek = 0.05 * Math.exp(-(((p.y + 0.38) / 0.36) ** 2)) * Math.min(1, Math.abs(p.x) * 1.6)
    p.multiplyScalar((1 + cheek + 0.05 * Math.max(0, p.z)) * R)
    return p.setY(p.y + headY)
  }
  const FACE = 18
  const BACK = 24
  const ring = (i: number) => Array.from({ length: AROUND }, (_, j) =>
    point(i <= FACE ? (EDGE[j] * (i + 0.05)) / (FACE + 0.05) : EDGE[j] + ((Math.PI - 0.02 - EDGE[j]) * (i - FACE)) / BACK, j))
  const rings = Array.from({ length: FACE + BACK + 1 }, (_, i) => ring(i))
  rings.splice(FACE, 0, ring(FACE))
  return skin(rings, (_, i) => (i <= FACE ? look.light : (look.cap ?? look.fur)))
}

/** `outlined` are the head's solids, `plain` the smile line on the beak. */
export function penguinHead(look: Look, f: Frame): { outlined: BufferGeometry[]; plain: BufferGeometry[]; mouth: V3 } {
  const { R, headY } = f
  // A short wide beak, pinched to a soft point in the middle.
  const at: V3 = [0, headY - 0.2 * R, 1.03 * R]
  const beak = sculpt(look.dark, 36, (p) => {
    const mid = 1 - Math.abs(p.x) ** 1.7
    p.set(p.x * 0.215 * R, p.y * (0.075 + 0.055 * mid) * R, p.z * (0.09 + 0.15 * mid) * R)
  }, { at, rot: [0.12, 0, 0] })
  const line = sculpt(new Color(look.dark).multiplyScalar(0.55), 24, (p) => {
    const mid = 1 - Math.abs(p.x) ** 1.7
    p.set(p.x * 0.2 * R, p.y * 0.011 * R - (0.03 + 0.03 * mid) * R, p.z * (0.088 + 0.143 * mid) * R)
  }, { at, rot: [0.12, 0, 0] })
  // Three wisps of down on the crown.
  const tuft = [[-0.035, 0.13, 0.75], [0.0, 0.2, 0.2], [0.03, 0.17, -0.35]].map(([x, h, lean]) =>
    sculpt(look.cap ?? look.fur, 16, (p) => {
      const t = (p.y + 1) / 2
      p.set(p.x * 0.06 * R * Math.sqrt(1.03 - t), t * h * R, p.z * 0.06 * R * Math.sqrt(1.03 - t))
    }, { at: [x * R, headY + 0.975 * R, 0.02 * R], rot: [0.15, 0, lean] }))
  return { outlined: [skull(look, f), beak, ...tuft], plain: [line], mouth: [0, headY - 0.36 * R, 1.06 * R] }
}

/** The breast's surface at a spot in front (heights of 1; the same curve as seaBirdBody). */
function breast(x: number, y: number) {
  const up = Math.max(-1, Math.min(1, (y - 0.33) / 0.315))
  const w = 1 - 0.16 * up
  return 0.294 * w * Math.sqrt(Math.max(0, 1 - up * up - (x / (0.308 * w)) ** 2)) - 0.025 * up
}

/** A knitted scarf: a tall soft band round the neck, a long fringed end over the front and a short one behind it. */
export function penguinScarf(color: string, H: number): BufferGeometry[] {
  const wool = new Color(color)
  const deep = wool.clone().multiplyScalar(0.8)
  // Rows of little V stitches, by where a point is along the wool and across it.
  const knit = (along: number, across: number) => ((along + Math.abs((across % 2) - 1)) % 1 < 0.5 ? wool : deep)
  const [ROUND, TALL] = [192, 20]
  const band = Array.from({ length: ROUND + 1 }, (_, i) => {
    const a = (i / ROUND) * Math.PI * 2
    return Array.from({ length: TALL }, (_, j) => {
      const b = (j / TALL) * Math.PI * 2
      const r = 0.232 + 0.033 * Math.cos(b) + 0.004 * Math.cos(b * 5)
      return new Vector3(Math.sin(a) * r * 1.02, 0.545 + 0.056 * Math.sin(b) + 0.004 * Math.sin(a * 3), Math.cos(a) * r + 0.012)
    })
  })
  const parts = [skin(band, (_, i, j) => knit(i / 4, j / 2.5)).scale(H, H, H)]

  // An end hangs from over the band down the breast: `x` at its top, `slant` how far it swings out by the bottom.
  const end = (x: number, slant: number, half: number, top: number, bottom: number, out: number) => {
    const middle = (y: number) => x + (slant * (top - y)) / (top - bottom)
    const front = (cx: number, y: number) => {
      const over = 0.28 - 0.55 * Math.max(0, 0.53 - y) - 14 * Math.max(0, y - 0.555) ** 2 * 3
      const under = breast(cx, y) + 0.012
      // Ease from the band onto the breast, with no crease.
      return (over + under + Math.sqrt((over - under) ** 2 + 0.0006)) / 2 + out
    }
    const rows = 44
    const rings = Array.from({ length: rows + 1 }, (_, i) => {
      const y = top + ((bottom - top) * i) / rows
      const cx = middle(y)
      const w = half * (0.92 + (0.14 * i) / rows)
      return Array.from({ length: 28 }, (_, j) => {
        const a = (j / 28) * Math.PI * 2
        // A flat strip with round edges.
        const u = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.6
        const v = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** 0.8
        const px = cx + u * w
        return new Vector3(px, y, front(px, y) + v * 0.017)
      })
    })
    parts.push(skin(rings, (p, i) => knit(i / 4, ((p.x - middle(p.y)) / half + 2) * 2.5)).scale(H, H, H))
    const strands = 6
    for (let k = 0; k < strands; k++) {
      const px = middle(bottom) + half * 1.0 * (((k + 0.5) / strands) * 2 - 1)
      parts.push(P.capsule(0.0085 * H, 0.03 * H, k % 2 ? color : deep, { at: [px * H, (bottom - 0.018) * H, (front(px, bottom - 0.018)) * H], rot: [0.1, 0, ((k * 7) % 3 - 1) * 0.08] }))
    }
  }
  end(0.035, -0.015, 0.045, 0.56, 0.44, 0)
  end(0.075, 0.03, 0.055, 0.6, 0.375, 0.016)
  return parts
}
