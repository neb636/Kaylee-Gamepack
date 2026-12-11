// How each of Kaylee's family looks as a toy animal: Dad's picks from the lineup (2026-10-17: column A, so kids share
// their parent's animal); later Dad made Jum a chubby pink elephant and gave the big cousins (Gan, Ken, BB) phones they
// never look up from. Kaylee and Mom are modelled vinyl toys instead (model.ts, mom-model.ts): Kaylee's entry here is
// only the size her worn things are made for (buildWorn), and Mom has none. The concept lineup is in git history;
// engine3d/characters/animal.ts builds them in 3D. The vet's patients at HarborLand (a puppy, a pony, a baby elephant) are toy
// animals too (PATIENT_LOOKS). Pure data (no three.js).
import type { Look, Wearable } from '../../../engine3d/characters/look'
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

const FOX = { species: 'fox' as const, fur: '#FF9A4D', light: '#FFF1E2', dark: '#2B2330', ear: '#FFE6CC' }
const BUFFALO = { species: 'buffalo' as const, fur: '#94A0C8', light: '#DCD8EE', dark: '#4C4F6B', ear: '#FFB8CC' }
const PENGUIN = { species: 'penguin' as const, fur: '#3F365F', light: '#FFF6EC', dark: '#FFA640' }

export const LOOKS: Record<string, Look> = {
  // Not a toy any more: the size the game's hats, glasses and costumes are built at (avatar.ts, closet/, model-wear.ts).
  kaylee: { species: 'unicorn', height: 1.0, fur: '#CDB9F6', light: '#F4EDFF', dark: '#A88EE8', ear: '#FFB3D1', mane: ['#FF6FAE', '#FBE27A', '#8FE3C8', '#8EC9F5'], hair: 'medium', outfit: { kind: 'dress', color: '#FF5FA2' }, lashes: true },
  nick: { species: 'unicorn', height: 1.7, fur: '#A9EBD6', light: '#E2FAF1', dark: '#9C86DA', ear: '#FFB3C7', mane: ['#8EC9F5', '#B9A6F5'], hair: 'short', outfit: { kind: 'polo', color: '#FBE78A' }, open: true },
  agong: { species: 'panda', height: 1.45, fur: '#FFF6EE', light: '#FFFDF8', dark: '#4A3F4F', ear: '#FFB3C7', outfit: { kind: 'shirt', color: '#FFF0DA' }, extras: ['glasses', 'moustache', 'cane'], eye: { color: '#3A2418', width: 1, height: 0.76, iris: 0.94, irisX: 0, tilt: 16, spacing: 0.825, brow: null } },
  jum: { species: 'elephant', height: 1.5, chub: 1.25, fur: '#FFB3CF', light: '#FFE3EE', dark: '#F28CB3', ear: '#FF94BC', outfit: { kind: 'blouse', color: '#A7EBD0' }, lashes: true, eye: { style: 'round', lashes: true, brow: { style: 'arch', color: '#7A4A38', gap: 1.6 } } },
  // Joy and Bird look a little like themselves (the family's photos, 2026-10-24; Joy again 2026-11-23): Joy's long
  // straight brown hair parted in the middle, with lighter strands round her face, her big smile and her white
  // pleated blouse with a collar of pink lace roses, on a fox sculpted in more detail (fox.ts); Bird's short spiky
  // black hair and his black shirt with orange and red flowers. Joy's boys Gan and Ken are the same sculpted fox as
  // their mom (2026-11-23), with white cheeks instead of her pink, and their own cap, glasses and phones.
  // Thailand's characters have the painted eyes (eyes.ts), set on each look (not on FOX, BUFFALO or PENGUIN); Agong, Jum,
  // Joy, Bird, their kids and Ja were tuned in the lab. `eye: {}` is their animal's starting eye (eyes.ts SPECIES_EYE).
  // Every bear has the bears' round eyes (eyes.ts lookEye, 2026-12-11) with no `eye` of its own.
  // Bead eyes on purpose (2026-12-10): Dad (nick), Sri, the other monkeys, Koh Samet's cast but the captain,
  // and in Nan Lung Kham, Pa Kluea, little Pa Kluea and race crowd 1, 3, 4 and 5. The coach, Moon, Pao, the captain and
  // Pa Kai tried the painted ones again on their animal's eye. Ken's sit inside his glasses. Round storybook eyes
  // (`style: 'round'`, eyes.ts ROUND_EYE, 2026-12-10, from the user's reference pictures): Jum, the coach, Moon, the
  // Samet captain, Pa Kai, the mushroom farmer, a puppy, a panda, a buffalo kid, a raccoon and a gecko.
  joy: { ...FOX, sculpted: true, height: 1.5, outfit: { kind: 'blouse', color: '#FFF7F3', lace: '#FF9CC0' }, hairdo: { style: 'long', color: '#7A4A38' }, smile: 'teeth', lashes: true, eye: { width: 0.95, height: 0.85, iris: 0.94, irisX: 0.2, tilt: 10, spacing: 0.85, brow: { style: 'soft', color: '#744532', gap: 1.6, thickness: 1.6, length: 1.04, angle: -7 } } },
  gan: { ...FOX, sculpted: true, cheeks: 'white', height: 1.32, outfit: { kind: 'tee', color: '#8FC9F5', shorts: '#5D7BB0' }, extras: ['cap', 'phone'], eye: { width: 0.95, height: 0.92, iris: 1.06, tilt: 6, spacing: 0.93 } },
  ken: { ...FOX, sculpted: true, cheeks: 'white', height: 1.25, outfit: { kind: 'tee', color: '#8FE3C8' }, extras: ['round-glasses', 'phone'], eye: { width: 0.9, height: 0.9, iris: 1.06, tilt: 5, spacing: 0.9 } },
  bird: { ...BUFFALO, height: 1.65, outfit: { kind: 'shirt', color: '#3A3346', print: ['#FF8A3D', '#FF5A6E', '#FFC845'] }, hairdo: { style: 'spiky', color: '#2F2A3A' }, eye: { color: '#3A2418', width: 0.85, height: 0.785, iris: 0.97, irisX: 0, tilt: 7, spacing: 0.825, brow: { style: 'straight', color: '#2F2A3A', thickness: 1.4, angle: -6 } } },
  bb: { ...BUFFALO, height: 1.2, outfit: { kind: 'dress', color: '#FF8FB8' }, extras: ['pigtails', 'phone'], lashes: true, eye: { color: '#3A2418', width: 1, height: 0.885, iris: 1, irisX: 0.15, tilt: 7, spacing: 0.93, lashes: true } },
  ja: { ...PENGUIN, height: 1.45, extras: ['scarf'], lashes: true, open: true, eye: { color: '#371606', width: 0.95, height: 0.785, iris: 1.12, irisX: 0.2, tilt: -4, spacing: 0.91 } },
  putto: { ...PENGUIN, height: 1.0, outfit: { kind: 'tee', color: '#8FE3C8' }, extras: ['tuft'], open: true, eye: { color: '#3A2418', width: 0.95, height: 0.9, iris: 1.06, tilt: 6, spacing: 0.825 } },
  putter: { ...PENGUIN, height: 0.78, fur: '#B9B4D6', extras: ['bib'], eye: { color: '#3A2418', width: 0.95, height: 0.9, iris: 1.06, tilt: 6, spacing: 0.825 } },
  sri: { species: 'hornbill', height: 1.5, fur: '#4A3F4F', light: '#FFF1DC', dark: '#FFB43C', outfit: { kind: 'blouse', color: '#C9B5F7' }, lashes: true },
}

/** The vet's patients (they don't talk: barks, whinnies, trumpets). A golden puppy with floppy ears, a caramel plush pony
 *  with a chocolate mane, and a baby elephant (Thailand's animal), grey-lilac and round. */
export const PATIENT_LOOKS = {
  puppy: { species: 'puppy', height: 0.9, chub: 1.1, fur: '#F4C47E', light: '#FFF1DC', dark: '#4A3640', ear: '#D99A55', open: true, eye: { color: '#3A2418', width: 0.95, height: 0.9, iris: 1.06, irisX: 0, tilt: 6, spacing: 0.825 } },
  pony: { species: 'pony', height: 0.98, fur: '#E9B486', light: '#FFF0E0', dark: '#8A5A4A', ear: '#FFC2C8', mane: ['#9A5E4E', '#B87A62'], hair: 'medium', lashes: true, eye: { color: '#3A2418', width: 0.95, height: 0.9, iris: 1.06, irisX: 0, tilt: 6, spacing: 0.825 } },
  elephant: { species: 'elephant', height: 0.92, chub: 1.25, fur: '#B9B3D6', light: '#E4E0F2', dark: '#9C95C4', ear: '#FFB8CC', lashes: true, eye: { color: '#3A2418', width: 0.95, height: 0.9, iris: 1.06, irisX: 0, tilt: 6, spacing: 0.825 } },
} as const satisfies Record<string, Look>

/** Muay Thai's coach at HarborLand: the boxer kid from the top of the Big Frame come alive, as a monkey (not a family
 *  animal: the Lopburi monkeys, and Hanuman, the monkey hero Muay Thai's moves are named after). Caramel fur, a cream
 *  heart-shaped face, the boxer's red headband and red gloves, blue Muay Thai shorts. */
export const COACH_LOOK: Look = { species: 'monkey', height: 1.15, fur: '#C08A5E', light: '#FFE6CC', dark: '#7A5340', ear: '#FFC2B0', outfit: { kind: 'tee', color: '#C08A5E', shorts: '#3E6FD8' }, extras: ['mongkhon', 'gloves'], open: true, eye: { style: 'round' } }
