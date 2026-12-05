// What she plays with on the Tea Hill, drawn by hand with China's brown ink line: the big tea bush she picks from,
// the bright tip (two leaves and a bud), a big old leaf that stays on the bush, the bamboo picking basket and a puff
// of morning mist. Sizes and the tips' places come from layout.ts, which the game shares.
import { useId, type CSSProperties } from 'react'
import { INK, inkPass, line } from '../../puppets/ink'
import { BUSH_H, BUSH_W, SPRIG_H, SPRIG_W } from './layout'

const DEEP = '#3F9668'
const BUSH_GREEN = '#57AE74'
const BUSH_LIGHT = '#7CCBA2'
const OLD = '#2F7F57'
const TIP = '#C6EC62'
const TIP_LIGHT = '#E6F79A'
const TIP_SHADE = '#9DD34E'
const CANE = '#EBCB86'
const CANE_SHADE = '#D4A95F'
const CANE_LIGHT = '#F8E3AE'

const svgStyle = (style?: CSSProperties): CSSProperties => ({ display: 'block', overflow: 'visible', ...style })

/** A leaf from its foot at 0,0 out along +x: `len` long, `w` half as wide. */
const leafD = (len: number, w: number) => `M0 0 C${len * 0.2} ${-w} ${len * 0.7} ${-w * 0.95} ${len} 0 C${len * 0.7} ${w * 0.95} ${len * 0.2} ${w} 0 0Z`

// The bush: one rounded mound of leaf clumps, its foot at the bottom middle.
const MOUND =
  'M22 206 C2 196 -4 164 12 142 C4 118 20 92 46 90 C50 62 78 44 104 54 C116 28 152 14 180 30 C206 20 240 34 248 62 C276 64 296 90 288 118 C306 140 302 180 280 204Z'
const MOUND_SHADE = 'M288 118 C306 140 302 180 280 204 H150 C200 196 244 168 252 120 C256 98 252 78 244 60 C246 60 247 61 248 62 C276 64 296 90 288 118Z'
/** Lit scallops on top of the clumps: [x, y, radius]. */
const CLUMPS: [number, number, number][] = [[62, 112, 24], [112, 78, 26], [170, 58, 28], [222, 84, 24], [92, 150, 22], [152, 122, 26], [208, 138, 22], [46, 168, 18], [252, 164, 18], [140, 172, 20]]
/** The big dark old leaves poking out of the mound: [x, y, turn, length]. */
const OLD_LEAVES: [number, number, number, number][] = [[20, 132, -160, 40], [286, 126, -18, 42], [118, 44, -112, 34], [236, 50, -58, 36], [66, 190, 168, 34], [240, 190, 14, 36], [176, 156, 62, 30], [100, 120, 200, 28]]

/** A big round tea bush (viewBox BUSH_W x BUSH_H, foot at the bottom middle). Sprigs stand on BUSH_TIPS. */
export function Bush({ style }: { style?: CSSProperties }) {
  const leaves = (pass: boolean) =>
    OLD_LEAVES.slice(0, 6).map(([x, y, rot, len], i) => (
      <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
        <path fill={pass ? undefined : OLD} d={leafD(len, len * 0.3)} />
      </g>
    ))
  return (
    <svg viewBox={`0 0 ${BUSH_W} ${BUSH_H}`} aria-hidden style={svgStyle(style)}>
      <ellipse cx="150" cy="205" rx="150" ry="10" fill="#2F6B4C" opacity="0.22" />
      <g {...inkPass()}>
        {leaves(true)}
        <path d={MOUND} />
      </g>
      {leaves(false)}
      <path fill={BUSH_GREEN} d={MOUND} />
      <path fill={DEEP} opacity="0.75" d={MOUND_SHADE} />
      {CLUMPS.map(([x, y, r], i) => (
        <g key={i}>
          <path fill={BUSH_LIGHT} opacity="0.75" d={`M${x - r} ${y} C${x - r} ${y - r * 1.1} ${x + r} ${y - r * 1.1} ${x + r} ${y} C${x + r * 0.5} ${y - r * 0.45} ${x - r * 0.5} ${y - r * 0.45} ${x - r} ${y}Z`} />
          <path {...line(3)} opacity="0.45" d={`M${x - r * 0.7} ${y + r * 0.55} C${x - r * 0.2} ${y + r * 0.9} ${x + r * 0.4} ${y + r * 0.85} ${x + r * 0.8} ${y + r * 0.4}`} />
        </g>
      ))}
      {/* two old leaves lying on the mound itself, with a midrib */}
      {OLD_LEAVES.slice(6).map(([x, y, rot, len], i) => (
        <g key={i} transform={`translate(${x} ${y}) rotate(${rot})`}>
          <path fill={OLD} stroke={INK} strokeWidth="3.5" strokeLinejoin="round" d={leafD(len, len * 0.32)} />
          <path {...line(2.5)} opacity="0.6" d={`M${len * 0.12} 0 H${len * 0.8}`} />
        </g>
      ))}
    </svg>
  )
}

/** The bright new tip: two leaves and a bud on a short stem (viewBox SPRIG_W x SPRIG_H, the stem's foot at the bottom
 *  middle). `glow` puts a soft light behind it. */
export function Sprig({ style, glow }: { style?: CSSProperties; glow?: boolean }) {
  const id = useId().replace(/:/g, '')
  const parts = (pass: boolean) => (
    <>
      <path fill={pass ? undefined : TIP_SHADE} d="M32 90 C31 78 31 68 32 58 L38 58 C39 68 39 78 38 90Z" />
      <g transform="translate(34 62) rotate(-150)">
        <path fill={pass ? undefined : TIP} d={leafD(36, 12)} />
      </g>
      <g transform="translate(36 62) rotate(-30)">
        <path fill={pass ? undefined : TIP} d={leafD(36, 12)} />
      </g>
      <path fill={pass ? undefined : TIP_LIGHT} d="M35 64 C25 50 27 24 35 6 C43 24 45 50 35 64Z" />
    </>
  )
  return (
    <svg viewBox={`0 0 ${SPRIG_W} ${SPRIG_H}`} aria-hidden style={svgStyle(style)}>
      {glow && (
        <>
          <defs>
            <radialGradient id={id}>
              <stop offset="0.15" stopColor="#FFFBD0" stopOpacity="0.95" />
              <stop offset="1" stopColor="#FFFBD0" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="35" cy="42" r="58" fill={`url(#${id})`} />
        </>
      )}
      <g {...inkPass(3.5)}>{parts(true)}</g>
      {parts(false)}
      {/* a lit edge on each leaf, and the leaves' midribs */}
      <path fill="none" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.6" d="M12 44 C16 42 22 44 26 50 M33 16 C31 26 31 36 32 44" />
      <path {...line(2.2)} opacity="0.5" d="M30 60 L10 48 M40 60 L60 48" />
    </svg>
  )
}

/** One big dark old leaf: it stays on the bush (viewBox 70 x 90, foot at the bottom middle). */
export function BigLeaf({ style }: { style?: CSSProperties }) {
  const d = 'M35 90 C8 66 4 30 35 4 C66 30 62 66 35 90Z'
  return (
    <svg viewBox="0 0 70 90" aria-hidden style={svgStyle(style)}>
      <path fill={OLD} stroke={INK} strokeWidth="5" strokeLinejoin="round" d={d} />
      <path fill={DEEP} d="M35 86 C14 64 10 34 35 10 C24 36 26 62 35 86Z" />
      <path {...line(3)} opacity="0.6" d="M35 84 V22 M35 66 L22 54 M35 52 L48 40 M35 40 L24 30" />
    </svg>
  )
}

// The basket: a round woven tub, wider at the rim. The heap of tips rises behind its front wall.
const TUB = 'M22 64 C22 92 74 100 110 100 C146 100 198 92 198 64 C196 110 186 156 172 180 C160 194 60 194 48 180 C34 156 24 110 22 64Z'
const HEAP: [number, number, number, number][] = [[62, 18, -150, 30], [150, 16, -28, 30], [108, 0, -92, 32], [84, 6, -118, 28], [132, 6, -62, 28], [44, 34, -170, 26], [176, 34, -12, 26], [98, 26, -140, 26], [122, 26, -40, 26], [110, 14, -84, 26], [70, 40, -160, 24], [150, 40, -24, 24]]

/** A round woven bamboo picking basket (viewBox 220 x 200). `fill` 0..1 heaps green tips up inside and over the rim. */
export function Basket({ fill = 0, style }: { fill?: number; style?: CSSProperties }) {
  const k = Math.max(0, Math.min(1, fill))
  const heapY = 104 - k * 78
  return (
    <svg viewBox="0 0 220 200" aria-hidden style={svgStyle(style)}>
      <ellipse cx="110" cy="190" rx="84" ry="9" fill="#2F6B4C" opacity="0.22" />
      {/* the back of the rim and the dark inside */}
      <ellipse cx="110" cy="64" rx="88" ry="34" fill={INK} stroke={INK} strokeWidth="10" />
      <ellipse cx="110" cy="64" rx="88" ry="34" fill={CANE_SHADE} />
      <ellipse cx="110" cy="70" rx="78" ry="26" fill="#A9783F" />
      {/* the heap of tips */}
      {k > 0 && (
        <g transform={`translate(0 ${heapY.toFixed(1)})`}>
          <path fill={TIP_SHADE} stroke={INK} strokeWidth="5" strokeLinejoin="round" d="M30 60 C34 30 70 8 110 8 C150 8 186 30 190 60 C170 84 50 84 30 60Z" />
          {HEAP.map(([x, y, rot, len], i) => (
            <g key={i} transform={`translate(${x} ${y + 22}) rotate(${rot})`}>
              <path fill={i % 3 ? TIP : TIP_LIGHT} stroke={INK} strokeWidth="3" strokeLinejoin="round" d={leafD(len, len * 0.32)} />
            </g>
          ))}
        </g>
      )}
      {/* the front wall, over the heap */}
      <path fill={CANE} stroke={INK} strokeWidth="10" strokeLinejoin="round" d={TUB} />
      <path fill={CANE} d={TUB} />
      <path fill={CANE_SHADE} opacity="0.7" d="M198 64 C196 110 186 156 172 180 C166 188 140 192 110 192 C140 176 160 130 164 92 C182 86 196 76 198 64Z" />
      {/* the weave: bands round it and strips down it */}
      <path {...line(3.5)} opacity="0.55" d="M27 104 C60 126 160 126 193 104 M34 136 C64 156 156 156 186 136 M44 164 C70 180 150 180 176 164" />
      <path {...line(3)} opacity="0.4" d="M58 94 C60 130 66 160 74 186 M92 100 C92 134 96 164 100 190 M128 100 C128 134 124 164 120 190 M162 94 C160 130 154 160 146 186" />
      <path fill="none" stroke={CANE_LIGHT} strokeWidth="5" strokeLinecap="round" opacity="0.8" d="M36 86 C40 112 46 138 54 160" />
      {/* the rim's front edge */}
      <path fill="none" stroke={INK} strokeWidth="15" strokeLinecap="round" d="M22 64 C22 92 74 100 110 100 C146 100 198 92 198 64" />
      <path fill="none" stroke={CANE_LIGHT} strokeWidth="8" strokeLinecap="round" d="M22 64 C22 92 74 100 110 100 C146 100 198 92 198 64" />
    </svg>
  )
}

/** A soft puff of morning mist (viewBox 240 x 140): no outline. */
export function MistPuff({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 240 140" aria-hidden style={svgStyle(style)}>
      <g opacity="0.85">
        <ellipse cx="120" cy="84" rx="112" ry="46" fill="#fff" />
        <ellipse cx="74" cy="62" rx="56" ry="40" fill="#fff" />
        <ellipse cx="146" cy="52" rx="62" ry="44" fill="#fff" />
        <ellipse cx="192" cy="80" rx="42" ry="32" fill="#fff" />
        <path d="M22 96 C60 112 180 114 222 94 C212 122 40 126 22 96Z" fill="#E4F1F3" />
      </g>
    </svg>
  )
}
