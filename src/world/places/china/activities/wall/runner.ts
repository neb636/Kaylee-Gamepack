// How Hou Hou moves on the wall, Subway Surfers style, as plain numbers (no three.js): the world (world.ts) moves him
// forward, asks what he's standing on and what he ran into, and draws him from this.
//
// - Lanes: a swipe left or right hops him across to the next lane in `laneT` (eased out: quick off the mark, soft
//   arrival). A swipe back the other way mid-hop turns round from where he is. Allowed in the air and mid-roll.
// - Jump: set by how high and how long (`jumpH`, `jumpT`): he comes down `fallK` times faster than he went up, so the
//   landing is snappy. A jump asked for just before he lands still happens (`buffer`); one asked for just after he ran
//   off a cart roof does too (`coyote`).
// - Double jump: a second tap in the air takes him `jump2H` higher with a somersault (once per jump). Just before he
//   lands it's the early jump instead, so tapping along still runs and hops.
// - Roll: a swipe down on the ground is a somersault that keeps him low for `rollT`; in the air it drops him fast and
//   he rolls as he lands. A jump ends a roll.
// - Wall kick: a swipe at the side wall from an outer lane darts him to the parapet; he kicks off it, springs up
//   `kickH` and cartwheels back to his lane (once per time in the air, and from the ground). It clears what a jump does.
// - Drum bounce (from the world): a festival drum throws him up with a twirl; his second jump is fresh again.
// - A flying chop is a short jump into a gate, then a spring out of it. The arc follows the stones underfoot.
//   Horizontal steering stays live. A jump, drop or kick can break out of a linked flight at any point.
// - Bumps (from the world): a stumble wobbles him back to the lane he came from; a bonk knocks him back, dizzy for a
//   moment, and nothing can hit him again until he's going.
import { clamp } from '../../../../../sdk/math'
import { arcY, DRUM_TOP, STRIKE_Y, type Thing } from './patterns'
import { LANES } from './course'
import { KUNGFU, MOVES } from './feel'

export type Act = 'left' | 'right' | 'up' | 'down'
export type Hit = 'none' | 'stumble' | 'bonk'
/** What an act did (for the sound and the world's reactions). */
export type Did = 'lane' | 'wall' | 'kick' | 'jump' | 'double' | 'buffered' | 'roll' | 'drop' | null

/** How tall he is for bumps (m above his feet): running, and curled up in a roll. */
export const TALL = 0.95
export const LOW = 0.5

const easeOut = (t: number) => 1 - (1 - t) ** 3
/** Gravity going up (m/s²): from how high and how long a jump is. */
export const gravity = () => (8 * MOVES.jumpH) / (MOVES.jumpT * MOVES.jumpT)
/** The speed that takes him `h` m up. */
export const launch = (h: number) => Math.sqrt(2 * gravity() * Math.max(0, h))

export class Runner {
  /** Along the wall and across it (m). */
  s = 0
  lat = 0
  /** The lane he's in or hopping to (0 left, 1 middle, 2 right). */
  lane = 1
  /** The lane he hopped from (for a stumble back). */
  prevLane = 1
  private from = 0
  private laneK = 1
  /** His feet above the walkway (m), how fast he's rising, and whether he's in the air. */
  y = 0
  vy = 0
  air = false
  /** Used his second jump on this one, and seconds since it (for the flip; -1 none). */
  doubled = false
  flipT = -1
  /** A wall kick: seconds since it (-1 none), which side wall (-1 left, 1 right), and whether this time in the air has
   *  had one. */
  kickT = -1
  kickDir = 0
  kicked = false
  /** Seconds since a drum threw him (for the twirl; -1 none). */
  spinT = -1
  /** Distance-based arc to a springboard or into the boards. The lane is always hers. */
  private flight: { s: number; y: number; end: number; top: number; h: number } | null = null
  gate = -1
  private follow = -1
  chain = 0
  bestChain = 0
  /** A small squash and release after each landing. */
  squash = 0
  /** How high what's under him is (m), last step. */
  private sup = 0
  /** Seconds left curled up in a roll, and whether a swipe down in the air is bringing him down. */
  roll = 0
  drop = false
  private bufferT = 0
  private coyoteT = 0
  /** A bump: what kind and how long ago (counts down from its length), and how long nothing can hit him. */
  hit: Hit = 'none'
  hitT = 0
  invuln = 0
  /** Forward speed (m/s): the world sets it. */
  v = 0
  /** Seconds he has been running (for his stride). */
  time = 0
  readonly counts = { lanes: 0, walls: 0, kicks: 0, jumps: 0, doubles: 0, buffered: 0, coyote: 0, rolls: 0, drops: 0, bounces: 0, chops: 0 }

  constructor(s: number, lane = 1) {
    this.s = s
    this.lane = this.prevLane = lane
    this.lat = this.from = LANES[lane]
  }

  /** How far through a lane hop he is (0..1; 1 = settled), and which way (-1 left, 1 right). */
  get hop() {
    return { k: this.laneK, dir: Math.sign(LANES[this.lane] - this.from) }
  }
  /** The top of him for bumps (m above his feet). */
  get top() {
    return this.roll > 0 ? LOW : TALL
  }

  act(a: Act): Did {
    if (a === 'left' || a === 'right') {
      const to = this.lane + (a === 'left' ? -1 : 1)
      if (to < 0 || to >= LANES.length) {
        this.counts.walls++
        // The side wall: kick off it (one kick each time in the air; not while one is still going, or dizzy).
        if (this.kickT >= 0 || (this.air && this.kicked) || this.hit === 'bonk') return 'wall'
        this.kick(a === 'left' ? -1 : 1)
        return 'kick'
      }
      this.steer(to)
      return 'lane'
    }
    if (a === 'up') {
      if (!this.air || this.coyoteT > 0) {
        if (this.air) this.counts.coyote++
        this.jump()
        return 'jump'
      }
      // About to land: that's an early jump, not a second one.
      const landing = this.vy < 0 && this.y - this.sup < 0.35
      if (!this.doubled && !landing) {
        this.double()
        return 'double'
      }
      this.bufferT = MOVES.buffer
      this.counts.buffered++
      return 'buffered'
    }
    if (this.air) {
      this.flight = null
      this.gate = -1
      this.drop = true
      this.vy = Math.min(this.vy, -MOVES.dropV)
      this.counts.drops++
      return 'drop'
    }
    this.roll = MOVES.rollT
    this.counts.rolls++
    return 'roll'
  }

  steer(to: number) {
    if (this.lane === to) return
    this.prevLane = this.lane
    this.lane = to
    // A mid-kick change starts at his actual foot, without adding the kick offset twice.
    this.from = this.lat - this.kickOffset
    this.laneK = 0
    this.counts.lanes++
  }

  /** A drum tapped directly. Keep the current parabola when she only needs to change lanes. */
  aimDrum(s: number) {
    if (this.flight?.end === s) return
    const h = MOVES.jumpH * clamp((s - this.s) / 7) * clamp(1 - this.y / 2.5)
    this.flight = { s: this.s, y: this.y, end: s, top: DRUM_TOP, h }
    this.air = true
    this.drop = false
    this.roll = this.bufferT = this.coyoteT = 0
    this.gate = -1
    this.counts.jumps++
  }

  jump(boost = 1) {
    this.flight = null
    const H = MOVES.jumpH * boost
    const T = MOVES.jumpT
    this.vy = (4 * H) / T
    this.air = true
    this.roll = 0
    this.drop = false
    this.coyoteT = 0
    this.bufferT = 0
    this.doubled = false
    this.flipT = -1
    this.counts.jumps++
  }

  /** Off the side wall: up `kickH` from where he is, a cartwheel back to his lane. His second jump is still his. */
  kick(dir: number) {
    this.flight = null
    this.gate = -1
    if (!this.air) this.doubled = false
    this.vy = Math.max(this.vy, launch(KUNGFU.kickH))
    this.air = true
    this.roll = 0
    this.drop = false
    this.coyoteT = 0
    this.bufferT = 0
    this.flipT = -1
    this.spinT = -1
    this.kicked = true
    this.kickT = 0
    this.kickDir = dir
    this.counts.kicks++
  }
  /** How far through a wall kick he is (0 none .. 1 done). */
  get kickK() {
    return this.kickT < 0 ? 0 : Math.min(1, this.kickT / Math.max(0.05, KUNGFU.kickT))
  }

  /** Spring away instantly. Only shape the arc for an actual next landing. */
  bounce(h: number, th: Thing) {
    const twirl = th.kind === 'T'
    this.gate = -1
    this.follow = th.kind === 'K' ? 0 : -1
    this.bestChain = Math.max(this.bestChain, ++this.chain)
    this.squash = 1
    this.flight = th.link ? { s: this.s, y: this.y, end: th.link.s, top: th.link.y, h } : null
    this.vy = launch(h)
    this.air = true
    this.roll = 0
    this.drop = false
    this.coyoteT = 0
    this.bufferT = 0
    this.doubled = false
    this.kicked = false
    this.flipT = -1
    this.spinT = twirl ? 0 : -1
    if (twirl) this.counts.bounces++
  }
  /** How far through a drum's twirl he is (0 none .. 1 done). */
  get spin() {
    return this.spinT < 0 ? 0 : Math.min(1, this.spinT / Math.max(0.05, KUNGFU.bounceT))
  }

  /** A tap on approach launches him at once. Meet the boards with the hand, just before his feet.
   *  The final swing is tied to the remaining distance, even when teaching slow motion ends. */
  chop(s: number) {
    const end = Math.max(this.s + 0.1, s - 0.4)
    const rise = clamp((end - this.s) / 7) * clamp(1 - this.y / 2.5) * MOVES.jumpH * 0.8
    this.flight = { s: this.s, y: this.y, end, top: STRIKE_Y, h: rise }
    this.gate = s
    this.follow = -1
    this.air = true
    this.roll = this.bufferT = this.coyoteT = 0
    this.drop = false
    this.counts.chops++
  }

  get chopping(): number | null {
    if (this.gate >= 0) return -Math.max(0, this.gate - this.s - 0.4) / Math.max(4, this.v)
    return this.follow >= 0 ? this.follow : null
  }

  /** A small surge under the strike, carrying out of the gate on the rebound. */
  get surge() {
    if (this.gate >= 0) return clamp(1 - (this.gate - this.s) / 10)
    return this.follow >= 0 ? clamp(1 - this.follow / 0.24) : 0
  }

  /** The second jump: `jump2H` higher than he'd have gone (rising) or than he is (falling), with a flip. */
  double() {
    this.flight = null
    this.gate = -1
    const v2 = launch(MOVES.jump2H)
    this.vy = Math.sqrt(Math.max(0, this.vy) ** 2 + v2 * v2)
    this.doubled = true
    // (Mid cartwheel or mid twirl he's turning already: no somersault on top.)
    this.flipT = this.kickT >= 0 || this.spinT >= 0 ? -1 : 0
    this.drop = false
    this.bufferT = 0
    this.counts.doubles++
  }

  /** How far through the second jump's flip he is (0 none .. 1 done). */
  get flip() {
    return this.flipT < 0 ? 0 : Math.min(1, this.flipT / Math.max(0.05, MOVES.flipT))
  }

  /** A bump. A stumble sends him back to the lane he came from. */
  bump(kind: Exclude<Hit, 'none'>, length: number, safe: number) {
    this.flight = null
    this.gate = -1
    this.chain = 0
    this.hit = kind
    this.hitT = length
    this.invuln = Math.max(this.invuln, safe)
    if (kind === 'stumble' && this.lane !== this.prevLane) {
      const back = this.prevLane
      this.prevLane = this.lane
      this.lane = back
      this.from = this.lat
      this.laneK = 0
    }
  }

  /** One small step (h s; the world moves `s` itself). `support`: how high what's under him is at (lat), m above the
   *  walkway (a cart roof, a ramp; 0 the walkway). Returns true the moment he lands. */
  /** Across: the lane hop, one small step (before the world checks what he touched, so it can tell a side brush from a
   *  head-on bump). */
  across(h: number) {
    if (this.laneK < 1) {
      this.laneK = Math.min(1, this.laneK + h / Math.max(0.02, MOVES.laneT))
      this.lat = this.from + (LANES[this.lane] - this.from) * easeOut(this.laneK)
    } else this.lat = LANES[this.lane]
    this.lat += this.kickOffset
  }

  private get kickOffset() {
    if (this.kickT < 0) return 0
    const k = this.kickK
    const out = k < 0.3 ? easeOut(k / 0.3) : 1 - ((k - 0.3) / 0.7) ** 2 * (3 - (2 * (k - 0.3)) / 0.7)
    return this.kickDir * KUNGFU.kickOut * out
  }

  /** Up and down, one small step (call `across` first). */
  step(h: number, support: (lat: number, y: number) => number): boolean {
    this.time += h
    // Up and down.
    let landed = false
    const sup = support(this.lat, this.y)
    if (this.air) {
      const f = this.flight
      if (f) {
        const u = clamp((this.s - f.s) / (f.end - f.s))
        this.y = arcY(f.y, f.top, f.h, u)
        this.vy = clamp((f.top - f.y + 4 * f.h * (1 - 2 * u)) * this.v / (f.end - f.s), -MOVES.dropV, launch(3.5))
        if (u === 1) this.flight = null
      } else {
        this.vy -= gravity() * (this.vy < 0 ? MOVES.fallK : 1) * h
        this.y += this.vy * h
      }
      if (this.y <= sup && this.vy <= 0) {
        this.y = sup
        this.vy = 0
        this.air = false
        landed = true
        this.flight = null
        this.squash = 1
        this.chain = 0
        this.doubled = false
        this.kicked = false
        this.flipT = -1
        if (this.drop) {
          this.drop = false
          this.roll = MOVES.rollT
        }
        if (this.bufferT > 0) this.jump()
      }
    } else if (sup < this.y - 0.08) {
      // Ran off the end of a cart roof: falling, but a jump still works for a moment.
      this.air = true
      this.vy = 0
      this.coyoteT = MOVES.coyote
    } else this.y = sup
    this.sup = sup
    if (this.flipT >= 0) this.flipT = this.flipT + h >= MOVES.flipT ? -1 : this.flipT + h
    if (this.kickT >= 0) this.kickT = this.kickT + h >= KUNGFU.kickT ? -1 : this.kickT + h
    if (this.spinT >= 0) this.spinT = this.spinT + h >= KUNGFU.bounceT ? -1 : this.spinT + h
    if (this.s > this.gate + 0.4) this.gate = -1
    if (this.follow >= 0) this.follow = this.follow + h >= 0.26 ? -1 : this.follow + h
    this.squash = Math.max(0, this.squash - h * 5)
    this.roll = Math.max(0, this.roll - h)
    this.bufferT -= h
    this.coyoteT -= h
    this.invuln -= h
    if (this.hitT > 0) {
      this.hitT -= h
      if (this.hitT <= 0) this.hit = 'none'
    }
    return landed
  }
}
