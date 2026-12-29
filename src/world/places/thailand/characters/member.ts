// A family member in Agong's house: their toy animal (engine3d/characters/animal.ts, looks.ts) standing, sitting or
// lying at their spot, breathing and blinking, turning their head to look at Kaylee when she comes near, waving and
// hopping when she says hi, and moving their mouth when their voice plays (engine3d/characters/face.ts).
import { stride } from '../../../engine3d/characters/gait'
import { Group, Vector3 } from 'three'
import { bell, clamp, span } from '../../../../sdk'
import type { Bag } from '../../../engine3d/dispose'
import { buildAnimal, hipsOf, sitBack, Wind, type Rig } from '../../../engine3d/characters/animal'
import { FaceLife } from '../../../engine3d/characters/face'
import { automated } from '../../../engine3d/flags'
import type { FamilyMember } from './family'
import { LOOKS, type Look } from './looks'
import { buildDadRig } from './dad-model'
import { buildMomRig } from './mom-model'
import type { Character, Pose } from './types'

const deg = Math.PI / 180
/** A modelled toy with legs of its own sitting (Mom's, mom-model.ts): how far its body drops (a fraction of its height)
 *  and how far its legs swing forward over the seat (radians). */
const LEGS_SIT = { drop: 0.04, legs: -1.35 }
/** How far a modelled toy's arms reach forward to a steering wheel (radians; drive()). */
const ON_THE_WHEEL = 1.1
const tmp = new Vector3()

/** The family members who also have a game-table voice (`<id>play` in cast.json). */
const PLAY_VOICES = new Set(['bb', 'gan', 'ken'])

/** A family member's toy: Mom and Dad are modelled vinyl toys (mom-model.ts, dad-model.ts), everyone else the
 *  code-built animal of their look (looks.ts). `look` dresses them as someone else instead (the character lab's extras).
 *  The mall race's racers use it too. */
export function familyRig(id: string, bag: Bag, look?: Look): Rig {
  const rig = look ? buildAnimal(look, bag) : id === 'ji' ? buildMomRig(bag) : id === 'nick' ? buildDadRig(bag) : buildAnimal(LOOKS[id], bag)
  // QA robots find family members by this (scripts/qa-mom.mjs), and under webdriver their rig too.
  rig.root.userData.family = id
  if (automated) Object.defineProperty(rig.root, 'qaRig', { value: rig })
  return rig
}

export class Member implements Character {
  readonly id: string
  readonly root: Group
  readonly height: number
  pose: Pose = 'stand'
  private chibi: Rig
  private reaction: { kind: 'hop' | 'wiggle'; t: number } | null = null
  readonly life: FaceLife
  /** Time into a wave (-1: not waving). */
  private waving = -1
  private look: Vector3 | null = null
  private headYaw = 0
  private headPitch = 0
  private phase = Math.random() * 10
  private baseY: number
  private last = new Vector3(Infinity, 0, 0)
  /** Glued to their phone (the big cousins): head down at the screen, both hands on it, never looking up for long. */
  onPhone: boolean
  /** Time into putting the phone down (-1: not doing it). */
  private phoneDown = -1
  private glance = 1
  /** Time into a wave with one hand off the phone, eyes still on the screen (-1: not waving). */
  private phoneWaving = -1
  private wind = new Wind()

  /** `look` and `voice` default to the family member's own; the character lab (lab/) gives a trip's extras theirs, and
   *  `rig` a toy to use instead of the usual one. Mom and Dad are modelled vinyl toys (mom-model.ts, dad-model.ts, loaded
   *  before Thailand's scenes build). */
  constructor(readonly member: FamilyMember, bag: Bag, look?: Look, voice: string | undefined = member.id, rig?: Rig) {
    this.id = member.id
    this.chibi = rig ?? familyRig(member.id, bag, look)
    this.root = this.chibi.root
    this.height = this.chibi.height
    // (The big cousins also talk at the game table, in a cheerful voice of their own: cast.json's bbplay, ganplay, kenplay.)
    this.life = new FaceLife(this.chibi, voice && PLAY_VOICES.has(voice) ? [voice, `${voice}play`] : voice, bag)
    this.onPhone = !!(look ?? LOOKS[member.id])?.extras?.includes('phone')
    if (this.onPhone) {
      this.chibi.armL.rotation.set(-1.2, 0, 0.75)
      this.chibi.armR.rotation.set(-1.2, 0, -0.75)
    }
    const s = member.spot
    this.baseY = (s?.floor ? 3.6 : 0) + (s?.pose === 'sit' ? (s.seat ?? 0.45) - 0.1 * this.height : s?.pose === 'lie' ? 0.2 : 0)
    if (s) {
      this.root.position.set(s.x, this.baseY, s.z)
      this.root.rotation.y = s.face * deg
      this.setPose(s.pose)
    }
    this.root.userData.pick = `family:${member.id}`
  }

  /** The toy's pivots (arms, head, eyes), for a pose held on top of the usual life (the boat trip's photo poses). */
  get rig(): Rig {
    return this.chibi
  }
  /** Puts them somewhere else (the family photo). */
  place(x: number, y: number, z: number, faceDeg: number, pose: Pose = 'stand') {
    this.baseY = y
    this.root.position.set(x, y, z)
    this.root.rotation.y = faceDeg * deg
    this.setPose(pose)
  }

  private driving = false
  /** Hands on the wheel, in a driver's seat. A modelled toy's arms hang out wide (Mom's, 47°), so at the wheel a hoof
   *  went out through the car's door: they reach forward instead (her reachForward brings them in toward her middle).
   *  The code-built toys' arms hang at their sides and stay as they are. Standing up again lets go (setPose). */
  drive(on = true) {
    if (!this.chibi.legL) return
    this.driving = on
    this.chibi.armL.rotation.x = this.chibi.armR.rotation.x = on ? -ON_THE_WHEEL : 0
  }

  /** The height they stand at, for someone walking over uneven ground (update() puts them back here every frame). */
  setGround(y: number) {
    this.baseY = y
  }

  setPose(pose: Pose) {
    this.pose = pose
    if (pose !== 'sit' && this.driving) this.drive(false)
    const { body, legL, legR } = this.chibi
    if (this.leaning) {
      this.leaning = false
      sitBack(this.chibi, 0)
    }
    body.rotation.set(pose === 'lie' ? -Math.PI / 2 : 0, 0, 0)
    body.position.set(0, pose === 'lie' ? this.chibi.radius : 0, 0)
    // A toy with legs of its own (a modelled one) sits on its hips with its legs out over the seat.
    if (legL && legR) {
      const sit = pose === 'sit'
      if (sit) body.position.y = -LEGS_SIT.drop * this.height
      legL.rotation.x = legR.rotation.x = sit ? LEGS_SIT.legs : 0
      // Its tail curls out behind it: sitting, it would go through the seat's back, so it tucks away.
      if (this.chibi.tail) this.chibi.tail.visible = !sit
    }
  }

  /** Sitting back against a bench, legs out over its edge (animal.ts sitBack): the island taxi. Put them on the seat
   *  first with place(x, y, z, face, 'sit'), y = the cushion's top - hips(). A modelled toy sits on its own legs
   *  already, so this leaves it as it is. Standing up again (setPose) undoes it. */
  sitBack(lean = 0.6) {
    if (this.chibi.legL || this.pose !== 'sit') return
    sitBack(this.chibi, lean)
    this.leaning = true
  }
  /** How high a code-built toy's hips are above its feet. */
  hips() {
    return hipsOf(this.chibi)
  }
  private leaning = false

  react(kind: 'hop' | 'wiggle' | 'wave') {
    // Too busy with the phone to hop or wave: a quick look up, then back to the screen.
    if (this.onPhone) this.glance = 0
    else this.life.join(kind === 'hop' ? 'joy' : kind === 'wave' ? 'glad' : 'laugh')
    if (this.onPhone) return
    if (kind === 'wave') this.waving = 0
    else this.reaction = { kind, t: 0 }
  }
  /** Bye without looking up: one hand leaves the phone and waves, the head stays down at the screen. (Anyone else
   *  just waves.) */
  phoneWave() {
    if (this.onPhone) this.phoneWaving = 0
    else this.waving = 0
  }
  /** For the first time ever: the phone goes down (into a pocket), the arms drop and the head comes up. */
  putPhoneDown() {
    if (!this.onPhone) return
    this.onPhone = false
    this.phoneDown = 0
    this.glance = 1
  }
  /** The phone comes back out (a game at the table is over): both hands on it, head down at the screen. Only for those
   *  who had one. */
  pickPhoneUp() {
    const ph = this.chibi.phone
    if (this.onPhone || !ph) return
    this.onPhone = true
    this.phoneDown = -1
    this.glance = 1
    ph.visible = true
    ph.scale.setScalar(1)
    this.chibi.armL.rotation.set(-1.2, 0, 0.75)
    this.chibi.armR.rotation.set(-1.2, 0, -0.75)
  }
  /** Wind in a unicorn's mane and tail: 0 still, 1 strong (it eases there). */
  setWind(k: number) {
    this.wind.goal = k
  }
  lookAt(x: number, y: number, z: number) {
    this.look = (this.look ?? new Vector3()).set(x, y, z)
  }
  lookAway() {
    this.look = null
  }

  update(dt: number, t: number, treadmill?: number) {
    // Trips move members in their parent's frame, either by place() or along
    // a path. Ignore cuts, rides, hops and the small jitter of a resting crowd.
    const p = this.root.position
    const speed = dt > 0 ? Math.hypot(p.x - this.last.x, p.z - this.last.z) / dt : 0
    this.last.copy(p)
    const walking = this.pose === 'stand' && speed > 0.08 && speed < 7 && this.reaction?.kind !== 'hop'
    const hop = this.reaction?.kind === 'hop' ? (this.reaction.t + dt) / 0.55 : 0
    const jump = this.pose === 'stand' ? bell(span(hop, 0.2, 0.85)) : 0
    stride(this.chibi, dt, treadmill ?? (walking ? speed : 0), {
      arms: this.onPhone ? 0 : this.waving >= 0 ? 0.3 : 1, jump,
    })
    const { body, head, armR } = this.chibi
    const lying = this.pose === 'lie'
    this.wind.update(this.chibi, dt, t)
    // A modelled toy's ears tuck under a hat on its head (anything there with `userData.hidesEars`).
    if (this.chibi.ears) {
      const hat = this.chibi.head.children.some((c) => c.visible && c.userData.hidesEars)
      for (const e of this.chibi.ears) e.visible = !hat
    }
    if (this.phoneDown >= 0) {
      // The phone shrinks away into a pocket while the arms come down from holding it.
      this.phoneDown = Math.min(1, this.phoneDown + dt / 0.5)
      const p = this.phoneDown
      const e = 1 - (1 - p) ** 3
      this.chibi.armL.rotation.set(-1.2 * (1 - e), 0, 0.75 * (1 - e))
      armR.rotation.set(-1.2 * (1 - e), 0, -0.75 * (1 - e))
      head.rotation.x = 0.45 * (1 - e)
      const ph = this.chibi.phone
      if (ph) {
        ph.scale.setScalar(Math.max(0.001, 1 - e))
        ph.visible = p < 1
      }
      if (p >= 1) this.phoneDown = -1
    }
    if (this.phoneWaving >= 0) {
      // From holding the phone up to a wave beside the head and back, the other hand keeps the phone.
      this.phoneWaving += dt / 1.6
      const p = Math.min(1, this.phoneWaving)
      const up = span(p, 0, 0.18) * (1 - span(p, 0.82, 1))
      armR.rotation.set(-1.2 * (1 - up), 0, -0.75 * (1 - up) + up * (2.3 + Math.sin(p * Math.PI * 7) * 0.35))
      if (p >= 1) this.phoneWaving = -1
    }
    // Lead with the face, then the shoulder. Rest the arm on the last
    // beat so a second tap can go straight into another greeting.
    let greet = 0
    if (this.waving >= 0) {
      this.waving += dt / 1.5
      const p = Math.min(1, this.waving)
      const up = span(p, 0, 0.15) * (1 - span(p, 0.8, 1))
      greet = bell(p)
      // (A living face joins in from react().)
      if (!this.life.living) this.life.gesture('wink', span(p, 0.17, 0.27) * (1 - span(p, 0.4, 0.53)))
      if (this.chibi.wave) this.chibi.wave(p)
      else {
        const beat = Math.sin(p * Math.PI * 7)
        armR.rotation.set(-0.25 * greet, -0.13 * up * beat, up * (2.38 + beat * 0.34))
      }
      head.rotation.z = 0.13 * greet
      if (p >= 1) {
        armR.rotation.set(0, 0, 0)
        head.rotation.z = 0
        this.waving = -1
      }
    }
    // Breathing.
    const breath = 1 + Math.sin(t * 2.6 + this.phase) * 0.018
    body.scale.set(1 / Math.sqrt(breath), breath, 1 / Math.sqrt(breath))
    // Look at Kaylee (head only, within a comfortable turn). Phone people only look up for a moment when she says hi.
    let want = 0, pitch = 0
    this.glance = Math.min(1, this.glance + dt / 1.1)
    const up = this.onPhone ? bell(this.glance) : 1
    if (this.look && !lying && up > 0.05) {
      this.root.worldToLocal(tmp.copy(this.look))
      want = clamp(Math.atan2(tmp.x, tmp.z), -1.0, 1.0)
      const dy = head.position.y + this.chibi.face.headY - tmp.y
      pitch = clamp(Math.atan2(dy, Math.hypot(tmp.x, tmp.z)), -0.31, 0.32)
      this.life.watch(want * 1.65 - this.headYaw * 1.09, 1.22 * this.headPitch - pitch * 2.55)
    } else if (this.onPhone) {
      this.life.watch(0, -0.85 * (1 - up))
    }
    this.headYaw += (want - this.headYaw) * (1 - Math.exp(-dt * 6))
    head.rotation.y = this.headYaw * up
    if (this.onPhone) head.rotation.x = 0.45 * (1 - up) + Math.sin(t * 1.3 + this.phase) * 0.02
    else if (!lying && !this.leaning && this.phoneDown < 0 && (this.look || this.headPitch)) {
      this.headPitch += (pitch - this.headPitch) * (1 - Math.exp(-dt * 6))
      if (Math.abs(this.headPitch) < 0.0001) this.headPitch = 0
      head.rotation.x = this.headPitch
    }
    // Reactions.
    let y = 0
    if (this.reaction) {
      const r = this.reaction
      r.t += dt
      if (r.kind === 'hop') {
        const p = hop
        const crouch = bell(span(p, 0, 0.22))
        if (!this.life.living) this.life.gesture(p < 0.37 ? 'surprised' : 'delighted', p < 0.37 ? span(p, 0.04, 0.22) * 0.8 : 1)
        const air = span(p, 0.2, 0.85)
        const land = bell(span(p, 0.82, 1))
        y = lying ? 0 : bell(air) * 0.28 * this.height
        const sq = 1 - 0.14 * crouch - 0.1 * land + 0.08 * bell(air)
        body.scale.y *= sq
        body.scale.x *= 1 / Math.sqrt(sq)
        body.scale.z *= 1 / Math.sqrt(sq)
        if (p >= 1) this.reaction = null
      } else {
        const p = r.t / 0.6
        if (!this.life.living) this.life.gesture('delighted', span(p, 0, 0.24) * (1 - span(p, 0.62, 1)))
        body.rotation.z = Math.sin(p * Math.PI * 6) * 0.14 * (1 - p)
        if (p >= 1) {
          body.rotation.z = 0
          this.reaction = null
        }
      }
    }
    this.life.update(dt)
    this.root.position.y = this.baseY + y
  }
}
