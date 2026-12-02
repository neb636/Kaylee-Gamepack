// Rome: streets running down between the houses, seen from the front like a hill town. The water comes in at the top
// from the bridge; Cesare's bathtub, Gino's bird bath and a lemon tree wait in the little squares, and the fountain's
// pipe is at the bottom.
import { memo } from 'react'
import type { Block, Geo } from '../geo'
import type { SceneProps } from './Hill'
import { Jig, Pop, Ripple, scatter, TONE, Wanted, type Poke } from './tones'

const WALLS = [
  { wall: '#FFD9C4', shade: '#F5BFA6', trim: '#74B8A0' },
  { wall: '#FDEBB8', shade: '#EFD592', trim: '#6FA9D8' },
  { wall: '#FFD3E2', shade: '#F4B4CB', trim: '#8B78E6' },
  { wall: '#FFF4E4', shade: '#F0DCC2', trim: '#E9785A' },
]

const Streets = memo(function Streets({ geo }: { geo: Geo }) {
  const { W, H } = geo.box
  const top = geo.y0 - 54
  const rnd = scatter(31)
  const cobbles = Array.from({ length: Math.round((W * H) / 14000) }, () => ({ x: rnd() * W, y: top + 30 + rnd() * (H - top - 40) }))
  const roofs = Array.from({ length: Math.ceil(W / 84) + 1 }, (_, i) => ({ x: i * 84 - 20, h: 34 + rnd() * 52, c: i % 4 }))
  return (
    <g>
      <rect width={W} height={H} fill="url(#trevi-sky)" />
      {/* Roofs of the city behind. */}
      {roofs.map((r, i) => (
        <g key={i}>
          <rect x={r.x} y={top - r.h} width={80} height={r.h + 10} fill={WALLS[r.c].wall} />
          <rect x={r.x + 58} y={top - r.h} width={22} height={r.h + 10} fill={WALLS[r.c].shade} />
          <path d={`M${r.x - 5} ${top - r.h}L${r.x + 40} ${top - r.h - 20}L${r.x + 85} ${top - r.h}Z`} fill={TONE.terracottaLight} />
        </g>
      ))}
      <defs>
        <linearGradient id="trevi-paving" gradientUnits="userSpaceOnUse" x1="0" y1={top} x2="0" y2={H}>
          <stop offset="0" stopColor="#FFF6E6" />
          <stop offset="1" stopColor={TONE.pavingShade} />
        </linearGradient>
      </defs>
      <path d={`M-20 ${top + 16}C${W * 0.3} ${top - 14} ${W * 0.7} ${top - 14} ${W + 20} ${top + 16}V${H + 10}H-20Z`} fill="url(#trevi-paving)" />
      {cobbles.map((c, i) => (
        <path key={i} d={`M${c.x - 11} ${c.y}q11-11 22 0`} fill="none" stroke="#EBCFA8" strokeWidth={4} strokeLinecap="round" opacity={0.75} />
      ))}
      {/* A little square under each friend. */}
      {geo.things.map((t) => (
        <g key={t.id}>
          <ellipse cx={t.x} cy={t.y + 50} rx={t.r * 1.2} ry={t.r * 0.56} fill="#F3D9B4" />
          <ellipse cx={t.x} cy={t.y + 46} rx={t.r * 1.08} ry={t.r * 0.48} fill="#FFF8EA" />
        </g>
      ))}
    </g>
  )
})

export function RomeBack({ geo, wet }: SceneProps) {
  const s = geo.src
  const g = geo.goal
  const tub = geo.things.find((t) => t.id === 'tub')!
  return (
    <g>
      <Streets geo={geo} />
      {/* The end of the water bridge: its last arch and the stone bowl the water lands in. */}
      <g transform={`translate(${s.x} ${s.y})`}>
        <path d="M-260 34H-10V150H-70V110A40 40 0 0 0-150 110V150H-210V110A40 40 0 0 0-260 76Z" fill={TONE.stone} />
        <path d="M-40 34H-10V150H-40Z" fill={TONE.stoneShade} />
        <path d="M-300 0H0" stroke={TONE.trough} strokeWidth={50} strokeLinecap="round" />
        <path d="M-300 0H0" stroke={TONE.water} strokeWidth={34} strokeLinecap="round" />
        <ellipse cx={0} cy={10} rx={74} ry={40} fill={TONE.stoneShade} />
        <ellipse cx={0} cy={2} rx={74} ry={40} fill={TONE.stone} />
        <ellipse cx={0} cy={2} rx={56} ry={28} fill={TONE.water} />
      </g>
      {/* The fountain's pipe: a round stone mouth with a shell over it. */}
      <g transform={`translate(${g.x} ${g.y})`}>
        <path d="M-52 20H52V140H-52Z" fill={TONE.stoneDeep} />
        <path d="M-34 20H34V140H-34Z" fill="#B38E66" />
        <ellipse cx={0} cy={14} rx={104} ry={52} fill={TONE.stoneShade} />
        <ellipse cx={0} cy={4} rx={104} ry={52} fill={TONE.stone} />
        <ellipse cx={0} cy={4} rx={76} ry={34} fill="#A9865F" />
        <ellipse cx={0} cy={10} rx={66} ry={26} fill="#8E6E4C" />
        <g transform="translate(0 -52)">
          {[-48, -24, 0, 24, 48].map((a) => (
            <ellipse key={a} cx={0} cy={-26} rx={13} ry={30} fill={a % 48 === 0 ? TONE.stoneLight : TONE.stone} transform={`rotate(${a})`} />
          ))}
          <ellipse cx={0} cy={4} rx={26} ry={10} fill={TONE.stoneShade} />
        </g>
      </g>
      {/* The back of the bathtub (Cesare sits in front of it, the tub's side is drawn over him). */}
      <g transform={`translate(${tub.x} ${tub.y})`}>
        <ellipse cx={0} cy={-12} rx={108} ry={30} fill="#E7DEEC" />
        <ellipse cx={0} cy={-8} rx={96} ry={22} fill={wet.has('tub') ? TONE.water : '#CFC4D8'} />
      </g>
    </g>
  )
}

function House({ b, i, poke }: { b: Block; i: number; poke: Poke }) {
  const w = b.x1 - b.x0
  const h = b.y1 - b.y0
  const c = WALLS[b.look % WALLS.length]
  const roof = Math.min(70, h * 0.3)
  const cols = Math.max(2, Math.round(w / 120))
  const rows = h - roof > 190 ? 2 : 1
  const cell = w / cols
  const ww = Math.min(52, cell * 0.44)
  const wh = Math.min(64, ((h - roof) / (rows + 0.6)) * 0.6)
  const door = Math.floor(cols / 2)
  return (
    <g transform={`translate(${b.x0} ${b.y0})`}>
      <Jig id={`house${i}`} poke={poke} move="squash">
        <rect x={6} y={h - 6} width={w} height={14} rx={7} fill="#D9B98C" opacity={0.5} />
        <rect x={0} y={roof * 0.6} width={w} height={h - roof * 0.6} rx={10} fill={c.wall} />
        <path d={`M${w * 0.78} ${roof * 0.6}H${w - 10}a10 10 0 0 1 10 10V${h - 10}a10 10 0 0 1-10 10H${w * 0.78}Z`} fill={c.shade} />
        <path d={`M-12 ${roof}L${w * 0.08} 6Q${w * 0.1} 0 ${w * 0.14} 0H${w * 0.86}Q${w * 0.9} 0 ${w * 0.92} 6L${w + 12} ${roof}Z`} fill={TONE.terracotta} />
        <path d={`M${w * 0.7} 0H${w * 0.86}Q${w * 0.9} 0 ${w * 0.92} 6L${w + 12} ${roof}H${w * 0.78}Z`} fill={TONE.terracottaShade} />
        <path d={`M${w * 0.1} ${roof * 0.34}H${w * 0.66}M${w * 0.04} ${roof * 0.68}H${w * 0.7}`} stroke={TONE.terracottaLight} strokeWidth={5} strokeLinecap="round" />
        {Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, k) => {
            const x = cell * (k + 0.5)
            const y = roof + 22 + r * (wh + 34)
            if (r === rows - 1 && k === door) return null
            return (
              <g key={`${r}-${k}`}>
                <rect x={x - ww / 2} y={y} width={ww} height={wh} rx={ww / 2.6} fill="#8FC7E8" />
                <rect x={x - ww / 2} y={y} width={ww * 0.36} height={wh} rx={6} fill={c.trim} />
                <rect x={x + ww / 2 - ww * 0.36} y={y} width={ww * 0.36} height={wh} rx={6} fill={c.trim} />
                <rect x={x - ww / 2 - 5} y={y + wh - 4} width={ww + 10} height={10} rx={5} fill={TONE.terracottaShade} />
                {[-0.3, 0, 0.3].map((d) => (
                  <circle key={d} cx={x + d * ww} cy={y + wh - 8} r={7} fill={d === 0 ? '#FF8FB8' : TONE.leaf} />
                ))}
              </g>
            )
          }),
        )}
        <path d={`M${cell * (door + 0.5) - 26} ${h}V${h - 70}a26 26 0 0 1 52 0V${h}Z`} fill={TONE.woodShade} />
        <path d={`M${cell * (door + 0.5) - 18} ${h}V${h - 68}a18 18 0 0 1 36 0V${h}Z`} fill={TONE.wood} />
        <circle cx={cell * (door + 0.5) + 9} cy={h - 36} r={4} fill={TONE.gold} />
      </Jig>
    </g>
  )
}

export function RomeFront({ geo, wet, poke }: SceneProps) {
  const thing = (id: string) => geo.things.find((t) => t.id === id)!
  const lemons = thing('lemons')
  const tub = thing('tub')
  const bath = thing('bath')
  const full = wet.has('tub')
  return (
    <g>
      {geo.blocks.map((b, i) => (
        <House key={i} b={b} i={i} poke={poke} />
      ))}

      {/* The lemon tree in its pot: the lemons pop out when it drinks. */}
      <g transform={`translate(${lemons.x} ${lemons.y + 64})`}>
        <Jig id="lemons" poke={poke}>
          <rect x={-8} y={-96} width={16} height={70} rx={6} fill={TONE.woodShade} />
          <path d="M-44-34H44L34 6Q32 12 26 12H-26Q-32 12-34 6Z" fill={TONE.terracotta} />
          <path d="M14-34H44L34 6Q32 12 26 12H12Z" fill={TONE.terracottaShade} />
          <rect x={-50} y={-44} width={100} height={16} rx={8} fill={TONE.terracottaLight} />
          <circle cx={0} cy={-136} r={64} fill={wet.has('lemons') ? TONE.leaf : '#A9CFA0'} />
          <circle cx={-44} cy={-106} r={36} fill={wet.has('lemons') ? TONE.leaf : '#A9CFA0'} />
          <circle cx={46} cy={-108} r={38} fill={wet.has('lemons') ? TONE.leafShade : '#8FBB8A'} />
          <path d="M0-200A64 64 0 0 1 60-116C40-90 20-84 0-80C30-110 30-170 0-200Z" fill={wet.has('lemons') ? TONE.leafShade : '#8FBB8A'} opacity={0.8} />
          <ellipse cx={-26} cy={-166} rx={22} ry={10} fill={TONE.leafLight} opacity={0.8} />
          {wet.has('lemons') &&
            [[-46, -112], [-12, -150], [26, -124], [52, -96], [-22, -92], [8, -182]].map(([x, y], i) => (
              <Pop key={i} delay={i * 0.09}>
                <ellipse cx={x} cy={y} rx={13} ry={16} fill={TONE.lemon} />
                <ellipse cx={x + 4} cy={y + 4} rx={8} ry={10} fill={TONE.lemonShade} opacity={0.6} />
                <circle cx={x - 4} cy={y - 6} r={3} fill="#fff" opacity={0.8} />
              </Pop>
            ))}
        </Jig>
        <Wanted x={0} y={-70} r={104} on={!wet.has('lemons')} />
      </g>

      {/* The bathtub's side, over Cesare's legs. */}
      <g transform={`translate(${tub.x} ${tub.y})`}>
        {full &&
          [[-70, -22, 15], [-44, -30, 12], [58, -24, 16], [78, -16, 11], [30, -30, 10]].map(([x, y, r], i) => (
            <Pop key={i} delay={i * 0.07}>
              <circle cx={x} cy={y} r={r} fill="#fff" opacity={0.95} />
            </Pop>
          ))}
        <path d="M-108-12H108C108 30 84 58 40 58H-40C-84 58-108 30-108-12Z" fill="#FFFFFF" />
        <path d="M40-12H108C108 30 84 58 40 58H10C50 44 50 10 40-12Z" fill="#E7DEEC" />
        <path d="M-100 8C-60 20 60 20 100 8" fill="none" stroke="#FF8FB8" strokeWidth={9} strokeLinecap="round" />
        <rect x={-116} y={-20} width={232} height={16} rx={8} fill="#fff" />
        <rect x={40} y={-20} width={76} height={16} rx={8} fill="#E7DEEC" />
        <path d="M-70 54l-8 22h18l4-20ZM70 54l8 22h-18l-4-20Z" fill={TONE.gold} />
        {full && (
          <Pop delay={0.3}>
            <g transform="translate(74 -34)">
              <ellipse cx={0} cy={0} rx={17} ry={12} fill={TONE.gold} />
              <circle cx={10} cy={-13} r={10} fill={TONE.gold} />
              <path d="M18-14l10 2l-10 4Z" fill="#F29A3D" />
              <circle cx={12} cy={-15} r={2.2} fill={TONE.ink} />
            </g>
          </Pop>
        )}
        <Wanted x={0} y={-20} r={128} on={!full} />
      </g>

      {/* Gino's bird bath: a stone bowl on a stem. */}
      <g transform={`translate(${bath.x} ${bath.y})`}>
        <path d="M-16 0H16L24 70H-24Z" fill={TONE.stone} />
        <path d="M4 0H16L24 70H10Z" fill={TONE.stoneShade} />
        <rect x={-40} y={64} width={80} height={16} rx={8} fill={TONE.stoneShade} />
        <path d="M-84-22H84C84 0 54 14 0 14C-54 14-84 0-84-22Z" fill={TONE.stone} />
        <path d="M30-22H84C84 0 54 14 0 14C40 6 40-10 30-22Z" fill={TONE.stoneShade} />
        <ellipse cx={0} cy={-22} rx={84} ry={15} fill={TONE.stoneLight} />
        <ellipse cx={0} cy={-21} rx={70} ry={10} fill={wet.has('bath') ? TONE.water : TONE.stoneDeep} />
        {wet.has('bath') && <Ripple cx={0} cy={-21} rx={64} ry={9} every={1.5} />}
        <Wanted x={0} y={-30} r={112} on={!wet.has('bath')} />
      </g>
      <Wanted x={geo.goal.x} y={geo.goal.y + 4} r={92} on />
    </g>
  )
}
