// A place of her own. Part of the Thailand hub, so an outing never takes a stamp away from a finished passport.
// Data only: this is also in the home screen, the section index and the offline start bundle.
export const STOPS = ['bikes', 'home', 'beach', 'shop', 'juice'] as const
export type Stop = typeof STOPS[number]
export const ROOM_TOYS = ['noodle', 'milk', 'paint', 'dress', 'bed'] as const
export const TOYS = [...ROOM_TOYS, 'hammock', 'repairs', 'custom', 'blend', 'dance', 'exercise', 'binoculars', 'lounge'] as const
export type Toy = typeof TOYS[number]
export const PAGES = ['cove', 'cove-room', 'cove-lane', 'cove-shop', 'cove-beach', 'cove-map', 'cove-taxi', 'cove-bike', 'cove-bikes', 'cove-juice', 'cove-porch', 'cove-roof'] as const
export type CovePage = typeof PAGES[number]
export const isCove = (s: string | null): s is CovePage => PAGES.some(p => p === s)
// A curb alone cannot distinguish standing by a door from playing inside it.
export const MAP_FROM = ['room', 'shop', 'bikes', 'juice', 'porch', 'roof', 'bike', 'swim'] as const
export type MapFrom = typeof MAP_FROM[number]
export const COVE_PARAMS = {
  from: { default: '', values: ['', ...MAP_FROM], doc: 'Where she returns when she folds up the picture map.' },
  near: { default: '', values: ['', ...STOPS], doc: 'The curb she is near, or where she called her taxi.' },
  pin: { default: '', values: ['', ...STOPS], doc: 'The pink shell on her map. Without a pin she can go anywhere.' },
  walls: { default: '', doc: 'The colors of the three walls, left to right. Each number paints a row of siding, six rows per wall.' },
  bag: { default: '', doc: 'The extra paint pots and cookies she took home from the shop, by number.' },
  cycle: { default: '', doc: 'Three digits for frame color, basket and handlebar decoration.' },
  garden: { default: '', doc: 'The fixed boards, bloomed pots and porch decorations.' },
  dusk: { default: '', values: ['', '1'], doc: 'Watch the boats in the sunset.' },
  brush: { default: '', doc: 'Her chosen paint pot.' },
} as const
const group = 'My beach house · Pink Shell Cove'
const supplies = ['walls', 'bag', 'brush', 'cycle', 'garden', 'pin', 'near'] as const
export const COVE_PAGES = [
  { id: 'cove', name: 'On the porch', group, params: ['at', ...supplies], links: [
    { label: 'Her beach house', also: [{ label: 'tune the feel', flags: { feel: '1' } }, { label: 'swing in the hammock', params: { at: 'hammock' } }, { label: 'tools and flowers', params: { at: 'repairs' } }] },
  ] },
  { id: 'cove-bike', name: 'Pedal along the seafront', group, params: supplies, links: [
    { label: 'On her bicycle', also: [{ label: 'ride to the smoothie shop', params: { pin: 'juice' } }, { label: 'a lilac bike', params: { near: 'bikes', cycle: '321' } }, { label: 'tune the bike', flags: { feel: '1' } }] },
  ] },
  { id: 'cove-room', name: 'In the beach house', group, params: ['at', ...supplies], links: [
    { label: 'Come inside', also: [{ label: 'feed Noodle', params: { at: 'noodle' } }, { label: 'make chocolate milk', params: { at: 'milk' } }, { label: 'try on an outfit', params: { at: 'dress' } }] },
    { label: 'Paint the walls', params: { at: 'paint' }, also: [{ label: 'home from the shop', params: { at: 'paint', bag: '23456', brush: '3', walls: '222222333333444444' } }, { label: 'bedtime', params: { at: 'bed' } }] },
  ] },
  { id: 'cove-porch', name: 'On the back porch', group, params: ['at', ...supplies], links: [
    { label: 'Out by the sea', also: [{ label: 'radio and dancing', params: { at: 'dance' } }, { label: 'stretch on the mat', params: { at: 'exercise' } }] },
  ] },
  { id: 'cove-roof', name: 'On the rooftop terrace', group, params: ['at', 'dusk', ...supplies], links: [
    { label: 'Up the stairs', also: [{ label: 'through the binoculars', params: { at: 'binoculars' } }, { label: 'sunset', params: { dusk: '1', at: 'lounge' } }] },
  ] },
  { id: 'cove-lane', name: 'Along the seafront', group, params: supplies, links: [
    { label: 'At the shop door', params: { near: 'shop' }, also: [{ label: 'follow the shells home', params: { near: 'shop', pin: 'home' } }] },
  ] },
  { id: 'cove-shop', name: 'Inside the little shop', group, params: supplies },
  { id: 'cove-bikes', name: 'In the bike shop', group, params: ['at', ...supplies], links: [
    { label: 'Visit the bike shop', also: [{ label: 'decorate the bike', params: { at: 'custom' } }] },
  ] },
  { id: 'cove-juice', name: 'In the smoothie shop', group, params: ['at', ...supplies], links: [
    { label: 'Visit the smoothie shop', also: [{ label: 'mix fresh fruit', params: { at: 'blend' } }] },
  ] },
  { id: 'cove-beach', name: 'Wade out and paddle with the fish', group, params: ['at', ...supplies], links: [
    { label: 'At the water’s edge', also: [{ label: 'in the waves', params: { at: 'swim' } }] },
  ] },
  { id: 'cove-map', name: 'The picture map', group, params: ['from', 'dusk', ...supplies], links: [
    { label: 'Choose a picture', also: [{ label: 'call a taxi', params: { pin: 'shop' } }, { label: 'find the bike shop', params: { pin: 'bikes' } }, { label: 'on the rooftop', params: { from: 'roof', dusk: '1' } }] },
  ] },
  { id: 'cove-taxi', name: 'Ride in the pink taxi', group, params: supplies, links: [
    { label: 'To the shop', also: [{ label: 'between the new shops', params: { near: 'bikes', pin: 'juice' } }, { label: 'home with a full bag', params: { near: 'shop', pin: 'home', bag: '23456' } }] },
  ] },
] as const
