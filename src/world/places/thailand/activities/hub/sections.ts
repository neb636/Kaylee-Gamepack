// Thailand's home base as deep-linkable spots: the Thailand map (map/, where she lands: tap Bangkok, Krabi or Nan), the
// Bangkok map (bangkok/: tap the house or ICONSIAM) and the Thailand house in Bangkok: #/world/thailand/hub/<section>?at=<thing>.
// Loaded at startup by the section index (keep three.js out of this file).
import { defineSections, HUB } from '../../../../kit/sections'

import { TABLE_PARAMS } from './board-games/list'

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
    {
      id: 'unicorn',
      name: 'Unicorn Dash',
      params: ['vs', 'players', 'piece', 'me', 'them', 'turn', 'rolls', 'play'],
      group: 'Game night upstairs',
      links: [
        { label: 'Unicorn Dash with BB, from the start', also: [{ label: 'Gan', params: { vs: 'gan' } }, { label: 'Ken', params: { vs: 'ken' } }] },
        { label: 'She is on 7 and rolls a 4: a rest, Ken rolls, then her turn as usual', params: { vs: 'ken', me: '7', them: '9', rolls: '4,3,2' } },
        { label: 'Count the last four hops of a five together', params: { players: '2', me: '1', play: '0.5', vs: 'gan' } },
        { label: 'Midgame with Gan', params: { vs: 'gan', me: '12', them: '14' } },
        { label: 'She is on 22 and rolls a 6: into the castle, she wins', params: { me: '22', them: '20', rolls: '6' } },
        { label: "BB's turn on 23: she rolls a 2 and wins (a kind loss, Again!)", params: { me: '20', them: '23', turn: 'cousin', rolls: '2' } },
      ],
    },
    {
      id: 'candy',
      name: 'Sundae Trail',
      params: ['vs', 'players', 'me', 'them', 'turn', 'deck', 'pack', 'play'],
      group: 'Game night upstairs',
      links: [
        { label: 'Sundae Trail with BB, from the start', also: [{ label: 'Gan', params: { vs: 'gan' } }, { label: 'Ken', params: { vs: 'ken' } }] },
        { label: 'Choose two blue moons or an ice cream', params: { me: '7', them: '4', pack: 'mix~blue2,icecream,green~orange' } },
        { label: 'A single green card: to the next green space', params: { me: '10', them: '8', deck: 'green' } },
        { label: 'A double blue card: to the second blue space', params: { me: '10', them: '8', deck: 'blue2' } },
        { label: 'A double orange near the end with one orange left: to the gold star, she wins', params: { me: '31', them: '28', deck: 'orange2' } },
        { label: 'A two-card deck runs out: the third draw reshuffles the discards', params: { me: '4', them: '4', deck: 'pink,yellow' } },
        { label: 'A picture card sends her forward to Ice Cream Peaks', params: { me: '4', them: '8', deck: 'icecream,green' } },
        { label: 'A picture card sends her back to the Gumdrop Garden', params: { me: '20', them: '17', deck: 'gumdrop,blue' } },
        { label: 'Midgame with Ken', params: { vs: 'ken', me: '14', them: '17' } },
      ],
    },
    {
      id: 'chutes',
      name: 'Splash Slides',
      params: ['vs', 'players', 'me', 'them', 'turn', 'rolls', 'play'],
      group: 'Game night upstairs',
      links: [
        { label: 'Splash Slides with BB, from the start', also: [{ label: 'Gan', params: { vs: 'gan' } }, { label: 'Ken', params: { vs: 'ken' } }] },
        { label: 'She spins a 2 from the start: up the ladder from 2 to 14', params: { rolls: '2' } },
        { label: 'Lift the duck up the ladder together', params: { players: '2', me: '2', play: '0.2' } },
        { label: 'The middle ladder: from 8 to 20', params: { me: '6', them: '4', rolls: '2' } },
        { label: 'The little pink slide: from 15 to 3', params: { me: '13', them: '10', rolls: '2' } },
        { label: 'The big pink slide: from 35 to 24', params: { me: '33', them: '25', rolls: '2' } },
        { label: 'She is on 31 and spins a 2: whee, down the slide from 33 to 22', params: { me: '31', them: '25', rolls: '2' } },
        { label: "Ken's turn on 12: he spins a 6, up the ladder from 18 to 30", params: { vs: 'ken', me: '10', them: '12', turn: 'cousin', rolls: '6' } },
        { label: 'She is on 33 and spins a 5: to 36, she wins', params: { me: '33', them: '30', rolls: '5' } },
        { label: 'Midgame with Gan', params: { vs: 'gan', me: '13', them: '17' } },
      ],
    },
  ],
})
export default HUB_SECTIONS
/** The house's own spots (every hub section but the two maps). */
export type HubSection = Exclude<(typeof HUB_SECTIONS)['sections'][number]['id'], 'map' | 'bangkok'>
