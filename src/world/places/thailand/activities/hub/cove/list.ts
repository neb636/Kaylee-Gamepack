// A place of her own. Part of the Thailand hub, so an outing never takes a stamp away from a finished passport.
// Data only: this is also in the home screen, the section index and the offline start bundle.
export const STOPS = ['home', 'beach', 'shop'] as const
export type Stop = typeof STOPS[number]
export const TOYS = ['noodle', 'milk', 'paint', 'dress', 'bed', 'hammock'] as const
export type Toy = typeof TOYS[number]
export const PAGES = ['cove', 'cove-room', 'cove-lane', 'cove-shop', 'cove-beach', 'cove-map', 'cove-taxi'] as const
export type CovePage = typeof PAGES[number]
export const isCove = (s: string | null): s is CovePage => PAGES.some(p => p === s)
export const COVE_PARAMS = {
  near: { default: '', values: ['', ...STOPS], doc: 'The curb she is near, or where she called her taxi.' },
  pin: { default: '', values: ['', ...STOPS], doc: 'The pink shell on her map. Without a pin she can go anywhere.' },
  walls: { default: '', doc: 'The colors of the three walls, left to right. Each number paints a row of siding, six rows per wall.' },
  bag: { default: '', doc: 'The extra paint pots and cookies she took home from the shop, by number.' },
  brush: { default: '', doc: 'Her chosen paint pot.' },
} as const
const group = 'My beach house · Pink Shell Cove'
const supplies = ['walls', 'bag', 'brush', 'pin', 'near'] as const
export const COVE_PAGES = [
  { id: 'cove', name: 'On the porch', group, params: ['at', ...supplies], links: [
    { label: 'Her beach house', also: [{ label: 'tune the feel', flags: { feel: '1' } }, { label: 'swing in the hammock', params: { at: 'hammock' } }] },
  ] },
  { id: 'cove-room', name: 'In the beach house', group, params: ['at', ...supplies], links: [
    { label: 'Come inside', also: [{ label: 'feed Noodle', params: { at: 'noodle' } }, { label: 'make chocolate milk', params: { at: 'milk' } }, { label: 'try on an outfit', params: { at: 'dress' } }] },
    { label: 'Paint the walls', params: { at: 'paint' }, also: [{ label: 'home from the shop', params: { at: 'paint', bag: '23456', brush: '3', walls: '222222333333444444' } }, { label: 'bedtime', params: { at: 'bed' } }] },
  ] },
  { id: 'cove-lane', name: 'Along the seafront', group, params: supplies, links: [
    { label: 'At the shop door', params: { near: 'shop' }, also: [{ label: 'follow the shells home', params: { near: 'shop', pin: 'home' } }] },
  ] },
  { id: 'cove-shop', name: 'Inside the little shop', group, params: supplies },
  { id: 'cove-beach', name: 'Wade out and paddle with the fish', group, params: ['at', ...supplies], links: [
    { label: 'At the water’s edge', also: [{ label: 'in the waves', params: { at: 'swim' } }] },
  ] },
  { id: 'cove-map', name: 'The picture map', group, params: supplies, links: [
    { label: 'Choose a picture', also: [{ label: 'call a taxi', params: { pin: 'shop' } }] },
  ] },
  { id: 'cove-taxi', name: 'Ride in the pink taxi', group, params: supplies, links: [
    { label: 'To the shop', also: [{ label: 'home with a full bag', params: { near: 'shop', pin: 'home', bag: '23456' } }] },
  ] },
] as const
