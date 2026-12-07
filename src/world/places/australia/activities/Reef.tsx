// Great Barrier Reef: snorkel hide-and-seek. Find the sea turtle, the clownfish in her anemone, the starfish, then the
// shy octopus peeking out of her cave. Everyone on the reef is a little puppet who says hello when poked (the puffer
// puffs up, the crab snaps, the shell shows its pearl), and the reef itself is drawn by hand (reef/Scene.tsx).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode, type Ref } from 'react'
import { burst, say, sounds, SparklePuppet, useAlive, useElementSize, wait, type PuppetHandle, useTimers } from '../../../../sdk'
import { Stage, WIGGLE } from '../../../kit/Stage'
import { StoryBeat } from '../../../kit/StoryBeat'
import { useSections } from '../../../kit/sections'
import SECTIONS from './Reef.sections'
import { L } from '../lines'
import type { ActivityProps } from '../Place'
import { Clownfish, Crab, Octopus, Puffer, Seashell, Starfish } from '../puppets/reef'
import { Shelly } from '../puppets/Shelly'
import { ANEMONE, CRITTERS, type CritterId } from './reef/layout'
import { rsfx } from './reef/sfx'
import { Anemone, Bubble, Cave, REEF_CSS, ReefFloor, ReefLife, ReefPicture, ReefWater, Tick, Weeds } from './reef/Scene'

const ORDER = ['turtle', 'clownfish', 'starfish', 'octopus'] as const

const PUPPET: Record<CritterId, (ref: Ref<PuppetHandle>) => ReactNode> = {
  // Shelly is wider than she is tall: she is a little taller than her button and her flippers reach out past its sides.
  turtle: (ref) => <Shelly ref={ref} pose="swim" height="112%" style={{ position: 'absolute', top: '-6%', left: '50%', translate: '-50% 0', pointerEvents: 'none' }} />,
  clownfish: (ref) => <Clownfish ref={ref} />,
  starfish: (ref) => <Starfish ref={ref} />,
  octopus: () => null, // drawn in her cave, below
  crab: (ref) => <Crab ref={ref} />,
  puffer: (ref) => <Puffer ref={ref} />,
  shell: (ref) => <Seashell ref={ref} />,
}
const sizeOf = (size: number) => `max(var(--target), ${size}cqmin)`

export function Reef({ onDone, setProgress }: ActivityProps) {
  const timers = useTimers()
  const { start, enter } = useSections(SECTIONS)
  const firstRound = start && start !== 'story' ? ORDER.indexOf(start) : 0
  const [story, setStory] = useState(!start || start === 'story')
  const [round, setRound] = useState(firstRound)
  const [found, setFound] = useState<string[]>(() => ORDER.slice(0, firstRound))
  useEffect(() => enter(story ? 'story' : ORDER[round]), [story, round, enter])
  const [hint, setHint] = useState(false)
  const [wiggle, setWiggle] = useState<string | null>(null)
  const [bubbles, setBubbles] = useState<{ id: number; x: number; y: number }[]>([])
  const busy = useRef(false)
  const area = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(area)
  const unit = Math.min(width, height) / 1000
  const buddies = useRef<Record<string, PuppetHandle | null>>({})
  const sparkle = useRef<PuppetHandle>(null)
  const alive = useAlive()
  const target = ORDER[round]
  const targetX = CRITTERS.find((c) => c.id === target)!.x

  useEffect(() => setProgress(found.length, ORDER.length), [found.length, setProgress])
  // The sea all round her, once she's in the water.
  useEffect(() => (story ? undefined : rsfx.bed()), [story])

  const bubble = (clientX: number, clientY: number) => {
    const r = area.current?.getBoundingClientRect()
    if (!r) return
    const id = Date.now() + Math.random()
    setBubbles((b) => [...b, { id, x: clientX - r.left, y: clientY - r.top }])
    timers.later(() => setBubbles((b) => b.filter((x) => x.id !== id)), 1000)
  }

  const tap = async (id: CritterId, x: number, y: number) => {
    if (busy.current) return
    if (found.includes(id)) {
      // An old friend: a little hello, nothing to say.
      rsfx.hello[id]()
      void buddies.current[id]?.play('wiggle')
      return
    }
    if (id !== target) {
      rsfx.hello[id]()
      void buddies.current[id]?.play('wiggle')
      setWiggle(id)
      timers.later(() => setWiggle(null), 500)
      setHint(true)
      void sparkle.current?.play('think')
      await say(L.reef.thats[id])
      if (alive() && !busy.current) void say(L.reef.find[target])
      return
    }
    busy.current = true
    sounds.correct()
    const r = area.current?.getBoundingClientRect()
    if (r) burst((r.left + (r.width * x) / 100) / window.innerWidth, (r.top + (r.height * y) / 100) / window.innerHeight)
    void buddies.current[id]?.play('cheer')
    void sparkle.current?.play('cheer')
    setFound((f) => [...f, id])
    setHint(false)
    await say(L.reef.found[target])
    await wait(300)
    if (!alive()) return
    if (round + 1 >= ORDER.length) {
      onDone()
      return
    }
    setRound(round + 1)
    busy.current = false
  }

  if (story) return <StoryBeat lines={L.reef.story} scene={<ReefPicture />} onDone={() => setStory(false)} />

  return (
    <Stage scene={<ReefWater />} prompt={L.reef.find[target]} style={{ backgroundColor: '#5CCAE3' }}>
      <style>{REEF_CSS}</style>
      {/* The play box runs out to the sides and the bottom of the screen, so the reef is drawn on the same box the
          friends are placed in. */}
      <div
        ref={area}
        onPointerDown={(e) => {
          if (e.target === e.currentTarget) rsfx.bubbles()
          bubble(e.clientX, e.clientY)
        }}
        style={{ position: 'absolute', inset: '0 -16px calc(-1 * (var(--safe-bottom) + 12px)) -16px', containerType: 'size', pointerEvents: 'auto' }}
      >
        <ReefFloor />
        <ReefLife />
        {unit > 0 && <Weeds u={unit} />}
        <Anemone layer="back" style={{ left: `${ANEMONE.x}%`, top: `${ANEMONE.y}%`, width: sizeOf(27), translate: '-50% -82%' }} />
        {CRITTERS.map((c, i) => {
          const isFound = found.includes(c.id)
          const glow = hint && c.id === target
          const octo = c.id === 'octopus'
          return (
            <motion.button
              key={c.id}
              aria-label={c.id}
              onClick={() => void tap(c.id, c.x, c.y)}
              animate={wiggle === c.id ? WIGGLE : c.swims ? { y: [0, -10, 0], x: [0, 6, 0] } : { y: 0, x: 0 }}
              transition={wiggle === c.id ? undefined : c.swims ? { repeat: Infinity, duration: 3 + (i % 3) * 0.6, ease: 'easeInOut' } : undefined}
              className={glow ? 'world-glow' : undefined}
              style={{ position: 'absolute', left: `${c.x}%`, top: `${c.y}%`, translate: '-50% -50%', width: sizeOf(c.size), aspectRatio: '1', borderRadius: '50%', display: 'grid', placeItems: 'center', background: glow ? 'rgba(255,255,255,0.5)' : 'transparent', willChange: 'transform' }}
            >
              {octo && <Cave layer="back" />}
              {octo ? (
                // She hides in her cave with only her eyes showing, and climbs out onto the rock once she's found.
                <div style={{ position: 'absolute', inset: '-40% -40% 0 -40%', padding: '40% 40% 0', overflow: isFound ? 'visible' : 'hidden' }}>
                  <div style={{ height: '100%', translate: isFound ? '0 -12%' : '0 33%', transition: 'translate 0.6s cubic-bezier(.3,1.5,.5,1)' }}>
                    <div style={{ height: '100%', position: 'relative', animation: isFound ? undefined : 'reef-peek 3.4s ease-in-out infinite', willChange: 'transform' }}>
                      <Octopus ref={(h) => void (buddies.current[c.id] = h)} height="128%" style={{ position: 'absolute', left: '50%', bottom: 0, translate: '-50% 0' }} />
                    </div>
                  </div>
                </div>
              ) : (
                PUPPET[c.id]((h) => void (buddies.current[c.id] = h))
              )}
              {octo && <Cave layer="front" />}
              <AnimatePresence>
                {isFound && (
                  <motion.span initial={{ scale: 0, rotate: -40 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 380, damping: 14, delay: 0.5 }} style={{ position: 'absolute', top: octo ? '-30%' : c.id === 'turtle' ? '-12%' : '2%', right: '2%' }}>
                    <Tick size="clamp(26px, 5cqmin, 44px)" />
                  </motion.span>
                )}
              </AnimatePresence>
            </motion.button>
          )
        })}
        <Anemone layer="front" style={{ left: `${ANEMONE.x}%`, top: `${ANEMONE.y}%`, width: sizeOf(27), translate: '-50% -82%' }} />
        {/* Sparkle snorkeling along; she turns toward the right friend when a hint is showing. */}
        <motion.div animate={{ y: [0, -8, 0], rotate: [-2, 2, -2] }} transition={{ repeat: Infinity, duration: 3 }} style={{ position: 'absolute', left: '11%', bottom: '35.5%', pointerEvents: 'none', willChange: 'transform' }}>
          <SparklePuppet ref={sparkle} pose="snorkel" height="min(160px, 18vh)" lookToward={hint ? Math.max(-1, Math.min(1, (targetX - 15) / 40)) : 0.3} />
        </motion.div>
        {bubbles.map((b) => (
          <div key={b.id} style={{ position: 'absolute', left: b.x, top: b.y, pointerEvents: 'none' }}>
            {[[-16, 0, 26, 0], [8, -10, 18, 0.08], [-2, 12, 14, 0.16]].map(([dx, dy, size, delay]) => (
              <div key={dx} style={{ position: 'absolute', left: dx - size / 2, top: dy - size / 2, opacity: 0, willChange: 'transform, opacity', animation: `reef-pop 0.9s ease-out ${delay}s both` }}>
                <Bubble size={size} />
              </div>
            ))}
          </div>
        ))}
      </div>
    </Stage>
  )
}
