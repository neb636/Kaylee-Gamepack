// The numbers that decide how painting the sky feels (?feel=1 on any of the hill's links).
import { knobs } from '../../../../../kit/knobs'

const FILE = 'src/world/places/thailand/activities/boat-trip/hill/feel.ts'
export const HILL = knobs('hillPaint', 'Painting the sky', FILE, {
  size: { value: 5.2, min: 2, max: 12, step: 0.2, label: 'Brush size', unit: '°', note: 'how much sky one stroke covers', main: true },
  soft: { value: 0.75, min: 0.1, max: 1, step: 0.05, label: 'Soft edges', note: 'crisp paint or melting color', main: true },
  flow: { value: 0.34, min: 0.05, max: 1, step: 0.01, label: 'How fast it covers', note: 'low: colors blend; high: the new one wins', main: true },
  lift: { value: 26, min: 0, max: 80, step: 2, label: 'Fry above her finger', unit: 'px', note: 'so her finger never hides the tip', main: true },
  wobble: { value: 0.45, min: 0, max: 3, step: 0.1, label: 'Watery wobble', unit: '°', note: 'how much the paint drifts' },
}, { sections: ['hill', 'juices', 'clouds', 'stars'] })
