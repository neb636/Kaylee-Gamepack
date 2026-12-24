// Christmas on the home screen: snow falling behind the games and a little tree whose lights come on when she taps it
// (Sparkle's hat is `santaHat` on her puppet). Flat, like the Halloween cutouts beside it.
import { useState } from 'react'
import { sounds } from '../sdk-internal'
import { unlockSounds } from '../../sdk/sounds'
import './christmas.css'

const FLAKES = Array.from({ length: 26 }, (_, i) => {
  const r = (k: number) => Math.abs(Math.sin((i + 1) * k) * 43758.5) % 1
  return { left: `${r(12.9) * 100}%`, size: 6 + r(78.2) * 10, time: 9 + r(3.7) * 9, wait: -r(45.1) * 18, sway: 2 + r(9.1) * 5 }
})

export const ChristmasSnow = () => (
  <div className="christmas-snow" aria-hidden>
    {FLAKES.map((f, i) => (
      <i key={i} style={{ left: f.left, width: f.size, height: f.size, animationDuration: `${f.time}s`, animationDelay: `${f.wait}s`, '--sway': `${f.sway}vw` } as React.CSSProperties} />
    ))}
  </div>
)

const BULBS: [number, number][] = [[50, 34], [70, 38], [44, 56], [62, 62], [80, 57], [36, 80], [54, 87], [73, 84], [89, 79]]
const COLORS = ['#FFD24A', '#FF8FC4', '#8FE8FF', '#FF6B7A']

export function ChristmasTree() {
  const [lit, setLit] = useState(0)
  return (
    <button
      className="christmas-tree"
      aria-label="Christmas tree"
      onClick={() => {
        unlockSounds()
        sounds.sparkle()
        setLit(lit + 1)
      }}
    >
      <svg viewBox="0 0 120 124" aria-hidden focusable="false">
        <rect x="53" y="98" width="14" height="16" rx="3" fill="#A8703F" />
        <path d="M60 14 L86 48 H76 L98 74 H86 L108 102 H12 L34 74 H22 L44 48 H34 Z" fill="#2FA37C" strokeLinejoin="round" stroke="#2FA37C" strokeWidth="6" />
        <path d="M39 49 Q60 62 81 49 M29 75 Q60 92 91 75" fill="none" stroke="#DFF7EC" strokeWidth="5" strokeLinecap="round" />
        {BULBS.map(([x, y], i) => (
          <circle key={`${lit}-${i}`} className="christmas-bulb" style={{ animationDelay: `${i * 0.07}s` }} cx={x} cy={y} r="5" fill={COLORS[(i + lit) % 4]} />
        ))}
        <path d="M60 1 l4.5 9 10 1.5 -7.2 7 1.7 10 -9 -4.7 -9 4.7 1.7 -10 -7.2 -7 10 -1.5Z" fill="#FFC83D" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
        <ellipse cx="60" cy="116" rx="38" ry="7" fill="#fff" />
      </svg>
    </button>
  )
}
