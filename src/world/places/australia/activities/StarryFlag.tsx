// Starry Night: tap the five Southern Cross stars, watch them fly onto Australia's flag,
// drag the big seven-point star into place, then pick Australia's flag from three.
import { motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { burst, ChoiceCards, DragArea, Draggable, DropZone, numberWord, say, shuffle, sounds, useAlive, wait, type PuppetHandle } from '../../../../sdk'
import { COMMONWEALTH_STAR, Flag, SOUTHERN_CROSS, starPoints, type FlagId } from '../../../kit/Flag'
import { Stage } from '../../../kit/Stage'
import { StoryBeat } from '../../../kit/StoryBeat'
import { useSections } from '../../../kit/sections'
import SECTIONS from './StarryFlag.sections'
import { L } from '../lines'
import type { ActivityProps } from '../Place'
import { Kooky } from '../puppets/Kooky'
import { NightScene, Star } from './stars/Scene'
import { nsfx } from './stars/sfx'

// Put the real star pattern into the sky (same shape as on the flag), above the night scene's horizon.
const SKY = SOUTHERN_CROSS.map((s) => ({ ...s, left: 28.3 + ((s.x - 6300) / 2380) * 43.4, top: 8 + ((s.y - 840) / 3360) * 60 }))

export function StarryFlag({ onDone, setProgress }: ActivityProps) {
  const { start, enter } = useSections(SECTIONS)
  const [phase, setPhase] = useState<'story' | 'sky' | 'flag' | 'quiz'>(start ?? 'story')
  useEffect(() => enter(phase), [phase, enter])
  useEffect(() => setProgress({ story: 0, sky: 0, flag: 1, quiz: 2 }[phase], 3), [phase, setProgress])
  // Crickets and a cool breeze, from the story to the quiz.
  useEffect(() => nsfx.bed(), [])
  if (phase === 'story') return <StoryBeat lines={[L.stars.story]} friend={<Kooky height="100%" />} scene={<NightScene still />} onDone={() => setPhase('sky')} />
  if (phase === 'sky') return <Sky onDone={() => setPhase('flag')} />
  if (phase === 'flag') return <BuildFlag onDone={() => setPhase('quiz')} />
  return <Quiz onDone={onDone} />
}

/** Kooky the kookaburra watches from her branch in the corner, nodding along and cheering. A tap makes her laugh. */
function Perch({ puppet }: { puppet: RefObject<PuppetHandle | null> }) {
  return (
    <div style={{ ['--k' as string]: 'min(150px, 17vh, 24vw)', position: 'absolute', right: 0, bottom: 0, pointerEvents: 'none', zIndex: 2 }}>
      {/* a bare ghost gum branch reaching in from the edge, pale in the moonlight (scenery: no outline) */}
      <svg viewBox="0 0 300 120" aria-hidden style={{ position: 'absolute', right: 0, bottom: 'calc(var(--k) * -0.2)', width: 'calc(var(--k) * 2.1)', overflow: 'visible' }}>
        <path d="M300 60 C240 52 180 56 120 50 C86 46 54 36 20 20 C12 16 6 26 14 31 C50 52 86 64 122 69 C180 76 240 74 300 84Z" fill="#B8AEE2" />
        <path d="M300 72 C240 66 180 68 122 61 C86 56 50 44 14 26 C8 22 10 28 14 31 C50 52 86 64 122 69 C180 76 240 74 300 84Z" fill="#8478BE" opacity="0.85" />
        <path d="M96 46 C88 30 76 18 60 8 C54 4 48 12 54 16 C68 26 78 38 84 52Z" fill="#B8AEE2" />
      </svg>
      <button
        aria-label="Kooky"
        onClick={() => {
          nsfx.laugh()
          void puppet.current?.play('laugh')
        }}
        style={{ position: 'relative', display: 'block', pointerEvents: 'auto', marginRight: 'calc(var(--k) * 0.3)', marginBottom: 'calc(var(--k) * 0.3)' }}
      >
        <Kooky ref={puppet} height="var(--k)" />
      </button>
    </div>
  )
}

function Sky({ onDone }: { onDone: () => void }) {
  const [lit, setLit] = useState<number[]>([])
  const kooky = useRef<PuppetHandle | null>(null)
  const alive = useAlive()
  const all = lit.length === SKY.length

  const tap = async (i: number) => {
    if (lit.includes(i)) return
    const next = [...lit, i]
    setLit(next)
    sounds.note(next.length + 2)
    void say(numberWord(next.length))
    void kooky.current?.play('nod')
    if (next.length === SKY.length) {
      await wait(800)
      if (!alive()) return
      void kooky.current?.play('cheer')
      sounds.sparkle()
      burst(0.5, 0.4)
      await say(L.stars.found)
      await wait(400)
      if (alive()) onDone()
    }
  }

  const line = (a: number, b: number) => <motion.line x1={SKY[a].left} y1={SKY[a].top} x2={SKY[b].left} y2={SKY[b].top} stroke="#FFC83D" strokeWidth={0.8} strokeDasharray="2 1.5" initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8 }} />

  return (
    <Stage scene={<NightScene />} prompt={L.stars.tap}>
      <Perch puppet={kooky} />
      <div style={{ position: 'relative', height: '100%', aspectRatio: '1', maxWidth: '100%' }}>
        {all && (
          <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }}>
            {line(0, 4)}
            {line(3, 1)}
          </svg>
        )}
        {SKY.map((s, i) => {
          const on = lit.includes(i)
          const size = s.points === 5 ? 'calc(var(--target) * 0.95)' : 'calc(var(--target) * 1.25)'
          return (
            <motion.button
              key={s.name}
              aria-label="star"
              onClick={() => void tap(i)}
              animate={on ? { scale: [1.5, 1.15], rotate: 0 } : { scale: [0.88, 1, 0.88], opacity: 1 }}
              transition={on ? { duration: 0.4 } : { repeat: Infinity, duration: 1.4 + i * 0.2 }}
              style={{ position: 'absolute', left: `${s.left}%`, top: `${s.top}%`, translate: '-50% -50%', width: size, height: size, pointerEvents: 'auto', willChange: 'transform, opacity' }}
            >
              <Star points={s.points} on={on} />
              {on && <span style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center', fontSize: 26, fontWeight: 700, color: 'var(--ink)' }}>{lit.indexOf(i) + 1}</span>}
            </motion.button>
          )
        })}
      </div>
    </Stage>
  )
}

function BuildFlag({ onDone }: { onDone: () => void }) {
  const [stars, setStars] = useState(0)
  const [ready, setReady] = useState(false)
  const [placed, setPlaced] = useState(false)
  const kooky = useRef<PuppetHandle | null>(null)
  const alive = useAlive()

  useEffect(() => {
    void (async () => {
      for (let i = 1; i <= 5; i++) {
        await wait(350)
        if (!alive()) return
        setStars(i)
        sounds.note(i + 2)
      }
      await say(L.stars.onFlag)
      if (alive()) setReady(true)
    })()
  }, [alive])

  const place = async () => {
    if (placed || !ready) return false
    setPlaced(true)
    void kooky.current?.play('cheer')
    sounds.correct()
    burst(0.35, 0.5)
    await say(L.stars.seven)
    await wait(400)
    if (alive()) onDone()
    return true
  }

  const c = COMMONWEALTH_STAR
  const flagW = 'min(86vw, calc((100vh - 300px) * 2), 760px)'
  return (
    <Stage scene={<NightScene />} prompt={ready ? L.stars.drag : undefined}>
      <Perch puppet={kooky} />
      <DragArea style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 'min(24px, 3vh)', width: '100%', height: '100%' }}>
        <div style={{ position: 'relative', width: `min(${flagW}, 100%)`, aspectRatio: '2', pointerEvents: 'auto' }}>
          <Flag id="australia" width="100%" parts={{ crossStars: stars, bigStar: placed, bigStarSlot: ready }} />
          {/* The drop target is centered on the star's slot and never smaller than a touch target, even when the flag is
              small (iPhone landscape), while the star itself keeps its true size on the flag. */}
          <DropZone id="slot" style={{ position: 'absolute', left: `${(c.x / 10080) * 100}%`, top: `${(c.y / 5040) * 100}%`, translate: '-50% -50%', width: `max(${((c.r * 2.8) / 10080) * 100}%, calc(var(--target) * 1.2))`, aspectRatio: '1' }} />
        </div>
        {ready && !placed && (
          <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} style={{ pointerEvents: 'auto' }}>
            <Draggable onDrop={(zone) => (zone === 'slot' ? void place() : false)} onTap={() => void place()}>
              <svg viewBox="-110 -110 220 220" className="world-glow" style={{ width: 'calc(var(--target) * 1.5)', height: 'calc(var(--target) * 1.5)', borderRadius: '50%', background: 'rgba(255,255,255,0.18)', display: 'block' }}>
                <polygon points={starPoints(0, 0, 95, 7)} fill="#fff" stroke="#FFC83D" strokeWidth="8" strokeLinejoin="round" />
              </svg>
            </Draggable>
          </motion.div>
        )}
      </DragArea>
    </Stage>
  )
}

function Quiz({ onDone }: { onDone: () => void }) {
  const choices = useMemo(() => shuffle<FlagId>(['australia', 'china', 'thailand']).map((id) => ({ key: id, correct: id === 'australia', ariaLabel: `${id} flag`, content: <Flag id={id} width="86%" /> })), [])
  const size = Math.min(240, window.innerWidth * 0.29, (window.innerHeight - 220) * 0.7)
  return (
    <Stage scene={<NightScene />} prompt={L.stars.which}>
      <div style={{ display: 'contents', pointerEvents: 'auto' }}>
        <ChoiceCards choices={choices} hint={L.stars.hint} size={size} color="rgba(255,255,255,0.9)" onCorrect={onDone} />
      </div>
    </Stage>
  )
}
