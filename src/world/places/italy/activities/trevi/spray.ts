// Little flying bits over a scene: water drops, splashes, a ripple where she touched, a puff of stone dust. One
// canvas, positions in scene units (the caller says how many pixels a unit is).
interface Bit {
  x: number
  y: number
  vx: number
  vy: number
  age: number
  life: number
  size: number
  color: string
  grav: number
  /** A growing ring instead of a dot. */
  ring?: boolean
}

const MAX = 220

export class Spray {
  private bits: Bit[] = []

  private add(b: Bit) {
    if (this.bits.length >= MAX) this.bits.shift()
    this.bits.push(b)
  }

  /** Drops flying up and out from a point. */
  splash(x: number, y: number, n: number, color: string, power = 420) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (Math.random() - 0.5) * 2.2
      const v = power * (0.4 + Math.random() * 0.6)
      this.add({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, age: 0, life: 0.5 + Math.random() * 0.4, size: 5 + Math.random() * 7, color, grav: 1500 })
    }
  }

  /** One small drop left behind by running water. */
  drip(x: number, y: number, color: string) {
    this.add({ x: x + (Math.random() - 0.5) * 30, y, vx: (Math.random() - 0.5) * 120, vy: -120 - Math.random() * 120, age: 0, life: 0.45, size: 4 + Math.random() * 4, color, grav: 900 })
  }

  ripple(x: number, y: number) {
    this.add({ x, y, vx: 0, vy: 0, age: 0, life: 0.45, size: 46, color: '#ffffff', grav: 0, ring: true })
  }

  /** Stone dust where an arch lands. */
  dust(x: number, y: number) {
    for (let i = 0; i < 10; i++) this.add({ x: x + (Math.random() - 0.5) * 150, y, vx: (Math.random() - 0.5) * 160, vy: -40 - Math.random() * 90, age: 0, life: 0.6 + Math.random() * 0.3, size: 12 + Math.random() * 12, color: '#F3E6D2', grav: -60 })
  }

  frame(c: HTMLCanvasElement, dt: number, u: number) {
    const dpr = Math.min(2, devicePixelRatio || 1)
    const w = Math.round(c.clientWidth * dpr)
    const h = Math.round(c.clientHeight * dpr)
    if (c.width !== w || c.height !== h) {
      c.width = w
      c.height = h
    }
    const g = c.getContext('2d')
    if (!g) return
    if (!this.bits.length && !this.dirty) return
    g.clearRect(0, 0, w, h)
    this.dirty = this.bits.length > 0
    const k = u * dpr
    this.bits = this.bits.filter((b) => (b.age += dt) < b.life)
    for (const b of this.bits) {
      b.vy += b.grav * dt
      b.x += b.vx * dt
      b.y += b.vy * dt
      const t = b.age / b.life
      g.globalAlpha = b.ring ? 0.6 * (1 - t) : Math.min(1, (1 - t) * 2.2)
      g.beginPath()
      if (b.ring) {
        g.strokeStyle = b.color
        g.lineWidth = 5 * k
        g.arc(b.x * k, b.y * k, b.size * (0.4 + t) * k, 0, Math.PI * 2)
        g.stroke()
      } else {
        g.fillStyle = b.color
        g.arc(b.x * k, b.y * k, b.size * (1 - t * 0.5) * k * 0.5, 0, Math.PI * 2)
        g.fill()
      }
    }
    g.globalAlpha = 1
  }

  private dirty = false
}
