// How a jawed character talks (the sculpted gecko: Tuk and Kae). A jaw that only swings with the voice's loudness
// reads as a flap on a statue, so the whole character says the line: the jaw snaps open on a spring and changes shape
// with the sound (wide and flatter on a bright "ee", narrow and pushed forward on a round "oo"), the tongue lifts, the
// head tips back as the mouth opens and nods on each syllable, the brows and eyes lift on the loud ones, the hands
// come up and beat along, the body leans in and the tail swishes. A new gesture every phrase.
//
// Everything here turns groups of its own, slipped between the rig's pivots and their parents (`layer`), so it adds
// to whatever a scene is doing with the head and arms (a look, a wave, a droop) and never fights it.
import { aperture, setLids } from './blink'
import { Euler, Group, Vector3, type Object3D } from 'three'

/** Puts a group between `child` and its parent that turns about `pivot` (the parent's space). `set` turns it. */
export function layer(child: Object3D, pivot: Vector3) {
  const g = new Group()
  child.parent!.add(g)
  g.add(child)
  const e = new Euler()
  const p = new Vector3()
  return {
    group: g,
    set(x: number, y: number, z: number) {
      g.rotation.set(x, y, z)
      // (Turning about the pivot, not the group's own middle.)
      g.position.copy(pivot).sub(p.copy(pivot).applyEuler(e.set(x, y, z)))
    },
  }
}

/** A value on a spring: it chases `goal` and overshoots a little (`bounce` 0 none .. 1 a lot), `speed` how fast. */
export class Spring {
  x = 0
  private v = 0
  constructor(private speed: number, private bounce = 0.35) {}
  to(goal: number, dt: number) {
    // (Small steps: a spring this stiff is unstable in one 1/30 s step.)
    const n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n
    const k = this.speed * this.speed, c = 2 * (1 - this.bounce) * this.speed
    for (let i = 0; i < n; i++) {
      this.v += (k * (goal - this.x) - c * this.v) * h
      this.x += this.v * h
    }
    return this.x
  }
  kick(v: number) {
    this.v += v
  }
}

/** A gesture held for a phrase: each arm forward and out (radians; left, right), the head's tilt and turn, the lean in. */
interface Gesture {
  arms: [fwd: number, out: number, fwd: number, out: number]
  tilt: number
  turn: number
  lean: number
}
const GESTURES: Gesture[] = [
  // One hand up and out, explaining.
  { arms: [0.14, 0.1, 0.85, 0.52], tilt: 0.07, turn: 0.06, lean: 0.05 },
  // Both hands open.
  { arms: [0.6, 0.5, 0.6, 0.5], tilt: -0.03, turn: 0, lean: 0.07 },
  // The other hand.
  { arms: [0.85, 0.55, 0.16, 0.12], tilt: -0.08, turn: -0.07, lean: 0.04 },
  // Small: both hands a little up, the head to one side.
  { arms: [0.4, 0.3, 0.5, 0.42], tilt: 0.09, turn: 0.03, lean: 0.03 },
]

export interface TalkParts {
  /** Opens the jaw (0 shut .. 1 wide; a little over 1 on a loud syllable is fine). */
  open: (k: number) => void
  /** The jaw on its hinge (it widens and narrows with the sound) and the tongue on its root. */
  jaw: Group
  tongue: Group | null
  body: Group
  head: Group
  armL: Group
  armR: Group
  tail: Group | null
  /** The lids widen a touch on a loud syllable. */
  eyes: Group
  /** Lifts a brow (0 left, 1 right) by a distance on the head. */
  brow?: (side: 0 | 1, up: number) => void
  /** The head's radius. */
  R: number
}

export interface Talker {
  /** Each frame: how loud their voice is (0..1) and how bright (0 "oo" .. 1 "ee", speechTone). */
  update(dt: number, level: number, tone: number): void
  /** 0 their lively self .. 1 subdued (sad, tired): the hands stay down and the head hardly moves. */
  calm: number
}

/** Makes the rig's parts talk. Call once, after the parts are in the rig (their parents are set). */
export function talker(p: TalkParts): Talker {
  const head = layer(p.head, p.head.position.clone())
  const armL = layer(p.armL, p.armL.position.clone())
  const armR = layer(p.armR, p.armR.position.clone())
  const tail = p.tail ? layer(p.tail, p.tail.position.clone()) : null
  const body = layer(p.body, new Vector3())
  const jawZ = p.jaw.position.z

  const jaw = new Spring(34, 0.42)
  const nod = new Spring(15, 0.5)
  const tongue = new Spring(22, 0.4)
  const arms = [new Spring(11, 0.38), new Spring(11, 0.38), new Spring(11, 0.38), new Spring(11, 0.38)]
  const tilt = new Spring(7, 0.3), turn = new Spring(7, 0.3), lean = new Spring(8, 0.3)
  const bob = new Spring(17, 0.55)
  const swish = new Spring(9, 0.6)
  /** How much they are talking (0..1, eased: it holds through the gaps between words). */
  let on = 0
  /** A slower follower of the level: a syllable is the level jumping clear of it. */
  let slow = 0
  let sinceBeat = 1
  let silent = 1
  let phrase = -1
  let phraseT = 1
  let beats = 0
  let shape = 0.5
  let accent = 0
  let t = 0
  let still = true

  const talkerApi: Talker = {
    calm: 0,
    update(dt, level, toneNow) {
      const talking = level > 0.06
      // (Nothing said and everything settled: leave the rig alone, but for the jaw.)
      if (!talking && still) {
        // (A scene may open the jaw itself for a gasp, on top of this frame's: shut, it starts from nothing.)
        p.open(0)
        return
      }
      t += dt
      const lively = 1 - 0.8 * Math.min(1, Math.max(0, talkerApi.calm))
      silent = talking ? 0 : silent + dt
      if (talking && on < 0.12 && phraseT > 0.25) {
        // A new phrase: the next gesture.
        phrase++
        phraseT = 0
        beats = 0
      }
      if (talking) phraseT += dt
      else if (silent > 0.3) phraseT = Math.max(phraseT, 0.3)
      on += ((talking || silent < 0.28 ? 1 : 0) - on) * (1 - Math.exp(-dt * (talking ? 9 : 3.2)))
      slow += (level - slow) * (1 - Math.exp(-dt * 7))
      sinceBeat += dt
      accent *= Math.exp(-dt * 5.5)
      if (level - slow > 0.1 && sinceBeat > 0.15) {
        // A syllable: the head dips into it, the hands beat, the body bounces, the tail flicks.
        const hit = Math.min(1, (level - slow) * 2.6)
        sinceBeat = 0
        beats++
        accent = Math.max(accent, hit)
        nod.kick(1.5 * hit * lively)
        bob.kick(-0.55 * hit * lively)
        for (const a of [arms[0], arms[2]]) a.kick(1.7 * hit * lively)
        swish.kick((beats % 2 ? 1 : -1) * 2.4 * hit)
        // A long phrase moves on to another gesture on a strong word.
        if (phraseT > 1.7 && hit > 0.55) {
          phrase++
          phraseT = 0.3
        }
      }
      if (talking) shape += (toneNow - shape) * (1 - Math.exp(-dt * 16))
      else shape += (0.5 - shape) * (1 - Math.exp(-dt * 6))
      const bright = Math.max(0, shape - 0.5) * 2, round = Math.max(0, 0.5 - shape) * 2

      // The mouth: open with the voice (a quiet sound already opens it some), flatter on a bright sound, and its
      // shape from the sound too.
      const k = jaw.to(talking ? Math.min(1.1, level ** 0.62 * (1 - 0.3 * bright) * 1.08) : 0, dt)
      p.open(Math.max(0, k))
      const mouth = Math.min(1, Math.max(0, k) * 2.5)
      p.jaw.scale.set(1 + (0.03 * bright - 0.07 * round) * mouth, 1, 1 + 0.05 * round * mouth)
      p.jaw.position.z = jawZ + 0.03 * p.R * round * mouth
      if (p.tongue) {
        // The tongue's tip lifts on the bright thin sounds (the "l" and "t" of a word) and lies low on a wide "ah".
        const up = tongue.to(talking ? 0.1 + 0.5 * bright * (1 - 0.5 * Math.max(0, k)) + 0.12 * Math.sin(t * 13) * mouth : 0, dt)
        p.tongue.rotation.x = -up
        p.tongue.scale.z = 1 + 0.1 * mouth * (1 - bright)
      }

      // The head: back as the mouth opens (the top of the head lifts off the jaw), a dip on each syllable, and the
      // phrase's own tilt and turn.
      const g = GESTURES[((phrase % GESTURES.length) + GESTURES.length) % GESTURES.length]
      const act = on * lively
      const pitch = nod.to(-0.1 * Math.max(0, k) * (0.5 + 0.5 * lively), dt)
      head.set(pitch, turn.to(g.turn * act, dt), tilt.to(g.tilt * act, dt))
      // The eyes open a touch wider and the brows go up on a loud syllable; the brow on the side they tip to more.
      setLids(p.eyes, aperture(p.eyes) * (1 + 0.07 * accent * lively))
      if (p.brow) {
        const up = (0.018 * on + 0.05 * accent) * (0.4 + 0.6 * lively) * p.R
        p.brow(0, up * (g.tilt < 0 ? 1.25 : 0.85))
        p.brow(1, up * (g.tilt > 0 ? 1.25 : 0.85))
      }

      // The hands: up into the phrase's gesture, a beat on each syllable, and a slow drift so a held pose is alive.
      const drift = Math.sin(t * 2.3) * 0.05 * act
      const lf = arms[0].to(g.arms[0] * act, dt), lo = arms[1].to(g.arms[1] * act, dt)
      const rf = arms[2].to(g.arms[2] * act, dt), ro = arms[3].to(g.arms[3] * act, dt)
      armL.set(-lf - drift, 0, -lo)
      armR.set(-rf + drift, 0, ro)

      // The body leans in and bounces; the tail swishes behind.
      const squash = bob.to(0, dt)
      body.set(lean.to(g.lean * act, dt), 0, Math.sin(t * 1.9) * 0.018 * act)
      body.group.scale.set(1 - squash * 0.5, 1 + squash, 1 - squash * 0.5)
      if (tail) tail.set(0, swish.to(Math.sin(t * 5.1) * 0.16 * act, dt), 0)

      still = !talking && on < 0.004 && Math.abs(k) < 0.002 && Math.abs(squash) < 0.001 && lf + rf < 0.004
      if (still) {
        // Back exactly to rest.
        on = 0
        p.open(0)
        p.jaw.scale.set(1, 1, 1)
        p.jaw.position.z = jawZ
        if (p.tongue) {
          p.tongue.rotation.x = 0
          p.tongue.scale.z = 1
        }
        head.set(0, 0, 0)
        armL.set(0, 0, 0)
        armR.set(0, 0, 0)
        body.set(0, 0, 0)
        body.group.scale.set(1, 1, 1)
        tail?.set(0, 0, 0)
        p.brow?.(0, 0)
        p.brow?.(1, 0)
      }
    },
  }
  return talkerApi
}
