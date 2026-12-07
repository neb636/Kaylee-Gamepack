// The finale: the Sound and Light show at the pyramids of Giza (a real show, every night). The friends she helped wait in
// the dark, on the same sand where Miu's story began by day (GizaScene, at night). She drags colored lights onto the
// pyramids and the felucca's sail: each light colors one and wakes one friend, who dances and says hello. Then she pulls the rope to raise Egypt's flag, and there are fireworks.
import { AnimatePresence, motion } from 'motion/react'
import { createRef, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { bigCelebration, burst, say, sounds, SparklePuppet, useAlive, wait, type PuppetHandle, useTimers } from '../../../../../sdk'
import { Flag } from '../../../../kit/Flag'
import { Stage } from '../../../../kit/Stage'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { useLandscape } from '../../../../../sdk'
import { useSections } from '../../../../kit/sections'
import SECTIONS from './sections'
import { GizaScene, SHOW_SPOTS, showSpots, type ShowLights, type ShowSpot } from '../../GizaScene'
import { L } from '../../lines'
import type { Guest } from '../../Place'
import { Miu } from '../../puppets/Miu'
import { showSfx } from './sfx'

const COLORS = ['#FF4F9A', '#FFC83D', '#8FE3C8', '#A8DCFF', '#B9A6F5', '#FF8FB8']
const ROPE_PULLS = 3
const isSpot = (id: string): id is ShowSpot => (SHOW_SPOTS as readonly string[]).includes(id)

export function LightShow({ guests, onDone, setProgress }: { guests: Guest[]; onDone: () => void; setProgress: (done: number, total: number) => void }) {
  const timers = useTimers()
  const { start, param, enter } = useSections(SECTIONS)
  const seed = start === 'flag' || start === 'fireworks' ? guests.length : start?.startsWith('wake-') ? Number(start.slice(5)) - 1 : 0
  const [lighting, setLighting] = useState(() => {
    const entries = param('lights').split(',')
    return Array.from({ length: seed }, (_, i) => {
      const [id, index] = (entries[i] ?? '').split(':')
      return { id: isSpot(id) ? id : SHOW_SPOTS[i % SHOW_SPOTS.length], color: COLORS[Number(index)] ?? COLORS[i % COLORS.length] }
    })
  })
  const [story, setStory] = useState(!start || start === 'story')
  const [lit, setLit] = useState<ShowLights>(() => Object.fromEntries(lighting.map((l) => [l.id, l.color]))) // what is lit → its color
  const [beams, setBeams] = useState<{ id: number; to: [number, number]; color: string }[]>([])
  const [awake, setAwake] = useState(seed) // how many guests are lit
  const [flag, setFlag] = useState(start === 'fireworks' ? ROPE_PULLS : 0)
  const [fireworks, setFireworks] = useState(start === 'fireworks')
  const refs = useMemo(() => guests.map(() => createRef<PuppetHandle>()) as RefObject<PuppetHandle | null>[], [guests])
  const miu = useMemo(() => createRef<PuppetHandle>(), [])
  const sparkle = useMemo(() => createRef<PuppetHandle>(), [])
  const alive = useAlive()
  const landscape = useLandscape()
  const [busy, setBusy] = useState(start === 'fireworks')
  const [used, setUsed] = useState<string[]>(lighting.map((l) => l.color))
  const lightsLeft = guests.length - awake
  const roping = lightsLeft === 0 && !fireworks

  useEffect(() => {
    const id = story ? 'story' : fireworks ? 'fireworks' : awake >= guests.length ? 'flag' : SECTIONS.sections[awake + 1].id
    enter(id, { lights: lighting.map((l) => `${l.id}:${COLORS.indexOf(l.color)}`).join(',') })
  }, [story, fireworks, awake, guests.length, lighting, enter])

  // Four stars (two friends each, then the flag): seven would crowd the prompt on a phone.
  useEffect(() => setProgress(Math.floor(awake / 2) + (flag >= ROPE_PULLS ? 1 : 0), Math.ceil(guests.length / 2) + 1), [awake, flag, guests.length, setProgress])

  // Everyone dances while the fireworks go.
  useEffect(() => {
    if (!fireworks) return
    const all = [sparkle, miu, ...refs]
    const go = () => all.forEach((r, i) => timers.later(() => void r.current?.play(i % 2 ? 'dance' : 'cheer'), i * 120))
    go()
    const id = timers.every(go, 2300)
    return () => clearInterval(id)
  }, [fireworks, refs, miu, sparkle])

  // The night's crickets and the Nile lapping, until she leaves.
  useEffect(() => (story ? undefined : showSfx.night()), [story])

  /** A light dropped at a spot on the screen colors whatever is nearest; a light that was only tapped flies to the
   *  next thing that is still dark. */
  const shine = async (color: string, at: { x: number; y: number } | null) => {
    if (busy || lightsLeft <= 0) return
    setBusy(true)
    const spots = showSpots(window.innerWidth, window.innerHeight)
    const spot = at ? [...SHOW_SPOTS].sort((a, b) => Math.hypot(spots[a].x - at.x, spots[a].y - at.y) - Math.hypot(spots[b].x - at.x, spots[b].y - at.y))[0] : (SHOW_SPOTS.find((s) => !lit[s]) ?? SHOW_SPOTS[awake % SHOW_SPOTS.length])
    const m = { id: spot, center: [spots[spot].x, spots[spot].y] as [number, number] }
    const id = Date.now()
    setBeams((b) => [...b, { id, to: m.center, color }])
    timers.later(() => setBeams((b) => b.filter((x) => x.id !== id)), 1600)
    showSfx.light()
    sounds.sparkle()
    setLit((l) => ({ ...l, [m.id]: color }))
    setLighting((l) => [...l, { id: m.id, color }])
    setUsed((u) => [...u, color])
    const g = awake
    setAwake(g + 1)
    await wait(300)
    if (!alive()) return
    sounds.note(g * 2)
    void refs[g].current?.play('dance')
    await say(guests[g].line)
    if (!alive()) return
    setBusy(false)
    if (g + 1 === guests.length) void say(L.show.rope)
  }

  const pull = async () => {
    if (!roping || busy) return
    const n = flag + 1
    setFlag(n)
    showSfx.rope()
    sounds.note(n * 3)
    if (n < ROPE_PULLS) return
    setBusy(true)
    sounds.correct()
    await wait(600)
    if (!alive()) return
    await say(L.show.flag)
    if (!alive()) return
    setFireworks(true)
    await finishFireworks()
  }

  const finishFireworks = async () => {
    sounds.fanfare()
    for (let k = 0; k < 6; k++) timers.later(() => (burst(0.15 + Math.random() * 0.7, 0.15 + Math.random() * 0.25), showSfx.firework()), k * 380)
    await wait(1600)
    if (!alive()) return
    bigCelebration(1500)
    await say(L.show.thanks)
    await wait(600)
    if (alive()) onDone()
  }

  useEffect(() => {
    if (start === 'fireworks') void finishFireworks()
  }, [])

  if (story) return <StoryBeat lines={[L.show.story]} friend={<Miu height="100%" />} scene={<GizaScene night />} onDone={() => setStory(false)} />

  // Everyone stands on the sand in one row, as big as fits.
  const cast = [{ box: [0.87, 1] as [number, number] }, { box: [0.75, 1] as [number, number] }, ...guests]
  const widths = cast.reduce((s, c) => s + c.box[0], 0)
  // Portrait: two rows, so the friends she collected are big enough to see. Landscape: one row, clear of the lights.
  const h = landscape ? `min(26vh, ${84 / widths}vw)` : `min(19vh, ${(94 * 2) / (widths + 1.4)}vw)`

  return (
    <Stage prompt={fireworks ? undefined : roping ? L.show.rope : L.show.beam} style={{ backgroundColor: '#2B2768' }}>
      <div style={{ position: 'fixed', inset: 0 }}>
        <div style={{ position: 'absolute', inset: 0 }}>
          <GizaScene night lit={lit} />
          {/* The beam of each new light, from the sand up to what it colors (in screen pixels). */}
          <svg width="100%" height="100%" style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <AnimatePresence>
              {beams.map((b) => {
                const bottom = window.innerHeight
                const from = b.to[0] * 0.3 + window.innerWidth * 0.35
                const wide = Math.min(window.innerWidth, window.innerHeight) * 0.11
                return (
                  <motion.polygon
                    key={b.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: [0, 0.55, 0] }}
                    transition={{ duration: 1.5 }}
                    points={`${from - 16},${bottom} ${from + 16},${bottom} ${b.to[0] + wide},${b.to[1] - wide * 0.7} ${b.to[0] - wide},${b.to[1] - wide * 0.7}`}
                    fill={b.color}
                    style={{ mixBlendMode: 'screen' }}
                  />
                )
              })}
            </AnimatePresence>
          </svg>
          {/* Where the middle of each thing a light can color is (for the robot finger that films the show). */}
          {SHOW_SPOTS.map((id) => {
            const at = showSpots(window.innerWidth, window.innerHeight)[id]
            return <div key={id} data-dropzone={id} style={{ position: 'absolute', left: at.x, top: at.y, width: 1, height: 1, pointerEvents: 'none' }} />
          })}
          {fireworks && <Fireworks />}
        </div>

        {/* The lights to drag, down the right side. */}
        {!roping && !fireworks && (
          <div style={{ ['--light' as string]: 'min(var(--target), calc((100vh - var(--top-clear) - 40px) / 7.5))', position: 'absolute', right: 'max(12px, env(safe-area-inset-right))', top: 'max(var(--top-clear), 12vh)', display: 'flex', flexDirection: 'column', gap: 'min(12px, 1.4vh)', zIndex: 5 }}>
            {/* Used lights shrink away but stay mounted (unmounting a light mid-drag leaves the drag stuck). */}
            {COLORS.map((c, i) => (
              <motion.div key={c} initial={{ scale: 0 }} animate={{ scale: used.includes(c) ? 0 : 1 }} transition={{ delay: used.includes(c) ? 0.2 : i * 0.05 }} style={{ pointerEvents: used.includes(c) ? 'none' : 'auto', height: used.includes(c) ? 0 : undefined }}>
                <DragLight color={c} glow={awake === 0 && i === 0} onDrop={(at) => !used.includes(c) && void shine(c, at)} />
              </motion.div>
            ))}
          </div>
        )}

        {/* Until the first light is used: a ghost of the first light glides from the stack to the pyramids. */}
        {awake === 0 && !busy && (
          <motion.div
            animate={{ x: [0, -window.innerWidth * 0.3], y: [0, window.innerHeight * 0.1], opacity: [0, 0.7, 0.7, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, repeatDelay: 0.6 }}
            style={{ ['--light' as string]: 'min(var(--target), calc((100vh - var(--top-clear) - 40px) / 7.5))', position: 'absolute', right: 'max(12px, env(safe-area-inset-right))', top: 'max(var(--top-clear), 12vh)', width: 'var(--light)', height: 'var(--light)', borderRadius: '50%', background: `radial-gradient(circle at 35% 35%, #fff 0 18%, ${COLORS[0]} 45%, ${COLORS[0]}AA 70%)`, border: '4px solid #fff', zIndex: 4, pointerEvents: 'none', willChange: 'transform, opacity' }}
          />
        )}

        {/* The flag and its rope. */}
        {(roping || fireworks) && <FlagPole raised={flag / ROPE_PULLS} onPull={() => void pull()} glow={flag === 0} bottom={landscape ? '32vh' : '50vh'} />}

        {/* Everyone on the sand: Sparkle, Miu, then each friend (in the dark until a light wakes them). */}
        <div style={{ position: 'absolute', left: 0, right: landscape ? 'calc(var(--target) + 24px)' : 0, bottom: 'calc(var(--safe-bottom) + 2vh)', display: 'flex', flexWrap: landscape ? 'nowrap' : 'wrap', justifyContent: 'center', alignItems: 'flex-end', gap: '0.5vw', rowGap: '1vh', padding: landscape ? 0 : '0 3vw', pointerEvents: 'none' }}>
          <SparklePuppet ref={sparkle} height={h} />
          <Miu ref={miu} height={`calc(${h} * 0.8)`} />
          {guests.map((g, i) => (
            <motion.div key={g.name} animate={{ filter: i < awake ? 'brightness(1) saturate(1)' : 'brightness(0.35) saturate(0.4)' }} transition={{ duration: 0.6 }} style={{ display: 'flex', alignItems: 'flex-end' }}>
              {g.render(refs[i], `calc(${h} * ${g.box[1]})`)}
            </motion.div>
          ))}
        </div>
      </div>
    </Stage>
  )
}

/** A glowing ball of light to drag onto the pyramids (or tap: it flies to the next one that is dark). Plain pointer events, so
 *  it follows her finger exactly and a new light can be grabbed the moment the last one lands. */
function DragLight({ color, glow, onDrop }: { color: string; glow: boolean; onDrop: (at: { x: number; y: number } | null) => void }) {
  const [off, setOff] = useState<{ x: number; y: number } | null>(null)
  const start = useRef<{ x: number; y: number; moved: boolean } | null>(null)
  return (
    <div
      role="button"
      aria-label="light"
      onPointerDown={(e) => {
        ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
        start.current = { x: e.clientX, y: e.clientY, moved: false }
        setOff({ x: 0, y: 0 })
      }}
      onPointerMove={(e) => {
        const s = start.current
        if (!s) return
        if (Math.hypot(e.clientX - s.x, e.clientY - s.y) > 8) s.moved = true
        setOff({ x: e.clientX - s.x, y: e.clientY - s.y })
      }}
      onPointerUp={(e) => {
        const s = start.current
        start.current = null
        setOff(null)
        if (!s) return
        onDrop(s.moved ? { x: e.clientX, y: e.clientY } : null)
      }}
      onPointerCancel={() => {
        start.current = null
        setOff(null)
      }}
      className={glow && !off ? 'world-glow' : undefined}
      style={{
        width: 'var(--light)',
        height: 'var(--light)',
        borderRadius: '50%',
        background: `radial-gradient(circle at 35% 35%, #fff 0 18%, ${color} 45%, ${color}AA 70%)`,
        border: '4px solid #fff',
        boxShadow: `0 0 26px 6px ${color}`,
        cursor: 'grab',
        touchAction: 'none',
        transform: off ? `translate(${off.x}px, ${off.y}px) scale(1.25)` : undefined,
        transition: off ? 'none' : 'transform 0.25s',
        position: 'relative',
        zIndex: off ? 50 : 1,
      }}
    />
  )
}

/** A flagpole on the right: pull the rope down (or tap it) and the flag climbs a third of the way each time. */
function FlagPole({ raised, onPull, glow, bottom }: { raised: number; onPull: () => void; glow: boolean; bottom: string }) {
  return (
    <div style={{ position: 'absolute', right: '6vw', top: 'max(var(--top-clear), 12vh)', bottom, width: 'min(26vw, 200px)', zIndex: 5 }}>
      <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 10, borderRadius: 5, background: '#E9D6B0', border: '3px solid #3A2A33' }} />
      <div style={{ position: 'absolute', left: -6, top: -14, width: 22, height: 22, borderRadius: '50%', background: 'var(--gold)', border: '3px solid #3A2A33' }} />
      <motion.div animate={{ bottom: `${raised * 78}%` }} transition={{ type: 'spring', bounce: 0.3 }} style={{ position: 'absolute', left: 10 }}>
        <motion.div animate={{ skewY: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 1.4 }} style={{ transformOrigin: 'left center' }}>
          <Flag id="egypt" width="min(22vw, 170px)" />
        </motion.div>
      </motion.div>
      {raised < 1 && (
        <motion.button
          aria-label="Pull the rope"
          className={glow ? 'world-glow' : undefined}
          drag="y"
          dragConstraints={{ top: 0, bottom: 80 }}
          dragElastic={0.2}
          dragSnapToOrigin
          onDragEnd={(_, info) => info.offset.y > 40 && onPull()}
          onTap={onPull}
          style={{ position: 'absolute', left: -44, bottom: '-8%', width: 'var(--target)', height: 'var(--target)', borderRadius: '50%', background: '#fff', border: '5px solid var(--gold)', display: 'grid', placeItems: 'center', touchAction: 'none', boxShadow: 'var(--shadow)' }}
        >
          <RopeEnd />
        </motion.button>
      )}
    </div>
  )
}

/** The rope's end on its button: a twisted gold rope with a pink tassel. */
function RopeEnd() {
  return (
    <svg viewBox="0 0 60 60" width="62%" height="62%" aria-hidden>
      <path d="M30 2V30" stroke="#E0AC4C" strokeWidth="9" strokeLinecap="round" />
      {[7, 15, 23].map((y) => (
        <path key={y} d={`M26 ${y + 3}L34 ${y - 3}`} stroke="#FFE9A8" strokeWidth="3" strokeLinecap="round" />
      ))}
      <circle cx="30" cy="33" r="8" fill="#FFD766" stroke="#3A2A33" strokeWidth="3" />
      <path d="M22 38C20 46 20 52 22 58H38C40 52 40 46 38 38Z" fill="#FF8FB8" stroke="#3A2A33" strokeWidth="3" strokeLinejoin="round" />
      <path d="M27 42V54M33 42V54" stroke="#E7699C" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

function Fireworks() {
  const colors = ['#FF4F9A', '#FFC83D', '#B9A6F5', '#8FE3C8', '#A8DCFF']
  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {[
        [16, 16],
        [40, 9],
        [64, 18],
        [86, 11],
        [28, 28],
        [74, 30],
      ].map(([x, y], i) => (
        <motion.svg
          key={i}
          viewBox="-100 -100 200 200"
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: [0, 1, 1.15], opacity: [0, 1, 0] }}
          transition={{ duration: 1.5, delay: i * 0.35, repeat: Infinity, repeatDelay: 0.8, times: [0, 0.35, 1] }}
          style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: 'min(34vmin, 260px)', translate: '-50% -50%', overflow: 'visible' }}
        >
          {Array.from({ length: 14 }, (_, k) => {
            const a = (k / 14) * Math.PI * 2
            return <line key={k} x1={Math.cos(a) * 30} y1={Math.sin(a) * 30} x2={Math.cos(a) * 88} y2={Math.sin(a) * 88} stroke={k % 2 ? colors[i % colors.length] : '#fff'} strokeWidth={9} strokeLinecap="round" />
          })}
          <circle r="14" fill="#fff" />
        </motion.svg>
      ))}
    </div>
  )
}
