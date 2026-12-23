// Where each game ends, what she picks next and how long that takes: three events (docs/play-data.md), judged by how
// soon the next game starts. home/plays.ts feeds it her diary and sends what it says; a game's end screen calls
// `ends.finished()`, `ends.again()` and `ends.video()`. No imports, so scripts/game-ends.test.mjs runs it as it is.

/** How she came to a game: its card on the home screen, a map (or a door, a pin, a table), or a link. */
export type Via = 'card' | 'map' | 'link'
/** `put down`: the screen went dark or she switched apps. `left`: another way out (the game's own button, Back). */
export type How = 'finished' | 'top-left' | 'put down' | 'left'
export type Choice = 'again' | 'next' | 'home' | 'map' | 'video'

export type EndEvent =
  | { event: 'world_game_ended'; game: string; via: Via; how: How; seconds: number; resumed?: true }
  | { event: 'world_end_choice'; game: string; choice: Choice; seconds: number }
  | { event: 'world_next_play'; game: string; after: string; via: Via; seconds: number }

interface Playing {
  game: string
  /** `<place>/<activity>`: a link inside it isn't leaving. */
  where: string
  via: Via
  at: number
  resumed?: true
}

interface Over {
  game: string
  where: string
  via: Via
  /** When it ended (null: she put the iPad down since, so the time to the next game says nothing). */
  at: number | null
  /** An end screen is up and she hasn't picked yet. */
  asking: boolean
  /** Still on the game's own end screen. */
  staying: boolean
  watched?: boolean
}

/** A game takes up to this long to close after the top-left button (the boat trip's boarding pass). */
const TOP_LEFT_MS = 3000

export class GameEnds {
  private playing: Playing | null = null
  private over: Over | null = null
  private asleep: Playing | null = null
  private arriving: Via = 'link'
  private topLeftAt = -Infinity

  send: (e: EndEvent) => void
  private readonly now: () => number

  constructor(send: (e: EndEvent) => void = () => {}, now: () => number = () => performance.now()) {
    this.send = send
    this.now = now
  }

  /** A card was tapped on the home screen. */
  card() {
    this.arriving = 'card'
  }

  /** A game's section began (the same game's next section changes nothing). */
  start(game: string, where: string) {
    if (this.playing?.game === game) return
    if (this.over?.staying && this.over.game === game) return
    const back = this.asleep?.game === game ? this.asleep : null
    this.asleep = null
    this.close()
    if (!back) this.next(game, this.arriving)
    this.over = null
    this.playing = { game, where, via: back?.via ?? this.arriving, at: this.now(), ...(back ? { resumed: true as const } : {}) }
    this.arriving = 'map'
  }

  /** Something that isn't a game: a trip's map, a hall, the house. */
  elsewhere() {
    this.asleep = null
    this.arriving = 'map'
    this.close()
    this.choose('map')
    if (this.over) this.over.staying = false
  }

  /** The page's link changed (`path`: after `#/world/`, empty for the home screen). */
  went(path: string) {
    const inside = (where: string) => path === where || path.startsWith(`${where}/`)
    if (this.playing && !inside(this.playing.where)) this.close()
    if (this.over && !inside(this.over.where)) {
      this.choose(path ? 'map' : 'home')
      this.over.staying = false
    }
    if (!path || this.arriving === 'link') this.arriving = 'map'
  }

  /** The game is won or done. `asks`: an end screen waits for her pick (not when the story just carries on). */
  finished({ asks = true } = {}) {
    if (this.playing) this.end('finished', asks)
  }

  /** "Again" on the end screen. */
  again() {
    const over = this.over
    if (!over?.staying) return
    this.choose('again')
    this.next(over.game, over.via)
    this.playing = { game: over.game, where: over.where, via: over.via, at: this.now() }
    this.over = null
  }

  /** She played the video on the end screen (what she picks after it still counts). */
  video() {
    if (!this.over?.staying || !this.over.asking || this.over.watched) return
    this.over.watched = true
    this.choice('video')
  }

  /** The top-left button was pressed. */
  topLeft() {
    this.topLeftAt = this.now()
  }

  /** The screen went dark, or she switched apps. */
  putDown() {
    if (this.playing) {
      this.asleep = this.playing
      this.end('put down', false)
      this.over = null
    } else if (this.over) this.over.at = null
  }

  private close() {
    if (!this.playing) return
    this.end(this.now() - this.topLeftAt < TOP_LEFT_MS ? 'top-left' : 'left', false)
    this.over!.staying = false
  }

  private end(how: How, asking: boolean) {
    const { game, where, via, at, resumed } = this.playing!
    this.playing = null
    this.topLeftAt = -Infinity
    this.over = { game, where, via, at: this.now(), asking, staying: true }
    this.send({ event: 'world_game_ended', game, via, how, seconds: this.since(at), ...(resumed ? { resumed } : {}) })
  }

  /** Her pick on the end screen, once. */
  private choose(choice: Choice) {
    if (!this.over?.asking) return
    this.choice(choice)
    this.over.asking = false
  }

  private choice(choice: Choice) {
    const { game, at } = this.over!
    if (at !== null) this.send({ event: 'world_end_choice', game, choice, seconds: this.since(at) })
  }

  private next(game: string, via: Via) {
    this.choose('next')
    if (this.over && this.over.at !== null) this.send({ event: 'world_next_play', game, after: this.over.game, via, seconds: this.since(this.over.at) })
  }

  private since(at: number) {
    return Math.round((this.now() - at) / 100) / 10
  }
}

export const ends = new GameEnds()
