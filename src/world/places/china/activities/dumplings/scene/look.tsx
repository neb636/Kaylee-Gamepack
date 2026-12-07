// The Dumpling House's look, shared by its four drawn scenes (the Bund, the old town, Chef Fu's kitchen, the dining
// room). Everything is drawn by hand in code (docs/art.md): no generated pictures.
//
// Shanghai at dusk: a banded sunset sky, lit windows and red lanterns glowing gold against cool lilac shadows. Scenery
// is flat with no outlines (src/world/shelf/STYLE.md): each thing a base, a shade and a light tone, light from the top
// left, far things paler. What she plays with, and the friends, carry China's brown ink line (../../STYLE.md).
//
// A scene is drawn for the screen it is on: its short side is 1000 units (`sceneBox`), and it is laid out from the same
// numbers as the play layer in front of it, so nothing is cropped or stretched on any iPad, iPhone or Mac.
import type { CSSProperties, ReactNode } from 'react'

/** A base, its shade (away from the light) and its light. */
export type Tone = readonly [base: string, shade: string, light: string]

// The dusk sky, top to horizon, as flat bands.
export const SKY = ['#7F6FD0', '#A183DC', '#D58FD0', '#F79BB4', '#FFB48C', '#FFD27A'] as const
export const SUN: Tone = ['#FFE27A', '#FFC94D', '#FFF4C2']
export const CLOUD: Tone = ['#FFE4EE', '#F6B9D5', '#FFF6FA']

// Old Shanghai's houses.
export const ROOF: Tone = ['#5661A8', '#414A8A', '#7C88D0'] // slate-blue tiles
export const RED: Tone = ['#DE4B45', '#B5332F', '#F47566'] // painted wood: columns, doors, lattice
export const PLASTER: Tone = ['#FFF1DC', '#F0D3AE', '#FFFAF0']
export const WOOD: Tone = ['#C98E5C', '#A1683F', '#E6B682']
export const DARKWOOD: Tone = ['#8A5636', '#6A3E26', '#A9714A']
export const GOLD: Tone = ['#FFC83D', '#E39F22', '#FFE48F']
export const JADE: Tone = ['#7CCBA2', '#54A981', '#AEE6C8']
export const STONE: Tone = ['#FBE9D2', '#E5C7A2', '#FFF8EC']
export const PINK: Tone = ['#FF9EC4', '#F272A6', '#FFD3E4']
export const LILAC: Tone = ['#C9B3F0', '#A68FE0', '#E6DAFB']
export const BAMBOO: Tone = ['#F1C98C', '#DDA962', '#FBE3B6'] // steamer baskets

// Water, leaves, blossom.
export const POND: Tone = ['#4FB9D8', '#3797BD', '#96DFEE']
export const RIVER: Tone = ['#7377D6', '#5C5EC2', '#9C9FEA']
export const LEAF: Tone = ['#5DBE7A', '#3E9C61', '#97DDA0']
export const BLOSSOM: Tone = ['#FF9EC4', '#F47BAA', '#FFD4E5']

// Light: windows and doorways lit for the evening, a lantern's body and its glow.
export const GLOW = '#FFD98C'
export const GLOW_IN = '#FFF1C4'
export const LANTERN: Tone = ['#E8504F', '#C2373C', '#FF8273']

/** A small seeded random (0..1), so tiles, windows and stars stay put between draws. */
export const rand = (i: number, k = 1) => {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453
  return v - Math.floor(v)
}

export interface Box {
  /** The scene's size in scene units: its short side is 1000. */
  W: number
  H: number
  wide: boolean
  /** Scene units per CSS pixel. */
  px: number
}

/** The scene's box for a measured full-screen element (null until it is measured). */
export function sceneBox(width: number, height: number): Box | null {
  if (!width || !height) return null
  const px = 1000 / Math.min(width, height)
  return { W: width * px, H: height * px, wide: width >= height, px }
}

export const FILL: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block', pointerEvents: 'none' }

/** A full-box drawing in scene units. */
export function SceneSvg({ b, children, style }: { b: Box; children: ReactNode; style?: CSSProperties }) {
  return (
    <svg aria-hidden viewBox={`0 0 ${b.W} ${b.H}`} preserveAspectRatio="none" style={{ ...FILL, ...style }}>
      {children}
    </svg>
  )
}

/** A red paper lantern, drawn around (0,0) = the top of its string; the body is about 100 wide and hangs `drop` below. */
export function PaperLantern({ drop = 40, s = 1, lit = true }: { drop?: number; s?: number; lit?: boolean }) {
  return (
    <g transform={`scale(${s})`}>
      {lit && <ellipse cx={0} cy={drop + 62} rx={76} ry={80} fill={GLOW_IN} opacity={0.14} />}
      {lit && <ellipse cx={0} cy={drop + 62} rx={66} ry={70} fill={GLOW_IN} opacity={0.12} />}
      <path d={`M0 0 V${drop}`} stroke={DARKWOOD[1]} strokeWidth={4} />
      <rect x={-20} y={drop} width={40} height={14} rx={5} fill={GOLD[0]} />
      <rect x={-20} y={drop + 9} width={40} height={5} rx={2} fill={GOLD[1]} />
      <path d={`M0 ${drop + 12} C46 ${drop + 12} 56 ${drop + 44} 56 ${drop + 62} C56 ${drop + 80} 46 ${drop + 112} 0 ${drop + 112} C-46 ${drop + 112} -56 ${drop + 80} -56 ${drop + 62} C-56 ${drop + 44} -46 ${drop + 12} 0 ${drop + 12}Z`} fill={LANTERN[0]} />
      <path d={`M0 ${drop + 12} C46 ${drop + 12} 56 ${drop + 44} 56 ${drop + 62} C56 ${drop + 80} 46 ${drop + 112} 0 ${drop + 112} C28 ${drop + 96} 34 ${drop + 34} 0 ${drop + 12}Z`} fill={LANTERN[1]} />
      {lit && <ellipse cx={-6} cy={drop + 62} rx={24} ry={38} fill={GLOW} opacity={0.55} />}
      <path d={`M0 ${drop + 14} C-24 ${drop + 34} -24 ${drop + 92} 0 ${drop + 110} M0 ${drop + 14} C24 ${drop + 34} 24 ${drop + 92} 0 ${drop + 110}`} fill="none" stroke={LANTERN[1]} strokeWidth={3.5} opacity={0.8} />
      <path d={`M-40 ${drop + 42} C-44 ${drop + 54} -44 ${drop + 70} -40 ${drop + 82}`} fill="none" stroke={LANTERN[2]} strokeWidth={7} strokeLinecap="round" />
      <rect x={-20} y={drop + 108} width={40} height={13} rx={5} fill={GOLD[0]} />
      <rect x={-20} y={drop + 116} width={40} height={5} rx={2} fill={GOLD[1]} />
      <path d={`M-9 ${drop + 121} V${drop + 150} M0 ${drop + 121} V${drop + 158} M9 ${drop + 121} V${drop + 150}`} stroke={GOLD[0]} strokeWidth={5} strokeLinecap="round" />
    </g>
  )
}
