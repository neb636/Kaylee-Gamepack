// The way to Nai Nai's: Chongqing at night (City.tsx). Two taps: the cable car (Sparkle and Hong hop in and it glides
// over the river while the city pans past), then Nai Nai's red door, and Nai Nai pops out to say come in.
// `at: 'door'` starts docked at her house (the deep link).
import { animate, motion, useMotionValue, type AnimationPlaybackControls, type TargetAndTransition } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type ReactNode, type RefObject } from 'react'
import { say, SparklePuppet, sounds, useAlive, useTimers, wait, type PuppetHandle } from '../../../../../sdk'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { Hong } from '../../puppets/Hong'
import { NaiNai } from '../../puppets/NaiNai'
import { CityScene, type CityLayout } from './City'
import { hsfx } from './sfx'

const T = L.hotpot
/** How long the ride over the river takes, in seconds. */
const RIDE = 4.4
/** Puppet widths for their heights (their viewBoxes). */
const SPARKLE_W = 836 / 960
const PANDA_W = 400 / 480

type Stage = 'car' | 'hop' | 'ride' | 'land' | 'door' | 'nai'
const REST: TargetAndTransition = { x: 0, y: 0, scale: 1, opacity: 1 }

export function Arrival({ onDone, at }: { onDone: () => void; at?: 'car' | 'door' }) {
  const timers = useTimers()
  const alive = useAlive()
  const docked = at === 'door'
  const ride = useMotionValue(docked ? 1 : 0)
  const [stage, setStage] = useState<Stage>(docked ? 'door' : 'car')
  const [side, setSide] = useState<'left' | 'right'>(docked ? 'right' : 'left')
  const [riders, setRiders] = useState(false)
  const [naiOut, setNaiOut] = useState(false)
  const sparkle = useRef<PuppetHandle>(null)
  const hong = useRef<PuppetHandle>(null)
  const nai = useRef<PuppetHandle>(null)
  const glide = useRef<AnimationPlaybackControls | null>(null)

  useEffect(() => hsfx.city(), [])
  useEffect(() => () => glide.current?.stop(), [])
  useEffect(() => {
    const t = timers.later(() => {
      void sparkle.current?.play('wave')
      void hong.current?.play('wave')
    }, 400)
    return () => clearTimeout(t)
  }, [])
  // Stuck for a while: Sparkle says it once more.
  useEffect(() => {
    if (stage !== 'car' && stage !== 'door') return
    const t = timers.later(() => void say(stage === 'car' ? T.car : T.door), 9000)
    return () => clearTimeout(t)
  }, [stage])

  const tapCar = async () => {
    if (stage !== 'car') return
    sounds.pop()
    setStage('hop')
    void sparkle.current?.play('hop')
    timers.later(() => void hong.current?.play('hop'), 160)
    await wait(880)
    if (!alive()) return
    setRiders(true)
    await wait(420)
    if (!alive()) return
    setStage('ride')
    hsfx.cable()
    void say(T.river)
    glide.current = animate(ride, 1, { duration: RIDE, ease: 'easeInOut' })
    await glide.current
    if (!alive()) return
    // Docked: out they hop onto the right bank.
    setRiders(false)
    setSide('right')
    setStage('land')
    await wait(60)
    void sparkle.current?.play('hop')
    timers.later(() => void hong.current?.play('hop'), 160)
    await wait(900)
    if (alive()) setStage('door')
  }

  const tapDoor = async () => {
    if (stage !== 'door') return
    hsfx.door()
    setStage('nai')
    await wait(380)
    if (!alive()) return
    setNaiOut(true)
    await wait(260)
    if (!alive()) return
    void nai.current?.play('wave')
    timers.later(() => {
      void sparkle.current?.play('cheer')
      void hong.current?.play('cheer')
    }, 500)
    await say(T.welcome)
    await wait(300)
    if (alive()) onDone()
  }

  const prompt = stage === 'car' || stage === 'hop' ? T.car : stage === 'ride' || stage === 'land' ? T.river : stage === 'door' ? T.door : null
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#2C2770' }}>
      <CityScene ride={ride} carGlow={stage === 'car'} onCar={tapCar} riders={riders} doorGlow={stage === 'door'} doorOpen={stage === 'nai'} onDoor={tapDoor}>
        {(lay) => (
          <Crew lay={lay} side={side} stage={stage} sparkle={sparkle} hong={hong}>
            {naiOut && <NaiNaiOut lay={lay} nai={nai} />}
          </Crew>
        )}
      </CityScene>
      {prompt && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', padding: '0 12px', zIndex: 20 }}>
          <PromptBubble text={prompt} speak={stage === 'car' || stage === 'door'} />
        </div>
      )}
    </div>
  )
}

/** Sparkle and Hong, standing on whichever bank they're on: they hop into the cabin on the left and out of it on the
 *  right. Positions are in the near layer, so they pan with it. */
function Crew({ lay, side, stage, sparkle, hong, children }: { lay: CityLayout; side: 'left' | 'right'; stage: Stage; sparkle: RefObject<PuppetHandle | null>; hong: RefObject<PuppetHandle | null>; children?: ReactNode }) {
  const left = side === 'left'
  const { who, toCar, hopIn, gone } = useMemo(() => {
    const { s, gy, spots } = lay
    const sh = 0.28 * s
    const hh = 0.22 * s
    const who = [
      { key: 'sparkle', x: left ? spots.sparkleL : spots.sparkleR, h: sh, w: sh * SPARKLE_W, delay: 0 },
      { key: 'hong', x: left ? spots.hongL : spots.hongR, h: hh, w: hh * PANDA_W, delay: 0.16 },
    ]
    // From each one's spot to the middle of the cabin (where they shrink into it, or grow out of it).
    const c = left ? lay.carIn : lay.carOut
    const toCar = who.map((p) => ({ x: c.x - (p.x + p.w / 2), y: c.y - (gy - p.h / 2) }))
    const hopIn = toCar.map(
      (d, i): TargetAndTransition => ({
        x: [0, d.x * 0.45, d.x],
        y: [0, d.y - 0.14 * s, d.y],
        scale: [1, 0.85, 0.25],
        opacity: [1, 1, 0],
        transition: { duration: 0.75, delay: who[i].delay, times: [0, 0.55, 1], ease: 'easeInOut' },
      }),
    )
    const gone = toCar.map((d): TargetAndTransition => ({ x: d.x, y: d.y, scale: 0.25, opacity: 0 }))
    return { who, toCar, hopIn, gone }
  }, [lay, left])
  const { gy } = lay
  return (
    <>
      {who.map((p, i) => (
        <motion.div
          key={`${side}-${p.key}`}
          initial={left ? false : { x: toCar[i].x, y: toCar[i].y, scale: 0.25, opacity: 0 }}
          animate={left ? (stage === 'car' ? REST : stage === 'hop' ? hopIn[i] : gone[i]) : { ...REST, transition: { duration: 0.7, delay: p.delay, ease: 'easeOut' } }}
          style={{ position: 'absolute', left: p.x, top: gy - p.h, width: p.w, height: p.h, zIndex: 4, pointerEvents: 'none', transformOrigin: '50% 100%' }}
        >
          {p.key === 'sparkle' ? <SparklePuppet ref={sparkle} height={`${p.h}px`} lookToward={0.6} /> : <Hong ref={hong} height={`${p.h}px`} />}
        </motion.div>
      ))}
      {children}
    </>
  )
}

/** Nai Nai pops out of her door with a spring. */
function NaiNaiOut({ lay, nai }: { lay: CityLayout; nai: RefObject<PuppetHandle | null> }) {
  const h = 0.32 * lay.s
  const w = h * PANDA_W
  return (
    <motion.div
      key="nai"
      initial={{ scale: 0.2, y: 0.08 * lay.s, opacity: 0 }}
      animate={{ scale: 1, y: 0, opacity: 1 }}
      transition={{ type: 'spring', bounce: 0.5 }}
      style={{ position: 'absolute', left: lay.spots.naiX - w / 2, top: lay.gy - h + 0.01 * lay.s, width: w, height: h, zIndex: 5, transformOrigin: '50% 100%', pointerEvents: 'none' }}
    >
      <NaiNai ref={nai} height={`${h}px`} />
    </motion.div>
  )
}
