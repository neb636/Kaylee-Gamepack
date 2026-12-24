// The crowd in the stands: rows of little round animal fans (cats, bears, bunnies, pups) sitting on the stone benches of
// the drawn stands (scenes/ArenaScene.tsx), seen from the front like everything else. They fan themselves and sweat in the hot sun, sigh
// happily when the shade covers their part of the stands, hop and cheer at every surprise, and do a stadium wave when
// she swipes across them.
import { motion } from 'motion/react'
import { memo } from 'react'
import { EYE, INK } from '../../puppets/ink'
import { DropIcon } from './icons'

type Kind = 'cat' | 'bear' | 'bunny' | 'pup'
const KINDS: Kind[] = ['cat', 'bear', 'bunny', 'pup']
/** Each fur color with its shade (right and lower side) and light (muzzle and forehead). */
const FURS: Record<string, { shade: string; light: string }> = {
  '#F6B37E': { shade: '#DD8F5C', light: '#FFD0A6' },
  '#C9A27E': { shade: '#A87E62', light: '#E3C5A6' },
  '#F7D9E3': { shade: '#DDB0CB', light: '#FFF0F4' },
  '#D9CCFF': { shade: '#B5A3E8', light: '#EEE7FF' },
  '#FFE27A': { shade: '#EDBD55', light: '#FFF1B4' },
  '#B8E0C8': { shade: '#8CC0A9', light: '#DAF2E2' },
  '#FFC2A8': { shade: '#EC9A86', light: '#FFDDCC' },
  '#E8C4A0': { shade: '#C99C7B', light: '#F8E0C6' },
  '#BFD9F2': { shade: '#93B2DC', light: '#DFEDFB' },
}
const FUR = Object.keys(FURS)
/** The drawn ears (left in the fur color, right in its shade) and their pink insides, one path each: there are many heads. */
const EARS: Record<Kind, { left: string; right: string; inside?: string }> = {
  cat: {
    left: 'M15 46C15 28 18 12 22 7Q25 3 29 7L52 30Z',
    right: 'M85 46C85 28 82 12 78 7Q75 3 71 7L48 30Z',
    inside: 'M23 34C23 25 24 18 26 14L39 28ZM77 34C77 25 76 18 74 14L61 28Z',
  },
  bunny: {
    left: 'M26 38C16 14 18-10 28-11C40-12 48 12 46 34Z',
    right: 'M74 38C84 14 82-10 72-11C60-12 52 12 54 34Z',
    inside: 'M30 30C24 12 25-3 29-3C35-3 41 14 40 30ZM70 30C76 12 75-3 71-3C65-3 59 14 60 30Z',
  },
  bear: {
    left: 'M8 30a16 16 0 1 1 32 0a16 16 0 1 1-32 0Z',
    right: 'M60 30a16 16 0 1 1 32 0a16 16 0 1 1-32 0Z',
    inside: 'M16 31a8 8 0 1 1 16 0a8 8 0 1 1-16 0ZM68 31a8 8 0 1 1 16 0a8 8 0 1 1-16 0Z',
  },
  // A pup's ears hang over the sides of the head, so they are drawn last.
  pup: {
    left: 'M30 30C14 26 4 40 3 56C2 70 10 76 17 70C25 62 24 46 30 30Z',
    right: 'M70 30C86 26 96 40 97 56C98 70 90 76 83 70C75 62 76 46 70 30Z',
  },
}

export interface Fan {
  /** Center x and seat line (the bottom of the head) in px. */
  x: number
  y: number
  kind: Kind
  fur: string
  /** Fraction across the stands, 0..1 (for the wave and the shade thirds). */
  fx: number
  /** Some fans hold a little hand fan in the heat. */
  fan: boolean
}

/** Places fans along each seat row (y in px), spaced about one head apart, skipping the `gaps` (x ranges in px). */
export function seatFans(rows: number[], left: number, right: number, size: number, gaps: [number, number][] = []): Fan[] {
  const out: Fan[] = []
  let k = 0
  rows.forEach((y, r) => {
    const step = size * 1.18
    const off = r % 2 ? step / 2 : 0
    for (let x = left + size * 0.6 + off; x < right - size * 0.5; x += step) {
      if (gaps.some(([a, b]) => x > a && x < b)) continue
      out.push({ x, y, kind: KINDS[(k * 7 + r * 3) % 4], fur: FUR[(k * 5 + r) % FUR.length], fx: (x - left) / (right - left), fan: (k + r) % 3 === 0 })
      k++
    }
  })
  return out
}

/** One fan's head (viewBox 100 x 100, chin at y 96). `hot` = squinty, pink and sweaty; `happy` = arc eyes and a big smile. */
const Head = memo(function Head({ kind, fur, hot, happy }: { kind: Kind; fur: string; hot: boolean; happy: boolean }) {
  const { shade, light } = FURS[fur]
  const ears = EARS[kind]
  const pup = kind === 'pup'
  return (
    <svg viewBox="0 -12 100 112" style={{ display: 'block', width: '100%', overflow: 'visible' }}>
      {!pup && <path d={ears.left} fill={fur} />}
      {!pup && <path d={ears.right} fill={shade} />}
      {ears.inside && <path d={ears.inside} fill="#F7A9B4" />}
      <ellipse cx="50" cy="60" rx="40" ry="37" fill={fur} />
      {/* the shade down the right side and under the chin */}
      <path d="M72 29.1A40 37 0 1 1 13.8 75.6C36 96 88 88 72 29.1Z" fill={shade} />
      {/* the light on the forehead, and the muzzle */}
      <path d="M17 50C20 36 32 28 44 28C38 34 26 38 17 50ZM32 73C32 60 68 60 68 73C68 88 32 88 32 73Z" fill={light} />
      {pup && <path d={`${ears.left}${ears.right}`} fill={shade} />}
      {happy || hot ? (
        <path d={hot ? 'M30 58 L40 54 M70 58 L60 54' : 'M30 58 Q36 50 42 58 M58 58 Q64 50 70 58'} fill="none" stroke={EYE} strokeWidth="4.5" strokeLinecap="round" />
      ) : (
        <>
          <path d="M30 55a6 7 0 1 1 12 0a6 7 0 1 1-12 0ZM58 55a6 7 0 1 1 12 0a6 7 0 1 1-12 0Z" fill={EYE} />
          <path d="M31.8 52a2.4 2.4 0 1 1 4.8 0a2.4 2.4 0 1 1-4.8 0ZM59.8 52a2.4 2.4 0 1 1 4.8 0a2.4 2.4 0 1 1-4.8 0Z" fill="#fff" />
        </>
      )}
      <path
        d={hot ? 'M12 68a11 8 0 1 1 22 0a11 8 0 1 1-22 0ZM66 68a11 8 0 1 1 22 0a11 8 0 1 1-22 0Z' : 'M16 69a7.5 5 0 1 1 15 0a7.5 5 0 1 1-15 0ZM69 69a7.5 5 0 1 1 15 0a7.5 5 0 1 1-15 0Z'}
        fill={hot ? '#FF8585' : '#FFA9AF'}
      />
      {hot ? (
        <path d="M42 74 Q50 70 58 74 M46 74 Q50 86 54 74" fill="#F28C8C" stroke={EYE} strokeWidth="3.5" strokeLinecap="round" />
      ) : happy ? (
        <path d="M38 70 Q50 86 62 70Z" fill="#F28C8C" stroke={EYE} strokeWidth="3.5" strokeLinejoin="round" />
      ) : (
        <path d="M42 72 Q50 79 58 72" fill="none" stroke={EYE} strokeWidth="3.5" strokeLinecap="round" />
      )}
      {kind === 'bear' || kind === 'pup' ? <ellipse cx="50" cy="66" rx="6" ry="4" fill={EYE} /> : <path d="M46 64 L54 64 L50 68Z" fill="#F28C8C" />}
    </svg>
  )
})

/** A little folding hand fan, waved in the heat. */
function HandFan({ size }: { size: number }) {
  return (
    <svg viewBox="-50 -50 100 60" style={{ width: size, display: 'block', overflow: 'visible' }}>
      <path d="M0 6 L-40 -30 A50 50 0 0 1 40 -30Z" fill="#FF8FB8" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d="M0 6 L-14 -42 M0 6 L14 -42" stroke={INK} strokeWidth="4" />
      <rect x="-4" y="2" width="8" height="18" rx="3" fill="#C98B5B" stroke={INK} strokeWidth="4" />
    </svg>
  )
}

export function Crowd({
  fans,
  size,
  shaded,
  waveN,
  waveDir,
  cheerN,
  hotAll,
}: {
  fans: Fan[]
  size: number
  /** Which thirds of the stands are in the shade. */
  shaded: boolean[]
  /** Bumps every wave; waveDir 1 = left to right. */
  waveN: number
  waveDir: 1 | -1
  /** Bumps every cheer (everyone hops at a random moment). */
  cheerN: number
  /** Still the hot part of the show (before any shade at all, everyone is hot). */
  hotAll: boolean
}) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 1, isolation: 'isolate' }}>
      {fans.map((f, i) => {
        const third = Math.min(2, Math.floor(f.fx * 3))
        const hot = hotAll && !shaded[third]
        const happy = !hot && (waveN > 0 || cheerN > 0 || shaded[third])
        const delay = (waveDir === 1 ? f.fx : 1 - f.fx) * 1.1
        return (
          <div key={i} style={{ position: 'absolute', left: f.x - size / 2, top: f.y - size * 0.98, width: size, zIndex: Math.round(f.y) }}>
            <motion.div
              key={`w${waveN}`}
              initial={false}
              animate={waveN ? { y: [0, 0, -size * 0.75, 0], scaleY: [1, 0.9, 1.12, 1] } : {}}
              transition={{ duration: 0.75, delay, times: [0, 0.15, 0.5, 1] }}
            >
              <motion.div
                key={`c${cheerN}`}
                initial={false}
                animate={cheerN ? { y: [0, -size * 0.35, 0, -size * 0.2, 0] } : { y: [0, -size * 0.03, 0] }}
                transition={cheerN ? { duration: 0.7, delay: ((i * 37) % 10) * 0.04 } : { repeat: Infinity, duration: 2 + (i % 5) * 0.3, delay: (i % 7) * 0.2 }}
              >
                <Head kind={f.kind} fur={f.fur} hot={hot} happy={happy} />
                {/* Arms up in the wave. */}
                {waveN > 0 && (
                  <motion.div key={`a${waveN}`} initial={{ opacity: 0 }} animate={{ opacity: [0, 0, 1, 0] }} transition={{ duration: 0.75, delay, times: [0, 0.2, 0.5, 1] }} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                    <svg viewBox="0 -12 100 112" style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
                      <path d="M12 76Q-4 56-6 22" fill="none" stroke={f.fur} strokeWidth="13" strokeLinecap="round" />
                      <path d="M88 76Q104 56 106 22" fill="none" stroke={FURS[f.fur].shade} strokeWidth="13" strokeLinecap="round" />
                    </svg>
                  </motion.div>
                )}
              </motion.div>
            </motion.div>
            {hot && f.fan && (
              <motion.div animate={{ rotate: [-30, 25, -30] }} transition={{ repeat: Infinity, duration: 0.45 + (i % 3) * 0.08 }} style={{ position: 'absolute', left: size * 0.62, top: size * 0.3, transformOrigin: '50% 100%' }}>
                <HandFan size={size * 0.62} />
              </motion.div>
            )}
            {hot && !f.fan && i % 4 === 1 && (
              <motion.span animate={{ y: [0, size * 0.35], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.3, delay: (i % 5) * 0.25 }} style={{ position: 'absolute', left: size * 0.78, top: size * 0.05, fontSize: size * 0.3 }}>
                <DropIcon />
              </motion.span>
            )}
          </div>
        )
      })}
    </div>
  )
}
