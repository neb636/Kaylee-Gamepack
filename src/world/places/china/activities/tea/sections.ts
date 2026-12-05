import { defineSections } from '../../../../kit/sections'

/** The Tea Hill's deep links: #/world/china/tea/<section> (kit/sections.ts). Each later section opens with the basket
 *  already filled that far, so nobody picks nine tips to see the mist. */
export default defineSections('china', 'tea', {
  sections: [
    { id: 'story', name: "The film: last year's birthday tea" },
    { id: 'pick', name: 'Pick: the near row', links: [{ label: 'Pick: the near row', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'climb', name: 'Pick: Po Po carries the basket up a row' },
    { id: 'mist', name: 'Pick: the morning mist' },
  ],
})
