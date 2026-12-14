// Koh Samet's islanders, on the shared chibi rig (engine3d/characters/animal.ts). Dad left the picks to us
// (2026-11-05: "you pick animals"), so each is an animal that really lives on or round the island:
//   - the jet ski man at Sai Kaew: a smooth-coated otter (Thailand's own, quick in the water), orange life vest,
//   - the boat captain (the speedboat from Ban Phe and the snorkel boat to Ko Kudi): a pelican in a navy captain's cap,
//   - the green taxi's driver: a sun bear in an island-green shirt,
//   - the fire dancers on Sai Kaew at night: two tokay geckos (the "tukkae" that calls its name after dark),
//   - the beach puppy who knows the way round the island (#357 way-finding): a cream beach dog in a pink bandana.
// Pure data (no three.js), so the character lab can list them.
import type { Look } from '../../../../engine3d/characters/look'

/** (otter.ts, from the user's reference otter: `light` is the mask, throat and tummy, `dark` the nose, `paws` the
 *  mitten paws and feet, `ear` inside the ears. His clothes are a costume over the bare otter.) */
export const JETSKI_MAN: Look = { species: 'otter', height: 1.3, chub: 1.05, fur: '#8F5E42', light: '#F0DCBC', dark: '#4A2D27', paws: '#5F3B2B', ear: '#6B4331', outfit: { kind: 'tee', color: '#FF8A2E', shorts: '#3F6FB8' }, extras: ['cap'] }

/** (pelican.ts, from the user's reference pelican: `dark` is the bill, `ear` the legs and feet.) */
export const CAPTAIN: Look = { species: 'pelican', height: 1.3, fur: '#FBF8F4', light: '#EDE6F2', dark: '#FFB36B', ear: '#FF9A52', outfit: { kind: 'polo', color: '#4A6AB8', shorts: '#F2E6C8' }, extras: ['officer-cap'], open: true }

export const TAXI_DRIVER: Look = { species: 'bear', height: 1.3, chub: 1.1, fur: '#5B4A52', light: '#F2D49A', dark: '#3A2E34', ear: '#C9A0A8', outfit: { kind: 'shirt', color: '#5FC48A', shorts: '#3F6FB8' }, open: true }

export const FIRE_DANCERS: Look[] = [
  // Tuk (gecko.ts, from the user's reference gecko, bare: no outfit yet): orange skin going purple-pink over the crown
  // (`cap`), a cream jaw and belly, dark purple freckles and claws, the tail purple to blue on top (`mane`) with pale
  // teal bars (`ear`), teal eyes.
  { species: 'gecko', sculpted: true, height: 1.2, fur: '#F58A3C', light: '#FBE9B4', dark: '#7A3A7E', cap: '#C77CC6', mane: ['#9A6FCF', '#5E8FDB'], ear: '#A8EBDD', eye: { color: '#17A7A6', irisX: 0.22, irisY: -0.16, pupil: 0.64, hood: 0.16 } },
  { species: 'gecko', height: 1.15, fur: '#7FD3B0', light: '#E4FAF0', dark: '#2F7A5E', ear: '#FF7FB0', outfit: { kind: 'tee', color: '#FFC83D', shorts: '#E8403F' }, open: true, eye: { color: '#B65726', lashes: true } },
]

/** The beach puppy (#357 way-finding): a cream island dog with brown floppy ears and a pink bandana, smaller than
 *  Kaylee. He knows the way; his voice is barks. */
export const PUPPY: Look = { species: 'puppy', height: 0.8, chub: 1.05, fur: '#FFF1DC', light: '#FFFFFF', dark: '#3B2A26', ear: '#C98A55', extras: ['scarf'], open: true }
