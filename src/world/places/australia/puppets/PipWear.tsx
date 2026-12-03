// What Pip wears in the hot sun, drawn by hand in her own coordinates (her 400 x 480 box) and with her ink line, so
// the same drawing is the thing in the tray and the thing on her. No generated pictures (docs/art.md).
import type { ReactNode } from 'react'
import { inkPass, line } from '../../../kit/ink'

/** One outline round a pile of shapes: the shapes with an ink stroke, then again as fills (kit/ink.ts). */
export function inked(shapes: (pass: boolean) => ReactNode) {
  return (
    <>
      <g {...inkPass()}>{shapes(true)}</g>
      {shapes(false)}
    </>
  )
}

const STRAW = '#FBE08A'
const STRAW_SHADE = '#EFC45C'
const STRAW_LIGHT = '#FFF3BE'
const PINK = '#FF5C9A'
const PINK_SHADE = '#DE3F82'
const PINK_LIGHT = '#FF9CC4'

/** A straw sun hat with a pink ribbon and bow. It sits on her head: the brim over her brow, her ears either side. */
export function SunHat() {
  return (
    <g transform="rotate(-5 200 110)">
      {inked((pass) => (
        <>
          {/* the brim, then the crown standing on it */}
          <ellipse cx="200" cy="112" rx="108" ry="27" fill={STRAW} />
          {!pass && (
            <>
              <path d="M92 112 C92 127 140 139 200 139 C226 139 250 137 268 133 C240 128 160 126 108 100 C98 104 92 108 92 112Z" fill={STRAW_SHADE} opacity="0.7" />
              <path {...line(2.2, '#D9A93F')} d="M112 122 C150 134 250 134 288 122 M130 100 C120 103 112 107 108 111 M270 100 C280 103 288 107 292 111" opacity="0.8" />
            </>
          )}
          <path d="M146 110 C144 66 170 42 200 42 C230 42 256 66 254 110 C236 121 164 121 146 110Z" fill={STRAW} />
          {!pass && (
            <>
              <path d="M146 110 C144 66 170 42 200 42 C176 52 164 78 168 117 C158 115 150 113 146 110Z" fill={STRAW_SHADE} opacity="0.75" />
              <path d="M212 52 C230 58 240 72 243 88" {...line(5, STRAW_LIGHT)} />
              <path {...line(2, '#D9A93F')} d="M158 76 C180 84 220 84 242 76 M170 58 C186 64 214 64 230 58" opacity="0.6" />
              {/* the ribbon round the crown */}
              <path d="M145.5 92 C164 104 236 104 254.5 92 L254 110 C236 121 164 121 146 110Z" fill={PINK} />
              <path d="M145.5 92 C152 96 160 99 170 101 L170 118 C160 116 152 113 146 110Z" fill={PINK_SHADE} />
              <path {...line()} d="M145.5 92 C164 104 236 104 254.5 92" />
            </>
          )}
        </>
      ))}
      {/* the bow, on the sunny side */}
      <g transform="translate(248 104) rotate(8)">
        {inked((pass) => (
          <>
            <path d="M-2 4 L-16 38 L-3 34 L4 6Z M4 4 L22 34 L10 37 L-1 8Z" fill={PINK_SHADE} />
            <path d="M0 0 L-32 -20 C-42 -4 -38 14 -28 22Z M0 0 L30 -24 C42 -8 38 12 28 20Z" fill={PINK} />
            {!pass && <path d="M-27 -12 C-32 -4 -32 6 -27 14 M26 -15 C32 -6 32 4 27 12" {...line(3.5, PINK_LIGHT)} />}
            <circle r="10" fill={PINK} />
            {!pass && <circle cx="2.5" cy="-3" r="3.5" fill={PINK_LIGHT} />}
          </>
        ))}
      </g>
    </g>
  )
}

const HEART = 'M0 22 C-34 4 -32 -24 -14 -24 C-5 -24 0 -17 0 -12 C0 -17 5 -24 14 -24 C32 -24 34 4 0 22Z'

/** Pink heart sunglasses. The lenses are see-through, so her eyes still blink and look about behind them. */
export function Sunglasses() {
  return (
    <g>
      <path d="M190 156 Q200 148 210 156" stroke="#3F2A26" strokeWidth={10} fill="none" strokeLinecap="round" />
      <path d="M190 156 Q200 148 210 156" stroke={PINK} strokeWidth={5.5} fill="none" strokeLinecap="round" />
      {[166, 234].map((x) => (
        <g key={x} transform={`translate(${x} 162) scale(1.08)`}>
          <path d={HEART} fill="#3F2A26" stroke="#3F2A26" strokeWidth={13} strokeLinejoin="round" />
          <path d={HEART} fill={PINK} stroke={PINK} strokeWidth={8} strokeLinejoin="round" />
          <path d={HEART} fill="#FFE1EE" />
          <path d={HEART} fill="#6A57C7" opacity="0.62" />
          <path d="M-17 -14 C-12 -18 -8 -17 -5 -13" stroke="#fff" strokeWidth={4} strokeLinecap="round" fill="none" opacity="0.85" />
          <circle cx="15" cy="-8" r="2.2" fill="#fff" opacity="0.8" />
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
          <path d="M246 244 C210 300 170 350 138 372" stroke="#3F2A26" strokeWidth={13} fill="none" strokeLinecap="round" />
          <path d="M246 244 C210 300 170 350 138 372" stroke={PINK} strokeWidth={8} fill="none" strokeLinecap="round" />
        </>
      )}
      <g transform="translate(124 400) rotate(-6)">
        {inked((pass) => (
          <>
            {/* the carry loop, the lid, the neck, the bottle */}
            <path d="M-12 -52 C-14 -72 14 -72 12 -52 L5 -52 C6 -63 -6 -63 -5 -52Z" fill={PINK} fillRule="evenodd" />
            <rect x="-17" y="-54" width="34" height="16" rx="5" fill={PINK} />
            <rect x="-11" y="-40" width="22" height="10" fill="#C9E9FF" />
            <path d="M-26 -18 C-26 -28 -18 -32 -11 -32 L11 -32 C18 -32 26 -28 26 -18 L26 40 C26 50 18 56 8 56 L-8 56 C-18 56 -26 50 -26 40Z" fill="#C9E9FF" />
            {!pass && (
              <>
                {/* the water inside, a shine down the sunny side, the heart */}
                <path d="M-26 -8 C-14 -12 -6 -4 4 -7 C12 -10 20 -6 26 -8 L26 40 C26 50 18 56 8 56 L-8 56 C-18 56 -26 50 -26 40Z" fill="#7CC8F7" />
                <path d="M-26 -8 L-26 40 C-26 50 -18 56 -8 56 L-2 56 C-12 52 -16 44 -16 34 L-16 -9Z" fill="#5FB0EA" opacity="0.7" />
                <path d="M16 -20 L16 36" {...line(5, '#fff')} opacity="0.75" />
                <path d="M-17 -54 h12 v16 h-7 a5 5 0 0 1 -5 -5Z" fill={PINK_SHADE} opacity="0.7" />
                <path {...line(2.2)} fill="#FF7FB0" d="M-1 34 C-22 22 -20 4 -9 4 C-4 4 -1 8 -1 11 C-1 8 2 4 7 4 C18 4 20 22 -1 34Z" />
              </>
            )}
          </>
        ))}
      </g>
    </g>
  )
}

/** Woolly mittens on a string: for snow, not for the outback. */
export function Mittens() {
  const one = (pass: boolean) => (
    <>
      <ellipse cx="-21" cy="2" rx="9" ry="14" transform="rotate(-28 -21 2)" fill="#8CCFFF" />
      <path d="M-18 24 L-18 -10 C-18 -34 18 -34 18 -10 L18 24Z" fill="#8CCFFF" />
      {!pass && (
        <>
          <path d="M-18 24 L-18 -10 C-18 -22 -10 -28 -2 -28 C-8 -20 -9 -6 -9 24Z" fill="#5FB0EA" opacity="0.65" />
          <path d="M3 -16 V8 M-7 -10 L13 2 M13 -10 L-7 2" {...line(3, '#fff')} />
        </>
      )}
      <rect x="-21" y="20" width="42" height="17" rx="7" fill="#fff" />
      {!pass && <path d="M-10 23 V34 M0 23 V34 M10 23 V34" {...line(2.2, '#C9BDEB')} />}
    </>
  )
  return (
    <g>
      <path d="M40 99 C48 122 76 122 86 99" {...line(3.5, PINK)} />
      <g transform="translate(38 62) rotate(-14)">{inked(one)}</g>
      <g transform="translate(86 62) rotate(14) scale(-1 1)">{inked(one)}</g>
    </g>
  )
}

/** A stripy knitted scarf: for snow, not for the outback. */
export function Scarf() {
  return (
    <g>
      {inked((pass) => (
        <>
          {/* the two tails, then the loop that goes round a neck */}
          <path d="M42 46 L26 100 L48 106 L60 52Z" fill="#FF6B6B" />
          <path d="M64 52 L74 108 L96 102 L82 46Z" fill="#FF6B6B" />
          {!pass && (
            <>
              <path d="M36.5 64 L56.5 69.5 L53.5 82 L32.5 77Z M67 68 L87 63 L90 76 L69.5 81Z" fill="#fff" />
              <path d="M42 46 L26 100 L34 102 L49 48Z M64 52 L74 108 L81 106 L71 50Z" fill="#D9485E" opacity="0.55" />
              <path d="M28 104 L26 114 M36 106 L35 116 M44 108 L44 118 M78 110 L79 120 M86 108 L88 118 M93 105 L96 115" {...line(3, '#D9485E')} />
            </>
          )}
          <path d="M22 36 A38 21 0 1 0 98 36 A38 21 0 1 0 22 36Z M44 34 A16 6 0 1 1 76 34 A16 6 0 1 1 44 34Z" fill="#FF6B6B" fillRule="evenodd" />
          {!pass && (
            <>
              <path d="M22 36 A38 21 0 0 0 60 57 C44 54 34 46 33 34 C33 28 38 23 46 20 C32 22 22 28 22 36Z" fill="#D9485E" opacity="0.55" />
              <path d="M70 42.5 L78 55 L90 50.5 L80 39Z M30 39 L38 51 L49 55.5 L43 41.500Z" fill="#fff" />
              <path d="M52 19 C64 16 80 19 88 25" {...line(4, '#FFA3A3')} />
            </>
          )}
        </>
      ))}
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
