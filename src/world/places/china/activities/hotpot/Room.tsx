// Nai Nai's dining room in Chongqing, drawn by hand (no generated pictures, docs/art.md): a warm wall, a round window
// on the city at night, paper lanterns, and the round table with its turning tray and the pot with two soups.
// One camera (layout.ts): she sits at the table and looks across it, so the table top, the tray, the pot's rim and the
// plates are all circles at the same tilt, and the friends face her from the far side.
// The room (wall, window, table) has the flat look with no outlines; what she plays with (the pot, plates, lanterns,
// the jug) carries China's brown ink line. Everything here is placed from the game's own numbers (Geo).
import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { INK } from '../../puppets/ink'
import { K, type Geo } from './layout'

const fill: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', overflow: 'visible', pointerEvents: 'none' }

/** The wall behind everything: it fills the whole screen, under the top bar too. */
export function Wall() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, background: '#FFD9C4' }}>
      {/* soft wide stripes, like painted boards */}
      <div style={{ position: 'absolute', inset: 0, background: 'repeating-linear-gradient(90deg, #FFD9C4 0 9%, #FFD0B8 9% 9.6%, #FFD9C4 9.6% 18%, #FFE1CF 18% 18.5%)' }} />
      {/* a darker band along the top, where the lanterns hang from */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 'calc(var(--top-clear) * 0.45)', background: '#F2B79C' }} />
    </div>
  )
}

/** The round window: Chongqing at night, hills stacked with lit windows, the river and the moon. `children` ride in it. */
export function Window({ g }: { g: Geo }) {
  const f = g.friends[2]
  const r = g.fH * 0.6
  const cy = f.top + g.fH * 0.36
  return (
    <div aria-hidden style={{ position: 'absolute', left: g.cx - r, top: cy - r, width: r * 2, height: r * 2, pointerEvents: 'none' }}>
      <svg viewBox="-110 -110 220 220" style={fill}>
        <defs>
          <clipPath id="hotpot-window">
            <circle r="92" />
          </clipPath>
        </defs>
        <circle r="108" fill="#B8703F" />
        <circle r="100" fill="#D9925A" />
        <g clipPath="url(#hotpot-window)">
          <rect x="-100" y="-100" width="200" height="200" fill="#4B3F8F" />
          <rect x="-100" y="-100" width="200" height="60" fill="#3A2F78" />
          <rect x="-100" y="-12" width="200" height="40" fill="#6A5BB8" />
          {/* the moon and a few stars */}
          <circle cx="52" cy="-58" r="17" fill="#FFF3C8" />
          <circle cx="47" cy="-62" r="13" fill="#FFF9DF" />
          {[[-60, -70, 2.4], [-24, -52, 1.8], [8, -78, 2.2], [-80, -36, 1.6], [76, -22, 1.8], [22, -40, 1.5]].map(([x, y, s], i) => (
            <circle key={i} cx={x} cy={y} r={s} fill="#FFF6CC" />
          ))}
          {/* far hills, then the near hill of houses */}
          <path d="M-100 20 C-70 -22 -40 -30 -10 -6 C10 -34 50 -40 100 -4 L100 60 L-100 60Z" fill="#5A4AA6" />
          <path d="M-100 40 C-74 4 -44 -6 -20 18 C6 -14 44 -18 100 22 L100 70 L-100 70Z" fill="#7462C4" />
          {[[-78, 18, 14, 26], [-58, 6, 16, 40], [-36, 14, 14, 30], [10, 0, 16, 44], [32, -8, 18, 54], [56, 4, 16, 42], [78, 16, 16, 30]].map(([x, y, w, h], i) => (
            <g key={i}>
              <rect x={x - w / 2} y={y} width={w} height={h} rx="3" fill={i % 2 ? '#8E7BD6' : '#9C8AE0'} />
              {Array.from({ length: Math.floor(h / 12) }, (_, k) => (
                <rect key={k} x={x - 3} y={y + 5 + k * 11} width="6" height="5" rx="1.5" fill="#FFE08A" />
              ))}
            </g>
          ))}
          {/* the river, with the lights in it */}
          <rect x="-100" y="52" width="200" height="60" fill="#3F4FA8" />
          {[[-70, 62, 16], [-30, 70, 12], [14, 60, 18], [50, 72, 12], [74, 62, 10], [-8, 82, 14]].map(([x, y, w], i) => (
            <rect key={i} x={x} y={y} width={w} height="3" rx="1.5" fill={i % 2 ? '#FFE08A' : '#FF9CC4'} opacity="0.85" />
          ))}
          {/* the cable the little car rides on */}
          <path d="M-100 -22 Q0 -4 100 -30" fill="none" stroke="#2E2560" strokeWidth="2" />
        </g>
        {/* the lattice */}
        <path d="M0 -92 L0 92 M-92 0 L92 0" stroke="#D9925A" strokeWidth="7" />
        <circle r="96" fill="none" stroke="#B8703F" strokeWidth="5" />
      </svg>
    </div>
  )
}

/** The little cable car that crosses the window. */
export function CableCar() {
  return (
    <svg viewBox="0 0 60 60" aria-hidden style={fill}>
      <path d="M30 4 L30 20" stroke="#2E2560" strokeWidth="4" strokeLinecap="round" />
      <rect x="8" y="20" width="44" height="32" rx="10" fill="#FF8FB8" stroke={INK} strokeWidth="4" />
      <rect x="14" y="27" width="13" height="12" rx="3" fill="#FFE08A" />
      <rect x="33" y="27" width="13" height="12" rx="3" fill="#FFE08A" />
    </svg>
  )
}

/** A red paper lantern on its string. `lit` glows gold from inside (the payoff). */
export function Lantern({ lit }: { lit?: boolean }) {
  return (
    <svg viewBox="0 0 100 190" aria-hidden style={fill}>
      <path d="M50 0 L50 40" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <rect x="34" y="36" width="32" height="12" rx="5" fill="#FFC83D" stroke={INK} strokeWidth="5" />
      <ellipse cx="50" cy="92" rx="42" ry="48" fill={lit ? '#FF7A6A' : '#E8504F'} stroke={INK} strokeWidth="5" />
      <path d="M12 104 C18 128 34 138 50 138 C66 138 82 128 88 104 C78 122 64 128 50 128 C36 128 22 122 12 104Z" fill="#C93A3F" opacity={lit ? 0.5 : 1} />
      {lit && <ellipse cx="50" cy="92" rx="24" ry="32" fill="#FFE08A" opacity="0.85" />}
      <path d="M50 46 L50 138 M30 52 C22 76 22 108 30 132 M70 52 C78 76 78 108 70 132" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" opacity="0.6" />
      <path d="M22 72 C24 62 30 56 36 54" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.7" />
      <rect x="36" y="136" width="28" height="11" rx="5" fill="#FFC83D" stroke={INK} strokeWidth="5" />
      <path d="M42 148 L42 180 M50 148 L50 186 M58 148 L58 180" stroke="#FFC83D" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** The round table and the turning tray on it. Flat, no outline: it is furniture, not a toy. */
export function TableTop({ g }: { g: Geo }) {
  const t = g.table
  const edge = Math.max(8, g.rx * 0.07)
  const e = (cx: number, cy: number, rx: number, ry: number, color: string) => <div style={{ position: 'absolute', left: cx - rx, top: cy - ry, width: rx * 2, height: ry * 2, borderRadius: '50%', background: color }} />
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* the floor behind the table's sides */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: g.tableY + (g.H - g.tableY) * 0.3, bottom: 0, background: '#E7B093' }} />
      {/* its shadow on the floor and its thick near edge (both only show where the table ends on screen) */}
      {e(g.cx, t.cy + edge * 3.2, t.rx * 0.98, t.ry, 'rgba(150,80,50,0.22)')}
      {e(g.cx, t.cy + edge * 1.6, t.rx, t.ry, '#B8743F')}
      {e(g.cx, t.cy, t.rx, t.ry, '#D9925A')}
      {e(g.cx, t.cy + edge * 0.5, t.rx - edge, t.ry - edge * 0.5, '#F6C795')}
      {/* the tray: its thick edge, then its top */}
      {e(g.cx, g.tray.cy + edge, g.tray.rx, g.tray.ry, '#D9A066')}
      {e(g.cx, g.tray.cy, g.tray.rx, g.tray.ry, '#FCE3BF')}
      {e(g.cx, g.tray.cy, g.tray.rx * 0.93, g.tray.ry * 0.93, '#FFEBCD')}
    </div>
  )
}

/** The soups' colours as they are made: plain water, then three steps to red, three to gold. */
const RED = ['#CFEAF7', '#FFB8A0', '#F5826A', '#E8504F']
const GOLD = ['#CFEAF7', '#F6EFCB', '#FCE9AE', '#FFE39A']

/**
 * The hotpot: a brass pot with a wall down the middle (a yuanyang pot), on a little table stove with a knob.
 * Drawn in units where the rim is 100 wide each way; the box it fills is 2.6 rims wide and 1.5 tall with the rim's
 * middle at (50%, 40%). `red` and `gold` (0-3) are how far each soup has come; `lit` shows the flame.
 */
export function Pot({ red, gold, lit }: { red: number; gold: number; lit: boolean }) {
  const ry = 100 * K
  const sy = 92 * K
  // The wall between the soups: an S from the back of the rim to the front.
  const wall = `M0 ${-sy} C${34} ${-sy * 0.45} ${-34} ${sy * 0.45} 0 ${sy}`
  return (
    <svg viewBox="-130 -60 260 150" aria-hidden style={fill}>
      {/* the stove */}
      <rect x="-78" y="52" width="156" height="34" rx="14" fill="#D9CCFF" stroke={INK} strokeWidth="5" />
      <path d="M-75.500 72 L75.500 72 C75.500 79 70 83.500 64 83.500 L-64 83.500 C-70 83.500 -75.500 79 -75.500 72Z" fill="#B9A6F5" />
      {/* the handles */}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * 98} 6 C${s * 124} 2 ${s * 126} 30 ${s * 100} 28`} fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" />
      ))}
      {[-1, 1].map((s) => (
        <path key={s} d={`M${s * 98} 6 C${s * 124} 2 ${s * 126} 30 ${s * 100} 28`} fill="none" stroke="#F2B25C" strokeWidth="6" strokeLinecap="round" />
      ))}
      {/* the bowl of the pot */}
      <path d={`M-104 0 C-104 40 -72 58 0 58 C72 58 104 40 104 0Z`} fill="#F2B25C" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M-98 22 C-84 46 -44 55.500 0 55.500 C44 55.500 84 46 98 22 C80 40 44 46 0 46 C-44 46 -80 40 -98 22Z" fill="#DE9440" />
      <path d="M-84 16 C-80 30 -66 38 -52 42" fill="none" stroke="#FFE3A8" strokeWidth="6" strokeLinecap="round" />
      {lit &&
        [-58, -38, 38, 58].map((x, i) => (
          <g key={x} className="hotpot-flame" style={{ animationDelay: `${i * -0.13}s` }}>
            <path d={`M${x - 8} 60 C${x - 9} 52 ${x - 2} 48 ${x} 40 C${x + 2} 48 ${x + 9} 52 ${x + 8} 60Z`} fill="#8CCFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
            <path d={`M${x - 3.500} 60 C${x - 4} 55 ${x} 48 ${x} 50 C${x} 53 ${x + 4} 55 ${x + 3.500} 60Z`} fill="#FFF6CC" />
          </g>
        ))}
      {/* the rim and the two soups */}
      <ellipse rx="104" ry={ry * 1.04} fill="#FFD795" stroke={INK} strokeWidth="5" />
      <ellipse rx="92" ry={sy} fill={GOLD[gold]} />
      <path d={`M0 ${-sy} A92 ${sy} 0 0 0 0 ${sy} C-34 ${sy * 0.45} 34 ${-sy * 0.45} 0 ${-sy}Z`} fill={RED[red]} />
      {/* what floats in each soup once it is made */}
      {red >= 2 &&
        [[-62, -6], [-40, 14], [-30, -18], [-74, 10], [-50, -24]].slice(0, red === 3 ? 5 : 2).map(([x, y], i) => (
          <ellipse key={i} cx={x} cy={y} rx="7" ry="3" fill="#B8262E" transform={`rotate(${i * 50 - 30} ${x} ${y})`} />
        ))}
      {red === 3 && [[-20, 4], [-56, 22], [-80, -4]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r="2.600" fill="#FFC83D" />)}
      {gold >= 2 &&
        [[60, 4], [36, -16], [44, 18], [76, -8]].slice(0, gold === 3 ? 4 : 2).map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="3.4" fill={i % 2 ? '#C9483F' : '#7CCBA2'} />
        ))}
      <ellipse rx="92" ry={sy} fill="none" stroke={INK} strokeWidth="4" />
      <path d={wall} fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
      <path d={wall} fill="none" stroke="#FFD795" strokeWidth="5" strokeLinecap="round" />
      {/* the knob (the button over it is the game's) */}
      <circle cx="0" cy="69" r="11" fill="#FFC83D" stroke={INK} strokeWidth="4.500" />
      <path d="M0 61 L0 69" stroke={INK} strokeWidth="4" strokeLinecap="round" transform={lit ? 'rotate(70 0 69)' : undefined} />
    </svg>
  )
}

/** A plate, seen at the table's tilt (the food on it is the game's). */
export function Plate({ color = '#FFF7F0', band = '#FF8FB8' }: { color?: string; band?: string }) {
  return (
    <svg viewBox="0 0 100 60" aria-hidden style={fill}>
      <ellipse cx="50" cy="36" rx="46" ry="20" fill="#E9D7C4" stroke={INK} strokeWidth="4" />
      <ellipse cx="50" cy="32" rx="46" ry="20" fill={color} stroke={INK} strokeWidth="4" />
      <ellipse cx="50" cy="32" rx="36" ry="14" fill="none" stroke={band} strokeWidth="3" />
    </svg>
  )
}

/** The jug of sour plum juice and its cup. */
export function Jug() {
  return (
    <svg viewBox="0 0 100 120" aria-hidden style={fill}>
      <path d="M72 46 C96 44 96 84 72 82" fill="none" stroke={INK} strokeWidth="14" strokeLinecap="round" />
      <path d="M72 46 C96 44 96 84 72 82" fill="none" stroke="#DDF3FF" strokeWidth="5" strokeLinecap="round" />
      <path d="M22 22 L74 22 C80 50 82 84 74 108 C60 116 36 116 24 108 C16 84 16 50 22 22Z" fill="#EAF7FF" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M21 52 L77 52 C79 74 78 92 73 106 C60 113 36 113 25 106 C20 92 19 74 21 52Z" fill="#9C4A6E" />
      <path d="M21 52 L77 52 L77.500 62 L20.500 62Z" fill="#B9648A" />
      <path d="M22 22 C14 14 14 8 22 8 L74 8 L74 22Z" fill="#EAF7FF" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d="M30 34 C28 50 28 70 30 84" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

/** A little cup of plum juice. */
export function Cup() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={fill}>
      <path d="M14 26 L86 26 C86 60 74 88 50 88 C26 88 14 60 14 26Z" fill="#FFF7F0" stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <ellipse cx="50" cy="26" rx="36" ry="12" fill="#9C4A6E" stroke={INK} strokeWidth="6" />
      <path d="M22 50 C26 70 36 82 50 84 C64 82 74 70 78 50 C70 66 60 72 50 72 C40 72 30 66 22 50Z" fill="#F4DCCB" />
      <path d="M24 40 L76 40" stroke="#FF8FB8" strokeWidth="5" strokeLinecap="round" />
    </svg>
  )
}

/** The empty bowls beside a friend: one more each time a wish comes true. */
export function Bowls({ n }: { n: number }) {
  return (
    <svg viewBox="0 0 100 100" aria-hidden style={fill}>
      {Array.from({ length: n }, (_, i) => {
        const y = 78 - i * 15
        return (
          <g key={i}>
            <path d={`M12 ${y - 8} C12 ${y + 14} 30 ${y + 20} 50 ${y + 20} C70 ${y + 20} 88 ${y + 14} 88 ${y - 8}Z`} fill="#FFF7F0" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
            <path d={`M20 ${y + 6} C30 ${y + 16} 70 ${y + 16} 80 ${y + 6}`} fill="none" stroke="#FF8FB8" strokeWidth="4" strokeLinecap="round" />
            <ellipse cx="50" cy={y - 8} rx="38" ry="9" fill="#F4DCCB" stroke={INK} strokeWidth="5" />
          </g>
        )
      })}
    </svg>
  )
}

/** A puff of fire from a friend who ate something spicy: a flame that leaps up off the top of their head, tip on top (it never covers the face). */
export function FirePuff({ size }: { size: number }) {
  return (
    <motion.div
      aria-hidden
      initial={{ scale: 0.2, opacity: 0, y: 0 }}
      animate={{ scale: [0.2, 1.1, 1.2], opacity: [0, 1, 0], y: [0, -size * 0.12, -size * 0.3] }}
      transition={{ duration: 1, times: [0, 0.35, 1], ease: 'easeOut' }}
      style={{ position: 'absolute', left: -size / 2, top: -size * 0.85, width: size, height: size, transformOrigin: '50% 90%', pointerEvents: 'none', willChange: 'transform, opacity' }}
    >
      <svg viewBox="0 0 100 100" style={fill}>
        <path d="M50 6 C66 20 92 44 84 72 C80 88 64 96 50 96 C36 96 20 88 16 72 C8 44 34 20 50 6Z" fill="#FF8A3D" stroke={INK} strokeWidth="5" strokeLinejoin="round" />
        <path d="M50 30 C60 40 74 54 70 72 C68 84 58 90 50 90 C42 90 32 84 30 72 C26 54 40 40 50 30Z" fill="#FFC83D" />
        <path d="M50 52 C56 58 62 66 60 76 C58 84 54 86 50 86 C46 86 42 84 40 76 C38 66 44 58 50 52Z" fill="#FFF6CC" />
      </svg>
    </motion.div>
  )
}

/** Bubbles and steam over the soup. `big` is a rolling boil. Fills a box the size of the soup. */
export function Bubbles({ big }: { big: boolean }) {
  const n = big ? 14 : 7
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {Array.from({ length: n }, (_, i) => {
        const left = 10 + ((i * 37) % 80)
        const top = 22 + ((i * 23) % 56)
        const s = (big ? 9 : 6) + ((i * 5) % 6)
        return (
          <motion.div
            key={`${big}-${i}`}
            animate={{ scale: [0.2, 1, 1.25], opacity: [0, 0.95, 0] }}
            transition={{ repeat: Infinity, duration: big ? 0.55 + (i % 3) * 0.15 : 1.5 + (i % 4) * 0.4, delay: (i % 5) * 0.21, ease: 'easeOut' }}
            style={{ position: 'absolute', left: `${left}%`, top: `${top}%`, width: `${s}%`, aspectRatio: `1 / ${K + 0.25}`, borderRadius: '50%', background: '#ffffffb0', border: '2px solid #fffffff0', willChange: 'transform, opacity' }}
          />
        )
      })}
      {[0, 1, 2, 3].map((i) => (
        <motion.div
          key={`s${big}-${i}`}
          animate={{ y: ['0%', big ? '-190%' : '-130%'], x: ['0%', i % 2 ? '14%' : '-14%'], opacity: [0, big ? 0.8 : 0.45, 0], scale: [0.6, big ? 2 : 1.5] }}
          transition={{ repeat: Infinity, duration: big ? 1.3 : 2.8, delay: i * (big ? 0.3 : 0.7), ease: 'easeOut' }}
          style={{ position: 'absolute', left: `${14 + i * 21}%`, top: '-10%', width: '22%', aspectRatio: '1', borderRadius: '50%', background: 'radial-gradient(closest-side, #ffffffd9, #ffffff00)', willChange: 'transform, opacity' }}
        />
      ))}
    </div>
  )
}

export const ROOM_CSS = `
@keyframes hotpot-flame { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(0.72); } }
.hotpot-flame { transform-box: fill-box; transform-origin: 50% 100%; animation: hotpot-flame 0.42s ease-in-out infinite; }
`
