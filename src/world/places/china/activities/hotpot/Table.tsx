// Nai Nai's table: the whole hotpot dinner in one place, so the soups she makes are the soups she cooks in.
// The verb is "into the pot": she lights the fire, drops chilies in one side and mushrooms in the other (the water turns
// red and gold), then drops any food into either soup. It sinks, cooks and floats up; she lifts it out (chopsticks hold
// it for her) and carries it to a friend, who eats it. Food from the red side makes a puff of fire. Three rounds make
// it richer: one thing each; then a wish names a soup; then two things each. Nothing is wrong: a chili on the gentle
// side hops over the wall, raw food held out to a friend hops into the pot, anything a friend didn't ask for is still
// eaten with a yum. The payoff: everyone lifts a cup of plum juice. "Gan bay!"
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { burst, say, shuffle, sounds, spendHint, useAlive, useElementSize, usePointerDrag, useTimers, wait, type DragInfo, type Line, type PuppetHandle } from '../../../../../sdk'
import { knobs } from '../../../../kit/knobs'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { BaoBao } from '../../puppets/BaoBao'
import { Hong } from '../../puppets/Hong'
import { INK } from '../../puppets/ink'
import { NaiNai } from '../../puppets/NaiNai'
import type { ActivityProps } from '../../Place'
import { WordCard, type WordId } from '../../WordCard'
import { Base, Chopsticks, COOK_S, Food, FOOD_NAME, SoupDrop, type BaseKind, type FoodKind, type Side } from './Foods'
import { layout, overFriend, overPot, plateAt, slotAt, SLOTS, type Geo, type Point } from './layout'
import { Bowls, Bubbles, CableCar, Cup, FirePuff, Jug, Lantern, Plate, Pot, ROOM_CSS, TableTop, Wall, Window } from './Room'
import { hsfx } from './sfx'

const H = L.hotpot
export type Phase = 'fire' | 'soup' | 'r1' | 'r2' | 'r3' | 'finale'
/** One star for the soups, one for every wish. */
const TOTAL = 10

const FILE = 'src/world/places/china/activities/hotpot/Table.tsx'
const FEEL = knobs('hotpotCook', 'Cooking in the hotpot', FILE, {
  cook: { value: 1, min: 0.3, max: 2.5, step: 0.05, label: 'Cooking time', unit: 'x', note: 'how long food takes to float up (at 1: a shrimp 1.6 s, a meatball 3.4 s)', main: true },
  lift: { value: 1.25, min: 1, max: 1.8, step: 0.05, label: 'Size in her hand', note: 'how much food grows while she holds it', main: true },
  above: { value: 0.3, min: 0, max: 0.9, step: 0.05, label: 'Above her finger', note: 'how far above her fingertip the food rides (in food sizes), so her finger does not hide it', main: true },
  drop: { value: 0.26, min: 0.1, max: 0.8, step: 0.02, label: 'Drop time', unit: 's', note: 'how long food takes to fall from her hand into the soup' },
})

interface Round {
  plates: FoodKind[]
  /** What Bao Bao, Hong and Nai Nai ask for. */
  wishes: { want: FoodKind[]; side?: Side }[]
  lines: Line[]
  intro?: Line
}
const ROUNDS: Round[] = [
  { plates: ['noodles', 'tofu', 'mushroom', 'bokChoy', 'meatball', 'corn'], wishes: [{ want: ['noodles'] }, { want: ['tofu'] }, { want: ['mushroom'] }], lines: H.wish1 },
  { plates: ['shrimp', 'lotus', 'dumpling', 'bokChoy', 'meatball', 'corn'], wishes: [{ want: ['meatball'], side: 'spicy' }, { want: ['corn'], side: 'mild' }, { want: ['lotus'], side: 'spicy' }], lines: H.wish2, intro: H.round2 },
  { plates: ['noodles', 'dumpling', 'shrimp', 'tofu', 'mushroom', 'lotus'], wishes: [{ want: ['dumpling', 'shrimp'] }, { want: ['tofu', 'noodles'] }, { want: ['mushroom', 'lotus'] }], lines: H.wish3, intro: H.round3 },
]
const ROUND_OF: Record<Phase, number> = { fire: -1, soup: -1, r1: 0, r2: 1, r3: 2, finale: 3 }
const PHASE_OF: Phase[] = ['r1', 'r2', 'r3']
const FRIEND = ['Bao Bao', 'Hong', 'Nai Nai']

interface Item {
  id: number
  kind: FoodKind
  side: Side
  slot: number
  cooked: boolean
  /** Where she let go of it (px in the field): it drops from there. */
  from?: Point
}
interface Wish {
  want: FoodKind[]
  got: FoodKind[]
  side?: Side
  done: boolean
  shown: boolean
}
interface Held {
  kind: FoodKind | BaseKind
  base: boolean
  cooked: boolean
  /** The pot item in her hand (it is hidden in the pot meanwhile). */
  id?: number
}
interface Flyer {
  id: number
  kind: FoodKind | BaseKind
  base: boolean
  cooked: boolean
  from: Point
  to: Point
  /** A hop goes up and over; a glide goes straight. */
  hop: boolean
  then?: () => void
}

const NO_NATIVE = { touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' } as const
const stop = (e: { preventDefault: () => void }) => e.preventDefault()
const isFood = (k: FoodKind | BaseKind): k is FoodKind => k in COOK_S
const Piece = ({ kind, cooked }: { kind: FoodKind | BaseKind; cooked?: boolean }) => (isFood(kind) ? <Food kind={kind} cooked={cooked} /> : <Base kind={kind} />)

export function Table({ start, onSection, onDone, setProgress }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  const timers = useTimers()
  const alive = useAlive()
  const field = useRef<HTMLDivElement>(null)
  const { width: fw, height: fh } = useElementSize(field)
  const hand = useRef<HTMLDivElement>(null)
  const glowL = useRef<HTMLDivElement>(null)
  const glowR = useRef<HTMLDivElement>(null)
  const puppets = [useRef<PuppetHandle>(null), useRef<PuppetHandle>(null), useRef<PuppetHandle>(null)]
  const first = start ?? 'fire'

  const [phase, setPhaseState] = useState<Phase>(first)
  const phaseRef = useRef<Phase>(first)
  const [lit, setLit] = useState(first !== 'fire')
  const [red, setRed] = useState(first === 'fire' || first === 'soup' ? 0 : 3)
  const [gold, setGold] = useState(first === 'fire' || first === 'soup' ? 0 : 3)
  const soup = useRef({ red: first === 'fire' || first === 'soup' ? 0 : 3, gold: first === 'fire' || first === 'soup' ? 0 : 3, mild: ['shiitake', 'shiitake', 'shiitake'] as BaseKind[] })
  const [mildLeft, setMildLeft] = useState<BaseKind[]>(soup.current.mild)
  const [items, setItemsState] = useState<Item[]>([])
  const itemsRef = useRef<Item[]>([])
  const [wishes, setWishesState] = useState<Wish[]>([])
  const wishesRef = useRef<Wish[]>([])
  const [plates, setPlates] = useState<FoodKind[]>([])
  const [bowls, setBowls] = useState<number[]>(() => Array(3).fill(Math.max(0, ROUND_OF[first])))
  const [stars, setStars] = useState(Math.max(0, ROUND_OF[first]) * 3 + (ROUND_OF[first] >= 0 ? 1 : 0))
  const [held, setHeld] = useState<Held | null>(null)
  const [flyers, setFlyers] = useState<Flyer[]>([])
  const [prompt, setPrompt] = useState<Line | null>(first === 'fire' ? H.knob : first === 'soup' ? H.chili : null)
  const [big, setBig] = useState(false)
  const [foggy, setFoggy] = useState(false)
  const [puffs, setPuffs] = useState<{ id: number; who: number }[]>([])
  const [rings, setRings] = useState<{ id: number; x: number; y: number }[]>([])
  const [word, setWord] = useState<WordId | null>(null)
  const [nudge, setNudge] = useState(0)
  const [glow, setGlow] = useState<FoodKind | null>(null)
  const [cups, setCups] = useState<boolean[] | null>(null)
  const [party, setParty] = useState(false)
  const [car, setCar] = useState(0)

  const nextId = useRef(1)
  const idleAt = useRef(Date.now())
  const busy = useRef(false)
  const said = useRef({ floats: false, chop: false, teach: false, shrimp: false, lantern: false, juice: false, city: false, pot: false, pepper: false })
  const offWish = useRef([0, 0, 0])
  const lineCount = useRef({ hot: [0, 0, 0], yum: [0, 0, 0] })
  const boils = useRef(0)
  const pokes = useRef(0)

  const g: Geo | null = fw > 0 && fh > 0 ? layout(fw, fh) : null
  const geo = useRef<Geo | null>(g)
  geo.current = g

  const touch = () => (idleAt.current = Date.now())
  const setPhase = (p: Phase) => {
    phaseRef.current = p
    setPhaseState(p)
  }
  const setItems = (next: Item[]) => {
    itemsRef.current = next
    setItemsState(next)
  }
  const setWishes = (next: Wish[]) => {
    wishesRef.current = next
    setWishesState(next)
  }
  const play = (who: number, action: string) => void puppets[who].current?.play(action)

  useEffect(() => onSection?.(phase), [phase])
  useEffect(() => setProgress(stars, TOTAL), [stars])
  useEffect(() => (lit ? hsfx.bed() : undefined), [lit])

  // --- her hand ----------------------------------------------------------------------------------------------------------
  const local = (x: number, y: number): Point => {
    const r = field.current?.getBoundingClientRect()
    return { x: x - (r?.left ?? 0), y: y - (r?.top ?? 0) }
  }
  /** Where the food in her hand is: a little above her fingertip, so her finger doesn't hide it. */
  const heldAt = (i: DragInfo): Point => {
    const p = local(i.x, i.y)
    return { x: p.x, y: p.y - (geo.current?.item ?? 0) * FEEL.above }
  }
  const moveHand = (i: DragInfo, raw: boolean) => {
    const G = geo.current
    const el = hand.current
    if (!G || !el) return
    const p = heldAt(i)
    const s = G.item * FEEL.lift
    el.style.transform = `translate(${p.x - s / 2}px, ${p.y - s / 2}px) rotate(${Math.max(-10, Math.min(10, i.dx * 0.04))}deg)`
    // The soup she is over lights up, so she sees which side it will land in.
    const over = raw ? overPot(G, p) : null
    if (glowL.current) glowL.current.style.opacity = over === 'spicy' ? '1' : '0'
    if (glowR.current) glowR.current.style.opacity = over === 'mild' ? '1' : '0'
  }
  const letGo = () => {
    setHeld(null)
    if (glowL.current) glowL.current.style.opacity = '0'
    if (glowR.current) glowR.current.style.opacity = '0'
  }
  const fly = (f: Omit<Flyer, 'id'>) => setFlyers((fs) => [...fs, { ...f, id: nextId.current++ }])
  const landed = (f: Flyer) => {
    setFlyers((fs) => fs.filter((x) => x.id !== f.id))
    f.then?.()
  }
  const ring = (p: Point) => {
    const id = nextId.current++
    setRings((r) => [...r.slice(-5), { id, ...p }])
    timers.later(() => setRings((r) => r.filter((x) => x.id !== id)), 700)
  }

  // --- 1. the fire ---------------------------------------------------------------------------------------------------------
  const tapKnob = async () => {
    touch()
    if (!lit) {
      setLit(true)
      hsfx.knob()
      setPrompt(null)
      play(2, 'cheer')
      await say(H.soup)
      if (!alive() || phaseRef.current !== 'fire') return
      setPhase('soup')
      hsfx.susan()
      setPrompt(H.chili)
      return
    }
    // The fire turned up: a big rolling boil, everything in the pot cooks at once, and Nai Nai's glasses steam up.
    if (big) return
    setBig(true)
    setFoggy(true)
    hsfx.boil()
    timers.later(() => setBig(false), 2600)
    timers.later(() => setFoggy(false), 3400)
    itemsRef.current.filter((i) => !i.cooked).forEach((i, k) => timers.later(() => cook(i.id), 500 + k * 180))
    if (phaseRef.current === 'finale' || busy.current) return
    if (boils.current++ % 2 === 0) {
      play(2, 'shake')
      void say(H.fog)
    } else {
      play(1, 'standUp')
      void say(H.bigBubbles)
    }
  }

  // --- 2. the two soups ----------------------------------------------------------------------------------------------------
  const basePlate = (kind: BaseKind) => plateAt(geo.current!, kind === 'chili' ? 0 : 1, 2)
  const intoSoup = (kind: BaseKind) => {
    const s = soup.current
    hsfx.sprinkle()
    const G = geo.current
    if (kind === 'chili') {
      s.red = Math.min(3, s.red + 1)
      setRed(s.red)
      if (G) ring({ x: G.cx - G.rx * 0.45, y: G.rimY })
      sounds.note(s.red * 2)
      if (s.red === 3) {
        play(1, 'standUp')
        void say(H.spicy)
      }
    } else {
      s.gold = Math.min(3, s.gold + 1)
      setGold(s.gold)
      if (G) ring({ x: G.cx + G.rx * 0.45, y: G.rimY })
      sounds.note(5 + s.gold * 2)
    }
    if (s.red === 3 && s.gold === 3) void soupsReady()
    else if (s.red === 3) setPrompt(H.mild)
    else if (s.gold === 3) setPrompt(H.chili)
  }
  const soupsReady = async () => {
    if (busy.current) return
    busy.current = true
    setPrompt(null)
    setStars(1)
    sounds.correct()
    await wait(900)
    if (!alive()) return
    play(2, 'cheer')
    await say(H.twoSides)
    busy.current = false
    if (alive()) startRound(0)
  }
  /** A chili or a mushroom leaves its plate for the pot: into its own soup, or over the wall if she chose the other. */
  const dropBase = (kind: BaseKind, at: Point, tapped = false) => {
    const G = geo.current
    if (!G || phaseRef.current !== 'soup') return
    touch()
    const own: Side = kind === 'chili' ? 'spicy' : 'mild'
    // Let go anywhere off its plate and it still goes in: only a piece put straight back down stays on the plate.
    const home0 = basePlate(kind)
    if (!tapped && !overPot(G, at) && Math.hypot(at.x - home0.x, at.y - home0.y) < G.plate * 0.6) return fly({ kind, base: true, cooked: false, from: at, to: home0, hop: false })
    const over = tapped ? own : (overPot(G, at) ?? own)
    const s = soup.current
    if (kind === 'chili') {
      if (s.red >= 3) return fly({ kind, base: true, cooked: false, from: at, to: basePlate(kind), hop: true })
    } else {
      if (!s.mild.includes(kind)) return
      s.mild = s.mild.slice(1)
      setMildLeft(s.mild)
    }
    const home = { x: G.cx + (own === 'spicy' ? -1 : 1) * G.rx * 0.45, y: G.rimY }
    if (over !== own) {
      // The wrong side: it bounces on the soup and hops over the wall to its own.
      hsfx.hop()
      play(own === 'spicy' ? 0 : 1, 'wiggle')
      fly({ kind, base: true, cooked: false, from: { x: G.cx + (own === 'spicy' ? 1 : -1) * G.rx * 0.4, y: G.rimY }, to: home, hop: true, then: () => intoSoup(kind) })
    } else fly({ kind, base: true, cooked: false, from: at, to: home, hop: tapped, then: () => intoSoup(kind) })
  }

  // --- 3. cooking ----------------------------------------------------------------------------------------------------------
  const freeSlot = (side: Side) => [0, 1, 2].find((s) => !itemsRef.current.some((i) => i.side === side && i.slot === s))
  const cook = (id: number) => {
    const it = itemsRef.current.find((i) => i.id === id)
    if (!it || it.cooked || !alive()) return
    setItems(itemsRef.current.map((i) => (i.id === id ? { ...i, cooked: true, from: undefined } : i)))
    hsfx.bloop()
    if (!said.current.floats) {
      said.current.floats = true
      void say(H.floats).then(() => {
        if (alive()) void say(H.give, { interrupt: false })
      })
    } else if (it.kind === 'shrimp' && !said.current.shrimp) {
      said.current.shrimp = true
      void say(H.shrimp, { interrupt: false })
    }
  }
  /** Food goes into the soup: the side she chose, the other one if that is full, or back to its plate if the pot is. */
  const toPot = (kind: FoodKind, want: Side, from: Point, back: Point) => {
    const other: Side = want === 'spicy' ? 'mild' : 'spicy'
    const side = freeSlot(want) !== undefined ? want : freeSlot(other) !== undefined ? other : null
    if (!side) {
      hsfx.hop()
      return fly({ kind, base: false, cooked: false, from, to: back, hop: true })
    }
    if (side !== want) hsfx.hop()
    const item: Item = { id: nextId.current++, kind, side, slot: freeSlot(side)!, cooked: false, from }
    setItems([...itemsRef.current, item])
    setPrompt(null)
    timers.later(() => cook(item.id), (FEEL.drop + COOK_S[kind] * FEEL.cook) * 1000)
  }
  /** Raw food let go of: over the pot it goes in; held out to a friend, they sniff it and it hops into the pot. */
  const dropRaw = (kind: FoodKind, plate: number, at: Point) => {
    const G = geo.current
    if (!G) return
    touch()
    const back = plateAt(G, plate, plates.length)
    const side = overPot(G, at)
    if (side) return toPot(kind, side, at, back)
    const who = overFriend(G, at)
    if (who < 0) {
      // Let go anywhere else off its plate (short of the pot, on the table, in the air): it still goes into the nearer soup.
      if (Math.hypot(at.x - back.x, at.y - back.y) < G.plate * 0.6) return fly({ kind, base: false, cooked: false, from: at, to: back, hop: false })
      return toPot(kind, at.x < G.cx ? 'spicy' : 'mild', at, back)
    }
    play(who, 'shake')
    hsfx.hop()
    const to: Side = freeSlot('mild') !== undefined ? 'mild' : 'spicy'
    fly({ kind, base: false, cooked: false, from: at, to: { x: G.cx + (to === 'mild' ? 1 : -1) * G.rx * 0.45, y: G.rimY - G.ry }, hop: true, then: () => toPot(kind, to, { x: G.cx + (to === 'mild' ? 1 : -1) * G.rx * 0.45, y: G.rimY - G.ry }, back) })
  }
  /** A tap on a plate sends one piece to the pot by itself: to the soup a friend asked for, or the emptier one. */
  const tapPlate = (kind: FoodKind, plate: number) => {
    const G = geo.current
    if (!G) return
    touch()
    const asked = wishesRef.current.find((w) => !w.done && w.side && w.want.includes(kind) && !w.got.includes(kind))?.side
    const room = (s: Side) => 3 - itemsRef.current.filter((i) => i.side === s).length
    const side = asked ?? (room('mild') > room('spicy') ? 'mild' : 'spicy')
    const from = plateAt(G, plate, plates.length)
    sounds.pickup()
    toPot(kind, side, { x: from.x, y: from.y - G.plate * 0.3 }, from)
  }

  // --- 4. feeding ----------------------------------------------------------------------------------------------------------
  const mouth = (who: number): Point => {
    const G = geo.current!
    return { x: G.friends[who].x, y: G.friends[who].top + G.fH * 0.5 }
  }
  const eat = async (who: number, kind: FoodKind, side: Side) => {
    if (!alive()) return
    touch()
    const spicy = side === 'spicy'
    hsfx.slurp()
    play(who, 'munch')
    if (spicy) {
      timers.later(() => {
        hsfx.fire()
        const id = nextId.current++
        setPuffs((p) => [...p, { id, who }])
        timers.later(() => setPuffs((p) => p.filter((x) => x.id !== id)), 1100)
        play(who, who === 0 ? 'wiggle' : who === 1 ? 'standUp' : 'shake')
      }, 650)
    }
    const w = wishesRef.current[who]
    const need = !!w && !w.done && w.want.includes(kind) && !w.got.includes(kind)
    if (!need) {
      // Not what they asked for: eaten with a yum anyway (a line the first couple of times, then just the munch).
      const count = lineCount.current[spicy ? 'hot' : 'yum']
      if (count[who]++ < 2) void say((spicy ? H.hot : H.yum)[who])
      if (w && !w.done && ++offWish.current[who] >= 2) setGlow(w.want.find((k) => !w.got.includes(k)) ?? null)
      return
    }
    const got = [...w.got, kind]
    const done = got.length === w.want.length
    setWishes(wishesRef.current.map((x, i) => (i === who ? { ...x, got, done } : x)))
    setGlow(null)
    if (!done) {
      sounds.note(4)
      return
    }
    offWish.current[who] = 0
    setStars((s) => s + 1)
    setBowls((b) => b.map((n, i) => (i === who ? n + 1 : n)))
    sounds.correct()
    burst()
    // Hong asked for the gentle soup and got the red one: his lips tingle, and he still says thank you.
    if (spicy && w.side === 'mild') {
      await say(H.hot[who])
      if (!alive()) return
    }
    setWord('xiexie')
    timers.later(() => play(who, 'cheer'), spicy ? 1500 : 700)
    await say(H.thanks[who])
    if (!alive()) return
    if (!said.current.teach) {
      said.current.teach = true
      await say(H.teach, { interrupt: false })
      if (!alive()) return
    }
    setWord(null)
    if (wishesRef.current.every((x) => x.done)) void nextRound()
  }
  const feed = (who: number, item: Item, from: Point) => {
    setItems(itemsRef.current.filter((i) => i.id !== item.id))
    fly({ kind: item.kind, base: false, cooked: true, from, to: mouth(who), hop: false, then: () => void eat(who, item.kind, item.side) })
  }
  /** Cooked food let go of: on a friend it is eaten; over the other soup it goes in there; anywhere else it drops back. */
  const dropCooked = (item: Item, at: Point) => {
    const G = geo.current
    if (!G) return
    touch()
    let who = overFriend(G, at)
    // Let go above the table's edge but between two friends: the nearer friend gets it.
    if (who < 0 && !overPot(G, at) && at.y < G.tableY) who = G.friends.reduce((best, f, i) => (Math.abs(f.x - at.x) < Math.abs(G.friends[best].x - at.x) ? i : best), 0)
    if (who >= 0) return feed(who, item, at)
    const side = overPot(G, at)
    const slot = side && side !== item.side ? freeSlot(side) : undefined
    // A new id, so it is a new piece on screen and drops from her hand instead of gliding from its old place.
    const moved: Item = side && slot !== undefined ? { ...item, id: nextId.current++, side, slot, from: at } : { ...item, id: nextId.current++, from: at }
    setItems(itemsRef.current.map((i) => (i.id === item.id ? moved : i)))
  }
  /** A tap on cooked food sends it to the friend who asked for it (or to whoever is still waiting). */
  const tapCooked = (item: Item) => {
    const ws = wishesRef.current
    const asks = (w: Wish) => !w.done && w.want.includes(item.kind) && !w.got.includes(item.kind)
    let who = ws.findIndex(asks)
    if (who < 0) who = ws.findIndex((w) => !w.done)
    if (who < 0) who = pokes.current++ % 3
    hsfx.lift()
    feed(who, item, slotAt(geo.current!, item.side, item.slot))
  }

  // --- rounds ----------------------------------------------------------------------------------------------------------------
  const startRound = (r: number, quiet = false) => {
    const R = ROUNDS[r]
    setPhase(PHASE_OF[r])
    setPlates(shuffle([...R.plates]))
    hsfx.susan()
    setGlow(null)
    offWish.current = [0, 0, 0]
    setWishes(R.wishes.map((w) => ({ want: w.want, got: [], side: w.side, done: false, shown: false })))
    touch()
    void (async () => {
      if (R.intro && !quiet) {
        play(2, 'wave')
        await say(R.intro)
      } else if (r === 0 && !quiet) await say(H.drop)
      // The wishes pop up one at a time, each in its friend's own voice.
      for (const who of [0, 1, 2]) {
        if (!alive() || phaseRef.current !== PHASE_OF[r]) return
        setWishes(wishesRef.current.map((w, i) => (i === who ? { ...w, shown: true } : w)))
        sounds.pop()
        play(who, 'nod')
        if (!quiet) await say(R.lines[who], { interrupt: false })
        await wait(quiet ? 150 : 250)
      }
    })()
  }
  const nextRound = async () => {
    if (busy.current) return
    busy.current = true
    await wait(700)
    busy.current = false
    if (!alive()) return
    const r = ROUND_OF[phaseRef.current] + 1
    if (r < ROUNDS.length) startRound(r)
    else void finale()
  }

  // --- the payoff: a toast -------------------------------------------------------------------------------------------------
  const toasted = useRef(new Set<number>())
  const finale = async () => {
    setPhase('finale')
    setPlates([])
    setWishes([])
    setPrompt(null)
    setWord(null)
    hsfx.susan()
    await wait(500)
    if (!alive()) return
    setCups([false, false, false])
    hsfx.pour()
    await say(H.finale)
    // She lifts each friend's cup with a tap; after a while they lift their own.
    for (const who of [2, 0, 1]) timers.later(() => toast(who), 5000 + who * 900)
  }
  const toast = (who: number) => {
    if (!alive() || phaseRef.current !== 'finale' || toasted.current.has(who)) return
    toasted.current.add(who)
    setCups((c) => c && c.map((x, i) => x || i === who))
    touch()
    hsfx.clink()
    play(who, 'cheer')
    setWord('ganbei')
    void say(H.ganbei[who === 2 ? 0 : who === 0 ? 1 : 2])
    if (toasted.current.size === 3) void cheers()
  }
  const cheers = async () => {
    await wait(1100)
    if (!alive()) return
    setParty(true)
    setBig(true)
    hsfx.boil()
    burst()
    play(1, 'standUp')
    play(0, 'cheer')
    await say(H.cheers)
    if (!alive()) return
    setWord(null)
    play(2, 'wave')
    await say(H.end)
    setProgress(TOTAL, TOTAL)
    await wait(600)
    if (alive()) onDone()
  }

  // A deep link sets the table as if she had played to there.
  const seeded = useRef(false)
  useEffect(() => {
    if (!g || seeded.current) return
    seeded.current = true
    if (first === 'finale') void finale()
    else if (ROUND_OF[first] >= 0) startRound(ROUND_OF[first], true)
  }, [!!g])

  // If she has stopped for a while: show what to do, and say it at most twice.
  useEffect(() => {
    const t = timers.every(() => {
      if (busy.current || Date.now() - idleAt.current < 9000) return
      idleAt.current = Date.now()
      const p = phaseRef.current
      const s = soup.current
      const hint = p === 'fire' ? H.knob : p === 'soup' ? (s.red < 3 ? H.chili : H.mild) : p === 'finale' ? null : itemsRef.current.some((i) => i.cooked) ? H.give : H.drop
      setNudge((n) => n + 1)
      if (hint && spendHint(hint)) void say(hint, { interrupt: false })
    }, 3000)
    return () => clearInterval(t)
  }, [])

  // --- things to poke --------------------------------------------------------------------------------------------------------
  const tapFriend = (who: number) => {
    touch()
    sounds.pop()
    play(who, pokes.current++ % 2 ? 'wiggle' : 'wave')
    void say(H.tap[who])
  }
  const tapWish = (who: number) => {
    touch()
    const r = ROUND_OF[phaseRef.current]
    if (r < 0 || r > 2) return
    play(who, 'nod')
    void say(ROUNDS[r].lines[who])
  }
  const once = (key: keyof typeof said.current, line: Line) => {
    if (said.current[key] || busy.current) return
    said.current[key] = true
    void say(line)
  }
  const pokeSoup = (e: { clientX: number; clientY: number }) => {
    const G = geo.current
    if (!G) return
    touch()
    const p = local(e.clientX, e.clientY)
    hsfx.blub()
    ring(p)
    if (phaseRef.current === 'fire' || phaseRef.current === 'soup') return
    if (p.x < G.cx) once('pepper', H.factPepper)
    else once('pot', H.factPot)
  }

  // --- render ----------------------------------------------------------------------------------------------------------------
  const round = ROUND_OF[phase]
  const item = g?.item ?? 0
  const hit = (size: number): CSSProperties => {
    const pad = Math.min(0, (size - (g?.min ?? 64)) / 2)
    return { position: 'absolute', inset: pad }
  }
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <style>{ROOM_CSS}</style>
      <Wall />
      {prompt && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', padding: '0 12px', zIndex: 20, pointerEvents: 'none' }}>
          <div style={{ pointerEvents: 'auto' }}>
            <PromptBubble text={prompt} />
          </div>
        </div>
      )}
      {/* On a short screen the top bar's buttons sit beside the play, not above it: the wishes start under them. */}
      <div ref={field} style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 'max(var(--top-clear), calc(var(--safe-top) + 62px))' }}>
        {g && (
          <>
            {/* the wall: the window on the city and the lanterns */}
            <Window g={g} />
            <Poke
              name="the cable car"
              style={{ left: g.cx - g.fH * 0.5, top: g.friends[2].top + g.fH * 0.2, width: g.fH * 0.2, height: g.fH * 0.2, zIndex: 1 }}
              animate={{ x: car % 2 ? g.fH * 0.8 : 0 }}
              transition={{ duration: 2.6, ease: 'easeInOut' }}
              onPoke={() => {
                touch()
                setCar((c) => c + 1)
                hsfx.cable()
                once('city', H.factCity)
              }}
              min={g.min}
            >
              <CableCar />
            </Poke>
            {[0, 1].map((i) => {
              const x = (g.friends[i].x + g.cx) / 2
              const h = Math.max(g.min, g.fH * 0.42)
              return (
                <Swing key={i} name="a lantern" x={x} top={-g.bubble * 0.12} w={h * 0.53} h={h} nudge={party ? 1 : 0} onPoke={() => (touch(), hsfx.lantern(), once('lantern', H.factLantern))} min={g.min}>
                  <Lantern lit={party} />
                </Swing>
              )
            })}

            {/* the friends, on the far side of the table */}
            {g.friends.map((f, who) => (
              <div key={who} style={{ position: 'absolute', left: f.x - g.fW / 2, top: f.top, width: g.fW, height: g.fH, zIndex: 2, cursor: 'pointer' }}>
                {who === 0 ? <BaoBao ref={puppets[0]} height="100%" onTap={() => tapFriend(0)} /> : who === 1 ? <Hong ref={puppets[1]} height="100%" onTap={() => tapFriend(1)} /> : <NaiNai ref={puppets[2]} height="100%" foggy={foggy} onTap={() => tapFriend(2)} />}
              </div>
            ))}

            <div style={{ position: 'absolute', inset: 0, zIndex: 3, pointerEvents: 'none' }}>
              <TableTop g={g} />
            </div>

            {/* on the table: the jug of plum juice, and the bowls each friend has emptied */}
            <Poke name="the plum juice" style={{ left: g.cx - g.rx * 1.5 - item * 0.4, top: g.tableY + g.ry * 1.5 - item, width: item * 0.8, height: item, zIndex: 4 }} tap={{ rotate: [0, 24, 24, 0], transition: { duration: 1.1 } }} onPoke={() => (touch(), hsfx.pour(), once('juice', H.factJuice))} min={g.min}>
              <Jug />
            </Poke>
            {bowls.map((n, who) => {
              const f = g.friends[who]
              const s = item * 0.72
              const x = who === 0 ? f.x - g.fW * 0.4 : who === 1 ? f.x + g.fW * 0.4 : g.cx + g.rx * 1.42
              const y = who === 2 ? g.tableY + g.ry * 0.9 : f.top + g.fH * 0.98
              return (
                n > 0 && (
                  <motion.div key={`${who}-${n}`} aria-hidden initial={{ scale: 1.3 }} animate={{ scale: 1 }} style={{ position: 'absolute', left: x - s / 2, top: y - s, width: s, height: s, zIndex: 4, pointerEvents: 'none' }}>
                    <Bowls n={n} />
                  </motion.div>
                )
              )
            })}

            {/* the pot */}
            <div style={{ position: 'absolute', left: g.cx - g.rx * 1.3, top: g.rimY - g.rx * 0.6, width: g.rx * 2.6, height: g.rx * 1.5, zIndex: 5, pointerEvents: 'none' }}>
              <Pot red={red} gold={gold} lit={lit} />
            </div>
            <div role="button" aria-label="the soup" onPointerDown={pokeSoup} style={{ position: 'absolute', left: g.cx - g.rx * 0.92, top: g.rimY - g.ry * 0.92, width: g.rx * 1.84, height: g.ry * 1.84, borderRadius: '50%', zIndex: 5, cursor: 'pointer', ...NO_NATIVE }}>
              {lit && <Bubbles big={big} />}
              <div ref={glowL} aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: '50%', height: '100%', borderRadius: '100% 0 0 100% / 50% 0 0 50%', background: '#FFF6CC99', opacity: 0, transition: 'opacity .12s', pointerEvents: 'none' }} />
              <div ref={glowR} aria-hidden style={{ position: 'absolute', right: 0, top: 0, width: '50%', height: '100%', borderRadius: '0 100% 100% 0 / 0 50% 50% 0', background: '#FFF6CC99', opacity: 0, transition: 'opacity .12s', pointerEvents: 'none' }} />
            </div>
            <motion.button
              aria-label="the knob"
              className={phase === 'fire' ? 'world-glow' : undefined}
              onClick={() => void tapKnob()}
              whileTap={{ scale: 0.86 }}
              style={{ position: 'absolute', left: g.cx - g.min / 2, top: g.rimY + g.rx * 0.69 - g.min / 2, width: g.min, height: g.min, borderRadius: '50%', border: 0, background: 'transparent', zIndex: 6, cursor: 'pointer', padding: 0 }}
            />
            {rings.map((r) => (
              <motion.div key={r.id} aria-hidden initial={{ scale: 0.2, opacity: 0.9 }} animate={{ scale: 1, opacity: 0 }} transition={{ duration: 0.6, ease: 'easeOut' }} style={{ position: 'absolute', left: r.x - item * 0.6, top: r.y - item * 0.6 * 0.5, width: item * 1.2, height: item * 0.6, borderRadius: '50%', border: '4px solid #fff', zIndex: 6, pointerEvents: 'none', willChange: 'transform, opacity' }} />
            ))}

            {/* what is cooking */}
            {items.map((it) => (
              <InPot key={it.id} item={it} at={slotAt(g, it.side, it.slot)} size={item} min={g.min} hidden={held?.id === it.id} onGrab={(i) => (touch(), hsfx.lift(), setHeld({ kind: it.kind, base: false, cooked: true, id: it.id }), moveHand(i, false), !said.current.chop && ((said.current.chop = true), void say(H.chopFact, { interrupt: false })))} onMove={(i) => moveHand(i, false)} onDrop={(i) => (letGo(), dropCooked(it, heldAt(i)))} onTap={() => (touch(), it.cooked ? tapCooked(it) : hsfx.blub())} onCancel={letGo} onLand={() => (hsfx.plop(), ring(slotAt(g, it.side, it.slot)))} />
            ))}

            {/* the plates on the turning tray */}
            <AnimatePresence>
              {phase === 'soup' && (
                <motion.div key="bases" initial={{ x: -g.W }} animate={{ x: 0 }} exit={{ x: g.W, transition: { duration: 0.5 } }} transition={{ type: 'spring', bounce: 0.2, duration: 0.9 }} style={{ position: 'absolute', inset: 0, zIndex: 7, pointerEvents: 'none', willChange: 'transform' }}>
                  <OnPlate at={plateAt(g, 0, 2)} size={g.plate} label="chilies" pile={Array(Math.max(0, 3 - red)).fill('chili')} band="#E8504F" glow={red < 3 && prompt === H.chili} nudge={red < 3 ? nudge : 0} empty={red >= 3} onGrab={(i) => (touch(), sounds.pickup(), setHeld({ kind: 'chili', base: true, cooked: false }), moveHand(i, true))} onMove={(i) => moveHand(i, true)} onDrop={(i) => (letGo(), dropBase('chili', heldAt(i)))} onTap={() => dropBase('chili', plateAt(g, 0, 2), true)} onCancel={letGo} />
                  <OnPlate at={plateAt(g, 1, 2)} size={g.plate} label="mushrooms" pile={mildLeft} band="#7CCBA2" glow={gold < 3 && prompt === H.mild} nudge={gold < 3 && red >= 3 ? nudge : 0} empty={mildLeft.length === 0} onGrab={(i) => (touch(), sounds.pickup(), setHeld({ kind: mildLeft[mildLeft.length - 1], base: true, cooked: false }), moveHand(i, true))} onMove={(i) => moveHand(i, true)} onDrop={(i) => (letGo(), mildLeft.length > 0 && dropBase(mildLeft[mildLeft.length - 1], heldAt(i)))} onTap={() => mildLeft.length > 0 && dropBase(mildLeft[mildLeft.length - 1], plateAt(g, 1, 2), true)} onCancel={letGo} />
                </motion.div>
              )}
              {round >= 0 && round < 3 && (
                <motion.div key={`round${round}`} initial={{ x: -g.W }} animate={{ x: 0 }} exit={{ x: g.W, transition: { duration: 0.5 } }} transition={{ type: 'spring', bounce: 0.2, duration: 0.9 }} style={{ position: 'absolute', inset: 0, zIndex: 7, pointerEvents: 'none', willChange: 'transform' }}>
                  {plates.map((kind, i) => (
                    <OnPlate key={kind} at={plateAt(g, i, plates.length)} size={g.plate} label={FOOD_NAME[kind]} pile={[kind, kind, kind]} glow={glow === kind} nudge={nudge} onGrab={(d) => (touch(), sounds.pickup(), setHeld({ kind, base: false, cooked: false }), moveHand(d, true))} onMove={(d) => moveHand(d, true)} onDrop={(d) => (letGo(), dropRaw(kind, i, heldAt(d)))} onTap={() => tapPlate(kind, i)} onCancel={letGo} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>

            {/* what each friend wishes for */}
            <AnimatePresence>
              {wishes.map(
                (w, who) =>
                  w.shown &&
                  !w.done && (
                    <motion.button key={`${round}-${who}`} aria-label={`${FRIEND[who]}'s wish`} onClick={() => tapWish(who)} initial={{ scale: 0, y: 10 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0, opacity: 0 }} transition={{ type: 'spring', bounce: 0.5 }} style={{ position: 'absolute', left: g.friends[who].x, top: g.friends[who].top - g.bubble * 0.8, height: g.bubble * 0.86, translateX: '-50%', zIndex: 8, display: 'flex', alignItems: 'center', gap: g.bubble * 0.06, padding: `0 ${g.bubble * 0.14}px`, background: '#FFFDF8', border: `${Math.max(3, g.bubble * 0.05)}px solid ${INK}`, borderRadius: g.bubble * 0.36, boxShadow: '0 4px 0 #6E3B2433', cursor: 'pointer', transformOrigin: '50% 100%' }}>
                      <div aria-hidden style={hit(g.bubble * 0.86)} />
                      {w.want.map((k) => (
                        <div key={k} style={{ position: 'relative', width: g.bubble * (w.want.length > 1 && g.W < 560 ? 0.44 : 0.62), height: g.bubble * (w.want.length > 1 && g.W < 560 ? 0.44 : 0.62), opacity: w.got.includes(k) ? 0.3 : 1, flexShrink: 0 }}>
                          <Food kind={k} cooked />
                        </div>
                      ))}
                      {w.side && (
                        <div style={{ position: 'relative', width: g.bubble * 0.4, height: g.bubble * 0.4, flexShrink: 0 }}>
                          <SoupDrop side={w.side} />
                        </div>
                      )}
                      {/* the bubble's tail, pointing down at the friend */}
                      <div aria-hidden style={{ position: 'absolute', left: '50%', bottom: -g.bubble * 0.11, width: g.bubble * 0.2, height: g.bubble * 0.2, background: '#FFFDF8', borderRight: `${Math.max(3, g.bubble * 0.05)}px solid ${INK}`, borderBottom: `${Math.max(3, g.bubble * 0.05)}px solid ${INK}`, transform: 'translateX(-50%) rotate(45deg)', borderRadius: 3 }} />
                    </motion.button>
                  ),
              )}
            </AnimatePresence>

            {/* the toast: a cup of plum juice each. A cup stands on the table; lifted, it hops up, clinks and lands again
                (nobody's paw is drawn holding it, so it never hangs in the air). */}
            {cups?.map((up, who) => {
              const f = g.friends[who]
              const s = Math.max(item * 0.8, 44)
              const x = who === 0 ? f.x + g.fW * 0.64 : who === 1 ? f.x - g.fW * 0.64 : f.x - g.fW * 0.46
              return (
                <motion.button key={who} aria-label={`${FRIEND[who]}'s cup`} onClick={() => toast(who)} className={up ? undefined : 'world-glow'} initial={{ scale: 0 }} animate={up ? { scale: 1, y: [0, -s * 1.15, -s * 1.15, 0], rotate: [0, who === 1 ? -18 : 18, who === 1 ? -18 : 18, 0] } : { scale: 1, y: 0, rotate: 0 }} transition={up ? { duration: 0.9, times: [0, 0.3, 0.65, 1], ease: 'easeInOut' } : { type: 'spring', bounce: 0.5, delay: who * 0.12 }} style={{ position: 'absolute', left: x - s / 2, top: f.top + g.fH * 0.86 - s * 0.8, width: s, height: s, zIndex: 9, border: 0, padding: 0, background: 'transparent', borderRadius: '50%', cursor: 'pointer' }}>
                  <Cup />
                  <div style={hit(s)} />
                </motion.button>
              )
            })}

            {puffs.map((p) => (
              <div key={p.id} style={{ position: 'absolute', left: g.friends[p.who].x, top: g.friends[p.who].top + g.fH * 0.14, zIndex: 9, pointerEvents: 'none' }}>
                <FirePuff size={g.fW * 0.42} />
              </div>
            ))}
            {flyers.map((f) => (
              <Flying key={f.id} f={f} size={item} onDone={() => landed(f)} />
            ))}

            {/* what is in her hand: raw food in her fingers, cooked food in the chopsticks */}
            <div ref={hand} aria-hidden style={{ position: 'absolute', left: 0, top: 0, width: item * FEEL.lift, height: item * FEEL.lift, zIndex: 30, pointerEvents: 'none', display: held ? 'block' : 'none', willChange: 'transform' }}>
              {held && <Piece kind={held.kind} cooked={held.cooked} />}
              {held?.cooked && <Chopsticks />}
            </div>
          </>
        )}
      </div>
      <WordCard word={word} />
    </div>
  )
}

/** Something in the room she can poke: it does `tap` (or the `animate` it is given changes) and calls `onPoke`. */
function Poke({ name, style, tap, animate, transition, onPoke, min, children }: { name: string; style: CSSProperties; tap?: Parameters<ReturnType<typeof useAnimationControls>['start']>[0]; animate?: { x: number }; transition?: object; onPoke: () => void; min: number; children: ReactNode }) {
  const c = useAnimationControls()
  return (
    <motion.div
      role="button"
      aria-label={name}
      animate={animate ?? c}
      transition={transition}
      onClick={() => {
        if (tap) void c.start(tap)
        onPoke()
      }}
      style={{ position: 'absolute', cursor: 'pointer', willChange: 'transform', transformOrigin: '50% 90%', ...style }}
    >
      {children}
      <div style={{ position: 'absolute', inset: `min(0px, (100% - ${min}px) / 2)` }} />
    </motion.div>
  )
}

/** A lantern on its string: it swings from the top when poked (and when the party starts). */
function Swing({ name, x, top, w, h, nudge, onPoke, min, children }: { name: string; x: number; top: number; w: number; h: number; nudge: number; onPoke: () => void; min: number; children: ReactNode }) {
  const c = useAnimationControls()
  const swing = () => void c.start({ rotate: [0, 14, -10, 6, -3, 0], transition: { duration: 1.4, ease: 'easeInOut' } })
  useEffect(() => {
    if (nudge) swing()
  }, [nudge])
  return (
    <motion.div
      role="button"
      aria-label={name}
      animate={c}
      onClick={() => {
        swing()
        onPoke()
      }}
      style={{ position: 'absolute', left: x - w / 2, top, width: w, height: h, transformOrigin: '50% 0%', zIndex: 1, cursor: 'pointer', willChange: 'transform' }}
    >
      {children}
      <div style={{ position: 'absolute', inset: `min(0px, (100% - ${min}px) / 2)` }} />
    </motion.div>
  )
}

interface GrabProps {
  onGrab: (i: DragInfo) => void
  onMove: (i: DragInfo) => void
  onDrop: (i: DragInfo) => void
  onTap: () => void
  onCancel: () => void
}

/** A plate on the tray with its pile of food. Drag a piece off it; a tap sends one to the pot by itself. */
function OnPlate({ at, size, label, pile, band, glow, nudge, empty, onGrab, onMove, onDrop, onTap, onCancel }: GrabProps & { at: Point; size: number; label: string; pile: (FoodKind | BaseKind)[]; band?: string; glow?: boolean; nudge: number; empty?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const c = useAnimationControls()
  usePointerDrag(ref, { disabled: empty, onStart: onGrab, onMove, onEnd: onDrop, onTap: () => (void c.start({ y: [0, -size * 0.12, 0], transition: { duration: 0.3 } }), onTap()), onCancel })
  useEffect(() => {
    if (nudge && !empty) void c.start({ y: [0, -size * 0.14, 0, -size * 0.06, 0], transition: { duration: 0.7 } })
  }, [nudge])
  const s = size * 0.56
  const spots = [[-0.2, 0.02], [0.2, 0.02], [0, -0.2]]
  return (
    <div ref={ref} role="button" aria-label={label} style={{ position: 'absolute', left: at.x - size / 2, top: at.y - size * 0.62, width: size, height: size * 0.92, pointerEvents: empty ? 'none' : 'auto', cursor: 'grab', ...NO_NATIVE }} onDragStart={stop}>
      <div className={glow ? 'world-glow' : undefined} style={{ position: 'absolute', left: 0, bottom: 0, width: size, height: size * 0.6, borderRadius: '50%' }}>
        <Plate band={band} />
      </div>
      <motion.div animate={c} style={{ position: 'absolute', inset: 0, willChange: 'transform' }}>
        {pile.map((kind, i) => (
          <div key={i} style={{ position: 'absolute', left: size / 2 + spots[i % 3][0] * size - s / 2, top: size * 0.46 + spots[i % 3][1] * size - s / 2, width: s, height: s }}>
            <Piece kind={kind} />
          </div>
        ))}
      </motion.div>
    </div>
  )
}

/** A piece of food in the soup. It drops from her hand and plops, sits low while it cooks, then floats up bobbing:
 *  only then can she lift it out (a tap sends it to a friend). */
function InPot({ item, at, size, min, hidden, onGrab, onMove, onDrop, onTap, onCancel, onLand }: GrabProps & { item: Item; at: Point; size: number; min: number; hidden: boolean; onLand: () => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const c = useAnimationControls()
  const landed = useRef(!item.from)
  const dragging = useRef(false)
  usePointerDrag(ref, {
    onStart: (i) => {
      if (!item.cooked) return
      dragging.current = true
      onGrab(i)
    },
    onMove: (i) => dragging.current && onMove(i),
    onEnd: (i) => {
      if (!dragging.current) return
      dragging.current = false
      onDrop(i)
    },
    onTap: () => {
      if (!item.cooked) void c.start({ rotate: [0, -12, 10, -6, 0], transition: { duration: 0.4 } })
      onTap()
    },
    onCancel: () => {
      dragging.current = false
      onCancel()
    },
  })
  const pad = Math.min(0, (size - min) / 2)
  return (
    <motion.div
      ref={ref}
      role="button"
      aria-label={`${FOOD_NAME[item.kind]} in the soup${item.cooked ? ', cooked' : ''}`}
      initial={item.from ? { x: item.from.x - size / 2, y: item.from.y - size / 2 } : false}
      animate={{ x: at.x - size / 2, y: at.y - size * 0.62 }}
      transition={{ x: { duration: FEEL.drop * 0.8, ease: 'easeOut' }, y: { duration: FEEL.drop, ease: [0.5, 0, 1, 0.6] } }}
      onAnimationComplete={() => {
        if (landed.current) return
        landed.current = true
        onLand()
      }}
      style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, zIndex: 6, opacity: hidden ? 0 : 1, cursor: item.cooked ? 'grab' : 'pointer', willChange: 'transform', ...NO_NATIVE }}
      onDragStart={stop}
    >
      <motion.div animate={c} style={{ position: 'absolute', inset: 0 }}>
        {/* Raw, it sits deep in the soup (only its top shows); cooked, it bobs high. */}
        <motion.div
          animate={item.cooked ? { y: [0, -size * 0.07, 0], clipPath: 'inset(-40% -40% 16% -40%)' } : { y: size * 0.3, clipPath: 'inset(-40% -40% 46% -40%)' }}
          transition={item.cooked ? { y: { repeat: Infinity, duration: 1.3, ease: 'easeInOut' }, clipPath: { duration: 0.25 } } : { duration: 0.2, delay: item.from ? FEEL.drop : 0 }}
          style={{ position: 'absolute', inset: 0, willChange: 'transform' }}
        >
          <Food kind={item.kind} cooked={item.cooked} />
        </motion.div>
        {/* the ring where it meets the soup */}
        <div aria-hidden style={{ position: 'absolute', left: '4%', right: '4%', top: '70%', height: '26%', borderRadius: '50%', border: '3px solid #ffffffcc', boxSizing: 'border-box' }} />
        {item.cooked && <Sparkles />}
      </motion.div>
      <div style={{ position: 'absolute', inset: pad }} />
    </motion.div>
  )
}

/** Two little drawn stars that twinkle over cooked food: "ready!". */
function Sparkles() {
  return (
    <>
      {[
        { x: '-8%', y: '-4%', d: 0 },
        { x: '78%', y: '6%', d: 0.5 },
      ].map((s, i) => (
        <motion.svg key={i} viewBox="-10 -10 20 20" aria-hidden animate={{ scale: [0, 1, 0], rotate: [0, 45] }} transition={{ repeat: Infinity, duration: 1.3, delay: s.d }} style={{ position: 'absolute', left: s.x, top: s.y, width: '30%', height: '30%', pointerEvents: 'none', willChange: 'transform' }}>
          <path d="M0 -9 C1 -3 3 -1 9 0 C3 1 1 3 0 9 C-1 3 -3 1 -9 0 C-3 -1 -1 -3 0 -9Z" fill="#FFF6CC" stroke="#FFC83D" strokeWidth="1.5" />
        </motion.svg>
      ))}
    </>
  )
}

/** A piece on its way somewhere by itself: a hop up and over, or a straight glide. */
function Flying({ f, size, onDone }: { f: Flyer; size: number; onDone: () => void }) {
  const dist = Math.hypot(f.to.x - f.from.x, f.to.y - f.from.y)
  const dur = Math.min(0.55, Math.max(0.2, dist / 900))
  const up = Math.min(f.from.y, f.to.y) - size * 0.9
  return (
    <motion.div
      aria-hidden
      initial={{ x: f.from.x - size / 2, y: f.from.y - size / 2, scale: 1.1 }}
      animate={f.hop ? { x: f.to.x - size / 2, y: [f.from.y - size / 2, up - size / 2, f.to.y - size / 2], scale: 1 } : { x: f.to.x - size / 2, y: f.to.y - size / 2, scale: f.cooked ? 0.6 : 1 }}
      transition={{ duration: f.hop ? dur + 0.15 : dur, ease: 'easeInOut' }}
      onAnimationComplete={onDone}
      style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, zIndex: 25, pointerEvents: 'none', willChange: 'transform' }}
    >
      <Piece kind={f.kind} cooked={f.cooked} />
      {f.cooked && <Chopsticks />}
    </motion.div>
  )
}

// (SLOTS is the layout's; listed here so a reader of the table finds where food can float.)
void SLOTS
