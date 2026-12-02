// The Trevi level's little pictures, drawn by hand (they used to be system emoji, which look different on every device
// and pasted on beside drawn art): a water drop, a twinkle, an up arrow, and Lupa's wishing coin.
import type { CSSProperties } from 'react'
import { INK } from '../../puppets/ink'

/** A water drop (the "turn on the water" button). */
export function DropIcon({ size }: { size: number | string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden style={{ width: size, height: size, display: 'block' }}>
      <path d="M24 4C31 14 38 22 38 30A14 14 0 0 1 10 30C10 22 17 14 24 4Z" fill="#fff" />
      <path d="M24 4C31 14 38 22 38 30A14 14 0 0 1 24 44C31 40 33 32 31 24C29.500 17 26.500 10 24 4Z" fill="#D6EEFF" />
      <path d="M16 30a8 8 0 0 0 5 7.400" fill="none" stroke="#8FD3F5" strokeWidth="3" strokeLinecap="round" />
    </svg>
  )
}

/** A four-point twinkle. */
export function Twinkle({ size, tone = '#FFE27A', style }: { size: number | string; tone?: string; style?: CSSProperties }) {
  return (
    <svg viewBox="-24 -24 48 48" aria-hidden style={{ width: size, height: size, display: 'block', overflow: 'visible', ...style }}>
      <path d="M0-22C2-8 8-2 22 0C8 2 2 8 0 22C-2 8-8 2-22 0C-8-2-2-8 0-22Z" fill={tone} />
      <path d="M0-12C1-4 4-1 12 0C4 1 1 4 0 12C-1 4-4 1-12 0C-4-1-1-4 0-12Z" fill="#fff" />
    </svg>
  )
}

/** A chunky arrow pointing up ("flick it up"). */
export function UpArrow({ size }: { size: number | string }) {
  return (
    <svg viewBox="0 0 48 48" aria-hidden style={{ width: size, height: size, display: 'block' }}>
      <path d="M24 5L41 24H31V42H17V24H7Z" fill="#fff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  )
}

/** The wishing coin, face-on: gold, with a little wolf (Rome's she-wolf) pressed into it. She flicks it, so it has
 *  the ink line. */
export function CoinFace({ size }: { size: number }) {
  return (
    <svg viewBox="-52 -52 104 104" aria-hidden style={{ width: size, height: size, display: 'block', pointerEvents: 'none' }}>
      <circle r="47" fill="#FFC83D" stroke={INK} strokeWidth="5" />
      <path d="M0-47A47 47 0 0 1 0 47A56 56 0 0 0 0-47Z" fill="#F2AE2E" opacity="0.7" transform="rotate(-38)" />
      <circle r="36" fill="#FFD75E" />
      <circle r="36" fill="none" stroke="#EBA123" strokeWidth="3" strokeDasharray="1.500 7" strokeLinecap="round" />
      {/* The wolf: two ears, a round face, cheeks and a nose. */}
      <path d="M-22-6L-24-27L-8-17Z M22-6L24-27L8-17Z" fill="#EBA123" strokeLinejoin="round" stroke="#EBA123" strokeWidth="4" />
      <path d="M-24-2C-24-16-12-22 0-22C12-22 24-16 24-2C24 6 18 10 14 14C8 20 4 24 0 24C-4 24-8 20-14 14C-18 10-24 6-24-2Z" fill="#EBA123" />
      <path d="M-12 2C-12 12-6 20 0 20C6 20 12 12 12 2C8 6 4 8 0 8C-4 8-8 6-12 2Z" fill="#FFE9A8" />
      <circle cx="-9" cy="-4" r="3" fill="#8A5A1E" />
      <circle cx="9" cy="-4" r="3" fill="#8A5A1E" />
      <path d="M-4 9H4L0 14Z" fill="#8A5A1E" stroke="#8A5A1E" strokeWidth="2" strokeLinejoin="round" />
      <path d="M-34-22A40 40 0 0 1-14-37" fill="none" stroke="#FFF3C4" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}
