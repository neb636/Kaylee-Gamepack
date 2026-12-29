// The small life every face has: a blink every few seconds, and a mouth that opens with their own voice (the SDK's
// speechLevel reads the clip that's playing). Shared by every 3D character (Kaylee and the family in Thailand).
import { Box3, Group, type BufferGeometry, type Mesh, type Object3D } from 'three'
import { clamp, damp, speechLevel, speechTone } from '../../../sdk'
import { Blink, setLids } from './blink'
import { layer } from './talking'
import type { Bag } from '../dispose'
import { P, solidMix } from '../geo'
import type { Rig } from './animal'
import { Expressions, type Expression } from './expressions'
import { FROM_EXPRESSION, scoreOf, TO_EXPRESSION, type Feeling } from './living/emotions'
import { LivingFace, type FeelOptions } from './living/living'

export class FaceLife {
  private blink = new Blink()
  private held: Expression = 'neutral'
  private strength = 0
  private focusX = 0
  private focusY = 0
  private cue: Expression = 'neutral'
  private amount = 0
  private attending = false
  private x = 0
  private y = 0
  private glance = 0.9 + 2.6 * Math.random()
  private glanceX = 0
  private glanceY = 0
  private neck?: ReturnType<typeof layer>
  private pitch = 0
  private tilt = 0
  private turn = 0
  private stress = 0
  private level = 0
  private byHand: number | null = null
  private squash: [number, number] | null = null
  private squashed = false
  private acting: Expressions
  /** The face that does all this instead, in a scene that asked for one (Bag.living). */
  readonly living?: LivingFace
  /** A feeling with an end, on an everyday face. */
  private feltFor = Infinity

  private voices: string[]
  /** `voice`: their cast id, or several when one character has more than one way of talking (a cousin on their phone,
   *  and the same cousin cheering at the game table). Kaylee has none: she never talks. `bag`: the scene's, for a
   *  living face where the scene wants them (Bag.living). */
  constructor(private rig: Rig, voice?: string | string[], bag?: Bag) {
    this.acting = new Expressions(rig)
    this.voices = voice === undefined ? [] : typeof voice === 'string' ? [voice] : voice
    if (bag?.living) this.living = new LivingFace(rig, this.voices, bag, bag.living)
  }

  /** Hold until the next cue. Safe to call every frame, e.g. to follow a tool.
   *  Strength 0..1, gaze -1..1 across and up, 'neutral' eases back to their own face. */
  express(name: Expression, strength = 1, x = 0, y = 0) {
    this.feltFor = Infinity
    this.living?.hold(name === 'neutral' ? null : FROM_EXPRESSION[name], strength, x, y)
    this.held = strength > 0 ? name : 'neutral'
    this.strength = strength
    this.focusX = x
    this.focusY = y
  }

  /** Plays a feeling (living/emotions.ts): a performance with a start, a peak and an end. A face that isn't living
   *  holds the nearest of the nine expressions for as long. */
  feel(name: Feeling, o: FeelOptions = {}) {
    if (this.living) return this.living.feel(name, o)
    this.express(TO_EXPRESSION[name], o.strength ?? 1, o.x, o.y)
    this.feltFor = o.lasts ?? scoreOf(name).lasts
  }

  /** Joins in with a passing moment (a bite, a splash) or, called every frame, something they're busy with (`keep`: the
   *  digging). Never over a line or a story, and only a living face does. */
  join(name: Feeling, strength = 1) {
    this.living?.join(name, strength)
  }
  keep(name: Feeling, strength = 1) {
    this.living?.keep(name, strength)
  }

  /** Lets go of a feeling, back to their own face. */
  ease() {
    if (this.living) this.living.ease()
    else this.express('neutral')
  }

  /** Pose just this frame, unless a story or the lab is directing the face. */
  gesture(name: Expression, strength = 1) {
    this.cue = name
    this.amount = strength
    if (name !== 'neutral') this.living?.gesture(FROM_EXPRESSION[name], strength)
  }

  /** A moving point of interest this frame. Pass the part of the turn the
   *  head hasn't made yet, so the eyes land first and then recentre. */
  watch(x: number, y: number) {
    this.attending = true
    this.x = clamp(x, -1, 1)
    this.y = clamp(y, -1, 1)
  }

  /** Their mouth open by hand this frame, 0 shut .. 1 wide, in place of their voice: a song (no speech level), a
   *  snore, a tongue out, or 0 to keep it shut while someone else talks in their voice. It opens whatever kind of
   *  mouth they have (a talking mouth, an open grin, a beak, the animated lips, a whole-body talker), so a scene
   *  never reaches for `rig.mouth`, `rig.talk` or `rig.beak` itself. Call it before `update`, each frame it holds. */
  mouth(open: number) {
    this.byHand = clamp(open)
  }

  /** Their resting mouth squashed this frame (1, 1 is its own shape): a pucker, a wide flat "bleh". It lets go by
   *  itself the frame a scene stops calling it. A mouth drawn by the animated lips takes the expression (`gesture`)
   *  instead, so cue both. */
  shape(width: number, height: number) {
    this.squash = [width, height]
  }

  /** How far their voice (or `mouth`) has their mouth open now, 0..1: for a beard that wags or a prop that hums. */
  get speaking() {
    return this.living ? this.living.level : this.level
  }

  update(dt: number) {
    if (this.living) {
      this.living.update(dt, this.attending ? { x: this.x, y: this.y } : null, this.byHand, this.squash)
      this.attending = false
      this.byHand = this.squash = null
      return
    }
    if ((this.feltFor -= dt) <= 0) this.express('neutral')
    const { eyes, mouth, talk, open } = this.rig
    setLids(eyes, this.blink.update(dt))

    let target = 0
    let tone = 0.5
    if (this.byHand !== null) target = this.byHand
    else for (const v of this.voices) {
      const level = speechLevel(v)
      if (level > target) {
        target = level
        tone = speechTone(v)
      }
    }
    // Opens fast, closes a little slower (reads as syllables, not flicker).
    this.level += (target - this.level) * (1 - Math.exp(-dt * (target > this.level ? 30 : 14)))
    const k = this.level
    // A beak opens on its hinge instead (the pelican): no mouth pops up on her face.
    // (Someone who talks with their whole self takes the voice from here: talking.ts.)
    if (this.rig.speech) this.rig.speech.update(dt, k, tone)
    else if (this.rig.beak) this.rig.beak.open(k)
    else if (this.rig.expression) {
      // A custom mouth speaks by changing shape. Reclaim it from a temporary tongue
      // (the lab's Silly pose) before layering the current expression over it.
      mouth.visible = true
      talk.visible = false
      this.rig.expression(k)
    } else if (open) mouth.scale.set(1 + 0.15 * k, 1 + 0.9 * k, 1)
    else {
      const talking = k > 0.04
      talk.visible = talking
      mouth.visible = !talking
      if (talking) talk.scale.set(0.55 + 0.45 * k, Math.min(1, 0.25 + k), 1)
    }
    // A squash by hand goes over the voice's stretch, and lets go the frame after the last one.
    if (this.squash) mouth.scale.set(this.squash[0], this.squash[1], 1)
    else if (this.squashed) mouth.scale.set(1, 1, 1)
    this.squashed = !!this.squash
    this.squash = null
    this.byHand = null
    // A short look and a return to centre, with longer rests than holds.
    // Eye travel is damped inside Expressions, independently of the neck.
    this.glance -= dt
    if (this.glance <= 0) {
      if (this.glanceX || this.glanceY) {
        this.glanceX = this.glanceY = 0
        this.glance = 1.65 + Math.random() * 3.5
      } else {
        this.glanceX = (Math.random() - 0.5) * 1.23
        this.glanceY = (Math.random() - 0.46) * 0.86
        this.glance = 0.4 + Math.random() * 0.85
      }
    }
    const held = this.held !== 'neutral'
    const name = held ? this.held : this.cue
    const amount = held ? this.strength : this.amount
    const directed = held || !!this.focusX || !!this.focusY
    const rest = !directed && !this.attending && name === 'neutral'
    const x = directed ? this.focusX : this.attending ? this.x : rest ? this.glanceX : 0
    const y = directed ? this.focusY : this.attending ? this.y : rest ? this.glanceY : 0
    this.acting.set(name, amount, x, y)
    this.stress += (k - this.stress) * damp(dt, 6)
    if (!this.rig.speech) {
      this.acting.accent(k, tone, rest ? x : 0)
      // Filter out the fast consonants: a small chin lift on an accented
      // vowel, a slower tilt through a phrase and an inquisitive lean.
      const curious = name === 'curious' ? amount : 0
      const pitch = -0.055 * this.stress - 0.075 * (k - this.stress) - (rest ? 0.085 * y : 0)
      const turn = rest ? 0.145 * x : 0
      const tilt = -0.11 * curious + 0.048 * this.stress + (rest ? 0.05 * x : 0)
      this.pitch += (pitch - this.pitch) * damp(dt, 13)
      this.turn += (turn - this.turn) * damp(dt, 6)
      this.tilt += (tilt - this.tilt) * damp(dt, 7)
      if (!this.neck && this.rig.head.parent && (pitch || turn || tilt)) this.neck = layer(this.rig.head, this.rig.head.position.clone())
      this.neck?.set(this.pitch, this.turn, this.tilt)
    }
    this.acting.update(dt, k, tone)
    this.cue = 'neutral'
    this.amount = 0
    this.attending = false
  }
}

// ---- Silly faces: the laugh she repeats (Koh Samet's hide and seek) is one small trick. A character's own eyes are
// swapped for a silly pair for a moment (crossed, soaked, dazzled, dizzy, sudsy), with a wiggle and a tight camera.
// Each face is built from where the rig's own eyes are, so it fits any look.

/** A silly face: `crossed` (both eyes on the tip of the nose), `soaked` (eyes pointing different ways, tongue out,
 *  drips), `dazzled` (huge round eyes, small pupils), `dizzy` (ringed eyes that turn), `sudsy` (one eye shut under a
 *  blob of foam). */
export type Silly = 'crossed' | 'soaked' | 'dazzled' | 'dizzy' | 'sudsy'
export const SILLIES: readonly Silly[] = ['crossed', 'soaked', 'dazzled', 'dizzy', 'sudsy']

const INK = '#2B2330'

interface EyeBox {
  /** Half an eye's height, the middle of each eye out from the nose, and the front of the eyes (eyes-local). */
  size: number
  x: number
  z: number
}
export function measureEyes(rig: Rig): EyeBox {
  // The painted mesh includes transparent corners. Use the actual eye size and spacing for props and glints.
  const known = rig.eyes.userData.eyeBox as EyeBox | undefined
  if (known) return known
  const box = new Box3()
  rig.eyes.traverse((o) => {
    const geo = (o as Mesh).geometry
    if (!geo) return
    geo.computeBoundingBox()
    if (geo.boundingBox) box.union(geo.boundingBox)
  })
  const size = (box.max.y - box.min.y) / 2
  return { size, x: Math.max(size * 0.9, box.max.x - size * 0.78), z: box.max.z }
}

/** One silly eye: a white with a pupil at (dx, dy) of the eye's size from its middle, `r` times the usual pupil. */
function eye(e: EyeBox, s: number, white: number, dx: number, dy: number, r = 1) {
  const { size, x, z } = e
  // (A bigger white bulges further out: the pupil sits on its front, not buried inside it.)
  const front = size * Math.max(0.02, 0.47 * white - 0.46)
  return {
    white: P.sphere(size * 1.12 * white, '#FFFFFF', { at: [s * x, 0, z - size * 0.42], scale: [0.86, 1, 0.42] }),
    dark: [
      P.sphere(size * 0.46 * r, INK, { at: [s * x + dx * size, dy * size, z + front], scale: [1, 1, 0.35] }, 12),
      P.sphere(size * 0.14 * Math.max(0.5, r), '#FFFFFF', { at: [s * x + (dx - 0.06) * size, (dy + 0.12) * size, z + front + size * 0.14] }, 8),
    ],
  }
}

function build(kind: Silly, rig: Rig, bag: Bag): { root: Group; spin: Object3D[] } {
  const e = measureEyes(rig)
  const { size, x, z } = e
  const root = new Group()
  const spin: Object3D[] = []
  const pair = (l: ReturnType<typeof eye>, r: ReturnType<typeof eye>, more: BufferGeometry[] = [], mainMore: BufferGeometry[] = []) => root.add(solidMix([l.white, r.white, ...mainMore], [...l.dark, ...r.dark, ...more], bag))
  // A pink tongue hanging out of the mouth (head-local, moved into the eyes' own space).
  const m = rig.face.mouth
  const tongue = () => P.sphere(size * 0.5, '#FF7FA5', { at: [m[0] - rig.eyes.position.x, m[1] - rig.eyes.position.y - size * 0.55, m[2] - rig.eyes.position.z + size * 0.25], scale: [0.8, 1.15, 0.45] }, 10)
  if (kind === 'crossed') pair(eye(e, -1, 1, 0.44, -0.3), eye(e, 1, 1, -0.44, -0.3))
  else if (kind === 'soaked') {
    // One eye up and out, the other down and in; tongue out; three drips off the brow.
    const drips = [-1.5, 0.2, 1.6].map((k, i) => P.sphere(size * 0.2, '#8FD3F7', { at: [k * x * 0.8, size * (1.5 - i * 0.22), z - size * 0.3], scale: [0.75, 1.3, 0.75] }, 8))
    pair(eye(e, -1, 1.05, -0.4, 0.38, 0.8), eye(e, 1, 1.05, -0.3, -0.42, 0.8), drips, [tongue()])
  } else if (kind === 'dazzled') pair(eye(e, -1, 1.38, 0, 0.04, 0.66), eye(e, 1, 1.38, 0, 0.04, 0.66))
  else if (kind === 'dizzy') {
    // Two rings in each eye, on a turning disc.
    const whites = [-1, 1].map((s) => P.sphere(size * 1.2, '#FFFFFF', { at: [s * x, 0, z - size * 0.42], scale: [0.86, 1, 0.42] }))
    root.add(solidMix(whites, [tongue()], bag))
    for (const s of [-1, 1]) {
      const rings = [
        P.torus(size * 0.62, size * 0.09, INK, {}, Math.PI * 1.55),
        P.torus(size * 0.3, size * 0.09, INK, { rot: [0, 0, 2.2] }, Math.PI * 1.6),
        P.sphere(size * 0.1, INK, { scale: [1, 1, 0.4] }, 8),
      ]
      const g = solidMix([], rings, bag)
      g.position.set(s * x, 0, z + size * 0.06)
      g.scale.set(0.86, 1, 1)
      root.add(g)
      spin.push(g)
    }
  } else {
    // Sudsy: the right eye squeezed shut (a happy arc), the left one wide, a blob of pink foam over the shut one.
    const open = eye(e, -1, 1.15, 0.1, 0.1, 0.9)
    const shut = P.torus(size * 0.55, size * 0.1, INK, { at: [x, -size * 0.2, z], rot: [0, 0, 0] }, Math.PI)
    const foam = [
      P.sphere(size * 0.62, '#FFE3F0', { at: [x * 1.25, size * 1.1, z - size * 0.2] }, 10),
      P.sphere(size * 0.46, '#FFFFFF', { at: [x * 0.7, size * 1.3, z - size * 0.1] }, 10),
      P.sphere(size * 0.38, '#FFD0E4', { at: [x * 1.7, size * 0.7, z - size * 0.3] }, 10),
    ]
    root.add(solidMix([open.white, ...foam], [...open.dark, shut], bag))
  }
  root.position.copy(rig.eyes.position)
  root.visible = false
  rig.eyes.parent?.add(root)
  return { root, spin }
}

/** A rig's silly faces, each built the first time it's pulled. `show(face)` swaps their eyes for it (null: their own
 *  again); `update(dt)` turns the dizzy rings. One face at a time. */
export function sillyFaces(rig: Rig, bag: Bag) {
  const made = new Map<Silly, ReturnType<typeof build>>()
  let now: Silly | null = null
  return {
    show(face: Silly | null) {
      if (face === now) return
      if (now) made.get(now)!.root.visible = false
      now = face
      if (face) {
        let f = made.get(face)
        if (!f) made.set(face, (f = build(face, rig, bag)))
        f.root.visible = true
      }
      rig.eyes.visible = !face
    },
    get face() {
      return now
    },
    update(dt: number) {
      if (now !== 'dizzy') return
      for (const g of made.get('dizzy')!.spin) g.rotation.z -= dt * 7
    },
  }
}
export type SillyFaces = ReturnType<typeof sillyFaces>

/** Crossed eyes alone, as an on/off switch (Koh Samet's hide and seek: the firefly on Dad's nose). */
export function crossEyes(rig: Rig, bag: Bag) {
  const faces = sillyFaces(rig, bag)
  return {
    on(v: boolean) {
      faces.show(v ? 'crossed' : null)
    },
    get crossed() {
      return faces.face === 'crossed'
    },
  }
}
