// The Olive Grove's two backdrops, drawn by hand in code (docs/art.md: no generated pictures in this level): the grove
// in Puglia (red soil, trulli, a dry stone wall) and the inside of the olive mill. Both are scenery, so they are in the
// game shelf's flat look (src/world/shelf/STYLE.md): no outlines, a base, a shade and a light tone, far things paler.
// The sun stands on the right of the grove, so shade falls on the left.
//
// Each is drawn for the scene's picture box (bits.tsx `Scene`): 1500 x 1000 on a wide screen, 1000 x 1500 on a tall
// one, with the ground line where the level's layout numbers expect it.
import { memo, type ReactNode } from 'react'
import { C, Cloud } from '../pizzeria/scenes/stage'
import { seeded } from './tree'

const f = (n: number) => +n.toFixed(1)

export type Backdrop = 'grove' | 'mill'

/** Where things are in each picture (units of its own box). */
const GROVE = {
  land: { W: 1500, H: 1000, horizon: 645, sun: [1341, 163] as const, trulli: [0.8, 0.9] as const, wall: [0.55, 1.02] as const },
  tall: { W: 1000, H: 1500, horizon: 1080, sun: [884, 153] as const, trulli: [0.2, 0.74] as const, wall: [-0.02, 0.5] as const },
}
const MILL = {
  land: { W: 1500, H: 1000, floor: 755, window: [1200, 330] as const, niche: [150, 330] as const, herbs: [330, 760] },
  tall: { W: 1000, H: 1500, floor: 1110, window: [230, 400] as const, niche: [790, 430] as const, herbs: [560, 880] },
}

const SOIL = '#E08F6B'
const SOIL_DEEP = '#CE7150'
const SOIL_PATCH = '#C4654A'

/** A trullo, Puglia's round stone house with a cone roof. Its door stands at (0, 0). */
function Trullo({ x, y, s = 1, door = true }: { x: number; y: number; s?: number; door?: boolean }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      {/* the whitewashed wall */}
      <rect x="-62" y="-70" width="124" height="72" fill="#FFF7F0" />
      <rect x="-62" y="-70" width="34" height="72" fill="#EFDCCD" />
      {/* the stone cone, lit from the right */}
      <path d="M-74-66L0-196L74-66Z" fill="#C9C3DE" />
      <path d="M-74-66L0-196L-10-66Z" fill="#A9A2C8" />
      <path d="M-55-98H55L49-109H-49ZM-34-136H34L28-147H-28Z" fill="#E4E0F2" opacity="0.8" />
      <path d="M-17-166L0-196L17-166Z" fill="#FFF7F0" />
      <circle cx="0" cy="-200" r="9" fill="#FFF7F0" />
      {door ? <path d="M-15 2V-30A15 15 0 0 1 15-30V2Z" fill="#C98A62" /> : <rect x="-10" y="-46" width="20" height="20" rx="4" fill="#B98A70" />}
    </g>
  )
}

/** A far olive tree: a silver-green puff on a short trunk. */
function FarTree({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <path d="M-5 0C-3-12-8-20-6-30H6C8-20 3-12 5 0Z" fill="#B49A86" />
      <ellipse cx="-4" cy="-40" rx="34" ry="24" fill="#86B592" />
      <ellipse cx="4" cy="-44" rx="30" ry="20" fill="#A8CFA6" />
      <ellipse cx="12" cy="-50" rx="14" ry="8" fill="#CBE6C4" opacity="0.8" />
    </g>
  )
}

function Cypress({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <path d="M0 0C-16-10-16-70 0-112C16-70 16-10 0 0Z" fill="#4FA98A" />
      <path d="M0 0C-16-10-16-70 0-112C-4-70-4-20 0 0Z" fill="#3A8C73" />
    </g>
  )
}

/** A tuft of grass on the soil, around (0, 0). */
function Tuft({ x, y, s = 1, flower }: { x: number; y: number; s?: number; flower?: string }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      <path d="M-34 0Q-40-24-22-22Q-18-44 0-36Q16-46 20-22Q40-26 34 0Z" fill="#8DBD72" />
      <path d="M-14 0Q-18-20-4-22Q6-30 12-16Q24-16 18 0Z" fill="#B4D98F" />
      {flower && (
        <g transform="translate(26 -28)">
          {[0, 72, 144, 216, 288].map((a) => (
            <circle key={a} cx="0" cy="-6" r="4.6" fill={flower} transform={`rotate(${a})`} />
          ))}
          <circle r="3.4" fill="#FFE27A" />
        </g>
      )}
    </g>
  )
}

const GroveArt = memo(function GroveArt({ tall }: { tall: boolean }) {
  const { W, H, horizon: hz, sun, trulli, wall } = tall ? GROVE.tall : GROVE.land
  const rnd = seeded(tall ? 5 : 3)
  const patches = Array.from({ length: 16 }, () => ({ x: rnd() * W, y: hz + 40 + rnd() * (H - hz - 60), rx: 50 + rnd() * 90, o: 0.16 + rnd() * 0.2 }))
  const pebbles = Array.from({ length: 22 }, () => ({ x: rnd() * W, y: hz + 30 + rnd() * (H - hz - 50), r: 4 + rnd() * 6 }))
  const stones: ReactNode[] = []
  for (let x = wall[0] * W, i = 0; x < wall[1] * W; x += 37, i++) {
    stones.push(<rect key={`a${i}`} x={f(x)} y={hz - 24} width="32" height="11" rx="5" fill={i % 3 ? '#FBF1DD' : '#E6D2B0'} />)
    stones.push(<rect key={`b${i}`} x={f(x + 18)} y={hz - 11} width="32" height="11" rx="5" fill={i % 4 === 1 ? '#E6D2B0' : '#FBF1DD'} />)
  }
  const tufts: [number, number, number, string?][] = tall
    ? [[0.07, hz + 50, 0.8], [0.9, hz + 90, 0.9, '#FF8FB8'], [0.5, hz + 26, 0.6], [0.06, H - 60, 1.3, '#FFFFFF'], [0.93, H - 150, 1.2], [0.3, H - 30, 1], [0.7, hz + 36, 0.6, '#FF8FB8']]
    : [[0.04, hz + 30, 0.7], [0.15, hz + 14, 0.55], [0.41, hz + 20, 0.6, '#FF8FB8'], [0.6, hz + 16, 0.55], [0.9, hz + 50, 0.8], [0.975, hz + 120, 1, '#FFFFFF'], [0.045, H - 70, 1.3, '#FF8FB8'], [0.67, H - 26, 1], [0.94, H - 60, 1.3], [0.3, H - 18, 0.9]]
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <linearGradient id="olive-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.sky} />
          <stop offset="0.82" stopColor={C.skyLow} />
          <stop offset="1" stopColor={C.haze} />
        </linearGradient>
        <radialGradient id="olive-sun">
          <stop offset="0.3" stopColor="#FFF3B8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF3B8" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="olive-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={SOIL} />
          <stop offset="1" stopColor={SOIL_DEEP} />
        </linearGradient>
      </defs>
      <rect width={W} height={hz + 4} fill="url(#olive-sky)" />

      {/* the sun (bits.tsx `SunButton` lies over it): a warm glow, short rays and the disc */}
      <g transform={`translate(${sun[0]} ${sun[1]})`}>
        <circle r="190" fill="url(#olive-sun)" />
        {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => (
          <rect key={a} x="-7" y="-112" width="14" height="30" rx="7" fill="#FFD75E" transform={`rotate(${a})`} />
        ))}
        <circle r="66" fill="#FFD75E" />
        <circle cx="-12" cy="-14" r="44" fill="#FFE889" />
      </g>
      <Cloud x={W * 0.17} y={H * (tall ? 0.1 : 0.15)} s={tall ? 1.5 : 1.7} />
      <Cloud x={W * (tall ? 0.62 : 0.5)} y={H * (tall ? 0.2 : 0.3)} s={1.05} opacity={0.9} />
      <Cloud x={W * (tall ? 0.22 : 0.74)} y={H * (tall ? 0.36 : 0.11)} s={0.8} opacity={0.8} />

      {/* far hills in the haze, then the green of the far groves */}
      <path d={`M0 ${hz - 78}C${W * 0.14} ${hz - 122} ${W * 0.3} ${hz - 64} ${W * 0.46} ${hz - 92}S${W * 0.82} ${hz - 140} ${W} ${hz - 84}V${hz}H0Z`} fill="#C9CCF0" />
      <path d={`M0 ${hz - 44}C${W * 0.2} ${hz - 78} ${W * 0.38} ${hz - 40} ${W * 0.56} ${hz - 60}S${W * 0.86} ${hz - 76} ${W} ${hz - 48}V${hz}H0Z`} fill="#B5DCC6" />
      <rect y={hz - 30} width={W} height="34" fill="#C7E3A6" />
      <path d={`M0 ${hz - 30}H${W}V${hz - 22}H0Z`} fill="#D9EEBC" />
      {(tall ? [0.44, 0.56, 0.9, 0.99] : [0.02, 0.13, 0.24, 0.36, 0.47, 0.66]).map((x, i) => (
        <FarTree key={i} x={W * x} y={hz - 8 - (i % 2) * 8} s={i % 2 ? 0.8 : 1.1} />
      ))}
      {(tall ? [0.05, 0.085, 0.66] : [0.06, 0.09, 0.7, 0.725, 0.985]).map((x, i) => (
        <Cypress key={i} x={W * x} y={hz - 16} s={i % 2 ? 0.8 : 1.05} />
      ))}

      {/* the trulli and the dry stone wall */}
      <Trullo x={W * trulli[0] - 96} y={hz - 14} s={0.62} door={false} />
      <Trullo x={W * trulli[0] + 92} y={hz - 14} s={0.66} door={false} />
      <Trullo x={W * trulli[0]} y={hz - 8} s={0.88} />
      {tall && <Trullo x={W * trulli[1]} y={hz - 12} s={0.6} />}
      <rect x={wall[0] * W} y={hz - 26} width={(wall[1] - wall[0]) * W} height="30" rx="6" fill="#EFDFC2" />
      {stones}

      {/* the red soil of Puglia */}
      <path d={`M0 ${hz}Q${W * 0.25} ${hz - 7} ${W * 0.5} ${hz}T${W} ${hz}V${H}H0Z`} fill="url(#olive-soil)" />
      <path d={`M0 ${hz}Q${W * 0.25} ${hz - 7} ${W * 0.5} ${hz}T${W} ${hz}V${hz + 12}Q${W * 0.75} ${hz + 6} ${W * 0.5} ${hz + 12}T0 ${hz + 12}Z`} fill="#EDA683" opacity="0.8" />
      {patches.map((p, i) => (
        <ellipse key={i} cx={f(p.x)} cy={f(p.y)} rx={f(p.rx)} ry={f(p.rx * 0.11)} fill={SOIL_PATCH} opacity={f(p.o)} />
      ))}
      {pebbles.map((p, i) => (
        <ellipse key={i} cx={f(p.x)} cy={f(p.y)} rx={f(p.r)} ry={f(p.r * 0.55)} fill={i % 3 ? SOIL_PATCH : '#F2B594'} opacity="0.7" />
      ))}
      {tufts.map(([x, y, s, flower], i) => (
        <Tuft key={i} x={W * x} y={y} s={s} flower={flower} />
      ))}
    </svg>
  )
})

/** A terracotta jar standing on (0, 0). */
function Amphora({ x, y, s = 1, sprig }: { x: number; y: number; s?: number; sprig?: boolean }) {
  return (
    <g transform={`translate(${f(x)} ${f(y)}) scale(${s})`}>
      {sprig && (
        <g fill="#8DB98C">
          <path d="M-6-196C-10-240-30-270-52-290" fill="none" stroke="#8A9A6A" strokeWidth="5" strokeLinecap="round" />
          <path d="M6-196C14-236 34-262 60-276" fill="none" stroke="#8A9A6A" strokeWidth="5" strokeLinecap="round" />
          {[[-16, -226, -150], [-30, -252, -30], [-44, -276, -160], [-52, -292, -110], [16, -224, -20], [30, -250, -140], [48, -266, -10], [62, -278, -60]].map(([lx, ly, a], i) => (
            <path key={i} d="M0 0Q20-9 42 0Q20 9 0 0Z" fill={i % 2 ? '#A9CFA6' : '#7FAE86'} transform={`translate(${lx} ${ly}) rotate(${a})`} />
          ))}
        </g>
      )}
      <path d="M-34-200H34V-176C76-150 88-96 78-54C70-18 48 0 30 0H-30C-48 0-70-18-78-54C-88-96-76-150-34-176Z" fill={C.terracotta} />
      <path d="M-34-200H-8V-176C-44-150-52-96-46-54C-42-20-34 0-30 0C-48 0-70-18-78-54C-88-96-76-150-34-176Z" fill={C.terracottaShade} />
      <path d="M40-150C58-126 66-96 62-66" fill="none" stroke={C.terracottaLight} strokeWidth="9" strokeLinecap="round" />
      <rect x="-42" y="-208" width="84" height="18" rx="9" fill={C.terracottaLight} />
      <path d="M-36-178C-74-176-84-140-66-114M36-178C74-176 84-140 66-114" fill="none" stroke={C.terracottaShade} strokeWidth="11" strokeLinecap="round" />
    </g>
  )
}

/** A bunch of herbs hanging from a beam by a string; the knot is at (0, 0). */
function Herbs({ x, y, flower }: { x: number; y: number; flower: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M0-40V6" stroke="#D9B98C" strokeWidth="5" strokeLinecap="round" />
      {[-26, -14, 0, 14, 26].map((a, i) => (
        <g key={a} transform={`rotate(${a})`}>
          <path d="M0 4V120" stroke="#8FAE7C" strokeWidth="5" strokeLinecap="round" />
          <path d="M-9 64Q-13 40 0 26Q13 40 9 64Q0 72-9 64Z" fill={i % 2 ? '#A9CFA6' : '#8DB98C'} />
          <ellipse cx="0" cy="106" rx="9" ry="24" fill={flower} />
          <ellipse cx="2.5" cy="100" rx="4" ry="12" fill="#fff" opacity="0.3" />
        </g>
      ))}
      <rect x="-12" y="-2" width="24" height="12" rx="6" fill="#D9B98C" />
    </g>
  )
}

const MillArt = memo(function MillArt({ tall }: { tall: boolean }) {
  const { W, H, floor, window: win, niche, herbs } = tall ? MILL.tall : MILL.land
  const rnd = seeded(tall ? 11 : 9)
  // A few of the wall's stone blocks show, lighter or darker than the plaster around them.
  const blocks: ReactNode[] = []
  for (let y = 132, row = 0; y < floor - 70; y += 92, row++) {
    for (let x = -60 + (row % 2) * 70; x < W; ) {
      const w = 130 + rnd() * 120
      const pick = rnd()
      if (pick < 0.42) blocks.push(<rect key={`${row}-${f(x)}`} x={f(x)} y={y} width={f(w)} height="78" rx="18" fill={pick < 0.2 ? '#FFFAEE' : '#FBE5C6'} opacity={pick < 0.2 ? 0.9 : 0.75} />)
      x += w + 14
    }
  }
  const tiles: ReactNode[] = []
  for (let y = floor, row = 0; y < H; y += 66, row++) {
    tiles.push(<rect key={`r${row}`} x="0" y={y} width={W} height="5" fill={C.tileLight} opacity="0.9" />)
    for (let x = (row % 2) * 95 - 40, i = 0; x < W; x += 190, i++) {
      tiles.push(<rect key={`j${row}-${i}`} x={x} y={y} width="5" height="66" fill={C.tileLight} opacity="0.9" />)
      if ((i + row * 2) % 5 === 0) tiles.push(<rect key={`t${row}-${i}`} x={x + 5} y={y + 5} width="185" height="61" fill="#EF9571" opacity="0.6" />)
    }
  }
  const [wx, wy] = win
  const arch = (hw: number, top: number, bottom: number) => `M${-hw} ${bottom}V${top + hw}A${hw} ${hw} 0 0 1 ${hw} ${top + hw}V${bottom}Z`
  return (
    <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%" style={{ display: 'block' }}>
      <defs>
        <clipPath id="olive-window">
          <path d={arch(92, -170, 160)} />
        </clipPath>
        <linearGradient id="olive-window-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={C.sky} />
          <stop offset="1" stopColor={C.skyLow} />
        </linearGradient>
      </defs>
      <rect width={W} height={floor} fill={C.wall} />
      {blocks}

      {/* the window looks out on the grove */}
      <g transform={`translate(${wx} ${wy})`}>
        <path d={arch(126, -204, 172)} fill="#F4DDBA" />
        <path d={arch(126, -204, 172)} fill="none" stroke="#FFF8EA" strokeWidth="8" opacity="0.8" />
        <g clipPath="url(#olive-window)">
          <rect x="-92" y="-170" width="184" height="330" fill="url(#olive-window-sky)" />
          <circle cx="50" cy="-96" r="24" fill="#FFE27A" />
          <Cloud x={-36} y={-70} s={0.5} />
          <path d="M-92 66C-40 40 30 50 92 30V160H-92Z" fill="#C9CCF0" />
          <path d="M-92 96C-30 74 40 88 92 76V160H-92Z" fill="#C7E3A6" />
          <Trullo x={34} y={106} s={0.5} />
          <FarTree x={-48} y={126} s={1.2} />
          <rect x="-92" y="124" width="184" height="40" fill={SOIL} />
          {/* the shade inside the opening */}
          <path d="M-92-170H-68V160H-92Z" fill="#B49A86" opacity="0.28" />
        </g>
        <rect x="-140" y="160" width="280" height="30" rx="10" fill="#FFF8EA" />
        <rect x="-140" y="180" width="280" height="10" rx="5" fill="#EAD0A8" />
      </g>

      {/* a niche in the wall with a little jug */}
      <g transform={`translate(${niche[0]} ${niche[1]})`}>
        <path d={arch(84, -120, 110)} fill="#EFD3A8" />
        <path d={`${arch(84, -120, 110)}M-60 110V-36A60 60 0 0 1 84-36V110Z`} fill="#E2BE8C" fillRule="evenodd" opacity="0.7" />
        <Amphora x={6} y={110} s={0.5} sprig />
        <rect x="-98" y="108" width="196" height="22" rx="8" fill="#FFF8EA" />
      </g>

      {/* the roof beams, with herbs hung up to dry */}
      <rect width={W} height="64" fill={C.wood} />
      <rect y="54" width={W} height="14" fill={C.woodShade} />
      {Array.from({ length: tall ? 4 : 6 }, (_, i) => {
        const x = (W / (tall ? 4 : 6)) * (i + 0.5) - 40
        return (
          <g key={i}>
            <rect x={x} y="0" width="80" height="112" fill={C.woodShade} />
            <rect x={x} y="0" width="22" height="112" fill={C.woodDark} />
            <rect x={x} y="98" width="80" height="14" fill={C.woodDark} />
          </g>
        )
      })}
      <Herbs x={herbs[0]} y={108} flower="#B9A6F5" />
      <Herbs x={herbs[1]} y={108} flower="#FFC4DA" />

      {/* the tiled floor, and the jars along the wall */}
      <rect y={floor} width={W} height={H - floor} fill={C.tile} />
      {tiles}
      <rect y={floor} width={W} height="16" fill={C.terracottaShade} opacity="0.3" />
      <ellipse cx={W * 0.045} cy={floor + 16} rx="110" ry="14" fill="#4B3A8C" opacity="0.12" />
      <ellipse cx={W * 0.955} cy={floor + 16} rx="110" ry="14" fill="#4B3A8C" opacity="0.12" />
      <Amphora x={W * 0.03} y={floor + 14} s={tall ? 1.05 : 1.1} sprig />
      <Amphora x={W * 0.03 + 104} y={floor + 20} s={0.62} />
      <Amphora x={W * 0.97} y={floor + 14} s={tall ? 1 : 1.1} />
      <Amphora x={W * 0.97 - 104} y={floor + 20} s={0.66} sprig />
    </svg>
  )
})

/** A backdrop that fills its box. It is its own layer, so what moves over it doesn't make it draw again. */
export function BackdropArt({ kind, tall }: { kind: Backdrop; tall: boolean }) {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', willChange: 'transform' }}>
      {kind === 'grove' ? <GroveArt tall={tall} /> : <MillArt tall={tall} />}
    </div>
  )
}

/** The color behind each picture where a very tall or wide screen shows past it. */
export const BACKDROP_FILL: Record<Backdrop, string> = { grove: C.sky, mill: C.wall }
