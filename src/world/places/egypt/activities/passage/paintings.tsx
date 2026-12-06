// The little pictures painted on the tunnel walls, drawn by hand like a real tomb's paintings: flat colours, a thin ink
// line, everything in profile. Each one fills a 100 x 70 panel; the maze shrinks it onto a wall face.
import { INK } from '../../../../kit/ink'
import { LotusArt } from '../../Lotus'
import type { Painting } from './maze'

const GOLD = '#FFC83D'
const GOLD_SHADE = '#EBA123'
const TEAL = '#3FC1CF'
const TEAL_SHADE = '#1F9CB3'
const PINK = '#FF8FB8'
const CREAM = '#FFF4E3'
const line = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const water = <path d="M14 64 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke={TEAL} strokeWidth="3.4" strokeLinecap="round" />

/** One painting's drawing, in a 100 x 70 box. */
export function PaintingArt({ kind }: { kind: Painting }) {
  switch (kind) {
    case 'cat':
      // A cat sitting tall, the way tomb painters drew them, with a turquoise collar.
      return (
        <g>
          <path d="M40 62 C26 64 20 54 28 46 C31 43 35 44 34 48" fill="none" {...line} strokeWidth="7.5" />
          <path d="M40 62 C26 64 20 54 28 46 C31 43 35 44 34 48" fill="none" stroke={GOLD_SHADE} strokeWidth="3.6" strokeLinecap="round" />
          <path d="M40 64 C37 50 40 36 50 30 C56 26 63 29 64 36 C66 46 66 56 68 64 Z" fill={GOLD} {...line} />
          <path d="M44 64 C43 54 45 44 50 38" fill="none" stroke={GOLD_SHADE} strokeWidth="3" strokeLinecap="round" />
          <path d="M52 20 L51 6 L59 14 L66 7 L67 21 C68 28 62 32 58 32 C53 32 50 27 52 20 Z" fill={GOLD} {...line} />
          <path d="M52 31 Q58 35 65 31" fill="none" stroke={TEAL} strokeWidth="4" strokeLinecap="round" />
          <circle cx="62" cy="19" r="2.4" fill={INK} />
          <path d="M68 24 l6 -1 M68 26.5 l6 1" fill="none" stroke={INK} strokeWidth="1.4" strokeLinecap="round" />
        </g>
      )
    case 'boat':
      // A felucca on the Nile: a pink hull, a tall sail.
      return (
        <g>
          {water}
          <path d="M52 52 L52 8" fill="none" {...line} strokeWidth="3.2" />
          <path d="M54 10 C70 22 76 36 76 48 L54 48 Z" fill={CREAM} {...line} />
          <path d="M60 22 C68 30 71 38 72 46 L60 46 Z" fill={TEAL} opacity="0.85" />
          <path d="M20 50 L84 50 C80 58 72 62 52 62 C34 62 24 58 20 50 Z" fill={PINK} {...line} />
          <path d="M28 54 L78 54" fill="none" stroke="#FFC4DA" strokeWidth="2.4" strokeLinecap="round" />
        </g>
      )
    case 'lotus':
      return (
        <g transform="translate(20 -8) scale(0.62 0.88)">
          <LotusArt />
        </g>
      )
    case 'duck':
      // A Nile duck paddling along.
      return (
        <g>
          {water}
          <path d="M26 46 C26 36 36 32 46 36 L58 40 C62 30 62 20 70 16 C78 12 86 18 84 26 C83 32 78 34 74 36 C74 46 66 58 48 58 C34 58 26 54 26 46 Z" fill={CREAM} {...line} />
          <path d="M34 44 C42 40 52 42 58 48 C50 52 40 52 34 44 Z" fill={TEAL} />
          <path d="M83 22 L94 24 L84 28 Z" fill="#FF9C57" {...line} strokeWidth="2" />
          <path d="M70 16 C76 13 83 17 84 24 C78 24 72 22 70 16 Z" fill="#48A96C" />
          <circle cx="76" cy="22" r="2.2" fill={INK} />
        </g>
      )
    case 'sun':
      return (
        <g>
          {Array.from({ length: 12 }, (_, i) => (
            <path key={i} d="M50 6 L46 14 L54 14 Z" fill={GOLD} transform={`rotate(${i * 30} 50 36)`} />
          ))}
          <circle cx="50" cy="36" r="17" fill={GOLD} {...line} />
          <path d="M39 32 A12 12 0 0 1 49 24" fill="none" stroke="#FFF6CC" strokeWidth="3.4" strokeLinecap="round" />
          <path d="M42 38 q3 -3 6 0 M52 38 q3 -3 6 0 M45 44 q5 4 10 0" fill="none" stroke="#B5762F" strokeWidth="2.2" strokeLinecap="round" />
        </g>
      )
    case 'scarab':
      // A scarab rolling the sun up the sky.
      return (
        <g>
          <circle cx="50" cy="17" r="10" fill={GOLD} {...line} />
          <path d="M36 40 l-9 -5 M36 48 h-11 M37 56 l-9 6 M64 40 l9 -5 M64 48 h11 M63 56 l9 6" fill="none" {...line} strokeWidth="3" />
          <ellipse cx="50" cy="34" rx="9" ry="6.5" fill={GOLD} {...line} />
          <ellipse cx="50" cy="50" rx="15" ry="16" fill={TEAL} {...line} />
          <path d="M50 36 V65" fill="none" stroke={TEAL_SHADE} strokeWidth="2.6" strokeLinecap="round" />
          <ellipse cx="43" cy="46" rx="3" ry="5" fill="#8FE3EA" />
        </g>
      )
    case 'ibis':
      // An ibis wading, its long beak curved down.
      return (
        <g>
          {water}
          <path d="M44 62 L46 46 M54 62 L52 46" fill="none" {...line} strokeWidth="2.4" />
          <path d="M28 34 C30 26 42 24 52 28 C58 22 58 12 66 10 C72 9 74 14 72 18 C68 22 64 26 64 34 C64 44 54 48 44 48 C34 48 26 42 28 34 Z" fill={CREAM} {...line} />
          <path d="M28 34 C22 38 18 44 20 46 C26 44 32 42 36 40" fill="#6A57C7" {...line} strokeWidth="2" />
          <path d="M60 12 C64 8 72 8 72 16 C70 20 66 22 63 22 Z" fill="#6A57C7" />
          <path d="M72 14 C82 16 88 24 90 34" fill="none" {...line} strokeWidth="2.6" />
          <circle cx="67" cy="13.5" r="1.8" fill={CREAM} />
        </g>
      )
  }
}
