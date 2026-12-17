// Statues (canada-round-2.md in git history, Flashlight Statues): Roxy the raccoon, caught in the
// flashlight's beam, freezes in a ridiculous pose with a silly face ("I'm a tree." "Nobody here!" "Just stretching!"). A
// small library of poses for any rig actor (engine3d/characters/actor.ts FilmActor): the campfire game uses it, her
// kits strike one when they're caught, and the big game reuses it (a goose Roxy robs freezes like a statue).
//
//   strikeStatue(roxy, 'tree')        freezes into the pose (a snap, about 0.12 s) with its silly face, until...
//   statueWobble(roxy, k)             ...the light holds her: a slow sway that grows with k (0..1)
//   releaseStatue(roxy)               back to herself (her own face, her own breathing)
//   nextStatue(last)                  a pose to strike next, never the one just struck
//   strikeStatue(roxy, 'tree', { props: bag })   ...with the pose's props (opt in: a rig actor only): two leafy twigs
//                                     held up and leaves on her head for the tree,
//                                     music notes for the whistle, a pink tutu for the ballerina
//
// How: the actor still runs its own update (blinks, breathing, a walk), and the pose is laid over its bones straight
// after (strikeStatue wraps that actor's update once), so it works wherever the actor is updated: a film's cast, a
// game's own loop. A hand-built toy (characters/toy.ts ToyActor: the geese) has no bones: it leans and stretches its
// whole body into the pose instead, and pulls the face.
import { Group, type Object3D } from 'three'
import { lerp } from '../../../../sdk/math'
import type { FilmActor } from '../../../engine3d/characters/actor'
import type { Bag } from '../../../engine3d/dispose'
import { P, solidMix } from '../../../engine3d/geo'
import type { Silly } from '../../../engine3d/characters/face'
import type { ToyActor } from './toy'

export type StatueId = 'tree' | 'flamingo' | 'whistling' | 'ballerina'
export const STATUES: readonly StatueId[] = ['tree', 'flamingo', 'whistling', 'ballerina']

type Rot = [x: number, y: number, z: number]
/** A pose: rotations (radians) for each bone, the body's stretch and lift (of their height), and the silly face. */
interface Pose {
  /** Body: lean forward (x), twist (y), lean to their left (z, + toward their right side as seen from the front). */
  body: Rot
  /** Taller (> 1) or squashed (< 1), and wider when squashed. */
  stretch: number
  /** Up (+) or down (-), in their heights. */
  lift: number
  /** Arms: armL z is negative to raise it, armR z positive; x negative swings an arm forward. */
  armL: Rot
  armR: Rot
  head: Rot
  face: Silly
  /** The mouth's shape (x, y scale): a whistle's little "o". */
  mouth?: [number, number]
}

const POSES: Record<StatueId, Pose> = {
  // "I'm a tree.": both arms up and out like branches (a Y: straight up, a chibi's little arms hide behind its big
  // head), tall on tiptoe, swaying a little, eyes huge.
  tree: { body: [0, 0, 0.06], stretch: 1.1, lift: 0.02, armL: [-0.15, 0, -2.2], armR: [-0.15, 0, 2.3], head: [-0.12, 0, 0.12], face: 'dazzled' },
  // Standing on one leg like a flamingo: tipped to one side, arms out like wings to keep her balance.
  flamingo: { body: [0, 0.15, 0.24], stretch: 1.04, lift: 0.04, armL: [-0.15, 0, -1.55], armR: [-0.1, 0, 1.25], head: [-0.05, 0, -0.32], face: 'dizzy' },
  // "Nobody here!": paws behind her back, looking away up at the sky, whistling.
  whistling: { body: [-0.06, -0.12, 0], stretch: 1.02, lift: 0, armL: [0.75, 0, -0.18], armR: [0.75, 0, 0.18], head: [-0.22, 0.5, 0.12], face: 'crossed', mouth: [0.55, 1.6] },
  // "Just stretching!": up on tiptoe, one arm arched over her head, the other curved in front, a twirl.
  ballerina: { body: [0, 0.45, -0.12], stretch: 1.08, lift: 0.05, armL: [-1.15, 0, -0.55], armR: [-0.35, 0, 2.15], head: [-0.08, -0.2, 0.22], face: 'dazzled' },
}

/** Anyone who can be a statue: a rig actor, or a hand-built toy. */
export type Statuesque = FilmActor | ToyActor

interface Hold {
  id: StatueId
  /** 0 (themselves) .. 1 (the pose), and where it's going. */
  k: number
  goal: number
  wobble: number
  t: number
}

const held = new WeakMap<Statuesque, Hold>()
const wrapped = new WeakSet<Statuesque>()

/** Freezes them into a statue pose (with its silly face) until `releaseStatue`. Striking another pose while frozen
 *  snaps straight into it. */
export function strikeStatue(who: Statuesque, id: StatueId, o: { props?: Bag } = {}) {
  wrap(who)
  if (o.props && 'rig' in who && !props.has(who)) props.set(who, buildProps(who, o.props))
  const h = held.get(who)
  if (h) {
    h.id = id
    h.goal = 1
  } else held.set(who, { id, k: 0, goal: 1, wobble: 0, t: 0 })
  // (A long face: it comes off when they're released.)
  who.silly(POSES[id].face, 600)
}

/** How much the statue sways (0 still .. 1 about to fall over). */
export function statueWobble(who: Statuesque, k: number) {
  const h = held.get(who)
  if (h) h.wobble = Math.max(0, Math.min(1, k))
}

/** Back to their own pose and face (it eases out over a quarter of a second). */
export function releaseStatue(who: Statuesque) {
  const h = held.get(who)
  if (!h || h.goal === 0) return
  h.goal = 0
  h.wobble = 0
  who.silly(POSES[h.id].face, 0)
}

/** The pose they're in now (null: themselves). */
export const statueOf = (who: Statuesque): StatueId | null => {
  const h = held.get(who)
  return h && h.goal > 0 ? h.id : null
}

/** A pose to strike next: any but `last`. */
export function nextStatue(last: StatueId | null, pool: readonly StatueId[] = STATUES) {
  const from = pool.filter((p) => p !== last)
  return from[Math.floor(Math.random() * from.length)] ?? pool[0]
}

// ---------------------------------------------------------------- holding the pose

/** Lays the pose over their bones after their own update, every frame they're updated. */
function wrap(who: Statuesque) {
  if (wrapped.has(who)) return
  wrapped.add(who)
  const own = who.update.bind(who)
  who.update = (dt: number, t: number) => {
    // (The pose's mouth is cued before their own update, like any face.)
    const mouth = held.get(who) && POSES[held.get(who)!.id].mouth
    if (mouth && 'rig' in who) who.life.shape(lerp(1, mouth[0], held.get(who)!.k), lerp(1, mouth[1], held.get(who)!.k))
    own(dt, t)
    const h = held.get(who)
    if (!h) return
    // A snap into the pose (a freeze), a softer ease out.
    h.k += (h.goal - h.k) * Math.min(1, dt * (h.goal > h.k ? 26 : 9))
    h.t += dt
    if (h.goal === 0 && h.k < 0.01) {
      held.delete(who)
      showProps(who, null, 0, t)
      return
    }
    lay(who, POSES[h.id], h, t)
    showProps(who, h.goal > 0 ? h.id : null, h.k, t)
  }
}

const ease = (o: Group, r: Rot, k: number) => o.rotation.set(lerp(o.rotation.x, r[0], k), lerp(o.rotation.y, r[1], k), lerp(o.rotation.z, r[2], k))

function lay(who: Statuesque, p: Pose, h: Hold, t: number) {
  const k = h.k
  // The wobble: a slow sway that grows, and a little shiver of trying very hard to hold still.
  const w = h.wobble
  const sway = w * (0.2 * Math.sin(t * 3.1) + 0.035 * Math.sin(t * 27)) * k
  const nod = w * 0.08 * Math.sin(t * 3.1 + 1.2) * k
  const H = who.height
  if ('rig' in who) {
    const r = who.rig
    const s = lerp(1, p.stretch, k)
    // (Breathing stops: a statue doesn't breathe. Squashed, they get wider.)
    r.body.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s))
    r.body.position.y = lerp(r.body.position.y, p.lift * H, k)
    ease(r.body, p.body, k)
    r.body.rotation.z += sway
    r.body.rotation.x += nod
    ease(r.armL, p.armL, k)
    ease(r.armR, p.armR, k)
    ease(r.head, p.head, k)
    r.head.rotation.z -= sway * 0.6
  } else {
    // A toy: the whole body leans and stretches into it.
    const b = who.body
    const s = lerp(1, p.stretch, k)
    b.scale.set(1 / Math.sqrt(s), s, 1 / Math.sqrt(s))
    b.position.y = lerp(b.position.y, p.lift * H, k)
    ease(b, p.body, k)
    b.rotation.z += sway
    b.rotation.x += nod
  }
}

// ---------------------------------------------------------------- props

/** The whistle's music notes: hot pink, so they read against the night. */
const NOTE = '#FF6FA6'

/** A rig actor's props, each on the bone it goes with (built once, the first time they strike a pose with props). */
type Props = Partial<Record<StatueId, { parts: Object3D[]; bob?: Object3D }>>
const props = new WeakMap<Statuesque, Props>()

function buildProps(who: FilmActor, bag: Bag): Props {
  const r = who.rig
  const H = who.height
  const { R, headY } = r.face
  const out: Props = {}
  const put = (bone: Object3D, g: Group) => {
    g.visible = false
    bone.add(g)
    return g
  }
  // The tree: a leafy twig up out of each paw (the paw is at the arm's end, so they point up with the arms), and two
  // leaves sprouting on her head.
  const leaf = (x: number, y: number, z: number, rz: number, c: string, s = 1) => P.sphere(0.05 * H * s, c, { at: [x, y, z], rot: [0, 0, rz], scale: [0.6, 1.35, 0.22] }, 10)
  const twig = (sx: number) =>
    solidMix(
      [
        P.capsule(0.013 * H, 0.3 * H, '#7A5034', { at: [sx * 0.05 * H, -0.3 * H, 0.01 * H] }),
        leaf(sx * 0.05 * H, -0.52 * H, 0.02 * H, 0, '#6FBF5A', 1.5),
        leaf(sx * 0.05 * H - 0.07 * H, -0.42 * H, 0.02 * H, 0.9, '#E2603F', 1.3),
        leaf(sx * 0.05 * H + 0.07 * H, -0.4 * H, 0.02 * H, -0.9, '#8ACB62', 1.3),
        leaf(sx * 0.05 * H - 0.05 * H, -0.3 * H, 0.02 * H, 1.1, '#EE8A3E', 1.1),
      ],
      [],
      bag,
    )
  const sprout = solidMix([leaf(-0.14 * R, headY + 0.98 * R, 0.05 * R, 0.55, '#6FBF5A', 0.9), leaf(0.14 * R, headY + 1.0 * R, 0.05 * R, -0.5, '#8ACB62', 0.9)], [], bag)
  out.tree = { parts: [put(r.armL, twig(-1)), put(r.armR, twig(1)), put(r.head, sprout)] }
  // The whistle: two music notes floating up from her little round mouth, to the side.
  const note = (x: number, y: number, s: number) => [
    P.sphere(0.1 * R * s, NOTE, { at: [x, y, 0], rot: [0, 0, 0.45], scale: [1.3, 0.95, 0.5] }, 10),
    P.box(0.04 * R * s, 0.46 * R * s, 0.03 * R * s, NOTE, { at: [x + 0.11 * R * s, y + 0.23 * R * s, 0] }),
    P.box(0.2 * R * s, 0.06 * R * s, 0.03 * R * s, NOTE, { at: [x + 0.19 * R * s, y + 0.43 * R * s, 0], rot: [0, 0, -0.5] }),
  ]
  const notes = solidMix([...note(0, 0, 1.1), ...note(0.42 * R, 0.46 * R, 0.85)], [], bag)
  const notesBox = put(r.head, new Group())
  notesBox.position.set(0.9 * R, headY - 0.05 * R, 0.6 * R)
  notesBox.add(notes)
  out.whistling = { parts: [notesBox], bob: notes }
  // The ballerina: a frilly pink tutu round her middle.
  const tutu = solidMix(
    [P.cyl(0.2 * H, 0.33 * H, 0.07 * H, '#FF9FC8', { at: [0, 0.22 * H, 0] }, 20), ...Array.from({ length: 12 }, (_, i) => P.sphere(0.05 * H, i % 2 ? '#FFC2DC' : '#FF8FB8', { at: [Math.cos((i / 12) * Math.PI * 2) * 0.31 * H, 0.2 * H, Math.sin((i / 12) * Math.PI * 2) * 0.31 * H], scale: [1, 0.6, 1] }, 8))],
    [],
    bag,
  )
  out.ballerina = { parts: [put(r.body, tutu)] }
  return out
}

/** The props of the pose they're in show (once the pose has snapped in); the notes bob up. */
function showProps(who: Statuesque, id: StatueId | null, k: number, t: number) {
  const all = props.get(who)
  if (!all) return
  for (const [p, v] of Object.entries(all) as [StatueId, NonNullable<Props[StatueId]>][]) {
    const on = p === id && k > 0.5
    for (const o of v.parts) o.visible = on
    if (on && v.bob) {
      v.bob.position.y = (who.height * 0.02) * Math.sin(t * 4)
      v.bob.rotation.z = 0.15 * Math.sin(t * 3)
    }
  }
}
