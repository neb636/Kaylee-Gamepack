// Startup-safe catalogue. Add a box here and the corresponding cover and play component in TableUI.
// The shelf, house spawn points and section links all take their IDs from this list.
export const GAMES = [
  { id: 'unicorn', name: 'Unicorn Dice Game', title: 'Unicorn Dash', setup: 'colors', ready: true },
  { id: 'candy', name: 'Candy Land', title: 'Sundae Trail', setup: null, ready: true },
  { id: 'chutes', name: 'Chutes and Ladders', title: 'Splash Slides', setup: null, ready: true },
] as const
export type GameInfo = (typeof GAMES)[number]
export type GameId = GameInfo['id']
export const GAME_IDS = GAMES.map(g => g.id)
export const TABLE_SECTIONS = ['table', 'colors', ...GAME_IDS] as const
export type TableSection = (typeof TABLE_SECTIONS)[number]
export const isTableSection = (s: string): s is TableSection => (TABLE_SECTIONS as readonly string[]).includes(s)

export const COUSINS = ['bb', 'gan', 'ken'] as const
export type CousinId = (typeof COUSINS)[number]
export const NAMES = { bb: 'BB', gan: 'Gan', ken: 'Ken' }
export const UNICORNS = ['pink', 'lavender', 'mint', 'sunny'] as const
export type UnicornColor = (typeof UNICORNS)[number]
const FAVORITE: Record<CousinId, UnicornColor> = { bb: 'pink', gan: 'sunny', ken: 'mint' }
export function cousinUnicorn(vs: CousinId, mine: UnicornColor): UnicornColor {
  return FAVORITE[vs] === mine ? UNICORNS.find(c => c !== mine)! : FAVORITE[vs]
}

export const TABLE_PARAMS = {
  vs: { default: 'bb', values: COUSINS, doc: 'The cousin at the table, BB first.' },
  players: { default: '1', values: ['1', '2'], doc: 'One plays against a cousin. Two take turns on the same screen.' },
  game: { default: 'unicorn', values: GAME_IDS, doc: 'The box lifted off the shelf.' },
  piece: { default: 'pink', values: UNICORNS, doc: 'Your unicorn. The cousin takes another colour.' },
  me: { default: '0', doc: 'Your space, starting before space 1.' },
  them: { default: '0', doc: "The cousin's space." },
  turn: { default: 'kaylee', values: ['kaylee', 'cousin'], doc: 'Who goes first from here.' },
  rolls: { default: '', doc: 'The next die or spinner results, e.g. 4,3,2, then random.' },
  deck: { default: '', doc: 'Deal these cards in order, then shuffle the discards. Use a colour, blue2 or a picture like icecream.' },
  pack: { default: '', doc: 'The shuffled draw and discard piles for a game already underway.' },
  play: { default: '', doc: 'The turn in hand, including any hops already counted off.' },
} as const

export type TableParams = Partial<Record<keyof typeof TABLE_PARAMS, string>>
export function startTable(section: TableSection, param: (key: keyof typeof TABLE_PARAMS) => string) {
  const game = section === 'table' ? param('game') as GameId : section === 'colors' ? 'unicorn' : section
  const params: TableParams = {}
  for (const key of Object.keys(TABLE_PARAMS) as (keyof typeof TABLE_PARAMS)[]) {
    const value = param(key)
    if (value !== TABLE_PARAMS[key].default) params[key] = value
  }
  return { section, game, vs: param('vs') as CousinId, piece: param('piece') as UnicornColor, local: param('players') === '2', params }
}
export type TableStart = ReturnType<typeof startTable>
