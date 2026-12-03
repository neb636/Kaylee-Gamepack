// Beach Postcard: free coloring (no wrong colors!), then send it home with "G'day, mate!". The beach is drawn by hand
// (postcard/Scene.tsx) and Pip is her live puppet; only the coloring page itself is a generated picture.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { burst, say, sounds, useAlive, wait, useTimers, type PuppetHandle } from '../../../../sdk'
import { ColoringPage } from '../../../kit/ColoringPage'
import { HudButton } from '../../../kit/Hud'
import { Stage } from '../../../kit/Stage'
import { StoryBeat } from '../../../kit/StoryBeat'
import { useSections } from '../../../kit/sections'
import SECTIONS from './Postcard.sections'
import { art } from '../art'
import { L } from '../lines'
import { Pip } from '../puppets/Pip'
import { BeachScene } from './postcard/Scene'
import { bsfx } from './postcard/sfx'
import type { ActivityProps } from '../Place'

const ENOUGH = 5 // fills before the send button shows up

export function Postcard({ onDone, setProgress }: ActivityProps) {
  const timers = useTimers()
  const { start, enter } = useSections(SECTIONS)
  const [phase, setPhase] = useState<'story' | 'color' | 'send'>(start ?? 'story')
  useEffect(() => enter(phase), [phase, enter])
  // Small waves and far gulls, from the story to the postcard flying off.
  useEffect(() => bsfx.bed(), [])
  const [fills, setFills] = useState(0)
  const [flying, setFlying] = useState(false)
  const alive = useAlive()
  const pip = useRef<PuppetHandle>(null)
  useEffect(() => setProgress(phase === 'send' ? 1 : 0, 2), [phase, setProgress])

  useEffect(() => {
    if (fills === ENOUGH) void say(L.postcard.send)
  }, [fills])

  const send = async () => {
    setPhase('send')
    sounds.sparkle()
    timers.later(() => void pip.current?.play('wave'), 500)
    await say(L.postcard.gday)
    if (!alive()) return
    // Off it flies, home to Kaylee's house, with a sparkly trail.
    setFlying(true)
    sounds.whoosh()
    burst(0.5, 0.5)
    timers.later(() => sounds.sparkle(), 450)
    timers.later(() => burst(0.85, 0.15), 700)
    await wait(1500)
    if (alive()) onDone()
  }

  useEffect(() => { if (start === 'send') void send() }, [start])

  if (phase === 'story') return <StoryBeat lines={[L.postcard.story]} friend={<Pip height="100%" />} scene={<BeachScene still />} onDone={() => setPhase('color')} />

  return (
    <Stage scene={<BeachScene />} prompt={phase === 'color' ? L.postcard.how : undefined}>
      <AnimatePresence mode="wait">
        {phase === 'color' ? (
          <motion.div key="color" exit={{ rotateY: 90 }} style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 10 }}>
            <div style={{ flex: 1, minHeight: 0, width: '100%' }}>
              <ColoringPage
                src={art.colorPip}
                onFill={setFills}
                action={
                  fills >= ENOUGH && (
                    // The way on (docs/hud.md), at the end of the crayons where the page keeps it a space, so it never
                    // covers the picture. The page's --target is a crayon's size here, and the action row is 1.4 crayons tall.
                    <HudButton role="go" icon="play" label="Send" pulse pop={false} onClick={() => void send()} style={{ ['--hud-size' as string]: 'calc(var(--target) * 1.4)' }} />
                  )
                }
              />
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="back"
            initial={{ rotateY: -90 }}
            animate={flying ? { rotateY: 0, x: ['0vw', '6vw', '70vw'], y: ['0vh', '-6vh', '-80vh'], rotate: [0, -8, 28], scale: [1, 0.85, 0.25], opacity: [1, 1, 0] } : { rotateY: 0 }}
            transition={flying ? { duration: 1.3, ease: 'easeIn', times: [0, 0.3, 1] } : undefined}
            style={{ width: 'min(92%, 700px, calc((100vh - 200px) * 1.5))', aspectRatio: '1.5', background: 'var(--cream)', borderRadius: 24, boxShadow: 'var(--shadow)', border: '6px solid #fff', display: 'flex', padding: 'min(24px, 3vw)', gap: 16, position: 'relative' }}
          >
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: 12, fontSize: 'clamp(26px, 5vw, 52px)', fontWeight: 700, color: 'var(--hotpink)', lineHeight: 1.1 }}>
              <span>G'day, mate!</span>
              <span style={{ fontSize: '60%', color: 'var(--ink)' }}>
                With love{' '}
                <svg viewBox="0 0 40 36" aria-hidden style={{ display: 'inline-block', height: '0.85em', verticalAlign: '-0.08em' }}>
                  <path d="M20 34C8 25 2 18 2 11C2 5 7 1 12 1C16 1 19 3 20 6C21 3 24 1 28 1C33 1 38 5 38 11C38 18 32 25 20 34Z" fill="#FF5C9A" />
                  <path d="M28 5C32 5 34 8 34 11" fill="none" stroke="#FFC4DA" strokeWidth="3" strokeLinecap="round" />
                </svg>
              </span>
            </div>
            <div style={{ width: 2, background: 'var(--lavender-dark)' }} />
            <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'flex-end', justifyContent: 'space-between' }}>
              <motion.div initial={{ scale: 2.5, rotate: -30, opacity: 0 }} animate={{ scale: 1, rotate: 8, opacity: 1 }} transition={{ delay: 0.4, type: 'spring' }} style={{ width: '46%', aspectRatio: '0.85', background: '#fff', border: '4px dashed var(--hotpink)', display: 'grid', placeItems: 'center' }}>
                <img src={art.pip} alt="" draggable={false} style={{ width: '82%', height: '82%', objectFit: 'contain' }} />
              </motion.div>
              <div style={{ height: '48%', display: 'flex', alignItems: 'flex-end' }}>
                <Pip ref={pip} height="min(150px, 18vh, 20vw)" />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Stage>
  )
}
