// What the house remembers on her iPad, as one record: the day she's on, her paint, what she fixed, the parcels she
// opened, Noodle and the manatee. Anything missing or unreadable starts fresh, piece by piece.
import { FIX_IDS, WALL_IDS, type FixId, type WallId } from './layout'

export const SAVE_KEY = 'keys-house'

export interface HouseSave {
  v: 1
  /** 1 on her first day; one more each morning. */
  day: number
  /** Each wall as a small picture (a PNG data URL), or '' for bare boards. */
  paint: Record<WallId, string>
  fixed: FixId[]
  /** Parcels opened so far (toys/parcel.ts says what each one brings). */
  parcels: number
  /** Eggs Noodle has had, and whether she's riding on the unicorn. */
  eggs: number
  riding: boolean
  /** Belly rubs the manatee has had. */
  rubs: number
}
export const FRESH: HouseSave = { v: 1, day: 1, paint: { room: '', bed: '', front: '' }, fixed: [], parcels: 0, eggs: 0, riding: false, rubs: 0 }

const count = (v: unknown, min: number) => (typeof v === 'number' && Number.isFinite(v) ? Math.min(9999, Math.max(min, Math.floor(v))) : min)
/** Whatever was stored, made safe to play from. */
export function cleanSave(raw: unknown): HouseSave {
  const s = (raw && typeof raw === 'object' ? raw : {}) as Partial<Record<keyof HouseSave, unknown>>
  if (s.v !== 1) return structuredClone(FRESH)
  const paint = (s.paint && typeof s.paint === 'object' ? s.paint : {}) as Record<string, unknown>
  const pictures = Object.fromEntries(WALL_IDS.map((w) => [w, typeof paint[w] === 'string' && (paint[w] as string).startsWith('data:image/png') ? paint[w] : ''])) as Record<WallId, string>
  return {
    v: 1,
    day: count(s.day, 1),
    paint: pictures,
    fixed: Array.isArray(s.fixed) ? FIX_IDS.filter((f) => (s.fixed as unknown[]).includes(f)) : [],
    parcels: count(s.parcels, 0),
    eggs: count(s.eggs, 0),
    riding: s.riding === true,
    rubs: count(s.rubs, 0),
  }
}
