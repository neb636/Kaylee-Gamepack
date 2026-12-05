import { defineSections } from '../../../../kit/sections'

/** The Ice Castle's deep links: #/world/china/ice/<section> (kit/sections.ts). Each later section opens on a castle
 *  already built that far, so nobody stacks eighteen pieces to see the lights. */
export default defineSections('china', 'ice', {
  sections: [
    { id: 'story', name: 'The tiger is cold (story)' },
    { id: 'build', name: 'First sled: stack the ice blocks', links: [{ label: 'First sled: stack the ice blocks', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'tops', name: 'Second sled: windows and pointy tops' },
    { id: 'door', name: 'Third sled: the door and the star' },
    { id: 'night', name: 'Night: light the ice' },
    { id: 'party', name: 'Payoff: the festival' },
  ],
})
