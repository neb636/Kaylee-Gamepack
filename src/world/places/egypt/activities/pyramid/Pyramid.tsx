// Pyramid Builders: Jamal the camel hauls stones on his sled and she stacks a pyramid, row by row (3, 2, 1), then crowns
// it with the golden capstone. On the upper rows Jamal brings a big and a small stone: small stones go on top (sizes).
// Jamal is a puppet: he walks in pulling the sled, shakes his head at a stone that's too big, and cheers at the end.
// Everything is drawn by hand (Scene.tsx, Stone.tsx and the sled here): no generated pictures.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { burst, DragArea, Draggable, DropZone, pick, say, shuffle, sounds, useAlive, useLandscape, wait, type PuppetHandle, useTimers } from '../../../../../sdk'
import { INK } from '../../../../kit/ink'
import { useSections } from '../../../../kit/sections'
import { Stage, WIGGLE } from '../../../../kit/Stage'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { L } from '../../lines'
import type { ActivityProps } from '../../Place'
import { Jamal } from '../../puppets/Jamal'
import { Miu } from '../../puppets/Miu'
import { PyramidScene } from './Scene'
import SECTIONS from './sections'
import { psfx } from './sfx'
import { PyramidStone } from './Stone'

type Size = 'big' | 'mid' | 'small' | 'cap'
// Each stone's size in % of the building site: width and height. Rows get smaller toward the top, like a real pyramid.
const SIZE: Record<Size, { w: number; h: number }> = {
  big: { w: 30, h: 20 },
  mid: { w: 24, h: 17 },
  small: { w: 18, h: 14 },
  cap: { w: 16, h: 10 },
}
/** The stone platform the pyramid stands on, in % of the site's height. */
const BASE = 5
// The slots, bottom row first: x = center in %, bottom in % of the site (on top of the platform).
const SLOTS: { size: Size; x: number; bottom: number }[] = [
  { size: 'big', x: 20, bottom: BASE },
  { size: 'big', x: 50, bottom: BASE },
  { size: 'big', x: 80, bottom: BASE },
  { size: 'mid', x: 38, bottom: BASE + 20 },
  { size: 'mid', x: 62, bottom: BASE + 20 },
  { size: 'small', x: 50, bottom: BASE + 37 },
  { size: 'cap', x: 50, bottom: BASE + 51 },
]
const ROW_END = [2, 4, 5, 6] // last slot of each row (the cap is its own "row")
/** How long the empty sled takes to slide off before Jamal brings the next stone. */
const LEAVE_MS = 400
/** The building site's width, measured on the play area: the pyramid keeps one size all game, and the stones on the sled
 *  are drawn at exactly the size of their glowing spot (so "the small stone" matches the spot it goes in). */
const SITE = { landscape: 'min(48cqw, 125cqh)', portrait: 'min(96cqw, 90cqh)' }
/** How long Jamal can wait with a load before the right stone glows by itself. */
const STUCK_MS = 8000
// The twinkles around the finished pyramid: x and bottom in % of the site, and when each one starts.
const TWINKLES = [
  { x: 24, bottom: 40, delay: 0.1 },
  { x: 80, bottom: 46, delay: 0.5 },
  { x: 33, bottom: 64, delay: 0.9 },
  { x: 70, bottom: 22, delay: 0.3 },
  { x: 60, bottom: 74, delay: 0.7 },
]

/** What Jamal brings for a slot: one stone on the bottom row, a choice of two above it. */
function load(slot: number): Size[] {
  const want = SLOTS[slot].size
  if (want === 'big' || want === 'cap') return [want]
  return shuffle([want, 'big'])
}

export function Pyramid({ onDone, setProgress }: ActivityProps) {
  const timers = useTimers()
  const { start, enter } = useSections(SECTIONS)
  const seed = start === 'row-2' ? 3 : start === 'row-1' ? 5 : start === 'capstone' ? 6 : 0
  const [story, setStory] = useState(!start || start === 'story')
  const [placed, setPlaced] = useState(seed)
  const [sled, setSled] = useState<{ id: number; sizes: Size[] }>({ id: seed, sizes: load(seed) })
  const [arriving, setArriving] = useState(true)
  const [wiggle, setWiggle] = useState<number | null>(null)
  const [help, setHelp] = useState(false)
  const [puffs, setPuffs] = useState<number[]>([])
  const [shine, setShine] = useState(false)
  const busy = useRef(false)
  const jamal = useRef<PuppetHandle>(null)
  const miu = useRef<PuppetHandle>(null)
  const alive = useAlive()
  const landscape = useLandscape()
  const want = SLOTS[Math.min(placed, SLOTS.length - 1)]?.size

  useEffect(() => {
    enter(story ? 'story' : placed < 3 ? 'row-3' : placed < 5 ? 'row-2' : placed < 6 ? 'row-1' : 'capstone')
  }, [story, placed, enter])

  const rows = ROW_END.filter((end) => placed > end).length
  useEffect(() => setProgress(rows, ROW_END.length), [rows, setProgress])

  // The building site's breeze, palms and far-off birds, until she leaves.
  useEffect(() => psfx.desert(), [])

  // Jamal walks in pulling the sled every time he brings a new load (after the empty one has slid off to the left).
  // If she hasn't found the right stone a while later, it glows and Jamal nods at it.
  useEffect(() => {
    if (story) return
    const away = sled.id === seed ? 0 : LEAVE_MS
    setArriving(true)
    psfx.sled()
    const walk = timers.later(() => void jamal.current?.play('walk'), away)
    const t = timers.later(() => setArriving(false), away + 1100)
    const stuck = timers.later(() => {
      if (!alive() || busy.current) return
      setHelp(true)
      void jamal.current?.play('nod')
    }, away + 1100 + STUCK_MS)
    return () => [walk, t, stuck].forEach(clearTimeout)
  }, [sled.id, story])

  /** A tap on the glowing spot: the stone that goes there lights up on the sled. */
  const showMe = () => {
    if (arriving || busy.current) return
    sounds.pop()
    setHelp(true)
    void jamal.current?.play('nod')
  }

  // The first prompt of each row.
  const prompt = placed === 0 ? L.pyramid.drag : placed === 3 ? L.pyramid.small : placed === 5 ? L.pyramid.top : placed === 6 ? L.pyramid.cap : undefined

  const give = async (index: number) => {
    if (busy.current || arriving || placed >= SLOTS.length) return false
    const size = sled.sizes[index]
    if (size !== want) {
      sounds.oops()
      setWiggle(index)
      setHelp(true)
      timers.later(() => setWiggle(null), 500)
      void jamal.current?.play('shake')
      void say(L.pyramid.tooBig)
      return false
    }
    busy.current = true
    const n = placed + 1
    setPlaced(n)
    setHelp(false)
    setSled((s) => ({ ...s, sizes: [] }))
    // The stone drops into place with a thump and a puff of dust.
    timers.later(() => {
      if (!alive()) return
      psfx.thump()
      setPuffs((p) => [...p, n - 1])
      timers.later(() => setPuffs((p) => p.filter((q) => q !== n - 1)), 700)
    }, 250)
    sounds.note(n)
    if (n <= 3) {
      await say(L.pyramid.count[n - 1])
      if (!alive()) return true
    }
    if (n === 3) {
      burst(landscape ? 0.62 : 0.5, 0.5)
      sounds.correct()
      void miu.current?.play('cheer')
      await say(L.pyramid.bottom)
    } else if (n === 5) {
      sounds.correct()
      void jamal.current?.play('cheer')
      await say(L.pyramid.middle)
    } else if (n === SLOTS.length) {
      // The golden cap: the pyramid shines and everyone cheers.
      setShine(true)
      sounds.sparkle()
      sounds.correct()
      burst(landscape ? 0.62 : 0.5, 0.25)
      void jamal.current?.play('cheer')
      void miu.current?.play('pounce')
      await say(L.pyramid.done)
      if (!alive()) return true
      void miu.current?.play('dance')
      await say(L.pyramid.fact)
      await wait(400)
      if (alive()) onDone()
      return true
    }
    if (!alive()) return true
    busy.current = false
    setSled({ id: n, sizes: load(n) })
    return true
  }

  if (story) return <StoryBeat lines={[L.pyramid.story]} friend={<Jamal height="100%" />} scene={<PyramidScene still />} onDone={() => setStory(false)} />

  const cap = SLOTS[SLOTS.length - 1]
  const site = (
    <div style={{ position: 'relative', width: 'var(--s)', aspectRatio: '1.25', containerType: 'size', flexShrink: 0 }}>
      {/* The finished pyramid's light: slow golden rays behind the cap. */}
      {shine && (
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1, rotate: 360 }}
          transition={{ scale: { type: 'spring', bounce: 0.4, duration: 0.8 }, opacity: { duration: 0.4 }, rotate: { duration: 30, repeat: Infinity, ease: 'linear' } }}
          style={{ position: 'absolute', left: `${cap.x}%`, bottom: `${cap.bottom + SIZE.cap.h * 0.45}%`, width: '120cqh', aspectRatio: '1', translate: '-50% 50%', pointerEvents: 'none', willChange: 'transform' }}
        >
          <Rays />
        </motion.div>
      )}
      <Platform />
      {SLOTS.map((s, i) => {
        const { w, h } = SIZE[s.size]
        const box = { position: 'absolute' as const, left: `${s.x - w / 2}%`, bottom: `${s.bottom}%`, width: `${w}%`, height: `${h}%` }
        if (i < placed)
          return (
            <motion.div key={i} initial={{ y: '-60%', scale: 1.15, opacity: 0.4 }} animate={{ y: 0, scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.35, duration: 0.45 }} style={box}>
              <PyramidStone cap={s.size === 'cap'} variant={i} />
            </motion.div>
          )
        if (i === placed)
          return (
            <DropZone key={i} id="slot" style={box}>
              <motion.div
                role="button"
                aria-label="Glowing spot"
                onPointerDown={showMe}
                animate={{ opacity: [0.6, 1, 0.6], scale: [0.98, 1.02, 0.98] }}
                transition={{ repeat: Infinity, duration: 1.2 }}
                style={{ width: '100%', height: '100%', willChange: 'transform, opacity', pointerEvents: 'auto' }}
              >
                <PyramidStone cap={s.size === 'cap'} outline />
              </motion.div>
            </DropZone>
          )
        return null
      })}
      <AnimatePresence>
        {puffs.map((i) =>
          [-1, 1].map((dir) => (
            <motion.div
              key={`${i}${dir}`}
              initial={{ x: 0, scale: 0.4, opacity: 0.95 }}
              animate={{ x: dir * 60, y: -14, scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.65, ease: 'easeOut' }}
              style={{ position: 'absolute', left: `${SLOTS[i].x}%`, bottom: `${SLOTS[i].bottom}%`, width: '13%', aspectRatio: '1.6', translate: '-50% 30%', pointerEvents: 'none' }}
            >
              <Puff flip={dir < 0} />
            </motion.div>
          )),
        )}
      </AnimatePresence>
      {shine &&
        TWINKLES.map((t, i) => (
          <motion.div
            key={i}
            initial={{ scale: 0, rotate: 0 }}
            animate={{ scale: [0, 1.15, 0.7, 1.15, 0], rotate: [0, 45, 90, 135, 180] }}
            transition={{ duration: 1.8, delay: t.delay, repeat: Infinity, repeatDelay: 0.6 }}
            style={{ position: 'absolute', left: `${t.x}%`, bottom: `${t.bottom}%`, width: '9cqh', aspectRatio: '1', translate: '-50% 50%', pointerEvents: 'none', willChange: 'transform' }}
          >
            <Twinkle />
          </motion.div>
        ))}
    </div>
  )

  // Jamal pulling his sled with the stones he brought. She drags a stone (or taps it) to the glowing spot.
  const h = landscape ? 'min(40cqh, 15cqw)' : 'min(24cqh, 30cqw)'
  // The same size as its spot in the pyramid. Both sides are set (not an aspect ratio): WebKit would size the sled from
  // each stone drawing's default 300 px width.
  const stoneBox = (size: Size): CSSProperties => {
    const s = SIZE[size]
    return { width: `calc(var(--s) * ${s.w / 100})`, height: `calc(var(--s) * ${s.h / 125})`, position: 'relative', zIndex: 2, flexShrink: 0 }
  }
  const hauler = (
    <div style={{ ['--h' as string]: h, position: 'relative', display: 'flex', alignItems: 'flex-end', height: 'var(--h)', flexShrink: 0 }}>
      <AnimatePresence mode="wait">
      <motion.div
        key={sled.id}
        initial={{ x: '-70vw' }}
        animate={{ x: 0, transition: { duration: 1.1, ease: 'easeOut' } }}
        exit={{ x: '-80vw', transition: { duration: LEAVE_MS / 1000, ease: 'easeIn' } }}
        style={{ display: 'flex', alignItems: 'flex-end', height: '100%' }}
      >
        {/* The sled: a wooden deck on a runner, with the stones on it. */}
        <div style={{ position: 'relative', minWidth: 'calc(var(--h) * 0.9)', padding: '0 calc(var(--h) * 0.08) 0 calc(var(--h) * 0.06)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: 'calc(var(--h) * 0.06)', flexShrink: 0 }}>
          <Sled />
          {sled.sizes.map((size, i) => (
            <motion.div key={`${sled.id}-${i}`} animate={wiggle === i ? WIGGLE : {}} style={{ ...stoneBox(size), marginBottom: 'calc(var(--h) * 0.17)' }}>
              <Draggable disabled={arriving} onDrop={(zone) => (zone === 'slot' ? void give(i) : false)} onTap={() => void give(i)} style={{ width: '100%', height: '100%', pointerEvents: 'auto' }}>
                <div role="button" aria-label={`${size} stone`} className={help && size === want ? 'world-glow' : undefined} style={{ position: 'relative', width: '100%', height: '100%', borderRadius: 12 }}>
                  <PyramidStone cap={size === 'cap'} variant={placed} />
                  {/* A finger-sized pad around a small stone, so it can stay drawn small next to the big one. */}
                  <div style={{ position: 'absolute', left: '50%', top: '50%', width: 'max(100%, var(--target))', height: 'max(100%, var(--target))', translate: '-50% -50%' }} />
                </div>
              </Draggable>
            </motion.div>
          ))}
        </div>
        <div
          role="button"
          aria-label="Jamal"
          onClick={() => !busy.current && (void jamal.current?.play('chew'), void say(pick(L.tickle.jamal)))}
          style={{ position: 'relative', height: '100%', aspectRatio: '470 / 430', flexShrink: 0, marginLeft: 'calc(var(--h) * 0.1)', pointerEvents: 'auto' }}
        >
          <TowRope />
          <Jamal ref={jamal} height="100%" />
          {/* Miu rides on Jamal's hump */}
          <div style={{ position: 'absolute', left: '30%', bottom: '58%', height: '42%', pointerEvents: 'none' }}>
            <Miu ref={miu} height="100%" />
          </div>
        </div>
      </motion.div>
      </AnimatePresence>
    </div>
  )

  return (
    <Stage scene={<PyramidScene />} prompt={prompt}>
      {/* Landscape: Jamal at the left, the pyramid held at the right (it never moves when the sled changes length). */}
      <DragArea style={{ ['--s' as string]: landscape ? SITE.landscape : SITE.portrait, position: 'absolute', inset: 0, containerType: 'size', display: 'flex', flexDirection: landscape ? 'row' : 'column-reverse', alignItems: landscape ? 'flex-end' : 'center', justifyContent: landscape ? 'space-between' : 'space-evenly', paddingBottom: '2%', gap: '2%' }}>
        {hauler}
        {/* On a tall screen the pyramid stands in the middle of the space above Jamal, just below the horizon. */}
        <div style={{ flex: landscape ? '0 0 auto' : 1, minWidth: 0, minHeight: 0, alignSelf: 'stretch', display: 'flex', alignItems: landscape ? 'flex-end' : 'center', justifyContent: 'center' }}>{site}</div>
      </DragArea>
    </Stage>
  )
}

/** Wood, from light to dark: the sled is what the stones ride on, so it has the ink line. */
const WOOD = { base: '#C99266', shade: '#A46E4B', light: '#E5B78F' }
const inkLine = { stroke: INK, strokeWidth: 3, strokeLinejoin: 'round' as const, vectorEffect: 'non-scaling-stroke' as const }

/** The sled, filling the bottom of its stones' row: a plank deck on blocks and a long runner that curls up at the front
 *  (right, toward Jamal), with the grooves it left in the sand behind it. */
function Sled() {
  return (
    <>
      {/* the grooves behind it, and its shadow */}
      <svg viewBox="0 0 100 10" preserveAspectRatio="none" style={{ position: 'absolute', right: '60%', bottom: '-1%', width: '160vw', height: 'calc(var(--h) * 0.05)', pointerEvents: 'none' }}>
        <path d="M0 3 H100 M0 8 H100" stroke="#E6C186" strokeWidth="2" vectorEffect="non-scaling-stroke" />
      </svg>
      <div style={{ position: 'absolute', left: '-4%', right: '-12%', bottom: '-3%', height: 'calc(var(--h) * 0.07)', borderRadius: '50%', background: '#4B3A8C', opacity: 0.14 }} />
      <svg viewBox="0 0 200 30" preserveAspectRatio="none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0, width: '100%', height: 'calc(var(--h) * 0.18)', overflow: 'visible', pointerEvents: 'none' }}>
        {/* the blocks between deck and runner */}
        {[14, 94, 174].map((x) => (
          <rect key={x} x={x} y="11" width="12" height="9" fill={WOOD.shade} {...inkLine} />
        ))}
        {/* the runner along the sand */}
        <path d="M4 20 H200 V28 H8 Q2 28 2 24 Z" fill={WOOD.shade} {...inkLine} />
        <path d="M8 22 H196" stroke="#8A5B3D" strokeWidth="1.5" vectorEffect="non-scaling-stroke" opacity="0.6" />
        {/* the deck of planks */}
        <path d="M2 3 H194 V12 H2 Z" fill={WOOD.base} />
        <path d="M2 3 H194 V6 H2 Z" fill={WOOD.light} />
        <path d="M50 3 V12 M100 3 V12 M150 3 V12" stroke={WOOD.shade} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
        <path d="M2 3 H194 V12 H2 Z" fill="none" {...inkLine} />
      </svg>
      {/* the front: the runner curls up, and the rope is tied to its tip */}
      <svg viewBox="0 0 40 60" style={{ position: 'absolute', right: 'calc(var(--h) * -0.1)', bottom: 0, height: 'calc(var(--h) * 0.3)', aspectRatio: '40 / 60', overflow: 'visible', pointerEvents: 'none' }}>
        <path d="M0 44 H16 C30 44 34 30 30 14 Q29 9 33 8 Q38 8 38 14 C42 36 32 56 16 56 H0 Z" fill={WOOD.shade} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
        <path d="M30 12 Q33 10 35 13 C38 30 32 46 20 50" stroke={WOOD.light} strokeWidth="2.5" strokeLinecap="round" fill="none" />
        <circle cx="34" cy="10" r="4.5" fill="none" stroke={INK} strokeWidth="2.5" />
      </svg>
    </>
  )
}

/** The rope from the sled's tip to Jamal, drawn in Jamal's own picture space behind him (its end is hidden behind his
 *  body, so it stays tied on while he walks, chews and cheers). */
function TowRope() {
  const d = 'M22 364 Q100 352 196 250'
  return (
    <svg viewBox="60 40 470 430" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
      <path d={d} stroke={INK} strokeWidth="13" strokeLinecap="round" fill="none" />
      <path d={d} stroke="#E8C48C" strokeWidth="7" strokeLinecap="round" fill="none" />
      <path d={d} stroke="#C99A5C" strokeWidth="7" strokeDasharray="5 9" fill="none" />
    </svg>
  )
}

/** The stone platform under the pyramid, seen straight on: a light top edge, the paving's front with its joints, and a
 *  soft shadow on the sand. */
function Platform() {
  return (
    <>
      <div style={{ position: 'absolute', left: '-2%', right: '-2%', bottom: '-2.5%', height: '7%', borderRadius: '50%', background: '#4B3A8C', opacity: 0.13 }} />
      <svg viewBox="0 0 200 10" preserveAspectRatio="none" style={{ position: 'absolute', left: '1%', bottom: 0, width: '98%', height: `${BASE + 0.5}%`, overflow: 'visible', pointerEvents: 'none' }}>
        <path d="M1 1.5 Q1 1 1.5 1 H198.5 Q199 1 199 1.5 V10 H1 Z" fill="#EFD6A8" />
        <path d="M1 1.5 Q1 1 1.5 1 H198.5 Q199 1 199 1.5 V3.6 H1 Z" fill="#FFF1D6" />
        <path d="M34 3.6 V10 M70 3.6 V10 M106 3.6 V10 M142 3.6 V10 M178 3.6 V10" stroke="#DDBB84" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
      </svg>
    </>
  )
}

/** A little cloud of sand puffing out from under a stone. */
function Puff({ flip }: { flip: boolean }) {
  return (
    <svg viewBox="0 0 80 50" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined }}>
      <circle cx="24" cy="32" r="16" fill="#FBE6BE" />
      <circle cx="46" cy="24" r="20" fill="#FBE6BE" />
      <circle cx="64" cy="34" r="13" fill="#FBE6BE" />
      <path d="M10 40 Q40 50 76 40 Q70 48 60 48 H22 Q12 48 10 40Z" fill="#EFCB8E" />
    </svg>
  )
}

/** Golden rays fanning out from the capstone. */
function Rays() {
  return (
    <svg viewBox="-100 -100 200 200" style={{ display: 'block', width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="pyramid-rays">
          <stop offset="0.1" stopColor="#FFF6CC" stopOpacity="0.95" />
          <stop offset="0.6" stopColor="#FFE189" stopOpacity="0.35" />
          <stop offset="1" stopColor="#FFE189" stopOpacity="0" />
        </radialGradient>
      </defs>
      {Array.from({ length: 12 }, (_, i) => (
        <path key={i} d="M0 0 L-9 -96 Q0 -100 9 -96 Z" fill="url(#pyramid-rays)" transform={`rotate(${i * 30})`} />
      ))}
      <circle r="22" fill="#FFF6CC" opacity="0.8" />
    </svg>
  )
}

/** A four-point twinkle. */
function Twinkle() {
  return (
    <svg viewBox="-20 -20 40 40" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}>
      <path d="M0 -19 Q3 -3 19 0 Q3 3 0 19 Q-3 3 -19 0 Q-3 -3 0 -19Z" fill="#FFE189" />
      <path d="M0 -11 Q1.8 -1.8 11 0 Q1.8 1.8 0 11 Q-1.8 1.8 -11 0 Q-1.8 -1.8 0 -11Z" fill="#FFFFFF" />
    </svg>
  )
}
