// The fanous lanterns hanging from the stall's awning, drawn by hand: a brass cap and colored glass that glows. Each
// sways on its own (a small picture moved whole, its own layer), and a tap makes it swing, glow brighter and chime.
import { motion, useAnimationControls } from 'motion/react'
import { awning, type Box } from './Scene'

interface Glass {
  base: string
  light: string
  glow: string
}

const GLASS: Glass[] = [
  { base: '#FF8FB8', light: '#FFD3E4', glow: '255, 143, 184' },
  { base: '#3FC1CF', light: '#BDF1F5', glow: '63, 193, 207' },
  { base: '#FFC83D', light: '#FFF0B3', glow: '255, 200, 61' },
  { base: '#B9A6F5', light: '#E9E2FF', glow: '185, 166, 245' },
]
const BRASS = '#FFC83D'
const BRASS_SHADE = '#E5A12A'
const BRASS_LIGHT = '#FFE189'

/** One lantern, its ring at the top of a 100 x 170 box (x from -50 to 50). */
export function LanternArt({ g }: { g: Glass }) {
  return (
    <svg viewBox="-50 0 100 170" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible' }}>
      <circle cx={0} cy={8} r={6} fill="none" stroke={BRASS_SHADE} strokeWidth={3.5} />
      <circle cx={0} cy={19} r={4.5} fill={BRASS} />
      <path d="M-27 46 Q-25 21 0 18 Q25 21 27 46Z" fill={BRASS} />
      <path d="M4 18.5 Q25 21 27 46 H8 Q10 30 4 18.5Z" fill={BRASS_SHADE} />
      <path d="M-18 38 Q-16 28 -6 24" stroke={BRASS_LIGHT} strokeWidth={4} strokeLinecap="round" fill="none" />
      <rect x={-32} y={43} width={64} height={9} rx={3} fill={BRASS_SHADE} />
      {/* the glass: a light middle pane between two side panes, in brass frames with little arches */}
      <path d="M-30 52 H30 L26 118 H-26Z" fill={g.base} />
      <path d="M-14 52 H14 L13 118 H-13Z" fill={g.light} />
      <path d="M-30 52 H-14 L-13 118 H-26Z M30 52 H14 L13 118 H26Z" fill={g.base} />
      <path d="M14 52 H30 L26 118 H13Z" fill="#000" opacity={0.08} />
      <path d="M-14 52 V118 M14 52 V118" stroke={BRASS} strokeWidth={4} />
      <path d="M-30 52 L-26 118 M30 52 L26 118" stroke={BRASS_SHADE} strokeWidth={4} strokeLinecap="round" />
      <path d="M-12 66 Q0 54 12 66 M-28 66 Q-21 58 -15 66 M15 66 Q21 58 28 66" stroke={BRASS} strokeWidth={3.5} fill="none" />
      {[
        [0, 80],
        [-6, 92],
        [6, 92],
        [0, 104],
      ].map(([x, y]) => (
        <circle key={`${x}${y}`} cx={x} cy={y} r={2.6} fill="#fff" opacity={0.8} />
      ))}
      <rect x={-29} y={115} width={58} height={9} rx={3} fill={BRASS_SHADE} />
      <path d="M-22 123 H22 L0 150Z" fill={BRASS} />
      <path d="M0 150 L22 123 H6Z" fill={BRASS_SHADE} />
      <circle cx={0} cy={156} r={5} fill={BRASS} />
      <path d="M0 160 v8" stroke={g.base} strokeWidth={4} strokeLinecap="round" />
    </svg>
  )
}

/** `rope` is a CSS length (so the lantern under the top bar can hang clear of its buttons). */
function Lantern({ left, top, h, rope, g, i, onTap }: { left: string; top: number; h: number; rope: string; g: Glass; i: number; onTap?: () => void }) {
  const swing = useAnimationControls()
  const glow = useAnimationControls()
  const w = h * (100 / 170)
  const tap = () => {
    onTap?.()
    void swing.start({ rotate: [0, 16, -12, 8, -4, 0], transition: { duration: 1.6, ease: 'easeOut' } })
    void glow.start({ opacity: [0.55, 1, 0.55], scale: [1, 1.35, 1], transition: { duration: 1.2 } })
  }
  return (
    <motion.div
      animate={{ rotate: [-3, 3] }}
      transition={{ duration: 2.4 + i * 0.37, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' }}
      style={{ position: 'absolute', left, top, width: w, height: `calc(${rope} + ${h}px)`, translate: '-50% 0', transformOrigin: '50% 0', willChange: 'transform', zIndex: 3 }}
    >
      <motion.div animate={swing} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 0' }}>
        <div style={{ position: 'absolute', left: '50%', top: 0, width: 3, height: `calc(${rope} + ${h * 0.05}px)`, translate: '-50% 0', background: '#94603F', borderRadius: 2 }} />
        {/* the knot that ties the rope to the awning's gold rail */}
        <div style={{ position: 'absolute', left: '50%', top: 0, width: 11, height: 11, translate: '-50% -50%', background: BRASS_SHADE, borderRadius: '50%' }} />
        <motion.div
          animate={glow}
          initial={{ opacity: 0.55 }}
          style={{ position: 'absolute', left: '50%', top: `calc(${rope} + ${h * 0.5}px)`, width: w * 2.6, height: w * 2.6, translate: '-50% -50%', borderRadius: '50%', background: `radial-gradient(circle, rgba(${g.glow}, 0.7) 0%, rgba(${g.glow}, 0.25) 38%, rgba(${g.glow}, 0) 70%)`, pointerEvents: 'none' }}
        />
        {onTap ? (
          // The hit area is at least the device's target size both ways (--target), centred on the lantern, whatever
          // size the lantern is drawn.
          <button
            aria-label="Lantern"
            onClick={tap}
            style={{ position: 'absolute', left: '50%', top: `calc(${rope} + ${h / 2}px)`, width: `max(${w * 1.2}px, var(--target))`, height: `max(${h}px, var(--target))`, translate: '-50% -50%', pointerEvents: 'auto' }}
          >
            <div style={{ position: 'absolute', left: '50%', top: '50%', width: w, height: h, translate: '-50% -50%' }}>
              <LanternArt g={g} />
            </div>
          </button>
        ) : (
          <div style={{ position: 'absolute', left: '50%', top: rope, width: w, height: h, translate: '-50% 0' }}>
            <LanternArt g={g} />
          </div>
        )}
      </motion.div>
    </motion.div>
  )
}

/** The lanterns along the awning, clear of the middle (where the recipe card hangs). Without `onTap` they only sway. */
export function Lanterns({ b, onTap }: { b: Box; onTap?: () => void }) {
  const spots = b.wide ? [0.065, 0.185, 0.815, 0.935] : [0.085, 0.915]
  const ropes = b.wide ? [10, 42, 34, 8] : [16, 20]
  // The ropes are tied to the awning's gold rail; `ropes` is how far each lantern hangs below the scallops' bottom.
  const top = awning(b).rail / b.px
  const below = b.val / b.px - top - 14
  const h = (b.H / b.px) * (b.wide ? 0.15 : 0.1)
  // The leftmost lantern hangs under the top bar's map button: its glass starts below the bar (as --bar-clear does).
  const barClear = 'calc(var(--safe-top) + var(--btn) + 14px)'
  return (
    <>
      {spots.map((x, i) => (
        <Lantern key={x} left={`${x * 100}%`} top={top} h={h} rope={i === 0 ? `max(${ropes[i] + below}px, ${barClear} - ${top}px)` : `${ropes[i] + below}px`} g={GLASS[(i + (b.wide ? 0 : 1)) % GLASS.length]} i={i} onTap={onTap} />
      ))}
    </>
  )
}
