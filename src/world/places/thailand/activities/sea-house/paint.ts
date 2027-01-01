// Everything at the sea house that's painted on a canvas: the front wall she rolls paint onto (her own strokes, kept on
// the iPad as a small picture), the salt on the windows she rubs away, the wallpapers, the floors and the TV's shows.
// Flat fills only: canvas gradients speckle on iPhone and iPad (engine3d/softTexture.ts).
import { CanvasTexture, SRGBColorSpace } from 'three'
import type { Bag } from '../../../../engine3d/dispose'
import { DOOR, ROOM, WALL_H, WINDOWS } from './layout'
import { RAINBOW } from './kit'

export function canvas(w: number, h: number) {
  const c = document.createElement('canvas')
  c.width = w
  c.height = h
  return { c, g: c.getContext('2d')! }
}
export function texture(c: HTMLCanvasElement, bag: Bag) {
  const t = bag.add(new CanvasTexture(c))
  t.colorSpace = SRGBColorSpace
  t.anisotropy = 4
  return t
}
const rng = (seed: number) => () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646

const PX = 96
/** The wall's outside width (its corners cover the side walls' ends). */
export const WALL_W = ROOM[1] - ROOM[0] + 0.32
const X0 = ROOM[0] - 0.16
/** Weathered paint: a tired sea green, sun-bleached board by board, peeling down to grey wood. */
export function weathered(g: CanvasRenderingContext2D, w: number, h: number, seed: number) {
  const r = rng(seed)
  g.fillStyle = '#8FB9AF'
  g.fillRect(0, 0, w, h)
  const row = PX * 0.2
  for (let y = 0; y < h; y += row) {
    g.fillStyle = ['#8FB9AF', '#9CC3B8', '#86AFA6', '#A5C8BD'][Math.floor(r() * 4)]
    g.fillRect(0, y, w, row)
  }
  for (let i = 0; i < w / 9; i++) {
    const x = r() * w
    const y = r() * h
    const n = 3 + Math.floor(r() * 4)
    g.fillStyle = r() < 0.6 ? '#C9B79F' : '#B8A48B'
    for (let k = 0; k < n; k++) {
      g.beginPath()
      g.ellipse(x + (r() - 0.5) * 34, y + (r() - 0.5) * 12, 5 + r() * 15, 2 + r() * 6, 0, 0, 7)
      g.fill()
    }
  }
  // Streaks the rain left.
  g.globalAlpha = 0.25
  g.fillStyle = '#6E8F8A'
  for (let i = 0; i < w / 26; i++) g.fillRect(r() * w, r() * h * 0.6, 2 + r() * 2, 20 + r() * 70)
  g.globalAlpha = 1
}

/** The front wall's paint. Points are in meters on the wall (x as in the world, y up from the floor). */
export class WallPaint {
  readonly c: HTMLCanvasElement
  readonly tex: CanvasTexture
  private g: CanvasRenderingContext2D
  private cols = 48
  private rows = 11
  private wet = new Set<number>()
  private wall = new Set<number>()
  private hue = 0

  constructor(bag: Bag, saved: string | null) {
    const { c, g } = canvas(Math.round(WALL_W * PX), Math.round(WALL_H * PX))
    this.c = c
    this.g = g
    weathered(g, c.width, c.height, 41)
    this.tex = texture(c, bag)
    for (let i = 0; i < this.cols * this.rows; i++) if (!this.hole(i)) this.wall.add(i)
    if (saved) {
      const img = new Image()
      img.onload = () => {
        g.drawImage(img, 0, 0, c.width, c.height)
        this.tex.needsUpdate = true
      }
      img.src = saved
      for (const i of this.wall) this.wet.add(i)
    }
  }
  private hole(i: number) {
    const x = X0 + (((i % this.cols) + 0.5) / this.cols) * WALL_W
    const y = ((Math.floor(i / this.cols) + 0.5) / this.rows) * WALL_H
    if (Math.abs(x - DOOR.x) < DOOR.w / 2 && y < DOOR.h) return true
    return WINDOWS.some((w) => Math.abs(x - w.x) < w.w / 2 && Math.abs(y - w.y) < w.h / 2)
  }
  /** How much of the wall has fresh paint (0..1). */
  get done() {
    return this.wet.size / this.wall.size
  }
  /** One roll of the roller from a to b (`r`: half its width, m). Returns how much new wall it covered. */
  roll(ax: number, ay: number, bx: number, by: number, r: number, color: string) {
    const g = this.g
    const px = (x: number) => (x - X0) * PX
    const py = (y: number) => (WALL_H - y) * PX
    const len = Math.hypot(bx - ax, by - ay)
    const steps = Math.max(1, Math.ceil(len / 0.05))
    const before = this.wet.size
    for (let s = 0; s <= steps; s++) {
      const x = ax + ((bx - ax) * s) / steps
      const y = ay + ((by - ay) * s) / steps
      let col = color
      if (color === 'rainbow') {
        this.hue += len / steps
        col = RAINBOW[Math.floor(this.hue / 0.3) % RAINBOW.length]
      }
      g.fillStyle = col
      const R = r * PX
      g.beginPath()
      g.roundRect(px(x) - R, py(y) - R * 0.8, R * 2, R * 1.6, R * 0.35)
      g.fill()
      // The nap of the roller: soft streaks, a drop thrown wide.
      g.globalAlpha = 0.16
      g.fillStyle = '#FFFFFF'
      g.fillRect(px(x) - R * 0.7, py(y) - R * 0.7, R * 0.22, R * 1.3)
      g.fillRect(px(x) + R * 0.25, py(y) - R * 0.7, R * 0.16, R * 1.3)
      g.globalAlpha = 1
      if (Math.random() < 0.06) {
        g.fillStyle = col
        g.beginPath()
        g.arc(px(x) + (Math.random() - 0.5) * R * 3.2, py(y) + (Math.random() - 0.5) * R * 2.8, 2 + Math.random() * 4, 0, 7)
        g.fill()
      }
      for (const i of this.wall) {
        const cx = X0 + (((i % this.cols) + 0.5) / this.cols) * WALL_W
        const cy = ((Math.floor(i / this.cols) + 0.5) / this.rows) * WALL_H
        if (Math.abs(cx - x) < r + 0.06 && Math.abs(cy - y) < r * 0.8 + 0.06) this.wet.add(i)
      }
    }
    this.tex.needsUpdate = true
    return this.wet.size - before
  }
  /** Where there's still old paint (for the finger that helps, and for finishing the last bits). */
  dry(): { x: number; y: number }[] {
    return [...this.wall].filter((i) => !this.wet.has(i)).map((i) => ({ x: X0 + (((i % this.cols) + 0.5) / this.cols) * WALL_W, y: ((Math.floor(i / this.cols) + 0.5) / this.rows) * WALL_H }))
  }
  /** A small picture of the wall, to keep on the iPad. */
  save() {
    const { c, g } = canvas(480, Math.round((480 * WALL_H) / WALL_W))
    g.drawImage(this.c, 0, 0, c.width, c.height)
    return c.toDataURL('image/jpeg', 0.72)
  }
}

/** Salt and sand dried on a window: rub and it comes off. */
export class Grime {
  readonly tex: CanvasTexture
  private g: CanvasRenderingContext2D
  private n = 9
  private left: Set<number>
  constructor(bag: Bag, private w: number, private h: number, seed: number) {
    const { c, g } = canvas(256, Math.round((256 * h) / w))
    this.g = g
    const r = rng(seed)
    g.fillStyle = 'rgba(226,214,190,.93)'
    g.fillRect(0, 0, c.width, c.height)
    for (let i = 0; i < 90; i++) {
      g.fillStyle = ['rgba(255,250,236,.8)', 'rgba(196,180,150,.7)', 'rgba(170,186,176,.55)'][i % 3]
      g.beginPath()
      g.ellipse(r() * c.width, r() * c.height, 5 + r() * 22, 4 + r() * 12, r() * 3, 0, 7)
      g.fill()
    }
    this.tex = texture(c, bag)
    this.left = new Set(Array.from({ length: this.n * 6 }, (_, i) => i))
  }
  /** Rubs at (x, y) meters from the window's middle. Returns true if there was still salt there. */
  rub(x: number, y: number, r: number) {
    const { g } = this
    const u = (x / this.w + 0.5) * g.canvas.width
    const v = (0.5 - y / this.h) * g.canvas.height
    const R = (r / this.w) * g.canvas.width
    g.globalCompositeOperation = 'destination-out'
    g.beginPath()
    g.arc(u, v, R, 0, 7)
    g.fill()
    g.globalCompositeOperation = 'source-over'
    this.tex.needsUpdate = true
    const n = this.left.size
    for (const i of this.left) {
      const cx = (((i % this.n) + 0.5) / this.n) * g.canvas.width
      const cy = ((Math.floor(i / this.n) + 0.5) / 6) * g.canvas.height
      if (Math.hypot(cx - u, cy - v) < R + 6) this.left.delete(i)
    }
    return this.left.size < n
  }
  get clean() {
    return 1 - this.left.size / (this.n * 6)
  }
  wipe() {
    this.g.clearRect(0, 0, this.g.canvas.width, this.g.canvas.height)
    this.left.clear()
    this.tex.needsUpdate = true
  }
}

const star = (g: CanvasRenderingContext2D, x: number, y: number, r: number, n = 5, k = 0.45) => {
  g.beginPath()
  for (let i = 0; i < n * 2; i++) {
    const a = (i * Math.PI) / n - Math.PI / 2
    const q = i % 2 ? r * k : r
    g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q)
  }
  g.closePath()
  g.fill()
}
const heart = (g: CanvasRenderingContext2D, x: number, y: number, r: number) => {
  g.beginPath()
  g.moveTo(x, y + r)
  g.bezierCurveTo(x - r * 1.9, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45)
  g.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.9, y - r * 0.2, x, y + r)
  g.fill()
}

/** A wallpaper, one of five, on a wall `w` by `h` meters. */
export function wallpaper(k: number, w: number, h: number) {
  const S = 72
  const { c, g } = canvas(Math.round(w * S), Math.round(h * S))
  const W = c.width
  const H = c.height
  const [bg, fg, fg2] = [
    ['#CFEDE6', '#B5E0D6', '#FFFFFF'],
    ['#FFDCE9', '#FFB6D2', '#FFFFFF'],
    ['#DCD3FF', '#FFF3B8', '#FFFFFF'],
    ['#FFF0C9', '#FFD98A', '#FFFFFF'],
    ['#BFE4FF', '#FFFFFF', '#93CDF7'],
  ][k % 5]
  g.fillStyle = bg
  g.fillRect(0, 0, W, H)
  if (k === 0) {
    // Plain painted boards.
    g.fillStyle = fg
    for (let x = 0; x < W; x += 34) g.fillRect(x, 0, 3, H)
  } else if (k === 3) {
    for (let x = 0; x < W; x += 56) {
      g.fillStyle = fg
      g.fillRect(x, 0, 26, H)
      g.fillStyle = fg2
      g.fillRect(x + 32, 0, 5, H)
    }
  } else {
    let n = 0
    for (let y = 22; y < H; y += 44) {
      for (let x = (n % 2) * 32 + 14; x < W; x += 64) {
        g.fillStyle = (n + Math.round(x / 64)) % 2 ? fg : fg2
        if (k === 1) heart(g, x, y, 9)
        else if (k === 2) star(g, x, y, 11)
        else {
          g.beginPath()
          g.arc(x - 9, y, 8, 0, 7)
          g.arc(x + 9, y, 8, 0, 7)
          g.arc(x, y - 5, 11, 0, 7)
          g.fill()
        }
      }
      n++
    }
  }
  // The skirting board.
  g.fillStyle = '#FFFFFF'
  g.fillRect(0, H - 12, W, 12)
  return c
}

/** A floor, one of five: honey boards, pink checks, mint boards, starry lavender, sunny flowers. */
export function flooring(k: number, w: number, d: number) {
  const S = 88
  const { c, g } = canvas(Math.round(w * S), Math.round(d * S))
  const W = c.width
  const H = c.height
  const r = rng(7 + k)
  if (k === 1 || k === 3) {
    const q = 46
    for (let j = 0; j * q < H; j++)
      for (let i = 0; i * q < W; i++) {
        g.fillStyle = (i + j) % 2 ? (k === 1 ? '#FFC3D9' : '#CDBEFF') : '#FFF7F2'
        g.fillRect(i * q, j * q, q, q)
        if (k === 3 && (i + j) % 2) {
          g.fillStyle = '#FFF2B0'
          star(g, i * q + q / 2, j * q + q / 2, 9)
        }
      }
    return c
  }
  const base = k === 0 ? ['#E2BB8A', '#DAB07C', '#E8C497', '#D5A973'] : k === 2 ? ['#A9E6D2', '#9ADDC7', '#B7ECDB', '#A2E2CD'] : ['#FFE3A0', '#FFDC8E', '#FFE9B4', '#FFD982']
  const q = 26
  for (let j = 0; j * q < H; j++) {
    let x = -r() * 200
    while (x < W) {
      const len = 150 + r() * 170
      g.fillStyle = base[Math.floor(r() * 4)]
      g.fillRect(x, j * q, len, q)
      g.fillStyle = 'rgba(90,50,30,.16)'
      g.fillRect(x + len - 2, j * q, 2, q)
      g.globalAlpha = 0.1
      g.fillStyle = '#7A4A26'
      for (let s = 0; s < 3; s++) g.fillRect(x + r() * len * 0.6, j * q + 5 + r() * 15, len * 0.35, 1.5)
      g.globalAlpha = 1
      x += len
    }
    g.fillStyle = 'rgba(90,50,30,.18)'
    g.fillRect(0, j * q + q - 2, W, 2)
  }
  if (k === 4)
    for (let i = 0; i < 26; i++) {
      const x = r() * W
      const y = r() * H
      g.fillStyle = i % 2 ? '#FFFFFF' : '#FF9CC3'
      for (let p = 0; p < 5; p++) {
        g.beginPath()
        g.arc(x + Math.cos(p * 1.257) * 8, y + Math.sin(p * 1.257) * 8, 6, 0, 7)
        g.fill()
      }
      g.fillStyle = '#FFC83D'
      g.beginPath()
      g.arc(x, y, 5, 0, 7)
      g.fill()
    }
  return c
}

export const SHOWS = 5
/** The TV's shows, drawn frame by frame: snow, a fish going by, a rainbow, a unicorn hopping, a rocket. */
export function drawShow(g: CanvasRenderingContext2D, show: number, t: number) {
  const { width: W, height: H } = g.canvas
  const fill = (c: string) => {
    g.fillStyle = c
  }
  const dot = (x: number, y: number, r: number, c: string) => {
    fill(c)
    g.beginPath()
    g.arc(x, y, r, 0, 7)
    g.fill()
  }
  if (show < 0) {
    fill('#3B4A5E')
    g.fillRect(0, 0, W, H)
    fill('rgba(255,255,255,.18)')
    g.fillRect(10, 8, 34, 8)
    return
  }
  if (show === 0) {
    fill('#38B6D8')
    g.fillRect(0, 0, W, H)
    fill('#F6E2B0')
    g.fillRect(0, H - 14, W, 14)
    for (let i = 0; i < 3; i++) {
      const x = ((t * (26 + i * 9) + i * 60) % (W + 40)) - 20
      const y = 22 + i * 20 + Math.sin(t * 3 + i) * 4
      const c = ['#FF8FB8', '#FFD27A', '#C3B1FF'][i]
      fill(c)
      g.beginPath()
      g.ellipse(x, y, 13, 8, 0, 0, 7)
      g.moveTo(x - 10, y)
      g.lineTo(x - 21, y - 8)
      g.lineTo(x - 21, y + 8)
      g.fill()
      dot(x + 6, y - 2, 2, '#2B2330')
    }
  } else if (show === 1) {
    fill('#BFE8FF')
    g.fillRect(0, 0, W, H)
    RAINBOW.forEach((c, i) => {
      g.strokeStyle = c
      g.lineWidth = 7
      g.beginPath()
      g.arc(W / 2, H + 6, 74 - i * 7, Math.PI, Math.PI * (1 + Math.min(1, (t % 5) / 1.6)))
      g.stroke()
    })
    dot(20 + Math.sin(t) * 5, 20, 11, '#FFFFFF')
    dot(34 + Math.sin(t) * 5, 22, 9, '#FFFFFF')
  } else if (show === 2) {
    fill('#FFD6E8')
    g.fillRect(0, 0, W, H)
    fill('#9BE7B0')
    g.fillRect(0, H - 20, W, 20)
    const x = W / 2 + Math.sin(t * 0.9) * 26
    const y = H - 32 - Math.abs(Math.sin(t * 4)) * 18
    dot(x, y, 14, '#FFFFFF')
    dot(x + 13, y - 11, 10, '#FFFFFF')
    fill('#FFC83D')
    g.beginPath()
    g.moveTo(x + 11, y - 19)
    g.lineTo(x + 19, y - 38)
    g.lineTo(x + 19, y - 17)
    g.fill()
    RAINBOW.slice(0, 4).forEach((c, i) => dot(x - 2 + i * 3, y - 18 + i * 5, 5, c))
    dot(x + 16, y - 12, 1.8, '#2B2330')
    fill('#FFFFFF')
    g.fillRect(x - 9, y + 8, 5, 12)
    g.fillRect(x + 5, y + 8, 5, 12)
  } else if (show === 3) {
    fill('#2E2A5E')
    g.fillRect(0, 0, W, H)
    fill('#FFF2B0')
    for (let i = 0; i < 12; i++) star(g, (i * 37) % W, (i * 23 + t * 30) % H, 3 + (i % 3))
    const x = W / 2 + Math.sin(t * 2) * 8
    fill('#FF6FA5')
    g.beginPath()
    g.ellipse(x, H / 2, 10, 22, 0, 0, 7)
    g.fill()
    dot(x, H / 2 - 4, 5, '#A8E4FF')
    fill('#FFB13D')
    g.beginPath()
    g.moveTo(x - 7, H / 2 + 18)
    g.lineTo(x, H / 2 + 32 + Math.sin(t * 30) * 5)
    g.lineTo(x + 7, H / 2 + 18)
    g.fill()
  } else {
    // Snack time: a cookie losing bites.
    fill('#FFF0C9')
    g.fillRect(0, 0, W, H)
    dot(W / 2, H / 2, 28, '#D79A58')
    for (let i = 0; i < 6; i++) dot(W / 2 + Math.cos(i * 1.9) * 15, H / 2 + Math.sin(i * 1.9) * 15, 4, '#7A4A2B')
    const bites = Math.floor(t * 1.2) % 5
    for (let i = 0; i < bites; i++) dot(W / 2 + 28 - i * 9, H / 2 - 18 + ((i * 13) % 30), 11, '#FFF0C9')
  }
}
