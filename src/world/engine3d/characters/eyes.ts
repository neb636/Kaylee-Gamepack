// The eyes every code-built character has (2026-12-10): painted the way the first modelled Kaylee's and Mom's were, and laid
// flat on the face instead of an ink bead stuck on it.
//
// The look, measured off the modelled Kaylee's eye: a round eye a little taller than wide; a big round iris pushed
// toward the nose (its inner edge is the eye's inner edge), so the white shows only as a crescent on the outer side; a
// thick upper lid line, thickest at the outer top and thinning toward the nose, with a little wing and two lash flicks
// at the outer corner (`lashes`); no dark line along the bottom, just a soft edge; one big round shine up toward the
// nose. The iris is darker under the lid and lighter at the bottom, with a soft pupil: any `color` reads as an eye.
//
// The picture is drawn pixel by pixel (no canvas: iPad dithers canvas gradients, softTexture.ts) and is the same for
// every eye of that color; the right eye is the left one mirrored. Each eye is a thin skin traced onto the face it sits
// on (rays from in front onto the head's own parts, like Mom's glasses), so it lies flush on any head shape: round,
// squashed, on a mask, a bump or an eye ring. Lids sweep over the iris in lids.ts, including in scenes
// that cue a squint or a stretch through setLids().
import { bindLids } from './blink'
import { BufferAttribute, BufferGeometry, DataTexture, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshToonMaterial, RGBAFormat, SRGBColorSpace, UnsignedByteType, Vector3, Group } from 'three'
import type { Bag } from '../dispose'
import type { ExpressionPose } from './expressions'
import { movingLids } from './lids'
import { toonGradient } from '../toon'
import { BROW_NUMBERS, BROW_STYLES, EYE_STYLES, FOX_EYE, isPandaCub, withEye, type BrowProps, type BrowStyle, type EyeProps, type Look, type Species } from './look'

/** The eye's proportions (the standard eye; a look's `eye` props scale them, EyeProps), in eye half-heights (1: from the eye's middle to its top). Outer side at -x, the nose at +x. */
export const EYE = {
  /** The eye's half-width (wider than the modelled Kaylee's 0.84 measured flat: the face curving away narrows it, and
   *  next to her and Mom anything less reads tall). How far its top leans out is EyeProps.tilt. */
  width: 1.02,
  /** The iris: a circle (half-width and half-height, the same area as the modelled Kaylee's slightly tall one), and its
   *  middle (toward the nose and a touch low). */
  iris: [0.84, 0.84] as const,
  irisAt: [0.22, -0.07] as const,
  /** The soft pupil in it (half-width, half-height: round too), from the iris's middle. */
  pupil: [0.345, 0.345] as const,
  pupilAt: [0.02, -0.05] as const,
  /** The shine: its middle and radius. */
  shine: [0.36, 0.32, 0.2] as const,
  /** How far the picture reaches from the eye's middle (room for the lashes, and for wide eyes). */
  reach: 1.5,
  /** An eye's half-height, in the rig's old eye sizes (Frame.eyeSize). */
  scale: 1.04,
  /** How much the picture turns with the face under it (0: laid on from straight in front, so it reads round from the
   *  front, as the modelled Kaylee's do; 1: square to the face, foreshortened from the front). */
  turn: 0.15,
}

/** The standard eye (every prop at its middle). */
export const EYE_DEFAULTS: EyeProps = { style: 'painted', color: '#633219', width: 1, height: 1, iris: 1, irisX: 0, pupil: 0.62, irisY: 0, hood: 0, cheek: 0, tilt: 8, spacing: 1, y: 0, patch: 1, lashes: false, lashCount: 3, lashLength: 1, lidLine: 0, rim: 0, shine: 1, lidShow: 0, plain: 0 }

/** The round eye's proportions (EyeProps.style 'round'), in eye half-heights like EYE: measured off the user's
 *  reference pictures (2026-12-10: a polar bear cub and a monkey, Pixar-like: the lid always over the top of the
 *  iris, so the white shows round its sides and a little below it, never above; nothing reads startled). */
export const ROUND = {
  /** The iris's radius (iris 1), and its middle's height (iris Y 0): a touch above the eye's, so the lid hides its top. */
  iris: 0.8,
  irisAt: 0.15,
  /** How far the lid comes down at `hood` 1, and the cheek pushes up at `cheek` 1. */
  hoodDrop: 0.5,
  cheekRise: 0.62,
  /** The big shine: from the iris's middle toward the light and up, in iris radii, and its half-width and
   *  half-height; the small glint, low on the other side, and its radius. */
  shine: [0.3, 0.36, 0.29, 0.25] as const,
  glint: [0.4, -0.44, 0.1] as const,
  /** How strong the shine and glint are (0.8, 2026-12-10: at full white the round eyes read too reflective). */
  shineK: 0.8,
  /** The outline: a faint line along the bottom, the lid's heavier one along the top (0.15, 2026-12-11: at 0.2 with
   *  the near-black line it read as a thick dark band). */
  line: [0.03, 0.15] as const,
  /** The lid's shadow over the top of the eye: how far down it reaches, and how dark (softened 2026-12-11). */
  shadow: 0.4,
  shadowK: 0.32,
  /** The socket: a soft shadow on the face round the eye, how far out it reaches and how dark. */
  socket: [0.24, 0.2] as const,
}

/** How heavy the round eye's outline is round the eye (0° the outer corner, 90° the top, 180° the nose's side, below
 *  negative): the lid's weight at its outer top, thinning to the nose, none along the bottom. */
const ROUND_LID: readonly (readonly [number, number])[] = [
  [-25, 0],
  [0, 0.4],
  [25, 0.95],
  [70, 1],
  [115, 0.75],
  [155, 0.3],
  [185, 0],
]

/** A modelled toy's eye (EyeProps.style 'vinyl' and 'doll'): one painter, and each toy's own numbers, in eye half-heights
 *  like EYE. The iris is taller than wide and touches the nose's side, so the white is one outer crescent. */
export interface ToyEye {
  width: number
  iris: number
  /** The iris's width over its height, and its middle's height. */
  squash: number
  irisAt: number
  /** How thick the lid's line is at its fullest, and round the eye (0° the outer corner, 90° the top, 180° the nose's side). */
  lid: number
  round: readonly (readonly [number, number])[]
  line: RGB
  lash: RGB
  lashes: (A: number) => Stroke[]
  /** The shine: its middle (toward the nose, up) in iris half-widths and half-heights, and its radius. */
  shine: readonly [number, number, number]
  /** The iris: how light its bottom and its top are (times its color), and between which heights it goes from one to the other. */
  shade: readonly [number, number, number, number]
}

/** Each animal's starting eye (2026-12-10), under a look's own props: the standard was drawn on the fox and the
 *  penguin, and on other heads it read as small dark buttons glancing sideways. So most animals get bigger eyes with the
 *  iris nearer the middle (`irisX`), set where their face has room: the monkey's inside its heart-shaped mask, the
 *  gecko's smaller (its old eyes were bigger), the hen's and pelican's a little closer. Animals with dark fur round the
 *  eyes (the sun bear) get a lighter honey iris, or the eye is lost in the fur. Tune one in the lab, then move what
 *  suits every one of that animal here. */
export const SPECIES_EYE: Partial<Record<Species, Partial<EyeProps>>> = {
  monkey: { width: 0.95, height: 0.8, iris: 1.06, irisX: 0.4, spacing: 0.77 },
  bear: { width: 1.05, height: 0.92, iris: 1.06, irisX: 0.4, spacing: 0.9, color: '#8A5426' },
  hornbill: { width: 0.95, height: 0.85, iris: 1.06, irisX: 0.4, spacing: 1 },
  pelican: { color: '#8A4A1C', width: 0.95, height: 0.95, iris: 1.0, irisX: 0.5, spacing: 0.95 },
  hen: { width: 0.95, height: 0.85, iris: 1.12, irisX: 0.5, spacing: 0.85, tilt: 2 },
  puppy: { width: 1.1, height: 1, iris: 1.06, irisX: 0.4, spacing: 0.95, tilt: 4 },
  pony: { width: 1.1, height: 1, iris: 1.06, irisX: 0.4, spacing: 0.95, tilt: 4 },
  buffalo: { width: 1.05, height: 0.95, iris: 1.06, irisX: 0.4, spacing: 0.9, tilt: 5 },
  beaver: { width: 1.1, height: 1, iris: 1.06, irisX: 0.45, spacing: 0.95, tilt: 4 },
  panda: { width: 1.1, height: 1, iris: 1.06, irisX: 0.4, spacing: 0.92, tilt: 4 },
  elephant: { width: 1.1, height: 1, iris: 1.06, irisX: 0.4, spacing: 0.945, tilt: 4 },
  raccoon: { width: 1, height: 0.92, iris: 1.06, irisX: 0.4, spacing: 0.935, tilt: 4 },
  otter: { width: 1, height: 0.92, iris: 1.06, irisX: 0.4, spacing: 0.88, tilt: 4 },
  tortoise: { width: 1, height: 0.92, iris: 1.06, irisX: 0.4, spacing: 0.9, tilt: 4 },
  gecko: { width: 0.9, height: 0.7, iris: 1.06, irisX: 0.4, spacing: 0.98, tilt: 4 },
}

/** The round eye's start (EyeProps.style 'round'), under its animal's (ROUND_EYE): smaller than the first round eyes
 *  (2026-12-10: big ones with white all round read bug-eyed), the iris nearly in the middle, the lid a touch down. */
export const ROUND_DEFAULTS: Partial<EyeProps> = { width: 1, height: 0.95, iris: 1, irisX: 0.75, pupil: 0.5, irisY: 0, hood: 0.12, cheek: 0, tilt: 2 }

/** Each animal's round eye (2026-12-10, from the user's reference picture for that animal), under a look's own props.
 *  Iris colors are the pictures': the pelican's warm brown, the raccoon's near-black brown, the
 *  gecko's amber. The monkey's stay inside its heart-shaped mask; the gecko's head has big eye sockets already
 *  (Frame.eyeSize), so its eyes are flatter. */
export const ROUND_EYE: Partial<Record<Species, Partial<EyeProps>>> = {
  // Keep the lower lid above the muzzle. A little cheek makes the otters and beaver smile even in silence.
  beaver: { color: '#69351B', width: 0.94, height: 0.9, iris: 0.97, irisX: 0.35, pupil: 0.64, irisY: -0.2, hood: 0.09, cheek: 0.21, tilt: 9, spacing: 0.92, y: 0.01 },
  // Every moose's (2026-12-13, the user's numbers, set on Monty in the lab): close together, set high clear of the muzzle.
  moose: { color: '#79411E', width: 0.91, height: 0.91, iris: 0.94, irisX: 0.29, pupil: 0.56, irisY: -0.22, hood: 0.29, cheek: 0.09, tilt: 3, spacing: 0.83, y: 0.07 },
  // Every otter's (2026-12-13, from the user's reference otter, tuned on Koh Samet's jet ski man): nearly round, a warm
  // amber-brown iris in the middle under the lid, white at its sides and a little below, sat low enough for a cap's brim.
  otter: { color: '#7A4424', width: 0.92, height: 0.92, iris: 1, irisX: 0.5, pupil: 0.6, irisY: -0.05, hood: 0.12, cheek: 0.1, tilt: 4, spacing: 0.88, y: -0.035 },
  'sea-otter': { color: '#49302B', width: 0.89, height: 0.86, iris: 1.03, irisX: 0.36, pupil: 0.72, irisY: -0.21, cheek: 0.17, tilt: 5, spacing: 0.94 },
  // Birds: leave room between the eyes for a bill or casque.
  penguin: { color: '#573522', width: 0.89, height: 0.85, iris: 1, irisX: 0.36, pupil: 0.66, irisY: -0.2, hood: 0.08, cheek: 0.14, tilt: 6, spacing: 0.9, y: -0.025 },
  // Every hornbill's (2026-12-13, the user's numbers, set on Aunt Sri in the lab): smallish, high and close over the bill.
  hornbill: { color: '#633219', width: 0.85, height: 0.785, iris: 0.81, irisX: 0.6, pupil: 0.55, irisY: -0.26, hood: 0.18, cheek: 0.06, tilt: 4, spacing: 0.85, y: 0.1 },
  tern: { color: '#394E69', width: 0.87, height: 0.8, iris: 0.98, irisX: 0.32, pupil: 0.65, irisY: -0.17, hood: 0.09, cheek: 0.15, tilt: 9, spacing: 0.92, y: -0.03 },
  tiger: { color: '#984716', width: 0.96, height: 1.075, iris: 1.045, irisX: 0.5, pupil: 0.73, irisY: -0.235, hood: 0.08, cheek: 0.28, tilt: 5, lidLine: 0.72, rim: 0.08, shine: 0.92, lashLength: 0.68 },
  fox: { color: '#914711', width: 0.93, height: 0.83, iris: 0.97, irisX: 0.36, pupil: 0.62, irisY: -0.18, hood: 0.16, cheek: 0.21, tilt: 12, spacing: 0.9, y: -0.025 },
  // The vet's foal sets the shape. Each pony keeps its own iris color and lashes.
  pony: { color: '#4C9A50', width: 0.87, height: 1.01, iris: 0.93, irisX: 0.03, pupil: 0.8, irisY: -0.112, hood: 0.12, cheek: 0.16, tilt: 5, spacing: 0.96, y: -0.012, shine: 0.55, lashCount: 3, lashLength: 0.85 },
  // Shared by the Great Wall tortoise and Taeng, based on the lab's amber eyes.
  tortoise: { color: '#D9781E', width: 1.05, height: 0.885, iris: 0.945, irisX: 0.22, pupil: 0.7, irisY: -0.16, hood: 0.1, cheek: 0.12, tilt: 9, spacing: 0.91, y: 0.03, lashCount: 3, lashLength: 0.7, lidLine: 0.5, rim: 0.1, shine: 0.68, lidShow: 0.15 },
  dragon: { color: '#914715', width: 0.964, height: 1.076, iris: 0.862, irisX: 0.06, pupil: 0.75, irisY: -0.3, hood: 0.12, cheek: 0.28, tilt: 4, lidLine: 0.48, shine: 0.45 },
  // Hall kid 1's eyes. A coat can change just the iris color.
  puppy: {
    color: '#572816', width: 1.025, height: 1, spacing: 1, iris: 0.95, pupil: 0.69,
    irisX: 0.17, irisY: -0.23, hood: 0.07, cheek: 0.18, tilt: 4, shine: 0.52, lidLine: 0.31,
  },
  // A small button eye in a large patch. The sculpted cub has its own iris and rim below.
  panda: { color: '#33201A', width: 0.8, height: 0.8, iris: 1.2, irisX: 1, pupil: 0.72, irisY: -0.15, hood: 0, cheek: 0, tilt: 0, spacing: 0.94, y: -0.02, patch: 1.25 },
  // Every bear's, polar bears too (2026-12-13, lookEye, from the user's picture of a brown bear cub): smallish, close
  // together and as tall as wide, a small iris by the nose and a little low (the white mostly on the outer side), the
  // lid down over its top so it doesn't stare, a thin dark outline all round and one small crisp shine. The iris and
  // brow colors come from each bear's fur, and the outline is lighter on pale fur (bearEye).
  bear: { width: 0.88, height: 0.88, iris: 0.8, irisX: 0.08, pupil: 0.6, irisY: -0.08, hood: 0.2, cheek: 0.08, tilt: 4, spacing: 0.84, lidLine: 0.6, rim: 0.6, shine: 0.5 },
  polarbear: { width: 0.88, height: 0.88, iris: 0.8, irisX: 0.08, pupil: 0.6, irisY: -0.08, hood: 0.2, cheek: 0.08, tilt: 4, spacing: 0.84, lidLine: 0.6, rim: 0.6, shine: 0.5 },
  buffalo: { color: '#5E3418', spacing: 0.92 },
  // Every hen's (2026-12-13, lookEye, from the user's reference hen, tuned on Pa Kai): big round white eyeballs close
  // together over the beak, a small dark-brown iris looking in toward the beak and a little down, the upper lid shown
  // over the top of the eye (hood + lidShow: no white above the iris, so it reads cheerful, not starey), a dark outline
  // all round, one crisp shine, a fan of fine lashes, and pale fine brows (EYE_FOR).
  hen: { color: '#6A3818', width: 1, height: 1, iris: 0.64, irisX: 0.15, pupil: 0.62, irisY: -0.3, hood: 1, cheek: 0, tilt: 10, spacing: 0.8, lidShow: 1, lidLine: 0.35, rim: 0.3, shine: 0.5, lashCount: 5, lashLength: 1.3 },
  // Every pelican's (2026-12-13, the user's numbers, set on Koh Samet's captain in the lab): smallish and calm, low over
  // the bill, a warm brown iris looking in to it under a lid a little down.
  pelican: { color: '#8A4A1C', width: 0.85, height: 0.785, iris: 0.93, irisX: 0.35, pupil: 0.67, irisY: -0.18, hood: 0.36, cheek: 0.1, tilt: 5, spacing: 0.93, y: -0.06 },
  // Every raccoon's (2026-12-11, lookEye, from the user's two reference raccoons, then tuned by the user in the lab):
  // big, the iris a little toward the nose and looking a little down.
  raccoon: { color: '#3E2416', width: 1, height: 0.97, iris: 0.98, irisX: 0.5, pupil: 0.72, irisY: -0.18, hood: 0.05, cheek: 0, tilt: 2, spacing: 0.92 },
  // Every gecko's (2026-12-13, lookEye, matched to the user's reference gecko on Tuk the fire dancer): big and set wide
  // apart, an amber iris that is mostly pupil, pushed toward the nose and tucked under both lids, so the white shows
  // only as a crescent on the outer side.
  gecko: { color: '#C26A1A', width: 1, height: 0.92, iris: 1.04, irisX: 0.14, pupil: 0.74, irisY: -0.27, hood: 0.24, cheek: 0.12, tilt: 4, spacing: 1.18 },
  // Every elephant's (2026-12-11, lookEye, tuned on the vet's elephant patient): the brow color from its fur (elephantEye).
  elephant: { color: '#3A2418', width: 0.95, height: 0.95, iris: 0.89, irisX: 0.2, pupil: 0.58, irisY: -0.3, hood: 0, cheek: 0.14, tilt: 8, spacing: 0.92 },
  monkey: {
    color: '#82491B', height: 0.835, width: 0.85, tilt: 3, spacing: 0.77, iris: 0.87, irisX: 0.2, irisY: -0.22,
    pupil: 0.58, cheek: 0.16, hood: 0.06, rim: 0, lidLine: 0, shine: 0.65, y: 0.03,
  },
}

/** Every bear's eyes (2026-12-13, matched to the user's picture of a brown bear cub, tuned in the lab on Moon):
 *  round storybook eyes with a golden amber iris by the nose, a big pupil, a thin dark outline, and short, thick, furry brows
 *  arched high above them, the inner end a touch up (kind). Lashes only on a look that asks for them (`lashes`: Mama
 *  Bear, Misty). Every look of a bear or polar bear gets them with no `eye` props of its own (lookEye), anywhere in
 *  the game: a new bear needs nothing. Its iris and brow colors come from its fur (bearEye); a look's own `eye` props
 *  go over all of it. The shape is ROUND_EYE.bear. */
export const BEAR_BROW: Partial<BrowProps> = { style: 'soft', angle: -9, gap: 1.5, length: 0.9, thickness: 2.1, arch: 0.36, soft: 0.45, hairs: 0.5 }

export const DOG_BROW: Partial<BrowProps> = { style: 'comma', color: '#623520', angle: -10, length: 0.86, gap: 2.2, arch: 0.12, inner: 0.9, outer: 0.46 }

/** Every elephant's eyes (2026-12-11, the user's pick, tuned in the lab on the vet's elephant patient): round, the
 *  iris dark brown and looking a little down, a touch of cheek, no lashes, fine line brows set high (the user's elephant picture). Like the bears', every
 *  elephant look gets them with no `eye` props of its own (lookEye); the shape is ROUND_EYE.elephant, the brow color
 *  from the fur (elephantEye). */
export const ELEPHANT_BROW: Partial<BrowProps> = { style: 'line', gap: 1.35, angle: -5 }

/** Shared with the bay macaque and Great Wall runner, whose heads are built outside the rig. */
export const MONKEY_EYE: Partial<EyeProps> = { style: 'round', ...ROUND_EYE.monkey, lashes: false, brow: null }

/** Every raccoon's eyes (2026-12-11, matched to the user's two reference raccoons): round and big, a near-black brown
 *  iris that is mostly pupil, looking a little down, with white round its sides, a big shine, no lashes, and no painted
 *  brows (the head's white brow fur is the brow). They lie straight on the dark mask, which wraps a little higher round
 *  painted eyes (raccoon.ts). Every raccoon look gets them with no `eye` props of its own (lookEye); the shape and
 *  color are ROUND_EYE.raccoon, the same on any fur (the white round the iris keeps it off the dark mask). */
export const RACCOON_EYE: Partial<EyeProps> = { style: 'round', lashes: false, brow: null }

/* Both pandas use the round eyes without brows. The original panda keeps its
 * near-black button eyes, and lashes stay the look's own. */
export const PANDA_EYE: Partial<EyeProps> = { style: 'round', brow: null }

/** Every buffalo's eyes and brows (2026-12-12, the user's pick): Uncle Bird's, or BB's on a look with `lashes`. Both
 *  were tuned in the lab, so a buffalo look gets them with no `eye` props of its own (lookEye). */
export const BUFFALO_EYE: Partial<EyeProps> = { style: 'painted', color: '#3A2418', width: 0.85, height: 0.785, iris: 0.97, irisX: 0, tilt: 7, spacing: 0.825, brow: { style: 'straight', color: '#2F2A3A', thickness: 1.4, angle: -6 } }
export const BUFFALO_LASH_EYE: Partial<EyeProps> = { style: 'painted', color: '#3A2418', width: 1, height: 0.885, iris: 1, irisX: 0.15, tilt: 7, spacing: 0.93, lashes: true, brow: { style: 'comma', angle: -10, gap: 1.4, color: '#53476F' } }

/** Every species starts with a shared pair. Look.eye contains only individual changes, including an explicit
 *  'painted' for faces tuned in that style. A new species must choose its eyes here too. */
const EYE_FOR: Record<Species, (look: Look) => Partial<EyeProps>> = {
  unicorn: () => ({ style: 'painted', brow: { style: 'soft', color: '#805178' } }),
  pony: ({ mane }) => ({ style: 'round', brow: { style: 'bold', color: coatBrow(mane?.[0] ?? '#804A35'), angle: -20, gap: 1.76, length: 0.86, thickness: 0.68, arch: 0.32 } }),
  tiger: ({ dark }) => ({ style: 'round', brow: { style: 'bold', color: dark, angle: -12, gap: 1.4, length: 0.86, thickness: 1.32, arch: 0.24, hairs: 0.44 } }),
  fox: () => FOX_EYE,
  // The wide-cheeked cub has a warm iris with a crescent of white on the outside.
  panda: (look) => isPandaCub(look)
    ? { ...PANDA_EYE, color: '#773F25', iris: 1.045, irisX: 0.16, pupil: 0.79, irisY: -0.17, lidLine: 0.8, rim: 0.75, shine: 1.1 }
    : PANDA_EYE,
  buffalo: ({ lashes }) => (lashes ? BUFFALO_LASH_EYE : BUFFALO_EYE),
  beaver: ({ dark }) => ({ style: 'round', brow: { style: 'swoop', color: dark, gap: 1.3, angle: -5, length: 0.95, peak: 0.46, hairs: 0.43 } }),
  moose: () => ({ style: 'round', brow: { style: 'bushy', color: '#4C3027', angle: -2, gap: 1.45, length: 1.04, arch: 0.21, inner: 0.86, outer: 0.32, soft: 0.48 } }),
  otter: ({ dark }) => ({ style: 'round', brow: { style: 'bold', color: dark, angle: -11, gap: 1.05, length: 1.15, thickness: 1.25, arch: 0.3 } }),
  'sea-otter': () => ({ style: 'round', brow: { style: 'soft', color: '#594142', length: 0.8, gap: 1.18, angle: -4, thickness: 1.3, hairs: 0.4 } }),
  penguin: () => ({ style: 'round', brow: { style: 'dot', color: '#615169', angle: -1, gap: 0.75, thickness: 0.84 } }),
  tern: () => ({ style: 'round', brow: { style: 'comma', color: '#454054', angle: 4, gap: 1.05, slide: 0.12, thickness: 0.91 } }),
  hornbill: () => ({ style: 'round', brow: { style: 'soft', color: '#302235', angle: -6, gap: 0.7, length: 0.72, thickness: 1.12 } }),
  hen: () => ({ style: 'round', lashes: true, brow: { style: 'line', color: '#D9B48C', gap: 0.9, angle: -9, arch: 0.3, thickness: 0.8 } }),
  pelican: () => ({ style: 'round', brow: { style: 'soft', color: '#5C3A2A', thickness: 1.25, gap: 1.05, angle: -8, length: 0.8, arch: 0.3 } }),
  tortoise: () => ({ style: 'round', brow: null }),
  gecko: (look) => geckoEye(look.fur),
  bear: ({ fur }) => withEye(bearEye(fur), { irisX: 0, irisY: -0.16, cheek: 0, rim: 0.32, brow: { gap: 2.2, length: 1.01, inner: 0.9, soft: 0.12, hairs: 0 } }),
  polarbear: (look) => bearEye(look.fur),
  dragon: ({ fur }) => ({ style: 'round', brow: { style: 'bold', color: coatBrow(fur), gap: 1.42, angle: 5, length: 0.94, thickness: 1.18, arch: 0.32, inner: 0.36, outer: 0.24 } }),
  puppy: () => ({ style: 'round', brow: DOG_BROW }),
  elephant: (look) => elephantEye(look.fur),
  monkey: () => MONKEY_EYE,
  raccoon: () => RACCOON_EYE,
}

/** Keep the hue of the pony's mane or dragon's scales, dark enough to see on the face. */
function coatBrow(color: string): string {
  const [h, s, l] = hsl(color)
  return hslHex(h, Math.min(0.5, s), Math.min(0.3, l * 0.62))
}

/** Every gecko's eyes (2026-12-13, matched to the user's reference gecko, tuned in the lab on Tuk): round (lashes are each look's own),
 *  and no hair brows: a thin soft arc in the skin's own hue a shade darker, close over the eye, reads as the fold of
 *  skin over a gecko's eye. The shape is ROUND_EYE.gecko. */
export const GECKO_BROW: Partial<BrowProps> = { style: 'soft', gap: 0.3, angle: -10, length: 1.1, thickness: 0.7, arch: 0.4, peak: 0.5, inner: 0.2, outer: 0.2, soft: 0.3 }

/** A gecko's eyes in its own colors: the amber iris on every gecko; the fold over the eye its skin a shade darker and
 *  a little muted (a blue #86A8E8 gives about #5F80C8). */
export function geckoEye(fur: string): Partial<EyeProps> {
  const [h, s, l] = hsl(fur)
  return { style: 'round', brow: { ...GECKO_BROW, color: hslHex(h, s * 0.72, l * 0.8) } }
}

/** An elephant's eyes in its own colors: the dark brown iris on every elephant (lilac, blue, grey or pink, it reads on
 *  all of them); the brows a deep, muted shade of the fur's own hue (the patient's lilac fur #B9B3D6 gives the user's
 *  pick #3D3446). */
export function elephantEye(fur: string): Partial<EyeProps> {
  const [h, s] = hsl(fur)
  const brow = hslHex(h + 20, Math.min(0.2, s * 0.5), 0.24)
  return { style: 'round', color: '#3A2418', lashes: false, brow: { ...ELEPHANT_BROW, color: brow } }
}

/** A bear's eyes in its own colors: the brows its fur a shade darker (on pale fur, dark enough to show), the iris a
 *  golden amber in a brown bear's own hue (for example #8A5232 gives about the picture's amber); grey, cream or white
 *  fur keeps a warm brown iris. */
export function bearEye(fur: string): Partial<EyeProps> {
  const n = parseInt(fur.slice(1), 16)
  const rgb = [n >> 16, (n >> 8) & 255, n & 255]
  const [h, s, l] = hsl(fur)
  const chroma = (Math.max(...rgb) - Math.min(...rgb)) / 255
  const color = chroma > 0.15 ? hslHex(h + 10, Math.min(0.76, Math.max(0.5, s * 1.6)), 0.44) : '#8A5220'
  const k = Math.min(0.6, 0.42 / Math.max(l, 0.01))
  const brow = '#' + rgb.map((v) => Math.round(v * k).toString(16).padStart(2, '0')).join('').toUpperCase()
  // On white or cream fur the dark outline all round reads as glasses: keep it faint there.
  const pale = l > 0.75 ? { lidLine: 0.35, rim: 0.2 } : {}
  return { style: 'round', color, ...pale, brow: { ...BEAR_BROW, color: brow } }
}

/** The same starting point for the lab and the game. */
export function lookEye(look: Look): Partial<EyeProps> {
  return withEye(EYE_FOR[look.species](look), look.eye ?? {})
}

function hsl(c: string): [number, number, number] {
  const n = parseInt(c.slice(1), 16)
  const r = (n >> 16) / 255, g = ((n >> 8) & 255) / 255, b = (n & 255) / 255
  const max = Math.max(r, g, b), min = Math.min(r, g, b), l = (max + min) / 2, d = max - min
  if (!d) return [0, 0, l]
  const s = d / (1 - Math.abs(2 * l - 1))
  const h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [(h * 60 + 360) % 360, s, l]
}

function hslHex(h: number, s: number, l: number): string {
  const f = (n: number) => {
    const k = (n + h / 30) % 12
    return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))))
  }
  return '#' + [f(0), f(8), f(4)].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase()
}

/** The most each number may go either way (the lab's sliders use the same). */
export const EYE_RANGE = {
  width: [0.75, 1.3],
  height: [0.685, 1.3],
  iris: [0.6, 1.2],
  irisX: [0, 1],
  pupil: [0.4, 0.85],
  irisY: [-0.3, 0.3],
  hood: [0, 1.2],
  cheek: [0, 0.6],
  tilt: [-4, 16],
  spacing: [0.77, 1.3],
  y: [-0.1, 0.1],
  lashCount: [2, 7],
  lashLength: [0.6, 1.8],
  patch: [0.7, 1.6],
  lidLine: [0, 1],
  rim: [0, 1],
  shine: [0.3, 1.3],
  lidShow: [0, 1],
  plain: [0, 1],
} as const satisfies Record<string, readonly [number, number]>

type EyeNumber = keyof typeof EYE_RANGE

/** Each eyebrow style's starting shape: how thick it is at its fullest (`thick`, eye half-heights), how much of the
 *  eye it spans (`span`), and the shape and paint props a look can set over it (BrowProps: arch, peak, inner, outer,
 *  soft, hairs). `line`, `bold`, `swoop` and `dot` are from the user's four reference pictures (2026-12-12). */
export const BROW_STYLE: Record<BrowStyle, { thick: number; span: number } & Pick<BrowProps, 'arch' | 'peak' | 'inner' | 'outer' | 'soft' | 'hairs'>> = {
  soft: { thick: 0.095, span: 1, arch: 0.17, peak: 0.45, inner: 0.65, outer: 0.1, soft: 0.1, hairs: 0 },
  line: { thick: 0.07, span: 1.04, arch: 0.24, peak: 0.42, inner: 0.4, outer: 0.05, soft: 0.35, hairs: 0.45 },
  bold: { thick: 0.16, span: 0.96, arch: 0.2, peak: 0.52, inner: 0.3, outer: 0.08, soft: 0.3, hairs: 0.3 },
  swoop: { thick: 0.16, span: 0.92, arch: 0.3, peak: 0.6, inner: 1, outer: 0.05, soft: 0.45, hairs: 0.25 },
  comma: { thick: 0.12, span: 0.55, arch: 0.16, peak: 0.55, inner: 0.65, outer: 0.1, soft: 0.1, hairs: 0 },
  dot: { thick: 0.115, span: 0.34, arch: 0.07, peak: 0.5, inner: 1, outer: 0.75, soft: 0.2, hairs: 0 },
  straight: { thick: 0.11, span: 1, arch: 0.06, peak: 0.5, inner: 0.65, outer: 0.1, soft: 0.1, hairs: 0 },
  bushy: { thick: 0.2, span: 1, arch: 0.12, peak: 0.45, inner: 0.7, outer: 0.2, soft: 0.3, hairs: 0.8 },
}

const BROW_PLACE = { color: '#7A4A38', gap: 1, slide: 0, angle: 0, length: 1, thickness: 1 }

/** The standard eyebrow (a soft arc in a warm brown). */
export const BROW_DEFAULTS: BrowProps = browOf('soft')

/** A style's eyebrow with nothing set over it. */
function browOf(style: BrowStyle): BrowProps {
  const { arch, peak, inner, outer, soft, hairs } = BROW_STYLE[style]
  return { style, ...BROW_PLACE, arch, peak, inner, outer, soft, hairs }
}

/** The most each eyebrow number may go either way. */
export const BROW_RANGE = {
  gap: [0.3, 2.2],
  slide: [-0.5, 0.5],
  angle: [-25, 25],
  length: [0.5, 1.4],
  thickness: [0.4, 2.2],
  arch: [-0.15, 0.5],
  peak: [0.2, 0.8],
  inner: [0, 1],
  outer: [0, 1],
  soft: [0, 1],
  hairs: [0, 1],
} as const satisfies Record<(typeof BROW_NUMBERS)[number], readonly [number, number]>

/** The props for a look's eyebrows (theirs over their style's, kept in range), or null for none. */
export function browProps(own?: Partial<BrowProps> | null): BrowProps | null {
  if (!own) return null
  const out = browOf(own.style && BROW_STYLES.includes(own.style) ? own.style : 'soft')
  if (own.color && /^#[0-9a-f]{6}$/i.test(own.color)) out.color = own.color
  for (const k of BROW_NUMBERS) {
    const [lo, hi] = BROW_RANGE[k]
    const v = own[k] === undefined ? NaN : Number(own[k])
    if (Number.isFinite(v)) out[k] = Math.min(hi, Math.max(lo, v))
  }
  return out
}

/** The props for a look's eyes: theirs over their animal's (SPECIES_EYE, or ROUND_EYE for round eyes) over the
 *  standard's, each number kept in its range. */
export function eyeProps(own?: Partial<EyeProps>, species?: Species): EyeProps {
  const base = own?.style === 'round' ? { ...ROUND_DEFAULTS, ...(species && ROUND_EYE[species]) } : species && SPECIES_EYE[species]
  const out: EyeProps = { ...EYE_DEFAULTS, ...base, ...own }
  for (const k of Object.keys(EYE_RANGE) as EyeNumber[]) {
    const [lo, hi] = EYE_RANGE[k]
    const v = Number(out[k])
    out[k] = Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : (EYE_DEFAULTS[k] as number)
  }
  out.lashCount = Math.round(out.lashCount ?? 3)
  if (!/^#[0-9a-f]{6}$/i.test(out.color)) out.color = EYE_DEFAULTS.color
  if (!EYE_STYLES.includes(out.style)) out.style = EYE_DEFAULTS.style
  return out
}

/** What the painter needs: the props, plus heavy, kind old lids in the face's color over the top of the eye. */
export interface EyeLook extends EyeProps {
  lid?: string
}

/** The picture's shapes for some props, in eye half-heights (the eye's own: `height` makes the half-height bigger). */
function shapes(look: EyeLook) {
  // The width stays as wide when the eye grows taller, and never so wide the lashes run off the picture.
  const A = Math.min(1.4, (EYE.width * look.width) / look.height)
  // The iris keeps its shape however wide or tall the eye is (one scale both ways, so it never stretches): `iris` sizes
  // it (1: the standard's), a wider eye grows it a little (the square root of how much wider), and it shrinks whole to
  // stay inside the eye. Its inner edge is the eye's inner edge (toward the nose), or with `irisX` it slides out toward
  // the eye's middle; `irisY` moves it up or down (the white clips it).
  const k = Math.min(look.iris * Math.sqrt(A / EYE.width), (A * 0.86) / EYE.iris[0], 0.97 / EYE.iris[1])
  const ia = EYE.iris[0] * k
  const ib = EYE.iris[1] * k
  const icx = (A - ia - 0.02) * (1 - look.irisX)
  const icy = EYE.irisAt[1] + look.irisY
  // The pupil and shine go with the iris.
  const pupil = [EYE.pupil[0] * (ia / EYE.iris[0]), EYE.pupil[1] * (ib / EYE.iris[1])] as const
  const pupilAt = [icx + EYE.pupilAt[0], icy + EYE.pupilAt[1]] as const
  const shine = [icx + (EYE.shine[0] - EYE.irisAt[0]) * k, icy + (EYE.shine[1] - EYE.irisAt[1]) * k, EYE.shine[2] * k] as const
  return { A, ia, ib, icx, icy, pupil, pupilAt, shine, tilt: (look.tilt * Math.PI) / 180, reach: reachOf(A, look) }
}

/** How far the picture must reach (half its size, in half-heights) for an eye `A` half-heights wide and its lashes
 *  (longer round lashes need more room). */
const reachOf = (A: number, look: EyeLook) => Math.max(EYE.reach, A + 0.42) + (look.style === 'round' && look.lashes ? 0.45 * Math.max(0, (look.lashLength ?? 1) - 1) : 0)

// ---- The picture ----

type RGB = [number, number, number]
const hex = (h: string): RGB => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const clamp01 = (t: number) => (t < 0 ? 0 : t > 1 ? 1 : t)
/** (Math.hypot is many times slower, and these run for every pixel of a picture.) */
const hyp = (x: number, y: number) => Math.sqrt(x * x + y * y)
const smooth = (e0: number, e1: number, x: number) => {
  const t = clamp01((x - e0) / (e1 - e0))
  return t * t * (3 - 2 * t)
}

function toHsl([r, g, b]: RGB): [number, number, number] {
  r /= 255
  g /= 255
  b /= 255
  const mx = Math.max(r, g, b)
  const mn = Math.min(r, g, b)
  const l = (mx + mn) / 2
  const d = mx - mn
  if (d < 1e-6) return [0, 0, l]
  const s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn)
  const h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}
function fromHsl(h: number, s: number, l: number): RGB {
  if (s < 1e-6) return [l * 255, l * 255, l * 255]
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const k = (t: number) => {
    t = t - Math.floor(t)
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return [k(h + 1 / 3) * 255, k(h) * 255, k(h - 1 / 3) * 255]
}

/** The lid line and lashes: a warm, very dark brown (the modelled Kaylee's). */
const LINE = hex('#2E1A16')
/** The round eye's lid line: a softer warm brown than LINE (2026-12-11, the user's note: more subtle at the top). */
const ROUND_LINE = hex('#5A3A34')
const WHITE: RGB = [255, 255, 255]
const LID_SHADE = hex('#D6CEE2')
const EDGE_SHADE = hex('#E4DDEA')
/** The round eye's: a white a hair cool, the lid's shadow (lavender, like the toon shadow band), the socket's, and the
 *  faint line along the bottom. */
const EYE_WHITE = hex('#FDFBFF')
const LID_SHADOW = hex('#5B4A78')
const SOCKET = hex('#3A2438')
const LOWER_LINE = hex('#6E4E58')
/** The shown upper lid's shade over the face (EyeProps.lidShow). */
const LID_SKIN = hex('#8A5230')

/** A quick test for a pixel that can't be within `margin` of the eye (the ellipse `A` wide, 1 tall) or in a lash's
 *  box: most of a picture is empty, and the full sums for those pixels were most of the time a slider step took.
 *  (ellipse() is never less than (k - 1) * min(A, 1) out there, k the pixel's distance in eye radii.) */
/** A clear pixel: the line's color with no alpha (so the picture's edge never blends toward black). */
function clear(out: Uint8Array, k: number) {
  out[k] = LINE[0]
  out[k + 1] = LINE[1]
  out[k + 2] = LINE[2]
}

function emptyTest(A: number, margin: number, strokes: readonly Stroke[], px: number) {
  const k2 = (1 + (margin + px) / Math.min(A, 1)) ** 2
  return (x: number, y: number) => {
    if ((x / A) ** 2 + y * y < k2) return false
    for (const s of strokes) if (x >= s.box[0] - px && x <= s.box[2] + px && y >= s.box[1] - px && y <= s.box[3] + px) return false
    return true
  }
}

/** A signed distance (negative inside) to the ellipse at (cx, cy) with half-axes (a, b): close enough near its edge. */
function ellipse(x: number, y: number, cx: number, cy: number, a: number, b: number) {
  const qx = (x - cx) / a
  const qy = (y - cy) / b
  const k = hyp(qx, qy)
  if (k < 1e-6) return -Math.min(a, b)
  const g = hyp(qx / a, qy / b) / k
  return (k - 1) / g
}

/** Linear between [angle in degrees, value] points (flat past the ends). */
function profile(pts: readonly (readonly [number, number])[], t: number) {
  if (t <= pts[0][0]) return pts[0][1]
  for (let i = 1; i < pts.length; i++) {
    if (t <= pts[i][0]) {
      const [t0, v0] = pts[i - 1]
      const [t1, v1] = pts[i]
      return v0 + ((v1 - v0) * (t - t0)) / (t1 - t0)
    }
  }
  return pts[pts.length - 1][1]
}

/** How thick the upper lid line is (inward from the eye's edge) at each angle round the eye: 0° the outer corner, 90°
 *  the top, 180° the nose's side. */
const LID: readonly (readonly [number, number])[] = [
  [-6, 0],
  [10, 0.17],
  [35, 0.27],
  [65, 0.25],
  [95, 0.18],
  [125, 0.1],
  [150, 0.04],
  [168, 0],
]

/** A tapered stroke along a quadratic curve (p0 → c → p1), `r0` thick at p0 down to a point at p1: its distance. */
interface Stroke {
  pts: [number, number][]
  r: number[]
  box: [number, number, number, number]
}
function stroke(p0: [number, number], c: [number, number], p1: [number, number], r0: number): Stroke {
  const pts: [number, number][] = []
  const r: number[] = []
  const n = 14
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const u = 1 - t
    pts.push([u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]])
    r.push(r0 * Math.pow(1 - t, 0.85) + 0.004)
  }
  const xs = pts.map((p) => p[0])
  const ys = pts.map((p) => p[1])
  return { pts, r, box: [Math.min(...xs) - r0, Math.min(...ys) - r0, Math.max(...xs) + r0, Math.max(...ys) + r0] }
}
function strokeDistance(s: Stroke, x: number, y: number) {
  if (x < s.box[0] || x > s.box[2] || y < s.box[1] || y > s.box[3]) return 1
  let best = 1
  for (let i = 1; i < s.pts.length; i++) {
    const [ax, ay] = s.pts[i - 1]
    const [bx, by] = s.pts[i]
    const dx = bx - ax
    const dy = by - ay
    const t = clamp01(((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1))
    const d = hyp(x - ax - dx * t, y - ay - dy * t) - (s.r[i - 1] + (s.r[i] - s.r[i - 1]) * t)
    if (d < best) best = d
  }
  return best
}

/** A point on the eye's edge at `deg` from the outer corner, and the way out from it there. */
function edgeAt(A: number, deg: number): { at: [number, number]; out: [number, number] } {
  const a = (deg * Math.PI) / 180
  const n = [-Math.cos(a) / A, Math.sin(a)]
  const l = hyp(n[0], n[1])
  return { at: [-A * Math.cos(a), Math.sin(a)], out: [n[0] / l, n[1] / l] }
}

/** The wing at the end of the lid line, and two lash flicks above it. */
function lashStrokes(A: number): Stroke[] {
  const flick = (deg: number, len: number, r0: number, sweep: number) => {
    const { at, out } = edgeAt(A, deg)
    // Leaning out toward the outer side, curling up a little at the tip.
    const d = [out[0] - sweep, out[1] + 0.1]
    const l = hyp(d[0], d[1])
    const dir: [number, number] = [d[0] / l, d[1] / l]
    const base: [number, number] = [at[0] - out[0] * 0.04, at[1] - out[1] * 0.04]
    const tip: [number, number] = [base[0] + dir[0] * len, base[1] + dir[1] * len + 0.04]
    const mid: [number, number] = [base[0] + dir[0] * len * 0.55, base[1] + dir[1] * len * 0.55 - 0.015]
    return stroke(base, mid, tip, r0)
  }
  // The wing: the lid line's outer end drawn out to a point.
  const { at } = edgeAt(A, 12)
  const wing = stroke([at[0] + 0.1, at[1] + 0.02], [at[0] - 0.06, at[1] - 0.01], [at[0] - 0.2, at[1] - 0.07], 0.11)
  return [wing, flick(34, 0.19, 0.075, 0.6), flick(56, 0.15, 0.06, 0.5)]
}

/** `lash(deg, dx, dy, r0)`: a plump lash from the edge of the eye at `deg`, `dx` out and `dy` up to its point. */
const plumpLash = (A: number) => (deg: number, dx: number, dy: number, r0: number) => {
  const { at, out } = edgeAt(A, deg)
  const base: [number, number] = [at[0] - out[0] * 0.03, at[1] - out[1] * 0.03]
  return stroke(base, [base[0] + dx * 0.6, base[1] + dy * 0.35], [base[0] + dx, base[1] + dy], r0)
}

export const TOY_EYES: Record<'vinyl' | 'doll', ToyEye> = {
  // Mom's, measured off the eyes baked on her first model: a thin brown lid and three lashes fanned out.
  vinyl: {
    width: 1.01, iris: 0.93, squash: 0.9, irisAt: 0.02,
    lid: 0.13, round: [[-22, 0], [5, 0.55], [40, 0.95], [75, 1], [105, 0.8], [140, 0.3], [175, 0]],
    line: hex('#54280F'), lash: hex('#74401C'),
    lashes: (A) => [plumpLash(A)(27, -0.42, 0.1, 0.15), plumpLash(A)(42, -0.48, 0.3, 0.17), plumpLash(A)(58, -0.4, 0.3, 0.15)],
    shine: [0.33, 0.36, 0.265], shade: [1.25, 0.58, -0.75, 0.85],
  },
  // Kaylee's, measured off the ones on her first model: a tall oval iris as high as the eye, tucked under a lid twice as
  // heavy, dark all over with a warm glow along the bottom, one shine high up, and three short flicks at the outer end.
  doll: {
    width: 0.967, iris: 0.985, squash: 0.78, irisAt: 0.01,
    lid: 0.27, round: [[-4, 0], [8, 0.4], [25, 0.8], [50, 1], [90, 1], [115, 0.8], [140, 0.42], [165, 0.14], [185, 0]],
    line: hex('#33170B'), lash: hex('#33170B'),
    lashes: (A) => [plumpLash(A)(8, -0.3, 0.1, 0.17), plumpLash(A)(22, -0.36, 0.2, 0.17), plumpLash(A)(36, -0.38, 0.29, 0.16)],
    shine: [0.37, 0.48, 0.21], shade: [1.2, 0.42, -0.9, -0.1],
  },
}
const toyEye = (look: EyeLook) => (look.style === 'vinyl' || look.style === 'doll' ? TOY_EYES[look.style] : null)

/** A toy eye's shapes for some props, in eye half-heights. (`reach` leaves room for a heavy lid on an eye wide with surprise.) */
function toyShapes(toy: ToyEye, look: EyeLook) {
  const A = Math.min(1.4, (toy.width * look.width) / look.height)
  const r = Math.min(toy.iris * look.iris, Math.max(0.97, toy.iris), A / toy.squash)
  return { A, r, toy, squash: toy.squash, cx: (A - r * toy.squash) * (1 - look.irisX), cy: toy.irisAt + look.irisY, tilt: (look.tilt * Math.PI) / 180, reach: Math.max(reachOf(A, look), 1.26 * (1 + toy.lid)) }
}

/** A toy eye's picture without its iris (paintEye for TOY_EYES' styles; lids.ts draws the iris over the white): a white
 *  shaded lavender beside the iris, a brown lid over the top that fades out down the nose's side, and lashes. */
function paintToy(toy: ToyEye, look: EyeLook, size: number): Uint8Array {
  const out = new Uint8Array(size * size * 4)
  const { A, r, squash, cx, cy, tilt, reach } = toyShapes(toy, look)
  const px = (2 * reach) / size
  const cov = (d: number) => clamp01(0.5 - d / px)
  const strokes = look.lashes ? toy.lashes(A) : []
  const tc = Math.cos(tilt)
  const ts = Math.sin(tilt)
  const empty = emptyTest(A, toy.lid, strokes, px)
  for (let j = 0; j < size; j++) {
    const y0 = ((j + 0.5) / size) * 2 * reach - reach
    for (let i = 0; i < size; i++) {
      const x0 = ((i + 0.5) / size) * 2 * reach - reach
      const x = x0 * tc + y0 * ts
      const y = y0 * tc - x0 * ts
      const k = (j * size + i) * 4
      if (empty(x, y)) {
        clear(out, k)
        continue
      }
      let c: RGB = toy.line
      let a = 0
      const over = (col: RGB, alpha: number) => {
        if (alpha <= 0) return
        const na = alpha + a * (1 - alpha)
        c = mix(c, col, a <= 0 ? 1 : alpha / na)
        a = na
      }
      for (const st of strokes) {
        const d = strokeDistance(st, x, y)
        // (Lighter along the middle, so the three read apart where they meet.)
        if (d < px) over(mix(toy.line, toy.lash, smooth(-0.01, -0.07, d)), cov(d))
      }
      const dE = ellipse(x, y, 0, 0, A, 1)
      const deg = (Math.atan2(y, -x / A) * 180) / Math.PI
      // The lid: a brown band outside the white, fullest over the top.
      const lid = toy.lid * profile(toy.round, deg)
      if (lid > 0) over(toy.line, cov(dE - lid) * smooth(0, 0.03, lid))
      // The white, with a soft fold of shade on the iris's outer side (not below, where a look up would bare it) and under
      // the lid.
      const gap = ellipse(x, y, cx, cy, r * squash, r)
      // (Plain white under the iris: it would tint the shine.)
      const bare = smooth(-0.06, -0.02, gap)
      let w = mix(WHITE, LID_SHADE, smooth(0.12, 0, gap) * 0.6 * smooth(-0.15, -0.5, x) * bare)
      w = mix(w, LID_SHADE, smooth(0.35, 0.95, y) * 0.75 * bare)
      over(mix(w, EDGE_SHADE, smooth(-0.12, 0, dE) * 0.6 * bare), cov(dE))
      // The iris's own edge where it meets the face on the nose's side and below.
      over(toy.line, cov(Math.abs(dE + 0.012) - 0.02) * smooth(0.05, 0, gap) * smooth(-0.2, 0.25, x) * 0.7)
      out[k] = Math.round(c[0])
      out[k + 1] = Math.round(c[1])
      out[k + 2] = Math.round(c[2])
      out[k + 3] = Math.round(a * 255)
    }
  }
  return out
}

/** The round eye's shapes for some props (EyeProps.style 'round'), in eye half-heights. */
function roundShapes(look: EyeLook) {
  const A = Math.min(1.4, (EYE.width * look.width) / look.height)
  // The iris: round, sized by `iris` (a wider eye grows it a little), never wider than the eye leaves room for.
  const r = Math.min(ROUND.iris * look.iris * Math.sqrt(A / EYE.width), A - 0.06)
  // Across: `irisX` 0 has it as near the nose as the white allows, 1 in the middle. Up: a touch above the middle, so
  // the lid hides its top (`irisY` moves it).
  // (A plain one goes all the way to the nose's side, tucked a hair under the edge.)
  const cx = (A - r - 0.06 + 0.09 * (look.plain ?? 0)) * (1 - look.irisX)
  const cy = ROUND.irisAt + look.irisY
  // The upper lid's edge: the eye's own curve, lower and flatter with `hood` (an ellipse as wide as the eye, less
  // tall). The lower one's: the top of the cheek, a wide ellipse under the eye, pushed up into it with `cheek` (a
  // smile). Each a distance, negative inside the eye, so the outline keeps its weight round the corners.
  const lidB = 1 - ROUND.hoodDrop * look.hood
  const lidTo = (x: number, y: number) => (y > 0 && look.hood > 0 ? ellipse(x, y, 0, 0, A, lidB) : -Infinity)
  const [ca, cb] = [A * 1.35, 0.75]
  const cheekY = -1 - cb + ROUND.cheekRise * look.cheek
  const cheekTo = (x: number, y: number) => (look.cheek > 0 ? -ellipse(x, y, 0, cheekY, ca, cb) : -Infinity)
  return { A, r, cx, cy, lidTo, cheekTo, tilt: (look.tilt * Math.PI) / 180, reach: reachOf(A, look) }
}

/** The round eye's picture (paintEye for EyeProps.style 'round'), lit from one side for both eyes (`flip` paints the
 *  right eye's, whose picture is mirrored onto the face, so its shine lands on the same side as the left's). A glossy
 *  ball sunk into the face: the upper lid's heavy line and the shadow it casts over the top of the white and the iris;
 *  the white rounded off toward its edge; an iris darker under the lid and round its rim, glowing up from the bottom; a
 *  soft pupil; a big shine and a small glint; a faint warm line along the bottom; a soft socket shadow round it all;
 *  with `lashes`, three sweeping out from the outer top. */
function paintRound(look: EyeLook, size: number, flip = false, socket = false): Uint8Array {
  const out = new Uint8Array(size * size * 4)
  const { A, r, cx, cy, lidTo, cheekTo, tilt, reach } = roundShapes(look)
  const px = (2 * reach) / size
  const cov = (d: number) => clamp01(0.5 - d / px)
  const [h, s, l] = toHsl(hex(look.color))
  const mid = hex(look.color)
  const deep = fromHsl(h, Math.min(1, s * 1.1), l * 0.42)
  const rim = fromHsl(h, Math.min(1, s * 0.9), l * 0.22)
  const glow = fromHsl(h, Math.min(1, s * 1.2 + 0.1), Math.min(0.8, l + (1 - l) * 0.5))
  const pupil = fromHsl(h, s * 0.35, 0.05)
  const pr = r * look.pupil
  // The light comes from the nose's side of the left eye (+x) and the outer side of the right one.
  const lx = flip ? -1 : 1
  // (A small shine is one crisp dot: brighter, and the glint fades out with it.)
  const shine = look.shine ?? 1
  const shineK = ROUND.shineK + (1 - ROUND.shineK) * clamp01((1 - shine) / 0.5)
  const glintK = smooth(0.5, 0.85, shine)
  const [sx, sy, sa, sb] = [cx + lx * ROUND.shine[0] * r, cy + ROUND.shine[1] * r, ROUND.shine[2] * r * shine, ROUND.shine[3] * r * shine]
  const [gx, gy, gr] = [cx - lx * ROUND.glint[0] * r, cy + ROUND.glint[1] * r, ROUND.glint[2] * r]
  const lidLine = look.lidLine ?? 0
  const rimK = look.rim ?? 0
  const lineColor = mix(ROUND_LINE, LINE, lidLine)
  const lidShow = look.hood > 0 ? (look.lidShow ?? 0) : 0
  const strokes = look.lashes ? roundLashes(A, 1 - ROUND.hoodDrop * look.hood, look.lashCount ?? 3, look.lashLength ?? 1) : []
  const lidColor = look.lid ? hex(look.lid) : null
  const tc = Math.cos(tilt)
  const ts = Math.sin(tilt)
  // (Nothing is drawn past the socket's shadow.)
  const empty = emptyTest(A, ROUND.socket[0], strokes, px)
  for (let j = 0; j < size; j++) {
    const y0 = ((j + 0.5) / size) * 2 * reach - reach
    for (let i = 0; i < size; i++) {
      const x0 = ((i + 0.5) / size) * 2 * reach - reach
      const x = x0 * tc + y0 * ts
      const y = y0 * tc - x0 * ts
      if (empty(x, y)) {
        clear(out, (j * size + i) * 4)
        continue
      }
      let c: RGB = LINE
      let a = 0
      const over = (col: RGB, alpha: number) => {
        if (alpha <= 0) return
        const na = alpha + a * (1 - alpha)
        c = mix(c, col, a <= 0 ? 1 : alpha / na)
        a = na
      }
      // The eye's opening: the ellipse, under the upper lid's edge and over the lower one's.
      const dE = ellipse(x, y, 0, 0, A, 1)
      const dTop = lidTo(x, y)
      const dBot = cheekTo(x, y)
      const d = Math.max(dE, dTop, dBot)
      // Round the eye from the outer corner (0° out, 90° up, 180° toward the nose), for the outline's weight: 1 along
      // the lid, none along the bottom.
      const up = Math.max(rimK * 0.8, profile(ROUND_LID, (Math.atan2(y, -x / A) * 180) / Math.PI))
      const line = (ROUND.line[0] + (ROUND.line[1] - ROUND.line[0]) * up) * (1 + 0.5 * lidLine)
      // The socket: a soft shadow on the face round the eye, deepest above it (the brow bone over the lid).
      if (d > 0 && d < ROUND.socket[0]) over(SOCKET, ROUND.socket[1] * (1 - smooth(0, ROUND.socket[0], d)) * (0.55 + 0.45 * smooth(-0.6, 0.9, y)))
      // The lid itself (`lidShow`): the part of the ball the hood covers, the face a shade darker (a see-through warm
      // shadow, so it suits any fur), deeper toward the lid's edge, with a fine crease along its top.
      if (lidShow > 0 && dTop > 0 && dE < 0.05 && dBot <= 0) {
        over(LID_SKIN, lidShow * (0.2 + 0.14 * smooth(0.3, 0, dTop)) * cov(dE))
        over(lineColor, lidShow * 0.45 * cov(Math.abs(dE + 0.012) - 0.014) * smooth(0, 0.25, y))
      }
      if (d < line) {
        // The white: a ball, rounded off toward its edge and lit a little from below.
        let w = mix(EYE_WHITE, EDGE_SHADE, smooth(-0.42, 0, dE) * 0.8)
        w = mix(w, WHITE, smooth(-0.3, -0.9, y) * 0.5)
        over(w, cov(d))
        const q = hyp(x - cx, y - cy) / r
        const dI = (q - 1) * r
        if (!socket && dI < px) {
          // The iris: a darker rim, darker toward the top, glowing up from the bottom, with faint spokes.
          const qy = (y - cy) / r
          let col = mix(mid, deep, smooth(-0.15, 0.85, qy) * 0.8)
          col = mix(col, glow, smooth(-0.05, -0.85, qy) * smooth(look.pupil * 0.8, 0.9, q) * 0.85)
          const spoke = Math.sin(Math.atan2(y - cy, x - cx) * 26) * 0.07 * smooth(look.pupil, 0.9, q) * (1 - smooth(0.85, 1, q))
          col = mix(col, spoke > 0 ? glow : deep, Math.abs(spoke))
          col = mix(col, rim, smooth(0.8, 1, q) * 0.9)
          over(col, Math.min(cov(dI), cov(d)))
          // The pupil: big, soft at its edge.
          over(pupil, smooth(0.04, -0.04, (q * r - pr) / r) * cov(d))
        }
        // The lid's shadow over the top of the eye, the white and the iris alike.
        over(LID_SHADOW, smooth(-ROUND.shadow, 0, Math.max(dE, dTop)) * smooth(-0.2, 0.55, y) * ROUND.shadowK * cov(d))
        // The shine (an oval, leaning with the light) and the glint.
        if (!socket) over(WHITE, cov(ellipse(x, y, sx, sy, sa, sb)) * cov(d) * shineK)
        if (!socket) over(WHITE, cov(hyp(x - gx, y - gy) - gr) * cov(d) * 0.95 * ROUND.shineK * glintK)
        // Heavy lids: the face's color over the top of the eye.
        if (lidColor) over(lidColor, cov(0.2 + 0.08 * (1 - (x / A) ** 2) - y) * cov(d))
        // The outline: heavy along the top (the lid), a faint warm line along the bottom.
        const ring = Math.min(cov(-d - 0.004), cov(d - line))
        over(mix(LOWER_LINE, lineColor, smooth(0.15, 0.55, up)), ring * (0.5 + 0.5 * smooth(0, 0.4, up)))
      }
      // (Lashes grow out of the lid line: none of their root shows on the white.)
      for (const st of strokes) {
        const sd = strokeDistance(st, x, y)
        if (sd < px) over(LINE, cov(sd) * cov(-d))
      }
      const k = (j * size + i) * 4
      out[k] = Math.round(c[0])
      out[k + 1] = Math.round(c[1])
      out[k + 2] = Math.round(c[2])
      out[k + 3] = Math.round(a * 255)
    }
  }
  return out
}

/** The round eye's lashes: three sweeping out from the outer top of the lid line, wide at the lid and curling up to a
 *  fine point (the elephant calf's, the stork's). With another `count`, a fan of finer ones from the outer corner to
 *  the top of the lid, longest in the middle (the donkey foal's); `length` makes any of them longer. */
function roundLashes(A: number, lidB: number, count = 3, length = 1): Stroke[] {
  const lash = (deg: number, len: number, r0: number, lean: number) => {
    const e = edgeAt(A, deg)
    // (On the lid's edge, wherever `hood` brought it down to.)
    const at: [number, number] = [e.at[0], e.at[1] * lidB]
    const out = e.out
    // Out from the lid, leaning toward the outer side, then curling up at the tip.
    const side: [number, number] = [-out[1], out[0]]
    const base: [number, number] = [at[0] - out[0] * 0.09, at[1] - out[1] * 0.09]
    const mid: [number, number] = [base[0] + (out[0] + side[0] * lean) * len * 0.6, base[1] + (out[1] + side[1] * lean) * len * 0.6]
    const tip: [number, number] = [mid[0] + (out[0] + side[0] * lean * 0.2) * len * 0.45, mid[1] + (out[1] + side[1] * lean * 0.2) * len * 0.45 + len * 0.3]
    return stroke(base, mid, tip, r0)
  }
  if (count === 3) return [lash(12, 0.34 * length, 0.12, 0.55), lash(32, 0.42 * length, 0.13, 0.6), lash(54, 0.34 * length, 0.11, 0.65)]
  const thick = 0.125 * Math.sqrt(3 / count)
  return Array.from({ length: count }, (_, i) => {
    const t = i / (count - 1)
    return lash(14 + 56 * t, (0.32 + 0.1 * Math.sin(Math.PI * Math.min(1, t * 1.25))) * length, thick * (1 - 0.15 * t), 0.5 + 0.2 * t)
  })
}

/** The eye's picture, `size` pixels square, rows from the bottom (as a texture's v): RGBA, see-through round it.
 *  `flip`: the right eye's (round eyes are lit from one side, so its picture isn't just the left one's mirrored). */
export function paintEye(look: EyeLook, size = 512, flip = false, socket = false): Uint8Array {
  if (look.style === 'round') return paintRound(look, size, flip, socket)
  const toy = toyEye(look)
  if (toy) return paintToy(toy, look, size)
  const out = new Uint8Array(size * size * 4)
  const { A, ia, ib, icx, icy, pupil: [pa, pb], pupilAt: [pcx, pcy], shine: [sx, sy, sr], tilt, reach } = shapes(look)
  const px = (2 * reach) / size
  /** Coverage of a shape at signed distance d (antialiased over a pixel). */
  const cov = (d: number) => clamp01(0.5 - d / px)

  const [h, s, l] = toHsl(hex(look.color))
  const mid = hex(look.color)
  const deep = fromHsl(h, Math.min(1, s * 1.05), l * 0.42)
  const lit = fromHsl(h, Math.min(1, s * 1.08), Math.min(0.8, l + (1 - l) * 0.24))
  const pupil = fromHsl(h, s * 0.7, l * 0.24)
  const strokes = look.lashes ? lashStrokes(A) : []
  const lidK = look.lashes ? 1 : 0.8
  const lidColor = look.lid ? hex(look.lid) : null

  const tc = Math.cos(tilt)
  const ts = Math.sin(tilt)
  // (Nothing is drawn past the eye's soft edge.)
  const empty = emptyTest(A, 0.06, strokes, px)
  for (let j = 0; j < size; j++) {
    const y0 = ((j + 0.5) / size) * 2 * reach - reach
    for (let i = 0; i < size; i++) {
      const x0 = ((i + 0.5) / size) * 2 * reach - reach
      // (Turned so the top leans out.)
      const x = x0 * tc + y0 * ts
      const y = y0 * tc - x0 * ts
      if (empty(x, y)) {
        clear(out, (j * size + i) * 4)
        continue
      }
      let c: RGB = LINE
      let a = 0
      const over = (col: RGB, alpha: number) => {
        if (alpha <= 0) return
        const na = alpha + a * (1 - alpha)
        c = mix(c, col, a <= 0 ? 1 : alpha / na)
        a = na
      }
      const dE = ellipse(x, y, 0, 0, A, 1)
      // Round the eye from the outer corner: 0° out, 90° up, 180° toward the nose.
      const deg = (Math.atan2(y, -x / A) * 180) / Math.PI
      if (dE < 0.06) {
        // The white: shaded under the lid and soft at its edge.
        let w = mix(WHITE, LID_SHADE, smooth(0.25, 0.85, y) * 0.9)
        w = mix(w, EDGE_SHADE, smooth(-0.14, 0, dE) * 0.8)
        over(w, cov(dE))
        // The iris, inside the eye.
        const dI = ellipse(x, y, icx, icy, ia, ib)
        if (!socket && dI < px) {
          const qy = (y - icy) / ib
          const rho = hyp((x - icx) / ia, qy)
          let col = mix(mid, deep, smooth(-0.2, 0.85, qy) * 0.9)
          col = mix(col, lit, smooth(-0.35, -0.95, qy) * 0.55 * (1 - smooth(0.9, 1, rho)))
          col = mix(col, deep, smooth(0.75, 1, rho) * 0.55)
          col = mix(col, pupil, smooth(0.07, -0.07, ellipse(x, y, pcx, pcy, pa, pb)) * 0.6)
          over(col, Math.min(cov(dI), cov(dE)))
        }
        // The shine.
        if (!socket) over(WHITE, cov(hyp(x - sx, y - sy) - sr) * cov(dE))
        // Heavy lids: the face's color over the top of the eye, a line along their edge.
        if (lidColor) {
          const edge = 0.16 + 0.1 * (1 - (x / A) ** 2)
          over(lidColor, cov(edge - y) * cov(dE - 0.02))
          over(LINE, cov(Math.abs(y - edge) - 0.045 * (0.5 + 0.5 * smooth(0.6, -0.8, x / A))) * cov(dE))
        }
        // A thin soft edge all round (where there's no lid line), so the white shows on a white face too.
        const lidEdge = lidColor ? 0.16 + 0.1 * (1 - (x / A) ** 2) : Infinity
        over(LINE, cov(Math.abs(dE + 0.004) - 0.016) * 0.32 * cov(y - lidEdge))
        // The upper lid line: inside the edge, thickest at the outer top.
        if (!lidColor && deg > 0) {
          const t = profile(LID, deg) * lidK
          if (t > 0) over(LINE, Math.min(cov(dE - Math.min(0.035, t * 0.3)), cov(-(dE + t))))
        }
      }
      for (const st of strokes) {
        const d = strokeDistance(st, x, y)
        if (d < px) over(LINE, cov(d))
      }
      const k = (j * size + i) * 4
      out[k] = Math.round(c[0])
      out[k + 1] = Math.round(c[1])
      out[k + 2] = Math.round(c[2])
      out[k + 3] = Math.round(a * 255)
    }
  }
  return out
}

// ---- Eyebrows ----

/** An eyebrow's shape for these eyes, in eye half-heights round its middle (x: toward the nose, y: up): a spine of
 *  points from the outer end to the inner, each with the brow's half-thickness there, and how far above the eye's
 *  middle it sits (`up`) and how far its picture reaches (`reach`). */
function browShape(eye: EyeLook, brow: BrowProps) {
  const A = shapes(eye).A
  const st = BROW_STYLE[brow.style]
  const thick = st.thick * brow.thickness
  // (A short one sits over the middle of the eye, a little toward the nose; `slide` moves any of them along.)
  const shift = ((1 - Math.min(1, st.span)) * 0.12 + brow.slide * 0.6) * A
  const x0 = -A * brow.length * 1.02 * st.span + shift
  const x1 = A * brow.length * 0.72 * st.span + shift
  // Peak where asked (t ** p is a half at the peak).
  const p = Math.log(0.5) / Math.log(brow.peak)
  // It leans with the eye (beyond the standard tilt) and its own angle: more lifts the outer end.
  const lean = Math.tan((((eye.tilt - 8) * 0.6 + brow.angle) * Math.PI) / 180)
  const N = 40
  const xs = new Float32Array(N + 1)
  const ys = new Float32Array(N + 1)
  const rs = new Float32Array(N + 1)
  const ease = (u: number) => Math.sin((Math.PI / 2) * clamp01(u)) ** 0.85
  let far = 0
  for (let i = 0; i <= N; i++) {
    const t = i / N
    xs[i] = x0 + (x1 - x0) * t
    ys[i] = brow.arch * (Math.sin(Math.PI * t ** p) - 0.5) - lean * xs[i]
    // Full in the middle; each end as full as asked (0: a point), tapering over about half the brow.
    const fo = brow.outer + (1 - brow.outer) * ease(t / 0.55)
    const fi = brow.inner + (1 - brow.inner) * ease((1 - t) / 0.45)
    rs[i] = thick * Math.max(0.07, fo * fi)
    far = Math.max(far, Math.abs(xs[i]) + rs[i], Math.abs(ys[i]) + rs[i])
  }
  return { xs, ys, rs, N, thick, length: x1 - x0, up: 0.98 + 0.28 * brow.gap + thick, reach: Math.max(0.6, far + thick * (0.5 * brow.soft + 0.5 * brow.hairs) + 0.12) }
}

/** One eyebrow's picture (the left one: its outer end at -x), centred on its middle (browShape), `size` square: the
 *  spine drawn with a round brush as wide as the brow is there, its edge crisp or feathered (`soft`) and frayed into
 *  slanted hairs (`hairs`). `reach`: how far the picture reaches instead of the brow's own (the lab's style cards, all
 *  to one scale). */
export function paintBrow(eye: EyeLook, brow: BrowProps, size = TEX, reach = browShape(eye, brow).reach): Uint8Array {
  const out = new Uint8Array(size * size * 4)
  const { xs, ys, rs, N, thick, length } = browShape(eye, brow)
  const px = (2 * reach) / size
  const col = hex(brow.color)
  const dark = mix(col, LINE, 0.55)
  const light = mix(col, [255, 255, 255], 0.35)
  // A pale brow gets a darker edge, so a white one shows on a pale face.
  const rim = (col[0] * 0.3 + col[1] * 0.59 + col[2] * 0.11) / 255 > 0.8 ? 0.8 : 0
  const edge = px * 0.75 + brow.soft * (0.6 * thick + 0.025)
  const fray = brow.hairs * thick * 0.75
  // Only the rows and columns the brow can touch, and for each pixel only the stretch of spine near it (the spine
  // runs left to right): a slider step paints a new picture, so this has to be quick.
  const pad = thick + edge + fray + px
  let lo = Infinity
  let hi = -Infinity
  for (let s = 0; s <= N; s++) {
    lo = Math.min(lo, ys[s])
    hi = Math.max(hi, ys[s])
  }
  const row = (y: number) => Math.min(size, Math.max(0, Math.round(((y + reach) / (2 * reach)) * size)))
  const step = (xs[N] - xs[0]) / N
  const near = Math.ceil(pad / step) + 1
  for (let j = row(lo - pad); j < row(hi + pad); j++) {
    const y = ((j + 0.5) / size) * 2 * reach - reach
    for (let i = row(xs[0] - pad); i < row(xs[N] + pad); i++) {
      const x = ((i + 0.5) / size) * 2 * reach - reach
      // The nearest point of the spine: how far outside the brush there (d), how far along (t) and across (c, up).
      let d = Infinity
      let t = 0
      let c = 0
      const at = Math.floor((x - xs[0]) / step)
      for (let s = Math.max(0, at - near); s < Math.min(N, at + near + 1); s++) {
        const ax = xs[s]
        const ay = ys[s]
        const bx = xs[s + 1] - ax
        const by = ys[s + 1] - ay
        const h = clamp01(((x - ax) * bx + (y - ay) * by) / (bx * bx + by * by))
        const qx = x - ax - bx * h
        const qy = y - ay - by * h
        const q = Math.sqrt(qx * qx + qy * qy)
        const ds = q - (rs[s] + (rs[s + 1] - rs[s]) * h)
        if (ds < d) {
          d = ds
          t = (s + h) / N
          c = bx * qy - by * qx > 0 ? q : -q
        }
      }
      if (d > edge + fray) continue
      // Hairs: streaks that lean out toward the ear as they rise, biting into the edge (more along the top) and
      // shading the inside.
      const u = t * length - c * 1.5
      const streak = 0.5 + 0.5 * Math.sin(u * 86 + 1.9 * Math.sin(u * 31 + 1.3) + 0.8 * Math.sin(u * 190))
      const dd = d + fray * (streak - 0.35) * (c > 0 ? 1 : 0.55)
      let a = 1 - smooth(-edge, edge * 0.6, dd)
      // (A soft brow thins out toward its outer tip.)
      a *= 1 - 0.45 * brow.soft * (1 - t) ** 2
      if (a <= 0.004) continue
      let cl = rim ? mix(col, dark, smooth(-0.04, 0, d) * rim) : col
      if (brow.hairs) cl = mix(cl, streak > 0.5 ? dark : light, brow.hairs * 0.22 * Math.abs(streak - 0.5) * 2 * smooth(-thick * 0.9, -thick * 0.2, d))
      const k = (j * size + i) * 4
      out[k] = Math.round(cl[0])
      out[k + 1] = Math.round(cl[1])
      out[k + 2] = Math.round(cl[2])
      out[k + 3] = Math.round(a * 255)
    }
  }
  return out
}

// ---- Textures and materials, one per picture, shared for the whole visit (like the toon materials) ----

const TEX = 512
/** How many eye and brow pictures are kept at once. */
const PICTURES = 96
const materials = new Map<string, MeshToonMaterial>()
function socketMaterial(look: EyeLook, size: number) {
  // Both eyes share the same opening. Gaze, pigment, pupil and catchlights
  // are individual uniforms on the curved surfaces (lids.ts).
  const key = ['socket', look.style, look.lashes ? 1 : 0, look.lid ?? '', look.width, look.height, look.hood, look.cheek, look.tilt, look.lashCount ?? 3, look.lashLength ?? 1, look.lidLine ?? 0, look.rim ?? 0, look.lidShow ?? 0, ...(toyEye(look) ? [look.iris, look.irisX, look.irisY] : [])]
  return pictureMaterial(key.join('|'), size, () => paintEye(look, size, false, true))
}

function pictureMaterial(key: string, size: number, paint: () => Uint8Array) {
  key = size + '|' + key
  let m = materials.get(key)
  if (m) {
    // (Used again: the last to go.)
    materials.delete(key)
    materials.set(key, m)
  } else {
    const tex = new DataTexture(paint(), size, size, RGBAFormat, UnsignedByteType)
    tex.colorSpace = SRGBColorSpace
    tex.magFilter = LinearFilter
    tex.minFilter = LinearMipmapLinearFilter
    tex.generateMipmaps = true
    tex.anisotropy = 4
    tex.needsUpdate = true
    // Lying a hair off the face, drawn after it (see-through round the edge): never into the depth, so nothing hides
    // behind its clear corners.
    m = new MeshToonMaterial({ map: tex, gradientMap: toonGradient(), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 })
    materials.set(key, m)
    // Keep the newest pictures only (a lab slider paints one per step). A picture still on a face draws on: its
    // texture loads again by itself.
    if (materials.size > PICTURES) {
      const [oldest, old] = materials.entries().next().value!
      materials.delete(oldest)
      old.map?.dispose()
      old.dispose()
    }
  }
  return m
}

// ---- The skin each eye is painted on, traced onto the face ----

/** Where one eye goes: its middle (head-local x, y), which way the face looks there (yaw, radians), its half-height. */
interface Place {
  x: number
  y: number
  yaw: number
  b: number
  /** How far the picture reaches from the middle, in half-heights. */
  reach: number
}

const SKIN = 26
const CELLS = 10

/** The face under one eye: a grid of `SKIN`² cells over the picture, each corner where a ray from in front first meets
 *  `face`, a hair (`lift`) out from it, with the face's own normal there (so it shades exactly like the fur round it).
 *  `mirror` flips the picture (the right eye). Positions are relative to `origin` (the eye group's place). */
export function skin(face: readonly BufferGeometry[], p: Place, lift: number, mirror: boolean, origin: Vector3): BufferGeometry {
  const half = p.reach * p.b
  const cos = Math.cos(p.yaw)
  const sin = Math.sin(p.yaw)
  // The eye's frame: X across the face, Y up, Z out of it, from the eye's middle on the face.
  const X = new Vector3(cos, 0, -sin)
  const Z = new Vector3(sin, 0, cos)
  const O = new Vector3(p.x, p.y, frontAt(face, p.x, p.y))
  // Every front-ish triangle over the picture, in the frame (u across, v up, w out), sorted into cells.
  const tris: number[] = []
  const cells: number[][] = Array.from({ length: CELLS * CELLS }, () => [])
  const cell = (t: number) => Math.min(CELLS - 1, Math.max(0, Math.floor(((t + half) / (2 * half)) * CELLS)))
  const q = new Vector3()
  const n = new Vector3()
  for (const g of face) {
    const pos = g.attributes.position
    const nor = g.attributes.normal
    if (!pos || !nor) continue
    const idx = g.index
    const count = idx ? idx.count : pos.count
    const corner = new Array<number>(18)
    for (let t = 0; t + 2 < count; t += 3) {
      let minU = Infinity
      let maxU = -Infinity
      let minV = Infinity
      let maxV = -Infinity
      let maxW = -Infinity
      for (let k = 0; k < 3; k++) {
        const vi = idx ? idx.getX(t + k) : t + k
        q.set(pos.getX(vi), pos.getY(vi), pos.getZ(vi)).sub(O)
        const u = q.dot(X)
        const v = q.y
        const w = q.dot(Z)
        n.set(nor.getX(vi), nor.getY(vi), nor.getZ(vi))
        corner[k * 6] = u
        corner[k * 6 + 1] = v
        corner[k * 6 + 2] = w
        corner[k * 6 + 3] = n.x
        corner[k * 6 + 4] = n.y
        corner[k * 6 + 5] = n.z
        minU = Math.min(minU, u)
        maxU = Math.max(maxU, u)
        minV = Math.min(minV, v)
        maxV = Math.max(maxV, v)
        maxW = Math.max(maxW, w)
      }
      // (The back of the head, and anything off the picture, can't be the face under it.)
      if (maxW < -half || maxU < -half || minU > half || maxV < -half || minV > half) continue
      const id = tris.length / 18
      tris.push(...corner)
      for (let cu = cell(minU); cu <= cell(maxU); cu++) for (let cv = cell(minV); cv <= cell(maxV); cv++) cells[cv * CELLS + cu].push(id)
    }
  }
  // Each corner of the skin: the frontmost face under it.
  const side = SKIN + 1
  const pos = new Float32Array(side * side * 3)
  const nor = new Float32Array(side * side * 3)
  const uv = new Float32Array(side * side * 2)
  const hit = new Uint8Array(side * side)
  for (let j = 0; j < side; j++) {
    for (let i = 0; i < side; i++) {
      const u = -half + (2 * half * i) / SKIN
      const v = -half + (2 * half * j) / SKIN
      let best = -Infinity
      let nx = 0
      let ny = 0
      let nz = 0
      for (const id of cells[cell(v) * CELLS + cell(u)]) {
        const o = id * 18
        const u0 = tris[o]
        const v0 = tris[o + 1]
        const u1 = tris[o + 6]
        const v1 = tris[o + 7]
        const u2 = tris[o + 12]
        const v2 = tris[o + 13]
        const d = (v1 - v2) * (u0 - u2) + (u2 - u1) * (v0 - v2)
        if (Math.abs(d) < 1e-14) continue
        const l0 = ((v1 - v2) * (u - u2) + (u2 - u1) * (v - v2)) / d
        const l1 = ((v2 - v0) * (u - u2) + (u0 - u2) * (v - v2)) / d
        const l2 = 1 - l0 - l1
        if (l0 < -1e-7 || l1 < -1e-7 || l2 < -1e-7) continue
        const w = l0 * tris[o + 2] + l1 * tris[o + 8] + l2 * tris[o + 14]
        if (w <= best) continue
        best = w
        nx = l0 * tris[o + 3] + l1 * tris[o + 9] + l2 * tris[o + 15]
        ny = l0 * tris[o + 4] + l1 * tris[o + 10] + l2 * tris[o + 16]
        nz = l0 * tris[o + 5] + l1 * tris[o + 11] + l2 * tris[o + 17]
      }
      const k = j * side + i
      if (best === -Infinity) continue
      hit[k] = 1
      q.copy(O).addScaledVector(X, u).addScaledVector(Z, best + lift)
      q.y += v
      q.sub(origin)
      pos.set([q.x, q.y, q.z], k * 3)
      n.set(nx, ny, nz).normalize()
      nor.set([n.x, n.y, n.z], k * 3)
      uv.set([mirror ? 1 - i / SKIN : i / SKIN, j / SKIN], k * 2)
    }
  }
  const index: number[] = []
  for (let j = 0; j < SKIN; j++)
    for (let i = 0; i < SKIN; i++) {
      const a = j * side + i
      const b = a + 1
      const c = a + side
      const d = c + 1
      if (!(hit[a] && hit[b] && hit[c] && hit[d])) continue
      index.push(a, b, d, a, d, c)
    }
  const g = new BufferGeometry()
  g.setAttribute('position', new BufferAttribute(pos, 3))
  g.setAttribute('normal', new BufferAttribute(nor, 3))
  g.setAttribute('uv', new BufferAttribute(uv, 2))
  g.setIndex(index)
  g.computeBoundingSphere()
  return g
}

/** How far out the face is (z) straight in front of (x, y): its frontmost triangle there. */
function frontAt(face: readonly BufferGeometry[], x: number, y: number) {
  let best = -Infinity
  for (const g of face) {
    const pos = g.attributes.position
    if (!pos) continue
    const idx = g.index
    const count = idx ? idx.count : pos.count
    for (let t = 0; t + 2 < count; t += 3) {
      const i0 = idx ? idx.getX(t) : t
      const i1 = idx ? idx.getX(t + 1) : t + 1
      const i2 = idx ? idx.getX(t + 2) : t + 2
      const x0 = pos.getX(i0)
      const y0 = pos.getY(i0)
      const x1 = pos.getX(i1)
      const y1 = pos.getY(i1)
      const x2 = pos.getX(i2)
      const y2 = pos.getY(i2)
      if ((x < x0 && x < x1 && x < x2) || (x > x0 && x > x1 && x > x2) || (y < y0 && y < y1 && y < y2) || (y > y0 && y > y1 && y > y2)) continue
      const d = (y1 - y2) * (x0 - x2) + (x2 - x1) * (y0 - y2)
      if (Math.abs(d) < 1e-14) continue
      const l0 = ((y1 - y2) * (x - x2) + (x2 - x1) * (y - y2)) / d
      const l1 = ((y2 - y0) * (x - x2) + (x0 - x2) * (y - y2)) / d
      const l2 = 1 - l0 - l1
      if (l0 < -1e-7 || l1 < -1e-7 || l2 < -1e-7) continue
      best = Math.max(best, l0 * pos.getZ(i0) + l1 * pos.getZ(i1) + l2 * pos.getZ(i2))
    }
  }
  return best === -Infinity ? 0 : best
}

/** What the eyes keep so they can be traced again onto another face (Hou Hou's own head). */
interface EyeState {
  width: number
  radius: number
  places: Place[]
  lift: number
  meshes: Mesh[]
  brows: Group | null
  browPlaces: Place[]
  bag: Bag
  lids: ReturnType<typeof movingLids>[]
}

// Keep render state outside Object3D.userData: static copies (a rolled snowman) clone userData as JSON.
const states = new WeakMap<Group, EyeState>()

/** The two eyes for a rig, painted for `look` and traced onto `face` (head-local parts, before any hair, hats or
 *  glasses go on), added to `eyes` (the eye group, already in its place). `x` is the right eye's middle (the left one
 *  is at -x), with the look's spacing already in it (Frame.eyeX); `y` both eyes' height and `size` the rig's eye size
 *  (Frame.eyeSize), all head-local; `R` the head's radius; `yaw(x)` how the face turns at x. */
export function addEyes(eyes: Group, look: EyeLook, face: readonly BufferGeometry[], o: { x: number; y: number; size: number; R: number; lift?: number; yaw: (x: number) => number }, bag: Bag, texSize = TEX) {
  const b = o.size * EYE.scale * look.height
  const { icx, icy, ia, ...painted } = shapes(look)
  const toy = toyEye(look)
  const toyed = toy && toyShapes(toy, look)
  const { reach, A: width } = toyed ?? painted
  const iris = toyed ?? (look.style === 'round' ? roundShapes(look) : { cx: icx, cy: icy, r: ia })
  const x = o.x
  const places: Place[] = [-1, 1].map((s) => ({ x: s * x, y: o.y, yaw: o.yaw(s * x), b, reach }))
  const lift = o.lift ?? 0.004 * o.R
  const lids: EyeState['lids'] = []
  const meshes = places.map((p, i) => {
    const material = bag.add(socketMaterial(look, texSize).clone())
    const motion = movingLids(material, reach, width, i === 1, look, iris)
    lids.push(motion)
    const mesh = new Mesh(bag.add(skin(face, p, lift, i === 1, eyes.position)), material)
    eyes.add(mesh)
    return mesh
  })
  const brow = browProps(look.brow)
  const brows = brow ? new Group() : null
  const browPlaces: Place[] = []
  if (brow && brows) {
    // A sibling, so the brows stay put in a blink.
    brows.position.copy(eyes.position)
    const { up, reach } = browShape(look, brow)
    const material = pictureMaterial(['brow', brow.style, brow.color, ...BROW_NUMBERS.map((k) => brow[k]), look.width, look.height, look.tilt].join('|'), texSize, () => paintBrow(look, brow, texSize))
    for (const [i, eye] of places.entries()) {
      const p = { ...eye, y: eye.y + up * b, reach }
      browPlaces.push(p)
      const mesh = new Mesh(bag.add(skin(face, p, lift, i === 1, brows.position)), material)
      mesh.userData.span = 2 * b * reach
      brows.add(mesh)
    }
  }
  const state: EyeState = { width, lids, radius: Math.max(o.R, 2 * x), places, lift, meshes, bag, brows, browPlaces }
  states.set(eyes, state)
  bindLids(eyes, (open) => {
    for (const lid of lids) lid.blink(open)
  })
  return brows
}

/** The lab frames even a tiny bird by the middle of its eyes, independent of its wingspan or tail length. */
export function eyePortrait(group: Group) {
  const state = states.get(group)
  if (!state) return
  const pos = state.meshes[0].geometry.attributes.position
  const R = state.radius
  return { group, R, z: pos.getZ((pos.count - 1) / 2) - R * 0.7 }
}

/** Slide a brow up the skin by a head-local distance. The skin itself mustn't leave the face when Maple talks. */
export function liftBrow(brows: Group, side: 0 | 1, up: number) {
  const mesh = brows.children[side] as Mesh
  mesh.userData.voice = up
  bendBrow(mesh, mesh.userData.lift ?? 0, mesh.userData.slope ?? 0)
}

function bendBrow(mesh: Mesh, lift: number, slope: number, arch = 0) {
  const data = mesh.userData
  const offset = ((data.voice ?? 0) + lift) / data.span
  if (offset === data.offset && slope === data.slope && arch === (data.arch ?? 0)) return
  data.lift = lift
  data.slope = slope
  data.arch = arch
  data.offset = offset
  const uv = mesh.geometry.attributes.uv as BufferAttribute
  const base: Float32Array = mesh.userData.base ??= uv.array.slice()
  for (let i = 0; i < uv.count; i++) uv.setY(i, base[2 * i + 1] - offset - (base[2 * i] - 0.5) * slope - arch * (0.25 - (base[2 * i] - 0.5) ** 2))
  uv.needsUpdate = true
}

/** Expression and voice lifts share the same pair of moving lids. */
export function animatedEyes(eyes: Group) {
  const state = states.get(eyes)
  if (!state) return
  const { places, width, brows, lids } = state
  // (`right`: a pose of its own for the other eye. `arch`: how much more either brow curves up in the middle.)
  return (pose: ExpressionPose, right = pose, archL = 0, archR = 0) => {
    for (let i = 0; i < 2; i++) {
      const p = i ? right : pose
      lids[i].pose(p)
      if (brows) {
        const lift = p.brow + p.ask * (i ? 1 : -0.28)
        bendBrow(brows.children[i] as Mesh, lift * places[i].b, p.slope / width, i ? archR : archL)
      }
    }
  }
}

/** Tears standing in both eyes (0..1); `t` moves the light in them. */
export function wetEyes(eyes: Group, k: number, t: number) {
  for (const lid of states.get(eyes)?.lids ?? []) lid.wet(k, t)
}

/** Lay both eyes and brows on a replacement head (Hou Hou and Ye Ye), keeping the lab's vertical offset. */
export function retraceEyes(eyes: Group, face: readonly BufferGeometry[]) {
  const state = states.get(eyes)
  if (!state) return
  const dy = eyes.position.y - state.places[0].y
  state.brows?.position.copy(eyes.position)
  const trace = (mesh: Mesh, p: Place, i: number) => {
    p.y += dy
    const g = state.bag.add(skin(face, p, state.lift, i === 1, eyes.position))
    mesh.geometry.dispose()
    mesh.geometry = g
    delete mesh.userData.base
    delete mesh.userData.offset
  }
  state.meshes.forEach((mesh, i) => trace(mesh, state.places[i], i))
  state.brows?.children.forEach((mesh, i) => trace(mesh as Mesh, state.browPlaces[i], i))
}
