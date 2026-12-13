// Where everything at Nai Nai's table is, from the size of the play field. The room, the table, the pot and the game
// all read these numbers, so the soup is where the game thinks it is (docs/art.md, "draw from the game's own numbers").
//
// ONE CAMERA: she sits at the round table and looks across it. The friends face her from the far side; the table top,
// the turning tray, the pot's rim and every plate are circles seen at the same tilt (an ellipse `K` times as tall as
// it is wide). A friend at the side of a round table is a little nearer, so they sit a little lower on the screen.
import { clamp } from '../../../../../sdk'
import { tapMin } from '../../../../kit/tapMin'

/** The tilt: how tall a circle on the table looks, as a share of its width. */
export const K = 0.38

export interface Point {
  x: number
  y: number
}

export interface Geo {
  W: number
  H: number
  wide: boolean
  /** Finger size here: 88 on an iPad or a Mac, 64 on a phone. */
  min: number
  cx: number
  /** The wish bubbles' height. */
  bubble: number
  /** A friend's box (the puppets are 400x480). Bao Bao, Hong, Nai Nai: left, right, middle. */
  fH: number
  fW: number
  friends: { x: number; top: number }[]
  /** The far edge of the table, in the middle. */
  tableY: number
  table: { cy: number; rx: number; ry: number }
  /** The pot: the middle of its rim, and the rim's size. */
  rimY: number
  rx: number
  ry: number
  /** The turning tray the plates ride on. */
  tray: { cy: number; rx: number; ry: number }
  plate: number
  /** A piece of food in the soup or in her hand. */
  item: number
}

/** How far the table's far edge has dropped at `x` (0 in the middle). */
const edgeDrop = (t: Geo['table'], cx: number, x: number) => t.ry * (1 - Math.sqrt(Math.max(0, 1 - ((x - cx) / t.rx) ** 2)))

export function layout(W: number, H: number): Geo {
  const wide = W >= H
  const min = tapMin(W, H)
  const cx = W / 2
  const bubble = clamp(H * 0.115, 54, 96)
  const fH = wide ? Math.min(H * 0.47, W * 0.27) : Math.min(H * 0.3, W * 0.4)
  const fW = (fH * 400) / 480
  const spread = wide ? Math.max(fW * 1.02, Math.min(W * 0.33, fW * 1.5)) : W * 0.31
  const top0 = bubble * 0.82
  // The table takes what is left under the friends: the pot, then the plates in front of it.
  const rows = !wide && W < 560 ? 2 : 1
  const plate = clamp(wide ? W / 9.2 : W / (rows === 2 ? 3.9 : 6.5), min, 128)
  const room = H - top0 - fH * 0.8
  const rx = Math.max(60, wide ? Math.min(W * 0.19, (room - plate * 0.75) / 1.25) : Math.min(W * (rows === 2 ? 0.36 : 0.31), (room - plate * (rows === 2 ? 1.75 : 1)) / 1.25))
  const ry = rx * K
  const used = top0 + fH * 0.8 + rx * 1.25 + plate * (rows === 2 ? 1.75 : wide ? 0.75 : 1)
  const oy = Math.max(0, (H - used) * 0.62)
  const tableY = top0 + oy + fH * 0.8
  const rimY = tableY + ry * 1.45
  // Wide: the table is bigger than the screen and runs off its bottom. Upright, that made a round table look like a
  // long one (taller than it was wide), so there it ends just past the front plates: its near edge curves round in
  // view with a strip of floor below.
  const near = Math.min(H - Math.max(16, H * 0.03), rimY + rx * 0.74 + plate * (rows === 2 ? 1.36 : 0.66) + plate * 0.42)
  const table = wide
    ? { cy: tableY + (H - tableY) * 1.25, rx: Math.max(W * 0.78, spread + fW), ry: (H - tableY) * 1.25 }
    : { cy: (tableY + near) / 2, rx: Math.max(W * 0.72, spread + fW), ry: (near - tableY) / 2 }
  const tray = { cy: rimY + rx * 0.26, rx: Math.min(W * 0.48, rx * 2.15), ry: Math.min(W * 0.48, rx * 2.15) * K }
  const xs = [cx - spread, cx + spread, cx]
  const friends = xs.map((x) => ({ x, top: tableY - fH * 0.8 + edgeDrop(table, cx, x) * 0.85 }))
  return { W, H, wide, min, cx, bubble, fH, fW, friends, tableY, table, rimY, rx, ry, tray, plate, item: clamp(rx * 0.4, 46, 96) }
}

/** Where plate `i` of `n` sits: on the near arc of the tray, in front of the pot (two rows on a narrow upright phone). */
export function plateAt(g: Geo, i: number, n: number): Point {
  const potBottom = g.rimY + g.rx * 0.74
  if (!g.wide && g.W < 560 && n > 3) {
    const row = i < 3 ? 0 : 1
    const c = (i % 3) - 1
    return { x: g.cx + c * g.plate * (row ? 1.14 : 1.28), y: potBottom + g.plate * (0.62 + row * 0.74) - Math.abs(c) * g.plate * (row ? 0.06 : 0.42) }
  }
  const span = Math.min(g.W * 0.5 - g.plate * 0.56, g.plate * 1.2 * 2.5)
  const xn = n === 1 ? 0 : n === 2 ? (i ? 0.42 : -0.42) : (i - (n - 1) / 2) / 2.5
  const front = Math.min(g.H - g.plate * 0.3, potBottom + g.plate * (g.wide ? 0.4 : 0.66))
  const sag = Math.min(span * K * 1.1, front - g.tableY - g.plate * 0.55)
  return { x: g.cx + xn * span, y: front - sag * (1 - Math.sqrt(1 - (xn * 0.92) ** 2)) }
}

/** Where food floats: three places on each side of the wall in the pot, as shares of the rim (x) and its height (y). */
export const SLOTS: Record<'spicy' | 'mild', [number, number][]> = {
  spicy: [[-0.62, -0.02], [-0.3, -0.5], [-0.34, 0.5]],
  mild: [[0.62, 0.02], [0.34, -0.5], [0.3, 0.5]],
}
export const slotAt = (g: Geo, side: 'spicy' | 'mild', slot: number): Point => ({ x: g.cx + SLOTS[side][slot][0] * g.rx * 0.9, y: g.rimY + SLOTS[side][slot][1] * g.ry * 0.9 })

/** Is this point over the pot (its soup, rim, handles, front or the stove under it), and on which side of the wall? */
export function overPot(g: Geo, p: Point): 'spicy' | 'mild' | null {
  if (Math.abs(p.x - g.cx) > g.rx * 1.3 || p.y < g.rimY - g.ry * 1.9 || p.y > g.rimY + g.rx * 0.95) return null
  return p.x < g.cx ? 'spicy' : 'mild'
}

/** Which friend this point is on (their head and shoulders above the table), or -1. */
export function overFriend(g: Geo, p: Point): number {
  let best = -1
  let bestD = Infinity
  g.friends.forEach((f, i) => {
    const d = Math.abs(p.x - f.x)
    // Nai Nai sits behind the pot: her box stops at its rim, so food let go over the soup goes back in the soup.
    const bottom = i === 2 ? g.rimY - g.ry * 1.15 : f.top + g.fH * 0.86
    if (d < g.fW * 0.56 && p.y > f.top - g.bubble * 0.4 && p.y < bottom && d < bestD) {
      best = i
      bestD = d
    }
  })
  return best
}
