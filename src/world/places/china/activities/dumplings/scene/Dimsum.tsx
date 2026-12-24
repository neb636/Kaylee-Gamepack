// The five dim sum dishes on the payoff's cart, drawn by hand in the flat look: no outlines, form from a base, a
// shade (right and underneath) and a light tone, one small flat shine and a kawaii face. Each is its real food: har gow
// (the pink shrimp shows through the pleated skin), char siu bao (the bun bursts open over red pork), an egg tart in
// its fluted crust, a sesame ball, and two crossed spring rolls.
import type { CSSProperties, ReactNode } from 'react'
import { EYE, TONGUE } from '../../../puppets/ink'

/** A thin crease, in a darker tone of what it's on. */
const line = (stroke: string, strokeWidth = 4) => ({ fill: 'none', stroke, strokeWidth, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const })

const svg = (viewBox: string, style: CSSProperties | undefined, children: ReactNode) => (
  <svg viewBox={viewBox} aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible', ...style }}>
    {children}
  </svg>
)

/** Happy arc eyes, blush and a little mouth, around (x, y). `open` is a laughing mouth. */
function Face({ x, y, s = 1, open, blush = '#F99AA8', squash = 1 }: { x: number; y: number; s?: number; open?: boolean; blush?: string; squash?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * squash})`}>
      <ellipse cx={-36} cy={9} rx={10} ry={6.5} fill={blush} />
      <ellipse cx={36} cy={9} rx={10} ry={6.5} fill={blush} />
      <path d="M-29 1 q9 -13 18 0 M11 1 q9 -13 18 0" fill="none" stroke={EYE} strokeWidth={5.4} strokeLinecap="round" />
      {open ? (
        <>
          <path d="M-9 4 h18 q1 0 1 2 q-1 13 -10 13 q-9 0 -10 -13 q0 -2 1 -2Z" fill="#8E3B2E" />
          <path d="M-6 15 q6 -6 12 0 q-6 5 -12 0Z" fill={TONGUE} />
        </>
      ) : (
        <path d="M-7 6 q7 9 14 0" fill="none" stroke={EYE} strokeWidth={4.6} strokeLinecap="round" />
      )}
    </g>
  )
}

const Shine = ({ x, y, r = 10, a = -32 }: { x: number; y: number; r?: number; a?: number }) => <ellipse cx={x} cy={y} rx={r} ry={r * 0.55} fill="#fff" opacity={0.9} transform={`rotate(${a} ${x} ${y})`} />

/** Har gow: a shrimp dumpling. The skin is see-through, so the pink shrimp shows inside. */
export function HarGow({ style }: { style?: CSSProperties }) {
  const body = 'M20 124 C10 96 28 66 56 56 C58 38 80 30 94 42 C104 26 128 28 134 46 C148 36 168 46 166 64 C184 78 194 104 182 126 C174 148 140 156 100 156 C60 156 28 148 20 124Z'
  return svg(
    '-6 16 212 150',
    style,
    <>
      <path d={body} fill="#FCD9D1" />
      <path d="M166 64 C184 78 194 104 182 126 C174 148 140 156 100 156 C66 156 38 150 25 134 C64 149 128 150 154 126 C172 110 174 86 166 64Z" fill="#EFB2A9" />
      {/* the shrimp, curled up inside */}
      <path d="M116 66 C148 56 178 82 172 112 C169 130 152 141 134 138 C150 130 155 116 150 104 C144 91 131 86 116 88 C106 85 106 69 116 66Z" fill="#FF9DB2" />
      <path d="M172 112 C169 130 152 141 134 138 C143 133 149 127 151 119 C160 118 166 108 163 90 C170 96 173 104 172 112Z" fill="#F27F9B" />
      <path d="M134 65 L130 85 M151 73 L143 91 M165 89 L151 101 M168 109 L154 112 M158 127 L149 120" {...line('#FFD0D8', 5.5)} />
      {/* the folds on top: a light on each, and the crease running down between them */}
      <path d="M31 104 C30 82 40 67 54 63 C46 76 46 90 47 102 C47 112 32 113 31 104Z M64 58 C66 47 78 42 87 47 C80 56 76 66 75 76 C74 84 63 72 64 58Z M102 48 C108 37 122 38 127 47 C118 53 112 62 109 72 C105 78 98 60 102 48Z" fill="#FFF0EB" />
      <path d="M56.5 54 C46 74 50 94 63 108 C58 90 58 74 56.5 54Z M94.5 40 C80 62 81 86 92 102 C89 82 94 62 94.5 40Z M134.5 44 C118 58 114 78 119 94 C123 76 132 64 134.5 44Z" fill="#DE938B" />
      <Shine x={43} y={82} r={9} a={-60} />
      <Face x={86} y={124} s={0.92} />
    </>,
  )
}

/** Char siu bao: a fluffy steamed bun whose top bursts open in three flaps over its red barbecue pork. */
export function CharSiuBao({ style }: { style?: CSSProperties }) {
  const body = 'M100 24 C150 24 186 66 186 114 C186 150 150 166 100 166 C50 166 14 150 14 114 C14 66 50 24 100 24Z'
  return svg(
    '-6 12 212 162',
    style,
    <>
      <path d={body} fill="#FCE4C4" />
      <path d="M161.8 51 C177 67.5 186 90 186 114 C186 150 150 166 100 166 C68 166 42 160 27 146 C72 160 128 156 150 132 C168 112 170 82 161.8 51Z" fill="#EDC294" />
      <path d="M24 108 C24 82 40 58 64 44 C52 62 44 82 43 106 C42 120 25 122 24 108Z" fill="#FFF6E6" />
      {/* the burst top: glossy pork in the three-pointed gap between the flaps */}
      <path d="M100 22 C108 46 124 64 150 80 C128 91 111 90 100 85 C89 90 72 91 50 80 C76 64 92 46 100 22Z" fill="#D99E68" />
      <path d="M100 30 C105 50 119 66 140 78 C123 83 110 82 100 76 C90 82 77 83 60 78 C81 66 95 50 100 30Z" fill="#C04A35" />
      <path d="M100 30 C105 50 119 66 140 78 C123 83 110 82 100 76 C112 70 108 50 100 30Z" fill="#9C3325" />
      <path d="M95 54 C92 61 87 66 81 71" {...line('#EE8763', 6)} />
      <path d="M53 83 C44 90 41 99 42 110 C47 101 53 93 66 86Z M147 83 C156 90 159 99 158 110 C153 101 147 93 134 86Z" fill="#D99E68" />
      <Shine x={41} y={78} r={11} a={-58} />
      <Face x={100} y={128} />
    </>,
  )
}

/** A closed wavy ring around an ellipse: `n` round scallops, each bulging `amp` outward. */
function scallops(cx: number, cy: number, rx: number, ry: number, n: number, amp: number) {
  const at = (a: number, k = 1) => `${(cx + Math.cos(a) * rx * k).toFixed(1)} ${(cy + Math.sin(a) * ry * k).toFixed(1)}`
  let d = `M${at(0)}`
  for (let i = 0; i < n; i++) {
    const a0 = (i / n) * Math.PI * 2
    const a1 = ((i + 1) / n) * Math.PI * 2
    d += ` Q${at((a0 + a1) / 2, 1 + amp / rx + 0.06)} ${at(a1)}`
  }
  return d + 'Z'
}
const TART_RIM = scallops(100, 62, 88, 36, 14, 8)

/** An egg tart: sunny custard in a fluted pastry cup. */
export function EggTart({ style }: { style?: CSSProperties }) {
  return svg(
    '-6 12 212 152',
    style,
    <>
      {/* the pastry cup, its flutes in light and shade */}
      <path d="M16 64 L42 140 C60 158 140 158 158 140 L184 64Z" fill="#F4AE45" />
      <path d="M21 80 L42 140 C45 143 49 145 53 147 L38 84Z M60 88 L68 151 C74 152 80 153 86 153 L82 90Z" fill="#FFCB74" />
      <path d="M38 84 L53 147 C57 149 62 150 68 151 L60 88Z M82 90 L86 153 C95 154 104 154 113 153 L117 90Z M140 88 L132 151 C143 149 152 146 158 140 L179 78Z" fill="#DE8C2B" />
      <path d="M149 87 L143 148 C149 146 154 144 158 140 L160 134 L174 82Z" fill="#C97722" />
      <path d="M17 68 L23 86 C52 106 148 106 177 86 L183 68Z" fill="#C97722" />
      <path d={TART_RIM} fill="#E8A03A" transform="translate(0 5)" />
      <path d={TART_RIM} fill="#FFCF7A" />
      <ellipse cx={100} cy={62} rx={70} ry={27} fill="#DE8C2B" />
      <ellipse cx={100} cy={64} rx={67} ry={25} fill="#FFE04A" />
      <path d="M150 47.3 C172 58 172 72 150 80.7 C122 91.5 76 92 48 79.8 C92 86 146 78 150 47.300Z" fill="#F7C22F" />
      <path d="M42 66 C42 52 62 46 88 44 C74 50 62 56 58 66 C54 73 42 74 42 66Z" fill="#FFF08F" />
      <Shine x={130} y={48} r={11} a={10} />
      <Face x={100} y={66} s={0.8} squash={0.86} blush="#FF9F9A" />
    </>,
  )
}

// Seeds on the sesame ball: a sunflower spiral, leaving the face clear.
const SEEDS = Array.from({ length: 46 }, (_, i) => {
  const r = 76 * Math.sqrt((i + 0.6) / 46)
  const a = i * 2.39996
  return { x: 100 + Math.cos(a) * r, y: 100 + Math.sin(a) * r, rot: (i * 67) % 180, shaded: Math.hypot(Math.cos(a) * r + 20, Math.sin(a) * r + 20) > 76 }
}).filter((s) => !(s.x > 52 && s.x < 148 && s.y > 92 && s.y < 140))

/** A sesame ball: fried golden and covered in white sesame seeds. */
export function SesameBall({ style }: { style?: CSSProperties }) {
  return svg(
    '8 8 184 184',
    style,
    <>
      <circle cx={100} cy={100} r={84} fill="#F5B047" />
      <path d="M159.4 40.6 A84 84 0 0 1 40.6 159.4 C84 176 126 168 148 142 C170 116 172 76 159.4 40.6Z" fill="#DE8C2B" />
      <path d="M26 98 C26 62 52 34 86 27 C64 44 50 68 47 98 C45 114 27 114 26 98Z" fill="#FFCB74" />
      {SEEDS.map((s, i) => (
        <g key={i} transform={`translate(${s.x} ${s.y})`}>
          <ellipse rx={6.4} ry={3.6} fill={s.shaded ? '#B96A1B' : '#DE8C2B'} transform={`translate(1.4 2) rotate(${s.rot})`} />
          <ellipse rx={6.4} ry={3.4} fill={s.shaded ? '#F6DDAE' : '#FFF8E4'} transform={`rotate(${s.rot})`} />
        </g>
      ))}
      <Face x={100} y={112} s={1.12} blush="#FF8F8A" />
    </>,
  )
}

const ROLL = 'M-82 -26 H72 C86 -26 94 -14 94 0 C94 14 86 26 72 26 H-82 C-92 26 -98 14 -98 0 C-98 -14 -92 -26 -82 -26Z'

/** One spring roll, lying along x around (0,0): 190 long, 52 thick, its rolled-up end on the left. `under`: it has the
 *  other roll's shade across its middle. */
function Roll({ face, s = 0.72, under }: { face: number; s?: number; under?: boolean }) {
  return (
    <g>
      <path d={ROLL} fill="#F5B341" />
      <path d="M-86 26 H72 C86 26 94 14 94 0 C94 -10 90 -18 84 -22 C84 -4 76 11 58 12 H-86Z" fill="#DE8C2B" />
      <path d="M-30 -20 H58 C66 -20 66 -11 58 -11 H-30 C-34 -11 -34 -20 -30 -20Z" fill="#FFD283" />
      {/* the wrapper's last fold, and the rolled-up end */}
      <path d="M-54 -26 C-40 -10 -40 10 -52 26 H-46 C-32 10 -32 -10 -47 -26Z" fill="#CC7A22" />
      <ellipse cx={-80} cy={0} rx={17} ry={26} fill="#CC7A22" />
      <ellipse cx={-83} cy={0} rx={15} ry={26} fill="#FFDD9A" />
      <path d="M-84 -15 C-74 -13 -73 12 -84 14 C-92 13 -92 -4 -85 -5 C-81 -4 -81 3 -84 4" {...line('#CC7A22', 3.6)} />
      {under && <path d="M-16 -26 H27 L43 26 H0Z" fill="#CC7A22" />}
      <Face x={face} y={1} s={s} blush="#FF9D96" />
    </g>
  )
}

/** Spring rolls: two crispy golden rolls, crossed. */
export function SpringRolls({ style }: { style?: CSSProperties }) {
  return svg(
    '0 4 220 188',
    style,
    <>
      <g transform="translate(110 98) rotate(-36)">
        <Roll face={57} s={0.6} under />
      </g>
      <g transform="translate(110 98) rotate(36)">
        <Roll face={8} />
      </g>
    </>,
  )
}
