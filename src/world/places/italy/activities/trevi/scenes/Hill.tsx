// The hill: a sunny meadow seen from the front, the spring under its rock at the top, the stone channel that leads
// to Rome at the bottom. Back = the ground the water runs over; Front = what stands on it.
import { motion } from 'motion/react'
import { memo } from 'react'
import type { Geo } from '../geo'
import { Duck, Sheep } from './critters'
import { Cloud, Jig, Pop, Ripple, scatter, Sun, TONE, Wanted, type Poke } from './tones'

export interface SceneProps {
  geo: Geo
  wet: ReadonlySet<string>
  poke: Poke
  knocks: number
}

const Meadow = memo(function Meadow({ geo }: { geo: Geo }) {
  const { W, H } = geo.box
  const crest = geo.src.y - 96
  const rnd = scatter(7)
  const hill = `M-60 ${H + 10}V${crest + 190}C${W * 0.16} ${crest + 40} ${W * 0.34} ${crest} ${W * 0.5} ${crest}C${W * 0.66} ${crest} ${W * 0.84} ${crest + 40} ${W + 60} ${crest + 190}V${H + 10}Z`
  const inHill = (x: number, y: number) => y > crest + 60 + 150 * Math.abs(x / W - 0.5) ** 1.5 * 2.6
  const bits = Array.from({ length: Math.round((W * H) / 9000) }, () => ({ x: rnd() * W, y: crest + 40 + rnd() * (H - crest - 60), k: rnd(), r: rnd() })).filter((b) => inHill(b.x, b.y))
  return (
    <g>
      <rect width={W} height={H} fill="url(#trevi-sky)" />
      {/* Far mountains. */}
      <path d={`M-20 ${crest + 150}L${W * 0.1} ${crest + 30}L${W * 0.2} ${crest + 110}L${W * 0.3} ${crest + 60}L${W * 0.42} ${crest + 150}Z`} fill={TONE.far} />
      <path d={`M${W * 0.6} ${crest + 150}L${W * 0.74} ${crest + 20}L${W * 0.84} ${crest + 100}L${W * 0.92} ${crest + 50}L${W + 20} ${crest + 150}Z`} fill={TONE.far} />
      <path d={`M${W * 0.74} ${crest + 20}L${W * 0.84} ${crest + 100}L${W * 0.8} ${crest + 150}H${W * 0.72}Z`} fill={TONE.farShade} opacity={0.7} />
      <defs>
        <linearGradient id="trevi-meadow" gradientUnits="userSpaceOnUse" x1="0" y1={crest} x2="0" y2={H}>
          <stop offset="0" stopColor={TONE.grassLight} />
          <stop offset="0.45" stopColor={TONE.grass} />
          <stop offset="1" stopColor={TONE.grassShade} />
        </linearGradient>
      </defs>
      <path d={hill} fill="url(#trevi-meadow)" />
      {/* Soft bands of deeper grass, like terraces round the hill. */}
      {[0.3, 0.52, 0.76].map((k, i) => {
        const y = crest + (H - crest) * k
        return <path key={i} d={`M-60 ${y + 60}C${W * 0.25} ${y - 30} ${W * 0.75} ${y - 30} ${W + 60} ${y + 60}V${y + 120}C${W * 0.75} ${y + 20} ${W * 0.25} ${y + 20}-60 ${y + 120}Z`} fill={TONE.grassShade} opacity={0.28} />
      })}
      {bits.map((b, i) =>
        b.k < 0.5 ? (
          <path key={i} d={`M${b.x - 9} ${b.y}l5-14l4 12l5-16l4 18`} fill="none" stroke={TONE.grassDeep} strokeWidth={3.4} strokeLinecap="round" strokeLinejoin="round" opacity={0.55} />
        ) : b.k < 0.8 ? (
          <g key={i} transform={`translate(${b.x} ${b.y})`}>
            {[0, 72, 144, 216, 288].map((a) => (
              <ellipse key={a} cy={-6} rx={3.6} ry={5.6} fill="#fff" transform={`rotate(${a})`} />
            ))}
            <circle r={3.4} fill={TONE.gold} />
          </g>
        ) : (
          <circle key={i} cx={b.x} cy={b.y} r={6} fill={b.r < 0.5 ? '#FF8FB8' : '#FF7B7B'} />
        ),
      )}
    </g>
  )
})

export function HillBack({ geo, poke, wet }: SceneProps) {
  const sun = geo.things.find((t) => t.id === 'sun')!
  const cloud = geo.things.find((t) => t.id === 'cloud')!
  const pond = geo.things.find((t) => t.id === 'pond')!
  const g = geo.goal
  return (
    <g>
      <Meadow geo={geo} />
      <Sun x={sun.x} y={sun.y} poke={poke} />
      <Jig id="cloud" poke={poke} move="nudge" origin="50% 50%">
        <motion.g animate={{ x: [0, 30, 0] }} transition={{ repeat: Infinity, duration: 16, ease: 'easeInOut' }}>
          <Cloud x={cloud.x} y={cloud.y} s={1.2} />
        </motion.g>
      </Jig>
      {/* The pond's hollow: cracked mud until the water comes. */}
      <ellipse cx={pond.x} cy={pond.y + 8} rx={112} ry={62} fill={TONE.grassDeep} opacity={0.5} />
      <ellipse cx={pond.x} cy={pond.y} rx={104} ry={56} fill={wet.has('pond') ? TONE.waterDeep : TONE.mudShade} />
      <ellipse cx={pond.x} cy={pond.y - 5} rx={96} ry={48} fill={wet.has('pond') ? TONE.water : TONE.mud} />
      {!wet.has('pond') && <path d={`M${pond.x - 50} ${pond.y - 12}l22 10l-8 18M${pond.x + 10} ${pond.y - 30}l10 22l26 4M${pond.x + 24} ${pond.y + 22}l-18-8`} fill="none" stroke={TONE.mudShade} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />}
      {/* The stone channel at the foot of the hill: it runs off to Rome. */}
      <path d={`M${g.x - 96} ${g.y - 8}H${geo.box.W + 20}V${g.y + 64}H${g.x - 96}A36 36 0 0 1 ${g.x - 96} ${g.y - 8}Z`} fill={TONE.stoneDeep} />
      <path d={`M${g.x - 96} ${g.y - 20}H${geo.box.W + 20}V${g.y + 50}H${g.x - 96}A35 35 0 0 1 ${g.x - 96} ${g.y - 20}Z`} fill={TONE.stone} />
      <path d={`M${g.x - 84} ${g.y - 4}H${geo.box.W + 20}V${g.y + 34}H${g.x - 84}A19 19 0 0 1 ${g.x - 84} ${g.y - 4}Z`} fill={TONE.stoneDeep} />
    </g>
  )
}

function Rock({ r, cap }: { r: number; cap?: boolean }) {
  return (
    <g>
      <ellipse cx={4} cy={r * 0.78} rx={r * 1.05} ry={r * 0.26} fill="#3F7F5A" opacity={0.25} />
      <path d={`M${-r} ${r * 0.5}C${-r * 1.1} ${-r * 0.3} ${-r * 0.5} ${-r} ${r * 0.05} ${-r}C${r * 0.7} ${-r} ${r * 1.1} ${-r * 0.3} ${r} ${r * 0.5}C${r * 0.9} ${r * 0.95} ${-r * 0.9} ${r * 0.95} ${-r} ${r * 0.5}Z`} fill={TONE.rock} />
      <path d={`M${r * 0.05} ${-r}C${r * 0.7} ${-r} ${r * 1.1} ${-r * 0.3} ${r} ${r * 0.5}C${r * 0.94} ${r * 0.9} ${r * 0.2} ${r * 0.92} ${-r * 0.2} ${r * 0.88}C${r * 0.5} ${r * 0.5} ${r * 0.6} ${-r * 0.3} ${r * 0.05} ${-r}Z`} fill={TONE.rockShade} />
      <path d={`M${-r * 0.66} ${-r * 0.3}C${-r * 0.5} ${-r * 0.66} ${-r * 0.2} ${-r * 0.8} ${r * 0.05} ${-r * 0.78}`} fill="none" stroke={TONE.rockLight} strokeWidth={r * 0.13} strokeLinecap="round" />
      {cap && <path d={`M${-r * 0.2} ${r * 0.1}l${r * 0.2} ${-r * 0.3}l${r * 0.16} ${r * 0.24}`} fill="none" stroke={TONE.rockShade} strokeWidth={4} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  )
}

function Sunflower({ x, h, up, delay }: { x: number; h: number; up: boolean; delay: number }) {
  return (
    <motion.g animate={{ rotate: up ? 0 : x < 0 ? -16 : 16, scaleY: up ? 1 : 0.8 }} transition={{ type: 'spring', bounce: 0.5, delay }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
      <path d={`M${x} 0V${-h}`} stroke={up ? TONE.leafShade : '#9BB07A'} strokeWidth={7} strokeLinecap="round" />
      <ellipse cx={x + 14} cy={-h * 0.45} rx={16} ry={8} fill={up ? TONE.leaf : '#B5C48F'} transform={`rotate(-24 ${x + 14} ${-h * 0.45})`} />
      <g transform={`translate(${x} ${-h})`}>
        {Array.from({ length: 10 }, (_, i) => (
          <ellipse key={i} cy={-21} rx={8} ry={13} fill={up ? TONE.gold : '#D9BE74'} transform={`rotate(${i * 36})`} />
        ))}
        <circle r={15} fill={up ? '#A46E4B' : '#9C8266'} />
        <circle cx={-4} cy={-4} r={5} fill={up ? '#C99266' : '#B39A7E'} />
      </g>
    </motion.g>
  )
}

export function HillFront({ geo, wet, poke, knocks }: SceneProps) {
  const thing = (id: string) => geo.things.find((t) => t.id === id)!
  const flowers = thing('flowers')
  const pond = thing('pond')
  const sheep = thing('sheep')
  const s = geo.src
  const g = geo.goal
  const open = knocks >= 3
  return (
    <g>
      {/* The spring: a ring of stones, the water bubbling in the middle once its rock is off. */}
      <g transform={`translate(${s.x} ${s.y})`}>
        <ellipse cx={0} cy={18} rx={96} ry={44} fill={TONE.grassDeep} opacity={0.45} />
        {open && <ellipse cx={0} cy={6} rx={62} ry={30} fill={TONE.waterDeep} />}
        {open && <ellipse cx={0} cy={2} rx={54} ry={24} fill={TONE.water} />}
        {[[-74, 8, 26], [-48, -22, 24], [52, -20, 25], [78, 8, 24]].map(([x, y, r], i) => (
          <g key={i} transform={`translate(${x} ${y})`}>
            <Rock r={r} />
          </g>
        ))}
        {!open && (
          <motion.g key={knocks} animate={knocks ? { rotate: [0, -7 * knocks, 6 * knocks, -3, 0], y: [0, -8 * knocks, 0] } : { y: [0, -3, 0] }} transition={knocks ? { duration: 0.5 } : { repeat: Infinity, duration: 1.1 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}>
            <g transform="translate(0 -14)">
              <Rock r={66} cap={knocks > 0} />
            </g>
            {knocks > 1 && <path d="M-8-44l14 18l-10 14l12 16" fill="none" stroke={TONE.rockShade} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />}
          </motion.g>
        )}
        {!open &&
          [-58, -20, 30, 64].map((x, i) => (
            <motion.circle key={i} cx={x} cy={44} r={7 + (i % 2) * 3} fill={TONE.waterLight} stroke={TONE.water} strokeWidth={3} initial={{ y: 0, opacity: 0 }} animate={{ y: [0, -30], opacity: [0, 1, 0] }} transition={{ repeat: Infinity, duration: 1.3, delay: i * 0.33 }} />
          ))}
        {open && (
          <motion.g initial={{ x: 0, y: -14, rotate: 0 }} animate={{ x: 132, y: 2, rotate: 68 }} transition={{ type: 'spring', bounce: 0.45 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }}>
            <Rock r={50} cap />
          </motion.g>
        )}
      </g>

      {geo.rocks.map((r, i) => (
        <g key={i} transform={`translate(${r.x} ${r.y})`}>
          <Jig id={`rock${i}`} poke={poke} move="squash">
            <Rock r={r.r} />
          </Jig>
        </g>
      ))}

      <g transform={`translate(${flowers.x} ${flowers.y + 56})`}>
        <ellipse cx={0} cy={0} rx={96} ry={22} fill={TONE.grassDeep} opacity={0.4} />
        <Jig id="flowers" poke={poke}>
          {[[-62, 96], [-28, 128], [8, 104], [44, 136], [72, 92]].map(([x, h], i) => (
            <Sunflower key={i} x={x} h={h} up={wet.has('flowers')} delay={i * 0.08} />
          ))}
        </Jig>
        <Wanted x={0} y={-56} r={104} on={open && !wet.has('flowers')} />
      </g>

      <g transform={`translate(${pond.x} ${pond.y})`}>
        <Wanted x={0} y={0} r={118} on={open && !wet.has('pond')} />
        {wet.has('pond') && (
          <>
            <Pop>
              <ellipse cx={-52} cy={14} rx={24} ry={11} fill={TONE.leaf} />
              <path d="M-52 14L-34 6" stroke={TONE.water} strokeWidth={4} />
              <circle cx={-56} cy={8} r={7} fill="#FF8FB8" />
            </Pop>
            <Ripple cx={20} cy={8} rx={56} ry={12} every={1.8} />
          </>
        )}
        <g transform={`translate(18 ${wet.has('pond') ? 12 : 20})`}>
          <Jig id="pond" poke={poke} move="hop">
            <Duck swim={wet.has('pond')} />
          </Jig>
        </g>
      </g>

      <g transform={`translate(${sheep.x} ${sheep.y + 46})`}>
        <Jig id="sheep" poke={poke} move="hop">
          <Sheep clean={wet.has('sheep')} />
        </Jig>
      </g>

      {/* The channel's mouth: a little stone arch the water runs in under. */}
      <g transform={`translate(${g.x} ${g.y})`}>
        <Wanted x={0} y={6} r={84} on={open} />
      </g>
    </g>
  )
}
