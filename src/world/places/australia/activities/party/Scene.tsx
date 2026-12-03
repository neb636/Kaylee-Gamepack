// The Sydney Opera House at sunset, drawn by hand (no generated pictures, docs/art.md): the harbour from the
// promenade, with the Opera House's white sails, the Harbour Bridge, the far city and the sun going down behind the
// water. It backs Pip's hello, the party panel on the map and the party itself. The game shelf's flat look: no
// outlines, a base, a shade and a light tone, lit by the low sun (from the right).
//
// One picture in a fixed box, shown the way CSS `cover` anchored to the bottom would show it, so the party can stand
// everyone on the promenade from the same numbers on any screen (FLOOR_BACK, FLOOR_FRONT).
import { motion } from 'motion/react'
import { useId, type CSSProperties } from 'react'

/** The picture's box. */
export const BG_W = 1536
export const BG_H = 1024
/** The promenade's tiles, from just in front of the railing to near the bottom edge: where feet go. */
export const FLOOR_BACK = 872
export const FLOOR_FRONT = 1008

const HORIZON = 590
const fill: CSSProperties = { position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }

const C = {
  sail: ['#FFF9F0', '#F2DCE2', '#E3C2D6'],
  base: ['#F7CFA6', '#E9B58E'],
  glass: '#B98AB8',
  city: ['#B7A5EA', '#A492DF'],
  bridge: ['#8674CC', '#A08FDC'],
  pylon: ['#D8B5D9', '#C29CCB'],
  hill: '#8F7CC9',
  rail: '#3F3160',
  lamp: '#FFF1B8',
  tile: ['#F2C6DF', '#DFA9D3', '#FBDDEC'],
  bush: ['#5FAE84', '#4A9475', '#8FD3A2'],
}

/** One sail: it stands on the platform from x0 to x1 and leans to its tip; the far side of it is in shade. */
function Sail({ x0, x1, tip, flip }: { x0: number; x1: number; tip: [number, number]; flip?: boolean }) {
  const [tx, ty] = tip
  const y = 562
  const back = flip ? x1 : x0
  const front = flip ? x0 : x1
  const mid = (x0 + x1) / 2
  return (
    <>
      <path d={`M${back} ${y}Q${back + (tx - back) * 0.1} ${ty + (y - ty) * 0.25} ${tx} ${ty}Q${front + (tx - front) * 0.2} ${ty + (y - ty) * 0.6} ${front} ${y}Z`} fill={C.sail[0]} />
      <path d={`M${back} ${y}Q${back + (tx - back) * 0.1} ${ty + (y - ty) * 0.25} ${tx} ${ty}Q${mid + (tx - mid) * 0.5} ${ty + (y - ty) * 0.55} ${back + (mid - back) * 0.62} ${y}Z`} fill={C.sail[1]} />
      <path d={`M${back + (mid - back) * 0.62} ${y}Q${mid + (tx - mid) * 0.3} ${ty + (y - ty) * 0.75} ${front} ${y}Z`} fill={C.glass} opacity="0.55" />
    </>
  )
}

function LampPost({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
      <circle cx="74" cy="322" r="78" fill={C.lamp} opacity="0.28" />
      <path d="M-10 900V330C-10 270 40 262 70 284L62 296C42 282 10 288 10 330V900Z" fill={C.rail} />
      <rect x="-22" y="868" width="44" height="40" rx="8" fill={C.rail} />
      <circle cx="74" cy="322" r="40" fill={C.lamp} />
      <circle cx="62" cy="310" r="15" fill="#fff" opacity="0.7" />
    </g>
  )
}

function Planter({ x, flip }: { x: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} 0) scale(${flip ? -1 : 1} 1)`}>
      <circle cx="18" cy="876" r="62" fill={C.bush[1]} />
      <circle cx="-34" cy="890" r="50" fill={C.bush[0]} />
      <circle cx="58" cy="900" r="44" fill={C.bush[0]} />
      <circle cx="-4" cy="852" r="26" fill={C.bush[2]} />
      <path d="M-96 920H112L96 1030H-80Z" fill="#FFF3E2" />
      <path d="M60 920H112L96 1030H52Z" fill="#EBD2C6" />
      <rect x="-104" y="908" width="224" height="26" rx="10" fill="#FFF9F0" />
    </g>
  )
}

/** A swag of party lights from a top corner. */
function Lights({ d, bulbs }: { d: string; bulbs: [number, number][] }) {
  return (
    <>
      <path d={d} fill="none" stroke={C.rail} strokeWidth="5" strokeLinecap="round" />
      {bulbs.map(([x, y], i) => (
        <g key={i}>
          <circle cx={x} cy={y + 16} r="30" fill={C.lamp} opacity="0.3" />
          <circle cx={x} cy={y + 16} r="15" fill={i % 2 ? '#FFD9A0' : C.lamp} />
        </g>
      ))}
    </>
  )
}

/** The harbour at sunset. `life`: a ferry crosses and gulls glide (each on its own small layer, so the big picture is
 *  drawn once). */
export function OperaScene({ life = true }: { life?: boolean }) {
  const id = useId().replace(/:/g, '')
  const posts = Array.from({ length: 10 }, (_, i) => 150 + i * 152)
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#DFA9D3', pointerEvents: 'none' }}>
      <svg viewBox={`0 0 ${BG_W} ${BG_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden style={{ ...fill, willChange: 'transform' }}>
        <defs>
          <linearGradient id={`${id}s`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#B9A6F5" />
            <stop offset="0.42" stopColor="#F5A9D2" />
            <stop offset="0.8" stopColor="#FFC9A8" />
            <stop offset="1" stopColor="#FFE3A8" />
          </linearGradient>
          <linearGradient id={`${id}w`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9DBDF8" />
            <stop offset="1" stopColor="#6F9CEB" />
          </linearGradient>
          <linearGradient id={`${id}f`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={C.tile[0]} />
            <stop offset="1" stopColor={C.tile[1]} />
          </linearGradient>
          <radialGradient id={`${id}g`}>
            <stop offset="0.3" stopColor="#FFF3C4" stopOpacity="0.8" />
            <stop offset="1" stopColor="#FFF3C4" stopOpacity="0" />
          </radialGradient>
        </defs>
        {/* the sky, far past the picture's top for tall screens */}
        <rect x="-600" y="-1400" width={BG_W + 1200} height={1400 + HORIZON} fill="#B9A6F5" />
        <rect x="-600" y="0" width={BG_W + 1200} height={HORIZON} fill={`url(#${id}s)`} />
        {/* flat sunset clouds */}
        <g fill="#FFC1DC" opacity="0.85">
          <path d="M150 196h330a26 26 0 0 1 0 52H280a22 22 0 0 0 0 0H150a26 26 0 0 1 0-52Z" />
          <path d="M640 96h420a22 22 0 0 1 0 44H640a22 22 0 0 1 0-44Z" />
          <path d="M1120 232h300a24 24 0 0 1 0 48h-300a24 24 0 0 1 0-48Z" />
        </g>
        <g fill="#D9C2F7" opacity="0.8">
          <path d="M420 300h260a18 18 0 0 1 0 36H420a18 18 0 0 1 0-36Z" />
          <path d="M-40 380h250a20 20 0 0 1 0 40H-40a20 20 0 0 1 0-40Z" />
          <path d="M1260 130h330a20 20 0 0 1 0 40h-330a20 20 0 0 1 0-40Z" />
        </g>
        <g fill="#FFD9B4" opacity="0.85">
          <path d="M880 420h300a16 16 0 0 1 0 32H880a16 16 0 0 1 0-32Z" />
          <path d="M1240 372h220a14 14 0 0 1 0 28h-220a14 14 0 0 1 0-28Z" />
        </g>
        {/* the sun going down */}
        <circle cx="1128" cy={HORIZON} r="170" fill={`url(#${id}g)`} />
        <circle cx="1128" cy={HORIZON} r="74" fill="#FFE391" />
        {/* the far city, with Sydney Tower */}
        <g fill={C.city[0]}>
          <rect x="-600" y="520" width="700" height="80" />
          <rect x="18" y="430" width="62" height="170" rx="6" />
          <rect x="176" y="462" width="56" height="140" rx="6" />
          <rect x="236" y="500" width="70" height="100" rx="6" />
          <rect x="128" y="330" width="10" height="270" />
          <path d="M106 352h54l-10 28h-34Z" />
        </g>
        <g fill={C.city[1]}>
          <rect x="84" y="476" width="50" height="124" rx="6" />
          <rect x="-60" y="486" width="70" height="114" rx="6" />
          <rect x="310" y="530" width="60" height="70" rx="6" />
        </g>
        {/* the headland behind the bridge */}
        <path d={`M1180 ${HORIZON}C1260 548 1380 540 1470 552C1520 558 1700 560 2200 560V${HORIZON}Z`} fill={C.hill} />
        <path d={`M-600 ${HORIZON}V566C-300 560 -80 566 60 ${HORIZON}Z`} fill={C.hill} />
        {/* the Harbour Bridge: pylons, the arch, its hangers and the deck */}
        <g fill="none" stroke={C.bridge[0]} strokeLinecap="round">
          <path d="M832 540Q1132 236 1432 540" strokeWidth="15" />
          <path d="M852 540Q1132 318 1412 540" strokeWidth="11" />
          <g strokeWidth="5">
            {Array.from({ length: 13 }, (_, i) => {
              const x = 892 + i * 40
              const t = (x - 832) / 600
              const top = 540 - 4 * t * (1 - t) * 152
              return <path key={i} d={`M${x} ${top + 8}V528`} />
            })}
          </g>
        </g>
        <rect x="700" y="522" width="1700" height="16" rx="4" fill={C.bridge[0]} />
        <rect x="700" y="522" width="1700" height="5" rx="2.5" fill={C.bridge[1]} />
        {[786, 1436].map((x) => (
          <g key={x}>
            <rect x={x} y="446" width="52" height="150" rx="5" fill={C.pylon[0]} />
            <rect x={x + 32} y="446" width="20" height="150" rx="5" fill={C.pylon[1]} />
            <rect x={x - 6} y="438" width="64" height="16" rx="5" fill={C.pylon[0]} />
          </g>
        ))}
        {/* the water, the sun's path on it and soft ripples */}
        <rect x="-600" y={HORIZON} width={BG_W + 1200} height="290" fill={`url(#${id}w)`} />
        <g fill="#FFDDA6" opacity="0.8">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <rect key={i} x={1128 - (60 + i * 26) + (i % 2 ? 14 : -10)} y={604 + i * 30} width={120 + i * 52} height={11 + i * 1.5} rx="7" />
          ))}
        </g>
        <g fill="#F9B9DC" opacity="0.55">
          {[[210, 640, 150], [520, 700, 190], [820, 630, 120], [330, 760, 220], [760, 770, 160], [1320, 660, 170], [1400, 760, 200], [40, 720, 130]].map(([x, y, w]) => (
            <rect key={`${x}-${y}`} x={x} y={y} width={w} height="9" rx="4.5" />
          ))}
        </g>
        <g fill="#fff" opacity="0.28">
          {[[250, 610, 300], [300, 628, 220], [360, 646, 130]].map(([x, y, w]) => (
            <rect key={y} x={x} y={y} width={w} height="8" rx="4" />
          ))}
        </g>
        {/* the Opera House: its platform on the point, then the sails, the far ones first */}
        <path d={`M150 ${HORIZON + 10}L186 558H722L760 ${HORIZON + 10}Z`} fill={C.base[0]} />
        <path d={`M150 ${HORIZON + 10}L160 584H750L760 ${HORIZON + 10}Z`} fill={C.base[1]} />
        <g fill="#FFE9B8">
          {[230, 300, 370, 470, 540, 610].map((x) => (
            <rect key={x} x={x} y="568" width="34" height="9" rx="3" />
          ))}
        </g>
        <Sail x0={196} x1={300} tip={[226, 492]} flip />
        <Sail x0={214} x1={356} tip={[262, 432]} flip />
        <Sail x0={250} x1={420} tip={[318, 372]} flip />
        <Sail x0={404} x1={500} tip={[474, 470]} />
        <Sail x0={420} x1={580} tip={[540, 394]} />
        <Sail x0={452} x1={672} tip={[620, 300]} />
        <Sail x0={640} x1={716} tip={[664, 494]} flip />
        {/* the promenade: the railing, the tiles */}
        <rect x="-600" y={FLOOR_BACK - 6} width={BG_W + 1200} height={BG_H - FLOOR_BACK + 600} fill={`url(#${id}f)`} />
        <g fill="none" stroke={C.tile[2]} strokeWidth="4" opacity="0.75">
          <path d={`M-600 912H${BG_W + 600}M-600 962H${BG_W + 600}`} />
          {Array.from({ length: 17 }, (_, i) => {
            const x = -256 + i * 128
            return <path key={i} d={`M${x} ${FLOOR_BACK - 6}L${768 + (x - 768) * 1.3} ${BG_H + 20}`} />
          })}
        </g>
        <g fill={C.rail}>
          <rect x="-600" y="800" width={BG_W + 1200} height="11" rx="5" />
          <rect x="-600" y="846" width={BG_W + 1200} height="8" rx="4" />
          {posts.map((x) => (
            <g key={x}>
              <rect x={x - 8} y="792" width="16" height="92" rx="6" />
              <circle cx={x} cy="786" r="13" />
            </g>
          ))}
        </g>
        <LampPost x={56} />
        <LampPost x={BG_W - 56} flip />
        <Planter x={20} />
        <Planter x={BG_W - 20} flip />
        <Lights
          d="M-20 150Q150 150 310 -10"
          bulbs={[
            [40, 148],
            [120, 132],
            [196, 98],
            [262, 46],
          ]}
        />
        <Lights
          d="M1556 110Q1380 120 1230 -10"
          bulbs={[
            [1500, 110],
            [1420, 98],
            [1340, 66],
            [1274, 22],
          ]}
        />
      </svg>
      {life && (
        <svg viewBox={`0 0 ${BG_W} ${BG_H}`} preserveAspectRatio="xMidYMax slice" aria-hidden style={{ ...fill, willChange: 'transform' }}>
          {/* a ferry crossing the harbour */}
          <motion.g initial={{ x: 1700 }} animate={{ x: [1700, -300] }} transition={{ duration: 46, repeat: Infinity, ease: 'linear' }}>
            <g transform="translate(0 668)">
              <path d="M-70 0H74L60 22H-56Z" fill="#5C4A9E" />
              <rect x="-50" y="-22" width="96" height="24" rx="6" fill="#FFF9F0" />
              <rect x="-26" y="-38" width="44" height="18" rx="5" fill="#FFE391" />
              <g fill="#8FBDF5">
                <rect x="-40" y="-15" width="14" height="9" rx="3" />
                <rect x="-18" y="-15" width="14" height="9" rx="3" />
                <rect x="4" y="-15" width="14" height="9" rx="3" />
                <rect x="26" y="-15" width="14" height="9" rx="3" />
              </g>
              <rect x="-90" y="20" width="190" height="7" rx="3.5" fill="#fff" opacity="0.6" />
            </g>
          </motion.g>
          {/* two gulls gliding */}
          <motion.g initial={{ x: -200, y: 0 }} animate={{ x: [-200, 1750], y: [0, -40, 10, -20] }} transition={{ duration: 30, repeat: Infinity, ease: 'linear', delay: 3 }}>
            <path d="M0 300q16 -16 30 0q14 -16 30 0M70 334q12 -12 22 0q10 -12 22 0" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
          </motion.g>
        </svg>
      )}
    </div>
  )
}
