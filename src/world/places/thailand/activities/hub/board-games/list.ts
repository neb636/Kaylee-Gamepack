// Startup-safe catalogue. Add a box here and the corresponding cover and play component in TableUI.
// The shelf, house spawn points and section links all take their IDs from this list.
export const GAMES = [
  {
    id: 'unicorn',
    name: 'Unicorn Dash',
    setup: 'colors',
    params: ['vs', 'players', 'piece', 'me', 'them', 'turn', 'rolls', 'play'],
    links: [
      { label: 'Unicorn Dash with BB, from the start', also: [{ label: 'Gan', params: { vs: 'gan' } }, { label: 'Ken', params: { vs: 'ken' } }] },
      { label: 'She is on 7 and rolls a 4: a rest, Ken rolls, then her turn as usual', params: { vs: 'ken', me: '7', them: '9', rolls: '4,3,2' } },
      { label: 'Count the last four hops of a five together', params: { players: '2', me: '1', play: '0.5', vs: 'gan' } },
      { label: 'Midgame with Gan', params: { vs: 'gan', me: '12', them: '14' } },
      { label: 'She is on 22 and rolls a 6: into the castle, she wins', params: { me: '22', them: '20', rolls: '6' } },
      { label: "BB's turn on 23: she rolls a 2 and wins (a kind loss, Again!)", params: { me: '20', them: '23', turn: 'cousin', rolls: '2' } },
    ],
  },
  {
    id: 'hungry',
    name: 'Hungry Unicorns',
    setup: 'colors',
    params: ['vs', 'players', 'piece', 'me', 'them', 'left', 'right', 'course'],
    links: [
      { label: 'Hungry Unicorns with BB across the plate, from the start', also: [{ label: 'Gan', params: { vs: 'gan' } }, { label: 'Ken', params: { vs: 'ken' } }] },
      { label: 'Two players: one at each end of the iPad', params: { players: '2', vs: 'gan' } },
      { label: 'The second course: donuts take two bites, bubbles give her hiccups', params: { course: '2', me: '8', them: '5' } },
      { label: 'The third course: the rainbow star', params: { course: '3', me: '17', them: '12', piece: 'lavender' } },
      { label: 'The count: hers is the tallest tower, she wins', params: { course: '4', me: '27', them: '19' } },
      { label: "The count: BB's tower is taller (a kind loss, Again!)", params: { course: '4', me: '16', them: '21' } },
    ],
  },
  {
    id: 'candy',
    name: 'Sundae Trail',
    setup: null,
    params: ['vs', 'players', 'me', 'them', 'turn', 'deck', 'pack', 'play'],
    links: [
      { label: 'Sundae Trail with BB, from the start', also: [{ label: 'Gan', params: { vs: 'gan' } }, { label: 'Ken', params: { vs: 'ken' } }] },
      { label: 'Choose two blue moons or an ice cream', params: { me: '7', them: '4', pack: 'mix~blue2,icecream,green~orange' } },
      { label: 'A single green card: to the next green space', params: { me: '10', them: '8', deck: 'green' } },
      { label: 'A double blue card: to the second blue space', params: { me: '10', them: '8', deck: 'blue2' } },
      { label: 'A double orange near the end with one orange left: to the gold star, she wins', params: { me: '31', them: '28', deck: 'orange2' } },
      { label: 'A two-card deck runs out: the third draw reshuffles the discards', params: { me: '4', them: '4', deck: 'pink,yellow' } },
      { label: 'A picture card sends her forward to Ice Cream Peaks', params: { me: '4', them: '8', deck: 'icecream,green' } },
      { label: 'A picture card sends her back to the Gumdrop Garden', params: { me: '20', them: '17', deck: 'gumdrop,blue' } },
      { label: 'Midgame with Ken', params: { vs: 'ken', me: '14', them: '17' } },
    ],
  },
  {
    id: 'chutes',
    name: 'Splash Slides',
    setup: null,
    params: ['vs', 'players', 'me', 'them', 'turn', 'rolls', 'play'],
    links: [
      { label: 'Splash Slides with BB, from the start', also: [{ label: 'Gan', params: { vs: 'gan' } }, { label: 'Ken', params: { vs: 'ken' } }] },
      { label: 'She spins a 2 from the start: up the ladder from 2 to 14', params: { rolls: '2' } },
      { label: 'Lift the duck up the ladder together', params: { players: '2', me: '2', play: '0.2' } },
      { label: 'The middle ladder: from 8 to 20', params: { me: '6', them: '4', rolls: '2' } },
      { label: 'The little pink slide: from 15 to 3', params: { me: '13', them: '10', rolls: '2' } },
      { label: 'The big pink slide: from 35 to 24', params: { me: '33', them: '25', rolls: '2' } },
      { label: 'She is on 31 and spins a 2: whee, down the slide from 33 to 22', params: { me: '31', them: '25', rolls: '2' } },
      { label: "Ken's turn on 12: he spins a 6, up the ladder from 18 to 30", params: { vs: 'ken', me: '10', them: '12', turn: 'cousin', rolls: '6' } },
      { label: 'She is on 33 and spins a 5: to 36, she wins', params: { me: '33', them: '30', rolls: '5' } },
      { label: 'Midgame with Gan', params: { vs: 'gan', me: '13', them: '17' } },
    ],
  },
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
  me: { default: '0', doc: 'Your space, starting before space 1. In Hungry Unicorns, your bites so far.' },
  them: { default: '0', doc: "The cousin's space, or their bites so far." },
  left: { default: '', doc: "Hungry Unicorns: the left unicorn's bites so far. Left out, a little fewer than the cousin's." },
  right: { default: '', doc: "Hungry Unicorns: the right unicorn's bites so far. Left out, a little fewer than the cousin's." },
  turn: { default: 'kaylee', values: ['kaylee', 'cousin'], doc: 'Who goes first from here.' },
  rolls: { default: '', doc: 'The next die or spinner results, e.g. 4,3,2, then random.' },
  deck: { default: '', doc: 'Deal these cards in order, then shuffle the discards. Use a colour, blue2 or a picture like icecream.' },
  pack: { default: '', doc: 'The shuffled draw and discard piles for a game already underway.' },
  course: { default: '1', values: ['1', '2', '3', '4'], doc: 'Hungry Unicorns: which course pops out of the cake; 4 counts what everyone ate.' },
  play: { default: '', doc: 'The turn in hand, including any hops already counted off.' },
} as const

/** The game an unicorn is being picked for. */
const colorGame = (id: string): GameId => GAMES.find(g => g.id === id && g.setup === 'colors')?.id ?? 'unicorn'

export type TableParams = Partial<Record<keyof typeof TABLE_PARAMS, string>>
export function startTable(section: TableSection, param: (key: keyof typeof TABLE_PARAMS) => string) {
  const game = section === 'table' ? param('game') as GameId : section === 'colors' ? colorGame(param('game')) : section
  const params: TableParams = {}
  for (const key of Object.keys(TABLE_PARAMS) as (keyof typeof TABLE_PARAMS)[]) {
    const value = param(key)
    if (value !== TABLE_PARAMS[key].default) params[key] = value
  }
  return { section, game, vs: param('vs') as CousinId, piece: param('piece') as UnicornColor, local: param('players') === '2', params }
}
export type TableStart = ReturnType<typeof startTable>
