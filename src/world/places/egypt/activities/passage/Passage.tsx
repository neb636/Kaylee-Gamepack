// Secret Pyramid Passage: a torch-lit maze. She drags Miu through dark tunnels; the torchlight shows the painted walls
// around her, and dead ends hide surprises (a sleepy bat, a wobbly pile of pots), never failures. Three short mazes
// (collect 1 scarab, then 2 scarabs, then find the way with a smaller light) lead to the treasure room, where Tutu the
// mummy wakes up from a very long nap. Everything is drawn by hand: the rooms (Tomb.tsx), the tunnels (tunnels.tsx),
// the props (props.tsx, treasure.tsx) and the scarab (assets/scarab.svg).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { burst, pick, say, sounds, useAlive, useLandscape, wait, type PuppetHandle } from '../../../../../sdk'
import { Stage } from '../../../../kit/Stage'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { Torchlight } from '../../../../kit/Torchlight'
import { useSections } from '../../../../kit/sections'
import { art } from '../../art'
import { L } from '../../lines'
import type { ActivityProps } from '../../Place'
import { Miu } from '../../puppets/Miu'
import { Tutu } from '../../puppets/Tutu'
import { END_GAP, H, keepOut, MAZES, near, pointAt, startPos, stepToward, W, type Maze, type Pos, type Pt } from './maze'
import { Bat, Door, Flame, Hand, PotPile, Sparkle } from './props'
import SECTIONS from './sections'
import { psfx } from './sfx'
import { TombRoom, type TombTap } from './Tomb'
import { BoxBack, BoxFront, GoldMask, Snore } from './treasure'
import { HALF, layout, toScreen, TunnelArt } from './tunnels'

const PROMPTS = [L.passage.drag, L.passage.two, L.passage.deeper]

export function Passage({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [phase, setPhase] = useState<'story' | 'maze' | 'treasure'>(start === 'treasure' ? 'treasure' : start && start !== 'story' ? 'maze' : 'story')
  const [level, setLevel] = useState(start === 'maze-2' ? 1 : start === 'maze-3' ? 2 : 0)
  useEffect(() => { enter(phase === 'maze' ? level === 0 ? 'maze-1' : level === 1 ? 'maze-2' : 'maze-3' : phase) }, [phase, level, enter])
  useEffect(() => setProgress(phase === 'treasure' ? 3 : level, 4), [phase, level, setProgress])
  // The tunnels' quiet ambience runs through all three mazes.
  useEffect(() => (phase === 'maze' ? psfx.tunnels() : undefined), [phase])
  if (phase === 'story') return <StoryBeat lines={[L.passage.story]} friend={<Miu height="100%" torch />} scene={<TombRoom kind="hall" />} onDone={() => setPhase('maze')} />
  if (phase === 'treasure') return <Treasure onDone={onDone} setProgress={setProgress} />
  return (
    <Tunnels
      key={level}
      maze={MAZES[level]}
      first={level === 0}
      prompt={PROMPTS[level]}
      onExit={() => (level + 1 < MAZES.length ? setLevel(level + 1) : setPhase('treasure'))}
    />
  )
}

/** Measures an element's box on screen. */
function useRect() {
  const ref = useRef<HTMLDivElement>(null)
  const [rect, setRect] = useState({ left: 0, top: 0, width: 0, height: 0 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const measure = () => {
      const r = el.getBoundingClientRect()
      const p = el.offsetParent?.getBoundingClientRect() ?? { left: 0, top: 0 }
      setRect({ left: r.left - p.left, top: r.top - p.top, width: r.width, height: r.height })
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [])
  return [ref, rect] as const
}

function Tunnels({ maze, first, prompt, onExit }: { maze: Maze; first: boolean; prompt: string; onExit: () => void }) {
  const [pos, setPos] = useState<Pos>(() => startPos(maze))
  const [got, setGot] = useState<number[]>([])
  const [seen, setSeen] = useState<string[]>([])
  const [pokes, setPokes] = useState<Record<string, number>>({})
  const [moved, setMoved] = useState(false)
  const [facing, setFacing] = useState(1)
  const [leaving, setLeaving] = useState(false)
  const [walking, setWalking] = useState(false)
  const walk = useRef({ on: false, last: 0 })
  const miu = useRef<PuppetHandle>(null)
  const finger = useRef<Pt | null>(null)
  const posRef = useRef(pos)
  /** The dead end Miu is standing in, so a surprise plays once each time she walks into it. */
  const atEnd = useRef<string | null>(null)
  const alive = useAlive()
  const landscape = useLandscape()
  const [box, rect] = useRect()
  const open = got.length === maze.scarabs.length
  const here = pointAt(maze, pos)
  const lay = useMemo(() => layout(maze, landscape), [maze, landscape])

  // Maze units → % of the maze box (transposed in portrait, so the long side of the maze runs down the screen).
  const sv = toScreen(landscape)
  const VW = landscape ? W : H
  const VH = landscape ? H : W
  const toBox = (p: Pt) => {
    const s = sv(p)
    return { x: (s.x / VW) * 100, y: (s.y / VH) * 100 }
  }
  /** Screen units (already turned) → % of the maze box. */
  const screenBox = (s: Pt) => ({ x: (s.x / VW) * 100, y: (s.y / VH) * 100 })
  const unit = (landscape ? rect.width : rect.height) / W // px per maze unit

  // Miu walks toward her finger at a steady pace (so a fast swipe doesn't teleport her).
  useEffect(() => {
    let raf = 0
    let last = performance.now()
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      // Walking while she moves, settling back to sitting a moment after she stops.
      if (walk.current.on && now - walk.current.last > 200) {
        walk.current.on = false
        setWalking(false)
      }
      const f = finger.current
      if (!f || leaving) return
      const cur = pointAt(maze, posRef.current)
      const d = Math.hypot(f.x - cur.x, f.y - cur.y)
      if (d < 0.5) return
      const next = keepOut(maze, stepToward(maze, posRef.current, f, 70 * dt))
      const np = pointAt(maze, next)
      if (Math.abs(np.x - cur.x) + Math.abs(np.y - cur.y) < 0.01) return
      if (Math.abs(np.x - cur.x) > 0.05) setFacing(np.x > cur.x ? 1 : -1)
      posRef.current = next
      setPos(next)
      psfx.paws()
      walk.current.last = now
      if (!walk.current.on) {
        walk.current.on = true
        setWalking(true)
      }
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [maze, leaving])

  // The door swings open when the last scarab is found.
  const wasOpen = useRef(open)
  useEffect(() => {
    if (open && !wasOpen.current) psfx.door()
    wasOpen.current = open
  }, [open])

  // What Miu bumps into: scarabs, dead-end surprises, the door.
  useEffect(() => {
    maze.scarabs.forEach((s, i) => {
      if (got.includes(i) || !near(here, s, 7)) return
      const n = got.length + 1
      setGot((g) => [...g, i])
      sounds.correct()
      sounds.note(n * 3)
      burst(0.5, 0.4)
      void miu.current?.play('cheer')
      void say(first && n === 1 ? L.passage.scarab : L.passage.count[n - 1])
    })
    const end = maze.ends.find((e) => near(here, maze.nodes[e.at], END_GAP + 1))
    if (end && atEnd.current !== end.at) {
      // Every visit wakes the surprise again; Miu only talks about it the first time.
      setPokes((p) => ({ ...p, [end.at]: (p[end.at] ?? 0) + 1 }))
      if (end.kind === 'bat') psfx.bat()
      else psfx.pots()
      if (!seen.includes(end.at)) {
        setSeen((s) => [...s, end.at])
        void miu.current?.play('shake')
        void say(end.kind === 'bat' ? L.passage.bat : L.passage.wall)
      }
    }
    atEnd.current = end?.at ?? null
    if (open && !leaving && near(here, maze.nodes[maze.exit], 8)) {
      setLeaving(true)
      sounds.whoosh()
      void miu.current?.play('pounce')
      void (async () => {
        await wait(700)
        if (alive()) onExit()
      })()
    }
  }, [here.x, here.y])

  // Her finger, in maze units (it doesn't have to be on a tunnel: Miu gets as close as the tunnels allow).
  const toMaze = (e: PointerEvent) => {
    const r = box.current!.getBoundingClientRect()
    const u = (e.clientX - r.left) / r.width
    const v = (e.clientY - r.top) / r.height
    return landscape ? { x: u * W, y: v * H } : { x: v * W, y: u * H }
  }

  const b = toBox(here)
  const exitNode = maze.nodes[maze.exit]
  const exit = toBox(exitNode)
  // The door stands at the end of its tunnel, its foot on the floor.
  const exitEdge = maze.edges.find((e) => e.includes(maze.exit))!
  const fromNode = sv(maze.nodes[exitEdge[0] === maze.exit ? exitEdge[1] : exitEdge[0]])
  const exitS = sv(exitNode)
  // It is a little narrower than the tunnel, so it stands inside it.
  const DOOR_W = 15
  const door = screenBox({ x: exitS.x + Math.sign(exitS.x - fromNode.x) * (HALF - DOOR_W / 2 - 0.5), y: exitS.y + (exitS.y < fromNode.y ? -HALF + 4 : HALF - 1) })
  const torch = lay.torch && screenBox(lay.torch)
  // Looking down at a slant, what stands lower on the screen is nearer: it goes in front of Miu (her feet are 4.4 units
  // below her spot).
  const miuFoot = sv(here).y + 4.4
  const z = (footY: number) => (footY > miuFoot ? 6 : 4)
  /** The way a dead end points (from the tunnel into the end), in screen units. */
  const endDir = (at: string) => {
    const edge = maze.edges.find((e) => e.includes(at))!
    const a = sv(maze.nodes[edge[0] === at ? edge[1] : edge[0]])
    const b = sv(maze.nodes[at])
    const l = Math.hypot(b.x - a.x, b.y - a.y) || 1
    return { x: (b.x - a.x) / l, y: (b.y - a.y) / l }
  }
  const px = (p: { x: number; y: number }) => ({ left: rect.left + (p.x / 100) * rect.width, top: rect.top + (p.y / 100) * rect.height })

  return (
    <Stage prompt={open && maze.scarabs.length > 0 ? L.passage.door : prompt} style={{ backgroundColor: '#2A1A2E' }}>
      <div
        style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', containerType: 'size', touchAction: 'none', overflow: 'hidden' }}
        onPointerDown={(e) => {
          if (!box.current) return
          ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
          finger.current = toMaze(e)
          setMoved(true)
        }}
        onPointerMove={(e) => {
          if (finger.current && box.current) finger.current = toMaze(e)
        }}
        // Letting go keeps the target, so a quick tap sends Miu walking there too.
      >
        <div ref={box} style={{ position: 'relative', width: landscape ? `min(96cqw, calc(88cqh * ${W / H}))` : `min(94cqw, calc(86cqh * ${H / W}))`, aspectRatio: landscape ? `${W} / ${H}` : `${H} / ${W}` }}>
          <svg viewBox={`0 0 ${VW} ${VH}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
            <TunnelArt lay={lay} width={VW} height={VH} />
          </svg>
          {/* The door to the next room: a lock for each scarab, open once she has them all. */}
          <div style={{ position: 'absolute', left: `${door.x}%`, top: `${door.y}%`, translate: '-50% -100%', width: unit * DOOR_W, height: unit * DOOR_W * 1.2, pointerEvents: 'none', zIndex: z((door.y / 100) * VH) }}>
            <Door locks={maze.scarabs.length} got={got.length} open={open} />
          </div>
          {/* Dead-end surprises. */}
          {maze.ends.map((end) => {
            const n = sv(maze.nodes[end.at])
            if (end.kind === 'bat') {
              const p = screenBox(n)
              return (
                <div key={end.at} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, translate: '-50% -62%', width: unit * 16, height: unit * 20.8, pointerEvents: 'none', zIndex: z(n.y) }}>
                  <Bat poke={pokes[end.at] ?? 0} across={Math.abs(endDir(end.at).y) > 0.5} />
                </div>
              )
            }
            // The pots stand right at the end of the tunnel, inside it.
            const d = endDir(end.at)
            const p = screenBox({ x: n.x + d.x * 1.5, y: n.y + d.y * 1.5 })
            return (
              <div key={end.at} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, translate: '-50% -80%', width: unit * 15, height: unit * 13.5, pointerEvents: 'none', zIndex: z(n.y + d.y * 1.5 + 2.7) }}>
                <PotPile poke={pokes[end.at] ?? 0} />
              </div>
            )
          })}
          {/* Scarabs to collect: each one rocks from foot to foot. */}
          {maze.scarabs.map((s, i) => {
            const p = toBox(s)
            return (
              <AnimatePresence key={i}>
                {!got.includes(i) && (
                  <motion.div exit={{ scale: 1.6, opacity: 0, y: -40 }} style={{ position: 'absolute', left: `${p.x}%`, top: `${p.y}%`, translate: '-50% -50%', height: unit * 12, aspectRatio: '200 / 210', pointerEvents: 'none' }}>
                    <motion.img src={art.scarab} alt="" draggable={false} animate={{ rotate: [-7, 7] }} transition={{ duration: 0.5, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }} style={{ display: 'block', width: '100%', height: '100%', willChange: 'transform' }} />
                  </motion.div>
                )}
              </AnimatePresence>
            )
          })}
          {/* Miu with her torch. */}
          <div style={{ position: 'absolute', left: `${b.x}%`, top: `${b.y}%`, translate: '-50% -78%', height: unit * 20, zIndex: 5, pointerEvents: 'none', display: 'flex', alignItems: 'flex-end' }}>
            <Miu ref={miu} height="100%" flip={facing < 0} torch walking={walking} />
          </div>
        </div>
      </div>
      {/* The dark, with light around Miu. The wall torch, the scarabs and the open door show through it. */}
      {rect.width > 0 && (
        <>
          <Torchlight at={`${rect.left + (b.x / 100) * rect.width}px ${rect.top + (b.y / 100) * rect.height}px`} radius={maze.light * unit} />
          {torch && (
            <>
              <div style={{ position: 'absolute', ...px(torch), width: unit * 26, height: unit * 26, translate: '-50% -60%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,200,110,0.4) 0%, rgba(255,170,80,0.14) 45%, rgba(255,170,80,0) 70%)', zIndex: 21, pointerEvents: 'none' }} />
              <div style={{ position: 'absolute', ...px(torch), width: unit * 4, height: unit * 6, translate: '-50% -100%', zIndex: 21, pointerEvents: 'none' }}>
                <Flame />
              </div>
            </>
          )}
          {maze.scarabs.map((s, i) => (got.includes(i) ? null : <Twinkle key={i} {...px(toBox(s))} size={unit * 9} />))}
          {open && <Twinkle {...px({ x: exit.x, y: door.y - (unit * 14 * 100) / rect.height })} size={unit * 13} gold />}
          {first && !moved && (
            <motion.div animate={{ x: [0, 40, 0], y: [0, -10, 0] }} transition={{ repeat: Infinity, duration: 1.4 }} style={{ position: 'absolute', ...px(b), marginTop: unit * 3, width: Math.max(40, unit * 10), height: Math.max(48, unit * 12), translate: '-30% 0', zIndex: 22, pointerEvents: 'none' }}>
              <Hand />
            </motion.div>
          )}
        </>
      )}
      {maze.scarabs.length > 0 && (
        <div style={{ position: 'absolute', right: 8, top: 8, zIndex: 26, display: 'flex', gap: 6, background: 'rgba(255,255,255,0.85)', borderRadius: 999, padding: '6px 12px', boxShadow: 'var(--shadow)' }}>
          {maze.scarabs.map((_, i) => (
            <img key={i} src={art.scarab} alt="" style={{ height: 'min(52px, 8vmin)', filter: i < got.length ? 'none' : 'grayscale(1) opacity(0.35)' }} />
          ))}
        </div>
      )}
    </Stage>
  )
}

/** A soft twinkle drawn over the dark, so she knows where to head. */
function Twinkle({ left, top, size, gold }: { left: number; top: number; size: number; gold?: boolean }) {
  const s = Math.max(22, size)
  return (
    <motion.div
      animate={{ scale: [0.7, 1.15, 0.7], opacity: [0.55, 1, 0.55], rotate: [0, 20, 0] }}
      transition={{ repeat: Infinity, duration: 1.6 }}
      style={{ position: 'absolute', left, top, width: s, height: s, translate: '-50% -50%', zIndex: 21, pointerEvents: 'none', willChange: 'transform', filter: `drop-shadow(0 0 ${s / 3}px ${gold ? '#FFC83D' : '#9CF5D8'})` }}
    >
      <Sparkle gold={gold} />
    </motion.div>
  )
}

/** The treasure room: tap the golden box and its lid flips open, and Tutu the mummy sits up, yawns and says hello. */
function Treasure({ onDone, setProgress }: ActivityProps) {
  const [awake, setAwake] = useState(false)
  const [maskGlow, setMaskGlow] = useState(0)
  const tutu = useRef<PuppetHandle>(null)
  const miu = useRef<PuppetHandle>(null)
  const busy = useRef(false)
  const alive = useAlive()
  const landscape = useLandscape()

  useEffect(() => psfx.treasure(), [])
  // A little snore soon after she comes in, so she hears someone is asleep in there.
  useEffect(() => {
    void (async () => {
      await wait(2600)
      if (alive() && !busy.current) psfx.snore()
    })()
  }, [])

  const wake = async () => {
    if (busy.current) return
    if (awake) {
      void tutu.current?.play('giggle')
      void say(pick(L.tickle.tutu))
      return
    }
    busy.current = true
    setAwake(true)
    psfx.lid()
    sounds.sparkle()
    await wait(700)
    if (!alive()) return
    void tutu.current?.play('yawn')
    await say(L.passage.tutu)
    if (!alive()) return
    void tutu.current?.play('wave')
    void miu.current?.play('cheer')
    await say(L.passage.nap)
    if (!alive()) return
    setProgress(4, 4)
    setMaskGlow((n) => n + 1)
    burst(0.5, 0.4)
    await say(L.passage.mask)
    if (!alive()) return
    void tutu.current?.play('dance')
    await wait(900)
    if (alive()) onDone()
  }

  // Miu, the box and the mask side by side come to about 2.25 h wide: keep them on a narrow phone. They stand in the
  // scene (the whole screen), not the play area, so nothing jumps when the prompt goes away.
  const h = landscape ? 'min(41cqh, 33cqw)' : 'min(30cqh, 35cqw)'
  const room = (
    <>
      <TombRoom kind="treasure" onTap={(what: TombTap) => ROOM_SFX[what]()} />
      <div style={{ position: 'absolute', inset: 0, containerType: 'size', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '3cqw', paddingBottom: 'calc(var(--safe-bottom) + 12px + 3cqh)', pointerEvents: 'none' }}>
        <div style={{ height: `calc(${h} * 0.62)`, pointerEvents: 'none' }}>
          <Miu ref={miu} height="100%" torch />
        </div>
        {/* Tutu rises out of the box: she's drawn between its back edge and its front wall, and cut off at its foot. */}
        <motion.button
          aria-label="Golden box"
          onClick={() => void wake()}
          animate={awake ? { rotate: 0 } : { rotate: [0, -1.2, 0, 1.2, 0] }}
          transition={awake ? { duration: 0.2 } : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'relative', height: h, aspectRatio: '1.25', pointerEvents: 'auto', background: 'none', border: 'none', padding: 0, transformOrigin: '50% 95%' }}
        >
          {/* While she naps, gold sparkles twinkle round the box, one after another: tap me. */}
          {!awake &&
            [
              ['2%', '30%', 0],
              ['86%', '22%', 0.55],
              ['44%', '14%', 1.1],
              ['96%', '62%', 1.65],
            ].map(([left, top, delay]) => (
              <motion.div
                key={left}
                animate={{ scale: [0, 1, 0], rotate: [0, 45, 90] }}
                transition={{ duration: 1.1, delay: delay as number, repeat: Infinity, repeatDelay: 1.1 }}
                style={{ position: 'absolute', left, top, width: '13%', aspectRatio: '1', translate: '-50% -50%', willChange: 'transform', pointerEvents: 'none', zIndex: 2 }}
              >
                <Sparkle gold />
              </motion.div>
            ))}
          <BoxBack />
          <div style={{ position: 'absolute', inset: 0, clipPath: 'polygon(-60% -200%, 160% -200%, 160% 90%, -60% 90%)', pointerEvents: 'none' }}>
            <motion.div initial={false} animate={{ y: awake ? '-13%' : '52%' }} transition={{ type: 'spring', bounce: 0.35, duration: 0.9 }} style={{ position: 'absolute', left: '22%', right: '22%', bottom: '18%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'flex-end' }}>
              <Tutu ref={tutu} height="100%" asleep={!awake} />
            </motion.div>
          </div>
          <BoxFront open={awake} />
          {!awake && (
            <div style={{ position: 'absolute', left: '56%', bottom: '68%', width: '16%', aspectRatio: '1 / 1.4' }}>
              <Snore />
            </div>
          )}
        </motion.button>
        <motion.button
          aria-label="Gold mask"
          key={maskGlow}
          animate={maskGlow ? { scale: [1, 1.12, 1], filter: ['drop-shadow(0 0 0px #FFE27A)', 'drop-shadow(0 0 22px #FFE27A)', 'drop-shadow(0 0 8px #FFE27A)'] } : {}}
          transition={{ duration: 1.2 }}
          onClick={() => {
            if (busy.current && !awake) return
            sounds.sparkle()
            setMaskGlow((n) => n + 1)
            if (!busy.current) void say(L.passage.mask)
          }}
          style={{ height: `calc(${h} * 0.62)`, aspectRatio: '200 / 260', pointerEvents: 'auto', background: 'none', border: 'none', padding: 0 }}
        >
          <GoldMask style={{ width: '100%', height: '100%' }} />
        </motion.button>
      </div>
    </>
  )
  return (
    <Stage scene={room} prompt={awake ? undefined : L.passage.treasure}>
      {null}
    </Stage>
  )
}

/** What the treasure room's things sound like when she taps them. */
const ROOM_SFX: Record<TombTap, () => void> = { torch: psfx.torch, jar: psfx.pots, coins: psfx.coins, chest: psfx.chest, duck: psfx.quack }
