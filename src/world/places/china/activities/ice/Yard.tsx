// The castle yard: the tiger, the sled of ice and everything she builds, kept in one place so the castle carries from
// the first block to the festival. The verb is stacking: she drags a piece off the sled and lets go, and it drops onto
// the tower under it. Whatever is on top of a tower can be picked up again and moved. Three sleds make it richer (plain
// blocks and the door; windows and pointy tops; more blocks and a star), then night falls and a tap on any piece lights it, a new colour
// each tap. Nothing is wrong: a block on a full tower hops to the next one, a block under a pointy top lifts the top,
// a block on the tiger is a hat.
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { burst, clamp, say, shuffle, sounds, spendHint, useAlive, useElementSize, useLandscape, usePointerDrag, useTimers, wait, type Line, type PuppetHandle } from '../../../../../sdk'
import { HudButton } from '../../../../kit/Hud'
import { knobs } from '../../../../kit/knobs'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { INK } from '../../puppets/ink'
import { Tiger } from '../../puppets/Tiger'
import type { ActivityProps } from '../../Place'
import { IcePiece, isTop, LIGHTS, Sled, type Kind } from './pieces'
import { IceScene } from './Scene'
import { isfx } from './sfx'

const I = L.ice
const TOTAL = 6
export type Phase = 'build' | 'tops' | 'door' | 'night' | 'party'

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
type Point = { x: number; y: number }

/** What each sled brings. */
const LOADS: Kind[][] = [
  ['gate', 'cube', 'cube', 'cube', 'cube', 'cube'],
  ['window', 'spire', 'window', 'cube', 'spire', 'window'],
  ['cube', 'cube', 'spire', 'cube', 'spire', 'star'],
]
const LOAD_OF: Record<Phase, number> = { build: 0, tops: 1, door: 2, night: 3, party: 3 }
const LABEL: Record<Kind, string> = { cube: 'ice block', window: 'window block', gate: 'door block', spire: 'pointy top', star: 'star top' }
/** A castle already built up to each sled, for deep links: [piece, the tower it was dropped on]. */
const BUILT: [Kind, number][][] = [
  [['cube', 0], ['cube', 1], ['cube', 1], ['gate', 2], ['cube', 3], ['cube', 4]],
  [['window', 1], ['window', 2], ['window', 3], ['cube', 2], ['spire', 1], ['spire', 3]],
  [['cube', 5], ['cube', 0], ['cube', 4], ['spire', 0], ['spire', 4], ['star', 2]],
]
/** Each colour's note, and each row's: a five-note scale, so any castle sounds nice. */
const NOTE = [1, 1.122, 1.26, 1.498, 1.682, 2]

const cubes = (c: Block[]) => c.filter((b) => !isTop(b.kind)).length
const capped = (c: Block[]) => c.some((b) => isTop(b.kind))
/** The tower a piece lands on: the one under it, or the nearest one with room (a top closes a tower to other tops,
 *  never to blocks: a block slips in under it). */
function findCol(cols: Block[][], kind: Kind, want: number, rows: number) {
  const ok = (c: Block[]) => (isTop(kind) ? !capped(c) : cubes(c) < rows)
  const order = cols.map((_, i) => i).sort((a, b) => Math.abs(a - want) - Math.abs(b - want) || a - b)
  return order.find((i) => ok(cols[i])) ?? want
}
/** Where a tapped piece goes by itself: a block onto the lowest tower, a top onto the tallest one without a top. */
function autoCol(cols: Block[][], kind: Kind) {
  const mid = (cols.length - 1) / 2
  const pick = cols
    .map((c, i) => ({ i, h: cubes(c), capped: capped(c) }))
    .filter((c) => !isTop(kind) || !c.capped)
    .sort((a, b) => (isTop(kind) ? b.h - a.h : a.h - b.h) || Math.abs(a.i - mid) - Math.abs(b.i - mid))
  return pick[0]?.i ?? 0
}
function put(cols: Block[][], col: number, block: Block) {
  return cols.map((c, i) => {
    if (i !== col) return c
    const top = c.findIndex((b) => isTop(b.kind))
    return isTop(block.kind) || top < 0 ? [...c, block] : [...c.slice(0, top), block, ...c.slice(top)]
  })
}
const without = (cols: Block[][], id: number) => cols.map((c) => c.filter((b) => b.id !== id))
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
/** A sled's pieces, in a new order each time. A wide castle (seven towers) gets two more blocks on every sled. */
function items(load: number, wide: boolean): Item[] {
  if (load >= LOADS.length) return []
  const mixed = shuffle([...LOADS[load], ...(wide ? (['cube', 'cube'] as Kind[]) : [])])
  // Tops ride on top of the piles: nothing sits on a point.
  return [...mixed.filter((k) => !isTop(k)), ...mixed.filter(isTop)].map((kind, slot) => ({ id: load * 10 + slot, kind, slot }))
}

export function Yard({ start, onSection, onDone, setProgress }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  const timers = useTimers()
  const alive = useAlive()
  const landscape = useLandscape()
  const field = useRef<HTMLDivElement>(null)
  const { width: fw, height: fh } = useElementSize(field)
  const tiger = useRef<PuppetHandle>(null)
  const ghost = useRef<HTMLDivElement>(null)
  const busy = useRef(false)
  const idleAt = useRef(Date.now())
  const said = useRef({ first: false, tall: false, glow: false, ready: false })
  const hats = useRef(0)
  const pokes = useRef(0)
  const moved = useRef(1000)

  // Every piece stays finger-sized (88 px on an iPad, 64 px on a phone) whichever way up the screen is, and the castle
  // survives a turn of the screen: a phone gets five towers three blocks high, an iPad or a Mac seven towers of four.
  const [shape] = useState(() => (Math.min(window.innerWidth, window.innerHeight) < 500 ? { cols: 5, rows: 3 } : { cols: 7, rows: 4 }))
  const COLS = shape.cols
  const ROWS = shape.rows
  const first = start ?? 'build'
  const [phase, setPhase] = useState<Phase>(first)
  const [cols, setCols] = useState<Block[][]>(() => built(LOAD_OF[first], COLS, ROWS, first === 'party'))
  const [sled, setSled] = useState<Item[]>(() => items(LOAD_OF[first], COLS > 5))
  const [load, setLoad] = useState(LOAD_OF[first])
  const [night, setNight] = useState(first === 'night' || first === 'party')
  const [festival, setFestival] = useState(false)
  const [prompt, setPrompt] = useState<Line | null>(first === 'night' ? I.night : first === 'party' ? null : I.build)
  const [hat, setHat] = useState<Kind | null>(null)
  const [nudge, setNudge] = useState(0)
  const [breath, setBreath] = useState(0)
  const [fire, setFire] = useState<{ id: number; x: number; y: number; color: string }[]>([])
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
  const sledCols = landscape ? 2 : COLS > 5 ? 4 : 3 // an upright screen has two rows of room under the castle
  const across = landscape ? 1.95 + COLS + 0.3 + sledCols + 0.1 : COLS + 0.1
  const cell = Math.floor(Math.min((fw * 0.985) / across, (ground - 8) / (ROWS + 1.25), landscape ? Infinity : (front - ground) / 2.4))
  const tigerH = cell * 2.3
  const tigerW = (tigerH * 400) / 480
  const left0 = (fw - (landscape ? across : COLS) * cell) / 2
  const tigerX = landscape ? left0 : Math.max(6, fw * 0.04)
  const gridX = landscape ? left0 + 1.95 * cell : left0
  const sledX = landscape ? gridX + (COLS + 0.3) * cell : fw - (sledCols + 0.25) * cell - Math.max(6, fw * 0.03)
  const blockAt = (col: number, row: number) => ({ x: gridX + col * cell, y: ground - (row + 1) * cell })
  // What's left on the sled settles: a piece sits on the ones still under it in its own pile.
  const slotAt = (slot: number) => {
    const under = sled.filter((o) => o.slot % sledCols === slot % sledCols && o.slot < slot).length
    return { x: sledX + (slot % sledCols) * cell, y: front - 0.32 * cell - (under + 1) * cell }
  }
  const geo = useRef({ gridX, cell, ground })
  geo.current = { gridX, cell, ground }

  const touch = () => (idleAt.current = Date.now())
  const local = (clientX: number, clientY: number) => {
    const r = field.current?.getBoundingClientRect()
    return { x: clientX - (r?.left ?? 0), y: clientY - (r?.top ?? 0) }
  }
  const overTiger = (x: number, y: number) => x > tigerX && x < tigerX + tigerW * 0.9 && y > front - tigerH && y < front
  // The tower under the middle of the piece she holds (anywhere left of the castle is its first tower, right its last).
  const wantCol = (x: number) => clamp(Math.floor((x - gridX) / cell), 0, COLS - 1)
  const landing = (from: Block[][], kind: Kind, col: number) => blockAt(col, isTop(kind) ? from[col].length : cubes(from[col]))

  // The marker that shows where the piece in her hand will land.
  const mark = (at: Point | null) => {
    const g = ghost.current
    if (!g) return
    g.style.opacity = at ? '1' : '0'
    if (!at) return
    g.style.width = g.style.height = `${cell}px`
    g.style.transform = `translate(${at.x}px, ${at.y}px)`
  }
  /** While she drags: `skip` is the placed block in her hand, which isn't on its tower any more. */
  const hover = (kind: Kind | null, clientX = 0, clientY = 0, skip?: number) => {
    const p = local(clientX, clientY)
    if (!kind || (skip === undefined && overTiger(p.x, p.y))) return mark(null)
    const from = skip === undefined ? colsRef.current : without(colsRef.current, skip)
    mark(landing(from, kind, findCol(from, kind, wantCol(p.x), ROWS)))
  }

  // --- the tiger ---------------------------------------------------------------------------------------------------------
  const tapTiger = () => {
    if (busy.current) return
    touch()
    sounds.pop()
    void tiger.current?.play(pokes.current % 2 ? 'shiver' : 'wave')
    setBreath((b) => b + 1)
    void say(I.tapTiger[pokes.current++ % I.tapTiger.length])
  }

  // --- stacking ----------------------------------------------------------------------------------------------------------
  const shown = useRef<{ id: number; at: number }>({ id: -1, at: 0 })
  /** A tap on a sled piece shows where it would go (dragging is the game); a second tap on it sends it there. */
  const peek = (item: Item, clientX: number, clientY: number) => {
    touch()
    if (shown.current.id === item.id && Date.now() - shown.current.at < 2500) return drop(item, clientX, clientY, true)
    shown.current = { id: item.id, at: Date.now() }
    isfx.ting(1.26)
    mark(landing(colsRef.current, item.kind, autoCol(colsRef.current, item.kind)))
    timers.later(() => shown.current.id === item.id && Date.now() - shown.current.at >= 2400 && mark(null), 2500)
  }
  /** A piece leaves the sled and lands on a tower or, for a moment, on the tiger. */
  const drop = (item: Item, clientX: number, clientY: number, tapped = false) => {
    if (busy.current) return
    touch()
    mark(null)
    const p = local(clientX, clientY)
    const from = { x: p.x - cell / 2, y: p.y - cell / 2 }
    const rest = sled.filter((s) => s.id !== item.id)
    const onTiger = !tapped && overTiger(p.x, p.y)
    setSled(rest)
    if (onTiger) {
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
    if (rest.length === 0) timers.later(nextLoad, onTiger ? 2400 : 1300)
  }
  const land = (item: { id: number; kind: Kind; light?: number }, col: number, from: Point) => {
    const next = put(colsRef.current, col, { id: item.id, kind: item.kind, light: item.light ?? -1, from })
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
  /** She picked the top piece off a tower and let go of it somewhere else: it lands there, keeping its light. */
  const move = (b: Block, clientX: number, clientY: number) => {
    touch()
    mark(null)
    const p = local(clientX, clientY)
    const rest = without(colsRef.current, b.id)
    const want = wantCol(p.x)
    const col = findCol(rest, b.kind, want, ROWS)
    if (col !== want) isfx.boing()
    colsRef.current = rest
    // A new id, so it is a new piece on screen and falls from her finger instead of gliding from its old place.
    land({ id: moved.current++, kind: b.kind, light: b.light }, col, { x: p.x - cell / 2, y: p.y - cell / 2 })
  }
  /** The sled is empty: it slides away and the next one slides in, or night falls. */
  const nextLoad = () => {
    if (!alive()) return
    const n = load + 1
    setLoad(n)
    sounds.correct()
    if (n < LOADS.length) {
      setSled(items(n, COLS > 5))
      setPhase(n === 1 ? 'tops' : 'door')
      timers.later(() => isfx.sled(), 250)
      timers.later(() => void say(n === 1 ? I.tops : I.door), 700)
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

  // --- the festival: every light comes on, the far city lights up, and fireworks go up over the castle ----------------
  async function party() {
    if (busy.current) return
    busy.current = true
    mark(null)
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
    void tiger.current?.play('hop')
    await wait(900)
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
      if (busy.current) return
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
            {/* the ice floor the castle stands on: it shows where the towers go */}
            <div aria-hidden style={{ position: 'absolute', left: gridX - cell * 0.12, top: ground - cell * 0.07, width: (COLS + 0.24) * cell, height: cell * 0.2, borderRadius: cell * 0.1, background: 'linear-gradient(#D4EEFC, #B4DCF4)', boxShadow: 'inset 0 3px 0 #ffffffcc', zIndex: 1 }} />
            {Array.from({ length: COLS - 1 }, (_, i) => (
              <div key={i} aria-hidden style={{ position: 'absolute', left: gridX + (i + 1) * cell - 2, top: ground - cell * 0.05, width: 4, height: cell * 0.14, borderRadius: 2, background: '#9FD0EE', zIndex: 1 }} />
            ))}
            {cols.map((c, col) => c.map((b, row) => <Placed key={b.id} block={b} at={blockAt(col, row)} size={cell} top={row === c.length - 1 && phase !== 'party'} onTap={() => tapBlock(b, row)} onHover={hover} onMove={move} />))}
            {/* where the piece in her hand will land: a pink marker with a white rim and a brown dashed line, so it shows
                on snow, sky and ice alike; above the castle, under the piece she holds */}
            <div ref={ghost} aria-hidden style={{ position: 'absolute', left: 0, top: 0, opacity: 0, borderRadius: '17%', boxSizing: 'border-box', background: '#FF8FB866', border: `4px dashed ${INK}`, boxShadow: '0 0 0 4px #fff, inset 0 0 0 3px #ffffffcc', zIndex: 11, transition: 'opacity .15s', pointerEvents: 'none' }} />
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
            <div style={{ position: 'absolute', left: tigerX, top: front - tigerH + 4, width: tigerW, height: tigerH, zIndex: 6, pointerEvents: 'auto' }}>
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
            {fire.map((f) => (
              <Firework key={f.id} x={f.x} y={f.y} size={cell} color={f.color} />
            ))}
          </>
        )}
      </div>
      <AnimatePresence>{phase === 'night' && lit >= 3 && <HudButton key="done" role="done" icon="check" label="The castle is ready" slot="bottom-right" pulse delay={0.4} onClick={() => void party()} />}</AnimatePresence>
    </div>
  )
}

// A piece is never text to select or a picture to drag out of the page: on a Mac either one steals the drag.
const NO_NATIVE = { touchAction: 'none', userSelect: 'none', WebkitUserSelect: 'none', WebkitTouchCallout: 'none' } as const
const stop = (e: { preventDefault: () => void }) => e.preventDefault()
const held = (el: HTMLElement | null, dx: number, dy: number) => {
  if (el) el.style.transform = `translate(${dx}px, ${dy}px) scale(${FEEL.lift}) rotate(${clamp(dx * FEEL.tilt, -10, 10)}deg)`
}
const centre = (el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  return [r.left + r.width / 2, r.top + r.height / 2] as const
}

/** A piece waiting on the sled. Drag it off and let go; a tap hops it and shows its place, a second tap sends it. */
function OnSled({ item, at, size, nudge, onHover, onDrop, onPeek }: { item: Item; at: Point; size: number; nudge: number; onHover: (kind: Kind | null, x?: number, y?: number) => void; onDrop: (item: Item, x: number, y: number, tapped?: boolean) => void; onPeek: (item: Item, x: number, y: number) => void }) {
  const ref = useRef<HTMLDivElement>(null)
  const c = useAnimationControls()
  const far = useRef(false)
  usePointerDrag(ref, {
    onStart: () => {
      isfx.pick()
      if (ref.current) ref.current.style.zIndex = '30'
    },
    onMove: (i) => {
      far.current = Math.hypot(i.dx, i.dy) > size * 0.6
      held(ref.current, i.dx, i.dy)
      onHover(item.kind, ...centre(ref.current!))
    },
    onEnd: () => onDrop(item, ...centre(ref.current!)),
    onTap: () => {
      void c.start({ y: [0, -size * 0.22, 0], transition: { duration: 0.35 } })
      onPeek(item, ...centre(ref.current!))
    },
    // The browser took the drag away (a lost pointer, a system gesture). If she had already carried the piece off the
    // sled, that is a drop where it is: it never jumps back out of her hand.
    onCancel: () => {
      if (far.current && ref.current) return onDrop(item, ...centre(ref.current))
      if (ref.current) ref.current.style.transform = ''
      onHover(null)
    },
  })
  useEffect(() => {
    if (nudge) void c.start({ y: [0, -size * 0.18, 0, -size * 0.08, 0], transition: { duration: 0.7, delay: item.slot * 0.08 } })
  }, [nudge])
  return (
    <div ref={ref} role="button" aria-label={LABEL[item.kind]} style={{ position: 'absolute', left: at.x, top: at.y, width: size, height: size, pointerEvents: 'auto', cursor: 'grab', willChange: 'transform', transition: 'top .25s ease-in', ...NO_NATIVE }} onDragStart={stop}>
      <motion.div animate={c} style={{ position: 'absolute', inset: 0 }}>
        <IcePiece kind={item.kind} />
      </motion.div>
    </div>
  )
}

/** A piece in the castle. It falls from where she let go, lands with a clink and a squash, and rings (or lights) on a
 *  tap. The piece on `top` of its tower can be dragged off again and put somewhere else. */
function Placed({ block, at, size, top, onTap, onHover, onMove }: { block: Block; at: Point; size: number; top: boolean; onTap: () => void; onHover: (kind: Kind | null, x?: number, y?: number, skip?: number) => void; onMove: (b: Block, x: number, y: number) => void }) {
  const c = useAnimationControls()
  const ref = useRef<HTMLDivElement>(null)
  const grip = useRef<HTMLDivElement>(null)
  const landed = useRef(!block.from)
  const q = FEEL.squash
  const back = () => {
    if (grip.current) grip.current.style.transform = ''
    if (ref.current) ref.current.style.zIndex = ''
    onHover(null)
  }
  usePointerDrag(ref, {
    onStart: () => {
      if (!top) return
      isfx.pick()
      if (ref.current) ref.current.style.zIndex = '30'
    },
    onMove: (i) => {
      if (!top) return
      held(grip.current, i.dx, i.dy)
      onHover(block.kind, ...centre(grip.current!), block.id)
    },
    onEnd: () => (top && grip.current ? onMove(block, ...centre(grip.current)) : back()),
    onTap: () => {
      void c.start({ scaleX: [1, 1 + q * 0.5, 1 - q * 0.2, 1], scaleY: [1, 1 - q * 0.6, 1 + q * 0.25, 1], transition: { duration: 0.4 } })
      onTap()
    },
    onCancel: back,
  })
  return (
    <motion.div
      ref={ref}
      role="button"
      aria-label={`${LABEL[block.kind]} in the castle`}
      initial={block.from ?? false}
      animate={{ x: at.x, y: at.y }}
      transition={{ x: { duration: FEEL.fall * 0.7, ease: 'easeOut' }, y: { duration: FEEL.fall, ease: [0.5, 0, 1, 0.6] } }}
      onAnimationComplete={() => {
        if (landed.current) return
        landed.current = true
        isfx.clink()
        void c.start({ scaleX: [1 + q, 1 - q * 0.3, 1], scaleY: [1 - q, 1 + q * 0.4, 1], transition: { duration: 0.35 } })
      }}
      style={{ position: 'absolute', left: 0, top: 0, width: size, height: size, zIndex: block.light >= 0 ? 4 : 5, pointerEvents: 'auto', cursor: top ? 'grab' : 'pointer', willChange: 'transform', ...NO_NATIVE }}
      onDragStart={stop}
      data-top={top || undefined}
    >
      <div ref={grip} style={{ position: 'absolute', inset: 0 }}>
        <motion.div animate={c} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 100%' }}>
          <IcePiece kind={block.kind} light={block.light} />
        </motion.div>
      </div>
    </motion.div>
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
