// A short section link can carry the whole painting. A horizontal board is one brush-width, so she can leave
// stripes and return later. A visit to the shop adds supplies permanently. A cookie never costs a second trip.
import type { CovePage, MapFrom, Stop, Toy } from './list'
import { MAP_FROM, STOPS, TOYS } from './list'

export const PAINT = ['#FF94B6', '#80E6CA', '#FFC744', '#B18CFF', '#6CCAFF']
export const LABELS = ['Rose', 'Mint', 'Sunshine', 'Lilac', 'Ocean', 'Heart cookie', 'Flower cookie']
export const WALLS = '000000111111000000'
export const COVE_KEY = 'pink-shell-cove'
export type Keepsakes = { walls: string; bag: string; brush: number; cycle?: string; garden?: string }
export const EMPTY: Keepsakes = { walls: WALLS, bag: '', brush: 0 }
export type Focus = Toy | ''
export type Start = {
  section: CovePage
  at?: string
  from?: MapFrom
  near?: Stop
  pin?: Stop
  dusk?: boolean
  saved?: Keepsakes
}

export function clean(raw: unknown): Keepsakes {
  const s = (raw ?? {}) as Partial<Keepsakes>
  const walls = typeof s.walls === 'string' && /^[0-4]{18}$/.test(s.walls) ? s.walls : WALLS
  const bag = [...new Set((typeof s.bag === 'string' ? s.bag : '').replace(/[^2-6]/g, ''))].sort().join('')
  const n = s.brush ?? 0
  const brush = Number.isInteger(n) && n >= 0 && n < PAINT.length && ('01' + bag).includes(String(n)) ? n : 0
  // Optional additions keep every Round 1 save valid. A malformed code can never index a missing prop.
  const keep: Keepsakes = { walls, bag, brush }
  if (typeof s.cycle === 'string' && /^[0-4][0-2][0-2]$/.test(s.cycle)) keep.cycle = s.cycle
  if (typeof s.garden === 'string' && /^[01]{4}[0-3]{5}$/.test(s.garden)) keep.garden = s.garden
  return keep
}
export function readStart(section: CovePage, param: (s: 'at' | 'near' | 'pin' | 'walls' | 'bag' | 'brush' | 'cycle' | 'garden' | 'dusk' | 'from') => string, raw: unknown): Start {
  const save = clean(raw)
  const at = param('at')
  const from = section === 'cove-map' ? MAP_FROM.find(place => place === param('from')) : undefined
  const saved = clean({ cycle: param('cycle') || save.cycle, garden: param('garden') || save.garden,
    walls: param('walls') || save.walls, bag: param('bag') || save.bag, brush: param('brush') ? Number(param('brush')) : save.brush })
  return { section, from, dusk: param('dusk') === '1', at: at === 'swim' || TOYS.some(v => v === at) ? at : '', near: STOPS.find(s => s === param('near')), pin: STOPS.find(s => s === param('pin')), saved }
}
export function paint(walls: string, panel: number, row: number | null, color: number) {
  const start = panel * 6 + (row ?? 0)
  const n = row === null ? 6 : 1
  return walls.slice(0, start) + String(color).repeat(n) + walls.slice(start + n)
}
export function addToBag(s: Keepsakes, id: number) {
  return clean({ ...s, bag: s.bag + id, brush: id < PAINT.length ? id : s.brush })
}
