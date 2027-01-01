// Who is playing right now (src/playing.ts, docs/play-data.md): a small pill for the grown-ups, only on her devices and
// the testers'. It's small on purpose: it isn't for her. Making her play count is one tap; making it stop takes a
// times table, so she can't switch it off by herself.
import { AnimatePresence, motion, useAnimationControls } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { createPortal } from 'react-dom'
import { switchTo } from '../playing'
import { deviceOwner, isTester, showsPlaying, testingOnHers } from '../posthog'
import { HudGlyph, sounds, useElementSize } from '../sdk'

const LOOK: CSSProperties = { display: 'inline-block', padding: '3px 10px', borderRadius: 999, font: '600 13px/1.3 system-ui, sans-serif', whiteSpace: 'nowrap', boxShadow: '0 1px 4px rgba(67, 40, 98, 0.18)' }

export function PlayingPill() {
  const [asking, setAsking] = useState(false)
  if (!showsPlaying || !deviceOwner) return null
  const owner = deviceOwner
  const hers = !isTester
  const text = hers ? (owner === 'her' ? 'Grown-ups' : '🦄 Her turn') : '🧪 Testing'
  const label = hers ? 'Her play counts. Switch to testing' : testingOnHers ? 'Testing. Switch back to her' : 'Testing. Switch to her turn'
  return (
    <>
      <button
        aria-label={label}
        onClick={() => {
          sounds.pop()
          if (hers) setAsking(true)
          else switchTo('her', owner)
        }}
        // A finger gets 44 px; the margin gives the extra height back to the row it sits in.
        style={{ display: 'grid', alignItems: 'center', minHeight: 44, margin: '-9px 0', position: 'relative', zIndex: 1 }}
      >
        <span style={{ ...LOOK, background: hers ? '#ffe3f0' : '#fff3c4', color: hers ? '#8a2f62' : '#6b4b00' }}>{text}</span>
      </button>
      {createPortal(<AnimatePresence>{asking && <TimesTable key="ask" onBack={() => setAsking(false)} onRight={() => switchTo('tester', owner)} />}</AnimatePresence>, document.body)}
    </>
  )
}

const roll = () => 3 + Math.floor(Math.random() * 7)
/** Two numbers from 3 to 9, never the same answer twice in a row. */
function ask(last?: [number, number]): [number, number] {
  for (;;) {
    const q: [number, number] = [roll(), roll()]
    if (!last || q[0] * q[1] !== last[0] * last[1]) return q
  }
}

const KEY: CSSProperties = { minHeight: 'clamp(38px, 11vh, 60px)', borderRadius: 16, background: '#f3edff', color: '#43305f', fontSize: 26, fontWeight: 700, lineHeight: 1, display: 'grid', placeItems: 'center' }

/** The question, with a number pad: no answers to pick from, so no lucky guess. */
function TimesTable({ onBack, onRight }: { onBack: () => void; onRight: () => void }) {
  const [question, setQuestion] = useState(() => ask())
  const [answer, setAnswer] = useState('')
  const [wrong, setWrong] = useState(false)
  const shake = useAnimationControls()
  const back = useRef<HTMLButtonElement>(null)
  const screen = useRef<HTMLDivElement>(null)
  const { height } = useElementSize(screen)
  /** A phone on its side: the question beside the pad. */
  const flat = height > 0 && height < 520

  const type = (digit: string) => {
    sounds.pickup()
    setWrong(false)
    setAnswer((a) => (a.length < 3 ? a + digit : a))
  }
  const erase = () => {
    setWrong(false)
    setAnswer((a) => a.slice(0, -1))
  }
  const check = () => {
    if (!answer) return
    if (Number(answer) === question[0] * question[1]) {
      onRight()
      return
    }
    sounds.oops()
    setWrong(true)
    setAnswer('')
    setQuestion(ask(question))
    void shake.start({ x: [0, -12, 12, -9, 9, -4, 0], transition: { duration: 0.45 } })
  }

  useEffect(() => back.current?.focus({ preventScroll: true }), [])
  // A laptop's own keys.
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return
      if (/^\d$/.test(e.key)) type(e.key)
      else if (e.key === 'Backspace') erase()
      else if (e.key === 'Escape') onBack()
      else if (e.key === 'Enter' && answer) check()
      else return
      e.preventDefault()
    }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  })

  const goBack = (
    <button ref={back} onClick={onBack} style={{ ...KEY, width: '100%', marginTop: flat ? 12 : 0, background: '#ff7fb5', color: '#4a1230', gridAutoFlow: 'column', justifyContent: 'center', gap: 10, fontSize: 22 }}>
      <HudGlyph icon="back" /> Back
    </button>
  )

  return (
    <motion.div
      ref={screen}
      role="dialog"
      aria-modal="true"
      aria-label="A question for grown-ups"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.15 }}
      style={{ position: 'fixed', inset: 0, zIndex: 100, overflowY: 'auto', display: 'grid', placeItems: 'center', padding: 'calc(var(--safe-top) + 8px) 12px calc(var(--safe-bottom) + 8px)', background: 'rgba(52, 34, 84, 0.55)' }}
    >
      <motion.div animate={shake} style={{ display: 'flex', flexDirection: flat ? 'row' : 'column', alignItems: flat ? 'center' : 'stretch', gap: flat ? 20 : 10, width: flat ? 'min(100%, 600px)' : 'min(100%, 340px)', boxSizing: 'border-box', padding: 16, borderRadius: 26, background: '#fff', color: '#43305f', border: `4px solid ${wrong ? '#e0325c' : '#fff'}` }}>
        <div style={{ flex: flat ? 1 : 'none' }}>
          <p style={{ fontSize: 17, textAlign: 'center' }}>Grown-ups: switch to testing?</p>
          <p aria-live="polite" style={{ margin: '6px 0 2px', textAlign: 'center', fontSize: 34, fontWeight: 700, lineHeight: 1.2 }}>
            {question[0]} × {question[1]} = <span data-answer style={{ display: 'inline-block', minWidth: '1.9em', borderBottom: `4px solid ${wrong ? '#e0325c' : '#c9b6ef'}` }}>{answer || '\u00a0'}</span>
          </p>
          <p role="alert" style={{ minHeight: 24, textAlign: 'center', fontSize: 17, fontWeight: 600, color: '#c91f4b' }}>{wrong ? 'Not quite. Try this one.' : ''}</p>
          {flat && goBack}
        </div>
        <div style={{ flex: flat ? 1 : 'none', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
          {[...'123456789'].map((d) => (
            <button key={d} onClick={() => type(d)} style={KEY}>{d}</button>
          ))}
          <button aria-label="Erase" onClick={erase} style={KEY}>⌫</button>
          <button onClick={() => type('0')} style={KEY}>0</button>
          <button aria-label="Check" disabled={!answer} onClick={check} style={{ ...KEY, background: '#2f9e6d', color: '#fff', opacity: answer ? 1 : 0.4 }}>
            <HudGlyph icon="check" />
          </button>
        </div>
        {!flat && goBack}
      </motion.div>
    </motion.div>
  )
}
