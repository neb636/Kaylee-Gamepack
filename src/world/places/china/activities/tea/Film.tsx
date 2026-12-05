// The Tea Hill's way-in film, in 2D: "last year's birthday tea". It has the shape of a 3D film (docs/films.md): beats
// with one line each, timed by the clip's length; a memory told in the storybook look between two page turns; an ask
// at the end; ⏭ held to skip. The screen furniture is the 3D films' own (engine3d/FilmOverlay.tsx: the words, the
// memory look, the page turn, the ⏭); the picture is the hill drawn by hand with the live puppets acting on it.
// Each beat says who stands where and what they do. Finishing is only `onDone`: the film keeps nothing the game needs.
import { motion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { lineMs, lineText, say, stopSpeaking, useTimers, type Line, type PuppetHandle } from '../../../../../sdk'
import { FilmOverlay, type Speaker } from '../../../../engine3d/FilmOverlay'
import { TURN_S } from '../../../../engine3d/filmTurn'
import { L } from '../../lines'
import { BaoBao } from '../../puppets/BaoBao'
import { INK, inkPass, line } from '../../puppets/ink'
import { NaiNai } from '../../puppets/NaiNai'
import { PoPo } from '../../puppets/PoPo'
import { BUSH_H, BUSH_W, NEAR, PATH } from './layout'
import { Bush, Sprig } from './props'
import { TeaScene } from './Scene'
import { tsfx } from './sfx'

const F = L.tea.film

type Who = 'bao' | 'nai' | 'popo'
interface Beat {
  id: string
  say: Line
  /** Seconds before the line (something happens first). */
  sayAt?: number
  /** Seconds after the line. */
  hold?: number
  memory?: boolean
  /** The page turns as this beat starts. */
  turn?: boolean
  /** Who is in the picture, and where across it (0..1). Anyone not listed is out of it. */
  at: Partial<Record<Who, number>>
  /** What each does as the beat starts, and (after `then` seconds) next. */
  act?: Partial<Record<Who, string>>
  then?: [seconds: number, who: Who, action: string]
  prop?: 'grass' | 'boot' | 'sip'
  sound?: () => void
}

const BEATS: Beat[] = [
  { id: 'hello', say: F.hello, sayAt: 0.7, at: { bao: 0.5 }, act: { bao: 'wave' } },
  { id: 'lastYear', say: F.lastYear, turn: true, memory: true, sayAt: 0.9, at: { bao: 0.42 }, act: { bao: 'cheer' } },
  { id: 'grass', say: F.grass, memory: true, at: { bao: 0.42 }, act: { bao: 'hop' }, prop: 'grass', sound: tsfx.rustle },
  { id: 'boot', say: F.boot, memory: true, at: { bao: 0.42 }, act: { bao: 'wiggle' }, prop: 'boot', hold: 0.7 },
  { id: 'sip', say: F.sip, memory: true, sayAt: 1.5, hold: 1.1, at: { bao: 0.3, nai: 0.66 }, act: { nai: 'munch' }, then: [3.2, 'nai', 'shake'], prop: 'sip', sound: tsfx.slurp },
  { id: 'socks', say: F.socks, turn: true, sayAt: 0.9, at: { bao: 0.5 }, act: { bao: 'shake' } },
  { id: 'best', say: F.best, sayAt: 0.5, at: { bao: 0.34, popo: 0.68 }, act: { bao: 'wave', popo: 'hop' }, sound: tsfx.popUp },
  { id: 'hands', say: F.hands, at: { bao: 0.34, popo: 0.68 }, act: { popo: 'cheer' } },
  { id: 'ask', say: F.ask, hold: 0.6, at: { bao: 0.34, popo: 0.68 }, act: { bao: 'nod', popo: 'nod' } },
]

/** Seconds a line takes to say: its clip, or a guess from its words (the same guess 3D films make). */
const lineSeconds = (l: Line) => (lineMs(l) > 0 ? lineMs(l) : lineText(l).length * 62 + 500) / 1000
/** If a line's audio stalls, the film goes on anyway this long after it should have ended. */
const STALL_S = 3

const SPEAKERS: Record<string, Speaker> = {
  baobao: { name: 'Bao Bao', icon: '🐼', color: '#FF8FB8' },
  nainai: { name: 'Nai Nai', icon: '👓', color: '#8FE3C8' },
  popo: { name: 'Po Po', icon: '🍃', color: '#FBEA9A' },
}

const SIZE = 'min(40cqh, 46cqw)'
/** A bush's width, the same as in the game. */
const ROW = 'min(22cqw, 36cqh)'

export function TeaFilm({ onDone }: { onDone: () => void }) {
  const timers = useTimers()
  const [i, setI] = useState(0)
  /** The picture lags the beat by the page turn, so the change happens under the cover. */
  const [shown, setShown] = useState(0)
  const [words, setWords] = useState<Line | null>(null)
  const actors = useRef<Record<Who, PuppetHandle | null>>({ bao: null, nai: null, popo: null })
  const done = useRef(false)
  const finish = () => {
    if (done.current) return
    done.current = true
    stopSpeaking()
    onDone()
  }

  useEffect(() => tsfx.bed(), [])
  // One beat after another. A beat lasts as long as its line takes to say (plus its pauses), and it waits for the
  // voice itself: on a slow connection a clip starts late, and the next line must not cut it off. In a silent test
  // browser the clip's length alone keeps the pace; a line that stalls is given up on after STALL_S more seconds.
  useEffect(() => {
    void (async () => {
      for (let n = 0; n < BEATS.length; n++) {
        const b = BEATS[n]
        if (done.current) return
        setI(n)
        setWords(null)
        if (b.turn) {
          tsfx.page()
          await timers.wait(TURN_S * 1000)
        }
        setShown(n)
        b.sound?.()
        for (const [who, action] of Object.entries(b.act ?? {}) as [Who, string][]) void actors.current[who]?.play(action)
        if (b.then) timers.later(() => void actors.current[b.then![1]]?.play(b.then![2]), b.then[0] * 1000)
        await timers.wait((b.sayAt ?? 0.3) * 1000)
        if (done.current) return
        setWords(b.say)
        const secs = lineSeconds(b.say)
        await Promise.all([timers.wait(secs * 1000), Promise.race([say(b.say), timers.wait((secs + STALL_S) * 1000)])])
        await timers.wait((b.hold ?? 0.45) * 1000)
      }
      finish()
    })()
  }, [])

  const beat = BEATS[i]
  const pic = BEATS[shown]
  const here = (who: Who) => pic.at[who] !== undefined
  // Someone who was in the last picture glides to their new spot; someone new comes in from their own side.
  const spot = (who: Who, from: number) => ({ left: `${(pic.at[who] ?? from) * 100}%`, opacity: here(who) ? 1 : 0 })

  return (
    <div data-story-film={pic.id} style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: '#CDEBD2' }}>
      <TeaScene still />
      {/* The row she is about to pick from, where the game draws it (Hill.tsx), so the film cuts straight into play. */}
      {[0.28, 0.48, 0.68].map((x) => (
        <div key={x} aria-hidden style={{ position: 'absolute', left: `${x * 100}%`, top: `calc(${NEAR * 100}% + ${ROW} * ${(BUSH_H / BUSH_W) * 0.3})`, width: ROW, translate: '-50% -100%' }}>
          <Bush style={{ width: '100%' }} />
          <Sprig style={{ position: 'absolute', left: '50%', top: '12%', width: '16%', translate: '-50% -100%' }} />
        </div>
      ))}
      {/* Po Po comes up from behind the path's edge, like out of a bush. */}
      <motion.div initial={false} animate={{ ...spot('popo', 0.68), y: here('popo') ? '0%' : '70%' }} transition={{ type: 'spring', bounce: 0.45, duration: 0.7 }} style={{ ...STAND, height: `calc(${SIZE} * 0.86)` }}>
        <PoPo ref={(h) => void (actors.current.popo = h)} height="100%" basket />
      </motion.div>
      <motion.div initial={{ left: '-20%', opacity: 1 }} animate={spot('bao', -0.2)} transition={{ type: 'spring', bounce: 0.25, duration: 0.9 }} style={{ ...STAND, height: SIZE }}>
        <BaoBao ref={(h) => void (actors.current.bao = h)} height="100%" />
      </motion.div>
      <motion.div initial={false} animate={spot('nai', 1.2)} transition={{ type: 'spring', bounce: 0.2, duration: 0.9 }} style={{ ...STAND, height: `calc(${SIZE} * 1.08)` }}>
        <NaiNai ref={(h) => void (actors.current.nai = h)} height="100%" foggy={pic.id === 'sip' && beat.id === 'sip' && !!words} />
      </motion.div>
      {/* Last year's tea things: a fistful of grass, then the rain boot, then the boot at Nai Nai's lips. */}
      {pic.prop === 'grass' && (
        <motion.div key="grass" initial={{ scale: 0, y: 30 }} animate={{ scale: 1, y: 0 }} transition={{ type: 'spring', bounce: 0.6 }} style={{ ...STAND, left: '60%', height: `calc(${SIZE} * 0.32)` }}>
          <Grass />
        </motion.div>
      )}
      {(pic.prop === 'boot' || pic.prop === 'sip') && (
        <motion.div
          key="boot"
          initial={{ scale: 0, left: '60%', bottom: FLOOR, rotate: 0 }}
          animate={pic.prop === 'sip' ? { scale: 0.8, left: '59%', bottom: `calc(${FLOOR} + ${SIZE} * 0.34)`, rotate: [0, 0, 38, 38, 0] } : { scale: 1, left: '60%', bottom: FLOOR, rotate: [0, -6, 6, 0] }}
          transition={pic.prop === 'sip' ? { duration: 3, times: [0, 0.3, 0.45, 0.8, 1], scale: { duration: 0.5 }, left: { duration: 0.6 }, bottom: { duration: 0.6 } } : { type: 'spring', bounce: 0.5 }}
          style={{ ...STAND, height: `calc(${SIZE} * 0.5)`, transformOrigin: '50% 80%', zIndex: 3 }}
        >
          <Boot />
        </motion.div>
      )}
      <FilmOverlay state={{ film: 'tea', beat: beat.id, memory: !!beat.memory, turn: !!beat.turn }} line={words} speaker={(v) => SPEAKERS[v]} onSkip={finish} />
    </div>
  )
}

/** Where feet are in the film: a little above the game's path, clear of the words. */
const FLOOR = `${(1 - PATH) * 100 + 8}%`
const STAND = { position: 'absolute', bottom: FLOOR, translate: '-50% 0', display: 'flex', alignItems: 'flex-end', willChange: 'transform' } as const

/** A fistful of grass (last year's "tea"). */
function Grass() {
  const blades = 'M40 100 C34 70 22 48 8 34 C30 44 44 66 52 100Z M52 100 C50 62 56 30 70 6 C74 36 70 68 66 100Z M66 100 C72 70 90 46 112 36 C98 56 88 76 82 100Z M30 100 C24 84 14 74 2 70 C18 70 32 82 40 100Z M80 100 C88 84 100 76 116 74 C102 82 94 90 90 100Z'
  return (
    <svg viewBox="-6 0 130 106" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <g {...inkPass(4)}>
        <path d={blades} />
      </g>
      <path fill="#8FD46B" d={blades} />
      <path {...line(3, '#5FAE4A')} d="M46 96 C40 74 30 56 20 46 M60 96 C60 66 64 40 68 22 M74 96 C80 76 92 58 102 48" />
    </svg>
  )
}

/** Bao Bao's pink rain boot, full of water and grass, steaming a little. */
function Boot() {
  const boot = 'M38 34 C38 26 86 26 86 34 L88 112 C120 114 146 126 148 148 C150 162 140 168 126 168 L44 168 C34 168 30 160 32 150Z'
  const grass = 'M48 36 C44 16 36 6 26 0 C42 4 54 16 58 36Z M60 36 C60 14 66 2 74 -8 C76 10 74 24 70 36Z M72 36 C78 20 88 12 100 8 C92 18 86 28 82 36Z'
  return (
    <svg viewBox="10 -40 150 214" aria-hidden style={{ height: '100%', display: 'block', overflow: 'visible' }}>
      <motion.g animate={{ y: [0, -14], opacity: [0.8, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeOut' }}>
        <path {...line(5, '#fff')} opacity="0.9" d="M44 -8 C36 -18 52 -24 44 -36 M96 -4 C88 -14 104 -20 96 -32" />
      </motion.g>
      <g {...inkPass()}>
        <path d={grass} />
        <path d={boot} />
      </g>
      <path fill="#8FD46B" d={grass} />
      <path fill="#FF8FB8" d={boot} />
      <path fill="#F26FA0" d="M32 150 C60 156 120 156 148 148 C150 162 140 168 126 168 L44 168 C34 168 30 160 32 150Z" />
      <ellipse fill="#BFE9F2" cx="62" cy="34" rx="22" ry="5" />
      <path {...line(3.5)} d="M38 34 C38 42 86 42 86 34" />
      <path fill="#FFC4DA" d="M46 52 C44 76 44 100 46 124 L52 124 C50 100 50 76 52 52Z" />
      <circle fill="#FFC83D" cx="76" cy="62" r="7" stroke={INK} strokeWidth="3" />
    </svg>
  )
}
