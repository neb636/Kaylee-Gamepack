// What she builds with, drawn by hand: ice blocks, window blocks, pointy tops, the slide and the sled they arrive on.
// She plays with these, so they carry China's brown ink line (the scenery behind them has none). A lit piece glows
// from inside in one of five colours; the halo round it is a soft gradient, never a blur.
import type { CSSProperties } from 'react'
import { INK } from '../../puppets/ink'

export type Kind = 'cube' | 'window' | 'spire' | 'slide'

/** The colours a tap cycles through: pink, lavender, sky, mint, gold. */
export const LIGHTS = ['#FF7FB2', '#B49CFF', '#5FC2FF', '#6FE0BC', '#FFCB45']
const ICE = '#DDF3FF'
const ICE_SHADE = '#BCE2F7'
const ICE_DEEP = '#93CDEE'

const svg: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', overflow: 'visible' }

/** The soft light a lit piece throws on the snow and its neighbours. */
function Halo({ color }: { color: string }) {
  return <div aria-hidden style={{ position: 'absolute', inset: '-45%', borderRadius: '50%', background: `radial-gradient(closest-side, ${color}99 0%, ${color}33 55%, ${color}00 100%)`, pointerEvents: 'none' }} />
}

function Cube({ color, window }: { color?: string; window?: boolean }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <rect x="3" y="3" width="94" height="94" rx="17" fill={ICE} stroke={INK} strokeWidth="5" />
      <path d="M5.5 66 L94.5 66 L94.5 80 C94.5 88 88 94.5 80 94.5 L20 94.5 C12 94.5 5.5 88 5.5 80Z" fill={ICE_SHADE} />
      {color && <rect x="13" y="13" width="74" height="74" rx="13" fill={color} opacity="0.82" />}
      {color && <rect x="26" y="26" width="48" height="48" rx="12" fill="#fff" opacity="0.5" />}
      {window && (
        <>
          <path d="M31 82 L31 50 A19 19 0 0 1 69 50 L69 82Z" fill={color ? '#FFF6CC' : ICE_DEEP} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
          <path d="M50 33 L50 82 M31 58 L69 58" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </>
      )}
      <path d="M17 36 Q17 17 36 17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="80" cy="24" r="3.5" fill="#fff" opacity="0.8" />
      {!window && <path d="M60 70 L72 58 M68 76 L78 66" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.75" />}
    </svg>
  )
}

function Spire({ color }: { color?: string }) {
  const body = 'M50 14 C58 36 84 72 91 90 Q93 96 86 96 L14 96 Q7 96 9 90 C16 72 42 36 50 14Z'
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      {/* a little flag on top */}
      <path d="M50 16 L50 -16" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M52 -15 L78 -6 L52 3Z" fill="#FF4F9A" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
      <path d={body} fill={color ?? '#FFD0E2'} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 14 C58 36 84 72 91 90 Q93 96 86 96 L58 96 C64 70 58 40 50 14Z" fill={color ? '#00000014' : '#F7B3CE'} />
      {color && <path d="M50 34 C54 50 66 72 70 86 L30 86 C34 72 46 50 50 34Z" fill="#fff" opacity="0.5" />}
      <path d="M32 62 Q50 70 68 62 M22 80 Q50 90 78 80" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.85" />
      <path d="M38 50 Q41 38 46 30" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** One piece, filling its box. `light` is an index into LIGHTS, or -1 for plain ice. */
export function IcePiece({ kind, light = -1 }: { kind: Kind; light?: number }) {
  const color = light >= 0 ? LIGHTS[light % LIGHTS.length] : undefined
  return (
    <>
      {color && <Halo color={color} />}
      {kind === 'spire' ? <Spire color={color} /> : kind === 'slide' ? <SlideIcon /> : <Cube color={color} window={kind === 'window'} />}
    </>
  )
}

/** The slide: a step tower beside the castle and a chute curling down to the snow. Drawn 200 x 200 (two blocks each
 *  way); the top of the chute is at (150, 52) and it runs out at (8, 190). */
export const SLIDE_TOP = { x: 150 / 200, y: 52 / 200 }
export const SLIDE_END = { x: 14 / 200, y: 176 / 200 }
export function Slide({ lit }: { lit?: boolean }) {
  return (
    <svg viewBox="0 0 200 200" aria-hidden style={svg}>
      {/* the tower she climbs: two ice steps and a platform */}
      <rect x="128" y="62" width="68" height="135" rx="14" fill={ICE} stroke={INK} strokeWidth="5" />
      <path d="M130.5 150 L193.5 150 L193.5 183 C193.5 190 188 194.5 182 194.5 L142 194.5 C136 194.5 130.5 190 130.5 183Z" fill={ICE_SHADE} />
      <path d="M142 104 L182 104 M142 136 L182 136 M142 168 L182 168" stroke={INK} strokeWidth="4.5" strokeLinecap="round" />
      <path d="M138 84 Q138 72 150 72" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      {/* the chute */}
      <path d="M176 44 L176 70 C120 74 76 110 54 160 C48 174 40 190 26 196 L6 196 Q0 196 2 188 C4 178 12 174 18 166 C40 108 96 52 176 44Z" fill={lit ? '#FFC2DC' : '#CDEBFB'} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M170 54 C104 62 56 110 34 166" fill="none" stroke="#fff" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
      <path d="M176 44 C96 52 40 108 18 166" fill="none" stroke="#FF8FB8" strokeWidth="7" strokeLinecap="round" />
      {/* a flag on the tower */}
      <path d="M186 62 L186 18" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M184 20 L156 30 L184 40Z" fill="#FFC83D" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
    </svg>
  )
}

/** The slide as it rides on the sled: the same drawing, small. */
function SlideIcon() {
  return (
    <div style={{ position: 'absolute', inset: '2%' }}>
      <Slide />
    </div>
  )
}

/** The wooden sled the ice arrives on: its deck is the top edge of the box. */
export function Sled() {
  return (
    <svg viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden style={svg}>
      <path d="M26 20 L26 44 M150 20 L150 44 M274 20 L274 44" stroke={INK} strokeWidth="9" strokeLinecap="round" />
      <path d="M2 30 C2 50 12 52 30 52 L292 52" fill="none" stroke={INK} strokeWidth="12" strokeLinecap="round" />
      <path d="M2 30 C2 50 12 52 30 52 L292 52" fill="none" stroke="#E8504F" strokeWidth="5" strokeLinecap="round" />
      <rect x="8" y="4" width="284" height="20" rx="10" fill="#E0A66E" stroke={INK} strokeWidth="5" />
      <path d="M22 11 L278 11" stroke="#F3C897" strokeWidth="4" strokeLinecap="round" />
    </svg>
  )
}
