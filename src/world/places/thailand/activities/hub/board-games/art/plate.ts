// Draws Hungry Unicorns: the plate, the treats and the four unicorns, from the pieces shot in the studio
// (scripts/table-art/hungry.ts). Everything is in the stage's own units; Hungry.tsx scales the canvas to the screen.
import { bell, clamp, lerp, smoothstep } from '../../../../../../../sdk'
import { CAKE, MOUTH, OUT, SEATS, SIZE, type Kind, type Neck, type Plate, type Seat } from '../rules/hungry'
import type { UnicornColor } from '../list'
import sprites from './hungry/sprites.json'
import lavender from './hungry/lavender.webp?no-inline'
import mint from './hungry/mint.webp?no-inline'
import pink from './hungry/pink.webp?no-inline'
import plateSheet from './hungry/plate.webp?no-inline'
import sunny from './hungry/sunny.webp?no-inline'
import treatSheet from './hungry/treats.webp?no-inline'

const SHEETS = { pink, lavender, mint, sunny, treats: treatSheet, plate: plateSheet }
type Sheet = keyof typeof SHEETS
const at = sprites as unknown as Record<string, readonly [number, number, number, number, number, number]>
const pixels = sprites as unknown as Record<Sheet, number>

/** The stage round the plate's middle. On an upright screen the side unicorns' backs run off the edge, so all of it is bigger. */
export const STAGE = { wide: 1100, tall: 930, high: 1010, midY: 522 }
/** The plate's radius on the stage, and how much the camera (56° down) squashes what lies flat and what stands. */
export const R = 322
export const FLAT = Math.sin((56 * Math.PI) / 180)
const TALL = Math.cos((56 * Math.PI) / 180)
/** One of the studio's units on the stage (its plate is 2.24 across to the rim). */
const U = R / 2.24
/** From the mouth back to the middle of the head, and where they sit. */
const HEAD = 0.27
const SIT = 1.33

export type Images = Record<Sheet, HTMLImageElement>
export function loadImages(): Promise<Images> {
  return Promise.all(Object.entries(SHEETS).map(async ([name, src]) => {
    const img = new Image()
    img.src = src
    await img.decode().catch(() => {})
    return [name, img] as const
  })).then((all) => Object.fromEntries(all) as Images)
}

/** A spot on the plate (radius 1, height z) to the stage, from its middle. */
export const project = (x: number, y: number, z = 0) => [x * R, y * R * FLAT - z * R * TALL] as const

export interface Crumb { x: number; y: number; vx: number; vy: number; t: number; life: number; size: number; color: string; shape: 'crumb' | 'star' | 'heart' | 'bubble' }

type Ctx = CanvasRenderingContext2D
function put(c: Ctx, img: Images, sheet: Sheet, name: string, x: number, y: number, { scale = 1, sx = 1, sy = 1, turn = 0, flip = false } = {}) {
  const s = at[name]
  if (!s || !img[sheet].naturalWidth) return
  const k = (U / pixels[sheet]) * scale
  c.save()
  c.translate(x, y)
  if (turn) c.rotate(turn)
  c.scale(k * sx * (flip ? -1 : 1), k * sy)
  c.drawImage(img[sheet], s[0], s[1], s[2], s[3], -s[4], -s[5], s[2], s[3])
  c.restore()
}

/** The cloth that turns on the plate, drawn flat once: petals of two pinks, with hearts and stars. */
function cloth(): HTMLCanvasElement {
  const el = document.createElement('canvas')
  const N = (el.width = el.height = 900)
  const c = el.getContext('2d')!
  c.translate(N / 2, N / 2)
  const r = N / 2
  c.fillStyle = '#FFEAF1'
  c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill()
  const petals = 12
  for (let i = 0; i < petals; i++) {
    c.save()
    c.rotate((i / petals) * Math.PI * 2)
    c.fillStyle = i % 2 ? '#FFD3E2' : '#FFF6EE'
    c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, r * 0.97, -Math.PI / petals, Math.PI / petals); c.fill()
    c.translate(r * 0.78, 0)
    c.rotate(Math.PI / 2)
    c.fillStyle = i % 2 ? '#FFB4CE' : '#E6D8FB'
    if (i % 2) heart(c, 34); else star(c, 36)
    c.restore()
  }
  c.strokeStyle = '#FFFFFF'
  c.lineWidth = 9
  c.setLineDash([2, 22])
  c.lineCap = 'round'
  c.beginPath(); c.arc(0, 0, r * 0.6, 0, 7); c.stroke()
  c.setLineDash([])
  return el
}
let clothArt: HTMLCanvasElement | null = null

function heart(c: Ctx, r: number) {
  c.beginPath()
  c.moveTo(0, r)
  c.bezierCurveTo(-r * 1.9, -r * 0.2, -r * 0.8, -r * 1.4, 0, -r * 0.5)
  c.bezierCurveTo(r * 0.8, -r * 1.4, r * 1.9, -r * 0.2, 0, r)
  c.fill()
}
function star(c: Ctx, r: number) {
  c.beginPath()
  for (let i = 0; i < 10; i++) {
    const a = (i / 10) * Math.PI * 2 - Math.PI / 2
    const k = i % 2 ? r * 0.52 : r
    c.lineTo(Math.cos(a) * k, Math.sin(a) * k)
  }
  c.closePath()
  c.lineJoin = 'round'
  c.strokeStyle = c.fillStyle
  c.lineWidth = r * 0.3
  c.stroke()
  c.fill()
}
const shadow = (c: Ctx, x: number, y: number, rx: number, alpha = 0.2) => {
  c.fillStyle = `rgba(122, 48, 98, ${alpha})`
  c.beginPath(); c.ellipse(x, y, rx, rx * FLAT * 0.8, 0, 0, 7); c.fill()
}
function bubble(c: Ctx, x: number, y: number, r: number, alpha = 1) {
  c.save()
  c.globalAlpha = alpha
  const g = c.createRadialGradient(x - r * 0.3, y - r * 0.35, r * 0.1, x, y, r)
  g.addColorStop(0, '#FFFFFF55'); g.addColorStop(0.7, '#BDEBFF44'); g.addColorStop(0.88, '#F6B8F299'); g.addColorStop(1, '#9FD8FFCC')
  c.fillStyle = g
  c.beginPath(); c.arc(x, y, r, 0, 7); c.fill()
  c.strokeStyle = '#FFFFFFDD'
  c.lineWidth = Math.max(1.5, r * 0.09)
  c.stroke()
  c.fillStyle = '#FFFFFFEE'
  c.beginPath(); c.ellipse(x - r * 0.36, y - r * 0.42, r * 0.22, r * 0.13, -0.7, 0, 7); c.fill()
  c.restore()
}

/** How big each treat is drawn, against the studio's. */
const PLUMP = 1.22
function treat(c: Ctx, img: Images, kind: Kind, x: number, y: number, turn: number, time: number, scale = 1) {
  if (kind === 'bubble') return bubble(c, x, y - 8 + Math.sin(time * 2.4 + turn) * 5, SIZE.bubble * R * scale)
  if (kind === 'star') {
    c.save()
    c.translate(x, y)
    c.rotate(time * 0.9)
    const glow = c.createRadialGradient(0, 0, 8, 0, 0, 82 * scale)
    glow.addColorStop(0, '#FFF6B8'); glow.addColorStop(1, '#FFF6B800')
    c.fillStyle = glow
    for (let i = 0; i < 8; i++) {
      c.rotate(Math.PI / 4)
      c.beginPath(); c.moveTo(0, 0); c.lineTo(-13, -84 * scale); c.lineTo(13, -84 * scale); c.fill()
    }
    c.restore()
  }
  put(c, img, 'treats', kind, x, y, { scale: PLUMP * scale, turn: kind === 'star' ? Math.sin(time * 5) * 0.22 : kind === 'donut' ? 0 : Math.sin(turn * 2) * 0.5 })
}

/** Hues for a rainbow mouth. */
const RAINBOW = ['#FF6B9A', '#FFA552', '#FFE066', '#6FD9A8', '#6CC4F5', '#B08CF0']
const VIEW = ['back', 'front', 'side', 'side'] as const

export interface Look {
  coats: UnicornColor[]
  /** Seconds since each was poked, and since the cake was. */
  poked: number[]
  cake: number
}

/** Where a head is on the stage now. */
function headAt(n: Neck, s: Seat, time: number) {
  const [ox, oy] = OUT[s]
  const far = clamp(Math.hypot(n.x - ox * MOUTH, n.y - oy * MOUTH) / 0.6, 0, 1)
  const idle = 1 - far
  const [bob, look] = [Math.sin(time * 2.6 + s * 1.7) * 0.018 * idle, Math.sin(time * 1.1 + s * 2.1) * 0.03 * idle]
  const z = lerp(0.31, 0.13, far) + bob
  return { x: n.x + ox * HEAD + oy * look, y: n.y + oy * HEAD + ox * look, z, far }
}

function unicorn(c: Ctx, img: Images, p: Plate, s: Seat, time: number, look: Look) {
  const n = p.necks[s]
  const coat = look.coats[s]
  const [ox, oy] = OUT[s]
  const flip = s === 3
  const full = 1 + Math.min(0.2, p.scores[s] * 0.006)
  const poke = look.poked[s] < 0.7 ? Math.sin(look.poked[s] * 26) * (1 - look.poked[s] / 0.7) : 0
  const breath = Math.sin(time * 2.6 + s * 1.7) * 0.012
  const gulp = n.mood === 'chew' ? bell(n.t / 0.35) * 0.06 : 0
  const hic = n.mood === 'hiccup' ? Math.max(0, Math.sin(n.t * 14)) * (1 - n.t / 1.3) : 0
  const [bx, by] = project(ox * SIT, oy * SIT, 0.02)
  shadow(c, bx, by + 34, 104 * full, 0.24)
  put(c, img, coat, `${coat}-${VIEW[s]}-body`, bx, by, { scale: full, sx: 1 + gulp + breath + poke * 0.06, sy: 1 + gulp - breath - poke * 0.06, flip })

  const h = headAt(n, s, time)
  h.z += hic * 0.12
  const [hx, hy] = project(h.x, h.y, h.z)
  // The neck: soft beads that spread as it stretches, a hump in the middle of a short one.
  const [nx, ny, nz] = [ox * (SIT - 0.1), oy * (SIT - 0.1), 0.27]
  const beads = 9
  if (h.far > 0.15) shadow(c, ...project(h.x, h.y), 52, 0.2 * h.far)
  for (let i = 0; i < beads; i++) {
    const k = i / (beads - 1)
    const [x, y] = project(lerp(nx, h.x + ox * 0.1, k), lerp(ny, h.y + oy * 0.1, k), lerp(nz, h.z, k) + Math.sin(k * Math.PI) * 0.05)
    const hot = n.rainbow > 0
    if (hot) {
      c.fillStyle = RAINBOW[(i + Math.floor(time * 14)) % 6]
      c.beginPath(); c.arc(x, y, 40 - 4 * k, 0, 7); c.fill()
    } else put(c, img, coat, `${coat}-neck-${i % 2 ? 1 + ((i >> 1) % 2) : 0}`, x, y, { scale: 1.0 - 0.1 * k })
  }
  const big = 1 + (n.rainbow > 0 ? 0.24 * Math.min(1, n.rainbow * 3) : 0)
  const mood = n.mood === 'out' ? 'open' : n.mood === 'chew' || n.mood === 'back' && n.got.length || look.poked[s] < 0.7 ? 'yum' : 'rest'
  // Hers glances round at us between bites.
  const peek = s === 0 && mood !== 'open' && h.far < 0.05 && (n.mood === 'wait' ? n.t > 0.25 : n.t > 0.1)
  let turn = poke * 0.2
  if (h.far > 0.02) {
    const [tx, ty] = [n.tx - ox * MOUTH, (n.ty - oy * MOUTH)]
    const a = Math.atan2(-ox * ty + oy * tx, -ox * tx - oy * ty)
    turn += clamp(a, -0.8, 0.8) * 0.8 * Math.min(1, h.far * 2)
  }
  const munch = n.mood === 'chew' ? Math.sin(n.t * 34) * 0.06 : 0
  const snap = n.mood === 'back' ? bell(clamp(n.t / 0.12, 0, 1)) * 0.14 : 0
  if (n.rainbow > 0) {
    const g = c.createRadialGradient(hx, hy, 30, hx, hy, 130)
    g.addColorStop(0, '#FFF3A8DD'); g.addColorStop(1, '#FFF3A800')
    c.fillStyle = g
    c.beginPath(); c.arc(hx, hy, 130, 0, 7); c.fill()
  }
  put(c, img, coat, `${coat}-${peek ? 'peek' : VIEW[s]}-${mood}`, hx, hy, { scale: big, sx: 1 + munch + snap, sy: 1 - munch - snap * 0.8, turn, flip })
}

export function drawCrumbs(c: Ctx, crumbs: Crumb[]) {
  for (const k of crumbs) {
    const life = 1 - k.t / k.life
    c.fillStyle = k.color
    c.globalAlpha = Math.min(1, life * 2)
    if (k.shape === 'bubble') bubble(c, k.x, k.y, k.size, Math.min(1, life * 2))
    else {
      c.save()
      c.translate(k.x, k.y)
      c.rotate(k.t * 5 + k.size)
      if (k.shape === 'star') star(c, k.size * (0.5 + 0.5 * life))
      else if (k.shape === 'heart') heart(c, k.size * (0.5 + 0.5 * life))
      else { c.beginPath(); c.ellipse(0, 0, k.size * life + 1, k.size * 0.75 * life + 1, 0, 0, 7); c.fill() }
      c.restore()
    }
    c.globalAlpha = 1
  }
}

/** The whole table, round (0, 0). `fade` 0..1 takes the plate away for the count. */
export function drawPlate(c: Ctx, img: Images, p: Plate, time: number, look: Look) {
  clothArt ??= cloth()
  shadow(c, 0, 34, R * 1.2, 0.22)
  put(c, img, 'plate', 'dish', 0, 0)
  c.save()
  c.scale(1, FLAT)
  c.rotate(p.turn)
  c.drawImage(clothArt, -R * 0.99, -R * 0.99, R * 1.98, R * 1.98)
  c.restore()
  // The rim's shade on the near side of the plate's wall.
  c.save()
  c.strokeStyle = 'rgba(214, 104, 152, .2)'
  c.lineWidth = 16
  c.beginPath(); c.ellipse(0, -3, R * 0.965, R * 0.965 * FLAT, 0, Math.PI, Math.PI * 2); c.stroke()
  c.restore()

  for (const s of [1, 2, 3] as const) if (p.necks[s].mood !== 'out' && p.necks[s].mood !== 'back') unicorn(c, img, p, s, time, look)
  shadow(c, 0, 14, CAKE * R * 1.12, 0.2)
  for (const t of p.treats) shadow(c, t.x * R, t.y * R * FLAT + 7, SIZE[t.kind] * R * (1 - Math.min(0.6, t.z * 0.6)), t.kind === 'bubble' ? 0.08 : 0.2)
  let caked = false
  const cake = () => {
    caked = true
    const j = look.cake < 0.6 ? Math.sin(look.cake * 24) * (1 - look.cake / 0.6) * 0.14 : 0
    put(c, img, 'plate', 'cake', 0, -6, { scale: 1.02, sx: 1 + j, sy: 1 - j })
  }
  for (const t of [...p.treats].sort((a, b) => a.y - b.y)) {
    if (!caked && t.y > 0.02) cake()
    const [x, y] = project(t.x, t.y, t.z + SIZE[t.kind] * 0.35)
    const born = t.z > 0 && t.vz > 0 ? smoothstep(0, 1, 1.6 - t.vz) : 1
    treat(c, img, t.kind, x, y, t.spin, time, Math.max(0.5, born))
  }
  if (!caked) cake()
  // A stretched neck goes over everything; hers is nearest us.
  for (const s of [1, 2, 3] as const) if (p.necks[s].mood === 'out' || p.necks[s].mood === 'back') unicorn(c, img, p, s, time, look)
  unicorn(c, img, p, 0, time, look)
}

/** Left to right in the count, hers beside the cousin she picked. */
export const ROW: readonly Seat[] = [2, 0, 1, 3]
export const rowX = (seat: Seat, tall: boolean) => (ROW.indexOf(seat) - 1.5) * (tall ? 232 : 256)
export const ROW_Y = 250

/** The end: everyone in a row, what they ate piling up on their heads. `count` is how high the towers are so far. */
export function drawCount(c: Ctx, img: Images, p: Plate, time: number, count: number, look: Look, tall: boolean, crowned: readonly Seat[]) {
  const most = Math.max(1, ...p.scores)
  const step = Math.min(34, 500 / most)
  for (const s of SEATS) {
    const coat = look.coats[s]
    const x = rowX(s, tall)
    const mine = Math.min(count, p.scores[s])
    const still = count < p.scores[s]
    const won = crowned.includes(s)
    const poke = look.poked[s] < 0.7 ? Math.sin(look.poked[s] * 26) * (1 - look.poked[s] / 0.7) : 0
    const hop = won ? Math.abs(Math.sin(time * 5 + s)) * 20 : 0
    const y = ROW_Y - hop
    const dip = still ? Math.sin(count * Math.PI * 2) * 3 : 0
    shadow(c, x, ROW_Y + 48, 104 - hop * 1.2, 0.24)
    put(c, img, coat, `${coat}-front-body`, x, y, { scale: 1.06 + Math.min(0.16, mine * 0.005), sx: 1 + poke * 0.06, sy: 1 - poke * 0.06 })
    for (let i = 0; i < 2; i++) put(c, img, coat, `${coat}-neck-${i}`, x, y - 28 - i * 16, { scale: 0.95 })
    const head = y - 72 + dip
    put(c, img, coat, `${coat}-front-${won || poke ? 'yum' : still ? 'open' : 'rest'}`, x, head, { scale: 1.04, turn: poke * 0.16 })
    const sway = Math.sin(time * 1.9 + s) * 0.9 + poke * 5
    let top = head - 74
    let topX = x
    for (let i = 0; i < Math.ceil(mine); i++) {
      const drop = i === Math.ceil(mine) - 1 && still ? (1 - (mine % 1 || 1)) * 60 : 0
      topX = x + sway * (i / 12) ** 1.4 * 4 + Math.sin(i * 2.7) * 4
      top = head - 74 - i * step
      treat(c, img, p.eaten[s][i] === 'star' ? 'star' : p.eaten[s][i], topX, top - drop, i * 1.3, p.eaten[s][i] === 'star' ? time : 0, 0.86)
    }
    if (won) crown(c, topX, top - 46 - Math.abs(Math.sin(time * 5 + s)) * 6, time)
  }
}
function crown(c: Ctx, x: number, y: number, time: number) {
  c.save()
  c.translate(x, y)
  c.rotate(Math.sin(time * 3) * 0.09)
  c.lineJoin = 'round'
  c.fillStyle = '#FFC53D'
  c.strokeStyle = '#FFFDF2'
  c.lineWidth = 7
  c.beginPath()
  for (const [i, [px, py]] of ([[-46, 26], [-56, -30], [-24, -6], [0, -44], [24, -6], [56, -30], [46, 26]] as const).entries()) i ? c.lineTo(px, py) : c.moveTo(px, py)
  c.closePath(); c.stroke(); c.fill()
  c.fillStyle = '#FFE58A'
  c.fillRect(-43, 13, 86, 8)
  for (const [px, py, col] of [[-56, -32, '#FF7FAE'], [0, -46, '#8CCBF7'], [56, -32, '#9FE3C4']] as const) {
    c.fillStyle = col
    c.beginPath(); c.arc(px, py, 9, 0, 7); c.fill()
  }
  c.fillStyle = '#FF5F97'
  c.translate(0, -2)
  heart(c, 11)
  c.restore()
}
