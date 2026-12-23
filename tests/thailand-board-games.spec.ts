import { expect, test } from '@playwright/test'
import { Feast, radius, rim, roll, type Event } from '../src/world/places/thailand/activities/hub/board-games/hungry/feast'
import { advance, begin, checkpoint, land, moveTo, otherCard, rematch, stops, swapCard, throwTurn } from '../src/world/places/thailand/activities/hub/board-games/rules/round'
import { makeDie, parseRolls, startTurns } from '../src/world/places/thailand/activities/hub/board-games/rules/turns'
import { UNICORN_END, unicornRoll } from '../src/world/places/thailand/activities/hub/board-games/rules/unicorn'
import { CHUTES, CHUTES_END, chutesRoll, LADDERS, square } from '../src/world/places/thailand/activities/hub/board-games/rules/chutes'
import { CANDY_FINISH, candyDraw, colorOf, destination, fullDeck, newDeck, parseDeck } from '../src/world/places/thailand/activities/hub/board-games/rules/candy'

// The rules of the games on the table in Kaylee's room (game-table.md in git history), without a page: Kaylee's Unicorn
// Dice Game exactly as she agreed to it.

test.describe("Kaylee's Unicorn Dice Game rules", () => {
  test('a 4 keeps the piece where it is and passes the turn, with no extra skipped turn later', () => {
    let s = startTurns(7, 9, 0)
    const rest = unicornRoll(s, 4)
    expect(rest.state.pos).toEqual([7, 9])
    expect(rest.state.turn).toBe(1)
    expect(rest.steps.map((x) => x.kind)).toEqual(['roll', 'rest', 'pass'])
    s = unicornRoll(rest.state, 3).state // the cousin moves 9 -> 12
    expect(s.pos).toEqual([7, 12])
    expect(s.turn).toBe(0) // straight back to Kaylee: her next turn is normal
    s = unicornRoll(s, 2).state
    expect(s.pos).toEqual([9, 12])
  })

  test('1, 2, 3, 5 and 6 move that many spaces', () => {
    for (const n of [1, 2, 3, 5, 6]) {
      const r = unicornRoll(startTurns(10, 0, 0), n)
      expect(r.state.pos[0]).toBe(10 + n)
      expect(r.steps).toContainEqual({ kind: 'move', who: 0, from: 10, to: 10 + n })
    }
  })

  test('reaching or passing 25 wins, clamped to the castle, and nobody moves after', () => {
    const exact = unicornRoll(startTurns(22, 0, 0), 3)
    expect(exact.state.pos[0]).toBe(UNICORN_END)
    expect(exact.state.winner).toBe(0)
    const over = unicornRoll(startTurns(22, 20, 0), 6)
    expect(over.state.pos[0]).toBe(UNICORN_END)
    expect(over.state.winner).toBe(0)
    expect(over.steps.at(-1)).toEqual({ kind: 'win', who: 0 })
    // A finished game ignores further rolls: one winner.
    const after = unicornRoll(over.state, 5)
    expect(after.state).toEqual(over.state)
    expect(after.steps).toEqual([])
    // The cousin can win too.
    const cousin = unicornRoll(startTurns(20, 23, 1), 2)
    expect(cousin.state.winner).toBe(1)
    expect(cousin.state.pos).toEqual([20, 25])
  })

  test('a 4 never wins and never moves, even near the castle', () => {
    const r = unicornRoll(startTurns(24, 0, 0), 4)
    expect(r.state.pos[0]).toBe(24)
    expect(r.state.winner).toBeNull()
  })

  test('a whole game always ends with exactly one winner, Kaylee first', () => {
    for (let g = 0; g < 300; g++) {
      const roll = makeDie()
      let s = startTurns()
      expect(s.turn).toBe(0)
      let turns = 0
      while (s.winner === null && turns < 500) {
        s = unicornRoll(s, roll()).state
        turns++
      }
      expect(s.winner).not.toBeNull()
      expect(s.pos.filter((p) => p >= UNICORN_END)).toHaveLength(1)
    }
  })

  test("the link's scripted rolls come first, in order, then fair rolls 1-6", () => {
    const roll = makeDie(parseRolls('4,3,x,9,2'), () => 0.99)
    expect([roll(), roll(), roll(), roll()]).toEqual([4, 3, 2, 6])
    const fair = makeDie([], Math.random)
    for (let i = 0; i < 200; i++) expect(fair()).toBeGreaterThanOrEqual(1)
  })
})

test.describe('Candy Land rules', () => {
  test('the path repeats six colors in order, and the deck has 28 cards: 24 color cards and four pictures', () => {
    expect([1, 2, 3, 4, 5, 6, 7, 36].map(colorOf)).toEqual(['pink', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'purple'])
    const deck = fullDeck()
    expect(deck).toHaveLength(28)
    for (const c of ['pink', 'orange', 'yellow', 'green', 'blue', 'purple']) {
      expect(deck.filter((d) => d.color === c && !d.double && !d.landmark)).toHaveLength(3)
      expect(deck.filter((d) => d.color === c && d.double)).toHaveLength(1)
    }
  })

  test('picture cards move both ways, stay at their own landmark, and survive reshuffling', () => {
    for (const [token, target] of [['gumdrop', 6], ['lollipop', 23], ['icecream', 30], ['chocolate', 14]] as const) {
      const card = parseDeck(token)[0]
      expect(destination(0, card)).toBe(target)
      expect(destination(36, card)).toBe(target)
      expect(destination(target, card)).toBe(target)
      const r = candyDraw(startTurns(36, 0), newDeck([card]))
      expect(r.steps).toContainEqual({ kind: 'move', who: 0, from: 36, to: target })
      expect(r.state.winner).toBeNull()
      const next = candyDraw(r.state, r.deck)
      expect(next.card).toEqual(card)
      expect(next.state.pos).toEqual([target, target])
    }
    expect(parseDeck('gumdrop,invalid,icecream').map(c => c.landmark)).toEqual(['gumdrop', 'icecream'])
  })

  test('one color goes to the next space of it, two to the second, from the start too', () => {
    expect(destination(10, { color: 'green', double: false })).toBe(16)
    expect(destination(10, { color: 'blue', double: true })).toBe(17)
    expect(destination(0, { color: 'pink', double: false })).toBe(1)
    expect(destination(0, { color: 'pink', double: true })).toBe(7)
    // The same color as the space it's on: the next one along, never staying put.
    expect(destination(4, { color: 'green', double: false })).toBe(10)
  })

  test('too few of the color left goes all the way to the finish, and that wins', () => {
    expect(destination(31, { color: 'orange', double: true })).toBe(CANDY_FINISH)
    expect(destination(35, { color: 'pink', double: false })).toBe(CANDY_FINISH)
    const r = candyDraw(startTurns(31, 28, 0), newDeck(parseDeck('orange2')))
    expect(r.state.pos[0]).toBe(CANDY_FINISH)
    expect(r.state.winner).toBe(0)
    expect(r.steps.map((x) => x.kind)).toEqual(['draw', 'move', 'win'])
    expect(candyDraw(r.state, r.deck).steps).toEqual([])
  })

  test('turns alternate, and a deck that runs out shuffles its discards back in', () => {
    let s = startTurns(4, 4, 0)
    let deck = newDeck(parseDeck('pink,yellow'))
    let r = candyDraw(s, deck)
    expect(r.state.pos).toEqual([7, 4])
    expect(r.state.turn).toBe(1)
    r = candyDraw(r.state, r.deck)
    expect(r.state.pos).toEqual([7, 9])
    expect(r.deck).toEqual({ draw: [], discard: [{ color: 'pink', double: false }, { color: 'yellow', double: false }] })
    r = candyDraw(r.state, r.deck, () => 0)
    expect(r.steps[0]).toEqual({ kind: 'reshuffle' })
    expect(r.deck.draw.length + r.deck.discard.length).toBe(2)
    expect(r.deck.discard).toHaveLength(1)
    // A whole game with a real deck always ends with one winner, the cards never lost.
    for (let g = 0; g < 200; g++) {
      s = startTurns()
      deck = newDeck()
      let n = 0
      while (s.winner === null && n++ < 400) {
        const m = candyDraw(s, deck)
        s = m.state
        deck = m.deck
        expect(deck.draw.length + deck.discard.length).toBe(28)
      }
      expect(s.winner).not.toBeNull()
    }
  })
})

test.describe('Chutes and Ladders rules', () => {
  test('the 6 by 6 board is numbered like a snake', () => {
    expect([1, 6, 7, 12, 13, 18, 31, 36].map(square)).toEqual([
      { row: 0, col: 0 },
      { row: 0, col: 5 },
      { row: 1, col: 5 },
      { row: 1, col: 0 },
      { row: 2, col: 0 },
      { row: 2, col: 5 },
      { row: 5, col: 5 },
      { row: 5, col: 0 },
    ])
    // Every square once.
    const seen = new Set(Array.from({ length: 36 }, (_, i) => { const q = square(i + 1); return q.row * 6 + q.col }))
    expect(seen.size).toBe(36)
  })

  test('ladders go up and slides go down, no two share an end, and the ladders run straight up a column', () => {
    const ends = [...Object.entries(LADDERS), ...Object.entries(CHUTES)].flatMap(([a, b]) => [+a, +b])
    expect(new Set(ends).size).toBe(ends.length)
    for (const [a, b] of Object.entries(LADDERS)) {
      expect(b).toBeGreaterThan(+a)
      expect(square(b).col).toBe(square(+a).col)
    }
    for (const [a, b] of Object.entries(CHUTES)) expect(b).toBeLessThan(+a)
    expect(ends).not.toContain(CHUTES_END)
  })

  test('landing on a ladder climbs, on a slide slides, and only once', () => {
    let r = chutesRoll(startTurns(0, 0, 0), 2)
    expect(r.state.pos[0]).toBe(14)
    expect(r.steps.map((x) => x.kind)).toEqual(['roll', 'move', 'ladder', 'pass'])
    r = chutesRoll(startTurns(31, 25, 0), 2)
    expect(r.state.pos[0]).toBe(22)
    expect(r.steps).toContainEqual({ kind: 'chute', who: 0, from: 33, to: 22 })
    // The cousin climbs too.
    r = chutesRoll(startTurns(10, 12, 1), 6)
    expect(r.state.pos).toEqual([10, 30])
    // Passing over a ladder or slide does nothing: only the landing space counts.
    r = chutesRoll(startTurns(13, 0, 0), 3)
    expect(r.state.pos[0]).toBe(16)
    // No chaining: a ladder top (14) next to a slide top (15) is never followed on.
    expect(chutesRoll(startTurns(12, 0, 0), 2).state.pos[0]).toBe(14)
  })

  test('reach or pass 36 to win, clamped, one winner', () => {
    const r = chutesRoll(startTurns(33, 30, 0), 5)
    expect(r.state.pos[0]).toBe(CHUTES_END)
    expect(r.state.winner).toBe(0)
    expect(chutesRoll(r.state, 3).steps).toEqual([])
    for (let g = 0; g < 200; g++) {
      const roll = makeDie()
      let s = startTurns()
      let n = 0
      while (s.winner === null && n++ < 2000) s = chutesRoll(s, roll()).state
      expect(s.winner).not.toBeNull()
      expect(s.pos.filter((p) => p >= CHUTES_END)).toHaveLength(1)
    }
  })
})

test.describe('Playing a turn by hand', () => {
  test('a throw buys hops, only landing commits them, a second tap can queue more', () => {
    const start = begin('unicorn', true, { rolls:'5,4,3' })
    const airborne = throwTurn(start)
    const ready = advance(airborne)
    expect(throwTurn(airborne)).toBe(airborne)
    expect(moveTo(ready, 6)).toBe(ready)
    expect(ready.pos).toEqual([0,0])
    expect(stops(ready)).toEqual([1,2,3,4,5])
    const takeoff = moveTo(ready, 1)
    expect(takeoff.pos).toEqual([0,0])
    const queued = land(moveTo(takeoff, 3))
    expect(queued.pos).toEqual([1,0])
    expect(queued.phase).toBe('moving')
    const resumed = begin('unicorn', true, checkpoint(queued))
    expect(resumed.rolls).toEqual([4,3])
    expect(stops(resumed)).toEqual([2,3,4,5])
    const other = advance(land(moveTo(resumed,5),true))
    expect(other.pos).toEqual([5,0])
    expect(other.turn).toBe(1)
    expect(other.phase).toBe('awaiting')
    const nap = advance(throwTurn(other))
    expect(nap.phase).toBe('rest')
    expect(advance(advance(nap)).turn).toBe(0)
    expect(start.rolls).toEqual([5,4,3])
  })

  test('a ride needs its own move and can be resumed without a second spin', () => {
    const spin = advance(throwTurn(begin('chutes',false,{ me:'31', rolls:'2,6' })))
    const slide = land(moveTo(spin,33),true)
    expect(slide.phase).toBe('ride')
    expect(stops(slide)).toEqual([22])
    const resumed = begin('chutes',false,checkpoint(slide))
    expect(moveTo(resumed,36)).toBe(resumed)
    const arrived = land(moveTo(resumed,22))
    expect(arrived.pos).toEqual([22,0])
    expect(advance(arrived).phase).toBe('cousin')
    expect(begin('chutes',false,checkpoint(arrived)).phase).toBe('cousin')
    expect(begin('chutes',false,{ play:'31.8' }).phase).toBe('awaiting')
  })

  test('swapping puts the first card back for the other player and survives a refresh', () => {
    const first = advance(throwTurn(begin('candy',true,{ me:'7',them:'7',pack:'mix~blue2,icecream,green~pink' })))
    expect(stops(first)).toEqual([11,17])
    expect(otherCard(first)?.landmark).toBe('icecream')
    const swapped = swapCard(first)
    const restored = begin('candy',true,checkpoint(swapped))
    expect(stops(restored)).toEqual([30])
    expect(restored.deck).toEqual(swapped.deck)
    expect(restored.hand?.second).toBe(true)
    expect(swapCard(restored)).toEqual(first)
    const next = advance(land(moveTo(restored,30)))
    const second = advance(throwTurn(next))
    expect(stops(second)).toEqual([11,17])
    const half = land(moveTo(second,11),true)
    expect(swapCard(half)).toBe(half)
    expect(stops(begin('candy',true,checkpoint(half)))).toEqual([17])
    expect(land(moveTo(half,17),true).pos).toEqual([30,17])
  })

  test('after a solo loss she can start on the first ladder, shared rematches stay even', () => {
    const lost = begin('chutes', false, { them:'36' })
    const again = begin('chutes', false, rematch(lost))
    expect(again.phase).toBe('ride')
    expect(stops(again)).toEqual([14])
    const next = advance(land(moveTo(again,14),true))
    expect(next.pos).toEqual([14,0])
    expect(next.phase).toBe('cousin')
    expect(next.rolls).toEqual([])
    expect(rematch(begin('chutes', true, { them:'36' }))).toEqual({})
    expect(rematch(begin('chutes', false, { me:'36' }))).toEqual({})
    expect(rematch(begin('unicorn', false, { them:'25' }))).toEqual({ me:'3' })
  })

  test('scripted cards stay in order, even through a reshuffle or a picture where you already stand', () => {
    const drawn = advance(throwTurn(begin('candy',false,{ me:'6',deck:'gumdrop' })))
    expect(otherCard(drawn)).toBeUndefined()
    const resumed = begin('candy',false,checkpoint(drawn))
    expect(stops(resumed)).toEqual([6])
    const other = advance(land(moveTo(resumed,6)))
    expect(other.phase).toBe('cousin')
    const next = advance(throwTurn(other))
    expect(stops(next)).toEqual([6])
    expect(next.deck).toEqual(drawn.deck)
  })
})

test.describe('Hungry Unicorns', () => {
  const feel = { stroke: 0.5, speed: 156, width: 63, wait: 1 }

  test('the cousin waits for the first bite and stops when the player takes a break', () => {
    const game = new Feast({}, false, feel, () => 0)
    const bites: number[] = []
    const listen = (e: Event) => { if (e.kind === 'chomp') bites.push(e.who) }
    game.step(5, listen)
    expect(bites).toEqual([])
    game.press(0)
    game.step(3, listen)
    expect(bites).toContain(1)
    bites.length = 0
    game.step(5, listen)
    expect(bites).toEqual([])
    game.press(0)
    game.step(2, listen)
    expect(bites).toContain(1)
  })

  test('two players can bite at once, and a contested star scores twice for only one side', () => {
    const game = new Feast({ feast: '3', left: '1', stars: '1' }, true, { ...feel, speed: 0 })
    game.press(0)
    game.press(1)
    const events: Event[] = []
    game.step(2, e => events.push(e))
    expect(events.filter(e => e.kind === 'chomp')).toHaveLength(2)
    expect(events.filter(e => e.kind === 'catch')).toHaveLength(1)
    expect(game.score).toEqual([2, 0])
    expect(new Feast(game.checkpoint, true, feel).phase).toBe('finished')
  })

  test('a link keeps the points and remaining stars, and the second player gets no automatic turns', () => {
    const game = new Feast({ feast: '3', left: '2', stars: '1', me: '9', them: '8' }, true, { ...feel, speed: 0 }, () => 0)
    game.press(0)
    game.step(3, () => {})
    expect(game.checkpoint).toEqual({ feast: '3', left: '1', stars: '1', me: '10', them: '8' })
    const resumed = new Feast(game.checkpoint, true, { ...feel, speed: 0 })
    resumed.press(1)
    resumed.step(2, () => {})
    expect(resumed.score).toEqual([10, 10])
  })

  test('holding through three servings counts each sweet once and finishes only once', () => {
    const game = new Feast({}, false, feel, () => 0.25)
    const events: string[] = []
    game.press(0, true)
    game.step(120, e => events.push(e.kind))
    game.press(0)
    game.step(2, e => events.push(e.kind))
    expect(events.filter(k => k === 'catch')).toHaveLength(30)
    expect(events.filter(k => k === 'pour' || k === 'finish')).toEqual(['pour', 'pour', 'finish'])
    expect(game.score[0] + game.score[1]).toBe(33)
    expect(game.phase).toBe('finished')
  })

  test('sweets bounce off one another and stay inside the rim', () => {
    const a = { id: 0, x: 500 - radius, y: 300, vx: 1, vy: 0, star: false }
    const b = { ...a, id: 1, x: 500 + radius, vx: -1 }
    roll([a, b], 1)
    expect([a.vx, b.vx]).toEqual([-1, 1])
    expect(b.x - a.x).toBe(2 * radius)
    b.x = 500 + rim.x - radius
    roll([b], 1)
    expect(b.x).toBeCloseTo(500 + rim.x - radius)
    expect(b.vx).toBeCloseTo(-1)
  })
})
