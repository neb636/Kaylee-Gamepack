// An islander in a story (samet-story.md in git history): the family's Member rig (breathing, blinking, a mouth that moves with their
// own voice, hops and waves) plus a walk and the faces a story needs: a droop when the fireflies are gone, a
// gasp, a big happy squint. The gecko fire dancers Tuk and Kae are made here; a stop can make its own islander the
// same way (`new Islander('otter', 'The jet ski man', JETSKI_MAN, bag, 'otter')`).
import { Vector3 } from 'three'
import { bell } from '../../../../../../sdk'
import type { Expression } from '../../../../../engine3d/characters/expressions'
import type { Look } from '../../../../../engine3d/characters/look'
import type { Bag } from '../../../../../engine3d/dispose'
import { FAMILY } from '../../../characters/family'
import { Member } from '../../../characters/member'
import { FIRE_DANCERS } from '../cast'

const deg = Math.PI / 180

/** A face pulled for a moment (or held: `sad` stays until `cheer()`). */
const faces = { sad: 'worried', wow: 'surprised', happy: 'delighted', curious: 'curious', relieved: 'relieved' } satisfies Record<string, Expression>
export type Face = keyof typeof faces

export class Islander {
  readonly m: Member
  private walk: { from: Vector3; to: Vector3; t: number; dur: number; face: number; ground: (x: number, z: number) => number } | null = null
  private face: { kind: Face; t: number; hold: boolean } | null = null
  /** Drooping (0..1): head down, arms hanging, a slow sway. */
  private droop = 0
  private droopGoal = 0
  private drooped = false

  /** `voice`: their speaker in cast.json (their mouth moves when that voice plays). `look`: or a whole toy, already built. */
  constructor(id: string, name: string, look: Look | Member, bag: Bag, voice?: string) {
    this.m = look instanceof Member ? look : new Member({ id, name, who: name, height: look.height, spot: null, pitch: 220 }, bag, look, voice)
    this.m.root.userData.pick = id
  }
  get root() {
    return this.m.root
  }
  get pos() {
    return this.m.root.position
  }
  /** Stands them somewhere (`face` in degrees, like every character). */
  place(x: number, y: number, z: number, face: number) {
    this.walk = null
    this.m.place(x, y, z, face)
  }
  /** Walks to a point in `dur` seconds, then turns to `face` (degrees). `ground`: the height under them as they go. */
  walkTo(x: number, z: number, dur: number, face: number, ground: (x: number, z: number) => number = () => this.pos.y) {
    const from = this.pos.clone()
    this.walk = { from, to: new Vector3(x, 0, z), t: 0, dur, face, ground }
    this.m.root.rotation.y = Math.atan2(x - from.x, z - from.z)
  }
  get walking() {
    return !!this.walk
  }
  /** Pulls a face for a moment; `hold` keeps it (a sad droop lasts until `cheer`). */
  pull(kind: Face, hold = false, x = 0, y = 0) {
    this.m.life.express(faces[kind], 1, x, y)
    this.face = { kind, t: 0, hold }
    if (kind === 'sad') this.droopGoal = 1
    else this.droopGoal = 0
  }
  /** Back to their usual happy self. */
  cheer() {
    this.face = null
    this.droopGoal = 0
    this.m.life.express('neutral')
  }
  /** Head height (world), for shots and tap targets. */
  head(out = new Vector3()) {
    const r = this.m.rig
    return r.head.localToWorld(out.set(0, r.face.headY, 0))
  }
  update(dt: number, t: number) {
    this.m.update(dt, t)
    const r = this.m.rig
    const w = this.walk
    if (w) {
      w.t = Math.min(1, w.t + dt / w.dur)
      this.pos.x = w.from.x + (w.to.x - w.from.x) * w.t
      this.pos.z = w.from.z + (w.to.z - w.from.z) * w.t
      this.pos.y = w.ground(this.pos.x, this.pos.z)
      if (w.t >= 1) {
        this.walk = null
        this.m.root.rotation.y = w.face * deg
      }
    }
    // (The Member's own update leaves the head's nod, the body's lean and the arms alone, so these are set, never
    // added to: a `+=` here would spin the head a little more every frame.)
    this.droop += (this.droopGoal - this.droop) * Math.min(1, dt * 4)
    const d = this.droop
    // (Sad, they talk small: the hands stay down. talking.ts)
    if (r.speech) r.speech.calm = d
    let nod = d * 0.18
    let tilt = 0
    r.body.rotation.x = d * 0.12
    if (d > 0.01) {
      r.armL.rotation.set(0.15 * d, 0, 0.12 * d)
      r.armR.rotation.set(0.15 * d, 0, -0.12 * d)
      if (!w) r.body.rotation.z = Math.sin(t * 1.3) * 0.03 * d
      this.drooped = true
    } else if (this.drooped) {
      // Back up: the arms are the film's (or nobody's) again.
      this.drooped = false
      r.armL.rotation.set(0, 0, 0)
      r.armR.rotation.set(0, 0, 0)
      if (!w) r.body.rotation.z = 0
    }
    const f = this.face
    if (f) {
      f.t += dt / 1.5
      const k = f.hold ? Math.min(1, f.t * 3) : bell(Math.min(1, f.t * 1.25))
      if (f.kind === 'wow') nod -= k * 0.16
      if (f.kind === 'happy') tilt = Math.sin(f.t * 9) * 0.12 * k
      if (f.kind === 'curious') tilt = 0.15 * k
      if (f.kind === 'relieved') nod += 0.14 * k
      if (!f.hold && f.t >= 0.6) this.m.life.express('neutral')
      if (!f.hold && f.t >= 1) this.face = null
    }
    r.head.rotation.z += (tilt - r.head.rotation.z) * Math.min(1, dt * 12)
    r.head.rotation.x = nod
  }
}

/** One of the family (`ji`, `nick`...) with an islander's walk and faces: their own toy, their own voice. */
export function familyIslander(id: string, bag: Bag) {
  const who = FAMILY.find((f) => f.id === id)!
  return new Islander(`family:${id}`, who.name, new Member({ ...who, spot: null }, bag), bag)
}

/** The fire dancers, as the story's two friends: Tuk (the green big brother, a worrier) and Kae (his mint little sister,
 *  all giggles). Together their names are the tokay gecko's call: "tuk-kae!". */
export function makeGeckos(bag: Bag): { tuk: Islander; kae: Islander } {
  return { tuk: new Islander('tuk', 'Tuk', FIRE_DANCERS[0], bag, 'tuk'), kae: new Islander('kae', 'Kae', FIRE_DANCERS[1], bag, 'kae') }
}
