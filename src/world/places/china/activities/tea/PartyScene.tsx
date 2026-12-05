// Where the tea party is: the same hill (Scene.tsx, with everything on it still answering a tap), seen from Po Po's
// yard under the plum tree. A blossoming branch reaches in over the table, strung with pink flags and paper lanterns
// for the birthday; a little bird sits on it. A tap on the branch shakes petals down, a lantern swings, the bird hops.
// Scenery keeps the flat look (no outlines); everything here is its own small layer, nothing is redrawn per frame.
import { motion, useAnimationControls } from 'motion/react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { useLandscape, useTimers } from '../../../../../sdk'
import { HIT } from '../bamboo/hit'
import { PaperLantern } from './partyProps'
import { psfx } from './partySfx'
import { TeaScene } from './Scene'

const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

function Poke({ name, onPoke, children, style }: { name: string; onPoke: () => void; children: ReactNode; style: CSSProperties }) {
  return (
    <div
      data-poke={name}
      onClick={(e) => {
        e.stopPropagation()
        onPoke()
      }}
      style={{ position: 'absolute', cursor: 'pointer', ...style }}
    >
      {children}
      <div style={HIT} />
    </div>
  )
}

/** The plum branch reaching in from the top right: viewBox 0 0 600 220. */
function Branch() {
  const blooms = Array.from({ length: 34 }, (_, i) => ({ x: 40 + rnd(i, 1.7) * 540, y: 20 + rnd(i, 2.3) * 70 + (1 - (40 + rnd(i, 1.7) * 540) / 600) * 70, r: 11 + rnd(i, 3.1) * 12, t: i % 3 }))
  return (
    <svg viewBox="0 0 600 220" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M620 20 C520 30 420 52 320 96 C250 124 170 138 80 150 M430 56 C380 40 330 36 270 44 M300 104 C280 132 240 160 200 176 M520 34 C500 60 470 86 440 100" stroke="#8C6A4C" strokeWidth="14" strokeLinecap="round" fill="none" />
      <path d="M620 14 C520 24 420 46 320 90" stroke="#A78664" strokeWidth="4" strokeLinecap="round" fill="none" />
      {blooms.map((b, i) => (
        <circle key={i} cx={b.x.toFixed(1)} cy={b.y.toFixed(1)} r={b.r.toFixed(1)} fill={['#FFB3D0', '#FF9CC2', '#FFD0E2'][b.t]} />
      ))}
      {blooms.filter((_, i) => i % 2 === 0).map((b, i) => (
        <circle key={i} cx={(b.x - b.r * 0.3).toFixed(1)} cy={(b.y - b.r * 0.3).toFixed(1)} r={(b.r * 0.4).toFixed(1)} fill="#FFE4EE" />
      ))}
      {[[80, 150], [200, 176], [270, 44], [440, 100]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="16" fill="#FF9CC2" />
      ))}
    </svg>
  )
}

/** A string of little flags sagging between two points: viewBox 0 0 600 90. */
function Bunting() {
  const sag = (x: number) => 8 + 56 * Math.sin((x / 600) * Math.PI)
  return (
    <svg viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <path d={`M0 8 Q300 ${8 + 112} 600 8`} stroke="#8C6A4C" strokeWidth="2.5" fill="none" vectorEffect="non-scaling-stroke" />
      {Array.from({ length: 11 }, (_, i) => {
        const x = 30 + i * 54
        const y = sag(x)
        return <path key={i} d={`M${x - 20} ${y - 1} L${x + 20} ${y - 1} L${x} ${y + 34}Z`} fill={['#FF8FB8', '#FBEA9A', '#D9CCFF', '#8FE3C8', '#FFC2A8'][i % 5]} />
      })}
    </svg>
  )
}

/** A small round songbird: viewBox 0 0 60 50. */
function Bird() {
  return (
    <svg viewBox="0 0 60 50" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M8 30 L-6 22 L-2 36Z" fill="#7DB7E8" />
      <ellipse cx="28" cy="30" rx="22" ry="17" fill="#A8DCFF" />
      <path d="M12 34 C18 46 38 48 48 36 C40 42 22 42 12 34Z" fill="#FFF7F0" />
      <path d="M18 26 C24 18 36 20 38 30 C30 34 22 32 18 26Z" fill="#7DB7E8" />
      <circle cx="42" cy="24" r="2.6" fill="#4A2616" />
      <path d="M49 27 L60 30 L49 33Z" fill="#FFC83D" />
      <path d="M24 46 V52 M32 46 V52" stroke="#C98B62" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  )
}

export function PartyScene({ onFact }: { onFact?: (what: 'hill' | 'well') => void }) {
  const landscape = useLandscape()
  const timers = useTimers()
  const [petals, setPetals] = useState<{ id: number; x: number }[]>([])
  const branch = useAnimationControls()
  const bird = useAnimationControls()
  const shake = () => {
    psfx.petals()
    void branch.start({ rotate: [0, 1.6, -1.2, 0.5, 0], transition: { duration: 0.8 } })
    const id = performance.now()
    const more = Array.from({ length: 9 }, (_, i) => ({ id: id + i, x: 30 + rnd(i + id, 1.9) * 66 }))
    setPetals((p) => [...p.slice(-18), ...more])
    timers.later(() => setPetals((p) => p.filter((q) => q.id < id || q.id > id + 20)), 3800)
  }
  const top = 'calc(var(--top-clear, 96px) * 0.55)'
  return (
    <div style={{ position: 'absolute', inset: 0, containerType: 'size', overflow: 'hidden' }}>
      <TeaScene onFact={onFact} />
      {/* the birthday flags, from the left edge to the branch */}
      <div style={{ position: 'absolute', left: '-2cqw', width: landscape ? '64cqw' : '70cqw', top: `calc(${top} + 2cqh)`, height: '9cqh', pointerEvents: 'none' }}>
        <Bunting />
      </div>
      <motion.div animate={branch} style={{ position: 'absolute', right: '-4cqw', top: `calc(${top} - 5cqh)`, width: landscape ? '62cqw' : '86cqw', transformOrigin: '100% 0%', willChange: 'transform' }}>
        <Poke name="branch" onPoke={shake} style={{ position: 'relative', width: '100%' }}>
          <Branch />
        </Poke>
        {/* lanterns hanging from the branch: a tap sets one swinging */}
        {[[18, 62, 0], [42, 44, 1], [70, 22, 2]].map(([x, y, tone]) => (
          <Lantern key={x} x={x} y={y} tone={tone} />
        ))}
        <motion.div animate={bird} style={{ position: 'absolute', left: '53%', top: '8%', width: '7%', willChange: 'transform' }}>
          <Poke
            name="bird"
            onPoke={() => {
              psfx.tweet()
              void bird.start({ y: ['0%', '-70%', '0%', '-25%', '0%'], rotate: [0, -12, 6, 0], transition: { duration: 0.7 } })
            }}
            style={{ position: 'relative', width: '100%' }}
          >
            <Bird />
          </Poke>
        </motion.div>
      </motion.div>
      {petals.map((p) => (
        <motion.div key={p.id} aria-hidden initial={{ y: '18cqh', x: 0, rotate: 0, opacity: 1 }} animate={{ y: '96cqh', x: [0, 24, -18, 14], rotate: 300, opacity: [1, 1, 0.9, 0] }} transition={{ duration: 2.6 + (p.id % 7) * 0.15, ease: 'easeIn', delay: (p.id % 5) * 0.08 }} style={{ position: 'absolute', left: `${p.x}cqw`, top: 0, width: '2.2cqmin', height: '1.7cqmin', borderRadius: '60% 0 60% 0', background: p.id % 2 ? '#FF9CC2' : '#FFD0E2', pointerEvents: 'none', willChange: 'transform' }} />
      ))}
    </div>
  )
}

function Lantern({ x, y, tone }: { x: number; y: number; tone: number }) {
  const c = useAnimationControls()
  return (
    <motion.div animate={c} style={{ position: 'absolute', left: `${x}%`, top: `${y}%`, width: '8%', transformOrigin: '50% 0%', willChange: 'transform' }}>
      <motion.div animate={{ rotate: [-3, 3, -3] }} transition={{ repeat: Infinity, duration: 3 + tone * 0.4, ease: 'easeInOut' }} style={{ transformOrigin: '50% 0%', willChange: 'transform' }}>
        <Poke
          name="lantern"
          onPoke={() => {
            psfx.lantern()
            void c.start({ rotate: [0, 22, -16, 9, -4, 0], transition: { duration: 1.4, ease: 'easeOut' } })
          }}
          style={{ position: 'relative', width: '100%' }}
        >
          <PaperLantern tone={tone} style={{ width: '100%' }} />
        </Poke>
      </motion.div>
    </motion.div>
  )
}
