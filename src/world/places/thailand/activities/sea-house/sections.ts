// The sea house, as deep-linkable sections: #/world/thailand/sea-house/<section>?...
//   arrive    up the jetty: Mom and Dad show her the old house
//   deck, roof, paint, windows   the four things to fix, in any order (she taps the tool floating by each)
//   lights    all four fixed: the bulbs along the porch, while the sun goes down
//   party     friends, music and her fireworks; then the stamp
//   home      living there, inside (fridge, coffee: their close-ups; decorate: the paintbrush)
//   wardrobe  her wardrobe in the bedroom, the doors open (`drawer`: with this one out)
//   garden    the garden on the island: sow, water, pull (`garden`: how it is when the link opens)
//   fishing   on the edge of the jetty with a rod (`fish`: who she's met, or the big one at once)
//   swim      in the lagoon: treasures, the diving board, dolphins
// `fixed` says what's already mended (a bare link has what that section needs). The house is saved on the iPad as she
// plays; a link whose `fixed` isn't her own house opens a pretend one and leaves hers alone. A job's own link always has
// that job still to do.
import { defineSections } from '../../../../kit/sections'
import { JOBS } from './layout'
import { PAINT_NAMES } from './names'

export const STARTS = ['arrive', 'home', ...JOBS, 'lights', 'party', 'fridge', 'coffee', 'decorate', 'wardrobe', 'garden', 'fishing', 'swim'] as const
export type StartId = (typeof STARTS)[number]

export default defineSections('thailand', 'sea-house', {
  params: {
    fixed: { default: '', doc: `what's mended: none, all, or a list of ${JOBS.join(', ')} (empty: what the section needs)` },
    color: { default: 'pink', values: PAINT_NAMES, doc: 'the color of the walls, once painted' },
    at: { default: '', values: ['', 'jetty', 'porch', 'home', 'sea', 'islet'], doc: 'where she stands (empty: where the section starts)' },
    garden: { default: '', values: ['', 'empty', 'sown', 'almost', 'bloom'], doc: 'what grows in the garden (empty: what she planted, or nothing in a pretend house)' },
    fish: { default: '', values: ['', 'none', 'big', 'almost', 'all'], doc: "fishing: who she's met (empty: her own, or nobody in a pretend house; big: the whale shark is next; almost: all but the unicorn fish)" },
    drawer: { default: '', values: ['', 'head', 'face', 'back', 'outfit', 'feet', 'paint'], doc: 'her wardrobe with this drawer out: head (hats), face (glasses), back (wings), outfit, feet (shoes), paint' },
  },
  sections: [
    { id: 'arrive', name: 'Mom and Dad show you the house', group: 'Fix it', params: ['fixed'] },
    { id: 'deck', name: 'Fix the porch', group: 'Fix it', params: ['fixed'], links: [{ label: 'Fix the porch', also: [{ label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'roof', name: 'Fix the roof', group: 'Fix it', params: ['fixed'] },
    { id: 'paint', name: 'Paint the house', group: 'Fix it', params: ['fixed', 'color'] },
    { id: 'windows', name: 'Wash the windows', group: 'Fix it', params: ['fixed'] },
    { id: 'lights', name: 'Turn on the party lights', group: 'Fix it', params: ['fixed', 'color'] },
    { id: 'party', name: 'The house party', group: 'Fix it', params: ['fixed', 'color'] },
    { id: 'home', name: 'At home', group: 'Live there', params: ['fixed', 'color', 'at'], links: [{ label: 'At home' }, { label: 'On the porch', params: { at: 'porch' } }, { label: 'On the little island', params: { at: 'islet' } }] },
    { id: 'fridge', name: 'The fridge', group: 'Live there', params: ['fixed', 'color'] },
    { id: 'coffee', name: 'Make coffee', group: 'Live there', params: ['fixed', 'color'] },
    { id: 'decorate', name: 'Decorate', group: 'Live there', params: ['fixed', 'color'] },
    { id: 'wardrobe', name: 'Her wardrobe', group: 'Live there', params: ['fixed', 'color', 'drawer'], links: [{ label: 'Her wardrobe' }, { label: 'The hats', params: { drawer: 'head' } }, { label: 'The paint', params: { drawer: 'paint' } }] },
    { id: 'garden', name: 'The garden', group: 'Live there', params: ['fixed', 'color', 'garden'], links: [{ label: 'The garden', also: [{ label: 'feel lab', flags: { feel: '1' } }] }, { label: 'All sown', params: { garden: 'sown' } }, { label: 'One more to bloom', params: { garden: 'almost' } }, { label: 'In bloom', params: { garden: 'bloom' } }] },
    { id: 'fishing', name: 'Go fishing', group: 'Live there', params: ['fixed', 'color', 'fish'], links: [{ label: 'Go fishing', also: [{ label: 'feel lab', flags: { feel: '1' } }] }, { label: 'The big one', params: { fish: 'big' } }, { label: 'One more to find', params: { fish: 'almost' } }, { label: 'Everyone found', params: { fish: 'all' } }] },
    { id: 'swim', name: 'Swim', group: 'Live there', params: ['fixed', 'color'] },
  ],
})
