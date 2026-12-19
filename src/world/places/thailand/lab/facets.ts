// How the character lab narrows its cast: a search, a country, and six facets (scene, species, who they are, how they
// are made, whether they talk, what they wear). Inside a facet any pick matches; across facets all must. The filter
// lives in the lab's link (`?country=canada&species=fox,otter&voice=talks`), so a link opens the same list.
import { CAST, COUNTRIES, countryOf, GROUPS, linesFor, type CastEntry, type CastGroup, type Country } from './catalog'
import { MODELS } from './models'

export type FacetId = 'scene' | 'species' | 'role' | 'made' | 'voice' | 'has'
export type GroupBy = 'scene' | 'species' | 'name'

export interface CastFilter extends Record<FacetId, string[]> {
  /** What the search box says. */
  q: string
  country: Country | 'all'
  /** How the list is cut into sections. */
  by: GroupBy
}

export const NO_FILTER: CastFilter = { q: '', country: 'all', by: 'scene', scene: [], species: [], role: [], made: [], voice: [], has: [] }

/** Sets of extras: several looks of one crowd (the mall's staff, the kids on the road). */
const CROWDS = new Set(['village-kids', 'staff', 'hall-kids', 'patients', 'barber-kids', 'cup-crowd', 'road-folk', 'sea-folk'])
const WILD: CastGroup[] = ['critters', 'poles-wild', 'canada-wild']
const HATS = ['cap', 'officer-cap', 'sunhat', 'spare-hat', 'chef-hat', 'scrub-cap', 'mongkhon']
const GLASSES = ['glasses', 'round-glasses', 'sunglasses']

const SPECIES_NAMES: Record<string, string> = { polarbear: 'Polar bear', 'sea-otter': 'Sea otter' }
/** A species as people say it: `polarbear` → "Polar bear". */
export const speciesName = (id: string) => SPECIES_NAMES[id] ?? id[0].toUpperCase() + id.slice(1).replace(/-/g, ' ')

const roleOf = (e: CastEntry) => (e.group === 'family' ? 'family' : WILD.includes(e.group) ? 'wildlife' : e.group === 'folk' || CROWDS.has(e.set ?? '') ? 'crowd' : 'friend')
const madeOf = (e: CastEntry) => (MODELS[e.id] ? 'model' : e.toy || e.critter ? 'toy' : 'rig')
const wearing = (e: CastEntry): string[] => {
  // The modelled family wear their clothes in the model itself.
  if (MODELS[e.id]) return ['clothes']
  const look = e.look
  if (!look) return []
  const extras: string[] = look.extras ?? []
  return [
    ...(look.outfit ? ['clothes'] : []),
    ...(extras.some((x) => HATS.includes(x)) ? ['hat'] : []),
    ...(extras.some((x) => GLASSES.includes(x)) ? ['glasses'] : []),
    ...(look.hairdo || look.mane || extras.some((x) => x === 'bun' || x === 'pigtails' || x === 'tuft') ? ['hair'] : []),
    ...(look.lashes ? ['lashes'] : []),
  ]
}

export interface Facet {
  id: FacetId
  name: string
  /** Every choice, in the order the chips show. */
  options: { id: string; name: string }[]
  /** The choices a character matches. */
  of: (e: CastEntry) => string[]
}

const count = (ids: string[]) => {
  const n = new Map<string, number>()
  for (const id of ids) n.set(id, (n.get(id) ?? 0) + 1)
  return n
}
const speciesCount = count(CAST.map((e) => e.species))

export const FACETS: Facet[] = [
  { id: 'scene', name: 'Scene', options: GROUPS.map((g) => ({ id: g.id, name: g.name })), of: (e) => [e.group] },
  {
    id: 'species',
    name: 'Species',
    // The animals there are most of first, then by name.
    options: [...speciesCount.keys()].sort((a, b) => speciesCount.get(b)! - speciesCount.get(a)! || speciesName(a).localeCompare(speciesName(b))).map((id) => ({ id, name: speciesName(id) })),
    of: (e) => [e.species],
  },
  {
    id: 'role',
    name: 'Who',
    options: [
      { id: 'family', name: 'Family' },
      { id: 'friend', name: 'Friends' },
      { id: 'crowd', name: 'Crowd' },
      { id: 'wildlife', name: 'Wildlife' },
    ],
    of: (e) => [roleOf(e)],
  },
  {
    id: 'made',
    name: 'Made as',
    options: [
      { id: 'model', name: '3D model' },
      { id: 'rig', name: 'Rig look' },
      { id: 'toy', name: 'Hand-built' },
    ],
    of: (e) => [madeOf(e)],
  },
  {
    id: 'voice',
    name: 'Voice',
    options: [
      { id: 'talks', name: 'Talks' },
      { id: 'quiet', name: 'Quiet' },
    ],
    of: (e) => [linesFor(e).length ? 'talks' : 'quiet'],
  },
  {
    id: 'has',
    name: 'Wears',
    options: [
      { id: 'clothes', name: 'Clothes' },
      { id: 'hat', name: 'A hat' },
      { id: 'glasses', name: 'Glasses' },
      { id: 'hair', name: 'Hair or a mane' },
      { id: 'lashes', name: 'Lashes' },
    ],
    of: wearing,
  },
]
export const FACET_IDS = FACETS.map((f) => f.id)
export const facet = (id: FacetId) => FACETS.find((f) => f.id === id)!
export const optionName = (id: FacetId, option: string) => facet(id).options.find((o) => o.id === option)?.name ?? option

/** What each character matches in every facet, worked out once. */
const TAGS = new Map<string, Record<FacetId, string[]>>()
const tagsOf = (e: CastEntry) => {
  let t = TAGS.get(e.id)
  if (!t) TAGS.set(e.id, (t = Object.fromEntries(FACETS.map((f) => [f.id, f.of(e)])) as Record<FacetId, string[]>))
  return t
}

const words = (e: CastEntry) => `${e.name} ${e.who} ${e.id} ${speciesName(e.species)} ${GROUPS.find((g) => g.id === e.group)!.name}`.toLowerCase()

/** Does a character pass the filter (`skip`: but for that facet, for its chips' counts)? */
export function matches(e: CastEntry, f: CastFilter, skip?: FacetId | 'country'): boolean {
  if (skip !== 'country' && f.country !== 'all' && countryOf(e) !== f.country) return false
  const q = f.q.trim().toLowerCase()
  if (q && !q.split(/\s+/).every((w) => words(e).includes(w))) return false
  const tags = tagsOf(e)
  return FACET_IDS.every((id) => id === skip || !f[id].length || f[id].some((x) => tags[id].includes(x)))
}

/** Everyone the filter leaves, in the catalog's order. */
export const castFor = (f: CastFilter) => CAST.filter((e) => matches(e, f))

/** For each choice of a facet, how many characters picking it would show (the other facets still apply). */
export function optionCounts(f: CastFilter, id: FacetId): Map<string, number> {
  return count(CAST.filter((e) => matches(e, f, id)).flatMap((e) => tagsOf(e)[id]))
}
/** The same for the countries. */
export function countryCounts(f: CastFilter): Map<string, number> {
  const pool = CAST.filter((e) => matches(e, f, 'country'))
  return new Map<string, number>([['all', pool.length], ...count(pool.map(countryOf))])
}

/** How many facet picks are on (the country and the search aside). */
export const picks = (f: CastFilter) => FACET_IDS.reduce((n, id) => n + f[id].length, 0)
export const isFiltered = (f: CastFilter) => picks(f) > 0 || f.country !== 'all' || !!f.q.trim()

/** The list cut into sections, by scene (the catalog's own order), by species or A to Z. */
export function sections(list: CastEntry[], by: GroupBy): { id: string; name: string; list: CastEntry[] }[] {
  if (by === 'name') return list.length ? [{ id: 'all', name: 'A to Z', list: [...list].sort((a, b) => a.name.localeCompare(b.name)) }] : []
  const keys = by === 'scene' ? GROUPS.map((g) => ({ id: g.id as string, name: g.name })) : facet('species').options
  return keys.map((k) => ({ ...k, list: list.filter((e) => (by === 'scene' ? e.group : e.species) === k.id) })).filter((s) => s.list.length)
}

// ---------------------------------------------------------------- in the link

const list = (v: string | undefined) => (v ? v.split(',').filter(Boolean) : [])

/** The filter a link describes. Picks that aren't choices are dropped. */
export function filterFromLink(p: Record<string, string>): CastFilter {
  const f: CastFilter = { ...NO_FILTER, q: p.find ?? '', country: (COUNTRIES.find((c) => c.id === p.country)?.id ?? 'all') as Country | 'all', by: p.by === 'species' || p.by === 'name' ? p.by : 'scene' }
  for (const id of FACET_IDS) f[id] = list(p[id]).filter((x) => facet(id).options.some((o) => o.id === x))
  return f
}

/** The link params for a filter: only what's on. */
export function filterToLink(f: CastFilter): Record<string, string> {
  const p: Record<string, string> = {}
  if (f.country !== 'all') p.country = f.country
  if (f.q.trim()) p.find = f.q.trim()
  if (f.by !== 'scene') p.by = f.by
  for (const id of FACET_IDS) if (f[id].length) p[id] = f[id].join(',')
  return p
}
