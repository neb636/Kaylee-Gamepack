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

export const TAXI_DRIVER: Look = {
  species: 'bear', sculpted: true, height: 1.3, chub: 1.1,
  fur: '#5B4A52', light: '#F2D49A', dark: '#3A2E34', ear: '#C9A0A8',
  outfit: { kind: 'shirt', color: '#5FC48A', shorts: '#3F6FB8' },
}

const dancerEyes = { iris: 0.87, irisX: 0.3, pupil: 0.7, shine: 0.7, spacing: 1.15, y: 0.1 }

export const FIRE_DANCERS: Look[] = [
  // Both are the base gecko (gecko.ts), dressed. Tuk: blue with orange specks on his face, an orange shirt and purple shorts.
  { species: 'gecko', sculpted: true, height: 1.2, fur: '#86A8E8', light: '#E2ECFF', dark: '#3E5A8A', ear: '#FF9A3C', outfit: { kind: 'tee', color: '#FF7A45', shorts: '#7A3FA8' }, eye: { ...dancerEyes, irisY: -0.2 } },
  // Kae: mint with pink specks, a yellow shirt and red shorts.
  { species: 'gecko', sculpted: true, height: 1.15, fur: '#7FD3B0', light: '#E4FAF0', dark: '#2F7A5E', ear: '#FF7FB0', outfit: { kind: 'tee', color: '#FFC83D', shorts: '#E8403F' }, eye: { ...dancerEyes, irisY: -0.2, color: '#B65726', lashes: true } },
]

/** The beach puppy (#357 way-finding): a cream island dog with brown floppy ears and a pink bandana, smaller than
 *  Kaylee. He knows the way; his voice is barks. */
export const PUPPY: Look = { species: 'puppy', height: 0.8, chub: 1.05, fur: '#FFF1DC', light: '#FFFFFF', dark: '#3B2A26', ear: '#C98A55', extras: ['scarf'], open: true }
