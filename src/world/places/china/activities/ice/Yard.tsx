// The castle yard: the tiger, the sled of ice and everything she builds, kept in one place so the castle carries from
// the first block to the festival. The verb is stacking: she drags a piece off the sled and lets go, and it drops onto
// the tower under her finger (a tap sends it there by itself). Three sleds make it richer (plain blocks; windows and
// pointy tops; the slide), then night falls and a tap on any piece lights it, a new colour each tap. Nothing is wrong:
// a block on a full tower hops to the next one, a block under a pointy top lifts the top, a block on the tiger is a hat.
import { animate, AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { burst, clamp, say, shuffle, sounds, spendHint, useAlive, useElementSize, useLandscape, usePointerDrag, useTimers, wait, type Line, type PuppetHandle } from '../../../../../sdk'
import { HudButton } from '../../../../kit/Hud'
import { knobs } from '../../../../kit/knobs'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { INK } from '../../puppets/ink'
import { Tiger } from '../../puppets/Tiger'
import type { ActivityProps } from '../../Place'
import { IcePiece, LIGHTS, Sled, Slide, SLIDE_END, SLIDE_TOP, type Kind } from './pieces'
import { IceScene } from './Scene'
import { isfx } from './sfx'

const I = L.ice
const TOTAL = 6
export type Phase = 'build' | 'tops' | 'slide' | 'night' | 'party'

const FILE = 'src/world/places/china/activities/ice/Yard.tsx'
const FEEL = knobs('iceStack', 'Stacking ice', FILE, {
  fall: { value: 0.3, min: 0.1, max: 0.9, step: 0.02, label: 'Fall time', unit: 's', note: 'how long a dropped block takes to land', main: true },
  squash: { value: 0.22, min: 0, max: 0.5, step: 0.02, label: 'Squash', note: 'how much a block squashes when it lands', main: true },
  lift: { value: 1.12, min: 1, max: 1.4, step: 0.02, label: 'Size in her hand', note: 'how much a block grows while she holds it', main: true },
  tilt: { value: 0.05, min: 0, max: 0.2, step: 0.01, label: 'Swing', unit: 'deg/px', note: 'how far a held block leans the way it is dragged' },
})

interface Item {
  id: number
  kind: Kind
  /** Its place on the sled. */
  slot: number
}
interface Block {
  id: number
  kind: Kind
  /** An index into LIGHTS, or -1 for plain ice. */
  light: number
  /** Where she let go of it (px in the yard): it falls from there. */
  from?: { x: number; y: number }
}

/** What each sled brings. */
const LOADS: Kind[][] = [
  ['cube', 'cube', 'cube', 'cube', 'cube'],
  ['window', 'spire', 'window', 'cube', 'spire', 'window'],
  ['cube', 'spire', 'cube', 'spire', 'slide'],
]
const LOAD_OF: Record<Phase, number> = { build: 0, tops: 1, slide: 2, night: 3, party: 3 }
const LABEL: Record<Kind, string> = { cube: 'ice block', window: 'window block', spire: 'pointy top', slide: 'ice slide' }
/** A castle already built up to each sled, for deep links: [piece, the tower it was dropped on]. */
const BUILT: [Kind, number][][] = [
  [['cube', 0], ['cube', 1], ['cube', 1], ['cube', 2], ['cube', 3]],
  [['window', 1], ['window', 2], ['window', 3], ['cube', 2], ['spire', 1], ['spire', 3]],
  [['cube', 0], ['cube', 4], ['spire', 0], ['spire', 4]],
]
/** Each colour's note, and each row's: a five-note scale, so any castle sounds nice. */
const NOTE = [1, 1.122, 1.26, 1.498, 1.682, 2]

const cubes = (c: Block[]) => c.filter((b) => b.kind !== 'spire').length
const capped = (c: Block[]) => c.some((b) => b.kind === 'spire')
/** The tower a piece lands on: the one under her finger, or the nearest one with room (a pointy top closes a tower
 *  to other tops, never to blocks: a block slips in under it). */
function findCol(cols: Block[][], kind: Kind, want: number, rows: number) {
  const ok = (c: Block[]) => (kind === 'spire' ? !capped(c) : cubes(c) < rows)
  const order = cols.map((_, i) => i).sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || a - b)
  return order.find((i) => ok(cols[i])) ?? want
}
/** Where a tapped piece goes by itself: a block onto the lowest tower, a top onto the tallest one without a top. */
function autoCol(cols: Block[][], kind: Kind) {
  const mid = (cols.length - 1) / 2
  const pick = cols
    .map((c, i) => ({ i, h: cubes(c), capped: capped(c) }))
    .filter((c) => kind !== 'spire' || !c.capped)
    .sort((a, b) => (kind === 'spire' ? b.h - a.h : a.h - b.h) || Math.abs(a.i - mid) - Math.abs(b.i - mid))
  return pick[0]?.i ?? 0
}
function put(cols: Block[][], col: number, block: Block) {
  return cols.map((c, i) => {
    if (i !== col) return c
    const top = c.findIndex((b) => b.kind === 'spire')
    return block.kind === 'spire' || top < 0 ? [...c, block] : [...c.slice(0, top), block, ...c.slice(top)]
  })
}
function built(upTo: number, nCols: number, rows: number, lit: boolean) {
  let cols: Block[][] = Array.from({ length: nCols }, () => [])
  let id = 100
  for (const load of BUILT.slice(0, upTo))
    for (const [kind, want] of load) {
      const col = findCol(cols, kind, Math.min(want, nCols - 1), rows)
      cols = put(cols, col, { id: id++, kind, light: lit && id % 3 === 0 ? id % LIGHTS.length : -1 })
    }
  return cols
}
/** A sled's pieces, in a new order each time; the slide always rides on top, where she can see it. */
const items = (load: number): Item[] => {
  const kinds = LOADS[load] ?? []
  const mixed = [...shuffle(kinds.filter((k) => k !== 'slide')), ...kinds.filter((k) => k === 'slide')]
  return mixed.map((kind, slot) => ({ id: load * 10 + slot, kind, slot }))
}

const tween = (from: number, to: number, duration: number, onUpdate: (v: number) => void, ease: 'linear' | 'easeIn' | 'easeInOut' | 'easeOut' = 'easeInOut') =>
  new Promise<void>((res) => void animate(from, to, { duration, ease, onUpdate, onComplete: res }))

export function Yard({ start, onSection, onDone, setProgress }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  const timers = useTimers()
  const alive = useAlive()
  const landscape = useLandscape()
  const field = useRef<HTMLDivElement>(null)
  const { width: fw, height: fh } = useElementSize(field)
  const tiger = useRef<PuppetHandle>(null)
  const tigerBox = useRef<HTMLDivElement>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const riding = useRef(false)
  const idleAt = useRef(Date.now())
  const said = useRef({ first: false, tall: false, glow: false, ready: false })
  const hats = useRef(0)
  const pokes = useRef(0)

  // Every piece stays finger-sized (88 px on an iPad, 64 px on a phone), so a small phone gets four towers instead of
  // five and a short screen three blocks up instead of four.
  const [shape] = useState(() => {
    const w = window.innerWidth
    const h = window.innerHeight
    const phone = Math.min(w, h) < 500
    return { cols: phone && (h > w || w < 700) ? 4 : 5, rows: (w > h && h < 560) || (h > w && h < 740) ? 3 : 4 }
  })
  const COLS = shape.cols
  const ROWS = shape.rows
  const first = start ?? 'build'
  const [phase, setPhase] = useState<Phase>(first)
  const [cols, setCols] = useState<Block[][]>(() => built(LOAD_OF[first], COLS, ROWS, first === 'party'))
  const [sled, setSled] = useState<Item[]>(() => items(LOAD_OF[first]))
  const [load, setLoad] = useState(LOAD_OF[first])
  const [slide, setSlide] = useState<{ from?: { x: number; y: number } } | null>(LOAD_OF[first] > 2 ? {} : null)
  const [night, setNight] = useState(first === 'night' || first === 'party')
  const [festival, setFestival] = useState(false)
  const [prompt, setPrompt] = useState<Line | null>(first === 'night' ? I.night : first === 'party' ? null : I.build)
  const [hat, setHat] = useState<Kind | null>(null)
  const [nudge, setNudge] = useState(0)
  const [breath, setBreath] = useState(0)
  const [fire, setFire] = useState<{ id: number; x: number; y: number; color: string }[]>([])
  const [poofs, setPoofs] = useState<{ id: number; x: number; y: number }[]>([])
  const colsRef = useRef(cols)
  colsRef.current = cols

  const all = cols.flat()
  const lit = all.filter((b) => b.light >= 0).length
  const stars = phase === 'party' ? 5 : Math.min(load, 3) + (lit >= 1 ? 1 : 0) + (lit >= 3 ? 1 : 0)
  useEffect(() => setProgress(stars, TOTAL), [stars])
  useEffect(() => isfx.bed(), [])
  useEffect(() => onSection?.(phase), [phase])

  // --- layout, from the yard's size (in blocks: a block is one `cell`) -------------------------------------------------
  const ready = fw > 0 && fh > 0
  const ground = landscape ? fh * 0.9 : fh * 0.62 // where the castle stands
  const front = landscape ? ground : fh * 0.96 // where the tiger and the sled stand (nearer, on an upright screen)
  const slideCells = landscape ? 1.7 : 1.4
  const sledCols = landscape ? 2 : 3
  const across = landscape ? 1.95 + slideCells + COLS + 0.4 + sledCols + 0.15 : slideCells + COLS + 0.1
  const cell = Math.floor(Math.min((fw * 0.985) / across, (ground - 8) / (ROWS + 1.25), landscape ? Infinity : (front - ground) / 2.4))
  const S = slideCells * cell
  const tigerH = cell * 2.3
  const tigerW = (tigerH * 400) / 480
  const left0 = (fw - (landscape ? across : slideCells + COLS) * cell) / 2
  const tigerX = landscape ? left0 : Math.max(6, fw * 0.04)
  const slideX = landscape ? left0 + 1.95 * cell : left0
  const gridX = slideX + S
  const sledX = landscape ? gridX + (COLS + 0.4) * cell : fw - (sledCols + 0.25) * cell - Math.max(6, fw * 0.03)
  const blockAt = (col: number, row: number) => ({ x: gridX + col * cell, y: ground - (row + 1) * cell })
  // What's left on the sled settles: a piece sits on the ones still under it in its own pile.
  const slotAt = (slot: number) => {
    const under = sled.filter((o) => o.slot % sledCols === slot % sledCols && o.slot < slot).length
    return { x: sledX + (slot % sledCols) * cell, y: front - 0.32 * cell - (under + 1) * cell }
  }
  const geo = useRef({ gridX, cell, ground, slideX, S, tigerX, tigerW, tigerH, front })
  geo.current = { gridX, cell, ground, slideX, S, tigerX, tigerW, tigerH, front }

  const touch = () => (idleAt.current = Date.now())
  const local = (clientX: number, clientY: number) => {
    const r = field.current?.getBoundingClientRect()
    return { x: clientX - (r?.left ?? 0), y: clientY - (r?.top ?? 0) }
  }
  const overTiger = (x: number, y: number) => x > tigerX && x < tigerX + tigerW && y > front - tigerH && y < front
  const wantCol = (x: number) => clamp(Math.floor((x - gridX) / cell), 0, COLS - 1)

  // The outline that shows where the piece in her hand will land.
  const hover = (item: Item | null, clientX = 0, clientY = 0) => {
    const g = ghost.current
    if (!g) return
    const p = local(clientX, clientY)
    if (!item || overTiger(p.x, p.y)) {
      g.style.opacity = '0'
      return
    }
    let x = slideX
    let y = ground - S
    let size = S
    if (item.kind !== 'slide') {
      const col = findCol(colsRef.current, item.kind, wantCol(p.x), ROWS)
      const c = colsRef.current[col]
      const at = blockAt(col, item.kind === 'spire' ? c.length : cubes(c))
      x = at.x
      y = at.y
      size = cell
    }
    g.style.opacity = '1'
    g.style.width = g.style.height = `${size}px`
    g.style.transform = `translate(${x}px, ${y}px)`
  }

  // --- the tiger ---------------------------------------------------------------------------------------------------------
  const setTiger = (x: number, y: number, rot = 0, scale = 1) => {
    if (tigerBox.current) tigerBox.current.style.transform = `translate(${x}px, ${y}px) rotate(${rot}deg) scale(${scale})`
  }
  const tapTiger = () => {
    if (busy.current || riding.current) return
    touch()
    sounds.pop()
    void tiger.current?.play(pokes.current % 2 ? 'shiver' : 'wave')
    setBreath((b) => b + 1)
    void say(I.tapTiger[pokes.current++ % I.tapTiger.length])
  }
  /** He hops up the steps, slides down the chute and lands in the snow. */
  async function ride(line?: Line) {
    if (riding.current || !slide) return
    riding.current = true
    const g = geo.current
    const seat = { x: g.tigerX + g.tigerW / 2, y: g.front }
    const top = { x: g.slideX + SLIDE_TOP.x * g.S - seat.x, y: g.ground - g.S + SLIDE_TOP.y * g.S - seat.y }
    const end = { x: g.slideX + SLIDE_END.x * g.S - seat.x, y: g.ground - g.S + SLIDE_END.y * g.S - seat.y }
    const mid = { x: g.slideX + 0.36 * g.S - seat.x, y: g.ground - g.S + 0.42 * g.S - seat.y }
    const small = 0.62
    if (tigerBox.current) tigerBox.current.style.zIndex = '40'
    void tiger.current?.play('hop')
    sounds.whoosh()
    await tween(0, 1, 0.6, (v) => setTiger(top.x * v, top.y * v - Math.sin(v * Math.PI) * g.cell * 0.9, 0, 1 - (1 - small) * v), 'easeOut')
    if (!alive()) return
    await wait(250)
    if (!alive()) return
    void tiger.current?.play('whee')
    isfx.whoosh()
    if (line) void say(line)
    await tween(0, 1, 0.85, (v) => {
      const u = 1 - v
      setTiger(u * u * top.x + 2 * u * v * mid.x + v * v * end.x, u * u * top.y + 2 * u * v * mid.y + v * v * end.y, -16 * Math.sin(v * Math.PI), small)
    }, 'easeIn')
    if (!alive()) return
    isfx.poof()
    setPoofs((p) => [...p, { id: Date.now(), x: seat.x + end.x, y: seat.y + end.y }])
    await wait(350)
    if (!alive()) return
    void tiger.current?.play('hop')
    await tween(0, 1, 0.55, (v) => setTiger(end.x * (1 - v), end.y * (1 - v) - Math.sin(v * Math.PI) * g.cell * 0.6, 0, small + (1 - small) * v))
    setTiger(0, 0)
    if (tigerBox.current) tigerBox.current.style.zIndex = '6'
    riding.current = false
  }

  // --- stacking ----------------------------------------------------------------------------------------------------------
  /** A piece leaves the sled and lands: on a tower, beside the castle (the slide) or, for a moment, on the tiger. */
  const shown = useRef<{ id: number; at: number }>({ id: -1, at: 0 })
  /** A tap on a sled piece shows where it would go (dragging is the game); a second tap on it sends it there. */
  const peek = (item: Item, clientX: number, clientY: number) => {
    touch()
    if (shown.current.id === item.id && Date.now() - shown.current.at < 2500) return drop(item, clientX, clientY, true)
    shown.current = { id: item.id, at: Date.now() }
    isfx.ting(1.26)
    const g = ghost.current
    const col = autoCol(colsRef.current, item.kind)
    const c = colsRef.current[col]
    const at = item.kind === 'slide' ? { x: slideX, y: ground - S } : blockAt(col, item.kind === 'spire' ? c.length : cubes(c))
    if (g) {
      g.style.opacity = '1'
      g.style.width = g.style.height = `${item.kind === 'slide' ? S : cell}px`
      g.style.transform = `translate(${at.x}px, ${at.y}px)`
    }
    timers.later(() => shown.current.id === item.id && Date.now() - shown.current.at >= 2400 && hover(null), 2500)
  }
  const drop = (item: Item, clientX: number, clientY: number, tapped = false) => {
    if (busy.current) return
    touch()
    hover(null)
    const p = local(clientX, clientY)
    const from = { x: p.x - cell / 2, y: p.y - cell / 2 }
    const rest = sled.filter((s) => s.id !== item.id)
    setSled(rest)
    if (item.kind === 'slide') {
      setSlide({ from: { x: p.x - S / 2, y: p.y - S / 2 } })
      timers.later(() => void tiger.current?.play('cheer'), 300)
    } else if (!tapped && overTiger(p.x, p.y)) {
      // A hat! He looks up at it, shivers it off, and it hops onto the castle by itself.
      setHat(item.kind)
      isfx.clink()
      void tiger.current?.play('lookUp')
      setBreath((b) => b + 1)
      void say(I.hat[hats.current++ % I.hat.length])
      timers.later(() => {
        setHat(null)
        isfx.boing()
        land(item, autoCol(colsRef.current, item.kind), { x: tigerX + tigerW / 2 - cell / 2, y: front - tigerH - cell * 0.5 })
      }, 1050)
    } else {
      const want = tapped ? autoCol(colsRef.current, item.kind) : wantCol(p.x)
      const col = findCol(colsRef.current, item.kind, want, ROWS)
      if (col !== want) isfx.boing()
      land(item, col, from)
    }
    if (rest.length === 0) timers.later(nextLoad, item.kind !== 'slide' && !tapped && overTiger(p.x, p.y) ? 2400 : 1300)
  }
  const land = (item: Item, col: number, from: { x: number; y: number }) => {
    const next = put(colsRef.current, col, { id: item.id, kind: item.kind, light: -1, from })
    colsRef.current = next
    setCols(next)
    if (!said.current.first) {
      said.current.first = true
      timers.later(() => void say(I.first), 350)
      timers.later(() => void tiger.current?.play('hop'), 350)
    } else if (!said.current.tall && cubes(next[col]) >= ROWS) {
      said.current.tall = true
      timers.later(() => void say(I.tall), 350)
      timers.later(() => void tiger.current?.play('cheer'), 350)
    } else if (item.id % 2) timers.later(() => void tiger.current?.play('nod'), 350)
  }
  /** The sled is empty: it slides away and the next one slides in, or night falls. */
  const nextLoad = () => {
    if (!alive()) return
    const n = load + 1
    setLoad(n)
    sounds.correct()
    if (n < LOADS.length) {
      setSled(items(n))
      setPhase(n === 1 ? 'tops' : 'slide')
      timers.later(() => isfx.sled(), 250)
      timers.later(() => void say(n === 1 ? I.tops : I.slide), 700)
      timers.later(() => void tiger.current?.play('cheer'), 700)
    } else {
      setPrompt(null)
      setPhase('night')
      setNight(true)
      isfx.dusk()
      timers.later(() => setPrompt(I.night), 2000)
    }
    touch()
  }

  // --- lights --------------------------------------------------------------------------------------------------------------
  const tapBlock = (b: Block, row: number) => {
    touch()
    if (phase === 'party') {
      // The festival: every tap on the castle sends up another firework.
      const g = geo.current
      isfx.firework()
      setFire((f) => [...f.slice(-8), { id: Date.now(), x: g.gridX + g.cell * (0.5 + Math.random() * (COLS - 1)), y: g.ground - g.cell * (ROWS + 0.8 + Math.random()), color: LIGHTS[Math.max(0, b.light)] }])
      return
    }
    if (busy.current || phase !== 'night') {
      isfx.ting(NOTE[row % NOTE.length])
      return
    }
    const light = (b.light + 1) % LIGHTS.length
    setCols((cs) => cs.map((c) => c.map((x) => (x.id === b.id ? { ...x, light } : x))))
    isfx.glow(NOTE[light])
    if (!said.current.glow) {
      said.current.glow = true
      void say(I.glow)
      void tiger.current?.play('cheer')
    }
  }
  useEffect(() => {
    if (phase !== 'night' || lit < 3 || said.current.ready) return
    said.current.ready = true
    timers.later(() => void say(I.ready, { interrupt: false }), 900)
  }, [lit, phase])

  // --- the festival: every light comes on, fireworks, and the tiger slides down ------------------------------------------
  async function party() {
    if (busy.current) return
    busy.current = true
    setPrompt(null)
    setPhase('party')
    const dark = colsRef.current.flatMap((c, col) => c.map((b, row) => ({ b, col, row }))).filter((x) => x.b.light < 0).sort((a, b) => a.row - b.row || a.col - b.col)
    dark.forEach(({ b, col, row }, i) =>
      timers.later(() => {
        setCols((cs) => cs.map((c) => c.map((x) => (x.id === b.id ? { ...x, light: (col + row) % LIGHTS.length } : x))))
        sounds.note(i % 11)
      }, 200 + i * 120),
    )
    await wait(500 + dark.length * 120)
    if (!alive()) return
    const g = geo.current
    const boom = (k: number) => {
      isfx.firework()
      setFire((f) => [...f, { id: Date.now() + k, x: g.gridX + g.cell * (0.6 + ((k * 1.7) % (COLS - 1))), y: g.ground - g.cell * (ROWS + 1.1 + (k % 2) * 0.5), color: LIGHTS[(k * 2) % LIGHTS.length] }])
    }
    ;[0, 400, 800, 1300, 1900, 2600, 3300, 4000].forEach((ms, k) => timers.later(() => boom(k), ms))
    setFestival(true)
    burst()
    void tiger.current?.play('cheer')
    await say(I.wow)
    if (!alive()) return
    await ride(I.whee)
    if (!alive()) return
    void tiger.current?.play('wave')
    await say(I.end)
    setProgress(TOTAL, TOTAL)
    await wait(500)
    if (alive()) onDone()
  }
  useEffect(() => {
    // A deep link straight to the payoff waits until the yard has a size.
    if (ready && start === 'party') void party()
  }, [ready])

  // Life while she plays: his breath in the cold, a shiver now and then, and a nudge if she has stopped.
  useEffect(() => {
    const t = timers.every(() => {
      if (busy.current || riding.current) return
      const quiet = Date.now() - idleAt.current
      if (quiet > 9000) {
        idleAt.current = Date.now()
        const hint = phase === 'night' ? (lit >= 3 ? I.ready : I.night) : I.hint
        setNudge((n) => n + 1)
        if (spendHint(hint)) void say(hint, { interrupt: false })
      } else if (quiet > 4000 && Math.random() < 0.5) {
        void tiger.current?.play('shiver')
        setBreath((b) => b + 1)
      }
    }, 3000)
    return () => clearInterval(t)
  }, [phase, lit])

  // --- render ------------------------------------------------------------------------------------------------------------
  const building = phase !== 'night' && phase !== 'party'
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      <IceScene night={night} festival={festival} />
      <style>{`@media (max-height: 560px) { .ice-prompt { padding-left: 250px !important; } .ice-field { top: 62px !important; } }`}</style>
      {prompt && (
        <div className="ice-prompt" style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', padding: '0 12px', zIndex: 20, pointerEvents: 'none' }}>
          <div style={{ pointerEvents: 'auto' }}>
            <PromptBubble text={prompt} />
          </div>
        </div>
      )}
      <div ref={field} className="ice-field" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, top: 'calc(var(--top-clear) + 84px)', pointerEvents: 'none' }}>
        {ready && (
          <>
            {/* where the piece in her hand will land */}
            <div ref={ghost} aria-hidden style={{ position: 'absolute', left: 0, top: 0, opacity: 0, border: '4px dashed #fff', borderRadius: '17%', boxSizing: 'border-box', background: '#ffffff3d', zIndex: 2, transition: 'opacity .15s', pointerEvents: 'none' }} />
            {/* the ice floor the castle stands on: it shows where the towers go */}
            <div aria-hidden style={{ position: 'absolute', left: gridX - cell * 0.12, top: ground - cell * 0.07, width: (COLS + 0.24) * cell, height: cell * 0.2, borderRadius: cell * 0.1, background: 'linear-gradient(#D4EEFC, #B4DCF4)', boxShadow: 'inset 0 3px 0 #ffffffcc', zIndex: 1 }} />
            {Array.from({ length: COLS - 1 }, (_, i) => (
              <div key={i} aria-hidden style={{ position: 'absolute', left: gridX + (i + 1) * cell - 2, top: ground - cell * 0.05, width: 4, height: cell * 0.14, borderRadius: 2, background: '#9FD0EE', zIndex: 1 }} />
            ))}
            {slide && (
              <motion.div
                role="button"
                aria-label="ice slide in the castle"
                onClick={() => {
                  touch()
                  if (!busy.current) void ride(I.whee)
                }}
                initial={slide.from ? { ...slide.from, scale: 0.5 } : false}
                animate={{ x: slideX, y: ground - S, scale: 1 }}
                transition={{ type: 'spring', bounce: 0.35, duration: 0.7 }}
                onAnimationComplete={() => slide.from && isfx.clink()}
                style={{ position: 'absolute', left: 0, top: 0, width: S, height: S, zIndex: 3, pointerEvents: 'auto', cursor: 'pointer', willChange: 'transform' }}
              >
                <Slide lit={night} />
              </motion.div>
            )}
            {cols.map((c, col) => c.map((b, row) => <Placed key={b.id} block={b} at={blockAt(col, row)} size={cell} row={row} onTap={() => tapBlock(b, row)} />))}
            {/* the sled and what's left on it */}
            <AnimatePresence>
              {load < LOADS.length && (
                <motion.div key={load} initial={{ x: fw }} animate={{ x: 0 }} exit={{ x: fw }} transition={{ type: 'spring', bounce: 0.2, duration: 0.9 }} style={{ position: 'absolute', inset: 0, zIndex: 12, willChange: 'transform' }}>
                  <div style={{ position: 'absolute', left: sledX - cell * 0.15, top: front - cell * 0.34, width: (sledCols + 0.3) * cell, height: cell * 0.34 }}>
                    <Sled />
                  </div>
                  {sled.map((item) => (
                    <OnSled key={item.id} item={item} at={slotAt(item.slot)} size={cell} nudge={nudge} onHover={hover} onDrop={drop} onPeek={peek} />
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
            <div ref={tigerBox} style={{ position: 'absolute', left: tigerX, top: front - tigerH + 4, width: tigerW, height: tigerH, zIndex: 6, transformOrigin: '50% 97%', pointerEvents: 'auto', willChange: 'transform' }}>
              <Tiger ref={tiger} height="100%" onTap={tapTiger} />
              <AnimatePresence>
                {hat && (
                  <motion.div key="hat" initial={{ y: -cell * 0.4, rotate: -8 }} animate={{ y: 0, rotate: [-8, 6, -4, 5, -3] }} exit={{ y: -cell * 0.7, opacity: 0 }} transition={{ duration: 0.9 }} style={{ position: 'absolute', left: tigerW / 2 - cell * 0.4, top: tigerH * 0.155 - cell * 0.8, width: cell * 0.8, height: cell * 0.8, pointerEvents: 'none' }}>
                    <IcePiece kind={hat} />
                  </motion.div>
                )}
              </AnimatePresence>
              {/* his breath in the cold */}
              {breath > 0 && (
                <motion.div key={breath} initial={{ opacity: 0.85, scale: 0.4, x: 0, y: 0 }} animate={{ opacity: 0, scale: 1.5, x: tigerW * 0.3, y: -tigerH * 0.08 }} transition={{ duration: 1.6, ease: 'easeOut' }} style={{ position: 'absolute', left: '58%', top: '44%', width: tigerW * 0.26, height: tigerW * 0.18, borderRadius: '50%', background: 'radial-gradient(closest-side, #ffffffee, #ffffff00)', pointerEvents: 'none', willChange: 'transform, opacity' }} />
              )}
            </div>
            {poofs.map((p) => (
              <SnowPoof key={p.id} x={p.x} y={p.y} size={cell} />
            ))}
            {fire.map((f) => (
              <Firework key={f.id} x={f.x} y={f.y} size={cell} color={f.color} />
            ))}
          </>
        )}
      </div>
      <AnimatePresence>{phase === 'night' && lit >= 3 && <HudButton key="done" role="done" icon="check" label="The castle is ready" slot="bottom-right" pulse delay={0.4} onClick={() => void party()} />}</AnimatePresence>
      {/* While she builds, a tap on a placed block only rings: say so to the robots too. */}
      <span hidden data-ice-phase={phase} data-ice-building={building} />
    </div>
  )
}

/** A piece waiting on the sled. Drag it off and let go; a tap hops it and shows its place, a second tap sends it. */
function OnSled({ item, at, size, nudge, onHover, onDrop, onPeek }: { item: Item; at: { x: number; y: number }; size: number; nudge: number; onHover: (item: Item | null, x?: number, y?: number) => void; onDrop: (item: Item, x: number, y: number, tapped?: boolean) => void; onPeek: (item: Item, x: number, y: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const c = useAnimationControls()
  const centre = () => {
    const r = ref.current!.getBoundingClientRect()
    return [r.left + r.width / 2, r.top + r.height / 2] as const
  }
  usePointerDrag(ref, {
    onStart: () => {
      isfx.pick()
      if (ref.current) ref.current.style.zIndex = '30'
    },
    onMove: (i) => {
      if (ref.current) ref.current.style.transform = `translate(${i.dx}px, ${i.dy}px) scale(${FEEL.lift}) rotate(${clamp(i.dx * FEEL.tilt, -10, 10)}deg)`
      onHover(item, ...centre())
    },
    onEnd: () => onDrop(item, ...centre()),
    onTap: () => {
      void c.start({ y: [0, -size * 0.22, 0], transition: { duration: 0.35 } })
      onPeek(item, ...centre())
    },
    onCancel: () => {
      if (ref.current) ref.current.style.transform = ''
      onHover(null)
    },
  })
  useEffect(() => {
    if (nudge) void c.start({ y: [0, -size * 0.18, 0, -size * 0.08, 0], transition: { duration: 0.7, delay: item.slot * 0.08 } })
  }, [nudge])
  return (
    <div ref={ref} role="button" aria-label={LABEL[item.kind]} style={{ position: 'absolute', left: at.x, top: at.y, width: size, height: size, pointerEvents: 'auto', cursor: 'grab', willChange: 'transform', transition: 'top .25s ease-in' }}>
      <motion.div animate={c} style={{ position: 'absolute', inset: 0 }}>
        <IcePiece kind={item.kind} />
      </motion.div>
    </div>
  )
}

/** A piece in the castle. It falls from where she let go, lands with a clink and a squash, and rings (or lights) on a tap. */
function Placed({ block, at, size, row, onTap }: { block: Block; at: { x: number; y: number }; size: number; row: number; onTap: () => void }) {
  const c = useAnimationControls()
  const landed = useRef(!block.from)
  const q = FEEL.squash
  return (
    <motion.div
      role="button"
      aria-label={`${LABEL[block.kind]} in the castle`}
      onClick={() => {
        void c.start({ scaleX: [1, 1 + q * 0.5, 1 - q * 0.2, 1], scaleY: [1, 1 - q * 0.6, 1 + q * 0.25, 1], transition: { duration: 0.4 } })
        onTap()
      }}
      initial={block.from ?? false}
      animate={{ x: at.x, y: at.y }}
      transition={{ x: { duration: FEEL.fall * 0.7, ease: 'easeOut' }, y: { duration: FEEL.fall, ease: [0.5, 0, 1, 0.6] } }}
      onAnimationComplete={() => {
        if (landed.current) return
        landed.current = true
        isfx.clink()
        void c.start({ scaleX: [1 + q, 1 - q * 0.3, 1], scaleY: [1 - q, 1 + q * 0.4, 1], transition: { duration: 0.35 } })
      }}
      style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, zIndex: block.light >= 0 ? 4 : 5, pointerEvents: 'auto', cursor: 'pointer', willChange: 'transform' }}
      data-row={row}
    >
      <motion.div animate={c} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%' }}>
        <IcePiece kind={block.kind} light={block.light} />
      </motion.div>
    </motion.div>
  )
}

/** A puff of snow where the tiger lands. */
function SnowPoof({ x, y, size }: { x: number; y: number; size: number }) {
  const bits = Array.from({ length: 10 }, (_, i) => ({ dx: (i - 4.5) * size * 0.22, dy: -size * (0.5 + ((i * 7) % 5) * 0.16), r: size * (0.14 + (i % 3) * 0.05) }))
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 41, pointerEvents: 'none' }}>
      {bits.map((b, i) => (
        <motion.div key={i} initial={{ x: 0, y: 0, opacity: 1, scale: 0.4 }} animate={{ x: b.dx, y: [0, b.dy, b.dy * 0.4], opacity: [1, 1, 0], scale: 1 }} transition={{ duration: 0.9, ease: 'easeOut' }} style={{ position: 'absolute', width: b.r, height: b.r, borderRadius: '50%', background: '#fff', boxShadow: `0 0 0 2px ${INK}22` }} />
      ))}
    </div>
  )
}

/** One firework over the castle: sparks flying out from a point and fading. */
function Firework({ x, y, size, color }: { x: number; y: number; size: number; color: string }) {
  return (
    <div style={{ position: 'absolute', left: x, top: y, zIndex: 42, pointerEvents: 'none' }}>
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        const d = size * (i % 2 ? 2.3 : 1.5)
        return <motion.div key={i} initial={{ x: 0, y: 0, opacity: 1, scale: 0.3 }} animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d + size * 0.3, opacity: [1, 1, 0], scale: [0.3, 1, 0.6] }} transition={{ duration: 1.3, ease: 'easeOut' }} style={{ position: 'absolute', left: -size * 0.12, top: -size * 0.12, width: size * 0.24, height: size * 0.24, borderRadius: '50%', background: i % 3 ? color : '#FFF6CC', willChange: 'transform, opacity' }} />
      })}
    </div>
  )
}
