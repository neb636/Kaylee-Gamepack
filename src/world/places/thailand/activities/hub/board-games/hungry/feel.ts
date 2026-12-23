import { knobs } from '../../../../../../kit/knobs'

const file = 'src/world/places/thailand/activities/hub/board-games/hungry/feel.ts'
export const bite = knobs('hungry', 'Hungry Unicorns', file, {
  stroke: { value: 0.52, min: 0.36, max: 0.9, step: 0.02, label: 'Chomp and spring back', unit: 's', main: true },
  speed: { value: 156, min: 80, max: 250, step: 4, label: 'Candy speed', unit: 'px/s', main: true },
  width: { value: 63, min: 40, max: 90, step: 1, label: 'Catch radius', unit: 'px', main: true },
  wait: { value: 1.25, min: 0.6, max: 2, step: 0.05, label: 'Cousin between bites', unit: 's', main: true },
}, { sections: ['hungry'] })
