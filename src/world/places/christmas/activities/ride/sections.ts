// Santa's Sleigh Ride: run down the snowy lane stacking presents and changing clothes at the gates, skate up the frozen
// river, drive Santa's sleigh over the village, light the big tree.
// #/world/christmas/ride/<section>?gifts=24&wear=rhw. A section link starts at the beginning of that part.
// Loaded at startup by the section index (keep three.js out of this file).
import { defineSections } from '../../../../kit/sections'

const RIDE_SECTIONS = defineSections('christmas', 'ride', {
  params: {
    gifts: { default: '0', doc: 'how many presents are in her tower (ten make one golden box)' },
    wear: { default: '', doc: 'what she picked at the gates, a letter each: r the red dress or s the snow gown, h the Santa hat or a the antlers, w the wings or c the cape' },
    lit: { default: '0', doc: 'how many rings of the big tree are already lit (0 to 5)' },
  },
  sections: [
    { id: 'lane', name: 'Candy Cane Lane', params: ['gifts', 'wear'] },
    { id: 'ice', name: 'The frozen river', params: ['gifts', 'wear'], links: [{ label: 'The frozen river', params: { gifts: '24', wear: 'rh' } }] },
    { id: 'fly', name: "Santa's sleigh", params: ['gifts', 'wear'], links: [{ label: "Santa's sleigh", params: { gifts: '45', wear: 'rhw' } }] },
    { id: 'tree', name: 'The big tree', params: ['wear', 'lit'], links: [{ label: 'The big tree', params: { wear: 'rhw' }, also: [{ label: 'one ring to go', params: { wear: 'sac', lit: '4' } }] }] },
  ],
})
export default RIDE_SECTIONS
export type RideSection = (typeof RIDE_SECTIONS)['sections'][number]['id']
