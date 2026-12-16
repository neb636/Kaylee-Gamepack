// HarborLand's hall on screen: the 3D hall (hall.ts) with its tap targets, the 👆 after a while with nothing touched
// and Mom's "Pizza time?" card once Dad's tummy rumbles (she says it).
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import type { WebGLRenderer } from 'three'
import { Anchors } from '../../../../../engine3d/Anchors'
import { View3D, type RenderMode } from '../../../../../engine3d/View3D'
import { HarborSign } from '../harborland/sign'
import { Hall, HALL_ANCHORS, LABELS } from './hall'
import { HallMap } from './HallMap'
import { Hungry } from './Hungry'
import { GAMES, type DoorId, type GameDoor } from './layout'
import { mallVoice } from '../voice'
import { useTimers } from '../../../../../../sdk'

/** Each sign's letters. */
const LABEL_COLORS: Record<string, string> = { little: '#3FAF8E', muay: '#E04848' }

interface Props {
  socks: string
  /** Dad's hairdo from the barber. */
  hair: string
  done: GameDoor[]
  from: DoorId | 'in'
  /** Dad's tummy rumbles soon after she comes out. */
  hungry: boolean
  /** Mom's card is up. */
  asking: boolean
  /** The map is open (a `map=1` link opens it). */
  map: boolean
  /** She's just come back out of `from` (not a link): the map opens by itself once she's out, with her new star. */
  back: boolean
  onMap(open: boolean): void
  onEnter(door: GameDoor): void
  onHungry(): void
  onPizza(): void
  onMorePlay(): void
}

export function HallScreen({ socks, hair, done, from, hungry, asking, map, back, onMap, onEnter, onHungry, onPizza, onMorePlay }: Props) {
  const timers = useTimers()
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [key, setKey] = useState(0)
  const [going, setGoing] = useState(false)
  const [nudge, setNudge] = useState(false)
  const [here, setHere] = useState<GameDoor | null>(null)
  const worldRef = useRef<Hall | null>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const labelRef = useRef<HTMLDivElement>(null)
  const signRef = useRef<HTMLDivElement>(null)
  const cb = useRef({ onEnter, onHungry })
  cb.current = { onEnter, onHungry }
  // No hint from Sparkle over Mom's question or the map. (The map's 🦄: the stop nearest her.)
  useEffect(() => worldRef.current?.setAsking(asking || map), [asking, map])
  useEffect(() => {
    if (map) setHere(worldRef.current?.nearest() ?? null)
  }, [map])
  // Back out of a mini game with more still to play: once she's stepped out, the map comes up (where next?). Not when
  // Dad's about to ask about pizza.
  const fresh = back && from !== 'in' ? from : null
  useEffect(() => {
    if (!fresh || hungry || asking || done.length >= GAMES.length) return
    const t = timers.later(() => onMap(true), 1700)
    return () => clearTimeout(t)
  }, [])

  const make = (renderer: WebGLRenderer) => {
    const w = new Hall(
      renderer,
      {
        say: (l) => mallVoice.say(l),
        section: () => {},
        done: () => {},
        going: () => setGoing(true),
        enter: (d) => cb.current.onEnter(d),
        hungry: () => cb.current.onHungry(),
        nudge: setNudge,
      },
      { socks, done, from: from === 'in' ? '' : from, hungry, hair, asking: asking || map },
    )
    w.setHintElement(hintRef.current)
    w.setLabelBox(labelRef.current)
    w.setSign(signRef.current)
    return w
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#2E2748', overflow: 'clip' }}>
      <View3D
        key={key}
        name="HarborLand"
        qaKey="__thaiMallQA"
        worldRef={worldRef}
        onMode={setMode}
        make={make}
        anchors={(input, els) => (
          <>
            {/* The signs' words, laid over the 3D signs (hall.ts moves and sizes them every frame). */}
            <div ref={labelRef} aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1 }}>
              {LABELS.map((l) => (
                <div key={l.id} style={{ position: 'absolute', left: 0, top: 0, display: 'none', willChange: 'transform', whiteSpace: 'nowrap', fontWeight: 700, lineHeight: 1, letterSpacing: '0.02em', color: LABEL_COLORS[l.id] ?? 'var(--lavender-dark)', textShadow: '0 2px 0 #fff, 0 0 6px rgba(255,255,255,.8)' }}>
                  {l.text}
                </div>
              ))}
            </div>
            <HarborSign ref={signRef} />
            <Anchors list={HALL_ANCHORS} els={els} {...input} />
            {/* After a while with nothing touched: a finger on a way in she hasn't been through. */}
            <div ref={hintRef} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'none', pointerEvents: 'none', zIndex: 20000 }}>
              <motion.div animate={{ y: [0, 14, 0], scale: [1, 0.9, 1] }} transition={{ repeat: Infinity, duration: 1.1, ease: 'easeInOut' }} style={{ fontSize: 'clamp(48px, 7vw, 72px)', translate: '-30% -10%', filter: 'drop-shadow(0 4px 6px rgba(43,35,48,.35))' }}>
                👆
              </motion.div>
            </div>
          </>
        )}
      />
      {mode === 'lost' && (
        <button
          onClick={() => {
            setMode('webgl')
            setKey((k) => k + 1)
          }}
          style={{ position: 'absolute', inset: 0, background: 'rgba(241,232,255,.85)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)', zIndex: 70 }}
        >
          🛝 Tap to wake HarborLand
        </button>
      )}
      {/* Stepping through a way in: the hall fades out into the mini game. */}
      <AnimatePresence>{going && <motion.div key="fade" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.95, duration: 0.5 }} style={{ position: 'absolute', inset: 0, background: '#FFF7F0', pointerEvents: 'none', zIndex: 60 }} />}</AnimatePresence>
      <HallMap
        open={map && !asking && !going}
        done={done}
        here={here}
        fresh={fresh}
        nudge={nudge}
        hidden={asking || going || mode !== 'webgl'}
        onOpen={onMap}
        onPick={(door) => {
          onMap(false)
          worldRef.current?.travel(door)
        }}
      />
      <Hungry open={asking} onPizza={onPizza} onPlay={onMorePlay} />
    </div>
  )
}
