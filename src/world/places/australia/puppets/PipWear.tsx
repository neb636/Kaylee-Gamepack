// What Pip wears in the hot sun, drawn by hand in her own coordinates (her 400 x 480 box) and in her flat look (no
// outlines: a base, a shade and a light tone), so the same drawing is the thing in the tray and the thing on her. No
// generated pictures (docs/art.md).
import type { ReactNode } from 'react'
import { line } from '../../../kit/ink'

const STRAW = '#FBDD80'
const STRAW_SHADE = '#EDBB52'
const STRAW_LIGHT = '#FFF0B0'
const STRAW_LINE = '#D9A03A'
const PINK = '#FF5C9A'
const PINK_SHADE = '#DE3F82'
const PINK_LIGHT = '#FF9CC4'
const BLUE = '#8CCFFF'
const BLUE_SHADE = '#5FB0EA'
const RED = '#FF6B6B'
const RED_SHADE = '#DB4A60'

/** Pip's pink bow, its knot at 0,0: the one on her head and the one on her hat. */
export function Bow() {
  return (
    <>
      <path d="M0 0 C-9 -12 -24 -25 -33 -21 C-43 -10 -41 13 -31 22 C-22 25 -9 11 0 0Z M0 0 C9 -14 22 -28 32 -24 C43 -12 40 12 30 21 C21 24 9 11 0 0Z" fill={PINK} />
      <path d="M0 0 C-9 11 -22 25 -31 22 C-34 20 -36 16 -37 11 C-28 16 -12 10 0 0Z M0 0 C9 11 21 24 30 21 C33 19 35 14 37 9 C28 15 12 10 0 0Z" fill={PINK_SHADE} />
      <path d="M0 0 C-7 -8 -14 -11 -20 -10 C-17 -3 -17 2 -20 8 C-13 8 -6 5 0 0Z M0 0 C7 -9 14 -13 20 -12 C17 -4 17 1 20 7 C13 8 6 5 0 0Z" fill={PINK_SHADE} />
      <path d="M-32 -13 C-35 -8 -35 -3 -34 1 M31 -16 C34 -11 35 -6 34 -2" {...line(3.5, PINK_LIGHT)} />
      <circle r="10" fill={PINK} />
      <path d="M8.5 -5 A10 10 0 1 1 -8.5 5 C-1 8 7 4 8.5 -5Z" fill={PINK_SHADE} />
      <circle cx="-2.5" cy="-3.5" r="3" fill={PINK_LIGHT} />
    </>
  )
}

/** A straw sun hat with a pink ribbon and bow. It sits on her head: the brim over her brow, her ears either side. */
export function SunHat() {
  return (
    <g transform="rotate(-5 200 110)">
      {/* the brim, then the crown standing on it */}
      <ellipse cx="200" cy="112" rx="108" ry="27" fill={STRAW} />
      <path d="M92 112 C92 127 140 139 200 139 C260 139 308 127 308 112 C308 104 296 97 276 92 C290 104 282 116 256 122 C200 134 130 130 92 112Z" fill={STRAW_SHADE} />
      <path d="M102 107 C108 101 122 96 138 92" {...line(5, STRAW_LIGHT)} />
      <path d="M118 116 C150 125 182 128 212 127" {...line(2.2, STRAW_LINE)} opacity="0.6" />
      <path d="M146 110 C144 66 170 42 200 42 C230 42 256 66 254 110 C236 121 164 121 146 110Z" fill={STRAW} />
      <path d="M254 110 C256 66 230 42 200 42 C226 54 236 80 231 117 C240 115 249 113 254 110Z" fill={STRAW_SHADE} />
      <path d="M158 86 C159 72 168 60 180 54" {...line(6, STRAW_LIGHT)} />
      <path {...line(2, STRAW_LINE)} d="M170 77 C190 83 222 83 243 76 M188 61 C202 64 218 63 230 59" opacity="0.6" />
      {/* the ribbon round the crown */}
      <path d="M145.5 92 C164 104 236 104 254.5 92 L254 110 C236 121 164 121 146 110Z" fill={PINK} />
      <path d="M254.5 92 C248 96 241 98.5 233 99.7 L231 117 C240 115 249 113 254 110Z" fill={PINK_SHADE} />
      {/* the bow, on the sunny side */}
      <g transform="translate(248 104) rotate(8)">
        <path d="M-2 4 L-17 37 Q-9 38 -3 33 L5 6Z M4 4 L-1 8 L10 37 Q17 38 22 33Z" fill={PINK_SHADE} />
        <Bow />
      </g>
    </g>
  )
}

const HEART = 'M0 22 C-34 4 -32 -24 -14 -24 C-5 -24 0 -17 0 -12 C0 -17 5 -24 14 -24 C32 -24 34 4 0 22Z'

/** Pink heart sunglasses: a darker rim peeks out underneath and on the right, a pale glint on each lens. */
export function Sunglasses() {
  return (
    <g>
      <path d="M188 158 Q200 149 212 158" {...line(8, PINK_SHADE)} />
      {[166, 234].map((x) => (
        <g key={x} transform={`translate(${x} 162) scale(1.08)`}>
          <path d={HEART} transform="translate(1.5 2.5)" fill={PINK_SHADE} stroke={PINK_SHADE} strokeWidth={9} strokeLinejoin="round" />
          <path d={HEART} fill={PINK} stroke={PINK} strokeWidth={9} strokeLinejoin="round" />
          <path d={HEART} fill="#A492D8" />
          <path d="M14 -24 C32 -24 34 4 0 22 C-8 18 -14 13 -18 8 C8 12 24 -4 14 -24Z" fill="#8672C6" />
          <path d="M-17 -13 C-13 -18 -8 -18 -5 -14" {...line(4, '#fff')} opacity="0.9" />
          <circle cx="11" cy="-13" r="2.4" fill="#fff" opacity="0.85" />
        </g>
      ))}
    </g>
  )
}

/** A water bottle with a heart, on a pink strap across her chest. `strap` off for the one in the tray. */
export function WaterBottle({ strap = true }: { strap?: boolean }) {
  return (
    <g>
      {strap && (
        <>
          <path d="M253 230 C212 298 170 350 138 372" {...line(10, PINK)} />
          {/* in the shade under her chin */}
          <path d="M253 230 C246 242 239 253 232 264" {...line(10, PINK_SHADE)} strokeLinecap="butt" />
        </>
      )}
      <g transform="translate(124 400) rotate(-6)">
        {/* the carry loop, the neck, the lid, the bottle */}
        <path d="M-9 -52 C-10 -68 10 -68 9 -52" {...line(7, PINK_SHADE)} />
        <rect x="-11" y="-42" width="22" height="14" fill="#9CCFF2" />
        <rect x="-17" y="-55" width="34" height="17" rx="6" fill={PINK} />
        <path d="M6 -55 H11 A6 6 0 0 1 17 -49 V-44 A6 6 0 0 1 11 -38 H4 Q8 -46 6 -55Z" fill={PINK_SHADE} />
        <path d="M-26 -18 C-26 -28 -18 -33 -11 -33 L11 -33 C18 -33 26 -28 26 -18 L26 40 C26 50 18 56 8 56 L-8 56 C-18 56 -26 50 -26 40Z" fill="#C9E9FF" />
        <path d="M11 -33 C18 -33 26 -28 26 -18 V0 H13 V-18 C13 -25 11 -30 6 -33Z" fill="#A9D8F7" />
        {/* the water inside, its shade side, a shine down the sunny side, the heart */}
        <path d="M-26 -8 C-14 -12 -6 -4 4 -7 C12 -10 20 -6 26 -8 L26 40 C26 50 18 56 8 56 L-8 56 C-18 56 -26 50 -26 40Z" fill="#7CC8F7" />
        <path d="M26 -8 L26 40 C26 50 18 56 8 56 L-8 56 C-14 56 -20 53 -23 49 C-2 52 13 46 13 26 V-8.5 C18 -8.5 22 -7 26 -8Z" fill={BLUE_SHADE} />
        <path d="M-18 -20 V32" {...line(5, '#fff')} opacity="0.75" />
        <path fill={PINK} d="M1 35 C-21 23 -19 4 -8 4 C-3 4 0 8 1 11 C2 8 5 4 10 4 C21 4 23 23 1 35Z" />
        <path fill={PINK_SHADE} d="M10 4 C21 4 23 23 1 35 C-5 32 -9 28 -11 24 C6 27 14 16 10 4Z" />
      </g>
    </g>
  )
}

/** Woolly mittens on a string: for snow, not for the outback. */
export function Mittens() {
  // The second one is mirrored, so its shade is drawn on the other side.
  const one = (mirrored: boolean) => (
    <>
      <ellipse cx="-21" cy="2" rx="9" ry="14" transform="rotate(-28 -21 2)" fill={mirrored ? BLUE_SHADE : BLUE} />
      <path d="M-18 24 L-18 -10 C-18 -34 18 -34 18 -10 L18 24Z" fill={BLUE} />
      <path d={mirrored ? 'M-18 24 L-18 -10 C-18 -22 -10 -28 -2 -28 C-9 -20 -10 -6 -10 24Z' : 'M18 24 L18 -10 C18 -22 10 -28 2 -28 C9 -20 10 -6 10 24Z'} fill={BLUE_SHADE} />
      <path d="M0 -16 V8 M-10 -10 L10 2 M10 -10 L-10 2" {...line(3, '#fff')} />
      <rect x="-21" y="20" width="42" height="17" rx="7" fill={mirrored ? '#E0D7F8' : '#F1ECFF'} />
      <path d="M-10 25 V32 M0 25 V32 M10 25 V32" {...line(2.2, '#C9BDEB')} />
    </>
  )
  return (
    <g>
      <path d="M40 99 C48 122 76 122 86 99" {...line(3.5, PINK)} />
      <g transform="translate(38 62) rotate(-14)">{one(false)}</g>
      <g transform="translate(86 62) rotate(14) scale(-1 1)">{one(true)}</g>
    </g>
  )
}

/** A stripy knitted scarf: for snow, not for the outback. */
export function Scarf() {
  return (
    <g>
      {/* the two tails (in shade under the loop), then the loop that goes round a neck */}
      <path d="M28 104 L26 114 M36 106 L35 116 M44 108 L44 118 M78 110 L79 120 M86 108 L88 118 M93 105 L96 115" {...line(3.5, RED_SHADE)} />
      <path d="M42 46 L26 104 L48 110 L60 52Z M64 52 L74 112 L96 106 L82 46Z" fill={RED} />
      <path d="M36.5 66 L55.5 71.5 L52 84 L33 79Z M66.5 70 L87 65 L90 78 L69 83Z" fill="#fff" />
      <path d="M42 46 L38.5 59 Q48 66 56.5 66.5 L60 52Z M64 52 L66.2 66 Q78 65 85.5 59 L82 46Z" fill={RED_SHADE} />
      <path d="M22 36 A38 21 0 1 0 98 36 A38 21 0 1 0 22 36Z M44 34 A16 6 0 1 1 76 34 A16 6 0 1 1 44 34Z" fill={RED} fillRule="evenodd" />
      <path d="M98 36 A38 21 0 0 1 24 43 C44 56 84 52 86 24 C94 27 98 31 98 36Z" fill={RED_SHADE} />
      <path d="M66 42 L70 56 L83 52.5 L76 39.5Z M30 39 L36 52 L47 55.8 L44 41.5Z" fill="#fff" />
      <path d="M34 25 C42 19 54 17 66 18" {...line(4, '#FFA3A3')} />
    </g>
  )
}

/** The same things as little pictures for the tray she packs from. */
export const TRAY: Record<'hat' | 'glasses' | 'water' | 'mittens' | 'scarf', { box: string; art: ReactNode }> = {
  hat: { box: '78 22 244 144', art: <SunHat /> },
  glasses: { box: '116 118 168 88', art: <Sunglasses /> },
  water: { box: '64 318 120 150', art: <WaterBottle strap={false} /> },
  mittens: { box: '-2 14 128 112', art: <Mittens /> },
  scarf: { box: '0 2 120 124', art: <Scarf /> },
}
