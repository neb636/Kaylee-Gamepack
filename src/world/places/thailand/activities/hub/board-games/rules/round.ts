// Interactive races. A throw buys a legal path, not a change of position. A piece
// can pause after any hop. Only landing it commits that hop. The two players use
// the same rules, whether the second one is a cousin or another pair of hands.
import type { TableParams } from '../list'
import { candyDraw, CANDY_FINISH, cardToken, colorOf, destination, newDeck, parseCard, parseDeck, type Card, type Deck } from './candy'
import { CHUTES_END, chutesRoll } from './chutes'
import { clampPos, makeDie, other, parseRolls, startTurns, type Step, type Who } from './turns'
import { UNICORN_END, unicornRoll } from './unicorn'

export const FINISH = { unicorn: UNICORN_END, candy: CANDY_FINISH, chutes: CHUTES_END }
export type RaceId = keyof typeof FINISH
export type Phase = 'awaiting' | 'cousin' | 'rolling' | 'placing' | 'moving' | 'ride' | 'riding' | 'rest' | 'passing' | 'finished'
export type Ride = Extract<Step, { kind: 'ladder' | 'chute' }>

interface Hand {
  from: number
  to: number
  n: number
  card?: Card
  second?: boolean
  ride?: Ride
  nap?: boolean
}
export interface Round {
  id: RaceId
  local: boolean
  pos: [number, number]
  turn: Who
  phase: Phase
  hand?: Hand
  // End of the current string of hops. Taps can queue another hop on the way.
  aim: number
  rolls: number[]
  deck: Deck
  fixed: boolean
  turns: number
}

export const human = (s: Round) => s.turn === 0 || s.local
const ready = (s: Round) => human(s) ? 'awaiting' : 'cousin'
export const position = (s: Round) => s.pos[s.turn]

// A visible bonus only after a solo loss. At the pool she gets to climb the
// first ladder. Neither player has any throws or cards set up for them.
export function rematch(s: Round): TableParams {
  if (s.phase !== 'finished' || human(s)) return {}
  return s.id === 'chutes' ? { me: '2', play: '0.2' } : { me: '3' }
}

export function otherCard(s: Round) {
  // Only real, unscripted deals offer a choice. The unchosen card stays on top
  // for the next player. Everyone chooses, or whoever does wins every game.
  const alt = s.deck.draw[0]
  if (!alt || !s.hand?.card || s.fixed || s.phase !== 'placing' || s.hand.from !== position(s)) return
  if (cardToken(s.hand.card) !== cardToken(alt)) return alt
}

function plan(id: RaceId, from: number, n: number, card?: Card): Hand {
  if (card) return { from, to: destination(from, card), n: 0, card }
  const { steps } = (id === 'unicorn' ? unicornRoll : chutesRoll)(startTurns(from), n)
  const move = steps.find(a => a.kind === 'move')
  const ride = steps.find((a): a is Ride => a.kind === 'ladder' || a.kind === 'chute')
  return { from, to: move?.to ?? from, n, ride, nap: !move }
}

export function begin(id: RaceId, local: boolean, p: TableParams = {}, random = Math.random): Round {
  const end = FINISH[id]
  const pos: [number, number] = [clampPos(p.me ?? '', end), clampPos(p.them ?? '', end)]
  const scripted = parseDeck(p.deck ?? '')
  const [mode, draw, discard] = (p.pack ?? '').split('~')
  const saved = { draw: parseDeck(draw ?? ''), discard: parseDeck(discard ?? '') }
  const resume = !scripted.length && (mode === 'fixed' || mode === 'mix') && !!(saved.draw.length + saved.discard.length)
  const s: Round = {
    id, local, pos, turn: p.turn === 'cousin' ? 1 : 0, turns: 0, aim: 0, phase: 'awaiting',
    rolls: id === 'candy' ? [] : parseRolls(p.rolls ?? ''),
    deck: id !== 'candy' ? { draw: [], discard: [] } : resume ? saved : newDeck(scripted, random),
    fixed: !!scripted.length || (resume && mode === 'fixed'),
  }
  if (pos.includes(end)) return { ...s, phase: 'finished', turn: pos[0] === end ? 0 : 1 }
  s.phase = ready(s)
  if (!p.play) return s
  // Rebuild the pending path from the rules. Never accept a destination from a URL.
  const [start, token, slot] = p.play.split('.')
  const from = Number(start)
  const card = id === 'candy' ? parseCard(token ?? '') : null
  const n = Number(token)
  if (!Number.isInteger(from) || from < 0 || from >= end) return s
  if (id === 'candy' ? !card || !s.deck.discard.length || cardToken(s.deck.discard.at(-1)!) !== token
    : !Number.isInteger(n) || n < 1 || n > 6) return s
  const hand = plan(id, from, n, card ?? undefined)
  if (card && slot === '2') hand.second = true
  const at = position(s)
  if ((at - from) * (at - hand.to) > 0) return s
  return { ...s, hand, phase: hand.nap ? 'rest' : at !== from && at === hand.to ? (hand.ride ? 'ride' : 'passing') : 'placing' }
}

export function checkpoint(s: Round): TableParams {
  const out: TableParams = { me: String(s.pos[0]), them: String(s.pos[1]), turn: s.turn ? 'cousin' : 'kaylee' }
  if (s.rolls.length) out.rolls = s.rolls.join(',')
  if (s.id === 'candy' && s.phase !== 'finished') {
    const cards = (pile: Card[]) => pile.map(cardToken).join(',')
    if (s.fixed && !s.deck.discard.length) out.deck = cards(s.deck.draw)
    else if (s.fixed || s.deck.discard.length) out.pack = [s.fixed ? 'fixed' : 'mix', cards(s.deck.draw), cards(s.deck.discard)].join('~')
  }
  if (s.hand && s.phase !== 'finished' && s.phase !== 'passing') {
    // The selected card keeps its physical spot on the tray across a reload.
    out.play = s.hand.from + '.' + (s.hand.card ? cardToken(s.hand.card) : s.hand.n) + (s.hand.second ? '.2' : '')
  }
  if (s.phase === 'passing') out.turn = s.turn ? 'kaylee' : 'cousin'
  return out
}

export function throwTurn(s: Round, random = Math.random): Round {
  if (s.phase !== 'awaiting' && s.phase !== 'cousin') return s
  const from = position(s)
  if (s.id === 'candy') {
    const { deck, card } = candyDraw(startTurns(...s.pos, s.turn), s.deck, random)
    return { ...s, phase: 'rolling', hand: plan(s.id, from, 0, card!), deck }
  }
  const dice = makeDie(s.rolls, random)
  return { ...s, phase: 'rolling', hand: plan(s.id, from, dice()), rolls: dice.left() }
}

export function swapCard(s: Round): Round {
  const alt = otherCard(s)
  if (s.phase !== 'placing' || !alt) return s
  const deck = {
    draw: [s.hand!.card!, ...s.deck.draw.slice(1)],
    discard: [...s.deck.discard.slice(0, -1), alt],
  }
  const hand = plan(s.id, position(s), 0, alt)
  if (!s.hand!.second) hand.second = true
  return { ...s, hand, deck }
}

// Whether a cousin takes the other card. Behind, they look for the one that goes
// further; ahead, they're having too much fun to look, and may even fancy the
// shorter one. So a careful chooser gets a race and a dreamy one still wins a lot.
// The last games shift it a little (ease.ts, -2 to 3).
export function cousinSwaps(s: Round, ease: number, random = Math.random) {
  const alt = otherCard(s)
  if (!alt || human(s) || s.hand!.second) return false
  const gap = s.pos[0] - s.pos[1] - ease * 3
  const further = destination(position(s), alt) > s.hand!.to
  const wantsFurther = random() < Math.min(1, Math.max(0, .4 + gap / 8))
  return further === wantsFurther
}

// Show one dot per pip or matching sweet. A double card can stop at the first match.
// Picture cards fly straight to their landmark, even when that means going back.
export function stops(s: Round): number[] {
  const h = s.hand
  if (!h || h.nap) return []
  if ((s.phase === 'ride' || s.phase === 'riding') && h.ride) return [h.ride.to]
  const path: number[] = []
  const here = position(s)
  if (!h.card?.landmark) {
    for (let i = here + 1; i < h.to; i++) if (!h.card || colorOf(i) === h.card.color) path.push(i)
  }
  return [...path, h.to]
}

// Stop by stop or straight to the last light. No amount of double tapping can
// spend another player's turn or bypass a ride at the end of this one.
export function moveTo(s: Round, stop: number): Round {
  if (s.phase === 'ride' && s.hand?.ride?.to === stop) return { ...s, aim: stop, phase: 'riding' }
  if ((s.phase !== 'placing' && s.phase !== 'moving') || !stops(s).includes(stop)) return s
  if (s.phase === 'moving' && stop <= s.aim) return s
  return { ...s, phase: 'moving', aim: stop }
}

export function nextSpace(s: Round) {
  if (s.phase === 'riding' || s.hand?.card?.landmark) return s.aim
  return position(s) + Math.sign(s.aim - position(s))
}

// Called by the animation on contact or by a successful hand placement.
export function land(s: Round, direct = false): Round {
  if (s.phase !== 'moving' && s.phase !== 'riding') return s
  const at = direct ? s.aim : nextSpace(s)
  const pos: [number, number] = [...s.pos]
  pos[s.turn] = at
  const phase = at === FINISH[s.id] ? 'finished'
    : at !== s.aim ? 'moving'
    : s.phase === 'riding' ? 'passing'
    : at !== s.hand!.to ? 'placing'
    : s.hand!.ride ? 'ride' : 'passing'
  return { ...s, pos, phase }
}

export function advance(s: Round): Round {
  switch (s.phase) {
    case 'rolling': return { ...s, phase: s.hand!.nap ? 'rest' : 'placing' }
    case 'rest': return { ...s, phase: 'passing' }
    case 'passing': {
      const next = { ...s, turn: other(s.turn), hand: undefined, turns: s.turns + 1 }
      return { ...next, phase: ready(next) }
    }
    default: return s
  }
}
