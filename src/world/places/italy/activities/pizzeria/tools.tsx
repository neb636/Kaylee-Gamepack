// The sauce tools, drawn by hand: what she holds and taps keeps Italy's brown ink line (see scenes/stage.tsx).
// Both are seen from above, like everything else on the worktop.
import type { CSSProperties } from 'react'
import { INK } from '../../puppets/ink'
import type { Sauce } from './pizza'

export const SAUCE_TONES: Record<Sauce, { base: string; shade: string; light: string }> = {
  red: { base: '#E8574F', shade: '#CF4540', light: '#F58578' },
  pink: { base: '#F27AA6', shade: '#DB5C8C', light: '#F9AECB' },
}

/** Where the ladle's bowl is in its picture, as fractions of its width and height (the sauce pours from here). */
export const LADLE_BOWL = { x: 0.32, y: 0.7 }

/** A steel ladle full of sauce: the bowl bottom left, the handle up to the right. */
export function Ladle({ sauce, style }: { sauce: Sauce; style?: CSSProperties }) {
  const t = SAUCE_TONES[sauce]
  return (
    <svg viewBox="0 0 200 220" aria-hidden style={{ display: 'block', overflow: 'visible', ...style }}>
      <path d="M92 124L170 30" fill="none" stroke={INK} strokeWidth="27" strokeLinecap="round" />
      <path d="M92 124L170 30" fill="none" stroke="#C9D5E6" strokeWidth="15" strokeLinecap="round" />
      <path d="M100 108L164 31" fill="none" stroke="#EEF3FA" strokeWidth="5" strokeLinecap="round" />
      <path d="M150 54L178 20" fill="none" stroke={INK} strokeWidth="33" strokeLinecap="round" />
      <path d="M150 54L178 20" fill="none" stroke="#C99266" strokeWidth="21" strokeLinecap="round" />
      <path d="M152 44L172 20" fill="none" stroke="#E5B78F" strokeWidth="6" strokeLinecap="round" />
      <circle cx="64" cy="154" r="56" fill="#DCE6F2" />
      <path d="M104 115A56 56 0 0 1 25 194A62 62 0 0 0 104 115Z" fill="#B9C6DA" />
      <circle cx="64" cy="154" r="42" fill={t.base} />
      <path d="M94 124A42 42 0 0 1 35 184A50 50 0 0 0 94 124Z" fill={t.shade} />
      <path d="M38 146C44 132 56 126 70 128" fill="none" stroke={t.light} strokeWidth="8" strokeLinecap="round" />
      <circle cx="64" cy="154" r="56" fill="none" stroke={INK} strokeWidth="6" />
    </svg>
  )
}

/** A painted bowl of sauce with a basil leaf on top. */
export function SauceBowl({ sauce, style }: { sauce: Sauce; style?: CSSProperties }) {
  const t = SAUCE_TONES[sauce]
  return (
    <svg viewBox="0 0 200 200" aria-hidden style={{ display: 'block', width: '100%', overflow: 'visible', ...style }}>
      <ellipse cx="104" cy="112" rx="92" ry="88" fill={INK} opacity="0.14" />
      <circle cx="100" cy="100" r="92" fill="#FFF9EE" />
      <path d="M165 35A92 92 0 0 1 35 165A100 100 0 0 0 165 35Z" fill="#EFE3D2" />
      {Array.from({ length: 14 }, (_, i) => {
        const a = (i / 14) * Math.PI * 2
        return <circle key={i} cx={100 + Math.cos(a) * 80} cy={100 + Math.sin(a) * 80} r={i % 2 ? 4.5 : 7} fill={i % 2 ? '#FFC83D' : '#6EC3E6'} />
      })}
      <circle cx="100" cy="100" r="66" fill={t.base} />
      <path d="M147 53A66 66 0 0 1 53 147A76 76 0 0 0 147 53Z" fill={t.shade} />
      <path d="M58 92C62 68 82 54 104 56M76 116C78 98 92 88 108 90" fill="none" stroke={t.light} strokeWidth="9" strokeLinecap="round" />
      <circle cx="100" cy="100" r="66" fill="none" stroke={INK} strokeWidth="4" opacity="0.55" />
      <g transform="translate(112 110) rotate(20)">
        <path d="M-26 20C-32-4-14-28 26-28C28 8 6 28-26 20Z" fill="#62C380" stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
        <path d="M-26 20C-8 6 12-12 26-28" fill="none" stroke="#B5E8BF" strokeWidth="3.5" strokeLinecap="round" />
      </g>
      <circle cx="100" cy="100" r="92" fill="none" stroke={INK} strokeWidth="6" />
    </svg>
  )
}
