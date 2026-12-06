// The scribe's room, drawn by hand (no generated pictures, docs/art.md): a warm sandstone wall in the morning, a
// painted frieze of lotus flowers along the top, a band of the Nile painted low on the wall, two papyrus columns at the
// edges and a beam of sunlight from the top left with dust drifting in it. Straight-on, eye level: the table she plays
// on is in front of it all (props.tsx). Scenery has the game shelf's flat look: no outlines, a base, a shade and a light
// tone, lit from the top left. Nothing here is tapped: the things on the table are.
import { motion } from 'motion/react'
import { useId, type CSSProperties } from 'react'
import { useLandscape } from '../../../../../sdk'
import { Table } from './props'

const layer: CSSProperties = { position: 'absolute', display: 'block', pointerEvents: 'none' }

/** The sandstone blocks, in courses, each a little lighter at its top edge. A pattern in screen pixels, so the blocks
 *  stay the same size whatever the screen's shape. */
function Blocks() {
  const id = useId().replace(/:/g, '')
  return (
    <svg aria-hidden style={{ ...layer, inset: 0, width: '100%', height: '100%' }}>
      <defs>
        <pattern id={id} width="168" height="124" patternUnits="userSpaceOnUse">
          <path d="M0 61 H168 M0 123 H168 M60 0 V61 M144 62 V123 M24 62 V123" stroke="#E4A592" strokeWidth="2" opacity="0.6" />
          <path d="M2 64 H22 M26 64 H142 M146 64 H166 M2 2 H58 M62 2 H166" stroke="#FFE6DC" strokeWidth="2.5" opacity="0.7" />
          <rect x="84" y="18" width="26" height="4" rx="2" fill="#EDB09C" opacity="0.5" />
          <rect x="40" y="90" width="18" height="3.5" rx="1.75" fill="#EDB09C" opacity="0.5" />
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  )
}

// The frieze along the top of the wall: a row of painted blocks, then open lotus flowers and buds on a cream band. One
// long drawing at the band's own height, cut off wherever the screen ends.
const FRIEZE_W = 2400
function Frieze() {
  const lotus = (x: number) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path d="M0 58 V40" stroke="#5CC6A6" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 50 C-8 50 -14 46 -16 40 C-8 40 -3 44 0 50Z M0 50 C8 50 14 46 16 40 C8 40 3 44 0 50Z" fill="#73CF86" />
      <path d="M0 40 C-10 38 -17 30 -18 18 C-10 22 -4 28 0 40Z" fill="#FF8FB8" />
      <path d="M0 40 C10 38 17 30 18 18 C10 22 4 28 0 40Z" fill="#E7699C" />
      <path d="M0 40 C-6 32 -6 20 0 12 C6 20 6 32 0 40Z" fill="#FFC4DA" />
    </g>
  )
  const bud = (x: number) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path d="M0 58 V36" stroke="#5CC6A6" strokeWidth="3" strokeLinecap="round" />
      <path d="M0 38 C-7 34 -8 26 0 18 C8 26 7 34 0 38Z" fill="#B9A6F5" />
      <path d="M0 38 C4 34 6 28 3 21 C7 26 7 34 0 38Z" fill="#937EE0" />
    </g>
  )
  const blocks = ['#FF8FB8', '#B9A6F5', '#8FE3C8', '#FFC83D']
  return (
    <svg viewBox={`0 0 ${FRIEZE_W} 76`} preserveAspectRatio="xMinYMin slice" aria-hidden style={{ ...layer, left: 0, top: 0, width: '100%', height: 'max(9cqmin, 54px)' }}>
      <rect width={FRIEZE_W} height="76" fill="#FFF3DC" />
      {Array.from({ length: FRIEZE_W / 24 }, (_, i) => (
        <rect key={i} x={i * 24 + 2} y="2" width="20" height="10" rx="2" fill={blocks[i % 4]} />
      ))}
      <rect y="14" width={FRIEZE_W} height="3" fill="#FFC83D" />
      {Array.from({ length: FRIEZE_W / 64 }, (_, i) => (i % 2 ? bud(i * 64 + 32) : lotus(i * 64 + 32)))}
      {Array.from({ length: FRIEZE_W / 32 }, (_, i) => (
        <circle key={i} cx={i * 32 + 16} cy="66" r="3" fill="#EBA123" />
      ))}
      <rect y="70" width={FRIEZE_W} height="6" fill="#E9C08A" />
    </svg>
  )
}

// Low on the wall: the Nile painted in a band, with blue zigzag water, papyrus and little fish. Mostly behind the table.
const DADO_W = 2400
function Dado() {
  const papyrus = (x: number) => (
    <g key={x} transform={`translate(${x} 0)`}>
      <path d="M0 60 V34" stroke="#7CC79A" strokeWidth="3" strokeLinecap="round" />
      {/* the papyrus head: a fan of fine green rays */}
      <path d="M0 34 L-12 23 C-8 17 8 17 12 23 Z" fill="#A6DDB4" />
      <path d="M0 34 L-6 18 M0 34 L0 17 M0 34 L6 18" stroke="#D2F2DA" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M0 34 L5 18 C8 19 10 21 12 23 Z" fill="#7CC79A" opacity="0.5" />
    </g>
  )
  const fish = (x: number, y: number) => (
    <g key={`f${x}`} transform={`translate(${x} ${y})`}>
      <path d="M-12 0 C-6 -7 6 -7 10 0 C6 7 -6 7 -12 0Z M10 0 L18 -6 L18 6Z" fill="#FF9C57" />
      <circle cx="-6" cy="-1" r="1.6" fill="#6B432E" />
    </g>
  )
  return (
    <svg viewBox={`0 0 ${DADO_W} 100`} preserveAspectRatio="xMinYMax slice" aria-hidden style={{ ...layer, left: 0, bottom: 0, width: '100%', height: '30cqh' }}>
      <rect y="0" width={DADO_W} height="5" fill="#E9A890" />
      <rect y="5" width={DADO_W} height="95" fill="#FBDCCB" />
      {Array.from({ length: DADO_W / 90 }, (_, i) => papyrus(i * 90 + 30))}
      <rect y="52" width={DADO_W} height="48" fill="#9FC6F0" />
      <path d={`M0 64 ${Array.from({ length: DADO_W / 20 }, () => `l10 -6 l10 6`).join(' ')}`} stroke="#E4F2FF" strokeWidth="3" fill="none" strokeLinejoin="round" />
      <path d={`M0 84 ${Array.from({ length: DADO_W / 20 }, () => `l10 -6 l10 6`).join(' ')}`} stroke="#C9E2FA" strokeWidth="3" fill="none" strokeLinejoin="round" />
      {Array.from({ length: DADO_W / 180 }, (_, i) => fish(i * 180 + 90, 74))}
    </svg>
  )
}

/** A column made like a bundle of papyrus stems: ribbed shaft, painted bands, and a closed-bud capital at the top.
 *  `right` is the right-hand one (the light still comes from the left). */
function Column({ right }: { right?: boolean }) {
  const landscape = useLandscape()
  const w = landscape ? 'clamp(44px, 8cqw, 120px)' : 'clamp(36px, 8cqw, 96px)'
  return (
    <div aria-hidden style={{ ...layer, top: 0, bottom: 0, [right ? 'right' : 'left']: `calc(${w} * -0.22)`, width: w }}>
      {/* the shaft: stems as stripes, lit left, shaded right; stretched to any height */}
      <div style={{ position: 'absolute', left: '8%', right: '8%', top: `calc(${w} * 1.3)`, bottom: 0 }}>
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ ...layer, inset: 0, width: '100%', height: '100%' }}>
          <rect width="100" height="100" fill="#FBE6C2" />
          <rect x="0" width="22" height="100" fill="#FFF3DC" />
          <rect x="70" width="30" height="100" fill="#EBC895" />
          <path d="M22 0 V100 M46 0 V100 M70 0 V100" stroke="#E3BB7A" strokeWidth="2.5" vectorEffect="non-scaling-stroke" />
        </svg>
      </div>
      {/* the bands under the capital, then the capital, then the block on top */}
      <svg viewBox="0 0 100 140" style={{ ...layer, left: 0, top: 0, width: '100%', height: 'auto', overflow: 'visible' }}>
        <rect x="8" y="104" width="84" height="8" fill="#FF8FB8" />
        <rect x="8" y="112" width="84" height="6" fill="#FFF3DC" />
        <rect x="8" y="118" width="84" height="8" fill="#B9A6F5" />
        <rect x="8" y="126" width="84" height="6" fill="#FFF3DC" />
        <rect x="8" y="132" width="84" height="8" fill="#FFC83D" />
        <rect x="70" y="104" width="22" height="36" fill="#4B3A8C" opacity="0.12" />
        {/* the closed papyrus bud: wide at the bottom, gathered at the top */}
        <path d="M4 104 C-6 76 8 40 26 24 H74 C92 40 106 76 96 104Z" fill="#8FE3C8" />
        <path d="M74 24 C92 40 106 76 96 104 H66 C76 80 76 48 64 24Z" fill="#5CC6A6" />
        <path d="M26 24 C16 36 8 56 8 74 C16 56 26 40 38 30Z" fill="#C7F3E4" />
        {/* painted leaves on the bud */}
        <path d="M30 104 C26 84 30 64 40 50 C46 66 46 86 40 104Z M60 104 C56 86 56 66 62 50 C70 64 74 84 70 104Z" fill="#FF8FB8" />
        <path d="M50 104 C46 82 46 62 50 44 C54 62 54 82 50 104Z" fill="#FFC4DA" />
        <rect x="20" y="10" width="60" height="16" rx="2" fill="#FBE6C2" />
        <rect x="62" y="10" width="18" height="16" fill="#EBC895" />
        <rect x="14" y="0" width="72" height="11" rx="2" fill="#FFF3DC" />
      </svg>
    </div>
  )
}

/** A soft beam of morning light from the top left, with a few specks of dust turning slowly in it. */
function Sunbeam() {
  const motes = [
    { x: 18, y: 30, s: 0.9, d: 9 },
    { x: 26, y: 46, s: 0.6, d: 12 },
    { x: 34, y: 38, s: 1.1, d: 10 },
    { x: 22, y: 60, s: 0.7, d: 14 },
    { x: 40, y: 56, s: 0.8, d: 11 },
    { x: 30, y: 22, s: 0.5, d: 13 },
  ]
  return (
    <div aria-hidden style={{ ...layer, inset: 0, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: '-10cqw', top: '-30cqh', width: '46cqw', height: '170cqh', transform: 'rotate(-28deg)', transformOrigin: '0 0', background: 'linear-gradient(90deg, rgba(255,250,230,0) 0%, rgba(255,250,230,0.38) 30%, rgba(255,250,230,0.38) 64%, rgba(255,250,230,0) 100%)' }} />
      {motes.map((m, i) => (
        <motion.div
          key={i}
          animate={{ x: ['0cqmin', '2.4cqmin', '-1.2cqmin', '0cqmin'], y: ['0cqmin', '-3cqmin', '-1cqmin', '0cqmin'], opacity: [0.2, 0.9, 0.5, 0.2] }}
          transition={{ duration: m.d, repeat: Infinity, ease: 'easeInOut' }}
          style={{ position: 'absolute', left: `${m.x}cqw`, top: `${m.y}cqh`, width: `${m.s}cqmin`, height: `${m.s}cqmin`, borderRadius: '50%', background: '#FFFBEA', willChange: 'transform, opacity' }}
        />
      ))}
    </div>
  )
}

/** Fills its parent. `table` draws the table across the bottom too (the story, which has no play layer). */
export function ScribeRoom({ table }: { table?: boolean }) {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: 'linear-gradient(#FBD3C2 0%, #F8C8B4 60%, #F2BBA5 100%)', pointerEvents: 'none' }}>
      <Blocks />
      <Dado />
      <Frieze />
      <Sunbeam />
      <Column />
      <Column right />
      {table && (
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '13cqh' }}>
          <Table />
        </div>
      )}
    </div>
  )
}
