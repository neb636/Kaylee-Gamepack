// How each of Kaylee's family looks as a toy animal: Dad's picks from the lineup (2026-10-17: column A, so kids share
// their parent's animal); later Dad made Jum a chubby pink elephant and gave the big cousins (Gan, Ken, BB) phones they
// never look up from. Kaylee, Mom and Dad are modelled vinyl toys instead (model.ts, mom-model.ts, dad-model.ts):
// Kaylee's entry here is only the size her worn things are made for (buildWorn), and Mom and Dad have none. The concept lineup is in git history;
// engine3d/characters/animal.ts builds them in 3D. The vet's patients at HarborLand (a puppy, a pony, a baby elephant) are toy
// animals too (PATIENT_LOOKS). Pure data (no three.js).
import { FOX_EYE, type Look, type Wearable } from '../../../engine3d/characters/look'
import type { Slot } from './style'

// The shapes a toy animal comes in live with the shared rig (engine3d/characters/look.ts): re-exported here, so the
// family's code keeps importing them from one place.
export type { Extra, Look, Outfit, Species, Wearable } from '../../../engine3d/characters/look'
export { WEARABLES } from '../../../engine3d/characters/look'

/** The spots on Kaylee a thing can take: her look's five (style.ts) and the two only a costume uses (boxing gloves on
 *  her hooves, floaties on her arms). */
export type Spot = Slot | 'hands' | 'arms'
/** The costume layer (wardrobe plan, "When her look clashes with a game"): the spots each costume takes. On those the
 *  game's thing wins and her own goes in her pocket; she keeps everything else. The vet only needs her head and body,
 *  so she can do it in heart sunglasses and fairy wings; the barber's smock would have wings poking through it, so it
 *  takes her back too; nothing goes near a mongkhon (it takes her face as well). */
export const SPOTS_OF: Record<Wearable, readonly Spot[]> = {
  sunhat: ['head'],
  'spare-hat': ['head'],
  sunglasses: ['face'],
  floaties: ['arms'],
  scrubs: ['outfit'],
  'scrub-cap': ['head'],
  apron: ['outfit'],
  'chef-hat': ['head'],
  smock: ['outfit', 'back'],
  gloves: ['hands'],
  mongkhon: ['head', 'face'],
  ngob: ['head'],
}
/** Hats that come off for a wai (into her hooves, then back on). The mongkhon never does: it's blessed, and stays on
 *  for the wai kru. */
export const HATS: readonly Wearable[] = ['sunhat', 'spare-hat', 'scrub-cap', 'chef-hat', 'ngob']

/** The Nan and Bangkok tigers share a coat. The shirt, cap and dress belong to their wearers. */
export const TIGER = { species: 'tiger', fur: '#FF962E', light: '#FFF4DE', dark: '#422128', ear: '#FF958B', open: true } satisfies Omit<Look, 'height'>

/** Hall kid 1 and the two reference coats. Size, clothes and accessories belong to each puppy. */
export const PUPPIES = {
  patch: { species: 'puppy', fur: '#FFE5C5', light: '#FFFAEC', dark: '#392526', ear: '#BD7140', open: true },
  cream: {
    species: 'puppy', puppyMarking: 'plain', fur: '#F9E8CE', light: '#FBF0DE', dark: '#562E24', ear: '#EBC5A0', open: true,
    eye: { color: '#88462E', brow: { color: '#A36943' } },
  },
  blaze: {
    species: 'puppy', puppyMarking: 'blaze', fur: '#E2A272', light: '#F6ECE3', dark: '#1E1311', ear: '#AC6B45', open: true,
    eye: { color: '#337CB3' },
  },
} satisfies Record<string, Omit<Look, 'height'>>

const FAMILY_FOX = { species: 'fox' as const, sculpted: true, foxCub: false, fur: '#FF9A4D', light: '#FFF1E2', dark: '#2B2330', ear: '#FFE6CC' }
const BUFFALO = { species: 'buffalo' as const, fur: '#94A0C8', light: '#DCD8EE', dark: '#4C4F6B', ear: '#FFB8CC' }
const PENGUIN = { species: 'penguin' as const, fur: '#3F365F', light: '#FFF6EC', dark: '#FFA640' }

/** The same water buffalo in three coats. Height, build and clothes belong to the wearer. */
const CALF = {
  species: 'buffalo', sculpted: true,
  eye: {
    style: 'round', color: '#67361D', width: 0.93, height: 0.96, spacing: 1, tilt: 3,
    iris: 0.99, irisX: 0, irisY: -0.25, pupil: 0.77, cheek: 0.38, shine: 0.59, lidLine: 0.68,
  },
} satisfies Partial<Look>
export const CALVES = {
  slate: {
    ...CALF, fur: '#555369', light: '#FFE5C9', dark: '#302939', ear: '#FFA89E',
    eye: { ...CALF.eye, brow: { style: 'swoop', color: '#281D29', thickness: 0.77, length: 0.89, gap: 2.18, angle: -14, arch: 0.18 } },
  },
  pied: {
    ...CALF, fur: '#FFF9F5', light: '#FFF6EE', dark: '#50352F', ear: '#FF9EAB',
    calfCoat: { horns: '#F1D4B5', tuft: '#FFFDFC', patch: '#845648' },
    eye: { ...CALF.eye, color: '#502820', iris: 1.04, brow: null },
  },
  cream: {
    ...CALF, fur: '#F6E2C7', light: '#FFF2DC', dark: '#392728', ear: '#FFA2A6',
    calfCoat: { horns: '#714634', tuft: '#FFEFD6' },
    eye: { ...CALF.eye, color: '#90431E', brow: null },
  },
} satisfies Record<string, Omit<Look, 'height'>>

export const LOOKS: Record<string, Look> = {
  // Not a toy any more: the size the game's hats, glasses and costumes are built at (avatar.ts, closet/, model-wear.ts).
  kaylee: { species: 'unicorn', height: 1.0, fur: '#CDB9F6', light: '#F4EDFF', dark: '#A88EE8', ear: '#FFB3D1', mane: ['#FF6FAE', '#FBE27A', '#8FE3C8', '#8EC9F5'], hair: 'medium', outfit: { kind: 'dress', color: '#FF5FA2' }, lashes: true },
  agong: { species: 'panda', sculpted: false, height: 1.45, fur: '#FFF6EE', light: '#FFFDF8', dark: '#4A3F4F', ear: '#FFB3C7', outfit: { kind: 'shirt', color: '#FFF0DA' }, extras: ['glasses', 'moustache', 'cane'], eye: { style: 'painted', color: '#3A2418', width: 1, height: 0.76, iris: 0.94, irisX: 0, tilt: 16, spacing: 0.825, brow: null } },
  jum: { species: 'elephant', height: 1.5, chub: 1.25, fur: '#FFB3CF', light: '#FFE3EE', dark: '#F28CB3', ear: '#FF94BC', outfit: { kind: 'blouse', color: '#A7EBD0' }, lashes: true },
  // Joy and Bird look a little like themselves (the family's photos, 2026-10-24; Joy again 2026-11-23): Joy's long
  // straight brown hair parted in the middle, with lighter strands round her face, her big smile and her white
  // pleated blouse with a collar of pink lace roses, on a fox sculpted in more detail (fox.ts); Bird's short spiky
  // black hair and his black shirt with orange and red flowers. Joy's boys Gan and Ken are the same sculpted fox as
  // their mom (2026-11-23), with their own cap, glasses and phones. Only Joy has pink cheeks.
  // The lab's original painted picks stay explicit. Other looks inherit their animal's eyes and brows.
  joy: { ...FAMILY_FOX, blush: true, height: 1.5, outfit: { kind: 'blouse', color: '#FFF7F3', lace: '#FF9CC0' }, hairdo: { style: 'long', color: '#7A4A38' }, smile: 'teeth', lashes: true, eye: FOX_EYE },
  gan: { ...FAMILY_FOX, height: 1.32, outfit: { kind: 'tee', color: '#8FC9F5', shorts: '#5D7BB0' }, extras: ['cap', 'phone'], eye: { style: 'painted', width: 0.95, height: 0.92, iris: 1.06, tilt: 6, spacing: 0.93 } },
  ken: { ...FAMILY_FOX, height: 1.25, outfit: { kind: 'tee', color: '#8FE3C8' }, extras: ['round-glasses', 'phone'], eye: { style: 'painted', width: 0.9, height: 0.9, iris: 1.06, tilt: 5, spacing: 0.9, brow: { gap: 1.94, angle: -7 } } },
  bird: { ...BUFFALO, height: 1.65, outfit: { kind: 'shirt', color: '#3A3346', print: ['#FF8A3D', '#FF5A6E', '#FFC845'] }, hairdo: { style: 'spiky', color: '#2F2A3A' } },
  bb: { ...BUFFALO, height: 1.2, outfit: { kind: 'dress', color: '#FF8FB8' }, extras: ['pigtails', 'phone'], lashes: true },
  ja: { ...PENGUIN, height: 1.45, extras: ['scarf'], lashes: true, open: true, eye: { style: 'painted', color: '#371606', width: 0.95, height: 0.785, iris: 1.12, irisX: 0.2, tilt: -4, spacing: 0.91 } },
  putto: { ...PENGUIN, height: 1.0, outfit: { kind: 'tee', color: '#8FE3C8' }, extras: ['tuft'], open: true, eye: { style: 'painted', color: '#3A2418', width: 0.95, height: 0.9, iris: 1.06, tilt: 6, spacing: 0.825 } },
  putter: { ...PENGUIN, height: 0.78, fur: '#B9B4D6', extras: ['bib'], eye: { style: 'painted', color: '#3A2418', width: 0.95, height: 0.9, iris: 1.06, tilt: 6, spacing: 0.825 } },
  sri: { species: 'hornbill', height: 1.5, fur: '#453D58', light: '#FFF7EC', dark: '#FF8A3D', outfit: { kind: 'blouse', color: '#C9B5F7' }, lashes: true },
}

/** The vet's patients (they don't talk: barks, whinnies, trumpets). A tan and white puppy with floppy ears, a caramel plush pony
 *  with a chocolate mane, and a baby elephant (Thailand's animal), grey-lilac and round. */
export const PATIENT_LOOKS = {
  puppy: { ...PUPPIES.blaze, height: 0.9, chub: 1.1 },
  pony: {
    species: 'pony', height: 0.98, fur: '#DD945E', light: '#FFF0D9', dark: '#503832', ear: '#9D5040',
    mane: ['#4B2D24', '#69402E'], hair: 'medium',
    eye: { color: '#6B351D', brow: { color: '#583121' } },
  },
  elephant: { species: 'elephant', height: 0.92, chub: 1.25, fur: '#B9B3D6', light: '#E4E0F2', dark: '#9C95C4', ear: '#FFB8CC', lashes: true },
} as const satisfies Record<string, Look>

/** Muay Thai's coach at HarborLand: the boxer kid from the top of the Big Frame come alive, as a monkey (not a family
 *  animal: the Lopburi monkeys, and Hanuman, the monkey hero Muay Thai's moves are named after). Caramel fur, a cream
 *  heart-shaped face, the boxer's red headband and red gloves, blue Muay Thai shorts. */
export const COACH_LOOK: Look = { species: 'monkey', height: 1.15, fur: '#C08A5E', light: '#FFE6CC', dark: '#7A5340', ear: '#FFC2B0', outfit: { kind: 'tee', color: '#C08A5E', shorts: '#3E6FD8' }, extras: ['mongkhon', 'gloves'], open: true }
