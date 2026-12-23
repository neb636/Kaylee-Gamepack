// Thailand's home base as deep-linkable spots: the Thailand map (map/, where she lands: tap Bangkok, Krabi or Nan), the
// Bangkok map (bangkok/: tap the house or ICONSIAM) and the Thailand house in Bangkok: #/world/thailand/hub/<section>?at=<thing>.
// Loaded at startup by the section index (keep three.js out of this file).
import { defineSections, HUB } from '../../../../kit/sections'
import { GAMES, TABLE_PARAMS } from './board-games/list'

const HUB_SECTIONS = defineSections('thailand', HUB, {
  params: {
    stamp: { default: '', values: ['', 'boat-trip', 'nan-trip', 'mall-trip', 'samet-trip'], doc: "the map: this trip's stamp lands on its pin (the end of a trip: Krabi's for boat-trip, Nan's for nan-trip, Bangkok's for mall-trip, Koh Samet's for samet-trip). The Bangkok map: mall-trip lands the mall day's stamp beside ICONSIAM's pin" },
    at: {
      default: '',
      doc: 'start already using a thing on that floor: table, ground-couch, altar, desk, fridge, photos (downstairs); mattress, pillows, couch, suitcase, balcony, game-table (upstairs); motorbike, spirit-house, cat (street)',
    },
    drawer: {
      default: '',
      values: ['', 'head', 'face', 'back', 'outfit', 'feet', 'paint'],
      doc: "the wardrobe with this drawer open: head (hats), face (glasses), back (wings), outfit, feet (shoes), paint",
    },
    door: {
      default: '',
      doc: "the wardrobe with these pictures of looks on its left door (up to 4, ';' between them): crown,hearts;bow,fairy,dress-mint",
    },
    ...TABLE_PARAMS,
    who: {
      default: '',
      doc: 'the family photo with one person alone, turning slowly: kaylee, agong, ji, nick, jum, joy, bird, ja, sri, gan, ken, bb, putto, putter',
    },
  },
  sections: [
    { id: 'map', name: 'The Thailand map: tap a pin to go there', params: ['stamp'], group: 'The Thailand map', links: [{ label: 'The map', bare: true }, { label: 'Home from a trip: the stamp lands on Krabi', params: { stamp: 'boat-trip' } }] },
    { id: 'bangkok', name: 'The Bangkok map: tap the house or ICONSIAM', params: ['stamp'], group: 'The Bangkok map', links: [{ label: 'The Bangkok map' }, { label: "Back from the mall day: the stamp lands beside ICONSIAM's pin", params: { stamp: 'mall-trip' } }] },
    { id: 'arrive', name: 'Arrive by tuk-tuk', group: "Agong's house" },
    { id: 'street', name: "In front of Agong's house", params: ['at'], group: "Agong's house" },
    { id: 'downstairs', name: 'Downstairs', params: ['at'], group: "Agong's house" },
    { id: 'upstairs', name: "Your room upstairs", params: ['at'], group: "Agong's house", links: [{ label: "Your room upstairs", also: [{ label: 'in a look from her wardrobe', flags: { look: 'crown,hearts,fairy,dress-mint' } }] }] },
    { id: 'wardrobe', name: "Your wardrobe", params: ['drawer', 'door'], group: "Agong's house", links: [{ label: 'Her wardrobe: doors open (any link takes ?look=crown,hearts,fairy,tutu,sneakers,dress-mint,hair-pink,fur-sky)' }, { label: 'Her wardrobe: the hats drawer out', params: { drawer: 'head' }, also: [{ label: 'face', params: { drawer: 'face' } }, { label: 'back', params: { drawer: 'back' } }, { label: 'outfit', params: { drawer: 'outfit' } }, { label: 'feet', params: { drawer: 'feet' } }] }, { label: 'Her wardrobe: the paint drawer out', params: { drawer: 'paint' } }, { label: 'Her wardrobe: four pictures of looks on the door', params: { drawer: 'head', door: 'crown,hearts,tutu;bow,fairy,dress-mint;cap,stars,cape;overalls,boots,hair-pink,fur-sky' } }] },
    { id: 'family', name: 'Family photo', params: ['who'], group: "Agong's house" },
    { id: 'table', name: 'The game table: pick a game and a cousin', params: ['vs', 'players', 'game', 'piece'], group: 'Game night upstairs', links: [{ label: 'Sitting at the table: pick a game and a cousin (BB ready)' }, { label: 'Two players sharing the screen', params: { players: '2', vs: 'gan', game: 'chutes' } }] },
    { id: 'colors', name: 'The Unicorn Dash: pick your unicorn', params: ['vs', 'players', 'piece'], group: 'Game night upstairs', links: [{ label: 'Pick a unicorn to start racing' }, { label: 'Lavender picked, playing Gan', params: { vs: 'gan', piece: 'lavender' } }] },
    ...GAMES.map(game => ({ ...game, group: 'Game night upstairs' })),
  ],
})
export default HUB_SECTIONS
/** The house's own spots (every hub section but the two maps). */
export type HubSection = Exclude<(typeof HUB_SECTIONS)['sections'][number]['id'], 'map' | 'bangkok'>
