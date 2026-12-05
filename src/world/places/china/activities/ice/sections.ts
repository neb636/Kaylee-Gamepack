import { defineSections } from '../../../../kit/sections'

/** The Ice Castle's deep links: #/world/china/ice/<section> (kit/sections.ts). Each later section opens on a castle
 *  already built that far, so nobody stacks eleven blocks to see the lights. */
export default defineSections('china', 'ice', {
  sections: [
    { id: 'story', name: 'The tiger is cold (story)' },
    { id: 'build', name: 'First sled: stack the ice blocks', links: [{ label: 'First sled: stack the ice blocks', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'tops', name: 'Second sled: windows and pointy tops' },
    { id: 'slide', name: 'Third sled: the slide' },
    { id: 'night', name: 'Night: light the ice' },
    { id: 'party', name: 'Payoff: the festival and the slide' },
  ],
})
