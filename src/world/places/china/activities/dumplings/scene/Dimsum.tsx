// The five dim sum dishes on the payoff's cart, drawn by hand in China's sticker look (../../../STYLE.md): the warm
// brown ink line, flat fills, one shade band, one small flat shine and a kawaii face. Each is its real food: har gow
// (the pink shrimp shows through the pleated skin), char siu bao (the bun bursts open over red pork), an egg tart in
// its fluted crust, a sesame ball, and two crossed spring rolls.
import type { CSSProperties, ReactNode } from 'react'
import { BLUSH, EYE, INK, TONGUE } from '../../../puppets/ink'

const S = { stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const thin = { fill: 'none', stroke: INK, strokeWidth: 3.6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }

const svg = (viewBox: string, style: CSSProperties | undefined, children: ReactNode) => (
  <svg viewBox={viewBox} aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible', ...style }}>
    {children}
  </svg>
)

/** Happy arc eyes, blush and a little mouth, around (x, y). `open` is a laughing mouth. */
function Face({ x, y, s = 1, open, blush = BLUSH, squash = 1 }: { x: number; y: number; s?: number; open?: boolean; blush?: string; squash?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s} ${s * squash})`}>
      <ellipse cx={-36} cy={9} rx={10} ry={6.5} fill={blush} />
      <ellipse cx={36} cy={9} rx={10} ry={6.5} fill={blush} />
      <path d="M-29 1 q9 -13 18 0 M11 1 q9 -13 18 0" fill="none" stroke={EYE} strokeWidth={5.4} strokeLinecap="round" />
      {open ? (
        <>
          <path d="M-8 5 h16 q0 13 -8 13 q-8 0 -8 -13Z" fill={EYE} stroke={EYE} strokeWidth={2.5} strokeLinejoin="round" />
          <path d="M-4 14 q4 -4 8 0 q-4 5 -8 0Z" fill={TONGUE} />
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
      <path d={body} fill="#FBE4DD" {...S} />
      <path d="M21 126 C40 141 70 146 100 146 C132 146 164 141 181 127 C174 148 140 156 100 156 C60 156 28 148 21 126Z" fill="#F4C9C2" />
      {/* the shrimp, curled up inside */}
      <path d="M116 66 C148 56 178 82 172 112 C169 130 152 141 134 138 C150 130 155 116 150 104 C144 91 131 86 116 88Z" fill="#FF9DB2" />
      <path d="M134 63 L130 87 M151 71 L143 93 M165 87 L150 101 M170 108 L153 112 M160 128 L148 120" fill="none" stroke="#FFD0D8" strokeWidth={5.5} strokeLinecap="round" />
      {/* the pleats, from each fold on top */}
      <path d="M57 57 C52 74 54 90 61 104" {...thin} />
      <path d="M94 43 C85 62 85 82 91 98" {...thin} />
      <path d="M134 47 C124 60 119 74 120 88" {...thin} />
      <path d={body} fill="none" {...S} />
      <Shine x={40} y={86} />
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
      <path d={body} fill="#FCEBD2" {...S} />
      <path d="M15 124 C34 146 66 154 100 154 C134 154 166 146 185 124 C180 152 148 166 100 166 C52 166 20 152 15 124Z" fill="#F3D5B0" />
      {/* the burst top: glossy pork in the three-pointed gap between the flaps */}
      <path d="M100 27 C104 48 118 66 140 80 C122 84 110 82 100 76 C90 82 78 84 60 80 C82 66 96 48 100 27Z" fill="#B8432F" {...S} strokeWidth={5} />
      <path d="M97 46 C94 56 88 64 80 71" fill="none" stroke="#E57A56" strokeWidth={6} strokeLinecap="round" />
      <circle cx={109} cy={64} r={4.5} fill="#8E2F22" />
      <circle cx={121} cy={75} r={3.5} fill="#8E2F22" />
      <path d="M60 80 C50 88 46 98 46 108" {...thin} />
      <path d="M140 80 C150 88 154 98 154 108" {...thin} />
      <Shine x={40} y={86} r={11} />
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
      <path d="M16 64 L42 140 C60 158 140 158 158 140 L184 64Z" fill="#F4AE45" {...S} />
      <path d="M33 114 L42 140 C60 158 140 158 158 140 L167 114 C150 132 50 132 33 114Z" fill="#E3912C" />
      <path d="M46 100 L58 146 M72 106 L79 153 M100 108 L100 155 M128 106 L121 153 M154 100 L142 146" {...thin} />
      <path d={TART_RIM} fill="#FAC766" {...S} />
      <ellipse cx={100} cy={62} rx={66} ry={25} fill="#FFE04A" {...S} strokeWidth={5} />
      <path d="M36 68 C52 84 78 88 100 88 C122 88 148 84 164 68 C156 80 130 84 100 84 C70 84 44 80 36 68Z" fill="#F6C02C" />
      <Shine x={140} y={50} r={12} a={14} />
      <Face x={100} y={64} s={0.8} squash={0.86} blush="#FF9FA8" />
    </>,
  )
}

// Seeds on the sesame ball: a sunflower spiral, leaving the face clear.
const SEEDS = Array.from({ length: 46 }, (_, i) => {
  const r = 76 * Math.sqrt((i + 0.6) / 46)
  const a = i * 2.39996
  return { x: 100 + Math.cos(a) * r, y: 100 + Math.sin(a) * r, rot: (i * 67) % 180 }
}).filter((s) => !(s.x > 52 && s.x < 148 && s.y > 92 && s.y < 140))

/** A sesame ball: fried golden and covered in white sesame seeds. */
export function SesameBall({ style }: { style?: CSSProperties }) {
  return svg(
    '8 8 184 184',
    style,
    <>
      <circle cx={100} cy={100} r={84} fill="#F3AB3C" {...S} />
      <path d="M176 64 C196 104 180 160 132 178 C84 194 42 172 24 136 C52 166 100 174 136 154 C170 134 184 100 176 64Z" fill="#E08E26" />
      {SEEDS.map((s, i) => (
        <ellipse key={i} cx={s.x} cy={s.y} rx={6.4} ry={3.4} fill="#FFF6DC" transform={`rotate(${s.rot} ${s.x} ${s.y})`} />
      ))}
      <Face x={100} y={112} s={1.12} blush="#FF9D96" />
    </>,
  )
}

/** One spring roll, lying along x around (0,0): 190 long, 52 thick, its rolled-up end on the left. */
function Roll({ face, s = 0.72 }: { face: number; s?: number }) {
  return (
    <g>
      <path d="M-82 -26 H72 C86 -26 94 -14 94 0 C94 14 86 26 72 26 H-82 C-92 26 -98 14 -98 0 C-98 -14 -92 -26 -82 -26Z" fill="#F5B341" {...S} />
      <path d="M-82 26 H72 C84 26 92 17 94 4 C86 13 76 15 66 15 H-80Z" fill="#E0952A" />
      {/* the wrapper's last fold, and the rolled-up end */}
      <path d="M-52 -26 C-42 -10 -42 10 -50 26" {...thin} />
      <ellipse cx={-82} cy={0} rx={15} ry={26} fill="#FCD98C" {...S} strokeWidth={5} />
      <path d="M-86 -12 C-76 -8 -76 8 -86 12" {...thin} strokeWidth={3} />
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
        <Roll face={56} s={0.6} />
      </g>
      <g transform="translate(110 98) rotate(36)">
        <Roll face={8} />
      </g>
    </>,
  )
}
