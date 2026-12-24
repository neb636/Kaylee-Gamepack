// The beach house as deep links: #/world/keys/house/<section>?<state>. She plays in any order; a section starts her at one
// thing, already using it. (Loaded at startup by the section index: no three.js here.)
import { defineSections } from '../../../../kit/sections'

const STATE = ['day', 'time', 'fixed', 'paint', 'noodle', 'parcels'] as const

export default defineSections('keys', 'house', {
  params: {
    day: { default: '', doc: 'which day she is on (1 is her first; a parcel waits on the porch from day 2). Any of these six plays a pretend house: her own saved one is left alone' },
    time: { default: '', values: ['', 'morning', 'noon', 'golden', 'night'], doc: 'the time of day it starts at' },
    fixed: { default: '', doc: "what's already fixed: all, none, or a list (step,rail,roof)" },
    paint: { default: '', values: ['', 'none', 'demo'], doc: 'the walls: none (bare boards) or demo (already painted)' },
    noodle: { default: '', doc: 'how many eggs Noodle has had (she grows)' },
    parcels: { default: '', doc: 'how many parcels she has opened: each brings something new (1 paint, 2 rainbow egg, 3 song, 4 watermelon, 5 paint, then ducks and bubbles)' },
    which: { default: '', values: ['', 'room', 'bed', 'front', 'step', 'rail', 'roof'], doc: 'which wall to paint, or which thing to fix' },
    drawer: { default: '', values: ['', 'head', 'face', 'back', 'outfit', 'feet', 'paint'], doc: 'the wardrobe with this drawer out' },
  },
  sections: [
    { id: 'house', name: 'Her beach house: walk around, play with anything', params: STATE, group: 'The house', links: [{ label: 'Her beach house', also: [{ label: 'golden evening', params: { time: 'golden' } }, { label: 'night', params: { time: 'night' } }] }, { label: 'Later on: painted, fixed, a parcel on the porch', params: { day: '6', parcels: '4', fixed: 'all', paint: 'demo', noodle: '9' } }] },
    { id: 'noodle', name: 'Feed Noodle the snake', params: STATE, group: 'Big toys', links: [{ label: 'Feed Noodle the snake', also: [{ label: 'grown up, with the rainbow egg', params: { day: '4', parcels: '2', noodle: '12' } }] }] },
    { id: 'paint', name: 'Paint the walls', params: [...STATE, 'which'], part: 'which', group: 'Big toys', links: [{ label: 'Paint the big wall', params: { which: 'room' }, also: [{ label: 'over the bed', params: { which: 'bed' } }, { label: 'the front of the house', params: { which: 'front' } }] }] },
    { id: 'wardrobe', name: 'Her wardrobe', params: [...STATE, 'drawer'], group: 'Big toys', links: [{ label: 'Her wardrobe', also: [{ label: 'hats out', params: { drawer: 'head' } }] }] },
    { id: 'swim', name: 'The manatee: tummy rubs and a ride', params: STATE, group: 'Big toys' },
    { id: 'sleep', name: 'Bedtime: pull the blanket up', params: STATE, group: 'Big toys', links: [{ label: 'Bedtime', also: [{ label: 'at golden hour', params: { time: 'golden' } }] }] },
    { id: 'coffee', name: 'Make a frothy coffee', params: STATE, group: 'Small toys' },
    { id: 'fix', name: 'Fix the house', params: [...STATE, 'which'], group: 'Small toys', links: [{ label: 'Fix the stairs', params: { which: 'step' }, also: [{ label: 'the railing', params: { which: 'rail' } }, { label: 'the roof', params: { which: 'roof' } }] }] },
    { id: 'radio', name: 'Dance to the porch radio', params: STATE, group: 'Small toys' },
    { id: 'lift', name: 'Work out on the beach', params: STATE, group: 'Small toys' },
    { id: 'roof', name: 'On the roof: the chute into the sea', params: STATE, group: 'Around the house' },
    { id: 'spyglass', name: 'Look out to sea from the roof', params: STATE, group: 'Around the house' },
    { id: 'beach', name: 'On the beach', params: STATE, group: 'Around the house' },
  ],
})
