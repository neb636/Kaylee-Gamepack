import { defineSections } from '../../../../kit/sections'

/** The Tea Hill's deep links: #/world/china/tea/<section> (kit/sections.ts). Each later section opens with the basket
 *  already filled that far, so nobody picks nine tips to see the mist. */
export default defineSections('china', 'tea', {
  sections: [
    { id: 'story', name: "The film: last year's birthday tea" },
    { id: 'pick', name: 'Pick: the near row', links: [{ label: 'Pick: the near row', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'climb', name: 'Pick: Po Po carries the basket up a row' },
    { id: 'mist', name: 'Pick: the morning mist' },
    { id: 'toss', name: 'Toss: the leaves on the bamboo tray', links: [{ label: 'Toss: the leaves on the bamboo tray', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'roast', name: 'Roast: swirl the leaves in the wok', links: [{ label: 'Roast: swirl the leaves in the wok', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'hide', name: 'Hide: Nai Nai is coming up the hill' },
    { id: 'pour', name: 'Pour: the leaves dance in the glass', links: [{ label: 'Pour: the leaves dance in the glass', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'party', name: 'Payoff: the birthday tea party' },
  ],
})
