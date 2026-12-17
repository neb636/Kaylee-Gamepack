import type { ExpressionPose } from './expressions'
// Toy animals built from simple shapes in the toon look: Kaylee's family in Thailand (places/thailand/characters/looks.ts
// says who is what), and any country's 3D friends (the Nan Mountain Cup's tortoise, hornbill and sun bear, the Poles'
// polar bear cub, emperor chick and Arctic tern, Canada's beaver, moose and raccoon too).
//
// Every character is the same chibi rig: a root at the feet (facing +z), a `body` group that squashes and leans, and
// inside it the torso (legs, clothes, tail), a `head` pivot at the neck, and an arm pivot at each shoulder. The eyes
// (to blink) and the mouth (to talk) are their own groups on the head. Each piece is one merged mesh.
//
// Sizes are fractions of the character's height H, so the same recipe makes Agong and little Putter; `chub` makes the
// body rounder (Mom, and Jum the elephant).
import { Color, CurvePath, Euler, Group, LineCurve3, Matrix4, Quaternion, TubeGeometry, Vector3, type BufferGeometry, type Mesh, type Object3D } from 'three'
import type { Bag } from '../dispose'
import { bake, blobShadow, P, solid, solidMix, type PartOpts, type V3 } from '../geo'
import { canGlow } from '../glow'
import type { Gait, WalkStyle } from './gait'
import { beginLeg, bindLegs } from './legs'
import { expressiveMouth } from './mouth'
import { tigerArm, tigerBody, tigerFrame, tigerHead, tigerLeg, tigerSkirt } from './tiger'
import { pandaArm, pandaBody, pandaFrame, pandaHead, pandaLeg } from './panda'
import { PUPPY_LIP_ANGLE, puppyArm, puppyBody, puppyFrame, puppyHead, puppyLeg } from './puppy'
import { roundSleeve, roundTop, topRadius } from './roundBody'
import { calfArm, calfBody, calfFrame, calfHead, calfLeg, CALF_GRIN_TILT } from './buffaloCalf'
import { dragonArm, dragonBody, dragonFrame, dragonHead, dragonLeg, dragonSmile } from './dragon'
import { ponyArm, ponyBody, ponyHead } from './pony'
import { mooseAntler } from './moose'
import { bellyPatch, beaverTail } from './beaver'
import { raccoonHead, raccoonTail, raccoonTummy } from './raccoon'
import { HORNBILL_SHOULDER, HORNBILL_TAIL, hornbillBody, hornbillHead, hornbillSatchel, hornbillTail, hornbillWing, STRAP_SINK } from './hornbill'
import { henBeak, henBody, henFrame, henHead, henTail, henTop, henWing } from './hen'
import { buffaloHead } from './buffalo'
import { FOX_SOCK, foxHead, foxTail } from './fox'
import { longHair } from './hair'
import { addEyes, liftBrow, EYE, eyeProps, lookEye } from './eyes'
import { seaOtterTail } from './seaOtter'
import { OTTER, otterArm, otterBody, otterCap, otterFront, otterGlasses, otterHair, otterHead, otterSunHat, otterTail } from './otter'
import { officerCap } from './officer-cap'
import { GECKO, geckoArm, geckoBody, geckoHead, geckoTail } from './gecko'
import { talker, type Talker } from './talking'
import { PELICAN, pelicanBody, pelicanHead, pelicanTail, pelicanWing, type BeakSwing } from './pelican'
import { TORTOISE, TORTOISE_TAIL, tortoiseArm, tortoiseBody, tortoiseFrame, tortoiseHead, tortoiseTail } from './tortoise'
import { WEARABLES, isPandaCub, type Look, type PaintColor, type PaintPart, type Wearable } from './look'

export interface Rig {
  root: Group
  body: Group
  head: Group
  /** Fitted eye surfaces. Cue a blink or squint with setLids(). */
  eyes: Group
  /** The mouth at rest (a smile, or a big open grin), and the open talking mouth that grows with their voice. */
  mouth: Group
  talk: Group
  /** Trace a moving mouth on a standard muzzle only when the scene asks for an expression. */
  muzzle?: () => ReturnType<typeof expressiveMouth>
  /** When the resting smile itself is painted by the animated surface. */
  lips?: ReturnType<typeof expressiveMouth>
  /** Their resting mouth is already open (Dad, Ja, Putto): it stretches when they talk instead. */
  open: boolean
  /** A bird whose beak opens to talk (the pelican), or a sculpted gecko's jaw: the top and bottom bill, each on a hinge
   *  at the bill's root. `open(k)` opens it (0 shut .. 1 wide); the talking mouth stays hidden. */
  beak?: { top: Group; bottom: Group; open(k: number): void; k: number }
  /** A character who talks with their whole self (talking.ts: the sculpted gecko): the jaw's shape, the tongue, the
   *  head, brows, hands and tail all say the line. The face (face.ts) feeds it the voice instead of opening `beak`. */
  speech?: Talker
  armL: Group
  armR: Group
  /** Scale the angle of raised arms in group poses to keep paws clear of wide cheeks and ears. */
  armLiftScale?: number
  /** Sample a model-authored wave from rest (0) through its return to rest (1). */
  wave?: (progress: number) => void
  /** A sculpted face can pose its features together from the filtered voice level. */
  expression?: (level: number) => void
  tail: Group | null
  /** A unicorn's mane locks (down the back and sides), pivoting at the top of the back of the head: the wind swings
   *  them (Wind). */
  mane: Group | null
  height: number
  /** Body radius (lying down lifts the body by this). */
  radius: number
  /** The big cousins' phone, held in front of the tummy (its own group, so they can put it down). */
  phone: Group | null
  /** Where the face is (head-local): the head's radius, its center's height and the mouth (the vet aims at these). */
  face: { R: number; headY: number; mouth: V3 }
  /** Spherical lids and other physical pieces of the face. */
  act?: (pose: ExpressionPose) => void
  /** Allocated on the first step, including for legs skinned into the torso. */
  gait?: Gait
  walkStyle?: WalkStyle
  /** Legs on their own hip pivots (the modelled toys, panda, tiger, puppy, dragon and buffalo calf): they stride as she walks and reach forward when she sits. */
  legL?: Group
  legR?: Group
  /** Things to wear made for this rig's own shape, when it isn't the code-built one (the modelled Kaylee). */
  wardrobe?: Wardrobe
  /** Her own things from the wardrobe (style.ts, closet/), fitted to her: only the modelled Kaylee has them. */
  closet?: (id: string, bag: Bag) => Worn | null
  /** Recolors her dress, hair and fur (the wardrobe's paint pots): only the modelled Kaylee. */
  paint?: (colors: Record<PaintPart, PaintColor>) => void
  /** Lying down when the head is much deeper than the body (the modelled Kaylee's hair): how high the feet stay off the
   *  floor, and how far the body stays tipped up from flat so the head rests on the back of its hair. */
  lie?: { lift: number; tilt: number }
  /** Where a held thing goes when the arms aren't the code-built ones (the modelled Kaylee's hang out at 47° in a
   *  forward-turned frame): a group at each hoof (left, right), turned like the body at rest. */
  hands?: [Group, Group]
  /** Her waist when the body isn't the code-built capsule (the modelled Kaylee's dress): its height, its center
   *  front-to-back and the half-width and half-depth a belt goes round (body-local). */
  waist?: { y: number; z: number; rx: number; rz: number }
  /** How far forward the front of the body is at (x, y), body-local z, for things stuck on it (mud). */
  front?: (x: number, y: number) => number
  /** Where things sit on a modelled head whose shape isn't the code-built ball (the modelled Mom's), head-local meters:
   *  the top of the head under the hair (a hat's middle, with the hat's inner radius `hat`), the tip of the nose (a dab
   *  of cream), between the eyes on the face (sunglasses). */
  spots?: { crown: V3; hat: number; nose: V3; eyes: V3 }
  /** A modelled toy's own ears (the modelled Mom's stick out at her temples): a hat tucks them under it. */
  ears?: Object3D[]
  /** A modelled head the barber can work on (the modelled Dad's, dad-model.ts; games/barber/mane.ts wears it). His own
   *  hair is the outside of his head painted brown, so the barber swaps `own` (his face and hair as they come) for
   *  `bald` (the same face with a scalp) and `cap` (his hair as a surface whose points move between its own shape and
   *  the `down` morph target, sunk under the scalp: games/barber/cap.ts). `colors`: his hair's browns (the strands and
   *  the cap start out in them). `dome`: the hair's middle and half-sizes (head-local meters). `brows`: the middle of
   *  each eyebrow on his face (left, right). `horn`: his horn on a pivot at its root, +y along it, `tip` meters long
   *  (a snip makes it boing). */
  barber?: { own: Object3D[]; bald: Object3D; cap: Mesh; colors: string[]; dome: { c: V3; r: V3 }; brows: [V3, V3]; horn: Object3D; tip: number }
  /** A modelled leg below the shorts, in its hip pivot's space (meters, the left leg; the right is mirrored): its
   *  middle across and front to back, how thick it is, and the heights of the sole and of the hem it goes up under. */
  shin?: { x: number; z: number; r: number; sole: number; hem: number }
}

/** One worn thing, a group for each pivot it rides on (null where there's nothing). */
export interface Worn {
  head: Group | null
  armL: Group | null
  armR: Group | null
  body: Group | null
  legL?: Group | null
  legR?: Group | null
}

export interface Wardrobe {
  build(id: Wearable, bag: Bag): Worn
  /** Where the sunglasses go when she pushes them up (head-local offset, and their tilt back). */
  glassesUp: { y: number; z: number; tilt: number }
}

const INK = '#2E2233'
const BLUSH = '#FF9DB8'
const MOUTH = '#7A2745'
const TONGUE = '#FF8FA8'
/** A beaver's front teeth: warm white, not orange (2026-11-21). */
const BEAVER_TEETH = '#FFF6E6'
const WHITE = '#FFFFFF'
/** The dark grey ends of a tern's wings. */
const WING_TIP = '#7E88A0'

type Parts = BufferGeometry[]

/** A frustum (skirts, shorts), baked like the other parts. */
const frustum = (top: number, bottom: number, h: number, c: string, o?: PartOpts) => P.cyl(top, bottom, h, c, o, 20)

/** A rig's proportions (head-local for the face, body-local for the rest): shared by the body and by things worn
 *  later (a sun hat, sunglasses, floaties), so they fit any character. */
export interface Frame {
  H: number
  R: number
  headY: number
  shoulder: V3
  eyeX: number
  eyeY: number
  eyeSize: number
  /** A penguin's face mask stands out from its head: the eyes and blush sit on the mask. */
  lift: number
  /** A point on the head's surface (head-local), `lift` pulls it out a little. */
  on(x: number, y: number, lift?: number): V3
  /** Turns a part on the head's surface to face out at `x`. */
  turnTo(x: number): V3
}

function frameOf(look: Look, eye = eyeProps(lookEye(look), look.species)): Frame {
  if (look.species === 'hen') return henFrame(look, eye)
  if (look.species === 'tiger') return tigerFrame(look, eye)
  if (look.species === 'dragon') return dragonFrame(look, eye)
  if (isPandaCub(look)) return pandaFrame(look, eye)
  if (look.species === 'puppy' && look.sculpted) return puppyFrame(look, eye)
  if (look.species === 'buffalo' && look.sculpted) return calfFrame(look, eye)
  // (tortoise.ts: a sculpted tortoise's head is wide and low on a neck, so its frame follows its real face.)
  if (look.species === 'tortoise' && look.sculpted) return tortoiseFrame(look, eye)
  const H = look.height
  const seaOtter = look.species === 'sea-otter'
  const otter = seaOtter || look.species === 'otter'
  const penguin = look.species === 'penguin'
  const pelican = look.species === 'pelican'
  const bird = look.species === 'hornbill' || look.species === 'tern'
  /** The sculpted gecko (gecko.ts): a whole build of its own, like the pelican. */
  const lizard = look.species === 'gecko' && !!look.sculpted
  const R = (pelican ? PELICAN.R : otter ? OTTER.R : lizard ? GECKO.R : penguin ? 0.27 : look.species === 'panda' || look.species === 'elephant' || look.species === 'bear' || look.species === 'polarbear' || look.species === 'beaver' || look.species === 'moose' || look.species === 'raccoon' ? 0.26 : bird ? 0.22 : look.species === 'puppy' || look.species === 'tortoise' ? 0.25 : 0.24) * H
  const c = look.chub ?? 1
  // (A pelican's head is high on its neck: the pivot is the neck's bottom.)
  // (An otter's is round on a thick neck: otter.ts.)
  const headY = pelican ? PELICAN.headY * H : otter ? OTTER.headY * H : lizard ? GECKO.headY * H : penguin ? 0.2 * H : R * 0.92
  return {
    H,
    R,
    headY,
    shoulder: look.species === 'pony' ? [0.127 * H * c, 0.452 * H, 0] : pelican ? [PELICAN.shoulder[0] * H, PELICAN.shoulder[1] * H, PELICAN.shoulder[2] * H] : lizard ? [GECKO.shoulder[0] * H, GECKO.shoulder[1] * H, GECKO.shoulder[2] * H] : otter ? [OTTER.shoulder[0] * H * (1 + (c - 1) * 0.8), OTTER.shoulder[1] * H, OTTER.shoulder[2] * H] : penguin ? [0.3 * H, 0.5 * H, 0] : look.species === 'hornbill' ? [HORNBILL_SHOULDER[0] * H, HORNBILL_SHOULDER[1] * H, HORNBILL_SHOULDER[2] * H] : look.species === 'tern' ? [0.15 * H, 0.45 * H, -0.01 * H] : [0.155 * H * c, 0.47 * H, 0],
    // Glasses, patches and brows follow the eye controls.
    eyeX: (lizard ? GECKO.eyeX : look.species === 'hornbill' ? 0.53 : otter ? OTTER.eyeX : look.species === 'gecko' ? 0.47 : look.species === 'raccoon' ? 0.46 : 0.45) * R * eye.spacing,
    eyeY: eye.y * R + (lizard ? GECKO.eyeY * R : look.species === 'moose' ? 0.18 * R : otter ? OTTER.eyeY * R : look.species === 'beaver' ? 0.19 * R : look.species === 'gecko' ? 0.2 * R : look.species === 'unicorn' || look.species === 'pony' ? 0.12 * R : penguin ? 0.02 * R : pelican ? PELICAN.eyeY * R : bird ? 0.14 * R : 0.05 * R),
    eyeSize: (lizard ? GECKO.eyeSize : look.species === 'gecko' ? 0.3 : otter ? OTTER.eyeSize : pelican ? PELICAN.eyeSize : 0.21) * R,
    lift: penguin ? 0.12 * R : look.species === 'raccoon' ? 0.015 * R : look.species === 'monkey' ? 0.07 * R : 0,
    on: otter ? (x, y, lift = 0) => [x, headY + y, otterFront(x / R, y / R) * R + lift] : (x, y, lift = 0) => [x, headY + y, Math.sqrt(Math.max(0, R * R - x * x - y * y)) + lift],
    turnTo: (x) => [0, Math.asin(Math.max(-1, Math.min(1, x / R))), 0],
  }
}

const isWearable = (e: string): e is Wearable => (WEARABLES as readonly string[]).includes(e)

interface WornParts {
  head: Parts
  headPlain: Parts
  armL: Parts
  armR: Parts
  body: Parts
  bodyPlain: Parts
}

export const SCRUBS = '#7FB2F0'
export const SCRUBS_DARK = '#5D8FD6'

/** One worn thing's parts, on the head pivot, the body or each arm pivot (in their local space). */
function wornParts(id: Wearable, f: Frame, look: Look): WornParts {
  const { H, R, headY, eyeX, eyeY, on, turnTo } = f
  const out: WornParts = { head: [], headPlain: [], armL: [], armR: [], body: [], bodyPlain: [] }
  const calf = look.species === 'buffalo' && look.sculpted
  if ((id === 'sunhat' || id === 'spare-hat') && look.species === 'otter') {
    // An otter's sun hat is cut to its round head (otter.ts): hers in straw with a pink bow, Mom's spare with a daisy.
    const hat = otterSunHat(f, id === 'sunhat' ? '#FBEA9A' : '#FFC2A8', id === 'sunhat' ? '#FF4F9A' : '#B9A6F5', id === 'sunhat')
    out.head.push(...hat.outlined)
    out.headPlain.push(...hat.plain)
  } else if (id === 'sunhat' || id === 'spare-hat') {
    const mine = id === 'sunhat'
    const straw = mine ? '#FBEA9A' : '#FFC2A8'
    const band = mine ? '#FF4F9A' : '#B9A6F5'
    // A low crown set back a little, so the horn pokes up out of it, and the ears poke up through the wide brim. The
    // brim's rim curls up.
    // (A calf's crown is broad and square: the hat sits further forward and its crown is wider, so the band shows.)
    const cz = calf ? 0 : -0.16 * R
    const w = calf ? 1.16 : 1
    const brimY = headY + 0.64 * R
    out.head.push(
      P.cyl(1.24 * R, 1.28 * R, 0.07 * R, straw, { at: [0, brimY, cz + 0.1 * R] }, 32),
      P.torus(1.26 * R, 0.07 * R, straw, { at: [0, brimY + 0.04 * R, cz + 0.1 * R], rot: [Math.PI / 2, 0, 0] }),
      P.cyl(0.6 * R * w, 0.66 * R * w, 0.26 * R, straw, { at: [0, brimY + 0.15 * R, cz] }, 24),
      P.sphere(0.6 * R, straw, { at: [0, brimY + 0.27 * R, cz], scale: [w, 0.42, w] }, 24),
      P.cyl(0.675 * R * w, 0.69 * R * w, 0.14 * R, band, { at: [0, brimY + 0.1 * R, cz] }, 24),
    )
    // A bow on the band (hers), or a little daisy (Mom's spare).
    const side: V3 = [0.46 * R * w, brimY + 0.12 * R, cz + 0.5 * R * w]
    if (mine) {
      for (const s of [-1, 1]) out.head.push(P.sphere(0.13 * R, band, { at: [side[0] + s * 0.13 * R, side[1], side[2]], rot: [0, 0.75, s * 0.5], scale: [1.2, 0.75, 0.45] }))
      out.head.push(P.sphere(0.06 * R, band, { at: side }))
    } else {
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2
        out.head.push(P.sphere(0.07 * R, '#FFFFFF', { at: [side[0] + Math.cos(a) * 0.08 * R, side[1] + Math.sin(a) * 0.08 * R, side[2]], rot: [0, 0.75, 0], scale: [1, 1, 0.4] }))
      }
      out.headPlain.push(P.sphere(0.055 * R, '#FFC83D', { at: [side[0], side[1], side[2] + 0.02 * R] }))
    }
  }
  if (id === 'sunglasses') {
    // Her pink heart sunglasses (the ones she packed) over the eyes: a pink heart frame, a dark plum heart lens in it
    // with a shine (cool, and still her face).
    const lift = f.lift + 0.13 * R
    const heart = (x: number, k: number, c: string, dz: number, parts: Parts) => {
      const rot = turnTo(x)
      for (const s of [-1, 1]) parts.push(P.sphere(0.12 * R * k, c, { at: on(x + s * 0.085 * R * k, eyeY + 0.04 * R, lift + dz), rot, scale: [1, 1, 0.3] }, 14))
      parts.push(P.cone(0.19 * R * k, 0.22 * R * k, c, { at: on(x, eyeY - 0.1 * R * k, lift + dz), rot: [0, rot[1], Math.PI], scale: [1, 1, 0.3] }, 14))
    }
    for (const s of [-1, 1]) {
      const x = s * eyeX
      heart(x, 1.38, '#FF4F9A', 0, out.head)
      heart(x, 1.05, '#5A3F66', 0.041 * R, out.head)
      out.headPlain.push(P.sphere(0.05 * R, '#FFFFFF', { at: on(x - s * 0.07 * R, eyeY + 0.08 * R, lift + 0.083 * R), rot: turnTo(x), scale: [1, 0.7, 0.3] }))
      out.headPlain.push(P.sphere(0.022 * R, '#FFFFFF', { at: on(x + s * 0.05 * R, eyeY - 0.04 * R, lift + 0.083 * R), rot: turnTo(x), scale: [1, 1, 0.3] }))
    }
    out.head.push(P.capsule(0.035 * R, eyeX * 2 - 0.5 * R, '#FF4F9A', { at: on(0, eyeY + 0.07 * R, lift + 0.02 * R), rot: [0, 0, Math.PI / 2] }))
  }
  if (id === 'scrubs') {
    // The vet's blue scrubs over her dress: a top with a white V at the neck and a pocket (a pink pen in it), a tunic
    // hem over the skirt, trousers over the legs, and short sleeves.
    out.body.push(P.capsule(0.172 * H, 0.06 * H, SCRUBS, { at: [0, 0.37 * H, 0] }))
    out.body.push(P.cyl(0.168 * H, 0.248 * H, 0.18 * H, SCRUBS, { at: [0, 0.232 * H, 0] }, 20))
    for (const s of [-1, 1]) out.body.push(P.capsule(0.078 * H, 0.05 * H, SCRUBS_DARK, { at: [s * 0.085 * H, 0.115 * H, 0] }))
    out.body.push(P.rbox(0.07 * H, 0.06 * H, 0.012 * H, 0.008 * H, SCRUBS_DARK, { at: [0.075 * H, 0.42 * H, 0.165 * H], rot: [0, 0.4, 0] }))
    out.body.push(P.cyl(0.008 * H, 0.008 * H, 0.06 * H, '#FF4F9A', { at: [0.06 * H, 0.46 * H, 0.168 * H], rot: [0, 0, 0.15] }))
    for (const s of [-1, 1]) out.bodyPlain.push(P.box(0.012 * H, 0.08 * H, 0.01 * H, '#FFFFFF', { at: [s * 0.022 * H, 0.505 * H, 0.152 * H], rot: [-0.35, 0, s * 0.5] }))
    for (const [side, s] of [['armL', -1], ['armR', 1]] as const) out[side].push(P.sphere(0.074 * H, SCRUBS, { at: [s * 0.006 * H, -0.02 * H, 0] }))
  }
  if (id === 'scrub-cap') {
    // A round scrub cap with little pink dots, set back so her horn and ears poke out, and a band round its rim.
    const cz = -0.12 * R
    out.head.push(P.sphere(1.0 * R, SCRUBS, { at: [0, headY + 0.4 * R, cz], scale: [1.07, 0.7, 1.05] }, 24))
    out.head.push(P.torus(0.98 * R, 0.07 * R, SCRUBS_DARK, { at: [0, headY + 0.42 * R, cz], rot: [Math.PI / 2 + 0.12, 0, 0], scale: [1.08, 1.05, 1] }))
    for (const [x, y] of [[-0.5, 0.86], [0.1, 1.02], [0.6, 0.82], [-0.15, 0.7]]) out.headPlain.push(P.sphere(0.07 * R, '#FF8FB8', { at: on(x * R, (y - 0.45) * R + 0.4 * R, 0.08 * R), scale: [1, 1, 0.4] }))
  }
  if (id === 'apron') {
    // The cafe's pink apron over her dress: a bib on the chest, a skirt panel to the knees with a white pocket, the
    // neck strap and a white tie round the waist.
    // Bring the bib and neck strap out over a calf's fitted tee.
    // Its skirt sits further back and deeper, so the top's hem stays inside.
    const chub = look.chub ?? 1
    const lift = calf ? 0.006 + 0.15 * (chub - 1) : 0
    out.body.push(P.rbox(0.2 * H, 0.15 * H, 0.03 * H, 0.03 * H, '#FF8FB8', { at: [0, 0.4 * H, (0.15 + lift) * H], rot: [-0.12, 0, 0] }))
    out.body.push(P.cyl((calf ? 0.2 + 0.036 * (chub - 1) : 0.2) * H, 0.26 * H, 0.2 * H, '#FF8FB8', { at: [0, 0.22 * H, (calf ? -0.006 : 0.012) * H], scale: [1, 1, calf ? 1 : 0.9] }, 20))
    out.body.push(P.torus((calf ? 0.198 : 0.19) * H, 0.016 * H, '#FFFFFF', { at: [0, 0.32 * H, 0], rot: [Math.PI / 2, 0, 0] }))
    for (const s of [-1, 1]) out.body.push(P.capsule(0.012 * H, 0.1 * H, '#FFFFFF', { at: [s * 0.075 * H, 0.5 * H, (0.1 + lift) * H], rot: [-0.6, 0, -s * 0.5] }))
    out.bodyPlain.push(P.rbox(0.09 * H, 0.06 * H, 0.012 * H, 0.012 * H, '#FFFFFF', { at: [0, 0.2 * H, (calf ? 0.239 : 0.235) * H], rot: [-0.3, 0, 0] }))
  }
  if (id === 'smock') {
    // The barber's smock over her dress: lavender, buttoned up one side, a comb in the chest pocket.
    out.body.push(P.capsule(0.175 * H, 0.06 * H, '#C9B5F7', { at: [0, 0.37 * H, 0] }))
    out.body.push(P.cyl(0.17 * H, 0.25 * H, 0.2 * H, '#C9B5F7', { at: [0, 0.225 * H, 0] }, 20))
    out.bodyPlain.push(...[0.44, 0.36, 0.28].map((y) => P.sphere(0.014 * H, '#FFFFFF', { at: [0.07 * H, y * H, 0.17 * H] })))
    out.body.push(P.rbox(0.07 * H, 0.06 * H, 0.012 * H, 0.008 * H, '#B39CEB', { at: [-0.075 * H, 0.42 * H, 0.165 * H], rot: [0, -0.4, 0] }))
    out.body.push(P.box(0.05 * H, 0.03 * H, 0.008 * H, '#FF8FB8', { at: [-0.075 * H, 0.465 * H, 0.168 * H], rot: [0, -0.4, 0] }))
    for (const [side, s] of [['armL', -1], ['armR', 1]] as const) out[side].push(P.sphere(0.074 * H, '#C9B5F7', { at: [s * 0.006 * H, -0.02 * H, 0] }))
  }
  if (id === 'chef-hat') {
    // A tall white chef's hat, puffy on top, set back so her horn pokes out in front and her ears at the sides.
    const cz = -0.32 * R
    out.head.push(P.cyl(0.62 * R, 0.66 * R, 0.4 * R, '#FFFFFF', { at: [0, headY + 0.98 * R, cz], rot: [-0.25, 0, 0] }, 24))
    for (const [x, z] of [[0, 0], [-0.32, -0.1], [0.32, -0.1], [0, -0.3], [-0.18, 0.2], [0.18, 0.2]]) out.head.push(P.sphere(0.4 * R, '#FFFFFF', { at: [x * R, headY + 1.32 * R, cz + (z - 0.12) * R] }, 16))
    out.head.push(P.torus(0.65 * R, 0.06 * R, '#FFD6E6', { at: [0, headY + 0.8 * R, cz + 0.04 * R], rot: [Math.PI / 2 - 0.25, 0, 0] }))
  }
  if (id === 'gloves') {
    // Muay Thai gloves over the hands (Kaylee's pink, the coach's red): a big round glove, a thumb along its side and a
    // white cuff at the wrist. They follow the arm pivots, so a punch is the arm swinging forward.
    const c = look.species === 'unicorn' ? '#FF4F9A' : '#E8403F'
    for (const [side, s] of [['armL', -1], ['armR', 1]] as const) {
      out[side].push(P.sphere(0.082 * H, c, { at: [s * 0.054 * H, -0.158 * H, 0.012 * H], scale: [1, 1.08, 1.12] }))
      out[side].push(P.sphere(0.034 * H, c, { at: [s * 0.012 * H, -0.15 * H, 0.06 * H], scale: [0.9, 1.4, 0.9] }))
      out[side].push(P.cyl(0.058 * H, 0.062 * H, 0.04 * H, '#FFFFFF', { at: [s * 0.036 * H, -0.098 * H, 0.004 * H], rot: [0, 0, s * 0.35] }))
    }
  }
  if (id === 'mongkhon') {
    // The red Muay Thai headband (the mongkhon), round the forehead under the ears (and the horn), with its tail at the
    // back and a little gold bead in front.
    out.head.push(P.torus(0.985 * R, 0.085 * R, '#E8403F', { at: [0, headY + 0.3 * R, -0.02 * R], rot: [Math.PI / 2 - 0.2, 0, 0], scale: [1.04, 1, 1] }))
    out.head.push(P.capsule(0.07 * R, 0.4 * R, '#E8403F', { at: [0.08 * R, headY + 0.02 * R, -1.08 * R], rot: [-0.55, 0, 0.25] }))
    out.headPlain.push(P.sphere(0.07 * R, '#FFC83D', { at: on(0, 0.48 * R, 0.07 * R) }))
  }
  if (id === 'floaties') {
    // An armband round each upper arm (pink on one, orange on the other, like the ones she packed), a cream stripe
    // round its top and a little valve.
    for (const [side, s, color] of [['armL', -1, '#FF7FA8'], ['armR', 1, '#FF9F45']] as const) {
      const ring = 0.058 * H
      const tube = 0.038 * H
      const dir: V3 = [s * Math.sin(0.35), -Math.cos(0.35), 0]
      const at: V3 = [s * 0.026 * H, -0.072 * H, 0]
      const up = (d: number): V3 => [at[0] - dir[0] * d, at[1] - dir[1] * d, at[2]]
      // The ring's axis along the arm (which hangs out at 0.35 rad).
      const rot: V3 = [Math.PI / 2, s * 0.35, 0]
      out[side].push(P.torus(ring, tube, color, { at, rot }))
      out[side].push(P.torus(ring + tube * 0.5, tube * 0.32, '#FFF7F0', { at: up(tube * 0.82), rot }))
      out[side].push(P.cyl(0.012 * H, 0.012 * H, 0.03 * H, '#FFF7F0', { at: [at[0] + s * (ring + tube * 0.9), at[1], at[2] + 0.01 * H], rot: [0, 0, s * (Math.PI / 2 - 0.35)] }))
    }
  }
  return out
}

/** Builds a worn thing to add to a finished rig at runtime (Kaylee puts on her sun hat): a group for the head pivot
 *  and one for each arm pivot (null where there's nothing). `f` fits it to another head (the modelled Kaylee's). */
export function buildWorn(look: Look, id: Wearable, bag: Bag, f = frameOf(look)): Worn {
  const parts = wornParts(id, f, look)
  const group = (main: Parts, plain: Parts) => (main.length || plain.length ? solidMix(main, plain, bag) : null)
  return { head: group(parts.head, parts.headPlain), armL: group(parts.armL, []), armR: group(parts.armR, []), body: group(parts.body, parts.bodyPlain) }
}

/** The wind in a unicorn's mane and tail: it eases toward `goal` (0 still, 1 strong), and they stream back and
 *  flutter. */
export class Wind {
  goal = 0
  private k = 0
  update(rig: Rig, dt: number, t: number) {
    this.k += (this.goal - this.k) * (1 - Math.exp(-dt * 4))
    const k = this.k
    if (!rig.mane) return
    rig.mane.rotation.x = k * (0.62 + Math.sin(t * 13) * 0.08 + Math.sin(t * 5.3) * 0.06)
    rig.mane.rotation.z = k * Math.sin(t * 9.1) * 0.05
    if (rig.tail) {
      rig.tail.rotation.x = k * (0.75 + Math.sin(t * 11 + 1) * 0.12)
      rig.tail.rotation.y = k * Math.sin(t * 7) * 0.12
    }
  }
}

/** How high a code-built toy's hips are: the bottom of its tummy, above its little legs. */
export const hipsOf = (rig: Rig) => 0.135 * rig.height

/** A code-built toy sitting back on a bench like a plush toy. With its legs merged into the body, sitting upright its
 *  legs went down into the cushion and it looked sunk in the seat: instead it tips back `lean` radians about its hips,
 *  so its legs reach out over the seat's front edge, its head tips forward again to look ahead, and its tail tucks
 *  away behind it. Put its root on the seat first, `hipsOf(rig)` below the cushion's top and a little forward of the
 *  seat's middle. `lean` 0 undoes it. */
export function sitBack(rig: Rig, lean = 0.6) {
  const hip = hipsOf(rig)
  rig.body.rotation.x = -lean
  rig.body.position.set(0, hip * (1 - Math.cos(lean)), hip * Math.sin(lean))
  rig.head.rotation.x = lean * 0.8
  if (rig.tail) rig.tail.visible = lean === 0
}

export function buildAnimal(look: Look, bag: Bag): Rig {
  const eye = eyeProps({ lashes: !!look.lashes, ...lookEye(look) }, look.species)
  const f = frameOf(look, eye)
  const { H, R, headY, shoulder, eyeX, eyeY, eyeSize, lift, on, turnTo } = f
  const seaOtter = look.species === 'sea-otter'
  const otter = seaOtter || look.species === 'otter'
  const penguin = look.species === 'penguin'
  const pelican = look.species === 'pelican'
  const bird = look.species === 'hornbill' || look.species === 'tern' || look.species === 'hen'
  const hen = look.species === 'hen'
  const tern = look.species === 'tern'
  const lizard = look.species === 'gecko' && !!look.sculpted
  const polar = look.species === 'polarbear'
  const pony = look.species === 'pony'
  const panda = isPandaCub(look)
  const tiger = look.species === 'tiger'
  const dragon = look.species === 'dragon'
  const puppy = look.species === 'puppy' && !!look.sculpted
  const calf = look.species === 'buffalo' && !!look.sculpted
  const hatted = !!look.extras?.some((e) => e === 'cap' || e === 'officer-cap' || e === 'sunhat' || e === 'spare-hat' || e === 'chef-hat' || e === 'scrub-cap')
  /** A tortoise built whole in tortoise.ts (`sculpted`): its own body, shell, arms and head; the clothes are the rig's. */
  const shelled = look.species === 'tortoise' && !!look.sculpted
  /** Paws and hooves in the dark color (a polar bear's are furry and light, like its fur). */
  const darkPaws = look.species === 'unicorn' || look.species === 'buffalo' || look.species === 'panda' || look.species === 'bear' || look.species === 'moose' || look.species === 'raccoon' || look.species === 'beaver'

  const torso: Parts = []
  const torsoPlain: Parts = []
  const head: Parts = []
  const headPlain: Parts = []
  const roundEyes = eye.style === 'round' ? eye : null
  const rest: Parts = []
  /** A unicorn's locks, which swing in the wind (their own group on the head). */
  const locks: Parts = []
  /** Where the mouth is (head-local): the resting mouth and the talking one are built around it. */
  let mouthAt: V3 = [0, 0, 0]
  /** A beak's two halves and where they hinge (head-local): they swing apart when they talk. */
  const beakTop: Parts = []
  const beakTopPlain: Parts = []
  let beakSwing: BeakSwing = { rest: [0, 0], talk: [0.28, 0.5] }
  const jaw: Parts = []
  const jawPlain: Parts = []
  let jawAt: V3 | null = null
  /** A tongue on a pivot of its own in the jaw (head-local). */
  let tongueParts: Parts = []
  let tongueAt: V3 | null = null
  const arm: { L: Parts; R: Parts } = { L: [], R: [] }
  /** Markings lying on an arm (a sculpted gecko's freckles). */
  const armPlain: { L: Parts; R: Parts } = { L: [], R: [] }
  const tail: Parts = []
  const tailPlain: Parts = []
  /** Where the tail pivots (body-local): it wags from its root. */
  let tailRoot: V3 = [0, 0, 0]
  /** A satchel's strap lying on the body (its glow only shows round the body's edge). */
  let strap: BufferGeometry | null = null
  const phone: Parts = []
  const phonePlain: Parts = []

  // ---- Proportions ----
  const c = look.chub ?? 1
  /** Round tummies: the torso and the clothes on it widen, and the legs and arms move out to match. */
  const round: V3 = [c, 1, 1 + (c - 1) * 0.8]
  const neck = 0.52 * H

  // ---- Body ----
  if (penguin) {
    // The body stays below the face (its top at the chin), so the cream face mask shows whole. An emperor chick (a
    // `cap` on the head) is grey fluff all over, with tufts sticking out round its middle.
    if (look.cap) for (let i = 0; i < 9; i++) {
      const a = (i / 9) * Math.PI * 2 + 0.3
      torso.push(P.sphere(0.07 * H, look.fur, { at: [Math.sin(a) * 0.28 * H, (0.24 + (i % 2) * 0.05) * H, Math.cos(a) * 0.26 * H], rot: [0, a, 0.5], scale: [0.7, 1, 0.7] }))
    }
    torso.push(P.sphere(0.31 * H, look.fur, { at: [0, 0.33 * H, 0], scale: [1, 1.02, 0.95] }, 24))
    torso.push(P.sphere(0.25 * H, look.light, { at: [0, 0.3 * H, 0.12 * H], scale: [1, 1.08, 0.66] }, 20))
    for (const s of [-1, 1]) {
      const endLeg = beginLeg(s, torso)
      torso.push(P.sphere(0.09 * H, look.dark, { at: [s * 0.11 * H, 0.025 * H, 0.13 * H], scale: [1, 0.42, 1.45] }))
      endLeg()
    }
  } else if (pelican) {
    // (pelican.ts: the pear body, legs and webbed feet, in clothes cut to fit them.)
    const b = pelicanBody(look)
    torso.push(...b.main)
    torsoPlain.push(...b.plain)
  } else if (look.species === 'hornbill') {
    // (hornbill.ts: the pear-shaped body, its bib, legs and feet, and her blouse cut to fit it.)
    const b = hornbillBody(look)
    torso.push(...b.main)
    torsoPlain.push(...b.plain)
  } else if (hen) {
    torso.push(...henBody(look))
  } else if (tern) {
    // A tern is a pale grey back with a white chest that wraps right round the front, on short red legs.
    torso.push(P.sphere(0.17 * H, look.fur, { at: [0, 0.36 * H, -0.015 * H], scale: [1, 1.2, 1] }, 20))
    torso.push(P.sphere(0.16 * H, look.light, { at: [0, 0.34 * H, 0.035 * H], scale: [1, 1.15, 0.9] }, 20))
    const leg = look.dark
    for (const s of [-1, 1]) {
      const endLeg = beginLeg(s, torso, torsoPlain)
      const x = s * 0.07 * H
      torso.push(P.capsule(0.025 * H, 0.12 * H, leg, { at: [x, 0.1 * H, 0] }))
      for (const a of [-0.5, 0, 0.5]) torso.push(P.capsule(0.017 * H, 0.06 * H, leg, { at: [x + Math.sin(a) * 0.04 * H, 0.015 * H, Math.cos(a) * 0.04 * H], rot: [Math.PI / 2, a, 0] }))
      endLeg()
    }
  } else if (otter) {
    // (otter.ts: the pear body with its cream chest and tummy, the legs and bare feet, and clothes cut to fit.)
    const b = otterBody(look, round)
    torso.push(...b.outlined)
    torsoPlain.push(...b.plain)
  } else if (lizard) {
    // (gecko.ts: the pear body, its cream belly, legs and clawed feet, and any outfit cut to fit them.)
    const b = geckoBody(look)
    torso.push(...b.outlined)
    torsoPlain.push(...b.plain)
  } else if (dragon) {
    const b = dragonBody(look, round)
    torso.push(b.body, ...b.spines)
    tail.push(...b.tail)
    tailRoot = b.tailRoot
  } else if (calf || puppy) {
    const b = puppy ? puppyBody(look, round) : calfBody(look, round)
    torso.push(b.body)
    tail.push(...b.tail)
    tailRoot = b.tailRoot
  } else if (panda || tiger) {
    const b = tiger ? tigerBody(look, round) : pandaBody(look, round)
    torso.push(b.body)
    tail.push(b.tail)
    tailRoot = b.tailRoot
  } else if (pony) {
    // (pony.ts: the coat and hooves, under the rig's own clothes.)
    const b = ponyBody(look, round)
    torso.push(...b.torso)
    tail.push(...b.tail)
    tailRoot = [0, 0.26 * H, -0.13 * H]
  } else if (shelled) {
    // (tortoise.ts: the trunk, plastron, legs and shell. The clothes below are the rig's own.)
    const b = tortoiseBody(look)
    torso.push(...b.outlined)
    torsoPlain.push(...b.plain)
  } else {
    const legColor = look.species === 'panda' ? look.dark : look.fur
    const feetColor = look.sculpted ? (look.paws ?? FOX_SOCK) : darkPaws ? look.dark : look.species === 'tortoise' ? look.fur : look.light
    const legX = 0.085 * H * (1 + (c - 1) * 0.7)
    const legR = 0.07 * H * (1 + (c - 1) * 0.6)
    for (const s of [-1, 1]) {
      const endLeg = beginLeg(s, torso, torsoPlain)
      torso.push(P.capsule(legR, 0.06 * H, legColor, { at: [s * legX, 0.1 * H, 0] }))
      torso.push(P.sphere(0.075 * H * (1 + (c - 1) * 0.6), feetColor, { at: [s * legX, 0.035 * H, 0.02 * H], scale: [1, 0.6, 1.3] }))
      // (A tortoise's stumpy feet have three little cream toenails.)
      if (look.species === 'tortoise') for (const t of [-1, 0, 1]) torsoPlain.push(P.sphere(0.018 * H * c, look.light, { at: [s * legX + t * 0.036 * H * c, 0.03 * H, 0.02 * H + 0.0975 * H * (1 + (c - 1) * 0.6) - 0.008 * H - Math.abs(t) * 0.012 * H], scale: [1, 0.8, 0.9] }, 10))
      endLeg()
    }
    torso.push(P.capsule(0.155 * H, 0.1 * H, look.fur, { at: [0, 0.34 * H, 0], scale: round }))
    if ((look.species === 'fox' || look.species === 'puppy') && !look.outfit?.lace) torso.push(P.sphere(0.075 * H, look.light, { at: [0, 0.5 * H, 0.11 * H * round[2]], scale: [1.1, 0.8, 0.7] }))
    if (look.species === 'beaver') torsoPlain.push(bellyPatch(H, c, round[2], look.light))
    if (look.species === 'raccoon' && !look.outfit) torsoPlain.push(raccoonTummy(H, c, round[2], look.light))
    if (look.species === 'buffalo' && !look.outfit) torso.push(P.sphere(0.11 * H, look.light, { at: [0, 0.27 * H, 0.1 * H], scale: [1, 1.1, 0.55] }))
    if (look.species === 'tortoise') {
      // A big domed shell on the back (like a backpack), built like a real one: raised six-sided plates (scutes) down
      // the middle and along each side, a scalloped rim of little edge plates where it meets the body, and a cream
      // plate down the tummy (under any clothes). The shell color shows in the grooves between the plates.
      const sr = 0.21 * H * c
      const C: V3 = [0, 0.355 * H, -0.07 * H * round[2]]
      const k: V3 = [1.04, 1.06, 0.92]
      torso.push(P.sphere(sr, look.dark, { at: C, scale: k }, 28))
      const plateColor = look.ear ?? look.light
      /** A raised plate on the shell, centered toward (dx, dy, back): flat, six-sided, facing out from the dome. */
      const scute = (dx: number, dy: number, r: number, spin = 0) => {
        const d = new Vector3(dx, dy, -Math.sqrt(Math.max(0.02, 1 - dx * dx - dy * dy))).normalize()
        const n = new Vector3(d.x / k[0], d.y / k[1], d.z / k[2]).normalize()
        const q = new Quaternion().setFromUnitVectors(new Vector3(0, 1, 0), n).multiply(new Quaternion().setFromAxisAngle(new Vector3(0, 1, 0), spin))
        const e = new Euler().setFromQuaternion(q)
        const at: V3 = [C[0] + d.x * sr * k[0], C[1] + d.y * sr * k[1], C[2] + d.z * sr * k[2]]
        torsoPlain.push(P.cyl(r * H * c, r * H * c * 1.08, 0.03 * H, plateColor, { at, rot: [e.x, e.y, e.z] }, 6))
        // (A soft lighter middle on each plate, like the growth rings.)
        torsoPlain.push(P.cyl(r * H * c * 0.5, r * H * c * 0.55, 0.034 * H, look.light, { at, rot: [e.x, e.y, e.z] }, 6))
      }
      // Down the middle (the spine), then two on each side.
      scute(0, 0.62, 0.062, Math.PI / 6)
      scute(0, 0.12, 0.074, Math.PI / 6)
      scute(0, -0.42, 0.062, Math.PI / 6)
      for (const sx of [-1, 1]) {
        scute(sx * 0.62, 0.38, 0.062)
        scute(sx * 0.62, -0.2, 0.062)
      }
      // The rim: a cream band where the shell meets the body, scalloped with little round edge plates all the way round.
      const rimR = sr * 0.97
      torso.push(P.torus(rimR, 0.022 * H, look.light, { at: [0, C[1], -0.005 * H], scale: [k[0], k[1], 1] }))
      for (let i = 0; i < 18; i++) {
        const a = (i / 18) * Math.PI * 2
        torsoPlain.push(P.sphere(0.03 * H * c, plateColor, { at: [Math.cos(a) * rimR * k[0] * 1.03, C[1] + Math.sin(a) * rimR * k[1] * 1.03, -0.025 * H], rot: [0, 0, a], scale: [0.7, 1, 0.75] }, 12))
      }
      if (!look.outfit) {
        torso.push(P.sphere(0.13 * H, look.light, { at: [0, 0.31 * H, 0.1 * H * round[2]], scale: [1.05 * c, 1.25, 0.55] }))
        // (The tummy plate's two seams.)
        for (const dy of [0.05, -0.05]) {
          // (Each seam runs round the tummy plate's surface at its height; the back half is hidden in the body.)
          const w = Math.sqrt(1 - (dy / 0.1625) ** 2) * 0.13 * H
          torsoPlain.push(P.torus(w, 0.005 * H, look.ear ?? look.dark, { at: [0, (0.31 + dy) * H, 0.1 * H * round[2]], rot: [Math.PI / 2, 0, 0], scale: [1.05 * c * 1.01, 0.55 * 1.04, 1] }))
        }
      }
    }
    if (look.species === 'bear' && !look.plainChest) {
      // The sun bear's cream crescent on the chest: a "U" under the chin.
      const y = 0.445 * H
      const z = Math.sqrt(Math.max(0, (0.155 * H) ** 2 - (y - 0.39 * H) ** 2)) * round[2]
      torso.push(P.torus(0.07 * H * c, 0.026 * H, look.light, { at: [0, y + 0.03 * H, z - 0.008 * H], rot: [-0.45, 0, Math.PI], scale: [1.15, 1, 1] }, Math.PI))
    }
  }

  // ---- Clothes ----
  const o = look.outfit
  // Keep the calf and tiger outfits on separate meshes, including the sleeves.
  const outfit: { torso: Parts; torsoPlain: Parts; arm: typeof arm } = (calf || tiger) && o
    ? { torso: [], torsoPlain: [], arm: { L: [], R: [] } }
    : { torso, torsoPlain, arm }
  const fittedTop = ((panda || tiger || calf) && (o?.kind === 'tee' || o?.kind === 'shirt')) || (calf && (o?.kind === 'polo' || o?.kind === 'blouse'))
  // Hens wear a separate top at assembly. The pelican, hornbill, otter and sculpted gecko dress in their own builders.
  if (o && !hen && !pelican && !otter && !lizard && look.species !== 'hornbill') {
    const { torso, torsoPlain } = outfit
    if (penguin) torso.push(frustum(0.3 * H, 0.335 * H, 0.18 * H, o.color, { at: [0, 0.43 * H, 0] }))
    else {
      const long = o.kind === 'shirt'
      if (fittedTop) torso.push(roundTop(o.color, H, round))
      else torso.push(P.capsule(0.163 * H, (long ? 0.1 : 0.06) * H, o.color, { at: [0, (long ? 0.35 : 0.37) * H, 0], scale: round }))
      if (tiger && o.kind === 'dress') torso.push(...tigerSkirt(o.color, H, round))
      else if (o.kind === 'dress') torso.push(frustum(0.15 * H, 0.235 * H, 0.17 * H, o.color, { at: [0, 0.235 * H, 0], scale: round }))
      if (o.shorts) torso.push(frustum(0.16 * H, 0.168 * H, 0.09 * H, o.shorts, { at: [0, 0.205 * H, 0], scale: round }))
      if (o.kind === 'polo') {
        for (const s of [-1, 1]) torso.push(P.box(0.08 * H, 0.012 * H, 0.06 * H, o.color, { at: [s * 0.045 * H, 0.535 * H, 0.1 * H], rot: [0.5, 0, s * -0.4] }))
        torsoPlain.push(...[0.47, 0.42].map((y) => P.sphere(0.009 * H, WHITE, { at: [0, y * H, (fittedTop ? topRadius(y) : 0.162) * H * round[2]] })))
      }
      if (o.kind === 'blouse' && o.lace) {
        // A collar of lace roses round the neck (each a flat pink round with a pale heart), fine pleats down the front,
        // and a little flared hem with a pink edge.
        for (let i = 0; i < 11; i++) {
          const a = -1.5 + (i / 10) * 3
          const n: V3 = [Math.sin(a) * 0.9, 0.44, Math.cos(a) * 0.9]
          const at: V3 = [Math.sin(a) * 0.152 * H * round[0], (0.476 + Math.abs(a) * 0.024) * H, Math.cos(a) * 0.152 * H * round[2]]
          torso.push(P.sphere(0.031 * H, o.lace, { at, rot: [-0.5, a, 0], scale: [1, 0.9, 0.38] }, 14))
          torsoPlain.push(P.sphere(0.012 * H, '#FFD9E6', { at: [at[0] + n[0] * 0.009 * H, at[1] + n[1] * 0.009 * H, at[2] + n[2] * 0.009 * H], rot: [-0.5, a, 0], scale: [1, 0.9, 0.5] }, 10))
        }
        torsoPlain.push(...[-0.09, -0.06, -0.03, 0, 0.03, 0.06, 0.09].map((x) => P.capsule(0.004 * H, 0.11 * H, '#EBD3DE', { at: [x * H, 0.385 * H, Math.sqrt(0.1645 ** 2 - x * x) * H * round[2]], rot: [0, Math.asin(x / 0.1645), 0] })))
        torso.push(frustum(0.16 * H, 0.184 * H, 0.07 * H, o.color, { at: [0, 0.283 * H, 0], scale: round }))
        torso.push(P.torus(0.183 * H, 0.008 * H, o.lace, { at: [0, 0.25 * H, 0], rot: [Math.PI / 2, 0, 0], scale: [round[0], round[2], 1] }))
      } else if (o.kind === 'blouse') {
        torso.push(P.torus((fittedTop ? 0.1 : 0.075) * H, 0.016 * H, '#FFFFFF', { at: [0, 0.525 * H, (fittedTop ? 0.02 : 0.04) * H * round[2]], rot: [Math.PI / 2 - (fittedTop ? 0.2 : 0.35), 0, 0] }))
        for (const y of [0.46, 0.4]) {
          // The top button follows the blouse's rounded shoulder above the straight section.
          const z = fittedTop ? topRadius(y) : shelled ? Math.sqrt(0.163 ** 2 - (y - 0.4) ** 2) : 0.163
          torsoPlain.push(P.sphere(0.009 * H, '#FFE7A8', { at: [0, y * H, z * H * round[2]] }))
        }
      }
      if (o.kind === 'shirt' && o.print) {
        // A party shirt: an open camp collar, white buttons, and big flowers with leaves all round it.
        for (const s of [-1, 1]) torso.push(P.box(0.085 * H, 0.012 * H, 0.07 * H, o.color, { at: [s * 0.05 * H, 0.53 * H, 0.1 * H], rot: [0.55, 0, s * -0.45] }))
        torsoPlain.push(...[0.44, 0.37, 0.3].map((y) => P.sphere(0.009 * H, WHITE, { at: [0, y * H, 0.165 * H * round[2]] })))
        const r = 0.165 * H
        const spots = [[-0.6, 0.47], [0.62, 0.46], [-0.2, 0.38], [0.3, 0.33], [1.05, 0.38], [-1.1, 0.36], [-0.55, 0.28], [0.75, 0.26], [1.6, 0.46], [-1.7, 0.44], [2.3, 0.36], [-2.4, 0.33], [3.1, 0.42], [2.8, 0.27], [-2.9, 0.26]]
        spots.forEach(([a, y], i) => {
          flower(torsoPlain, [Math.sin(a) * r * round[0], y * H, Math.cos(a) * r * round[2]], [0, a, 0], 0.032 * H, o.print![i % o.print!.length], i)
        })
      } else if ((calf || tiger) && o.kind === 'shirt') {
        // Follow the taper of the shirt up to the shoulders.
        for (const [y, z] of [[0.453, 0.151], [0.38, 0.162], [0.307, 0.166]]) {
          torsoPlain.push(P.sphere(0.011 * H, '#E8B85C', { at: [0, y * H, z * H * round[2]] }))
        }
        torso.push(P.rbox(0.054 * H, 0.052 * H, 0.012 * H, 0.006 * H, o.color, { at: [0.07 * H * c, 0.417 * H, 0.144 * H * round[2]], rot: [-0.16, 0.45, 0] }))
      } else if (o.kind === 'shirt') {
        torsoPlain.push(...[0.47, 0.4, 0.33, 0.26].map((y) => P.sphere(0.011 * H, '#E8B85C', { at: [0, y * H, 0.164 * H * round[2]] })))
        torso.push(P.box(0.06 * H, 0.06 * H, 0.01 * H, o.color, { at: [0.07 * H, 0.44 * H, 0.15 * H], rot: [0, 0.45, 0] }))
      }
    }
  }

  // ---- Arms (flippers, wings), each on its own shoulder pivot ----
  for (const [side, s] of [['L', -1], ['R', 1]] as const) {
    const parts = arm[side]
    if (penguin) {
      parts.push(P.capsule(0.07 * H, 0.14 * H, look.fur, { at: [s * 0.015 * H, -0.12 * H, 0], rot: [0, 0, s * 0.3], scale: [0.45, 1, 1] }))
      if (o) parts.push(P.sphere(0.06 * H, o.color, { at: [s * 0.0, -0.02 * H, 0], scale: [0.8, 1, 1] }))
    } else if (tern) {
      // Long pointed wings folded along the body, the tips crossing behind it: they hang from the shoulder, so a
      // wave or a cheer spreads them out.
      parts.push(P.sphere(0.1 * H, look.fur, { at: [s * 0.025 * H, -0.12 * H, -0.03 * H], rot: [0.35, 0, s * 0.1], scale: [0.34, 1.6, 0.85] }))
      parts.push(P.sphere(0.06 * H, WING_TIP, { at: [s * 0.035 * H, -0.25 * H, -0.08 * H], rot: [0.45, 0, s * 0.1], scale: [0.36, 1.7, 0.7] }))
    } else if (pelican) {
      parts.push(...pelicanWing(look, s))
    } else if (look.species === 'hornbill') {
      parts.push(...hornbillWing(look, s))
    } else if (otter) {
      parts.push(...otterArm(look, s))
    } else if (lizard) {
      const a = geckoArm(look, s)
      parts.push(...a.outlined)
      armPlain[side].push(...a.plain)
    } else if (shelled) {
      // (tortoise.ts: a flipper in one skin; the sleeve is the rig's own.)
      const a = tortoiseArm(look, s)
      parts.push(...a.outlined)
      armPlain[side].push(...a.plain)
      if (o) parts.push(P.sphere(0.068 * H, o.color, { at: [s * 0.004 * H, -0.015 * H, 0] }))
      if (o?.lace) parts.push(P.torus(0.054 * H, 0.01 * H, o.lace, { at: [s * 0.021 * H, -0.062 * H, 0], rot: [Math.PI / 2, s * 0.35, 0] }))
      if (o?.print) flower(parts, [s * 0.035 * H, -0.01 * H, 0.058 * H], [0, s * 0.55, 0], 0.024 * H, o.print[side === 'L' ? 1 : 0], 0)
    } else if (hen) {
      parts.push(...henWing(look, s))
    } else {
      if (dragon) parts.push(...dragonArm(look, s))
      else if (calf) parts.push(...calfArm(look, s))
      else if (tiger) parts.push(...tigerArm(look, s))
      else if (panda) parts.push(pandaArm(look, s))
      else if (puppy) parts.push(puppyArm(look, s))
      else if (pony) parts.push(...ponyArm(look, s))
      else {
        const armColor = look.species === 'panda' ? look.dark : look.fur
        const hand = look.sculpted ? (look.paws ?? FOX_SOCK) : darkPaws ? look.dark : look.species === 'fox' || look.species === 'puppy' || look.species === 'monkey' || polar ? look.light : look.fur
        parts.push(P.capsule(0.052 * H, 0.09 * H, armColor, { at: [s * 0.025 * H, -0.075 * H, 0], rot: [0, 0, s * 0.35] }))
        parts.push(P.sphere(0.054 * H, hand, { at: [s * 0.05 * H, -0.14 * H, 0.005 * H] }))
      }
      const sleeve = outfit.arm[side]
      if (fittedTop) sleeve.push(roundSleeve(o.color, H, s))
      else if (o) sleeve.push(P.sphere(0.068 * H, o.color, { at: [s * 0.004 * H, -0.015 * H, 0] }))
      // (The lace blouse's short sleeves have a pink edge.)
      if (o?.lace) sleeve.push(P.torus(0.054 * H, 0.01 * H, o.lace, { at: [s * 0.021 * H, -0.062 * H, 0], rot: [Math.PI / 2, s * 0.35, 0] }))
      if (o?.print) flower(sleeve, [s * 0.035 * H, -0.01 * H, 0.058 * H], [0, s * 0.55, 0], 0.024 * H, o.print[side === 'L' ? 1 : 0], 0)
    }
  }

  // ---- The face: eyes (painted ones go on once the face is built), blush, a smile (or a big open happy mouth) ----
  for (const s of [-1, 1]) {
    const x = s * eyeX
    // Heavy lids have two little smile creases at the outer corner.
    const crease = 0.27 * R
    if (look.extras?.includes('lids')) for (const k of [-1, 1]) headPlain.push(P.capsule(0.011 * R, 0.08 * R, INK, { at: on(x + s * crease, eyeY + k * 0.055 * R, lift + 0.005 * R), rot: [0, turnTo(x + s * crease)[1], s * (Math.PI / 2 + k * 0.55)] }))
    const blushY = look.species === 'unicorn' ? -0.08 * R : -0.2 * R
    if (!otter && !pelican && !hen && !pony && !panda && !tiger && !dragon && look.species !== 'hornbill' && look.species !== 'raccoon' && !look.sculpted && look.blush !== false) headPlain.push(P.sphere(0.12 * R, look.species === 'moose' ? '#B77865' : BLUSH, { at: on(s * 0.58 * R, blushY, lift * 0.6 - 0.02 * R), rot: turnTo(s * 0.58 * R), scale: [1.25, 0.65, 0.3] }))
  }
  const mouthPoint = (y: number, z?: number): V3 => (z === undefined ? on(0, y, 0.005 * R) : [0, headY + y, z])
  /** The resting mouth, built around the origin (its group sits at `mouthAt`). */
  let standard = false
  const mouth = (at: V3) => {
    standard = look.smile !== 'teeth'
    mouthAt = at
    if (look.smile === 'teeth') {
      // A wide smile with a row of top teeth: round shapes sunk into the muzzle, so only their fronts show and the
      // smile hugs the face from every side.
      rest.push(P.sphere(0.2 * R, MOUTH, { at: [0, -0.02 * R, -0.1 * R], scale: [1.2, 0.6, 0.7] }, 20))
      rest.push(P.sphere(0.17 * R, WHITE, { at: [0, 0.035 * R, -0.07 * R], scale: [1.2, 0.3, 0.7] }, 20))
      rest.push(P.sphere(0.08 * R, TONGUE, { at: [0, -0.08 * R, -0.03 * R], scale: [1.6, 0.5, 0.8] }))
    } else if (look.open) {
      rest.push(P.sphere(0.2 * R, MOUTH, { scale: [1.15, 0.72, 0.35] }))
      rest.push(P.sphere(0.1 * R, TONGUE, { at: [0, -0.07 * R, 0.03 * R], scale: [1.3, 0.6, 0.5] }))
    } else rest.push(P.torus(0.075 * R, 0.017 * R, MOUTH, { rot: [0, 0, Math.PI] }, Math.PI))
  }

  // ---- What makes each animal itself ----
  switch (look.species) {
    case 'unicorn': {
      const mane = look.mane ?? [look.fur]
      const m = (i: number) => mane[i % mane.length]
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0] }, 26))
      head.push(P.sphere(0.52 * R, look.light, { at: [0, headY - 0.36 * R, 0.6 * R], scale: [1.05, 0.66, 0.6] }))
      headPlain.push(...[-1, 1].map((s) => P.sphere(0.032 * R, INK, { at: [s * 0.16 * R, headY - 0.27 * R, 0.91 * R], scale: [1, 0.7, 0.6] })))
      mouth(mouthPoint(-0.47 * R, 0.86 * R))
      for (const s of [-1, 1]) {
        head.push(P.cone(0.24 * R, 0.7 * R, look.fur, { at: [s * 0.62 * R, headY + 0.92 * R, 0.0 * R], rot: [-0.1, 0, -s * 0.42] }))
        headPlain.push(P.cone(0.13 * R, 0.44 * R, look.ear ?? look.light, { at: [s * 0.6 * R, headY + 0.87 * R, 0.1 * R], rot: [-0.1, 0, -s * 0.42] }))
      }
      // The horn (gold, with a spiral of rings), the hair cap, the forelock, locks down the back and sides.
      head.push(P.cone(0.15 * R, 0.78 * R, '#FFC83D', { at: [0, headY + 1.12 * R, 0.25 * R], rot: [0.28, 0, 0] }))
      headPlain.push(...[0, 1, 2].map((i) => P.torus(0.12 * R - i * 0.03 * R, 0.022 * R, '#E8A92A', { at: [0, headY + (0.86 + i * 0.17) * R, (0.18 + i * 0.05) * R], rot: [Math.PI / 2 + 0.28, 0, 0] })))
      head.push(P.sphere(0.88 * R, m(0), { at: [0, headY + 0.42 * R, -0.12 * R], scale: [1.05, 0.62, 1.0] }))
      head.push(P.sphere(0.32 * R, m(0), { at: [-0.32 * R, headY + 0.62 * R, 0.62 * R] }), P.sphere(0.27 * R, m(1), { at: [0.02 * R, headY + 0.72 * R, 0.6 * R] }))
      const back = look.hair === 'short' ? 2 : look.hair === 'long' ? 5 : 3
      const sides = look.hair === 'short' ? 0 : look.hair === 'long' ? 5 : 2
      for (let i = 0; i < back; i++) locks.push(P.sphere((0.42 - i * 0.03) * R, m(i + 1), { at: [0.05 * R * (i % 2), headY + (0.15 - i * 0.36) * R, -0.82 * R + i * 0.04 * R] }))
      // Locks down the sides, framing the face (to the shoulders, or down past them for long hair).
      for (const s of [-1, 1]) for (let i = 0; i < sides; i++) locks.push(P.sphere((0.34 - i * 0.02) * R, m(i + (s < 0 ? 2 : 3)), { at: [s * (0.86 + i * 0.03) * R, headY + (0.05 - i * 0.34) * R, (-0.2 - i * 0.04) * R] }))
      const chain: [number, number, number][] = [
        [0.27, -0.16, 0.07],
        [0.23, -0.23, 0.075],
        [0.17, -0.29, 0.075],
        [0.11, -0.31, 0.068],
        [0.06, -0.27, 0.058],
      ]
      chain.forEach(([y, z, r], i) => tail.push(P.sphere(r * H, m(i), { at: [0, y * H, z * H] })))
      break
    }
    case 'tiger': {
      const face = tigerHead(look, f)
      head.push(...face.head)
      headPlain.push(...face.detail)
      rest.push(...face.rest)
      mouthAt = face.mouth
      break
    }
    case 'dragon': {
      const face = dragonHead(look, f)
      head.push(...face.head)
      headPlain.push(...face.detail)
      mouthAt = face.mouth
      break
    }
    case 'panda': {
      if (panda) {
        const face = pandaHead(look, f, eye)
        head.push(...face.head)
        headPlain.push(...face.detail)
        rest.push(...face.rest)
        mouthAt = face.mouth
        standard = true
        break
      }
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0] }, 26))
      for (const s of [-1, 1]) {
        head.push(P.sphere(0.27 * R, look.dark, { at: [s * 0.7 * R, headY + 0.7 * R, -0.12 * R] }))
        headPlain.push(P.sphere(0.15 * R, look.ear ?? '#FFB3C7', { at: [s * 0.68 * R, headY + 0.68 * R, 0.08 * R], scale: [1, 1, 0.4] }))
        // The patches round the eyes: round eyes sit low and toward the nose in big dark ovals, leaning out (the
        // reference panda's; EyeProps.patch sizes them).
        if (roundEyes) head.push(P.sphere(eyeSize * EYE.scale * roundEyes.height * 1.42 * roundEyes.patch, look.dark, { at: on(s * (eyeX + 0.02 * R), eyeY + 0.005 * R, -0.07 * R), rot: [0, Math.asin(s * eyeX / R), s * 0.5], scale: [0.92, 1.12, 0.36] }))
        else head.push(P.sphere(0.3 * R, '#62566A', { at: on(s * eyeX, eyeY - 0.03 * R, -0.12 * R), rot: [0, Math.asin(s * eyeX / R), s * 0.45], scale: [0.85, 1.12, 0.4] }))
      }
      head.push(P.sphere(0.42 * R, look.light, { at: [0, headY - 0.33 * R, 0.62 * R], scale: [1.1, 0.72, 0.7] }))
      head.push(P.sphere(0.1 * R, look.dark, { at: [0, headY - 0.17 * R, 0.96 * R], scale: [1.3, 0.8, 0.8] }))
      mouth(mouthPoint(-0.47 * R, 0.86 * R))
      head.push(P.sphere(0.16 * R, look.fur, { at: [0.05 * R, headY + 0.96 * R, 0.1 * R], scale: [1.4, 0.7, 1] }))
      break
    }
    case 'elephant': {
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [1.08, 1, 1] }, 26))
      // Big round ears like fans, pink inside, facing a little forward.
      for (const s of [-1, 1]) {
        head.push(P.sphere(0.62 * R, look.fur, { at: [s * 1.02 * R, headY + 0.08 * R, -0.12 * R], rot: [0, s * 0.45, -s * 0.15], scale: [1, 1.12, 0.26] }))
        headPlain.push(P.sphere(0.46 * R, look.ear ?? look.dark, { at: [s * 1.07 * R, headY + 0.06 * R, -0.03 * R], rot: [0, s * 0.45, -s * 0.15], scale: [1, 1.1, 0.2] }))
      }
      // The trunk: down from the middle of the face, curling up at the tip, with a smile peeking out either side.
      const trunk: [number, number, number][] = [
        [-0.15, 0.88, 0.24],
        [-0.32, 0.98, 0.21],
        [-0.48, 1.05, 0.19],
        [-0.62, 1.14, 0.17],
        [-0.7, 1.27, 0.155],
        [-0.7, 1.4, 0.145],
        [-0.62, 1.5, 0.14],
      ]
      for (const [y, z, r] of trunk) head.push(P.sphere(r * R, look.fur, { at: [0, headY + y * R, z * R] }))
      headPlain.push(P.torus(0.09 * R, 0.035 * R, look.dark, { at: [0, headY - 0.55 * R, 1.56 * R], rot: [-0.9, 0, 0] }))
      mouthAt = on(0, -0.36 * R, 0.01 * R)
      rest.push(P.torus(0.24 * R, 0.022 * R, MOUTH, { rot: [0, 0, Math.PI] }, Math.PI))
      head.push(...[-0.14, 0.04, 0.2].map((x, i) => P.sphere((0.15 - i * 0.02) * R, look.dark, { at: [x * R, headY + (0.95 - i * 0.04) * R, 0.15 * R], scale: [0.8, 1.2, 0.8] })))
      // (The tail leans down and back from its root on the bottom to the tuft, so the two meet.)
      tail.push(P.capsule(0.018 * H, 0.12 * H, look.fur, { at: [0, 0.2 * H, -0.19 * H * round[2]], rot: [0.5, 0, 0] }))
      tail.push(P.sphere(0.035 * H, look.dark, { at: [0, 0.13 * H, -0.24 * H * round[2]], scale: [1, 1.4, 1] }))
      tailRoot = [0, 0.26 * H, -0.17 * H * round[2]]
      break
    }
    case 'puppy': {
      if (puppy) {
        const face = puppyHead(look, f)
        head.push(...face.head)
        headPlain.push(...face.detail)
        rest.push(...face.rest)
        mouthAt = face.mouth
        standard = true
        break
      }
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [1.08, 1, 1] }, 26))
      head.push(P.sphere(0.44 * R, look.light, { at: [0, headY - 0.36 * R, 0.66 * R], scale: [1.15, 0.72, 0.75] }))
      head.push(P.sphere(0.14 * R, look.dark, { at: [0, headY - 0.18 * R, 1.0 * R], scale: [1.35, 0.9, 0.8] }))
      mouth(mouthPoint(-0.52 * R, 0.92 * R))
      // Long floppy ears down the sides of the head, a shade darker, and a little tuft on top.
      for (const s of [-1, 1]) head.push(P.sphere(0.38 * R, look.ear ?? look.fur, { at: [s * 0.94 * R, headY - 0.02 * R, -0.04 * R], rot: [0, 0, s * 0.22], scale: [0.58, 1.38, 0.55] }))
      head.push(...[-0.12, 0.1].map((x, i) => P.sphere((0.2 - i * 0.03) * R, look.fur, { at: [x * R, headY + (0.94 - i * 0.04) * R, 0.2 * R], scale: [0.8, 1.2, 0.8] })))
      // A feathery tail that curls up (it wags from its root).
      tailRoot = [0, 0.24 * H, -0.15 * H * round[2]]
      tail.push(P.sphere(0.05 * H, look.fur, { at: [0, 0.3 * H, -0.2 * H * round[2]], rot: [-0.7, 0, 0], scale: [0.8, 1.7, 0.8] }))
      tail.push(P.sphere(0.04 * H, look.light, { at: [0, 0.38 * H, -0.24 * H * round[2]] }))
      break
    }
    case 'pony': {
      // (pony.ts: the head with its muzzle and cupped ears, the swept mane and the mouth.)
      const face = ponyHead(look, f)
      head.push(...face.head)
      headPlain.push(...face.detail)
      locks.push(...face.mane)
      rest.push(...face.rest)
      standard = true
      mouthAt = face.mouth
      break
    }
    case 'monkey': {
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0] }, 26))
      // A big cream heart-shaped face (the eyes sit on it, like a penguin's mask): two rounds over the eyes, meeting in
      // a point on the forehead, and a wide round muzzle with nostrils.
      // (Round eyes are bigger: the two rounds grow wider round them.)
      const maskR = roundEyes ? 0.53 * R : 0.46 * R
      for (const s of [-1, 1]) head.push(P.sphere(maskR, look.light, { at: [s * (roundEyes ? 0.31 : 0.3) * R, headY + 0.07 * R, 0.6 * R], scale: [1, 1.08, 0.78] }))
      // (And fill in between them below the forehead's point, so no stripe of fur runs down between the eyes.)
      if (roundEyes) head.push(P.sphere(0.28 * R, look.light, { at: [0, headY - 0.08 * R, 0.9 * R], scale: [1.3, 1, 0.5] }))
      // (And up to the brows, so the fur's point on the forehead stops above the eyes, the reference monkey's.)
      if (roundEyes) head.push(P.sphere(0.2 * R, look.light, { at: [0, headY + 0.2 * R, 0.92 * R], scale: [1.5, 1, 0.4] }))
      head.push(P.sphere(0.52 * R, look.light, { at: [0, headY - 0.36 * R, 0.62 * R], scale: [1.25, 0.8, 0.8] }))
      headPlain.push(...[-1, 1].map((s) => P.sphere(0.04 * R, INK, { at: [s * 0.1 * R, headY - 0.2 * R, 1.03 * R], scale: [1, 0.75, 0.6] })))
      mouth(mouthPoint(-0.52 * R, 1.0 * R))
      // Big round ears low on the sides (cream inside), and a little swirl of fur on top.
      for (const s of [-1, 1]) {
        head.push(P.sphere(0.36 * R, look.fur, { at: [s * 1.02 * R, headY - 0.02 * R, -0.02 * R], scale: [0.36, 1, 1] }))
        headPlain.push(P.sphere(0.24 * R, look.ear ?? look.light, { at: [s * 1.09 * R, headY - 0.02 * R, 0.02 * R], scale: [0.3, 1, 1] }))
      }
      head.push(P.cone(0.13 * R, 0.36 * R, look.fur, { at: [0.05 * R, headY + 1.02 * R, 0.12 * R], rot: [0.2, 0, -0.5] }))
      // A long tail that curls up behind (it wags from its root).
      tailRoot = [0, 0.2 * H, -0.15 * H * round[2]]
      const curl: [number, number, number][] = [
        [0.2, -0.13, 0.034],
        [0.17, -0.22, 0.032],
        [0.16, -0.3, 0.03],
        [0.2, -0.37, 0.029],
        [0.28, -0.41, 0.028],
        [0.37, -0.4, 0.027],
        [0.43, -0.35, 0.026],
        [0.44, -0.29, 0.026],
        [0.4, -0.26, 0.026],
      ]
      // One smooth tapering tube along the curl (capsules from point to point, so there are no beads), a tuft at the tip.
      for (let i = 0; i < curl.length - 1; i++) {
        const [y0, z0, r0] = curl[i]
        const [y1, z1] = curl[i + 1]
        const len = Math.hypot(y1 - y0, z1 - z0) * H
        tail.push(P.capsule(r0 * H, len, look.fur, { at: [0, ((y0 + y1) / 2) * H, ((z0 + z1) / 2) * H], rot: [Math.atan2(z1 - z0, y1 - y0), 0, 0] }))
      }
      break
    }
    case 'fox': {
      if (look.sculpted) {
        const face = foxHead(look, f)
        head.push(...face.main)
        headPlain.push(...face.plain)
        mouth(face.mouth)
        // Without a hairdo (Gan, Ken), the same little tuft of fur on top as the plain fox, between the ears.
        if (!look.hairdo) head.push(...[-0.2, 0.05, 0.28].map((x, i) => P.sphere((0.24 - i * 0.03) * R, look.fur, { at: [x * R, headY + (0.82 - i * 0.06) * R, 0.48 * R] })))
        tailRoot = [0.02 * H, 0.25 * H, -0.12 * H]
        tail.push(foxTail(look, tailRoot))
        break
      }
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [1.1, 1, 1] }, 26))
      for (const s of [-1, 1]) {
        head.push(P.cone(0.36 * R, 0.98 * R, look.fur, { at: [s * 0.58 * R, headY + 0.95 * R, -0.08 * R], rot: [-0.1, 0, -s * 0.38] }))
        headPlain.push(P.cone(0.2 * R, 0.6 * R, look.ear ?? look.light, { at: [s * 0.56 * R, headY + 0.88 * R, 0.06 * R], rot: [-0.1, 0, -s * 0.38] }))
        head.push(P.sphere(0.34 * R, look.light, { at: [s * 0.52 * R, headY - 0.42 * R, 0.55 * R] }))
      }
      head.push(P.sphere(0.3 * R, look.light, { at: [0, headY - 0.36 * R, 0.8 * R], scale: [1.1, 0.8, 0.8] }))
      head.push(P.sphere(0.08 * R, look.dark, { at: [0, headY - 0.22 * R, 1.03 * R], scale: [1.3, 0.85, 0.9] }))
      mouth(mouthPoint(-0.48 * R, 1.0 * R))
      if (!look.hairdo) head.push(...[-0.2, 0.05, 0.28].map((x, i) => P.sphere((0.24 - i * 0.03) * R, look.fur, { at: [x * R, headY + (0.82 - i * 0.06) * R, 0.48 * R] })))
      tail.push(P.sphere(0.13 * H, look.fur, { at: [0.05 * H, 0.27 * H, -0.2 * H], rot: [-0.6, 0, 0.25], scale: [0.78, 1.38, 0.78] }))
      tail.push(P.sphere(0.085 * H, look.light, { at: [0.09 * H, 0.42 * H, -0.29 * H] }))
      break
    }
    case 'buffalo': {
      if (calf) {
        const face = calfHead(look, f, hatted)
        head.push(...face.head)
        if (look.smile) mouth(face.mouth)
        else {
          mouthAt = face.mouth
          rest.push(...face.smile)
          standard = true
        }
        break
      }
      const face = buffaloHead(look, f)
      head.push(...face.main)
      headPlain.push(...face.plain)
      mouth(face.mouth)
      if (!look.hairdo) head.push(...[-0.15, 0.12].map((x) => P.sphere(0.25 * R, '#7A86B0', { at: [x * R, headY + 0.82 * R, 0.3 * R], scale: [1.2, 0.7, 1] })))
      if (look.extras?.includes('pigtails')) {
        for (const s of [-1, 1]) {
          head.push(P.capsule(0.16 * R, 0.5 * R, '#7A86B0', { at: [s * 1.12 * R, headY - 0.52 * R, -0.02 * R], rot: [0, 0, s * 0.45] }))
          head.push(P.sphere(0.13 * R, '#7A86B0', { at: [s * 1.36 * R, headY - 0.98 * R, 0.02 * R] }))
          head.push(P.cone(0.13 * R, 0.26 * R, '#FF6FAE', { at: [s * 1.12 * R, headY - 0.2 * R, 0.04 * R], rot: [0, 0, s * Math.PI / 2] }))
          head.push(P.cone(0.13 * R, 0.26 * R, '#FF6FAE', { at: [s * 0.9 * R, headY - 0.2 * R, 0.04 * R], rot: [0, 0, -s * Math.PI / 2] }))
        }
      }
      // (The tail leans down and back from its root on the back to the tuft, so the two meet.)
      tail.push(P.capsule(0.02 * H, 0.14 * H, look.fur, { at: [0, 0.18 * H, -0.19 * H], rot: [0.6, 0, 0] }))
      tailRoot = [0, 0.26 * H, -0.15 * H]
      tail.push(P.sphere(0.04 * H, look.dark, { at: [0, 0.1 * H, -0.25 * H], scale: [1, 1.3, 1] }))
      break
    }
    case 'penguin': {
      const top = look.cap ?? look.fur
      head.push(P.sphere(R, top, { at: [0, headY, 0] }, 26))
      // An emperor's gold patches, on the sides of the head behind the face.
      if (look.ear) for (const s of [-1, 1]) head.push(P.sphere(0.3 * R, look.ear, { at: [s * 0.8 * R, headY - 0.3 * R, 0.22 * R], rot: [0, s * 0.6, s * -0.3], scale: [0.55, 1.15, 0.9] }))
      // A big heart-shaped cream face (two overlapping ovals), dark only over the top and the sides (an Adélie's
      // stays dark all over, with white rings round the eyes).
      const mask = look.extras?.includes('eye-ring') ? top : look.light
      for (const s of [-1, 1]) head.push(P.sphere(0.62 * R, mask, { at: [s * 0.28 * R, headY - 0.16 * R, 0.48 * R], scale: [1, 1.02, 0.95] }))
      // Adélie's thin white rings sit on the two mask ovals, which slope away in both directions.
      if (look.extras?.includes('eye-ring')) {
        const dx = (eyeX / R - 0.28) / 0.62
        const dy = (eyeY / R + 0.16) / (0.62 * 1.02)
        const dz = Math.sqrt(Math.max(0, 1 - dx * dx - dy * dy))
        const z = (0.48 + 0.62 * 0.95 * dz - 0.043) * R
        for (const s of [-1, 1]) headPlain.push(P.sphere(eyeSize * 1.12, WHITE, { at: [s * eyeX, headY + eyeY, z], rot: [-Math.atan2(dy, dz), s * Math.atan2(dx, dz), 0], scale: [0.95, 1.03, 0.26] }, 28))
      }
      // Talking happens just under the beak.
      mouthAt = [0, headY - (look.open ? 0.25 : 0.33) * R, (look.open ? 1.08 : 1.04) * R]
      if (look.open) {
        head.push(P.cone(0.2 * R, 0.4 * R, look.dark, { at: [0, headY - 0.14 * R, 1.13 * R], rot: [Math.PI / 2, 0, 0], scale: [1.5, 1, 0.65] }))
        head.push(P.cone(0.14 * R, 0.26 * R, look.dark, { at: [0, headY - 0.33 * R, 1.06 * R], rot: [Math.PI / 2 + 0.4, 0, 0], scale: [1.4, 1, 0.6] }))
        rest.push(P.sphere(0.11 * R, MOUTH, { scale: [1.5, 0.6, 0.5] }))
      } else head.push(P.cone(0.18 * R, 0.36 * R, look.dark, { at: [0, headY - 0.2 * R, 1.12 * R], rot: [Math.PI / 2, 0, 0], scale: [1.45, 1, 0.65] }))
      if (look.extras?.includes('tuft')) head.push(...[-0.15, 0.05, 0.24].map((x, i) => P.sphere(0.17 * R, top, { at: [x * R, headY + (1.0 + (i % 2) * 0.1) * R, 0.0], rot: [0, 0, -x * 2.5], scale: [0.7, 1.5, 0.7] })))
      if (!look.extras?.includes('tuft')) head.push(P.sphere(0.18 * R, top, { at: [0.05 * R, headY + 0.93 * R, 0.1 * R], scale: [1.3, 0.6, 1] }))
      break
    }
    case 'tortoise': {
      if (shelled) {
        // (tortoise.ts: the wide low head on its neck, the smile, the scales and the pointed tail.)
        const face = tortoiseHead(look, f)
        head.push(...face.outlined)
        headPlain.push(...face.plain)
        mouthAt = face.mouth
        rest.push(face.smile)
        standard = true
        tailRoot = [TORTOISE_TAIL[0] * H, TORTOISE_TAIL[1] * H, TORTOISE_TAIL[2] * H * round[2]]
        tail.push(tortoiseTail(look, tailRoot))
        break
      }
      // A round, slightly long head with a cream chin and snout, two nostrils, no ears; three soft darker spots on top
      // (a tortoise's head plates), and a little rounded tail.
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [1, 0.96, 1.04] }, 26))
      head.push(P.sphere(0.5 * R, look.light, { at: [0, headY - 0.36 * R, 0.6 * R], scale: [1.2, 0.68, 0.72] }))
      headPlain.push(...[-1, 1].map((s) => P.sphere(0.035 * R, INK, { at: [s * 0.13 * R, headY - 0.17 * R, 1.02 * R], scale: [1, 0.8, 0.6] })))
      const spot = new Color(look.fur).multiplyScalar(0.82).getStyle()
      // (Not under hair: a bun or a hairdo covers the top of the head.)
      if (!look.hairdo && !look.extras?.includes('bun')) for (const [x, y, z, r] of [[0, 0.8, 0.6, 0.2], [-0.4, 0.62, 0.68, 0.14], [0.4, 0.62, 0.68, 0.14], [0, 0.5, 0.86, 0.11], [0, 0.72, -0.7, 0.2], [-0.5, 0.4, -0.76, 0.15], [0.5, 0.4, -0.76, 0.15], [-0.75, 0.62, 0, 0.14], [0.75, 0.62, 0, 0.14]] as const) {
        const n = new Vector3(x, y, z).normalize()
        const e = new Euler().setFromQuaternion(new Quaternion().setFromUnitVectors(new Vector3(0, 0, 1), n))
        headPlain.push(P.sphere(r * R, spot, { at: [n.x * R * 0.99, headY + n.y * R * 0.95, n.z * R * 1.03], rot: [e.x, e.y, e.z], scale: [1.15, 0.9, 0.22] }, 14))
      }
      mouth(mouthPoint(-0.44 * R, 0.92 * R))
      tailRoot = [0, 0.16 * H, -0.2 * H * round[2]]
      tail.push(P.sphere(0.034 * H, look.fur, { at: [0, 0.15 * H, -0.225 * H * round[2]], rot: [-0.6, 0, 0], scale: [0.8, 0.8, 1.7] }, 12))
      break
    }
    case 'bear': {
      // Small round ears on top, a big cream muzzle with a dark round nose (a sun bear's honey-colored face), a stubby tail.
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [1.08, 1, 1] }, 26))
      for (const s of [-1, 1]) {
        head.push(P.sphere(0.3 * R, look.fur, { at: [s * 0.74 * R, headY + 0.7 * R, -0.08 * R], scale: [1, 1, 0.7] }))
        headPlain.push(P.sphere(0.17 * R, look.ear ?? look.light, { at: [s * 0.74 * R, headY + 0.69 * R, 0.07 * R], scale: [1, 1, 0.4] }))
      }
      head.push(P.sphere(0.5 * R, look.light, { at: [0, headY - 0.33 * R, 0.6 * R], scale: [1.25, 0.8, 0.78] }))
      head.push(P.sphere(0.14 * R, look.dark, { at: [0, headY - 0.16 * R, 0.99 * R], scale: [1.4, 0.9, 0.8] }))
      mouth(mouthPoint(-0.52 * R, 0.92 * R))
      tailRoot = [0, 0.2 * H, -0.15 * H * round[2]]
      tail.push(P.sphere(0.05 * H, look.fur, { at: [0, 0.2 * H, -0.17 * H * round[2]] }))
      break
    }
    case 'polarbear': {
      // A polar bear cub: all white and fluffy, a longer cream muzzle with a big black nose, little round ears set out
      // to the sides, fluffy cheeks, a tuft on top and a stubby tail.
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [1.08, 0.98, 1] }, 26))
      for (const s of [-1, 1]) {
        head.push(P.sphere(0.25 * R, look.fur, { at: [s * 0.78 * R, headY + 0.6 * R, -0.06 * R], scale: [1, 1, 0.7] }))
        headPlain.push(P.sphere(0.14 * R, look.ear ?? look.light, { at: [s * 0.79 * R, headY + 0.59 * R, 0.07 * R], scale: [1, 1, 0.4] }))
        head.push(P.sphere(0.2 * R, look.fur, { at: [s * 0.86 * R, headY - 0.3 * R, 0.2 * R], scale: [0.7, 0.9, 0.9] }))
      }
      head.push(...[-0.18, 0.04, 0.22].map((x, i) => P.sphere(0.15 * R, look.fur, { at: [x * R, headY + (0.94 + (i % 2) * 0.08) * R, 0.06 * R], rot: [0, 0, -x * 2.2], scale: [0.75, 1.3, 0.75] })))
      head.push(P.sphere(0.5 * R, look.light, { at: [0, headY - 0.3 * R, 0.66 * R], scale: [1.15, 0.78, 0.9] }))
      head.push(P.sphere(0.15 * R, look.dark, { at: [0, headY - 0.13 * R, 1.08 * R], scale: [1.35, 0.95, 0.8] }))
      mouth(mouthPoint(-0.52 * R, 1.0 * R))
      tailRoot = [0, 0.2 * H, -0.15 * H * round[2]]
      tail.push(P.sphere(0.05 * H, look.fur, { at: [0, 0.2 * H, -0.17 * H * round[2]] }))
      break
    }
    case 'tern': {
      // An Arctic tern: a white face under a black cap that sweeps down the back of the head, a slim red-orange beak,
      // and a long forked tail of two white streamers.
      head.push(P.sphere(R, look.light, { at: [0, headY, 0] }, 26))
      head.push(P.sphere(1.05 * R, look.cap ?? INK, { at: [0, headY + 0.12 * R, -0.24 * R], rot: [-0.75, 0, 0], scale: [1.03, 0.8, 1] }, 26))
      head.push(P.cone(0.2 * R, 0.75 * R, look.dark, { at: [0, headY - 0.16 * R, 1.22 * R], rot: [Math.PI / 2 + 0.15, 0, 0], scale: [1, 1, 0.8] }))
      mouthAt = [0, headY - 0.36 * R, 0.92 * R]
      tailRoot = [0, 0.27 * H, -0.15 * H]
      tail.push(P.sphere(0.07 * H, look.fur, { at: [0, 0.25 * H, -0.18 * H], scale: [1, 0.7, 1.2] }))
      for (const s of [-1, 1]) tail.push(P.cone(0.035 * H, 0.3 * H, look.light, { at: [s * 0.045 * H, 0.17 * H, -0.3 * H], rot: [-(Math.PI / 2 + 0.6), s * 0.3, 0] }))
      break
    }
    case 'beaver': {
      // One continuous cheek-to-temple contour. Widen the skull below the eyes and
      // transform its normals along with the surface to keep the lighting smooth.
      const skull = P.sphere(1, look.fur, {}, 48)
      const pos = skull.attributes.position
      const normal = skull.attributes.normal
      const n = new Vector3()
      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i)
        const cheek = Math.exp(-((y + 0.36) ** 2) / 0.18)
        const width = 1 + 0.17 * cheek - 0.04 * y
        const slope = -0.34 * (y + 0.36) * cheek / 0.18 - 0.04
        pos.setXYZ(i, x * width, y, z)
        n.set(x / width, y - x * x * slope / width, z).normalize()
        normal.setXYZ(i, n.x, n.y, n.z)
      }
      head.push(skull.scale(R, R, R).translate(0, headY, 0))
      for (const s of [-1, 1]) {
        const ear: V3 = [s * 0.79 * R, headY + 0.67 * R, -0.04 * R]
        head.push(P.sphere(0.21 * R, look.fur, { at: ear, scale: [1, 1.07, 0.65] }, 26))
        headPlain.push(P.sphere(0.135 * R, '#87563E', { at: [ear[0], ear[1], 0.062 * R], scale: [1, 1.06, 0.32] }, 24))
        // The muzzle pads stay put on the face (only the grin and, a little, the brows move when she talks).
        headPlain.push(P.sphere(0.26 * R, look.light, { at: [s * 0.165 * R, headY - 0.175 * R, 0.97 * R], rot: [0, s * 0.23, s * 0.16], scale: [1.03, 0.85, 0.69] }, 32))
      }
      headPlain.push(P.sphere(0.175 * R, '#4D3329', { at: [0, headY - 0.036 * R, 1.115 * R], scale: [1.08, 0.78, 0.74] }, 30))
      headPlain.push(P.sphere(0.032 * R, '#D7B79C', { at: [-0.055 * R, headY + 0.018 * R, 1.224 * R], scale: [1.45, 0.64, 0.38] }))
      // Tilt the smile along the slope of the jaw. Its upper corners curl up under
      // the muzzle, and the teeth stay fixed while the lower lip moves with speech.
      mouthAt = [0, headY - 0.29 * R, 0.986 * R]
      const smile = P.sphere(1, '#512B2A', {}, 36)
      const lip = smile.attributes.position
      for (let i = 0; i < lip.count; i++) {
        const x = lip.getX(i), y = lip.getY(i)
        lip.setXYZ(i, x * 0.34, y * 0.18 + x * x * 0.17 - 0.095, lip.getZ(i) * 0.085)
      }
      smile.computeVertexNormals()
      rest.push(smile.scale(R, R, R).rotateX(0.4))
      rest.push(P.sphere(0.09 * R, '#C67B71', { at: [0, -0.193 * R, -0.017 * R], rot: [0.4, 0, 0], scale: [1.45, 0.47, 0.34] }))
      for (const s of [-1, 1]) headPlain.push(P.rbox(0.122 * R, 0.176 * R, 0.06 * R, 0.027 * R, BEAVER_TEETH, { at: [s * 0.064 * R, headY - 0.365 * R, 1.046 * R], rot: [0.30, s * 0.08, s * -0.035] }))
      tailRoot = [0, 0.18 * H, -0.07 * H * round[2]]
      const [blade, pattern] = beaverTail(H, tailRoot, look.dark)
      tail.push(blade)
      tailPlain.push(pattern)
      break
    }
    case 'moose': {
      // The high brow leads down a sloping bridge to a soft nose with room for his smile.
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [0.94, 1.04, 1] }, 26))
      head.push(P.sphere(R, look.fur, { at: [0, headY - 0.20 * R, 0.71 * R], rot: [0.46, 0, 0], scale: [0.48, 0.43, 0.51] }, 24))
      head.push(P.sphere(R, look.light, { at: [0, headY - 0.34 * R, 0.87 * R], rot: [0.20, 0, 0], scale: [0.60, 0.42, 0.55] }, 40))
      mouth(mouthPoint(-0.50 * R, 1.392 * R))

      for (const s of [-1, 1]) {
        headPlain.push(P.sphere(0.085 * R, look.dark, { at: [s * 0.255 * R, headY - 0.26 * R, 1.34 * R], rot: [-0.15, s * 0.52, -s * 0.20], scale: [0.78, 1.28, 0.36] }))
        const earRotation: V3 = [0, -s * 0.18, -s * 1.22]
        head.push(P.sphere(R, look.fur, { at: [s * 0.93 * R, headY + 0.47 * R, -0.10 * R], rot: earRotation, scale: [0.17, 0.33, 0.13] }))
        headPlain.push(P.sphere(R, look.ear ?? look.light, { at: [s * 0.96 * R, headY + 0.48 * R, 0.01 * R], rot: earRotation, scale: [0.10, 0.22, 0.055] }))
        head.push(mooseAntler(s, R, headY))
      }
      // Three overlapping locks break up the crown between the antler roots.
      for (const [x, tilt] of [[-0.19, 0.85], [0, 0.46], [0.15, -0.14]]) {
        head.push(P.sphere(0.20 * R, look.fur, { at: [x * R, headY + 0.98 * R, 0.27 * R], rot: [0.60, 0, tilt], scale: [0.45, 1.42, 0.60] }))
      }
      tailRoot = [0, 0.24 * H, -0.15 * H * round[2]]
      tail.push(P.sphere(0.04 * H, look.fur, { at: [0, 0.24 * H, -0.17 * H * round[2]] }))
      break
    }
    case 'raccoon': {
      // (raccoon.ts: the wide head, ears, cheek ruffs, mask and ringed tail.)
      const face = raccoonHead(look, f)
      head.push(...face.main)
      headPlain.push(...face.plain)
      mouth(face.mouth)
      tailRoot = [0, 0.18 * H, -0.15 * H * round[2]]
      tail.push(raccoonTail(look, tailRoot))
      break
    }
    case 'sea-otter':
    case 'otter': {
      // (otter.ts: the round head on its thick neck, the cream mask, ears, tuft, nose and closed smile.)
      const face = otterHead(look, f, round, !seaOtter && !hatted && !look.extras?.includes('bun'))
      head.push(...face.outlined)
      headPlain.push(...face.plain)
      mouthAt = face.mouth
      rest.push(...face.smile)
      tailRoot = [OTTER.tail[0] * H, OTTER.tail[1] * H, OTTER.tail[2] * H * round[2]]
      tail.push(seaOtter ? seaOtterTail(look, tailRoot) : otterTail(look, round))
      break
    }
    case 'pelican': {
      // (pelican.ts: the head on its long neck, the tuft, and the bill's two halves on their hinge.)
      const face = pelicanHead(look, f)
      head.push(...face.main)
      headPlain.push(...face.plain)
      beakTop.push(...face.top)
      beakTopPlain.push(...face.topPlain)
      jaw.push(...face.jaw)
      jawPlain.push(...face.jawPlain)
      jawAt = face.hinge
      beakSwing = face.swing
      mouthAt = face.mouth
      tailRoot = [0, 0.3 * H, -0.2 * H]
      tail.push(...pelicanTail(look, tailRoot))
      break
    }
    case 'gecko': {
      if (look.sculpted) {
        // (gecko.ts: the head, its raised eye sockets, the neck, the smile along the lip, and the jaw on its hinge.)
        const face = geckoHead(look, f)
        head.push(...face.outlined)
        headPlain.push(...face.plain)
        beakTop.push(...face.top)
        beakTopPlain.push(...face.topPlain)
        jaw.push(...face.jaw)
        jawPlain.push(...face.jawPlain)
        jawAt = face.hinge
        beakSwing = face.swing
        tongueParts = face.tongue
        tongueAt = face.tongueAt
        mouthAt = face.mouth
        tailRoot = [GECKO.tail[0] * H, GECKO.tail[1] * H, GECKO.tail[2] * H]
        tail.push(geckoTail(look))
        break
      }
      // A tokay gecko (the island's "tukkae", the one that calls its name at night): a wide flat head with big round
      // eyes up on top, a wide smile, bright spots all over, and a long curling tail with bands.
      head.push(P.sphere(R, look.fur, { at: [0, headY, 0], scale: [1.18, 0.9, 1.08] }, 26))
      head.push(P.sphere(0.6 * R, look.light, { at: [0, headY - 0.45 * R, 0.5 * R], scale: [1.3, 0.5, 0.8] }))
      for (const s of [-1, 1]) {
        head.push(P.sphere(0.3 * R, look.fur, { at: on(s * eyeX, eyeY + 0.06 * R, -0.12 * R), rot: turnTo(s * eyeX), scale: [1, 1, 0.6] }))
        headPlain.push(P.sphere(0.03 * R, INK, { at: [s * 0.14 * R, headY - 0.05 * R, 1.06 * R] }))
      }
      const spot = look.ear ?? '#FF9A3C'
      for (const [x, y] of [[0, 0.78], [-0.51, 0.65], [0.52, 0.64], [-0.78, 0.19], [0.78, 0.14], [0.1, 0.45]]) headPlain.push(P.sphere(0.09 * R, spot, { at: [x * R * 1.12, headY + y * R * 0.9, Math.sqrt(Math.max(0.05, 1 - x * x - y * y)) * R * 1.05], scale: [1, 1, 0.4] }))
      for (const [a, y] of [[0.9, 0.4], [-0.9, 0.42], [2.4, 0.36], [-2.4, 0.3], [3.14, 0.42], [0.5, 0.28], [-0.4, 0.24]]) torsoPlain.push(P.sphere(0.022 * H, spot, { at: [Math.sin(a) * 0.158 * H * round[0], y * H, Math.cos(a) * 0.158 * H * round[2]], scale: [1, 1, 0.45] }))
      mouthAt = on(0, -0.32 * R, 0.02 * R)
      rest.push(P.torus(0.2 * R, 0.02 * R, MOUTH, { rot: [0, 0, Math.PI] }, Math.PI))
      tailRoot = [0, 0.16 * H, -0.15 * H * round[2]]
      for (let i = 0; i < 8; i++) {
        const t = i / 7
        tail.push(P.sphere((0.065 - t * 0.04) * H, i % 2 ? spot : look.fur, { at: [Math.sin(t * 2.2) * 0.12 * H, (0.1 + Math.sin(t * Math.PI) * 0.08 + t * 0.12) * H, (-0.2 - t * 0.32) * H * round[2]], scale: [1, 0.85, 1.2] }))
      }
      break
    }
    case 'hen': {
      const face = henHead(look, f)
      head.push(...face.main)
      headPlain.push(...face.plain)
      mouthAt = face.mouth
      const fan = henTail(look)
      tailRoot = fan.root
      tail.push(...fan.parts)
      break
    }
    case 'hornbill': {
      // (hornbill.ts: the round head, crest, white throat and the big bill, which opens on its hinge when she talks.)
      const face = hornbillHead(look, f, !!look.extras?.some((e) => e === 'officer-cap' || e === 'cap'))
      head.push(...face.main)
      headPlain.push(...face.plain)
      beakTop.push(...face.beakTop)
      beakTopPlain.push(...face.beakTopPlain)
      jaw.push(...face.jaw)
      jawPlain.push(...face.jawPlain)
      jawAt = face.jawAt
      mouthAt = face.mouth
      // (Her bill is so big that it only needs to open a little; an `open` look rests it ajar, a happy gape.)
      beakSwing = look.open ? { rest: [0.03, 0.102], talk: [0.07, 0.238] } : { rest: [0, 0], talk: [0.1, 0.34] }
      tailRoot = [HORNBILL_TAIL[0] * H, HORNBILL_TAIL[1] * H, HORNBILL_TAIL[2] * H]
      tail.push(...hornbillTail(look, tailRoot))
      break
    }
  }

  // The face the eyes are painted on: everything on the head so far (not the hair, hats or glasses that go on next).
  // Project the dragon's eyes onto her face, clear of the whiskers and cheek fins.
  const face = dragon ? [head[0]] : [...head, ...headPlain]

  // ---- Their own hair ----
  if (look.hairdo) hairdo(look.hairdo, f, head)

  // ---- Extras ----
  for (const e of look.extras ?? []) {
    if (e === 'round-glasses' && otter) {
      // (Fitted to its own face, in otter.ts: thin rims close on the cheeks, and arms back to the ears.)
      head.push(...otterGlasses(f, '#5FBFA0', eyeX / R, eyeY / R))
    } else if (shelled && e === 'glasses') {
      // Taeng's frames sit just ahead of the corneas. Join the bridge to the rims at their
      // actual depth, then run the arms back along the temples into her hair.
      const gold = '#E8A92A'
      const rr = 0.34 * R
      const y = headY + eyeY
      const z = 1.25 * R
      for (const s of [-1, 1]) {
        head.push(P.torus(rr, 0.025 * R, gold, { at: [s * eyeX, y, z] }))
        const dx = 1.035 * R - eyeX - rr
        head.push(P.capsule(0.02 * R, Math.hypot(dx, z), gold)
          .rotateX(-Math.PI / 2).rotateY(-s * Math.atan2(dx, z)).translate(s * (eyeX + rr + dx / 2), y, z / 2))
      }
      head.push(P.capsule(0.023 * R, 2 * Math.max(0, eyeX - rr), gold, { at: [0, y, z], rot: [0, 0, Math.PI / 2] }))
    } else if (e === 'glasses' || e === 'round-glasses') {
      const c = e === 'glasses' ? '#E8A92A' : '#5FBFA0'
      const rr = (e === 'glasses' ? 0.2 : 0.26) * R * (shelled ? TORTOISE.glasses : 1)
      // (A pony's cheeks widen below its eyes: its frames stand out a little and lean, so the rims clear them.)
      const out = pony ? 0.12 : 0.06
      for (const s of [-1, 1]) head.push(P.torus(rr, 0.03 * R, c, { at: on(s * eyeX, eyeY, out * R), rot: [pony ? -0.2 : 0, turnTo(s * eyeX)[1], 0] }))
      head.push(P.capsule(0.025 * R, eyeX * 2 - rr * 2, c, { at: on(0, eyeY + 0.03 * R, (pony ? 0.08 : out + 0.02) * R), rot: [0, 0, Math.PI / 2] }))
    }
    if (e === 'mailbag' && look.species === 'hornbill') {
      // (Cut to its own body, in hornbill.ts.)
      const b = hornbillSatchel(look)
      torso.push(...b.main)
      torsoPlain.push(...b.plain)
      strap = b.strap
    } else if (e === 'mailbag') {
      // A postman's satchel: a strap across the chest from the right shoulder to the left hip, and the bag on that hip
      // with its flap, a letter peeking out and a pink stamp on it.
      const tan = '#C98A55'
      torso.push(P.torus((bird || pelican ? 0.185 : 0.168 * c) * H, 0.013 * H, tan, { at: [0, 0.37 * H, 0], rot: [Math.PI / 2, 0.75, 0], scale: [1, 1, round[2]] }))
      torso.push(P.rbox(0.16 * H, 0.13 * H, 0.07 * H, 0.02 * H, tan, { at: [-0.2 * H * c, 0.22 * H, 0.04 * H], rot: [0, -0.5, 0] }))
      torso.push(P.rbox(0.165 * H, 0.06 * H, 0.075 * H, 0.02 * H, '#A86E44', { at: [-0.2 * H * c, 0.27 * H, 0.045 * H], rot: [0, -0.5, 0] }))
      torsoPlain.push(P.box(0.09 * H, 0.05 * H, 0.008 * H, WHITE, { at: [-0.21 * H * c, 0.31 * H, 0.03 * H], rot: [0, -0.5, 0.15] }))
      torsoPlain.push(P.box(0.022 * H, 0.022 * H, 0.004 * H, '#FF6FAE', { at: [-0.185 * H * c, 0.325 * H, 0.04 * H], rot: [0, -0.5, 0.15] }))
    }
    if (e === 'bun') {
      // White hair: a soft cap over the top of the head, a round bun on top with a pink pin through it.
      const w = '#F4F0F6'
      if (otter) {
        // (An otter's head is round: its hair, bun and pin are cut to it, in otter.ts.)
        const hair = otterHair(f, w)
        head.push(...hair.outlined)
        headPlain.push(...hair.plain)
      } else if (shelled) {
        // Follow the low crown and sweep back from the eyes to the nape.
        head.push(P.sphere(R, w, { at: [0, headY + 0.38 * R, -0.16 * R], scale: [1.025, 0.58, 0.95], rot: [-0.32, 0, 0] }, 40))
        head.push(P.sphere(0.325 * R, w, { at: [0, headY + 1.105 * R, -0.32 * R] }, 24))
        head.push(P.capsule(0.035 * R, 0.74 * R, '#FF6FAE', { at: [0, headY + 1.12 * R, -0.32 * R], rot: [0, 0, -1.25] }))
        headPlain.push(P.sphere(0.08 * R, '#FF9CC8', { at: [0.38 * R, headY + 1.246 * R, -0.32 * R] }))
      } else {
        head.push(P.sphere(R, w, { at: [0, headY + 0.4 * R, -0.12 * R], scale: [1.08, 0.7, 1.04] }, 26))
        head.push(P.sphere(0.34 * R, w, { at: [0, headY + 1.08 * R, -0.3 * R] }, 18))
        head.push(P.capsule(0.035 * R, 0.62 * R, '#FF6FAE', { at: [0.05 * R, headY + 1.12 * R, -0.3 * R], rot: [0, 0, 1.25] }))
        headPlain.push(P.sphere(0.08 * R, '#FF9CC8', { at: [0.4 * R, headY + 1.23 * R, -0.3 * R] }))
      }
    }
    if (e === 'pakama') {
      // The pakama, the checked cotton cloth northern farmers tie round their waist: a flat band of small checks in two
      // reds, a thin cream line through it, and a knot at the front with its two ends hanging.
      const y = 0.255 * H
      const rr = 0.166 * H * c
      const n = 30
      for (let k = 0; k < n; k++) torso.push(P.torus(rr, 0.026 * H, k % 2 ? '#B9404A' : '#E0645A', { at: [0, y, 0], rot: [Math.PI / 2, 0, (k / n) * Math.PI * 2], scale: [1, 1, 0.75] }, (Math.PI * 2) / n + 0.004))
      torsoPlain.push(P.torus(rr + 0.02 * H, 0.005 * H, '#FFE3C8', { at: [0, y, 0], rot: [Math.PI / 2, 0, 0] }))
      const kx = -0.07 * H * c
      const kz = Math.sqrt(Math.max(0, rr * rr - kx * kx)) * round[2] + 0.02 * H
      torso.push(P.sphere(0.038 * H, '#E0645A', { at: [kx, y, kz], scale: [1.2, 1, 0.8] }))
      for (const [i, a] of [0.25, -0.2].entries()) {
        const end: V3 = [kx + (i ? 0.035 : -0.03) * H, y - 0.075 * H, kz - 0.005 * H]
        torso.push(P.rbox(0.05 * H, 0.11 * H, 0.016 * H, 0.008 * H, i ? '#B9404A' : '#E0645A', { at: end, rot: [-0.12, 0, a] }))
        torsoPlain.push(P.box(0.052 * H, 0.012 * H, 0.004 * H, '#FFE3C8', { at: [end[0] + Math.sin(-a) * -0.02 * H, end[1] - 0.025 * H, end[2] + 0.01 * H], rot: [-0.12, 0, a] }))
      }
    }
    if (e === 'moustache') for (const s of [-1, 1]) head.push(P.capsule(0.08 * R, 0.24 * R, '#F4EFF4', { at: [s * 0.18 * R, headY - 0.33 * R, 0.95 * R], rot: [0, 0, s * 1.15] }))
    if (e === 'cap' && otter) {
      // (Cut to its own head, in otter.ts: the ears and the whole face show.)
      const cap = otterCap(look, f)
      head.push(...cap.outlined)
      headPlain.push(...cap.plain)
    } else if (e === 'cap') {
      // A cap worn backwards: the dome over the top of the head, the brim sticking out at the back.
      // The beaver, calf and tiger have high brows. Tip the cap back to keep the edge above the brows.
      const high = look.species === 'beaver' || calf || tiger
      head.push(P.sphere(R, '#8FC9F5', { at: [0, headY + (high ? 0.66 : 0.46) * R, -0.06 * R], rot: [high ? -0.53 : -0.4, 0, 0], scale: [1.12, 0.72, 1.06] }))
      head.push(P.cyl(0.5 * R, 0.5 * R, 0.06 * R, '#6FB0E6', { at: [0, headY + 0.42 * R, -1.0 * R], rot: [0.35, 0, 0], scale: [1, 1, 1.3] }))
      head.push(P.box(0.5 * R, 0.08 * R, 0.06 * R, '#6FB0E6', { at: [0, headY + (high ? 0.68 : 0.55) * R, 0.86 * R], rot: [-0.55, 0, 0] }))
    }
    if (e === 'officer-cap') {
      // A small navy peaked cap high on the crown (the face stays clear).
      head.push(...officerCap(R, headY))
    }
    if (e === 'scarf' && look.species === 'beaver') {
      // Close around the neck with the loose end over her sternum. Her raised
      // paws sweep outside the collar on either side.
      torso.push(P.torus(0.15 * H, 0.032 * H, '#FF8FB8', { at: [0, 0.521 * H, 0], rot: [1.71, 0, 0], scale: [1, 1.10, 1] }))
      torso.push(P.rbox(0.065 * H, 0.14 * H, 0.025 * H, 0.012 * H, '#FF8FB8', { at: [0.038 * H, 0.443 * H, 0.157 * H], rot: [-0.15, 0.15, -0.16] }))
    } else if (e === 'scarf') {
      torso.push(P.torus(0.255 * H, 0.05 * H, '#FF8FB8', { at: [0, 0.54 * H, 0.02 * H], rot: [Math.PI / 2, 0, 0] }, Math.PI * 2))
      torso.push(P.rbox(0.09 * H, 0.24 * H, 0.04 * H, 0.015 * H, '#FF8FB8', { at: [0.12 * H, 0.42 * H, 0.27 * H], rot: [0.25, 0, -0.15] }))
    }
    if (e === 'bib') torso.push(P.sphere(0.2 * H, '#A8DCFF', { at: [0, 0.48 * H, 0.2 * H], scale: [1.1, 0.55, 0.45] }))
    if (e === 'phone') {
      // Held in front of the tummy, screen tipped up toward their face (we see its back, and the glow along its edge).
      const at: V3 = [0, 0.42 * H, 0.25 * H * round[2]]
      const a = -2.3
      const tilt: V3 = [a, 0, 0]
      // The screen side faces (0, -sin a, cos a): up and back, toward their eyes.
      const n: V3 = [0, -Math.sin(a), Math.cos(a)]
      const off = (d: number): V3 => [at[0] + n[0] * d, at[1] + n[1] * d, at[2] + n[2] * d]
      phone.push(P.rbox(0.13 * H, 0.21 * H, 0.022 * H, 0.016 * H, '#6B5BA8', { at, rot: tilt }))
      phonePlain.push(P.rbox(0.11 * H, 0.18 * H, 0.006 * H, 0.012 * H, '#BFE9FF', { at: off(0.012 * H), rot: tilt }))
    }
    if (e === 'cane') {
      // One bent stick: the shaft rises just outside the paw, the crook curls over the top of it and its tip tucks
      // down into the paw. One tube with rounded ends, so there's no seam or open end where the hook meets the shaft.
      const r = 0.017 * H
      const c = { x: -0.065 * H, y: -0.125 * H, z: 0.03 * H }
      const R = 0.04 * H
      // The foot stands on the ground (the arm pivot is shoulder[1] above it).
      const pts: Vector3[] = [new Vector3(c.x - R, -shoulder[1], c.z)]
      for (let i = 0; i <= 16; i++) {
        const a = Math.PI - (i / 16) * Math.PI * 1.12
        pts.push(new Vector3(c.x + Math.cos(a) * R, c.y + Math.sin(a) * R, c.z))
      }
      const path = new CurvePath<Vector3>()
      for (let i = 1; i < pts.length; i++) path.add(new LineCurve3(pts[i - 1], pts[i]))
      arm.L.push(bake(new TubeGeometry(path, 64, r, 10, false), '#B07A4A', {}, true))
      const tip = pts[pts.length - 1]
      arm.L.push(P.sphere(r, '#B07A4A', { at: [tip.x, tip.y, tip.z] }, 12))
      arm.L.push(P.cyl(r * 1.15, r * 1.25, 0.03 * H, '#4A3F4F', { at: [pts[0].x, pts[0].y + 0.012 * H, pts[0].z] }))
    }
    if (isWearable(e)) {
      const w = wornParts(e, f, look)
      // (An otter's pear tummy is wider and deeper than the body the costumes were cut for.)
      if (otter) for (const g of [...w.body, ...w.bodyPlain]) g.scale(1.16, 1, 1.2)
      head.push(...w.head)
      headPlain.push(...w.headPlain)
      torso.push(...w.body)
      torsoPlain.push(...w.bodyPlain)
      arm.L.push(...w.armL)
      arm.R.push(...w.armR)
    }
  }

  // ---- Assemble the rig ----
  const root = new Group()
  const body = new Group()
  const headPivot = new Group()
  headPivot.position.y = neck
  const armL = new Group()
  const armR = new Group()
  armL.position.set(-shoulder[0], shoulder[1], shoulder[2])
  armR.position.set(shoulder[0], shoulder[1], shoulder[2])
  root.add(blobShadow((penguin ? 0.3 : 0.2 * c) * H * 1.3, bag), body)
  const trunk = solidMix(torso, torsoPlain, bag)
  bindLegs(trunk, torso, torsoPlain)
  body.add(trunk, headPivot, armL, armR)
  if (hen && o) {
    const top = solid(henTop(look, o.color), bag)
    top.name = 'hen-top'
    body.add(top)
  }
  let legL: Group | undefined
  let legR: Group | undefined
  const makeLeg = tiger ? tigerLeg : dragon ? dragonLeg : puppy ? puppyLeg : calf ? calfLeg : null
  if (panda || makeLeg) {
    const leg = (s: number) => {
      if (makeLeg) {
        const { parts, pivot } = makeLeg(look, s)
        return pivoted(parts, pivot, bag)
      }
      const { foot, detail, pivot } = pandaLeg(look, s)
      return pivoted([foot], pivot, bag, detail)
    }
    legL = leg(-1)
    legR = leg(1)
    body.add(legL, legR)
  }
  if (strap) {
    body.add(solid(strap, bag))
    canGlow(strap, { bias: -STRAP_SINK * H })
  }
  const phoneGroup = phone.length ? solidMix(phone, phonePlain, bag) : null
  if (phoneGroup) body.add(phoneGroup)
  const skull = solidMix(head, headPlain, bag)
  headPivot.add(skull)
  // The eyes pivot at eye height (a blink squashes them flat); the mouths sit at mouthAt.
  const eyeGroup = new Group()
  eyeGroup.position.y = headY + eyeY
  const eyeLook = { ...eye, lid: look.extras?.includes('lids') ? look.light : undefined }
  // (A sculpted gecko's eyes are on the front corners of its head: extra clearance keeps the lids above the curved surface.)
  const at = { x: eyeX, y: headY + eyeY, size: eyeSize, R, lift: lizard ? 0.009 * R : undefined, yaw: lizard ? (x: number) => Math.sign(x) * GECKO.eyeYaw : (x: number) => turnTo(x)[1] * EYE.turn }
  const brows = addEyes(eyeGroup, eyeLook, face, at, bag)
  if (brows) headPivot.add(brows)
  // Sized for silly faces (face.ts).
  eyeGroup.userData.eyeBox = { size: eyeSize * eye.height, x: eyeX, z: on(eyeX, eyeY, lift)[2] + 0.07 * R }
  const mouthGroup = new Group()
  const talk = new Group()
  for (const m of [mouthGroup, talk]) m.position.set(...mouthAt)
  if (rest.length) mouthGroup.add(solidMix([], rest, bag))
  talk.add(solidMix([], [P.sphere(0.17 * R, MOUTH, { scale: [1.1, 0.9, 0.35] }), P.sphere(0.09 * R, TONGUE, { at: [0, -0.06 * R, 0.03 * R], scale: [1.3, 0.6, 0.5] })], bag))
  // (An otter's mouth is under the round of its muzzle: the open mouth lies back along the slope there.)
  if (otter) {
    talk.rotation.x = 0.42
    talk.position.z -= 0.025 * R
  }
  if (pony || panda || calf) talk.rotation.x = 0.42
  if (puppy) mouthGroup.rotation.x = talk.rotation.x = PUPPY_LIP_ANGLE
  talk.scale.setScalar(0.001)
  talk.visible = false
  // Lay both mouth poses along the slope below the moose's nostrils.
  if (look.species === 'moose') mouthGroup.rotation.x = talk.rotation.x = 0.36
  headPivot.add(eyeGroup, mouthGroup, talk)
  let expression: Rig['expression']
  if (calf && look.open && !look.smile) mouthGroup.rotation.x = CALF_GRIN_TILT
  // A long muzzle needs a shorter stretch to keep the open mouth on the chin.
  if (tiger) expression = (level) => void (mouthGroup.scale.y = 1 + 0.35 * level)
  if ((pony || calf || puppy) && look.open) expression = (level) => void (mouthGroup.scale.y = 1 + (puppy ? 0.29 : 0.45) * level)
  if (dragon) expression = dragonSmile(mouthGroup, R, bag)
  if (look.species === 'beaver') {
    expression = (level) => {
      // One smile, anchored at the upper lip: it opens only a little (wide open read as yelling, 2026-11-21). The
      // muzzle stays still; the brows lift just a touch on accented vowels and when she raises a paw.
      const accent = Math.sqrt(level)
      mouthGroup.scale.set(1 - 0.08 * level, 0.86 + 0.38 * level, 1)
      if (brows) {
        const gesture = (arm: Group) => Math.min(1, Math.abs(arm.rotation.z) / 2.3)
        liftBrow(brows, 0, (accent * 0.022 + gesture(armL) * 0.04) * R)
        liftBrow(brows, 1, (accent * 0.016 + gesture(armR) * 0.04) * R)
      }
    }
  }
  let beak: Rig['beak']
  let tongueGroup: Group | null = null
  if (hen) {
    // The cooks' tasting faces squash the whole mouth. Both halves follow that pose as well as the voice.
    beak = henBeak(look, R, bag)
    mouthGroup.add(beak.top, beak.bottom)
    beak.open(0)
  } else if (jawAt) {
    const top = pivoted(beakTop, jawAt, bag, beakTopPlain)
    const bottom = new Group()
    bottom.position.set(...jawAt)
    for (const p of [...jaw, ...jawPlain]) p.translate(-jawAt[0], -jawAt[1], -jawAt[2])
    bottom.add(solidMix(jaw, jawPlain, bag))
    if (tongueAt) {
      tongueGroup = pivoted([], tongueAt, bag, tongueParts)
      tongueGroup.position.set(tongueAt[0] - jawAt[0], tongueAt[1] - jawAt[1], tongueAt[2] - jawAt[2])
      bottom.add(tongueGroup)
    }
    headPivot.add(top, bottom)
    beak = {
      top,
      bottom,
      k: 0,
      open(k) {
        this.k = k
        top.rotation.x = -(beakSwing.rest[0] + beakSwing.talk[0] * k)
        bottom.rotation.x = beakSwing.rest[1] + beakSwing.talk[1] * k
      },
    }
    beak.open(0)
  }
  // A unicorn's locks swing from the top of the back of the head (the wind blows them back), its tail from its root. A
  // pony's mane grows from the top of its head (a brush fluffs it up).
  let maneGroup: Group | null = null
  if (locks.length) {
    maneGroup = pivoted(locks, look.species === 'pony' ? [0, headY + 0.6 * R, 0] : [0, headY + 0.5 * R, -0.6 * R], bag)
    headPivot.add(maneGroup)
  }
  armL.add(solidMix(arm.L, armPlain.L, bag))
  armR.add(solidMix(arm.R, armPlain.R, bag))
  if ((calf || tiger) && o) {
    const top = solidMix(outfit.torso, outfit.torsoPlain, bag)
    const left = solidMix(outfit.arm.L, [], bag)
    const right = solidMix(outfit.arm.R, [], bag)
    const animal = tiger ? 'tiger' : 'calf'
    top.name = animal + '-top'
    left.name = right.name = animal + '-sleeve'
    body.add(top)
    armL.add(left)
    armR.add(right)
  }
  let tailGroup: Group | null = null
  if (tail.length) {
    tailGroup = pivoted(tail, look.species === 'unicorn' ? [0, 0.29 * H, -0.15 * H] : tailRoot, bag, tailPlain)
    body.add(tailGroup)
  }
  // On a wide-cheeked animal the wave goes out to the side and a little forward, clear of them, and
  // the other arm lifts a touch to balance.
  const armLiftScale = puppy ? 0.65 : 1
  const wave: Rig['wave'] = otter || pony || panda || tiger || calf || dragon || puppy || hen
    ? (p) => {
        const rise = Math.min(1, p / 0.16)
        const up = (1 + 0.12 * Math.sin(rise * Math.PI)) * (1 - (1 - rise) ** 3) * (1 - Math.max(0, (p - 0.8) / 0.2) ** 2)
        // Turn the folded feathers forward so the whole fan shows beside the cheek.
        const flap = Math.sin(p * Math.PI * 7)
        if (hen) armR.rotation.set(1.32 * up, 0, up * (1.97 + flap * 0.22))
        else if (puppy) armR.rotation.set(-0.35 * up, 0, up * (1.37 + flap * 0.28))
        else armR.rotation.set(-0.35 * up, 0, up * (1.72 + flap * 0.3))
        armL.rotation.z = -0.14 * up
      }
    : undefined
  // (talking.ts: after everything is on its pivot, it slips its own groups in round the head, arms, tail and body.)
  let speech: Rig['speech']
  if (lizard && beak) {
    const jawOpen = beak
    speech = talker({ open: (k) => jawOpen.open(k), jaw: jawOpen.bottom, tongue: tongueGroup, body, head: headPivot, armL, armR, tail: tailGroup, eyes: eyeGroup, brow: brows ? (side, up) => liftBrow(brows, side, up) : undefined, R })
  }
  const lips = shelled ? 'tortoise' : look.open ? 'grin' : pony || calf || puppy ? 'pony' : 'smile'
  const muzzle = standard ? () => expressiveMouth(headPivot, skull.children[0] as Mesh, mouthGroup, talk, R, lips, bag) : undefined
  const walkStyle = penguin ? 'penguin' : bird || pelican ? 'bird' : c > 1.1 || shelled || polar || calf ? 'heavy' : 'light'
  return { root, body, walkStyle, head: headPivot, eyes: eyeGroup, mouth: mouthGroup, talk, muzzle, expression, speech, wave, open: (!!look.open || look.smile === 'teeth') && rest.length > 0 && !otter, beak, armL, armR, armLiftScale, legL, legR, tail: tailGroup, mane: maneGroup, height: H, radius: penguin ? 0.3 * H : hen ? 0.272 * H * c : otter ? OTTER.radius * H * c : (puppy ? 0.19 : 0.16) * H * c, phone: phoneGroup, face: { R, headY, mouth: mouthAt } }
}

/** A five-petal flower (with two leaves behind it) printed on a surface at `at`, turned by `rot` to face out. */
function flower(parts: Parts, at: V3, rot: V3, r: number, color: string, seed: number) {
  const m = new Matrix4().compose(new Vector3(...at), new Quaternion().setFromEuler(new Euler(...rot)), new Vector3(1, 1, 1))
  const p = (x: number, y: number, z: number): V3 => {
    const v = new Vector3(x, y, z).applyMatrix4(m)
    return [v.x, v.y, v.z]
  }
  const spin = seed * 1.3
  for (const k of [0, 1]) {
    const a = spin + 2.4 + k * 1.6
    parts.push(P.sphere(r * 0.75, '#5FBF8A', { at: p(Math.cos(a) * r * 1.2, Math.sin(a) * r * 1.2, 0.001), rot: [rot[0], rot[1], a], scale: [1.6, 0.6, 0.25] }))
  }
  for (let i = 0; i < 5; i++) {
    const a = spin + (i / 5) * Math.PI * 2
    parts.push(P.sphere(r * 0.62, color, { at: p(Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, 0.003), rot, scale: [1, 1, 0.3] }))
  }
  parts.push(P.sphere(r * 0.3, '#FFE9A8', { at: p(0, 0, 0.006), rot, scale: [1, 1, 0.3] }))
}

/** The real person's hair, on any animal's head (ears and horns poke out of it). */
function hairdo(h: NonNullable<Look['hairdo']>, f: Frame, head: Parts) {
  const { R, headY } = f
  const c = h.color
  if (h.style === 'long') head.push(longHair(c, f))
  else {
    // Short thick hair sticking up in spikes on top (between the horns), short at the sides, a little fringe in front.
    head.push(P.sphere(0.92 * R, c, { at: [0, headY + 0.36 * R, -0.08 * R], scale: [1.05, 0.68, 1.06] }, 48))
    const spikes: [number, number, number, number][] = [
      // x, z, lean out (sideways), lean forward
      [0, 0.25, 0, 0.35],
      [-0.3, 0.3, -0.35, 0.45],
      [0.3, 0.3, 0.35, 0.45],
      [-0.16, -0.1, -0.15, 0.05],
      [0.16, -0.1, 0.15, 0.05],
      [-0.42, -0.25, -0.55, -0.2],
      [0.42, -0.25, 0.55, -0.2],
      [0, -0.45, 0, -0.45],
      [-0.12, 0.55, -0.2, 0.9],
      [0.14, 0.56, 0.25, 0.95],
    ]
    for (const [x, z, out, fwd] of spikes) {
      const y = Math.sqrt(Math.max(0, 1 - x * x - (z + 0.08) ** 2)) * 0.68 + 0.36
      head.push(P.cone(0.17 * R, 0.42 * R, c, { at: [x * R, headY + (y + 0.06) * R, z * R], rot: [fwd, 0, -out] }))
    }
  }
}

/** Parts in a group that pivots at `at` (the parts stay where they were). */
function pivoted(parts: Parts, at: V3, bag: Bag, plain: Parts = []) {
  const g = new Group()
  g.position.set(...at)
  for (const p of [...parts, ...plain]) p.translate(-at[0], -at[1], -at[2])
  g.add(solidMix(parts, plain, bag))
  return g
}
