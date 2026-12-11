// The Great Wall: Light the Towers. The wind blew out every watchtower's lantern on Moon Festival night; Hou Hou runs the
// wall with Ye Ye's last flame and lights them, tower by tower, all the way to the summit (world.ts).
// #/world/china/wall/<section>?tower=3&lanterns=40&seed=7. A run link starts him just past that many lit towers.
// Loaded at startup by the section index (keep three.js out of this file).
import { defineSections } from '../../../../kit/sections'

const WALL_SECTIONS = defineSections('china', 'wall', {
  params: {
    tower: { default: '0', values: ['0', '1', '2', '3', '4', '5', '6', '7', '8'], doc: 'how many towers are already lit: the run starts just past that tower (0 = from Ye Ye\'s tower)' },
    lanterns: { default: '0', doc: 'how many lanterns she has collected so far (they fly as sky lanterns at the end)' },
    seed: { default: '', doc: 'the obstacle patterns (empty = new every run; QA uses 7)' },
    from: { default: 'noWall', values: ['noWall', 'race'], doc: "where Ye Ye's shadow-puppet story opens: at its start (no wall yet), or at its ending (the fires race the riders to the wall)" },
    ease: { default: '0', values: ['0', '1', '2'], doc: 'how much the run has eased off after bumps (0 = not at all)' },
  },
  sections: [
    { id: 'story', name: 'Ye Ye tells why the wall was built (film)' },
    { id: 'riders', name: 'The riders from the north (the film from its shadow-puppet show)', params: ['from'], links: [{ label: 'The riders from the north (the film from its shadow-puppet show)', also: [{ label: 'its ending: the horses meet the wall', params: { from: 'race' } }] }] },
    { id: 'leg1', name: 'Run! Lanes, wall kicks, bouncy drums and boards to chop (towers 1-3)', params: ['tower', 'seed'], links: [{ label: 'Run! Lanes, wall kicks, bouncy drums and boards to chop (towers 1-3)', also: [{ label: 'the bouncy drums (from tower 2)', params: { tower: '1' } }, { label: 'the boards: the chop (tower 3)', params: { tower: '2' } }, { label: 'feel lab', flags: { feel: '1' } }] }] },
    { id: 'leg2', name: 'Jumps, cart roofs and the chests (towers 4-6)', params: ['tower', 'lanterns', 'seed'], links: [{ label: 'Jumps, cart roofs and the chests (towers 4-6)', params: { tower: '3', lanterns: '40' }, also: [{ label: 'the chests: the second jump (tower 6)', params: { tower: '5', lanterns: '70' } }] }] },
    { id: 'kite', name: 'The dragon kite', params: ['lanterns', 'seed'], links: [{ label: 'The dragon kite', params: { lanterns: '60' } }] },
    { id: 'leg3', name: 'Rolls, then every move up the summit stairs (towers 7-9)', params: ['tower', 'lanterns', 'seed'], links: [{ label: 'Rolls, then every move up the summit stairs (towers 7-9)', params: { tower: '6', lanterns: '90' }, also: [{ label: 'every move, up to the summit (tower 9)', params: { tower: '8', lanterns: '130' } }] }] },
    { id: 'summit', name: 'The whole wall lights up (film)', params: ['lanterns'], links: [{ label: 'The whole wall lights up (film)', params: { lanterns: '150' } }] },
    { id: 'sky', name: 'Send the sky lanterns up', params: ['lanterns'], links: [{ label: 'Send the sky lanterns up', params: { lanterns: '150' } }] },
    { id: 'party', name: 'Moon Festival party (film)' },
  ],
})
export default WALL_SECTIONS
export type WallSection = (typeof WALL_SECTIONS)['sections'][number]['id']
