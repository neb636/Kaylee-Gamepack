// The kitchen worktop, seen from above and drawn by hand (see stage.tsx for the look): a marble top inside a wooden
// rim, and the little things a pizzaiolo keeps around the board (flour and a rolling pin, tomatoes on the vine, a
// dish of olives, basil). `KitchenNook` is the bit of kitchen behind the chef in their window.
import { memo } from 'react'
import type { Old } from './sepia'
import { C, SceneSvg } from './stage'

/** Marble, edge to edge, inside a wooden rim. */
export const Worktop = memo(function Worktop({ old }: { old?: Old }) {
  return (
    <SceneSvg fill={C.marble} old={old}>
      {({ W, H }) => {
        const rim = 30
        return (
          <>
            <rect width={W} height={H} fill={C.marble} />
            {Array.from({ length: Math.ceil((W + H) / 560) + 1 }, (_, i) => {
              const x = i * 560 - H * 0.5
              return (
                <g key={i}>
                  <path d={`M${x + H * 0.5} 0h150L${x + 150} ${H}h-150Z`} fill="#fff" opacity="0.7" />
                  <path d={`M${x + H * 0.5 + 200} 0h44L${x + 244} ${H}h-44Z`} fill="#fff" opacity="0.55" />
                </g>
              )
            })}
            {Array.from({ length: Math.ceil(W / 520) + 1 }, (_, i) =>
              Array.from({ length: Math.ceil(H / 420) + 1 }, (_, j) => (
                <path key={`${i}-${j}`} d={`M${i * 520 - 80 + (j % 2) * 220} ${j * 420 + 170}q70-30 140-4t130-12`} fill="none" stroke={C.marbleVein} strokeWidth="6" strokeLinecap="round" opacity="0.55" />
              )),
            )}
            {/* The wooden rim, lit from the top left. */}
            <path d={`M0 0H${W}V${H}H0ZM${rim} ${rim}V${H - rim}H${W - rim}V${rim}Z`} fillRule="evenodd" fill={C.wood} />
            <path d={`M0 0H${W}L${W - rim} ${rim}H${rim}V${H - rim}L0 ${H}Z`} fill={C.woodLight} />
            <path d={`M${rim} ${rim}H${W - rim}V${H - rim}H${rim}Z`} fill="none" stroke={C.woodShade} strokeWidth="5" opacity="0.6" />
            <path d={`M${rim} ${rim + 12}V${rim}H${W - rim}`} fill="none" stroke="#D9CCE3" strokeWidth="14" opacity="0.5" />
          </>
        )
      }}
    </SceneSvg>
  )
})

const Tomato = ({ x, y, r = 26 }: { x: number; y: number; r?: number }) => (
  <g>
    <circle cx={x + 3} cy={y + 5} r={r} fill="#D9CCE3" opacity="0.6" />
    <circle cx={x} cy={y} r={r} fill={C.red} />
    <path d={`M${x + r * 0.2} ${y + r}A${r} ${r} 0 0 0 ${x + r} ${y}A${r * 1.3} ${r * 1.3} 0 0 1 ${x + r * 0.2} ${y + r}Z`} fill={C.redShade} />
    <circle cx={x - r * 0.36} cy={y - r * 0.36} r={r * 0.2} fill={C.redLight} />
    {[0, 72, 144, 216, 288].map((d) => (
      <ellipse key={d} cx={x} cy={y - r * 0.3} rx={r * 0.12} ry={r * 0.34} fill={C.leafShade} transform={`rotate(${d} ${x} ${y})`} />
    ))}
  </g>
)

const Leaf = ({ x, y, rot, s = 1 }: { x: number; y: number; rot: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) rotate(${rot}) scale(${s})`}>
    <path d="M-26 4C-22-18 6-26 30-6C10 20-14 24-26 4Z" fill={C.leaf} />
    <path d="M-26 4C-6 0 12-2 30-6C10 20-14 24-26 4Z" fill={C.leafShade} />
  </g>
)

/** Flour, a rolling pin and a bowl: beside the board on a wide screen (a tall, narrow picture). */
export function FlourCorner() {
  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMin meet" aria-hidden style={{ width: '100%', height: '100%', display: 'block' }}>
      <path d="M28 64C10 40 44 8 84 20C120 4 176 26 170 66C196 96 164 140 120 128C88 150 30 132 34 98C22 90 20 76 28 64Z" fill="#fff" opacity="0.9" />
      {[[36, 150, 5], [58, 160, 3.5], [164, 150, 4], [182, 118, 3], [20, 118, 3]].map(([x, y, r], i) => (
        <circle key={i} cx={x} cy={y} r={r} fill="#fff" />
      ))}
      {/* A bowl of flour */}
      <circle cx="104" cy="82" r="56" fill="#D9CCE3" opacity="0.6" />
      <circle cx="100" cy="76" r="56" fill="#8CCFFF" />
      <path d="M140 37A56 56 0 0 1 61 116A62 62 0 0 0 140 37Z" fill="#5FB0EA" />
      <circle cx="100" cy="76" r="43" fill="#FFFDF8" />
      <path d="M130 46A43 43 0 0 1 70 106A50 50 0 0 0 130 46Z" fill="#EFE6DA" />
      <ellipse cx="86" cy="62" rx="14" ry="8" fill="#fff" transform="rotate(-30 86 62)" />
      {/* A rolling pin */}
      <g transform="translate(100 222) rotate(-24)">
        <rect x="-92" y="-2" width="184" height="34" rx="17" fill="#D9CCE3" opacity="0.55" />
        <rect x="-96" y="-9" width="34" height="18" rx="9" fill={C.woodShade} />
        <rect x="62" y="-9" width="34" height="18" rx="9" fill={C.woodShade} />
        <rect x="-66" y="-19" width="132" height="38" rx="17" fill={C.woodLight} />
        <rect x="-66" y="4" width="132" height="15" rx="7.5" fill={C.wood} />
        <rect x="-52" y="-13" width="70" height="7" rx="3.5" fill="#F7D9B8" />
      </g>
      <Leaf x={156} y={176} rot={-30} s={0.8} />
    </svg>
  )
}

/** Tomatoes on the vine, olives and basil: on the other side of the board. */
export function VegCorner() {
  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="xMidYMin meet" aria-hidden style={{ width: '100%', height: '100%', display: 'block' }}>
      <path d="M40 56Q84 30 112 62T160 112" fill="none" stroke={C.leafShade} strokeWidth="7" strokeLinecap="round" />
      <Tomato x={52} y={62} r={30} />
      <Tomato x={114} y={72} r={32} />
      <Tomato x={150} y={128} r={28} />
      {/* A dish of olives */}
      <circle cx="84" cy="212" r="60" fill="#D9CCE3" opacity="0.6" />
      <circle cx="80" cy="206" r="60" fill="#FFFDF8" />
      <path d="M122 163A60 60 0 0 1 38 249A66 66 0 0 0 122 163Z" fill="#EFE6DA" />
      <circle cx="80" cy="206" r="46" fill="#FFE27A" />
      <circle cx="80" cy="206" r="46" fill="none" stroke="#8CCFFF" strokeWidth="6" />
      {[[62, 190], [94, 186], [78, 214], [104, 216], [58, 222]].map(([x, y], i) => (
        <g key={i} transform={`rotate(${i * 50} ${x} ${y})`}>
          <ellipse cx={x} cy={y} rx="15" ry="12" fill={i % 2 ? '#7BAA52' : '#553C63'} />
          <ellipse cx={x - 5} cy={y - 4} rx="4.5" ry="2.6" fill={i % 2 ? '#B7DB8E' : '#9C84A8'} />
        </g>
      ))}
      <Leaf x={156} y={226} rot={50} />
      <Leaf x={166} y={262} rot={-20} s={0.8} />
    </svg>
  )
}

/** The same things in a row, for the gap between the chef's window and the ticket on a tall screen. */
export function PrepRow() {
  return (
    <svg viewBox="0 0 400 180" preserveAspectRatio="xMidYMid meet" aria-hidden style={{ width: '100%', height: '100%', display: 'block' }}>
      <path d="M20 96C8 62 50 34 92 50C126 30 180 52 172 92C196 122 160 160 120 146C84 166 26 140 20 96Z" fill="#fff" opacity="0.9" />
      <g transform="translate(110 96) rotate(-18)">
        <rect x="-88" y="-2" width="176" height="34" rx="17" fill="#D9CCE3" opacity="0.55" />
        <rect x="-92" y="-9" width="34" height="18" rx="9" fill={C.woodShade} />
        <rect x="58" y="-9" width="34" height="18" rx="9" fill={C.woodShade} />
        <rect x="-62" y="-19" width="124" height="38" rx="17" fill={C.woodLight} />
        <rect x="-62" y="4" width="124" height="15" rx="7.5" fill={C.wood} />
        <rect x="-48" y="-13" width="66" height="7" rx="3.5" fill="#F7D9B8" />
      </g>
      <path d="M236 70Q280 44 308 76T360 116" fill="none" stroke={C.leafShade} strokeWidth="7" strokeLinecap="round" />
      <Tomato x={246} y={78} r={30} />
      <Tomato x={308} y={86} r={32} />
      <Tomato x={350} y={130} r={26} />
      <Leaf x={236} y={142} rot={-24} />
    </svg>
  )
}

/** The kitchen behind the chef in their window: a tiled wall, a shelf of pots and two copper pans. */
export const KitchenNook = memo(function KitchenNook() {
  return (
    <svg viewBox="0 0 200 220" preserveAspectRatio="xMidYMid slice" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', display: 'block' }}>
      <rect width="200" height="220" fill="#FFEFD6" />
      {Array.from({ length: 5 }, (_, i) => Array.from({ length: 6 }, (_, j) => <rect key={`${i}-${j}`} x={i * 42 - 4} y={j * 42 - 8} width="38" height="38" rx="7" fill={(i + j) % 2 ? '#FFF6E6' : '#FFF2DC'} />))}
      <rect x="0" y="0" width="200" height="14" fill={C.wood} />
      <rect x="0" y="10" width="200" height="4" fill={C.woodShade} />
      {/* Copper pans on the left, a braid of garlic on the right. */}
      <rect x="27" y="14" width="6" height="30" fill={C.woodDark} />
      <circle cx="30" cy="62" r="22" fill="#E9A06B" />
      <path d="M45 46A22 22 0 0 1 14 78A26 26 0 0 0 45 46Z" fill="#C97A4A" />
      <ellipse cx="23" cy="54" rx="7" ry="4" fill="#F6C59C" transform="rotate(-30 23 54)" />
      <rect x="169" y="14" width="5" height="22" fill={C.sandShade} />
      {[0, 1, 2].map((i) => (
        <path key={i} d="M0-12C8-9 11 0 7 6C4 10-4 10-7 6C-11 0-8-9 0-12Z" fill={i === 1 ? '#F3E9DC' : '#FFF8EE'} transform={`translate(${171 + (i % 2 ? 8 : -6)} ${48 + i * 18})`} />
      ))}
    </svg>
  )
})
