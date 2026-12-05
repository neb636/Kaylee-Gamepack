// What she builds with, drawn by hand: ice blocks, window and door blocks, pointy tops, a star and the sled they arrive on.
// She plays with these, so they carry China's brown ink line (the scenery behind them has none). A lit piece glows
// from inside in one of five colours; the halo round it is a soft gradient, never a blur.
import type { CSSProperties } from 'react'
import { INK } from '../../puppets/ink'

export type Kind = 'cube' | 'window' | 'gate' | 'spire' | 'star'
/** Tops finish a tower: nothing stacks on them (a block dropped there slips in underneath). */
export const isTop = (k: Kind) => k === 'spire' || k === 'star'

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

function Cube({ color, window, gate }: { color?: string; window?: boolean; gate?: boolean }) {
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
      {gate && (
        <>
          {/* the castle's door: a pink arch with two leaves and gold knobs */}
          <path d="M24 94.5 L24 52 A26 26 0 0 1 76 52 L76 94.5Z" fill={color ? '#FFF6CC' : '#FF9CC4'} stroke={INK} strokeWidth="4.5" strokeLinejoin="round" />
          <path d="M50 27 L50 94" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M32 52 A18 18 0 0 1 44 36" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
          <circle cx="43" cy="66" r="4" fill="#FFC83D" stroke={INK} strokeWidth="2.5" />
          <circle cx="57" cy="66" r="4" fill="#FFC83D" stroke={INK} strokeWidth="2.5" />
        </>
      )}
      <path d="M17 36 Q17 17 36 17" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" />
      <circle cx="80" cy="24" r="3.5" fill="#fff" opacity="0.8" />
      {!window && !gate && <path d="M60 70 L72 58 M68 76 L78 66" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.75" />}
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

/** The star for the very top: a gold star on a little ice stand. */
function Star({ color }: { color?: string }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={svg}>
      <path d="M36 96 L40 70 L60 70 L64 96Z" fill={ICE} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 2 L61 27 L88 30 L68 49 L74 76 L50 62 L26 76 L32 49 L12 30 L39 27Z" fill={color ?? '#FFD54A'} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M50 2 L61 27 L88 30 L68 49 L74 76 L50 62Z" fill={color ? '#00000014' : '#F5B62E'} />
      {color && <circle cx="50" cy="42" r="15" fill="#fff" opacity="0.55" />}
      <path d="M33 36 Q36 30 43 28" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** One piece, filling its box. `light` is an index into LIGHTS, or -1 for plain ice. */
export function IcePiece({ kind, light = -1 }: { kind: Kind; light?: number }) {
  const color = light >= 0 ? LIGHTS[light % LIGHTS.length] : undefined
  return (
    <>
      {color && <Halo color={color} />}
      {kind === 'spire' ? <Spire color={color} /> : kind === 'star' ? <Star color={color} /> : <Cube color={color} window={kind === 'window'} gate={kind === 'gate'} />}
    </>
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
