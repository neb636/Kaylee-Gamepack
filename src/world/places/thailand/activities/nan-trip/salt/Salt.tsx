// Bo Kluea's salt hut's screen: the 3D hut and the village street (salt3d.ts) with its tap targets, the 👆 after a while
// with nothing touched, and at the end (the bags on the shelf) the video of real salt being made (skippable: ⏭ 🧂
// back to the end card; the 3D world holds still under it), then the end card: 🔁 the salt hut again, or 🗺️ back to the
// Nan map (its stamp lands there). Pa Kluea's story (story.ts) plays its films over it: FilmOverlay draws their words,
// the memory's storybook look and the hold-to-skip ⏭. Sparkle sits in the corner (trip/legs/Guide.tsx, hidden under the end card) and
// everyone talks out loud in their own voice: the salt aunty, Dad, Sparkle.
import { ends } from '../../../../../ends'
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState } from 'react'
import type { WebGLRenderer } from 'three'
import { VideoBreak } from '../../../../../kit/Theater'
import { Anchors } from '../../../../../engine3d/Anchors'
import { View3D, type RenderMode } from '../../../../../engine3d/View3D'
import type { FilmState } from '../../../../../engine3d/film'
import { FilmOverlay } from '../../../../../engine3d/FilmOverlay'
import type { Line } from '../../../../../../sdk'
import { TripGuide, WHO, type TripGuideHandle } from '../../../trip/legs/Guide'
import { FarmEnd } from '../mushrooms/Mushrooms'
import type { Round } from './layout'
import { SALT_ANCHORS, SaltHut } from './salt3d'
import { SALT_VIDEO } from './video'

interface Props {
  round: Round
  onRound: (r: Round) => void
  /** The end card's 🗺️: back to the Nan map (this stop's stamp lands on it). */
  onMap: () => void
}

export function Salt({ round, onRound, onMap }: Props) {
  const [mode, setMode] = useState<RenderMode>('webgl')
  const [key, setKey] = useState(0)
  const [done, setDone] = useState(false)
  const [video, setVideo] = useState(false)
  // Pa Kluea's story: a film on screen (its beat, the memory's look) and the words being said.
  const [film, setFilm] = useState<FilmState | null>(null)
  const [filmLine, setFilmLine] = useState<Line | null>(null)
  const worldRef = useRef<SaltHut | null>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const guideRef = useRef<TripGuideHandle>(null)
  // A rebuilt world (a lost GPU context, 🔁) starts where she is now, not where the link was.
  const now = useRef(round)
  const cb = useRef(onRound)
  cb.current = onRound

  const make = (renderer: WebGLRenderer) => {
    const w = new SaltHut(
      renderer,
      {
        say: (l) => guideRef.current?.speak(l),
        section: () => {},
        done: () => {},
        round: (r) => {
          now.current = r
          cb.current(r)
        },
        allDone: () => {
          ends.finished()
          setVideo(true)
        },
        film: setFilm,
        filmLine: setFilmLine,
      },
      { round: now.current },
    )
    w.setHintElement(hintRef.current)
    return w
  }

  const again = () => {
    ends.again()
    setDone(false)
    setVideo(false)
    setFilm(null)
    setFilmLine(null)
    // (Again: straight to the dipping, she's heard the story.)
    now.current = '1'
    onRound('1')
    setKey((k) => k + 1)
  }

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#D6E3EE', overflow: 'clip' }}>
      <View3D
        key={key}
        name="The salt wells"
        qaKey="__thaiNanQA"
        worldRef={worldRef}
        onMode={setMode}
        make={make}
        paused={video}
        anchors={(input, els) => (
          <>
            <Anchors list={SALT_ANCHORS} els={els} {...input} />
            {/* After a while with nothing touched: a finger on what to do next. */}
            <div ref={hintRef} aria-hidden style={{ position: 'absolute', left: 0, top: 0, display: 'none', pointerEvents: 'none', zIndex: 20000 }}>
              <motion.div animate={{ y: [0, 14, 0], scale: [1, 0.9, 1] }} transition={{ repeat: Infinity, duration: 1.0, ease: 'easeInOut' }} style={{ fontSize: 'clamp(48px, 7vw, 72px)', translate: '-30% -10%', filter: 'drop-shadow(0 4px 6px rgba(43,35,48,.35))' }}>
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
          style={{ position: 'absolute', inset: 0, background: 'rgba(214,227,238,.88)', border: 'none', fontSize: 'clamp(24px, 5vw, 40px)', fontWeight: 700, color: 'var(--ink)', zIndex: 70 }}
        >
          🧂 Tap to wake the salt hut
        </button>
      )}
      {mode === 'webgl' && <TripGuide ref={guideRef} hidden={video || done || !!film} />}
      {mode === 'webgl' && <FilmOverlay state={film} line={filmLine} speaker={(v) => WHO[v]} onSkip={() => worldRef.current?.skipFilm()} />}
      {video && (
        <VideoBreak
          video={SALT_VIDEO}
          next="🧂"
          onDone={() => {
            setVideo(false)
            setDone(true)
          }}
        />
      )}
      <AnimatePresence>{done && <FarmEnd onAgain={again} onMap={onMap} label="The salt hut again" />}</AnimatePresence>
    </div>
  )
}
