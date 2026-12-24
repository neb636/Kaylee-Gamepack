import { knobs } from '../../../../../kit/knobs'

import { PAGES } from './list'

const FILE = 'src/world/places/thailand/activities/hub/cove/feel.ts'
export const FEEL = knobs('cove', 'Pink Shell Cove', FILE, {
  pace: { value: 1.43, min: 0.8, max: 2, step: 0.01, label: 'On foot', unit: '×', main: true },
  paddle: { value: 1.02, min: 0.7, max: 1.6, step: 0.01, label: 'Paddling', unit: '×', main: true },
  pedal: { value: 6.7, min: 3.5, max: 9, step: 0.1, label: 'Pedalling', unit: 'm/s', main: true },
  snap: { value: 21, min: 14, max: 32, step: 1, label: 'How fast she faces the turn', unit: '/s', main: true },
  steerReach: { value: 0.29, min: 0.18, max: 0.43, step: 0.01, label: 'Reach for full speed', unit: 'screen' },
  lean: { value: 0.21, min: 0.08, max: 0.32, step: 0.01, label: 'Lean into a bend', unit: 'rad' },
  speed: { value: 6.5, min: 4, max: 10, step: 0.1, label: 'Taxi', unit: 'm/s', main: true },
  chase: { value: 11, min: 5, max: 24, step: 1, label: 'How quickly Noodle follows', unit: '/s', main: true },
  swing: { value: 0.388, min: 0.18, max: 0.52, step: 0.01, label: 'Hammock swing', unit: 'rad' },
  wave: { value: 0.46, min: 0.08, max: 0.62, step: 0.01, label: 'Waves', unit: 'm' },
}, { sections: [...PAGES] })
