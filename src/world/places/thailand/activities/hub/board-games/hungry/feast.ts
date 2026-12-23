// The bowl occupies the middle of a 1000 × 600 board. The unicorns lean
// over the dish, so only an open mouth can make contact with a sweet.
import type { TableParams } from '../list'
import type { Who } from '../rules/turns'

export const servings = [8, 10, 12]
export const rim = { x: 282, y: 222 }
export const radius = 26
export const sides = [0, 1] as const
export const lip = 232
export interface Sweet {
  id: number
  star: boolean
  x: number
  y: number
  vx: number
  vy: number
}

function pony() {
  return { x: lip, y: 300, aim: 0, progress: 1, rest: 0, queued: false, held: false, caught: false, misses: 0 }
}
export type Event = { kind: 'chomp'; who: Who } | { kind: 'catch'; who: Who; sweet: Sweet } | { kind: 'pour' | 'finish' }
interface Feel { stroke: number; speed: number; width: number; wait: number }
const bound = (x: number, max: number) => Math.max(0, Math.min(x, max))
function read(s: string | undefined, max: number, fallback = 0) {
  return s && Number.isInteger(+s) ? bound(+s, max) : fallback
}

// Equal-mass elastic bounces. Separate a touching pair before reflecting
// its relative normal speed. The rim normal comes from the same ellipse as the art.
export function roll(sweets: Sweet[], distance: number) {
  for (const [i, a] of sweets.entries()) {
    a.x += a.vx * distance
    a.y += a.vy * distance
    for (let j = 0; j < i; j++) {
      const b = sweets[j], dx = a.x - b.x, dy = a.y - b.y
      const d = Math.hypot(dx, dy)
      if (d >= 2 * radius) continue
      const nx = d ? dx / d : 1, ny = d ? dy / d : 0
      const push = radius - d / 2
      const swap = Math.max(0, nx * (b.vx - a.vx) + ny * (b.vy - a.vy))
      a.x += nx * push; b.x -= nx * push
      a.y += ny * push; b.y -= ny * push
      a.vx += nx * swap; b.vx -= nx * swap
      a.vy += ny * swap; b.vy -= ny * swap
    }
  }
  for (const s of sweets) {
    const rx = rim.x - radius, ry = rim.y - radius
    const dx = s.x - 500, dy = s.y - 300
    const d = Math.hypot(dx / rx, dy / ry)
    if (d <= 1) continue
    s.x = 500 + dx / d
    s.y = 300 + dy / d
    const nx = dx / (rx * rx), ny = dy / (ry * ry)
    const k = 2 * Math.max(0, nx * s.vx + ny * s.vy) / (nx * nx + ny * ny)
    s.vx -= k * nx
    s.vy -= k * ny
  }
}

export class Feast {
  ponies = [pony(), pony()]
  score: number[]
  serving: number
  sweets: Sweet[] = []
  phase: 'awaiting' | 'playing' | 'refill' | 'finished' = 'awaiting'
  private pause = 0
  private idle = 0
  private wait = 0

  constructor(params: TableParams, readonly local: boolean, private feel: Feel, private random = Math.random) {
    this.score = [read(params.me, 99), read(params.them, 99)]
    this.serving = read(params.feast, servings.length, 1) || 1
    const full = servings[this.serving - 1]
    const left = read(params.left, full, full)
    if (!left && this.serving === servings.length) this.phase = 'finished'
    else if (!left) this.pour(++this.serving)
    else this.pour(this.serving, left, read(params.stars, this.serving - 1, this.serving - 1))
  }

  get checkpoint(): TableParams {
    return {
      me: String(this.score[0]), them: String(this.score[1]), feast: String(this.serving),
      left: String(this.sweets.length), stars: String(this.sweets.filter(s => s.star).length),
    }
  }

  private pour(serving: number, count = servings[serving - 1], stars = serving - 1) {
    const offset = this.random() * Math.PI * 2
    this.sweets = Array.from({ length: count }, (_, id) => {
      const a = offset + 2 * Math.PI * id / count
      const x = Math.cos(a), y = Math.sin(a)
      return {
        id, star: id < stars, x: 500 + x * (count === 1 ? 0 : 148), y: 300 + y * (count === 1 ? 0 : 110),
        vx: x + .2 * y, vy: y - .2 * x,
      }
    })
    this.wait = this.feel.wait
  }

  press(who: Who, hold = false) {
    if (this.phase === 'finished' || (!this.local && who)) return
    if (this.phase === 'awaiting') this.phase = 'playing'
    const p = this.ponies[who]
    p.held = hold
    p.queued = true
    this.idle = 0
  }

  // A tap on the bowl sends the closest sweet skating away from the finger.
  flick(x: number, y: number) {
    const d = (s: Sweet) => Math.hypot(s.x - x, s.y - y)
    const s = this.sweets.reduce<Sweet | undefined>((best, a) => !best || d(a) < d(best) ? a : best, undefined)
    if (!s) return
    const angle = Math.atan2(s.y - y, s.x - x)
    s.vx = 1.45 * Math.cos(angle)
    s.vy = 1.45 * Math.sin(angle)
  }

  step(seconds: number, emit: (event: Event) => void) {
    if (this.phase === 'finished') return
    // Even on a slow device, check contact along the whole lunge.
    while (seconds > 0) {
      const dt = Math.min(seconds, 1 / 120)
      seconds -= dt
      if (this.phase === 'refill') {
        this.pause -= dt
        if (this.pause <= 0) {
          if (this.serving === servings.length) {
            this.phase = 'finished'
            emit({ kind: 'finish' })
            return
          }
          this.pour(++this.serving)
          this.phase = 'playing'
          emit({ kind: 'pour' })
        }
      }
      const speed = this.feel.speed * (.8 + .14 * this.serving)
      // The bowl dips in the middle. Draw stragglers off the rim, so
      // even one player on a shared board can always finish the serving.
      if (this.sweets.length <= 3) {
        for (const s of this.sweets) {
          s.vx += ((500 - s.x) / 110 - .52 * s.vx) * dt
          s.vy += ((300 - s.y) / 80 - .52 * s.vy) * dt
        }
      }
      roll(this.sweets, dt * speed * (this.phase === 'awaiting' ? .6 : 1))
      if (this.phase === 'awaiting') continue
      this.idle = this.ponies[0].held ? 0 : this.idle + dt
      // The cousin waits for her and backs off if she falls behind.
      if (this.phase === 'playing' && !this.local && this.idle < 1.35 && (this.wait -= dt) <= 0) {
        const lead = this.score[1] - this.score[0]
        this.wait = this.feel.wait * (.85 + this.random() * .4 + bound(lead * .18, 1.3))
        this.ponies[1].queued = true
      }
      // Resolve a contested bite by contact time. Alternate exact ties.
      const first = this.sweets.length % 2 ? 0 : 1
      for (const side of sides) {
        const who = (first ^ side) as Who
        const p = this.ponies[who]
        const fromSide = (s: Sweet) => who ? 1000 - s.x : s.x
        // Holding repeats gently. Tapping can beat the repeat.
        p.rest -= dt
        if (p.progress === 1 && (p.queued || (p.held && p.rest <= 0)) && this.phase === 'playing') {
          p.progress = 0
          p.rest = this.feel.stroke * 1.55
          p.queued = p.caught = false
          // Look just ahead of the nearest reachable sweet. A few empty
          // bites stretch her reach, especially for that last one on the rim.
          const dist = (s: Sweet) => Math.abs(fromSide(s) - 375) + Math.abs(s.y - 300) * .55
          const goal = this.sweets.reduce((a, b) => dist(a) < dist(b) ? a : b)
          const aim = goal.y + goal.vy * speed * .15 - 300
          p.aim = Math.max(-122, Math.min(122, aim * 1.32))
          emit({ kind: 'chomp', who })
        }
        if (p.progress === 1) continue
        p.progress = Math.min(1, p.progress + dt / this.feel.stroke)
        const reach = Math.sin(Math.PI * p.progress)
        p.x = lip + 245 * reach
        p.y = 300 + p.aim * reach
        if (!p.caught && p.progress < .59 && this.sweets.length) {
          const extra = !who && !this.local ? Math.min(45, p.misses * 15) : 0
          const index = this.sweets.findIndex(s => Math.hypot(fromSide(s) - p.x, s.y - p.y) < this.feel.width + extra)
          if (index >= 0) {
            const [sweet] = this.sweets.splice(index, 1)
            this.score[who] += sweet.star ? 2 : 1
            p.caught = true
            p.misses = 0
            emit({ kind: 'catch', who, sweet })
            if (!this.sweets.length) {
              this.phase = 'refill'
              this.pause = Math.max(.72, this.feel.stroke)
            }
          }
        }
        if (p.progress === 1 && !p.caught) p.misses++
      }
    }
  }
}
