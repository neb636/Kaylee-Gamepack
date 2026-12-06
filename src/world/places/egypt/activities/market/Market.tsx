// Miu's Market Stall: a Cairo market at dusk, drawn by hand (Scene.tsx, Foods.tsx, Lanterns.tsx). Customers come to the
// counter and say "Ahlan!"; she makes what they ask for and they say "Shukran!" (thank you). 1: Jamal's koshari, built
// layer by layer in the order of the picture recipe (rice, lentils, pasta, sauce, crispy onions). 2: the fennec wants
// three extra pinches of onions (counting). 3: the hippo wants mint tea: press and hold the teapot to pour, let go at
// the gold line (too much just drips over, with a giggle). The lanterns and the spice stall answer a tap.
import { AnimatePresence, motion } from 'motion/react'
import { Fragment, useEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Buddy, burst, DragArea, Draggable, DropZone, pick, say, shuffle, sounds, useAlive, useLandscape, useTimers, wait, type Line, type PuppetHandle } from '../../../../../sdk'
import { WIGGLE } from '../../../../kit/Stage'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { useSections } from '../../../../kit/sections'
import { art } from '../../art'
import { L } from '../../lines'
import type { ActivityProps } from '../../Place'
import { Hippo } from '../../puppets/Hippo'
import { Jamal } from '../../puppets/Jamal'
import { Miu } from '../../puppets/Miu'
import { Dish, GLASS_VIEW, glassY, KoshariBowl, SPOUT, Step, TeaGlass, Teapot, TeapotShadow, TEAPOT_VIEW, Tick, type Food } from './Foods'
import { customerSpot, marketLayout } from './layout'
import { MarketScene, useMarketBox } from './Scene'
import SECTIONS from './sections'
import { msfx } from './sfx'

const RECIPE: Food[] = ['rice', 'lentils', 'pasta', 'sauce', 'onions']
const STEP_LINE: Record<Food, Line> = { rice: L.market.recipe, lentils: L.market.lentils, pasta: L.market.pasta, sauce: L.market.sauce, onions: L.market.onions }
const PINCHES = 3
const GOLD = 0.8 // the gold line on the glass
const POUR_PER_S = 0.45

type Order = 'koshari' | 'onions' | 'tea'
const ORDERS: Order[] = ['koshari', 'onions', 'tea']

export function Market({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [story, setStory] = useState(!start || start === 'story')
  const [order, setOrder] = useState(start === 'onions' ? 1 : start === 'tea' ? 2 : 0)
  // Which order has walked up and ordered. Keyed to the order, so the next game never mounts (and starts talking) for a
  // frame on the last customer's arrival before this one has walked in.
  const [arrivedFor, setArrivedFor] = useState<number | null>(null)
  const arrived = arrivedFor === order
  const customer = useRef<PuppetHandle>(null)
  const miu = useRef<PuppetHandle>(null)
  const alive = useAlive()
  const landscape = useLandscape()
  const lay = marketLayout(landscape)
  const kind = ORDERS[order]

  useEffect(() => { enter(story ? 'story' : kind) }, [story, kind, enter])
  useEffect(() => setProgress(order, ORDERS.length), [order, setProgress])
  useEffect(() => (story ? undefined : msfx.market()), [story])

  // Each customer walks up to the counter and orders.
  useEffect(() => {
    if (story) return
    let cancelled = false
    void (async () => {
      msfx.steps()
      await wait(700)
      if (cancelled || !alive()) return
      void customer.current?.play(kind === 'koshari' ? 'nod' : 'jump')
      await say(kind === 'koshari' ? L.market.order : kind === 'onions' ? L.market.extra : L.market.tea)
      if (!cancelled && alive()) setArrivedFor(order)
    })()
    return () => {
      cancelled = true
    }
  }, [order, story])

  const served = async () => {
    sounds.correct()
    msfx.clink()
    burst(0.5, landscape ? 0.45 : 0.6)
    void customer.current?.play('cheer')
    void miu.current?.play('cheer')
    await say(kind === 'koshari' ? L.market.shukranJamal : kind === 'onions' ? L.market.shukranFennec : L.market.shukranHippo)
    if (!alive()) return
    if (kind === 'koshari') {
      await say(L.market.shukran)
      if (!alive()) return
    }
    await wait(500)
    if (!alive()) return
    if (order + 1 < ORDERS.length) setOrder(order + 1)
    else {
      void miu.current?.play('dance')
      await say(L.market.yum)
      await wait(300)
      if (alive()) onDone()
    }
  }

  if (story) return <StoryBeat lines={[L.market.story]} friend={<Miu height="100%" />} scene={<MarketScene still />} onDone={() => setStory(false)} />

  const who = kind === 'koshari' ? <Jamal ref={customer} height="100%" /> : kind === 'onions' ? <Buddy ref={customer} img={art.fennec} voice="fennec" height="100%" /> : <Hippo ref={customer} height="100%" />
  return (
    <MarketScene
      onLantern={() => msfx.chime()}
      onSpice={() => {
        msfx.spice()
        void miu.current?.play('sniff')
      }}
      customer={
        // The customer stands behind the counter on the left, and walks in from the side.
        <AnimatePresence mode="wait">
          <motion.div
            key={order}
            initial={{ x: '-60cqw' }}
            animate={{ x: 0 }}
            exit={{ x: '-60cqw' }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
            style={{ position: 'absolute', left: `${lay.customer.left}cqw`, ...customerSpot(lay, kind === 'tea') }}
          >
            <Tappable label="Customer" onTap={() => void customer.current?.play('wiggle')} style={{ height: '100%', display: 'flex', alignItems: 'flex-end' }}>
              {who}
            </Tappable>
          </motion.div>
        </AnimatePresence>
      }
      miu={
        // Miu sits on the counter on the right, like cats do.
        <Tappable label="Miu" onTap={() => (void miu.current?.play('purr'), void say(pick(L.tickle.miu)))} style={{ position: 'absolute', right: `${lay.miu.right}cqw`, bottom: `${lay.miu.bottom}cqh`, height: `min(${lay.miu.height}cqh, ${lay.miu.maxW}cqw)` }}>
          <Miu ref={miu} height="100%" />
        </Tappable>
      }
    >
      {arrived && kind === 'koshari' && <Koshari key="k" onServed={() => void served()} />}
      {arrived && kind === 'onions' && <ExtraOnions key="o" onServed={() => void served()} />}
      {arrived && kind === 'tea' && <Tea key="t" onServed={() => void served()} />}
    </MarketScene>
  )
}

/**
 * A tap target around a puppet. Not a <button>: Safari on iPhone and iPad clips a button's content to its box, so a
 * jumping friend's head was cut off at the top of the button (it looked like it went behind the spice cones).
 */
function Tappable({ label, onTap, style, children }: { label: string; onTap: () => void; style?: CSSProperties; children: ReactNode }) {
  return (
    <div
      role="button"
      tabIndex={0}
      aria-label={label}
      onClick={onTap}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') (e.preventDefault(), onTap())
      }}
      style={{ cursor: 'pointer', touchAction: 'manipulation', ...style }}
    >
      {children}
    </div>
  )
}

/** The bottom of the play: just above the counter's front edge. */
const onCounter = (lip: number) => `calc(var(--safe-bottom) + ${lip + 1.2}cqh)`

/** A soft gold glow behind something she should pick (the dishes have no tile to put a ring on). */
function Halo({ on }: { on: boolean }) {
  if (!on) return null
  return (
    <motion.div
      aria-hidden
      animate={{ scale: [0.85, 1.15, 0.85], opacity: [0.7, 1, 0.7] }}
      transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
      style={{ position: 'absolute', inset: '-18%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255, 214, 92, 0.85) 0%, rgba(255, 214, 92, 0.35) 45%, rgba(255, 214, 92, 0) 70%)', pointerEvents: 'none', willChange: 'transform' }}
    />
  )
}

/** The recipe card hanging from the awning: the five dishes in order; done ones get a tick, the next one glows. */
function RecipeCard({ done, help }: { done: number; help: boolean }) {
  const landscape = useLandscape()
  const icon = landscape ? 'min(9.5cqh, 7cqw)' : 'min(6.4cqh, 11.5cqw)'
  return (
    <div style={{ position: 'absolute', top: 'var(--top-clear)', left: '50%', translate: '-50% 0', zIndex: 4 }}>
      {[0.18, 0.82].map((x) => (
        <div key={x} style={{ position: 'absolute', left: `${x * 100}%`, bottom: '100%', width: 3, height: 'max(0px, calc(var(--top-clear) - 9cqh))', background: '#94603F' }} />
      ))}
      <div style={{ display: 'flex', alignItems: 'center', gap: 4, background: '#FFF7EC', borderRadius: 22, padding: '6px 12px', border: '4px solid #C99266', boxShadow: 'var(--shadow)' }}>
        {RECIPE.map((f, i) => (
          <Fragment key={f}>
            <motion.div animate={help && i === done ? { scale: [1, 1.2, 1] } : {}} transition={{ repeat: Infinity, duration: 0.9 }} style={{ position: 'relative', width: icon, aspectRatio: '1.2', borderRadius: 12, background: i === done ? 'rgba(255, 200, 61, 0.4)' : 'transparent' }}>
              <Dish food={f} shadow={false} style={{ opacity: i < done ? 0.45 : 1 }} />
              {i < done && <Tick style={{ position: 'absolute', right: '-8%', bottom: '-12%', width: '46%', height: 'auto', aspectRatio: '1' }} />}
            </motion.div>
            {i < RECIPE.length - 1 && <Step style={{ width: `calc(${icon} * 0.16)`, height: 'auto', aspectRatio: '20 / 24' }} />}
          </Fragment>
        ))}
      </div>
    </div>
  )
}

function Koshari({ onServed }: { onServed: () => void }) {
  const timers = useTimers()
  const [layers, setLayers] = useState<Food[]>([])
  const [wiggle, setWiggle] = useState<Food | null>(null)
  const [help, setHelp] = useState(false)
  const [shelf] = useState(() => shuffle(RECIPE))
  const busy = useRef(false)
  const alive = useAlive()
  const landscape = useLandscape()
  const lay = marketLayout(landscape)
  const next = RECIPE[layers.length]

  useEffect(() => {
    if (next) void say(STEP_LINE[next])
  }, [next])

  const add = async (f: Food) => {
    if (busy.current || !next) return false
    if (f !== next) {
      sounds.oops()
      setWiggle(f)
      setHelp(true)
      timers.later(() => setWiggle(null), 500)
      void say(L.market.wrong)
      return false
    }
    const n = [...layers, f]
    setLayers(n)
    setHelp(false)
    msfx.plop()
    sounds.note(n.length * 2)
    if (n.length === RECIPE.length) {
      busy.current = true
      await wait(500)
      if (alive()) onServed()
    }
    return true
  }

  const size = landscape ? 'min(40cqh, 30cqw)' : 'min(26cqh, 50cqw)'
  // Five dishes in a row must fit a 390px-wide phone in portrait, where --target (84px) would overflow it: there they
  // take a fifth of the width (17.5cqw, gaps included), never under the iPhone's 64px.
  const item = landscape ? 'max(var(--target), min(17cqh, 12.5cqw))' : 'max(64px, min(10cqh, 17.5cqw))'
  return (
    <>
      <RecipeCard done={layers.length} help={help} />
      <DragArea style={{ position: 'absolute', left: 0, right: 0, bottom: onCounter(lay.lip), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1cqh', pointerEvents: 'none', zIndex: 5 }}>
        <DropZone id="bowl">
          <KoshariBowl layers={layers} width={size} />
        </DropZone>
        <div style={{ display: 'flex', gap: 'min(10px, 1.5cqw)', alignItems: 'flex-end' }}>
          {shelf
            .filter((f) => !layers.includes(f))
            .map((f) => (
              <motion.div key={f} layout animate={wiggle === f ? WIGGLE : {}} style={{ position: 'relative' }}>
                <Halo on={help && f === next} />
                <Draggable onDrop={(zone) => (zone === 'bowl' ? void add(f) : false)} onTap={() => void add(f)} style={{ pointerEvents: 'auto' }}>
                  <div role="button" aria-label={f} style={{ width: item, aspectRatio: '1.2', minHeight: 'var(--target)' }}>
                    <Dish food={f} />
                  </div>
                </Draggable>
              </motion.div>
            ))}
        </div>
      </DragArea>
    </>
  )
}

function ExtraOnions({ onServed }: { onServed: () => void }) {
  const [pinches, setPinches] = useState(0)
  const busy = useRef(false)
  const alive = useAlive()
  const landscape = useLandscape()
  const lay = marketLayout(landscape)

  useEffect(() => void say(L.market.pinch), [])

  const add = async () => {
    if (busy.current || pinches >= PINCHES) return
    busy.current = true
    const n = pinches + 1
    setPinches(n)
    msfx.sprinkle()
    sounds.note(n * 2)
    await say(L.market.count[n - 1])
    busy.current = false
    if (n === PINCHES && alive()) onServed()
  }

  const size = landscape ? 'min(40cqh, 30cqw)' : 'min(26cqh, 50cqw)'
  const item = landscape ? 'max(var(--target), min(21cqh, 16cqw))' : 'max(var(--target), min(13cqh, 24cqw))'
  return (
    <DragArea style={{ position: 'absolute', left: 0, right: 0, bottom: onCounter(lay.lip), display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '1cqh', pointerEvents: 'none', zIndex: 5 }}>
      <div style={{ position: 'relative' }}>
        <DropZone id="bowl">
          <KoshariBowl layers={RECIPE} pinches={pinches} width={size} />
        </DropZone>
        <div style={{ position: 'absolute', left: '50%', bottom: '86%', translate: '-50% 0', fontSize: `calc(${size} * 0.26)`, lineHeight: 1, fontWeight: 700, color: 'var(--hotpink)', textShadow: '0 4px 0 #fff' }}>
          <AnimatePresence mode="popLayout">
            {pinches > 0 && (
              <motion.span key={pinches} initial={{ scale: 0 }} animate={{ scale: 1 }} exit={{ scale: 0 }} style={{ display: 'inline-block' }}>
                {pinches}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>
      <div style={{ position: 'relative' }}>
        <Halo on={pinches === 0} />
        <Draggable onDrop={(zone) => (zone === 'bowl' ? void add() : false)} onTap={() => void add()} style={{ pointerEvents: 'auto' }}>
          <div role="button" aria-label="onions" style={{ width: item, aspectRatio: '1.2', minHeight: 'var(--target)' }}>
            <Dish food="onions" />
          </div>
        </Draggable>
      </div>
    </DragArea>
  )
}

// The tea station, in its own units: the teapot (150 x 140) on the left, the glass (70 x 110) on the right, both
// standing on y = 170. Pouring lifts the pot and tips it about its foot until the spout is over the glass.
const STATION = { w: 260, h: 170 }
const POT_X = 0
const GLASS_X = 176
const PIVOT = { x: 100, y: 160 }
const TILT = 40
const LIFT = 84

/** Where the spout's tip is while she pours (station units). */
function spoutTip() {
  const a = (TILT * Math.PI) / 180
  const dx = POT_X + SPOUT.x - PIVOT.x
  const dy = STATION.h - TEAPOT_VIEW.h + SPOUT.y - PIVOT.y
  return { x: PIVOT.x + dx * Math.cos(a) - dy * Math.sin(a), y: PIVOT.y + dx * Math.sin(a) + dy * Math.cos(a) - LIFT }
}

function Tea({ onServed }: { onServed: () => void }) {
  const [fill, setFill] = useState(0)
  const [pouring, setPouring] = useState(false)
  const [flowing, setFlowing] = useState(false)
  const [spill, setSpill] = useState(false)
  const [poured, setPoured] = useState(false)
  const fillRef = useRef(0)
  const done = useRef(false)
  const alive = useAlive()
  const landscape = useLandscape()
  const lay = marketLayout(landscape)
  const b = useMarketBox()

  useEffect(() => void say(L.market.pour), [])

  // While she holds, the pot tips; once the spout is over the glass, the tea flows and rises.
  useEffect(() => {
    if (!pouring) return
    let raf = 0
    const t0 = performance.now()
    let last = t0
    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      const dt = Math.min(0.05, (now - last) / 1000)
      last = now
      if (now - t0 < 260) return
      setFlowing(true)
      msfx.pour()
      fillRef.current = Math.min(1.08, fillRef.current + POUR_PER_S * dt)
      setFill(fillRef.current)
      if (fillRef.current >= 1.08) void stop()
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [pouring])

  const stop = async () => {
    setPouring(false)
    setFlowing(false)
    if (done.current || fillRef.current < GOLD - 0.12) return
    done.current = true
    if (fillRef.current > GOLD + 0.1) {
      // A little too much: it drips over the side, then settles at the line.
      setSpill(true)
      msfx.drip()
      await say(L.market.whoops)
      if (!alive()) return
      fillRef.current = GOLD
      setFill(GOLD)
      setSpill(false)
    } else sounds.sparkle()
    setPoured(true)
    await wait(300)
    if (alive()) onServed()
  }

  if (!b) return null
  // Station units to px: the glass is about a quarter of the screen tall on a wide screen.
  const Hpx = b.H / b.px
  const Wpx = b.W / b.px
  const k = Math.min(Hpx * (landscape ? 0.24 : 0.15), Wpx * (landscape ? 0.18 : 0.3)) / GLASS_VIEW.h
  const px = (n: number) => n * k
  const level = Math.min(1, fill)
  const tip = spoutTip()
  const surface = STATION.h - GLASS_VIEW.h + glassY(level)
  const mid = GLASS_X + GLASS_VIEW.w / 2
  return (
    <div style={{ position: 'absolute', left: '50%', bottom: onCounter(lay.lip), width: px(STATION.w), height: px(STATION.h), translate: '-50% 0', zIndex: 5 }}>
      {/* the glass, with its gold line */}
      <div style={{ position: 'absolute', left: px(GLASS_X), bottom: 0, width: px(GLASS_VIEW.w), height: px(GLASS_VIEW.h) }}>
        <TeaGlass level={level} gold={GOLD} />
        {spill &&
          [0, 1, 2].map((i) => (
            <motion.div key={i} initial={{ y: 0, opacity: 1 }} animate={{ y: px(60), opacity: 0 }} transition={{ duration: 0.8, delay: i * 0.15 }} style={{ position: 'absolute', left: i % 2 ? '-4%' : '92%', top: '6%', width: px(7), height: px(9), borderRadius: '50%', background: '#D98E3A' }} />
          ))}
        {poured &&
          [0, 1].map((i) => (
            <motion.svg key={i} viewBox="0 0 20 40" initial={{ opacity: 0, y: 0 }} animate={{ opacity: [0, 0.8, 0], y: -px(30) }} transition={{ duration: 1.8, delay: i * 0.5, repeat: Infinity }} style={{ position: 'absolute', left: `${30 + i * 22}%`, top: `-${px(24)}px`, width: px(10), height: px(20), overflow: 'visible' }}>
              <path d="M10 38 C2 30 18 22 10 14 C4 8 12 4 10 0" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" />
            </motion.svg>
          ))}
      </div>
      {/* the stream of tea, from the spout's tip into the middle of the glass */}
      {flowing && (
        <svg viewBox={`0 0 ${STATION.w} ${STATION.h}`} style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', pointerEvents: 'none' }}>
          <path d={`M${tip.x} ${tip.y} C${tip.x + 8} ${tip.y + 2} ${mid - 2} ${tip.y + 10} ${mid} ${surface}`} stroke="#D98E3A" strokeWidth={5} strokeLinecap="round" fill="none" opacity={0.95} />
          <path d={`M${tip.x + 1} ${tip.y + 1} C${tip.x + 8} ${tip.y + 3} ${mid - 3} ${tip.y + 10} ${mid - 1} ${surface - 4}`} stroke="#F6C27A" strokeWidth={1.6} strokeLinecap="round" fill="none" />
        </svg>
      )}
      <motion.div animate={{ opacity: pouring ? 0.4 : 1, scale: pouring ? 0.8 : 1 }} style={{ position: 'absolute', left: px(POT_X), bottom: 0, width: px(TEAPOT_VIEW.w), height: px(TEAPOT_VIEW.h), pointerEvents: 'none' }}>
        <TeapotShadow />
      </motion.div>
      {/* the teapot: press and hold it to pour */}
      <motion.button
        aria-label="Pour the tea"
        onPointerDown={(e) => {
          if (done.current) return
          ;(e.currentTarget as Element).setPointerCapture?.(e.pointerId)
          setPouring(true)
        }}
        onPointerUp={() => pouring && void stop()}
        onPointerCancel={() => pouring && void stop()}
        onContextMenu={(e) => e.preventDefault()}
        animate={{ rotate: pouring ? TILT : 0, y: pouring ? -px(LIFT) : 0 }}
        transition={{ type: 'spring', stiffness: 220, damping: 20 }}
        style={{ position: 'absolute', left: px(POT_X), bottom: 0, width: px(TEAPOT_VIEW.w), height: px(TEAPOT_VIEW.h), touchAction: 'none', transformOrigin: `${(PIVOT.x - POT_X) / TEAPOT_VIEW.w * 100}% ${(PIVOT.y - (STATION.h - TEAPOT_VIEW.h)) / TEAPOT_VIEW.h * 100}%`, WebkitUserSelect: 'none', userSelect: 'none', zIndex: 1 }}
      >
        <Halo on={fill === 0 && !pouring} />
        <Teapot style={{ position: 'relative', pointerEvents: 'none' }} />
      </motion.button>
    </div>
  )
}
