// What she plays with in Po Po's farmyard, drawn by hand with China's brown ink line (puppets/ink.ts): the round
// bamboo drying tray on its trestle, the iron wok on its brick stove, one tea leaf (the toss and the wok are full of
// them), the cloth that hides the basket, and the little tea table Nai Nai sits down at.
import type { CSSProperties } from 'react'
import { INK, inkPass, line } from '../../puppets/ink'

const svgStyle = (style?: CSSProperties): CSSProperties => ({ display: 'block', overflow: 'visible', ...style })
const CANE = '#EBCB86'
const CANE_SHADE = '#D4A95F'
const CANE_LIGHT = '#F8E3AE'
const WOOD = '#B98A58'
const WOOD_SHADE = '#946A40'
const IRON = '#5E6373'
const IRON_DARK = '#454A59'
const IRON_LIGHT = '#8A90A2'
const BRICK = '#E59A7C'
const BRICK_SHADE = '#CC7E63'
const BRICK_LIGHT = '#F4B79C'

/** The tray's drawing: 400 x 170. Leaves lie inside the ellipse at TRAY.c with radii TRAY.r (viewBox units). */
export const TRAY = { w: 400, h: 170, c: [200, 78] as const, r: [150, 44] as const }
/** A round woven bamboo drying tray, tipped a little toward us. */
export function Tray({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox={`0 0 ${TRAY.w} ${TRAY.h}`} aria-hidden style={svgStyle(style)}>
      <g {...inkPass()}>
        <ellipse cx="200" cy="92" rx="192" ry="70" />
      </g>
      {/* the side of the rim, then the top of the rim, then the woven floor */}
      <ellipse cx="200" cy="92" rx="192" ry="70" fill={CANE_SHADE} />
      <ellipse cx="200" cy="80" rx="192" ry="66" fill={CANE} />
      <ellipse cx="200" cy="80" rx="174" ry="54" fill={CANE_SHADE} />
      <ellipse cx="200" cy="84" rx="170" ry="50" fill={CANE_LIGHT} />
      <g {...line(2.6)} opacity="0.32">
        {[-120, -80, -40, 0, 40, 80, 120].map((x) => (
          <path key={x} d={`M${200 + x} ${84 - Math.sqrt(1 - (x / 170) ** 2) * 50} L${200 + x * 0.94} ${84 + Math.sqrt(1 - (x / 170) ** 2) * 50}`} />
        ))}
        {[-30, -10, 10, 30].map((y) => (
          <path key={y} d={`M${200 - Math.sqrt(1 - (y / 50) ** 2) * 170} ${84 + y} Q200 ${84 + y + 6} ${200 + Math.sqrt(1 - (y / 50) ** 2) * 170} ${84 + y}`} />
        ))}
      </g>
      <path {...line(4)} opacity="0.55" d="M26 80 C26 44 374 44 374 80" />
      <path fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.5" d="M40 62 C80 34 150 22 220 20" />
    </svg>
  )
}

/** The trestle the tray rests on: two crossed legs (viewBox 300 x 200, the tray sits on its top edge). */
export function Trestle({ style }: { style?: CSSProperties }) {
  const legs = 'M36 0 L64 0 L264 200 L236 200Z M264 0 L236 0 L36 200 L64 200Z'
  return (
    <svg viewBox="0 0 300 200" preserveAspectRatio="none" aria-hidden style={svgStyle(style)}>
      <g {...inkPass()}>
        <path d={legs} />
      </g>
      <path fill={WOOD} d={legs} />
      <path fill={WOOD_SHADE} d="M264 0 L236 0 L36 200 L64 200Z" opacity="0.55" />
      <circle cx="150" cy="100" r="9" fill={WOOD_SHADE} stroke={INK} strokeWidth="4" />
    </svg>
  )
}

/** The wok's drawing: 400 x 330. Leaves lie inside the ellipse at WOK.c with radii WOK.r; the fire's mouth is at WOK.fire. */
export const WOK = { w: 400, h: 330, c: [200, 86] as const, r: [136, 40] as const, fire: [200, 262] as const }
/** A big iron wok set into a brick wood-fire stove. `hot` lights the fire's mouth. */
export function Wok({ style, hot = true }: { style?: CSSProperties; hot?: boolean }) {
  const stove = 'M44 120 C44 108 356 108 356 120 L368 312 C368 322 32 322 32 312Z'
  return (
    <svg viewBox={`0 0 ${WOK.w} ${WOK.h}`} aria-hidden style={svgStyle(style)}>
      <ellipse cx="200" cy="322" rx="190" ry="10" fill="#7A5A3C" opacity="0.22" />
      <g {...inkPass()}>
        <path d={stove} />
      </g>
      <path fill={BRICK} d={stove} />
      <path fill={BRICK_SHADE} d="M270 112 C320 113 356 116 356 120 L368 312 C368 318 330 320 282 321Z" />
      {/* the bricks */}
      <g {...line(3, BRICK_SHADE)}>
        <path d="M40 168 H360 M36 216 H364 M34 264 H366 M110 122 V168 M200 122 V168 M290 122 V168 M70 168 V216 M330 168 V216 M110 216 V264 M290 216 V264 M70 264 V316 M330 264 V316" />
      </g>
      <path fill={BRICK_LIGHT} opacity="0.7" d="M52 126 H104 V160 H50Z M118 126 H192 V160 H118Z" />
      {/* the fire's mouth */}
      <path fill={INK} stroke={INK} strokeWidth="8" strokeLinejoin="round" d="M146 316 V246 C146 210 254 210 254 246 V316Z" />
      <path fill={hot ? '#5A2E22' : '#4A3A36'} d="M146 316 V246 C146 210 254 210 254 246 V316Z" />
      {/* the wok: an iron bowl, its rim, the dark inside */}
      <g {...inkPass(5, IRON_DARK)}>
        <ellipse cx="200" cy="84" rx="188" ry="66" />
        <path d="M2 78 C-14 70 -14 96 4 94Z M398 78 C414 70 414 96 396 94Z" />
      </g>
      <path fill={IRON_DARK} d="M2 78 C-14 70 -14 96 4 94Z M398 78 C414 70 414 96 396 94Z" />
      <ellipse cx="200" cy="84" rx="188" ry="66" fill={IRON_LIGHT} />
      <ellipse cx="200" cy="88" rx="178" ry="58" fill={IRON_DARK} />
      <ellipse cx="200" cy="92" rx="170" ry="52" fill={IRON} />
      <path fill="#fff" opacity="0.16" d="M52 78 C80 50 150 40 230 42 C160 50 100 62 70 96Z" />
      <ellipse cx="200" cy="100" rx="120" ry="30" fill={IRON_DARK} opacity="0.45" />
    </svg>
  )
}

/** One flame in the stove's mouth (viewBox 60 x 80, its foot at the bottom middle). */
export function Flame({ style }: { style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 60 80" aria-hidden style={svgStyle(style)}>
      <path fill="#FF9A3D" d="M30 80 C8 80 2 58 12 42 C16 50 20 50 20 42 C18 26 26 12 36 2 C36 18 50 26 54 46 C58 64 50 80 30 80Z" />
      <path fill="#FFD25A" d="M30 80 C16 80 12 66 18 56 C22 60 26 58 26 52 C28 42 32 36 36 30 C38 42 46 48 46 60 C46 72 40 80 30 80Z" />
      <path fill="#FFF4C2" d="M30 80 C24 80 22 72 26 66 C30 68 32 62 34 58 C38 64 40 68 38 74 C36 78 34 80 30 80Z" />
    </svg>
  )
}

/** One tea leaf, lying flat (viewBox 44 x 20). Its green is the CSS `color` of whatever holds it, so a whole trayful
 *  changes shade at once (softer after a toss, deep green in the wok). */
export function Leaf({ style }: { style?: CSSProperties }) {
  const d = 'M2 10 C10 0 30 -1 42 10 C30 21 10 20 2 10Z'
  return (
    <svg viewBox="0 0 44 20" aria-hidden style={svgStyle(style)}>
      <path d={d} fill="currentColor" stroke={INK} strokeWidth="2.6" strokeLinejoin="round" />
      <path d="M7 10 H36" fill="none" stroke={INK} strokeWidth="1.6" strokeLinecap="round" opacity="0.45" />
      <path d="M10 7 C16 4 24 4 30 6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" opacity="0.5" />
    </svg>
  )
}

/** The blue-and-white cloth that drops over the basket (viewBox 240 x 200: it drapes over a 220 x 200 basket). */
export function Cloth({ style }: { style?: CSSProperties }) {
  const d = 'M22 60 C40 16 200 16 218 60 C226 96 232 136 236 176 C222 186 212 170 198 182 C184 192 172 172 158 184 C144 194 132 174 118 186 C104 194 92 174 78 184 C64 192 52 172 40 182 C28 190 14 184 4 176 C8 136 14 96 22 60Z'
  return (
    <svg viewBox="0 0 240 200" aria-hidden style={svgStyle(style)}>
      <g {...inkPass()}>
        <path d={d} />
      </g>
      <path fill="#A8DCFF" d={d} />
      <path fill="#7FC3F2" d="M150 26 C186 30 210 42 218 60 C226 96 232 136 236 176 C222 186 212 170 198 182 C190 150 180 90 150 26Z" />
      {[[60, 70], [110, 54], [160, 74], [44, 124], [96, 110], [150, 122], [200, 130], [72, 158], [128, 160], [180, 164]].map(([x, y], i) => (
        <g key={i} transform={`translate(${x} ${y})`} fill="#fff" opacity="0.9">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cy="-5" r="3.6" transform={`rotate(${a})`} />
          ))}
          <circle r="2.4" fill="#FFC83D" />
        </g>
      ))}
      <path {...line(3)} opacity="0.4" d="M40 74 C50 110 56 146 58 176 M190 74 C194 110 198 146 200 172" />
    </svg>
  )
}

/** The little tea table in the yard with its two drum stools and a sprig of plum blossom in a jar (viewBox 300 x 190,
 *  its feet at the bottom; the near stool is at the bottom middle). */
export function TeaTable({ style }: { style?: CSSProperties }) {
  const top = 'M34 62 C34 40 266 40 266 62 C266 84 34 84 34 62Z'
  const legs = 'M62 76 L54 160 H72 L80 80Z M238 76 L246 160 H228 L220 80Z'
  const stool = (x: number, y: number, s: number) => `M${x - 34 * s} ${y} C${x - 34 * s} ${y - 12 * s} ${x + 34 * s} ${y - 12 * s} ${x + 34 * s} ${y} C${x + 40 * s} ${y + 22 * s} ${x + 40 * s} ${y + 34 * s} ${x + 32 * s} ${y + 54 * s} C${x + 20 * s} ${y + 62 * s} ${x - 20 * s} ${y + 62 * s} ${x - 32 * s} ${y + 54 * s} C${x - 40 * s} ${y + 34 * s} ${x - 40 * s} ${y + 22 * s} ${x - 34 * s} ${y}Z`
  return (
    <svg viewBox="0 0 300 190" aria-hidden style={svgStyle(style)}>
      <ellipse cx="150" cy="182" rx="130" ry="8" fill="#7A5A3C" opacity="0.2" />
      {/* the far stool, behind the table */}
      <g {...inkPass(4)}>
        <path d={stool(250, 96, 0.8)} />
      </g>
      <path fill="#7FC3F2" d={stool(250, 96, 0.8)} />
      <g {...inkPass()}>
        <path d={legs} />
        <path d={top} />
        <path d="M34 62 C34 84 266 84 266 62 V76 C266 98 34 98 34 76Z" />
      </g>
      <path fill={WOOD_SHADE} d={legs} />
      <path fill={WOOD_SHADE} d="M34 62 C34 84 266 84 266 62 V76 C266 98 34 98 34 76Z" />
      <path fill={WOOD} d={top} />
      <path fill="#D2A774" d="M60 54 C100 46 160 44 210 48 C160 50 110 54 70 62Z" />
      {/* a jar with a sprig of plum blossom */}
      <path {...line(4)} d="M150 44 C148 30 152 18 160 6 M152 26 C144 20 140 14 138 8" />
      <path fill="#FFFDF6" stroke={INK} strokeWidth="4" strokeLinejoin="round" d="M138 62 C132 50 140 42 144 42 H156 C160 42 168 50 162 62 C158 68 142 68 138 62Z" />
      <path fill="none" stroke="#7FC3F2" strokeWidth="3" d="M138 54 C146 58 154 58 162 54" />
      {[[160, 6], [138, 8], [150, 20], [166, 16]].map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="6.5" fill={i % 2 ? '#FFB3D0' : '#FF8FB8'} stroke={INK} strokeWidth="2.5" />
      ))}
      {/* the near stool */}
      <g {...inkPass()}>
        <path d={stool(150, 122, 1)} />
      </g>
      <path fill="#A8DCFF" d={stool(150, 122, 1)} />
      <path fill="#7FC3F2" d="M184 122 C190 144 190 156 182 176 C176 181 166 183 156 184 C170 164 174 144 170 116Z" />
      <path fill="#D6EEFF" d="M116 122 C116 112 184 112 184 122 C184 130 116 130 116 122Z" />
      <path {...line(3)} opacity="0.5" d="M116 122 C116 130 184 130 184 122" />
    </svg>
  )
}
