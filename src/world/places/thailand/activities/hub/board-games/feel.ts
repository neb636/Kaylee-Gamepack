import { knobs } from '../../../../../kit/knobs'

const file = 'src/world/places/thailand/activities/hub/board-games/feel.ts'
export const FEEL = knobs('gameTable', 'Game table', file, {
  rollTime: { value: 0.83, min: 0.45, max: 1.5, step: 0.01, label: 'Die tumble', unit: 's', main: true },
  spinTime: { value: 1.24, min: 0.6, max: 2.5, step: 0.02, label: 'Spinner coast', unit: 's', main: true },
  flipTime: { value: 0.44, min: 0.25, max: 1, step: 0.01, label: 'Card turn', unit: 's' },
  hopTime: { value: 0.19, min: 0.1, max: 0.45, step: 0.01, label: 'Hop per space', unit: 's', main: true },
  hopArc: { value: 0.32, min: 0.1, max: 0.65, step: 0.01, label: 'Hop height', unit: 'spaces' },
  magnet: { value: 0.68, min: 0.45, max: 1, step: 0.01, label: 'Piece snap distance', unit: 'spaces', main: true },
  rideTime: { value: 0.88, min: 0.45, max: 1.6, step: 0.01, label: 'Slide or climb', unit: 's' },
  cousinWait: { value: 0.52, min: 0, max: 1.5, step: 0.05, label: 'Cousin thinking', unit: 's', main: true },
}, { sections: ['unicorn', 'candy', 'chutes'] })
