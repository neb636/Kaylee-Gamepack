import { expect, test } from '@playwright/test'
import { advance, begin, checkpoint, cousinSwaps, land, moveTo, otherCard, position, rematch, stops, swapCard, throwTurn } from '../src/world/places/thailand/activities/hub/board-games/rules/round'
import { nextEase } from '../src/world/places/thailand/activities/hub/board-games/rules/ease'
import { makeDie, parseRolls, startTurns } from '../src/world/places/thailand/activities/hub/board-games/rules/turns'
import { UNICORN_END, unicornRoll } from '../src/world/places/thailand/activities/hub/board-games/rules/unicorn'
import { CHUTES, CHUTES_END, chutesRoll, LADDERS, square } from '../src/world/places/thailand/activities/hub/board-games/rules/chutes'
import { bites, chomp, reaches, SEATS, setPlate, tick, winners, type Plate } from '../src/world/places/thailand/activities/hub/board-games/rules/hungry'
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

test.describe('How hard the cousins try', () => {
  const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const random = seeded(7)
  /** Her wins out of `n` Sundae Trails: `smart` is how often she takes the card that goes further (else either one). */
  const trails = (n: number, smart: number, ease = 0) => {
    let wins = 0
    for (let g = 0; g < n; g++) {
      let s = begin('candy', false, {}, random)
      for (let i = 0; s.phase !== 'finished' && i < 2000; i++) {
        if (s.phase === 'awaiting' || s.phase === 'cousin') s = throwTurn(s, random)
        else if (s.phase === 'placing') {
          const alt = otherCard(s)
          const swap = s.turn ? cousinSwaps(s, ease, random) : !!alt && (random() < smart ? destination(position(s), alt) > s.hand!.to : random() < 0.5)
          if (swap) s = swapCard(s)
          s = land(moveTo(s, stops(s).at(-1)!), true)
        } else s = advance(s)
      }
      expect(s.phase).toBe('finished')
      wins += s.turn ? 0 : 1
    }
    return wins / n
  }

  test('Sundae Trail is a race: the best chooser can lose, one who picks any card still wins about half, more after losses', () => {
    const best = trails(1000, 1)
    expect(best).toBeGreaterThan(0.72)
    expect(best).toBeLessThan(0.92)
    expect(trails(1000, 0)).toBeGreaterThan(0.45)
    expect(trails(1000, 0, 2)).toBeGreaterThan(trails(1000, 0, -2))
  })

  test('a cousin changes cards once at most, never hers, and never a card from a link', () => {
    const always = () => 0
    const s = advance(throwTurn(begin('candy', false, { me: '20', them: '7', turn: 'cousin', pack: 'mix~green,icecream,blue~pink' })))
    expect(otherCard(s)?.landmark).toBe('icecream')
    expect(cousinSwaps(s, 0, always)).toBe(true)
    const swapped = swapCard(s)
    expect(stops(swapped).at(-1)).toBe(30)
    expect(cousinSwaps(swapped, 0, always)).toBe(false)
    expect(cousinSwaps(advance(throwTurn(begin('candy', false, { pack: 'mix~green,icecream~pink' }))), 0, always)).toBe(false)
    expect(cousinSwaps(advance(throwTurn(begin('candy', false, { turn: 'cousin', deck: 'green,icecream' }))), 0, always)).toBe(false)
  })

  test('one loss is enough to ease off, however many wins came before', () => {
    expect([0, -1, -2].map((e) => nextEase(e, true))).toEqual([-1, -2, -2])
    expect([-2, 0, 1, 3].map((e) => nextEase(e, false))).toEqual([1, 1, 2, 3])
  })
})

test.describe('Hungry Unicorns rules', () => {
  const seeded = (seed: number) => () => (seed = (seed * 16807) % 2147483647) / 2147483647
  const run = (p: Plate, secs: number, each?: () => void) => {
    for (let i = 0; i < secs * 120 && p.phase !== 'done'; i++) {
      tick(p, 1 / 120)
      each?.()
    }
  }
  /** A small child: a tap every `every` seconds at a treat she can see, off the mark almost half the time. */
  const play = (every: number, seed: number, ease = 0) => {
    const random = seeded(seed)
    const p = setPlate({ random, ease })
    let next = 1.5, t = 0
    run(p, 300, () => {
      t += 1 / 120
      if (t < next) return
      next = t + every * (0.7 + random() * 0.6)
      const seen = p.treats.filter((x) => x.y > -0.15)
      const at = seen[Math.floor(random() * seen.length)]
      const off = random() < 0.55 ? 0 : 0.35, a = random() * 6.28
      if (at) chomp(p, 0, { x: at.x + Math.cos(a) * off, y: at.y + Math.sin(a) * off })
    })
    return { p, t }
  }

  test('every bite on the menu ends in exactly one tower, over three courses', () => {
    const { p } = play(1.1, 11)
    expect(p.phase).toBe('done')
    expect(p.scores.reduce((a, b) => a + b)).toBe(bites(1) + bites(2) + bites(3))
    for (const s of SEATS) expect(p.eaten[s]).toHaveLength(p.scores[s])
    expect(p.eaten.flat()).not.toContain('bubble')
  })

  test('a close race at any speed: she wins most rounds, loses some, and does better after a loss', () => {
    const rounds = (every: number, ease: number) => Array.from({ length: 40 }, (_, i) => play(every, i * 77 + 1, ease).p.scores)
    const wins = (all: number[][]) => all.filter((s) => winners(s).includes(0)).length
    const steady = rounds(1.1, 0), slow = rounds(1.8, 0)
    expect(wins(steady)).toBeGreaterThanOrEqual(28)
    expect(wins(slow)).toBeGreaterThanOrEqual(24)
    // After a couple of wins the cousins are wide awake, so she can lose one.
    expect(wins(rounds(1.1, -2))).toBeLessThanOrEqual(35)
    // And it's close: a few bites, never twice as many.
    const ahead = steady.reduce((n, s) => n + s[0] - Math.max(...s.slice(1)), 0) / steady.length
    expect(ahead).toBeLessThan(7)
    expect(wins(rounds(2.4, 2))).toBeGreaterThanOrEqual(30)
  })

  test('the cousins wait while she is away, so an iPad put down never plays the round without her', () => {
    const p = setPlate({ random: seeded(3) })
    run(p, 60)
    expect(p.phase).toBe('playing')
    expect(p.scores.reduce((a, b) => a + b)).toBeLessThan(14)
  })

  test('a treat under her finger is caught, one across the plate is out of reach', () => {
    const p = setPlate({ random: seeded(5) })
    p.waiting = []
    p.treats = [{ id: 1, kind: 'donut', x: 0.3, y: 0.4, z: 0, vx: 0, vy: 0, vz: 0, spin: 0 }]
    chomp(p, 0, { x: 0.32, y: 0.38 })
    run(p, 0.3)
    expect(p.scores[0]).toBe(1)
    expect(p.treats.map((t) => t.kind)).toEqual(['bite'])
    expect(reaches(0, 0, -0.7)).toBe(false)
    expect(reaches(1, 0, -0.7)).toBe(true)
  })

  test('a link to the count keeps all four towers, so a side unicorn that won still wins', () => {
    const p = setPlate({ course: 4, me: 19, them: 18, left: 14, right: 25 })
    expect(p.scores).toEqual([19, 18, 14, 25])
    expect(winners(p.scores)).toEqual([3])
  })

  test('level towers share the crown', () => {
    expect(winners([9, 9, 3, 1])).toEqual([0, 1])
    expect(winners([2, 5, 3, 1])).toEqual([1])
  })
})
