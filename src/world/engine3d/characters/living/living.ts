// A living face: the whole-face acting a place gets by asking for it (`bag.living = true` before it builds anyone; see
// face.ts, which hands everything over to this). It plays the feelings in emotions.ts on a soft head (flesh.ts), a
// drawn mouth (lips.ts) or a jaw or bill, the shared eyes and brows, the ears, the neck, the chest and the arms.
//
// Every channel is on a spring of its own, so nothing snaps, everything overshoots a little and a new feeling always
// starts from wherever the last one had got to. The parts set off one after another: eyes, brows, cheeks and mouth,
// head, body. Under a feeling there's always something small going on: breath, darting eyes, a blink, a twitch.
//
// Friends share a room (`Company`, one per bag): whoever isn't busy looks at whoever is talking, nods along, and catches a
// little of what they feel a moment later.
import { Mesh, Vector3, type BufferGeometry, type Group } from 'three'
import { clamp, damp, lerp } from '../../../../sdk/math'
import { lastSaid, speechLevel, speechTone, type Said } from '../../../../sdk/speech'
import type { Bag } from '../../dispose'
import { P, solidMix } from '../../geo'
import type { Rig } from '../animal'
import { Blink, blinkAt, setLids } from '../blink'
import { animatedEyes, skin as traced, wetEyes } from '../eyes'
import type { ExpressionPose } from '../expressions'
import { layer, Spring } from '../talking'
import type { Directions, Steps } from './directions'
import { CHANNELS, caught, scoreOf, still, type Channel, type Feel, type Feeling } from './emotions'
import { soften, type Flesh } from './flesh'
import { livingLips, shutMouth, type LivingLips } from './lips'
import { planFor, type FleshPlan } from './plans'

export interface FeelOptions {
  /** How strongly, 0..1 (a little over is a bigger performance). */
  strength?: number
  /** Seconds, or Infinity to hold until the next one. Without it, as long as the feeling usually lasts. */
  lasts?: number
  /** Where they look meanwhile, -1..1 across and up. */
  x?: number
  y?: number
}

/** How quick each part is and how much it bounces, and how long after the feeling starts it sets off (seconds). */
const PARTS: [speed: number, bounce: number, after: number, channels: Channel[]][] = [
  [34, 0.12, 0, ['wide', 'shut', 'wink', 'arc']],
  [21, 0.18, 0, ['droop', 'squint']],
  [44, 0.05, 0, ['x', 'y']],
  [8, 0, 0.05, ['pupil', 'wet', 'blush']],
  [19, 0.36, 0.035, ['lift', 'grief', 'frown', 'quirk']],
  [17, 0.34, 0.065, ['smile', 'lop', 'broad', 'cheek', 'scrunch', 'puff', 'pucker']],
  [22, 0.26, 0.055, ['open', 'press', 'grin', 'teeth', 'grit', 'quiver', 'poke']],
  [13, 0.46, 0.045, ['nod', 'turn', 'tip', 'crane']],
  [16, 0.56, 0.03, ['tall']],
  [15, 0.52, 0.09, ['ears']],
  [10, 0.34, 0.1, ['lean', 'chest', 'reach', 'spread']],
]

interface Act {
  name: Feeling
  strength: number
  t: number
  /** Ends by itself at this time. */
  until: number
  x: number
  y: number
  /** Only joining in: anything directed takes over. */
  joined?: boolean
}

/** Everyone living in one scene, and the line they're all hearing. */
class Company {
  faces: LivingFace[] = []
}
const companies = new WeakMap<Bag, Company>()

const here = new Vector3()
const there = new Vector3()
const rest: ExpressionPose = { brow: 0, slope: 0, ask: 0, lid: 0, cheek: 0, slant: 0, shut: 0, arc: 0, wink: 0, x: 0, y: 0, pupil: 0, width: 0, curl: 0, jaw: 0 }

export class LivingFace {
  /** What the face is doing now, channel by channel (the lab reads it). */
  readonly now: Feel = { ...still }
  /** How far their voice (or a scene) has the mouth open, 0..1. */
  level = 0
  private goal: Feel = { ...still }
  private springs = {} as Record<Channel, Spring>
  /** What a story has them feeling until it says otherwise, and the moment that plays over it. */
  private base: Act | null = null
  private act: Act | null = null
  /** Feelings on their way (a line's, a friend's): at `at` on this face's clock. */
  private coming: { name: Feeling; at: number; lasts?: number; strength: number; caught?: boolean }[] = []
  private heard?: Said
  /** A cue given every frame (`gesture`): the same feeling's clock runs on while it keeps coming. */
  private cue: Act | null = null
  private cued: { name: Feeling; strength: number } | null = null
  private after: Partial<Feel> = {}
  private afterK = 0
  private seed = Math.random() * 10
  /** The side their smirks and raised brows favor. */
  private side = Math.random() < 0.5 ? -1 : 1
  private t = this.seed
  private plan: FleshPlan
  private flesh: Flesh
  private lips?: LivingLips
  private mouth = shutMouth()
  private drawEyes
  private poses: [ExpressionPose, ExpressionPose] = [{ ...rest }, { ...rest }]
  private neck
  private torso
  private arms
  private armsFree = 0
  private lastArms = [0, 0, 0, 0, 0, 0]
  private blink = new Blink()
  private quickBlink = 1
  private eyesAt = { x: 0, y: 0 }
  private glance = 0.6 + Math.random() * 2
  private twitch = 1.5 + Math.random() * 4
  private twitchT = 9
  private twitchKind = 0
  // Talking.
  private tone = 0.5
  private slow = 0
  private stress = 0
  private quiet = 9
  private said = 0
  private hush = 0
  // The soft parts trail the head.
  private lastHead = new Vector3(Infinity, 0, 0)
  private lagX = new Spring(19, 0.62)
  private lagY = new Spring(21, 0.62)
  // The company.
  private company: Company
  private heed = { x: 0, y: 0, k: 0 }
  private caughtFrom: Feeling | null = null
  private tears?: Tears

  constructor(private rig: Rig, private voices: readonly string[], private bag: Bag, private lines: Directions) {
    this.heard = lastSaid()
    this.plan = planFor(rig)
    this.drawEyes = animatedEyes(rig.eyes)
    for (const [speed, bounce, , channels] of PARTS) for (const c of channels) this.springs[c] = new Spring(speed, bounce)
    const at = rig.lipSkin
    const { lips } = this.plan
    if (at && lips && !rig.beak) {
      const spot = (at.at ?? rig.mouth.position).clone()
      spot.y += (lips.y ?? 0) * rig.face.R
      this.lips = livingLips(rig.head, at.surface, spot, lips.size * rig.face.R, at.lift, bag)
      rig.mouth.visible = rig.talk.visible = false
    }
    this.flesh = soften(rig, this.plan, bag)
    this.neck = layer(rig.head, rig.head.position.clone())
    this.torso = layer(rig.body, new Vector3())
    this.arms = [layer(rig.armL, rig.armL.position.clone()), layer(rig.armR, rig.armR.position.clone())]
    let company = companies.get(bag)
    if (!company) companies.set(bag, (company = new Company()))
    company.faces.push(this)
    this.company = company
  }

  /** What they feel now, if anything was asked for. */
  get feeling(): Feeling | null {
    return (this.act ?? this.base ?? this.cue)?.name ?? null
  }

  /** Plays a feeling from the start. */
  feel(name: Feeling, { strength = 1, lasts, x = 0, y = 0 }: FeelOptions = {}) {
    const a = { name, strength, t: 0, until: lasts ?? scoreOf(name).lasts, x, y }
    if (a.until === Infinity) {
      this.base = a
      this.act = null
    } else this.act = a
  }

  /** Holds a feeling, safe to call every frame: only a different one starts over. */
  hold(name: Feeling | null, strength = 1, x = 0, y = 0) {
    const a = this.base
    if (!name || strength <= 0) {
      this.base = null
      if (a) this.finish(a)
      if (x || y) this.eyesAt = { x, y }
      return
    }
    if (a?.name === name) Object.assign(a, { strength, x, y })
    else this.feel(name, { strength, lasts: Infinity, x, y })
  }
  /** Lets go of whatever they were feeling (what it leaves behind fades by itself). */
  ease() {
    const a = this.act ?? this.base
    this.act = this.base = null
    this.coming.length = 0
    if (a) this.finish(a)
  }
  /** Joins in with what's going on (a hop, a bite), unless a line or a story already has them feeling something. */
  join(name: Feeling, strength = 1, lasts?: number) {
    if (this.base || this.coming.length || (this.act && !this.act.joined)) return
    if (this.act?.name === name && this.act.t < 0.6) return
    this.feel(name, { strength, lasts })
    if (this.act) this.act.joined = true
  }
  /** Something they're busy with: call it every frame it goes on (concentrating on the digging). */
  keep(name: Feeling, strength = 1) {
    if (this.act?.joined && this.act.name === name) this.act.until = this.act.t + 0.6
    else this.join(name, strength, 0.6)
  }
  private finish(a: Act) {
    const { after } = scoreOf(a.name)
    if (after && a.t > 0.5) {
      this.after = after
      this.afterK = a.strength
    }
  }

  /** A feeling for just this frame, under anything a story asks for. */
  gesture(name: Feeling, strength: number) {
    this.cued = strength > 0.01 ? { name, strength } : null
  }

  /** Adds a feeling as far in as its clock says. Each part of the face reads the clock late by its own delay. */
  private play(a: Act, k: number) {
    const { keys, alive } = scoreOf(a.name)
    const g = this.goal
    for (const [, , after, channels] of PARTS) {
      const t = a.t - after
      for (const c of channels) {
        let v = 0
        for (const [at, feel] of keys) {
          if (at > t && at > 0) break
          v = feel[c] ?? v
        }
        if (t >= 0) g[c] += v * k
      }
    }
    if (alive) {
      const more = { ...still }
      const base = { ...more }
      // (A score may scale what's there, so it sees this feeling's own channels.)
      for (const c of CHANNELS) more[c] = base[c] = g[c]
      alive(a.t, more, this.seed)
      for (const c of CHANNELS) g[c] += (more[c] - base[c]) * k
    }
  }

  /** `watch`: where a scene has them looking this frame (-1..1), if anywhere. `byHand`: the mouth opened by a scene.
   *  `shape`: the resting mouth squashed (a pucker, a wide "bleh"). */
  update(dt: number, watch: { x: number; y: number } | null, byHand: number | null, shape: [number, number] | null) {
    this.t += dt
    const { goal: g, now } = this
    this.listen(dt, byHand)
    this.hear()

    // ---- What they feel
    for (const c of CHANNELS) g[c] = 0
    if (this.act) {
      this.act.t += dt
      if (this.act.t >= this.act.until) {
        const done = this.act
        this.act = null
        this.finish(done)
      }
    }
    if (this.base) this.base.t += dt
    const cued = this.cued
    this.cued = null
    if (cued && this.cue?.name === cued.name) {
      this.cue.t += dt
      this.cue.strength = cued.strength
    } else this.cue = cued && { ...cued, t: 0, until: Infinity, x: 0, y: 0 }
    const a = this.act ?? this.base ?? this.cue
    if (a) this.play(a, a.strength)
    this.afterK = Math.max(0, this.afterK - dt / 3.5)
    if (this.afterK > 0) {
      const k = this.afterK * (a ? 0.25 : 1)
      for (const c in this.after) g[c as Channel] += this.after[c as Channel]! * k
    }

    this.attend(dt, a)
    this.speak(dt, a)
    this.idle(dt, a)
    this.gaze(dt, a, watch)

    // ---- Springs
    // (A big step is the lab's still: play the clock forward and settle.)
    for (const c of CHANNELS) now[c] = this.springs[c].to(g[c], Math.min(dt, 1.5))
    this.draw(dt, shape)
  }

  /** A line has started: whoever says it acts it out, and whoever it's about reacts (the place's directions). */
  private hear() {
    const line = lastSaid()
    if (line && line !== this.heard) {
      this.heard = line
      const cue = this.lines(line)
      const steps = cue && (this.voices.includes(line.voice) ? cue.me : Object.entries(cue).find(([who]) => this.is(who))?.[1])
      if (steps) this.follow(steps, line.ms / 1000)
    }
    for (let i = 0; i < this.coming.length; i++) {
      const { name, at, lasts, strength, caught: joining } = this.coming[i]
      if (this.t < at) continue
      this.coming.splice(i--, 1)
      if (joining) this.join(name, strength)
      else this.feel(name, { lasts, strength })
    }
  }
  private is = (who: string) => this.voices.includes(who) || this.rig.species === who
  private follow(steps: Steps, long: number) {
    this.coming.length = 0
    let at = 0
    const list = typeof steps === 'string' ? [steps] : steps
    list.forEach((step, i) => {
      if (typeof step === 'number') at = step
      else {
        // (The last one stays till the words are out.)
        const last = i === list.length - 1
        this.coming.push({ name: step, at: this.t + at, lasts: last ? Math.max(scoreOf(step).lasts, long - at + 0.5) : undefined, strength: 1 })
      }
    })
  }

  private listen(dt: number, byHand: number | null) {
    let target = byHand ?? 0
    let tone = 0.5
    if (byHand === null) for (const v of this.voices) {
      const level = speechLevel(v)
      if (level > target) {
        target = level
        tone = speechTone(v)
      }
    }
    this.level += (target - this.level) * (1 - Math.exp(-dt * (target > this.level ? 38 : 19)))
    this.tone += (tone - this.tone) * damp(dt, 20)
    this.slow += (this.level - this.slow) * damp(dt, 7)
    if (this.level > 0.07) {
      if (this.quiet > 0.7) this.said = 0
      this.quiet = 0
      this.said += dt
    } else this.quiet += dt
    this.stress *= Math.exp(-dt * 6)
    if (this.level - this.slow > 0.12) this.stress = Math.max(this.stress, Math.min(1, (this.level - this.slow) * 2.6))
  }

  get talking() {
    return this.quiet < 0.45
  }

  /** The mouth makes the sounds: open on a vowel, wide on an "ee", round on an "oo", shut on the gaps between words. */
  private speak(dt: number, a: Act | null) {
    const { goal: g, level: k, tone, stress } = this
    this.hush += ((this.talking ? 1 : 0) - this.hush) * damp(dt, this.talking ? 14 : 5)
    if (this.hush < 0.01) return
    const bright = Math.max(0, tone - 0.5) * 2, round = Math.max(0, 0.5 - tone) * 2
    // (A held mouth, a gasp or a grin, gives way to the words, but keeps its corners.)
    const words = this.hush
    g.open = g.open * (1 - 0.75 * words) + k ** 0.75 * (0.95 - 0.36 * bright)
    g.grit *= 1 - words
    g.poke *= 1 - words
    g.puff *= 1 - words
    g.pucker = g.pucker * (1 - 0.8 * words) + 0.85 * round * k ** 0.5
    g.broad += (0.5 * bright - 0.12 * round) * k
    g.grin += 0.45 * bright * k
    g.teeth = Math.max(g.teeth * k, 0.35 + 0.65 * bright) * words
    g.smile += 0.12 * bright * k
    if (k < 0.05 && this.quiet > 0.03) g.press += 0.6 * words
    else g.press *= 1 - words
    // The face says it too: brows and a dip of the head on the strong words, a lean into a long line.
    const free = a ? 0.55 : 1
    g.lift += (0.12 * words + 0.62 * stress) * free
    g.wide += 0.22 * stress * free
    g.nod += (0.085 * stress - 0.05 * k) * (a?.name === 'sad' ? 0.4 : 1)
    g.tip += 0.05 * words * Math.sin(this.t * 1.35 + this.seed)
    g.turn += 0.05 * words * Math.sin(this.t * 0.9 + 2 * this.seed)
    g.cheek += 0.16 * bright * k
    g.crane += 0.12 * words
    g.tall += 0.12 * stress
    if (!this.rig.speech) {
      const beat = Math.sin(this.t * 1.1 + this.seed)
      g.reach += words * (0.32 + 0.35 * stress) * free
      g.spread += words * (0.12 + 0.12 * beat) * free
    }
  }

  /** Breath, and the small things a face does when it's doing nothing. */
  private idle(dt: number, a: Act | null) {
    const { goal: g, t } = this
    const breath = Math.sin(t * 2.1 + this.seed)
    g.chest += 0.1 * breath
    g.nod += 0.009 * Math.sin(t * 2.1 + this.seed - 0.7)
    g.tip += 0.014 * Math.sin(t * 0.53 + this.seed)
    this.twitch -= dt
    this.twitchT += dt
    if (this.twitch <= 0) {
      this.twitch = 2.4 + Math.random() * 5
      this.twitchT = 0
      this.twitchKind = Math.floor(Math.random() * 5)
    }
    if (a || this.talking || this.twitchT > 1.2) return
    const p = this.twitchT
    const k = Math.sin(Math.min(1, p / 1.2) * Math.PI) ** 0.7
    if (this.twitchKind === 0) { g.smile += 0.42 * k; g.cheek += 0.32 * k; g.squint += 0.16 * k }
    else if (this.twitchKind === 1) g.scrunch += 0.6 * Math.max(0, Math.sin(p * 21)) * k
    else if (this.twitchKind === 2) g.ears += 0.7 * Math.max(0, Math.sin(p * 10)) * (p < 0.7 ? 1 : 0)
    else if (this.twitchKind === 3) { g.lift += 0.4 * k; g.lop += 0.2 * k }
    else { g.press += 0.5 * k; g.lop += 0.3 * k }
  }

  /** Whoever is talking gets looked at, and a friend's feeling is catching. */
  private attend(dt: number, a: Act | null) {
    const { heed, rig } = this
    let friend: LivingFace | null = null
    if (!this.talking) for (const f of this.company.faces) {
      if (f === this || !(f.talking && f.said > 0.12) || !f.rig.root.visible || !f.rig.root.parent) continue
      f.rig.head.getWorldPosition(there)
      rig.head.getWorldPosition(here)
      if (here.distanceToSquared(there) > 64) continue
      rig.body.worldToLocal(there)
      // (Only what they could see by turning the head a bit.)
      const yaw = Math.atan2(there.x, there.z)
      if (Math.abs(yaw) > 1.75) continue
      friend = f
      const up = Math.atan2(there.y - rig.head.position.y, Math.hypot(there.x, there.z))
      const head = rig.head.rotation
      heed.x += (clamp((yaw - head.y) * 1.5, -1, 1) - heed.x) * damp(dt, 14)
      heed.y += (clamp((up + head.x) * 1.8, -1, 1) - heed.y) * damp(dt, 14)
      break
    }
    if (heed.k < 0.1) this.caughtFrom = null
    heed.k += ((friend ? 1 : 0) - heed.k) * damp(dt, friend ? 9 : 4)
    if (friend && !a) {
      const g = this.goal
      // (`turn` and `tip` go to their favorite side, so a real direction is turned back.)
      g.turn += 0.22 * heed.x * heed.k * this.side
      g.nod -= 0.08 * heed.y * heed.k
      g.tip += 0.06 * heed.k
      // Listening: brows a touch up, a nod now and then on their strong words.
      g.lift += 0.16 * heed.k
      g.nod += 0.07 * friend.stress * (Math.sin(this.t * 0.8 + this.seed) > 0.2 ? 1 : 0)
      const felt = friend.act ?? friend.base
      if (felt && felt.name !== this.caughtFrom && felt.t > 0.25) {
        this.caughtFrom = felt.name
        const name = caught(felt.name)
        if (name && !this.coming.length) this.coming.push({ name, at: this.t + 0.12 + 0.35 * Math.random(), strength: 0.55 * Math.min(1, felt.strength), caught: true })
      }
    }
  }

  private gaze(dt: number, a: Act | null, watch: { x: number; y: number } | null) {
    const { goal: g, eyesAt } = this
    const aimed = a && (a.x || a.y)
    // Eyes jump and rest: a new spot now and then, with tiny shifts between.
    this.glance -= dt
    if (this.glance <= 0) {
      const away = !(eyesAt.x || eyesAt.y) && Math.random() < 0.6
      const x = away ? (Math.random() - 0.5) * 1.5 : (Math.random() - 0.5) * 0.14
      const y = away ? (Math.random() - 0.42) * 0.9 : (Math.random() - 0.5) * 0.1
      // A big jump of the eyes often goes with a blink.
      if (Math.hypot(x - eyesAt.x, y - eyesAt.y) > 0.6 && Math.random() < 0.55) this.quickBlink = 0
      this.eyesAt = { x, y }
      this.glance = away ? 0.35 + Math.random() * 1.1 : 0.7 + Math.random() * 2.6
    }
    const { heed } = this
    if (aimed) {
      g.x += a.x
      g.y += a.y
    } else if (watch || heed.k > 0.5) {
      const social = heed.k * (1 - (watch ? 0.25 : 0))
      const w = watch ?? { x: 0, y: 0 }
      g.x += lerp(w.x, heed.x, social) + 0.35 * clamp(eyesAt.x, -0.15, 0.15)
      g.y += lerp(w.y, heed.y, social) + 0.35 * clamp(eyesAt.y, -0.15, 0.15)
      if (social > 0.3 && !watch) g.quirk += 0.1
    } else if (!a) {
      g.x += eyesAt.x
      g.y += eyesAt.y
      g.turn += 0.12 * eyesAt.x * this.side
      g.nod -= 0.06 * eyesAt.y
    }
    g.x = clamp(g.x, -1.1, 1.1)
    g.y = clamp(g.y, -1.1, 1.1)
  }

  // ---- From channels to the face
  private draw(dt: number, shape: [number, number] | null) {
    const { now: f, rig, side, plan, mouth: m } = this
    const { mouth: gm = 1, flesh: gf = 1, brow: gb = 1 } = plan.gain ?? {}
    const pos = (v: number) => Math.max(0, v)
    const each = (s: -1 | 1) => (s === side ? 1 : 0)

    // The eyes. Each side is its own: a quirked brow, a wink and a lopsided smile only touch theirs.
    this.quickBlink += dt
    const blink = Math.min(this.blink.update(dt), this.quickBlink < 0.245 ? blinkAt(this.quickBlink) : 1)
    setLids(rig.eyes, blink)
    for (const s of [-1, 1] as const) {
      const p = this.poses[s < 0 ? 0 : 1]
      const own = each(s)
      const smirk = pos(f.smile) * (1 + (own ? 0.35 : -0.35) * f.lop)
      const wink = own ? 0 : f.wink
      p.brow = gb * (0.4 * f.lift - 0.2 * f.frown + 0.06 * f.grief + f.quirk * (own ? 0.42 : -0.12) - 0.1 * wink)
      p.slope = gb * (0.5 * f.grief - 0.47 * f.frown - 0.05 * f.lift - f.quirk * (own ? 0.08 : 0.14))
      p.lid = -0.27 * f.wide + 0.72 * f.droop + 0.3 * pos(f.frown) + 0.26 * pos(f.grief) * (1 - 0.6 * Math.min(1, pos(f.wide))) + (own ? -0.08 : 0.14) * f.quirk
      p.slant = 0.42 * f.grief - 0.34 * f.frown
      p.cheek = 0.62 * f.squint + 0.2 * f.cheek + 0.1 * smirk + (own ? 0 : 0.12 * f.quirk)
      p.shut = clamp(f.shut + wink)
      p.arc = f.arc + wink * 0.35
      p.x = 0.24 * f.x
      p.y = 0.2 * f.y
      p.pupil = f.pupil
    }
    const [l, r] = this.poses
    this.drawEyes?.(l, r, 0.55 * f.lift + (side < 0 ? 0.5 : 0) * f.quirk, 0.55 * f.lift + (side > 0 ? 0.5 : 0) * f.quirk)
    rig.act?.(l, r)
    wetEyes(rig.eyes, clamp(f.wet), this.t)

    // The skin.
    const s = this.flesh.skin
    const open = pos(f.open)
    const smile = clamp(f.smile, -1.3, 1.3)
    // (A jaw's lips turn up at their ends, so a sad one opens less and its corners drop further: it isn't a grin.)
    const talking = clamp(1.6 * Math.max(open, rig.speech ? this.level : 0))
    const glum = 1 - 0.5 * clamp(-1.2 * smile)
    for (const at of [-1, 1] as const) {
      const lop = 1 + (each(at) ? 0.45 : -0.55) * f.lop
      const up = smile * (smile > 0 ? lop : 1)
      const corner: [number, number] = [gf * (0.055 * pos(up) + 0.05 * f.broad - 0.09 * f.pucker), gf * ((this.lips ? 0.045 : up < 0 ? 0.135 + 0.16 * talking : 0.1) * up + (each(at) ? 0.05 : -0.02) * f.lop)]
      const cheek = gf * (0.14 * (f.cheek * (0.75 + 0.25 * lop) + 0.25 * pos(up)) + 0.03 * f.squint) + (each(at) ? 0 : 0.07 * f.wink)
      const brow = gb * (0.075 * f.lift - 0.07 * f.frown + (each(at) ? 0.09 : -0.02) * f.quirk)
      const puff = 0.13 * f.puff * (1 + (each(at) ? 0.4 : -0.4) * f.lop)
      if (at < 0) { s.cornerL = corner; s.cheekL = cheek; s.browL = brow; s.puffL = puff }
      else { s.cornerR = corner; s.cheekR = cheek; s.browR = brow; s.puffR = puff }
    }
    s.jaw = gf * 0.15 * open
    s.pucker = 0.3 * pos(f.pucker)
    s.nose = 0.055 * f.scrunch
    s.earL = 0.34 * f.ears
    s.earR = 0.34 * f.ears * 0.86
    s.blush = 0.85 * clamp(f.blush)

    // The mouth: a drawn one, a jaw or a bill.
    if (this.lips && plan.lips) {
      const home = plan.lips.rest
      const away = clamp(Math.abs(f.smile) + f.pucker + 0.6 * f.press + open)
      const curl = (own: number) => {
        const up = smile * (smile > 0 ? 1 + (own ? 0.5 : -0.6) * f.lop : 1)
        return lerp(home.curl, 0, clamp(-1.4 * smile + 0.8 * f.pucker + 0.5 * f.press)) + 0.088 * gm * up + (own ? 0.045 : -0.02) * f.lop
      }
      m.curlL = curl(each(-1))
      m.curlR = curl(each(1))
      m.half = gm * (home.half + 0.115 * pos(smile) + 0.045 * pos(-smile) + 0.085 * f.broad + 0.03 * open) * (1 - 0.5 * clamp(f.pucker)) * (1 - 0.12 * f.press)
      m.down = gm * (0.23 * open + 0.1 * pos(f.grit) + (home.open ?? 0) * 0.35 * (1 - away))
      m.up = gm * (0.13 * open * (1 - 0.8 * f.grin) + 0.055 * pos(f.grit) + 0.03 * f.scrunch * clamp(open * 3))
      m.grin = clamp(f.grin)
      m.cat = (plan.lips.cat ?? 0) * clamp(1 - 0.8 * clamp(f.smile - 0.3) - 2.5 * pos(-f.smile) - f.pucker)
      m.split = plan.lips.split ?? 0
      m.wave = f.quiver
      m.teeth = clamp(f.teeth)
      m.grit = clamp(f.grit)
      m.tongue = clamp(open)
      m.poke = clamp(f.poke)
      m.pokeAt = 0.75 * side * clamp(f.lop * 3)
      m.press = clamp(f.press)
      m.shift = 0.035 * side * f.lop
      if (shape) {
        m.half *= shape[0]
        m.down = Math.max(m.down, 0.05) * shape[1]
      }
      this.lips.draw(m, this.t)
    }
    if (rig.speech) rig.speech.update(dt, this.level, this.tone)
    if (rig.beak) {
      // (A whole-self talker has already moved the jaw for this frame's syllable.)
      const talk = rig.speech ? rig.beak.k : 0
      const jaw = (rig.speech ? open * (1 - 0.85 * this.hush) : open) * 0.92 + 0.18 * f.grit
      const k = Math.max(talk, jaw * (1 - 0.4 * talk)) * glum
      rig.beak.open(k)
    }

    // The head and the body. The head swells and squashes on the neck, and the soft lower half of the face lags.
    const y = 1 + 0.085 * f.tall, xz = 1 / Math.sqrt(y)
    this.neck.set(f.nod + 0.12 * f.crane, side * f.turn, side * f.tip)
    this.neck.group.scale.set(xz, y, xz)
    const { x: px, y: py, z: pz } = rig.head.position
    this.neck.group.position.x += px * (1 - xz)
    this.neck.group.position.y += py * (1 - y)
    this.neck.group.position.z += pz * (1 - xz) + 0.13 * rig.face.R * f.crane
    this.torso.set(0.09 * f.lean + 0.02 * f.crane - 0.025 * f.chest, 0, 0.3 * side * f.tip * 0.18)
    const up = 1 + 0.022 * f.chest + 0.02 * f.tall, wide = 1 + 0.016 * f.chest
    this.torso.group.scale.set(wide, up, wide)
    this.armsJoin(dt)
    this.jiggle(dt)
    this.flesh.update()

    if (f.wet > 0.72 && f.grief > 0.6) this.tears ??= new Tears(rig, this.bag)
    this.tears?.update(dt, clamp((f.wet - 0.72) * 5) * clamp(f.grief))
  }

  /** The arms only join in while a scene isn't using them: hanging still, not holding, waving, driving or walking. */
  private armsJoin(dt: number) {
    const { rig, arms, now: f, lastArms } = this
    const a = rig.armL.rotation, b = rig.armR.rotation
    const at = [a.x, a.y, a.z, b.x, b.y, b.z]
    let busy = 0
    at.forEach((v, i) => {
      busy = Math.max(busy, Math.abs(v), Math.abs(v - lastArms[i]) * 8)
      lastArms[i] = v
    })
    this.armsFree += ((busy < 0.14 ? 1 : 0) - this.armsFree) * damp(dt, busy < 0.14 ? 3 : 16)
    const k = this.armsFree
    const forward = -0.85 * f.reach * k, out = 0.62 * f.spread * k
    arms[0].set(forward, 0, -out)
    arms[1].set(forward * 0.92, 0, out * 1.06)
  }

  private jiggle(dt: number) {
    const { rig, flesh, lastHead } = this
    const { lag } = flesh.skin
    rig.head.getWorldPosition(here)
    if (dt > 0 && dt < 0.2 && lastHead.x !== Infinity) {
      const { R } = rig.face
      const dy = (here.y - lastHead.y) / R
      const dx = this.now.tip * 0.1
      // (A cut or a big jump isn't a jiggle.)
      if (Math.abs(dy) < 0.7) this.lagY.kick(-dy * 5)
      lag.set(clamp(this.lagX.to(dx, dt) - dx, -0.05, 0.05), clamp(this.lagY.to(0, dt), -0.085, 0.085), 0)
    }
    lastHead.copy(here)
  }

  /** Straight to how a feeling looks `at` seconds in (the lab's sheets). */
  pose(name: Feeling | null, at: number, strength = 1) {
    this.act = this.base = null
    this.coming.length = 0
    this.cue = null
    this.afterK = 0
    this.twitch = 9
    this.glance = 9
    this.eyesAt = { x: 0, y: 0 }
    this.level = this.hush = 0
    this.quiet = 9
    this.quickBlink = 1
    this.t = this.seed
    if (name) this.feel(name, { strength, lasts: Infinity })
    for (let t = 0; t < Math.max(at, 0.6); t += 1 / 60) {
      if (name && t < 0.6 - at) continue
      this.update(1 / 60, { x: 0, y: 0 }, 0, null)
    }
    setLids(this.rig.eyes, 1)
  }
}

/** A tear that fills at the lower lid, rolls down the cheek and drops, now one eye, now the other. */
class Tears {
  private drops: { mesh: Group; path: Vector3[]; t: number }[] = []
  constructor(rig: Rig, bag: Bag) {
    const { R } = rig.face
    const eye = rig.eyes.userData.eyeBox as { x: number; size: number } | undefined
    const face: BufferGeometry[] = []
    rig.head.traverse((o) => {
      if (o instanceof Mesh && !o.material.transparent && o.parent?.parent === rig.head || (o instanceof Mesh && o.name === 'face')) face.push(o.geometry)
    })
    const surface = rig.lipSkin ? [rig.lipSkin.surface.geometry] : face
    if (!eye || !surface.length) return
    for (const s of [-1, 1]) {
      const path: Vector3[] = []
      for (let i = 0; i < 7; i++) {
        const x = s * eye.x * (1.05 + 0.05 * i), y = rig.eyes.position.y - eye.size * 0.8 - (i / 6) * 0.42 * R
        const g = traced(surface, { x, y, b: 0.02 * R, reach: 1, yaw: 0 }, 0.012 * R, false, new Vector3())
        const p = g.attributes.position
        const mid = (p.count - 1) / 2
        const z = p.getZ(mid)
        if (z) path.push(new Vector3(x, y, z))
        g.dispose()
      }
      if (path.length < 3) continue
      const mesh = solidMix([], [P.sphere(0.042 * R, '#D6F1FF', { scale: [0.8, 1.15, 0.6] }, 14), P.sphere(0.014 * R, '#FFFFFF', { at: [-0.012 * R, 0.016 * R, 0.024 * R] }, 8)], bag)
      mesh.visible = false
      rig.head.add(mesh)
      this.drops.push({ mesh, path, t: s < 0 ? 0 : -1.1 })
    }
  }
  update(dt: number, k: number) {
    for (const d of this.drops) {
      if (k > 0.05 || d.t > 0) d.t += dt / 2.1
      if (d.t > 1) d.t = k > 0.05 ? -0.25 - Math.random() * 0.5 : 0
      const on = d.t > 0
      d.mesh.visible = on
      if (!on) continue
      // It swells at the lid, then lets go.
      const roll = Math.max(0, (d.t - 0.38) / 0.62) ** 1.6 * (d.path.length - 1)
      const i = Math.min(d.path.length - 2, Math.floor(roll))
      d.mesh.position.lerpVectors(d.path[i], d.path[i + 1], roll - i)
      const size = Math.min(1, d.t / 0.36) * (1 - Math.max(0, (d.t - 0.9) / 0.1))
      d.mesh.scale.set(size, size * (1 + 0.35 * Math.min(1, roll)), size)
    }
  }
}
