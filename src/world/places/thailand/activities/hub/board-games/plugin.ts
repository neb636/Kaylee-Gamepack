// The house owns walking, sitting, leaving and the cut to the tabletop. A game's React
// component owns its own clock, input and rules. Even a simultaneous game can sit here.
import { ends } from '../../../../../ends'
import { Timers, sounds, type Line } from '../../../../../../sdk'
import { L } from '../../../lines'
import { sfx } from '../../../sfx'
import { formatLook } from '../../../characters/style'
import type { House, HousePlugin } from '../house'
import { DIM, GAME_SEAT } from '../layout'
import { kayleeFace, original } from './faces'
import { GAMES, type CousinId, type GameId, type TableParams, type TableStart, type UnicornColor } from './list'
import { fx } from './sounds'

export interface Progress {
  phase: string
  hint: Line | null
  params: TableParams
  qa?: Record<string, unknown>
}
export interface TableView extends TableStart {
  open: boolean
  curtain: boolean
  round: number
  portrait: string
  progress: Progress
}

export interface TableEvents {
  onView(v: TableView): void
  clear(): void
  say(line: Line): void
}

const told = new Set<string>()
const FADE = 290
export const fadeSeconds = FADE / 1000
const closed: Progress = { phase: 'off', hint: null, params: {} }

export class TablePlugin implements HousePlugin {
  private house!: House
  private wantSeat = false
  private seated: CousinId | null = null
  private outfit = ''
  private timers = new Timers()
  private view: TableView
  private dead = false
  readonly games = GAMES

  constructor(private events: TableEvents, start?: TableStart) {
    this.view = {
      game: this.games[0].id, section: 'table', piece: 'pink', vs: 'bb', local: false, params: {},
      open: !!start, curtain: false, round: 0, portrait: original, progress: closed, ...start,
    }
  }

  attach(house: House) {
    this.house = house
    if (this.view.open) this.enter(this.view.section, this.view.params)
  }

  private publish(change: Partial<TableView>) {
    if (this.dead) return
    this.view = { ...this.view, ...change }
    this.events.onView(this.view)
  }

  private changeSeat(c: CousinId | null) {
    if (this.seated === c) return
    if (this.seated) {
      this.house.placeFamily(this.seated, null)
      this.house.family.get(this.seated)?.pickPhoneUp()
    }
    if (c) {
      this.house.placeFamily(c, GAME_SEAT)
      this.house.family.get(c)?.putPhoneDown()
    }
    this.seated = c
  }

  // Unmount a previous round and its timers before a fresh box can accept input.
  private enter(section: TableView['section'], params: TableParams = {}) {
    this.events.clear()
    const picking = section === 'table' || section === 'colors'
    this.changeSeat(picking ? null : this.view.vs)
    const hint = section === 'colors' ? L.games.color : L.games.pick
    this.publish({
      open: true, section, params, round: this.view.round + 1,
      progress: picking ? { phase: 'picking', hint, params: {} } : { phase: 'starting', hint: null, params },
    })
  }

  chooseGame(game: GameId) {
    if (this.view.section !== 'table' || !this.games.some(g => g.id === game)) return
    if (game === this.view.game) return this.play()
    fx.box()
    this.publish({ game })
  }

  chooseCousin(vs: CousinId) {
    fx.lift()
    this.publish({ vs })
    this.say(L.games.cousins[vs].sit)
  }

  togglePlayers() {
    fx.land()
    this.publish({ local: !this.view.local })
    this.say(L.games.players[this.view.local ? 1 : 0])
  }

  choosePiece(piece: UnicornColor) {
    fx.lift()
    this.publish({ piece })
    this.play()
  }

  play() {
    if (!this.view.open || this.view.curtain) return
    const box = this.games.find(g => g.id === this.view.game)
    if (!box) return
    // (After a win, any box off the shelf is another go at the table.)
    ends.again()
    fx.box()
    this.enter(this.view.section === 'table' && box.setup ? box.setup : box.id)
  }

  again(params?: TableParams) {
    if (!this.view.open || this.view.curtain) return
    ends.again()
    this.enter(this.view.game, params)
  }

  shelf() {
    if (this.view.open && !this.view.curtain) this.enter('table')
  }

  // Only the active game can write its checkpoint to the address bar.
  report(round: number, progress: Progress) {
    if (!this.view.open || round !== this.view.round || this.view.curtain) return
    // A quick final bite can finish while the opening prompt is still up.
    if (progress.phase === 'finished' && this.view.progress.hint) this.events.clear()
    this.publish({ progress })
  }

  say(line: Line, once?: string) {
    if (this.dead || !this.view.open || this.view.curtain || (once && told.has(once))) return
    if (once) told.add(once)
    this.events.say(line)
  }

  private cut(change: () => void) {
    this.publish({ curtain: true })
    sfx.whoosh(0.5)
    this.timers.later(() => {
      change()
      this.publish({ curtain: false })
    }, FADE + 30)
  }

  leave() {
    if (!this.view.open || this.view.curtain) return
    this.events.clear()
    this.cut(() => {
      const bye = this.seated && L.games.cousins[this.seated].bye
      this.changeSeat(null)
      this.publish({ open: false, progress: closed, section: 'table', params: {} })
      this.house.walkTo([1.15, DIM.gameTable.z], undefined, false)
      if (bye) this.events.say(bye)
    })
  }

  tap(_x: number, _y: number, id?: string) {
    if (this.view.open || this.view.curtain) return true
    this.wantSeat = id === 'game-table'
    if (id !== 'unicorn-bag') return false
    this.house.pokeThing(id)
    sounds.sparkle()
    return true
  }

  update() {
    if (!this.wantSeat || this.view.curtain) return
    const k = this.house.kaylee
    if (k.walking) return
    this.wantSeat = false
    if (k.pose === 'sit' && Math.hypot(k.position.x - DIM.gameTable.me.x, k.position.z - DIM.gameTable.z) < 0.1) {
      this.cut(() => this.enter('table'))
    }
  }

  // A wardrobe change is the only time the existing rig needs a new photo. Take it
  // after the renderer has finished building the house, even on direct game links.
  portrait() {
    const outfit = formatLook(this.house.kaylee.myLook)
    if (outfit === this.outfit) return
    this.outfit = outfit
    this.publish({ portrait: outfit ? kayleeFace(this.house) : original })
  }

  pointerDown() { return this.view.open || this.view.curtain }
  pointerMove() { return this.pointerDown() }
  hides() { return this.pointerDown() }
  get busy() { return this.wantSeat || this.view.curtain }
  dispose() {
    this.dead = true
    this.timers.dispose()
  }

  qa() {
    const v = this.view
    return { table: {
      open: v.open, stage: v.open, curtain: v.curtain, picking: v.progress.phase === 'picking',
      step: v.section === 'colors' ? 'color' : 'game', game: v.game, vs: v.vs, piece: v.piece,
      seated: this.seated, players: v.local ? 2 : 1, phase: v.progress.phase, token: v.round, ...v.progress.qa,
    } }
  }
}

export function tableState(v: TableView): TableParams {
  return {
    vs: v.vs, players: v.local ? '2' : '1', ...(v.section === 'table' ? { game: v.game } : {}),
    ...(v.game === 'unicorn' ? { piece: v.piece } : {}), ...v.progress.params,
  }
}
