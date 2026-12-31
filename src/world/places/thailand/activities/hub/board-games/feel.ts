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

/** Hungry Unicorns (rules/hungry.ts reads these every step). */
export const HUNGRY = knobs('hungryTable', 'Hungry Unicorns', file, {
  neck: { value: 7, min: 4, max: 14, step: 0.25, label: 'Neck speed', unit: 'plates/s', main: true },
  chew: { value: 0.34, min: 0, max: 0.8, step: 0.02, label: 'Chewing', unit: 's', main: true },
  plate: { value: 0.42, min: 0.1, max: 1, step: 0.02, label: 'Plate turning', unit: 'rad/s', main: true },
  help: { value: 0.32, min: 0.1, max: 0.6, step: 0.02, label: 'Finds the treat near a finger', unit: 'plates', main: true },
  cousins: { value: 1.75, min: 0.8, max: 4, step: 0.05, label: 'A bite from each cousin every', unit: 's', main: true },
  room: { value: 0, min: -4, max: 8, step: 0.5, label: 'Front cousin stays behind her by', unit: 'bites', note: 'higher is easier', main: true },
}, { sections: ['hungry'] })
