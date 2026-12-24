// The little pictures painted on the tunnel walls, drawn by hand like a real tomb's paintings: flat colours, everything
// in profile, the animals with no outline. Each one fills a 100 x 70 panel; the maze shrinks it onto a wall face.
import { INK } from '../../../../kit/ink'
import { LotusArt } from '../../Lotus'
import type { Painting } from './maze'

const GOLD = '#FFC83D'
const GOLD_SHADE = '#EBA123'
const TEAL = '#3FC1CF'
const TEAL_SHADE = '#1F9CB3'
const PINK = '#FF8FB8'
const CREAM = '#FFF4E3'
/** The white birds: cool enough to show on the cream plaster. */
const PALE = '#F3EDFF'
const PALE_SHADE = '#C4B7EA'
const line = { stroke: INK, strokeWidth: 2.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const water = <path d="M14 64 q6 -5 12 0 t12 0 t12 0 t12 0 t12 0 t12 0" fill="none" stroke={TEAL} strokeWidth="3.4" strokeLinecap="round" />

/** One painting's drawing, in a 100 x 70 box. */
export function PaintingArt({ kind }: { kind: Painting }) {
  switch (kind) {
    case 'cat':
      // A cat sitting tall, the way tomb painters drew them, with a turquoise collar.
      return (
        <g>
          <path d="M42 61 C25 64 17 54 26 45.5 C30 42 35 43.5 34 48" fill="none" stroke={GOLD_SHADE} strokeWidth="6" strokeLinecap="round" />
          <path d="M38 65.5 C35 50 38 36 49 29 C56 25 64 28 65.5 36 C67.5 46 67.5 56 69.5 63 C70 64.7 69 65.5 67.5 65.5 Z" fill={GOLD} />
          {/* her haunch and the leg behind it, in the shade */}
          <path d="M38 65.5 C36.5 57 37 49 40 42.5 C51 44 58 52 55 65.5 Z" fill={GOLD_SHADE} />
          <path d="M42 65.5 C40.5 57 41.5 52 44 48 C51 49.5 56 56 55 65.5 Z" fill={GOLD} />
          <path d="M52 27 C55 32 61 34 66 31.5 L66.3 41 C60 41 53 37 49 29 Z" fill={GOLD_SHADE} />
          <path d="M57.5 14 L66 4.5 C67.5 3.5 68.5 4.5 68.5 6 L68.5 18 Z" fill={GOLD_SHADE} />
          <path d="M50.5 20 L49.5 5.5 C49.5 3.5 51 3.5 52.3 4.5 L60 12.5 C66 13 69 16.5 69.3 20.5 C71.5 21.5 72.3 24 71 26.3 C70 28.3 68.8 29.3 67.5 30 C64.5 33 60 33.5 57 33.3 C52 33 48.5 27 50.5 20 Z" fill={GOLD} />
          <path d="M52.5 9 L53 15 L56.8 12.8 Z" fill={PINK} />
          <path d="M51 32.5 Q58 38 66 33" fill="none" stroke={TEAL_SHADE} strokeWidth="5" strokeLinecap="round" />
          <path d="M51 31.5 Q58 36.5 65.5 32" fill="none" stroke={TEAL} strokeWidth="3" strokeLinecap="round" />
          <ellipse cx="62.5" cy="19.8" rx="2.5" ry="2.8" fill={INK} />
          <circle cx="61.8" cy="18.8" r="0.9" fill="#fff" />
          <path d="M66 26.6 q2 1.3 3.8 -0.1 M64.5 24.5 L58 23.5 M64.5 26.5 L58.5 27.5" fill="none" stroke={INK} strokeWidth="1" strokeLinecap="round" />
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
          <path d="M14.5 32.5 C13.5 30.5 15 29.6 17 30.3 C27 35.5 38 34.5 46 35.5 C54 36.5 60 33 61 26 C61.5 21 63 17.5 68 14.5 C77 10 87 17 85.5 26.5 C84.7 31.5 78.5 32 76.5 38 C75.5 49 67 60 48 60 C32 60 22.5 50 14.5 32.5 Z" fill={PALE} />
          <path d="M18.6 40 C24.5 54 33 60 48 60 C67 60 75.5 49 76.5 38 C77.8 34 81 32.5 83.2 31 C74 31 70.5 39 67 44 C59 54.5 32 55 18.6 40 Z" fill={PALE_SHADE} />
          <path d="M32 43 C41 37.5 53 40 60 47.5 C51 54 37 53.5 32 43 Z" fill={TEAL_SHADE} />
          <path d="M32 43 C41 37.5 53 40 60 47.5 C50 50.5 39 50 32 43 Z" fill={TEAL} />
          <path d="M83 26.5 L94.5 25.5 C94 29 88 31 82.5 29.5 Z" fill="#E57A35" />
          <path d="M83.5 20 C88 23 92 23 95.5 23.7 C96.5 25 95.5 26.5 94 26.5 L82.5 27.5 Z" fill="#FF9C57" />
          <path d="M60.4 28.2 C61.3 21 63 17.3 68 14.3 C77 10 87 17 85.5 26.5 C85.2 28.5 84.5 30 83.5 31.3 C77 27.5 69 26.5 60.4 28.2 Z" fill="#48A96C" />
          <path d="M66 19 C68.5 15.8 72 14.8 75.5 15.3" fill="none" stroke="#7BD08E" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="77.5" cy="21.5" r="2.7" fill={INK} />
          <circle cx="76.8" cy="20.6" r="0.9" fill="#fff" />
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
          <circle cx="50" cy="13.5" r="11" fill={GOLD} />
          <path d="M57.8 5.7 A11 11 0 0 1 42.2 21.3 C52 22 58.5 15.5 57.8 5.7 Z" fill={GOLD_SHADE} />
          <path d="M39 42 L28 35 L25 29 M37 49.5 H25.5 L20.5 53 M38 57 L28.5 62.5 L27 67" fill="none" stroke={GOLD_SHADE} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M61 42 L72 35 L75 29 M63 49.5 H74.5 L79.5 53 M62 57 L71.5 62.5 L73 67" fill="none" stroke={GOLD_SHADE} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M43 33 L40 26.5 M57 33 L60 26.5" fill="none" stroke={GOLD_SHADE} strokeWidth="3.4" strokeLinecap="round" />
          <ellipse cx="50" cy="35" rx="9.5" ry="6.5" fill={GOLD_SHADE} />
          <ellipse cx="50" cy="51" rx="16.5" ry="17" fill={TEAL} />
          <path d="M50 34 A16.5 17 0 0 1 50 68 Z" fill={TEAL_SHADE} />
          <path d="M35.5 43 A16.5 17 0 0 1 64.5 43 C58 47.5 42 47.5 35.5 43 Z" fill={GOLD_SHADE} />
          <path d="M37.5 39.5 A16.5 17 0 0 1 62.5 39.5 C56 43 44 43 37.5 39.5 Z" fill={GOLD} />
          <ellipse cx="42.5" cy="52" rx="2.8" ry="4.8" fill="#8FE3EA" transform="rotate(12 42.5 52)" />
        </g>
      )
    case 'ibis':
      // An ibis wading, its long beak curved down.
      return (
        <g>
          {water}
          <path d="M52.5 63 L51.5 44" fill="none" stroke="#483896" strokeWidth="3" strokeLinecap="round" />
          <path d="M43.5 63 L45 44" fill="none" stroke="#6A57C7" strokeWidth="3" strokeLinecap="round" />
          <path d="M26.5 34 C28.5 25 41 22.5 51 26 C56.5 21 57 11 65.5 8.5 C72.5 7 76 13 73.5 18.5 C69.5 22.5 66 27 66 34 C66 45 55 49.5 44 49.5 C33 49.5 24.5 43 26.5 34 Z" fill={PALE} />
          <path d="M26.3 38 C28 45 35 49.5 44 49.5 C55 49.5 66 45 66 34 C66 30 67 27 68.7 24.3 C62 25 63 32 58 37 C50 44.5 35 45 26.3 38 Z" fill={PALE_SHADE} />
          <path d="M42 30 C34 28.5 25 34 19 42.5 C17.5 45 18.5 47 21 46.5 C32 45 43 41 48 34.5 C48 32 45.5 30.5 42 30 Z" fill="#6A57C7" />
          <path d="M42 30 C34 28.5 25 34 19 42.5 C28 40 38 37 47.8 33 C46.5 31.3 44.5 30.4 42 30 Z" fill="#8B78E6" />
          <path d="M70.5 11.5 C84 12.5 92 22 92 35 C92 36.5 90 36.5 89.7 35 C87.5 24 81.5 18.5 71 17.5 Z" fill="#483896" />
          <path d="M57 19 C57.5 12 60.5 8.5 66 7.8 C72 7.2 75.5 12.5 73.7 18 C71 21.5 62 23 57 19 Z" fill="#6A57C7" />
          <circle cx="68" cy="13.2" r="2.3" fill={CREAM} />
          <circle cx="68.5" cy="13.4" r="1.3" fill={INK} />
        </g>
      )
  }
}
