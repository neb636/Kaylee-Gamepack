import { defineSections } from '../../../../kit/sections'

/** Hotpot Night's deep links: #/world/china/hotpot/<section> (kit/sections.ts). Each later section opens on a table
 *  already set that far (the fire lit, the soups made, the friends fed), so nobody cooks nine dinners to see the toast. */
export default defineSections('china', 'hotpot', {
  sections: [
    { id: 'story', name: 'Hong on the hill (story)' },
    { id: 'city', name: 'Arrive: the cable car over the river' },
    { id: 'door', name: "Arrive: Nai Nai's red door" },
    { id: 'fire', name: 'Light the fire' },
    { id: 'soup', name: 'Make the two soups: chilies and mushrooms' },
    { id: 'r1', name: 'First plates: one thing each', links: [{ label: 'First plates: one thing each', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'r2', name: 'Second plates: spicy or not' },
    { id: 'r3', name: 'Last plates: two things each' },
    { id: 'finale', name: 'Payoff: gan bei!' },
  ],
})
