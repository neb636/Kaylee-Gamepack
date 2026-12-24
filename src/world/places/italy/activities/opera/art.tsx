// The opera's look, drawn in code in Italy's sticker style (../../STYLE.md): one warm brown outline (INK), flat pastel
// fills, at most one shade band, kawaii faces. The audience, the pigeon, the baby owl and the star have no outline: a
// base, a shade (right and underneath) and a light tone (top left). One straight-on, eye-level camera from the audience, like the other
// Italy scenes. The Arena di Verona: the four arches of its "Ala" on the rim, pink stone terraces where the audience
// lights little candles, a stage with red curtains, the backs of the audience's heads in front.
import { useId, type CSSProperties } from 'react'
import { BLUSH, EYE, INK } from '../../puppets/ink'

const STONE = '#F6CDB0'
const STONE_SHADE = '#E9B293'
const STONE_DARK = '#C98B6B'
const STAGE = '#E4A77A'
const STAGE_SHADE = '#CF8C60'
const CURTAIN = '#E8574F'
const CURTAIN_SHADE = '#C9423D'

/** The sky's stars (they come out as the candles light the arena). */
export function Stars({ W, H, night }: { W: number; H: number; night: number }) {
  const stars = Array.from({ length: 26 }, (_, i) => ({ x: ((i * 137.5) % 100) / 100, y: ((i * 61.8) % 100) / 100, r: 2 + (i % 3) }))
  return (
    <svg width={W} height={H} style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: night, transition: 'opacity 2s' }} aria-hidden>
      {stars.map((s, i) => (
        <circle key={i} cx={s.x * W} cy={s.y * H} r={s.r} fill="#FFF4C8">
          <animate attributeName="opacity" values="1;0.35;1" dur={`${2 + (i % 4) * 0.7}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </svg>
  )
}

/** A kawaii moon: closes one eye when she winks (`wink`). */
export function Moon({ r, wink }: { r: number; wink: boolean }) {
  return (
    <svg viewBox="-60 -60 120 120" width={r * 2} height={r * 2} style={{ display: 'block', overflow: 'visible' }}>
      <circle r={54} fill="#FFF4C8" />
      <path d="M20 -50 A54 54 0 0 1 -20 50 A66 66 0 0 0 20 -50Z" fill="#F6E1A0" />
      <circle cx={18} cy={-20} r={9} fill="#F0D88C" />
      <circle cx={-22} cy={22} r={6} fill="#F0D88C" />
      <circle cx={-14} cy={4} r={4.5} fill={EYE} />
      {wink ? <path d="M8 4 q6 -6 12 0" fill="none" stroke={EYE} strokeWidth={4} strokeLinecap="round" /> : <circle cx={14} cy={4} r={4.5} fill={EYE} />}
      <ellipse cx={-26} cy={14} rx={7} ry={4} fill={BLUSH} />
      <ellipse cx={26} cy={14} rx={7} ry={4} fill={BLUSH} />
      <path d="M-6 16 q6 6 12 0" fill="none" stroke={EYE} strokeWidth={3.5} strokeLinecap="round" />
    </svg>
  )
}

/** The arena: the Ala's four arches against the sky on the right, three pink stone terraces, the stage and curtains. */
export function Arena({ W, standsTop, stageBack, stageFront, top }: { W: number; standsTop: number; stageBack: number; stageFront: number; top: number }) {
  const rows = 3
  const terraceH = (stageBack - standsTop) / rows
  // The Ala: four tall arches (two storeys) standing on the rim, all that's left of the arena's outer ring.
  const alaH = Math.min((standsTop - top) * 0.85, terraceH * 2.4)
  const alaW = Math.min(W * 0.3, alaH * 1.25)
  const alaX = W * 0.6
  const arch = alaW / 4
  return (
    <svg width={W} height={stageFront + 8} style={{ position: 'absolute', left: 0, top: 0, pointerEvents: 'none', overflow: 'visible' }} aria-hidden>
      {/* The Ala */}
      <g transform={`translate(${alaX}, ${standsTop - alaH})`}>
        <rect x={0} y={0} width={alaW} height={alaH + 10} fill={STONE} stroke={INK} strokeWidth={4} strokeLinejoin="round" rx={6} />
        <rect x={0} y={alaH * 0.48} width={alaW} height={alaH * 0.06} fill={STONE_SHADE} stroke={INK} strokeWidth={3} />
        {[0, 1, 2, 3].map((i) =>
          [0, 1].map((k) => {
            const x = i * arch + arch * 0.18
            const w = arch * 0.64
            const y = k === 0 ? alaH * 0.1 : alaH * 0.6
            const h = k === 0 ? alaH * 0.34 : alaH * 0.4
            return <path key={`${i}${k}`} d={`M${x} ${y + h} V${y + w / 2} a${w / 2} ${w / 2} 0 0 1 ${w} 0 V${y + h} Z`} fill="#5B4A8F" fillOpacity={0.55} stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
          }),
        )}
      </g>
      {/* The terraces: three rows of stone seats, each a little lighter on its top edge. */}
      {Array.from({ length: rows }, (_, r) => {
        const y = standsTop + r * terraceH
        return (
          <g key={r}>
            <path d={`M-10 ${y + 6} Q${W / 2} ${y - 8} ${W + 10} ${y + 6} V${y + terraceH + 4} H-10 Z`} fill={r % 2 ? STONE_SHADE : STONE} stroke={INK} strokeWidth={4} strokeLinejoin="round" />
            <path d={`M-10 ${y + 14} Q${W / 2} ${y} ${W + 10} ${y + 14}`} fill="none" stroke="#FFE7D6" strokeWidth={5} strokeLinecap="round" opacity={0.8} />
            {/* The stairs between the seats. */}
            {[0.22, 0.5, 0.78].map((f) => (
              <rect key={f} x={W * f - 9} y={y + 6} width={18} height={terraceH - 2} fill={STONE_DARK} opacity={0.35} />
            ))}
          </g>
        )
      })}
      {/* The stage: planks, a front edge in shade. */}
      <rect x={-10} y={stageBack} width={W + 20} height={stageFront - stageBack} fill={STAGE} stroke={INK} strokeWidth={5} />
      {[0.33, 0.62].map((f) => (
        <line key={f} x1={0} x2={W} y1={stageBack + (stageFront - stageBack) * f} y2={stageBack + (stageFront - stageBack) * f} stroke={STAGE_SHADE} strokeWidth={3} />
      ))}
      <rect x={-10} y={stageFront - 14} width={W + 20} height={14} fill={STAGE_SHADE} stroke={INK} strokeWidth={4} />
    </svg>
  )
}

/** One red curtain at the side of the stage (`side` -1 left, 1 right); it sways when poked. */
export function Curtain({ w, h }: { w: number; h: number }) {
  return (
    <svg viewBox="0 0 100 400" preserveAspectRatio="none" width={w} height={h} style={{ display: 'block', overflow: 'visible' }}>
      <path d="M0 0 H100 C90 120 70 220 82 400 H0 Z" fill={CURTAIN} stroke={INK} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <path d="M30 0 C30 140 22 260 30 400 M62 0 C58 120 50 240 56 400" fill="none" stroke={CURTAIN_SHADE} strokeWidth={4} vectorEffect="non-scaling-stroke" />
      <path d="M0 250 Q50 236 92 262" fill="none" stroke="#FFC83D" strokeWidth={6} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
    </svg>
  )
}

/** A little candle on the terraces: lit (flame and glow) or waiting. */
export function Candle({ lit, size }: { lit: boolean; size: number }) {
  return (
    <svg viewBox="-20 -34 40 54" width={size} height={size * 1.35} style={{ display: 'block', overflow: 'visible' }}>
      {lit && <circle cx={0} cy={-16} r={24} fill="#FFD84A" opacity={0.45} />}
      <rect x={-7} y={-6} width={14} height={22} rx={3} fill={lit ? '#FFF7F0' : '#E9D6CC'} stroke={INK} strokeWidth={3} />
      <line x1={0} y1={-6} x2={0} y2={-12} stroke={INK} strokeWidth={2.5} strokeLinecap="round" />
      {lit && (
        <path d="M0 -30 C7 -20 8 -14 0 -10 C-8 -14 -7 -20 0 -30 Z" fill="#FFC83D" stroke={INK} strokeWidth={2.5} strokeLinejoin="round">
          <animateTransform attributeName="transform" type="scale" values="1 1;0.9 1.1;1 1" dur="0.6s" repeatCount="indefinite" additive="sum" />
        </path>
      )}
    </svg>
  )
}

// The same tones as Civetta (../../puppets/Civetta.tsx).
const OWL = {
  brown: '#BF906B', light: '#D3A884', shade: '#A27553', deep: '#875C42', speck: '#F9E8D0', cream: '#FBECD6', creamShade: '#EBCDA9',
  chevron: '#C4946C', face: '#F8E4C9', faceShade: '#EACBA6', iris: '#FFE04A', irisShade: '#F5B52E', beak: '#F9AE7C', beakShade: '#E88C58',
}
const OWL_BODY = 'M0 -52 C32 -52 50 -28 50 6 C50 42 30 64 0 64 C-30 64 -50 42 -50 6 C-50 -28 -32 -52 0 -52 Z'
const OWL_BELLY = 'M0 4 C20 4 31 18 31 34 C31 50 18 58 0 58 C-18 58 -31 50 -31 34 C-31 18 -20 4 0 4 Z'

/** The baby owl in the stands: eyes from wide open (1) to asleep (0); round and startled when the band is too loud. */
export function BabyOwl({ open, startled, size }: { open: number; startled: boolean; size: number }) {
  const id = useId()
  const o = startled ? 1 : Math.max(0, Math.min(1, open))
  const asleep = o < 0.12
  const r = startled ? 19 : 17
  // The lid comes down over the eye from the top: the corners of its curved edge are `lid` below the middle.
  const lid = r * (0.7 - o * 1.7)
  const lidW = Math.sqrt(r * r - lid * lid)
  return (
    <svg viewBox="-60 -70 120 140" width={size} height={size * 1.17} style={{ display: 'block', overflow: 'visible' }}>
      <clipPath id={`${id}b`}>
        <path d={OWL_BODY} />
      </clipPath>
      <clipPath id={`${id}t`}>
        <path d={OWL_BELLY} />
      </clipPath>
      <path d="M-24 58 h20 v8 a4 4 0 0 1 -6.7 3 a4 4 0 0 1 -6.6 0 a4 4 0 0 1 -6.7 -3 Z" fill={OWL.beak} />
      <path d="M4 58 h20 v8 a4 4 0 0 1 -6.7 3 a4 4 0 0 1 -6.6 0 a4 4 0 0 1 -6.7 -3 Z" fill={OWL.beakShade} />
      <path d="M-42 -26 C-45 -42 -46 -56 -43 -65 Q-41 -69 -37 -66 C-28 -60 -18 -54 -10 -48 Z" fill={OWL.light} />
      <path d="M42 -26 C45 -42 46 -56 43 -65 Q41 -69 37 -66 C28 -60 18 -54 10 -48 Z" fill={OWL.shade} />
      <path d={OWL_BODY} fill={OWL.brown} />
      <g clipPath={`url(#${id}b)`}>
        <path d="M-60 -10 C-44 -34 -20 -44 14 -52 L0 -70 H-60 Z" fill={OWL.light} />
        <path d="M34 -60 C46 -20 44 16 28 36 C12 54 -20 58 -50 40 V80 H60 V-60 Z" fill={OWL.shade} />
      </g>
      <path d="M-14 -44 v3 M0 -46 v3 M14 -44 v3 M-7 -38 v3 M7 -38 v3" stroke={OWL.speck} strokeWidth={4} strokeLinecap="round" />
      <path d={OWL_BELLY} fill={OWL.cream} />
      <path clipPath={`url(#${id}t)`} d="M24 0 C28 30 16 52 -26 52 V70 H40 V0 Z M-40 0 H40 V14 C20 22 -20 22 -40 14 Z" fill={OWL.creamShade} />
      <path d="M-12 27 l4 4 l4 -4 M4 27 l4 4 l4 -4 M-20 37 l4 4 l4 -4 M-4 37 l4 4 l4 -4 M12 37 l4 4 l4 -4 M-12 47 l4 4 l4 -4 M4 47 l4 4 l4 -4" fill="none" stroke={OWL.chevron} strokeWidth={2.6} strokeLinecap="round" strokeLinejoin="round" />
      {/* wings folded at the sides, over the belly's edge */}
      <path d="M-46 -2 C-58 14 -59 38 -46 54 C-35 48 -30 26 -36 6 Z" fill={OWL.light} />
      <path d="M46 -2 C58 14 59 38 46 54 C35 48 30 26 36 6 Z" fill={OWL.deep} />
      <path d="M-46 14 v3 M-49 26 v3 M-42 24 v3 M-45 37 v3" stroke={OWL.speck} strokeWidth={3.6} strokeLinecap="round" />
      <path d="M46 14 v3 M49 26 v3 M42 24 v3 M45 37 v3" stroke={OWL.creamShade} strokeWidth={3.6} strokeLinecap="round" />
      {/* the face: a soft heart round the eyes */}
      <path d="M0 -30 C10 -41 42 -42 44 -16 C45 6 20 17 0 11 C-20 17 -45 6 -44 -16 C-42 -42 -10 -41 0 -30 Z" fill={OWL.faceShade} />
      <path d="M0 -30 C10 -41 40 -41 41 -17 C41 2 19 13 0 7 C-20 13 -45 4 -44 -16 C-42 -42 -10 -41 0 -30 Z" fill={OWL.face} />
      <ellipse cx={-32} cy={4} rx={8} ry={4.5} fill={BLUSH} />
      <ellipse cx={32} cy={4} rx={8} ry={4.5} fill={BLUSH} />
      {[-19, 19].map((x) => (
        <g key={x} transform={`translate(${x} -15)`}>
          {asleep ? (
            <>
              <circle r={r} fill={OWL.faceShade} />
              <path d="M-10 2 Q0 11 10 2" fill="none" stroke={EYE} strokeWidth={4} strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle r={r} fill={OWL.irisShade} />
              <circle cy={1} r={r - 2} fill={OWL.iris} />
              <circle r={startled ? 10 : 11} fill={EYE} />
              <circle cx={-3.5} cy={-4} r={3.8} fill="#fff" />
              <circle cx={4} cy={4.5} r={1.8} fill="#fff" />
              {o < 1 && (
                <>
                  <path d={`M${-lidW - 0.5} ${lid} A${r + 0.5} ${r + 0.5} 0 ${lid > 0 ? 1 : 0} 1 ${lidW + 0.5} ${lid} Q0 ${lid + lidW * 0.5} ${-lidW - 0.5} ${lid} Z`} fill={OWL.faceShade} />
                  <path d={`M${-lidW} ${lid} Q0 ${lid + lidW * 0.5} ${lidW} ${lid}`} fill="none" stroke={OWL.shade} strokeWidth={2.6} strokeLinecap="round" />
                </>
              )}
            </>
          )}
        </g>
      ))}
      <path d="M-7 -4 Q0 -9 7 -4 Q5 6 0 11 Q-5 6 -7 -4 Z" fill={OWL.beak} />
      <path d="M1 -6.5 Q5 -6.5 7 -4 Q5 6 0 11 Q3 2 1 -6.5 Z" fill={OWL.beakShade} />
    </svg>
  )
}

/** A pigeon on the arena's rim (Gino's cousin, in Gino's tones: ../../puppets/Gino.tsx). */
export function Pigeon({ size }: { size: number }) {
  return (
    <svg viewBox="-50 -44 100 80" width={size} height={size * 0.8} style={{ display: 'block', overflow: 'visible' }}>
      <path d="M11 26 h5 v7 c3 0 3 4 0 4 h-11 c-3 0 -2 -4 1 -4 h5 Z" fill="#DD7342" />
      <path d="M-5 26 h5 v7 c3 0 3 4 0 4 h-11 c-3 0 -2 -4 1 -4 h5 Z" fill="#F58E57" />
      {/* tail, then the body: shade first, the lit part on top */}
      <path d="M24 0 L50 -8 Q55 -8 55 -3 L52 12 Q50 17 45 16 L22 20 Z" fill="#6A68A6" />
      <path d="M24 0 L44 -6 L46 5 L22 14 Z" fill="#8F8DC4" />
      <path d="M-40 -14 C-42 10 -30 31 2 31 C28 31 42 18 40 4 C30 -8 6 -8 -6 -18 Z" fill="#ABA8D3" />
      <path d="M-40 -14 C-42 8 -30 24 -4 24 C16 24 30 16 34 1 C22 -7 4 -9 -6 -18 Z" fill="#CBC9E8" />
      {/* the shiny neck: green over purple */}
      <path d="M-40.5 -12 C-41 -5 -40 2 -37 7 q5 4 9 0 q5 4 9 -1 q5 2 8 -4 q4 0 6 -7 L-8 -20 Z" fill="#A779CF" />
      <path d="M-40.5 -14 C-41 -8 -40.5 -4 -39 0 q5 4 9 0 q5 3 9 -1 q5 1 8 -5 q3 0 5 -5 L-10 -22 Z" fill="#6FC3A4" />
      <circle cx={-24} cy={-19} r={18.5} fill="#838BC4" />
      <ellipse cx={-25.5} cy={-20.5} rx={17} ry={16.8} fill="#9BA3D6" />
      <path d="M-38 -24 C-36 -32 -30 -35 -23 -35 C-28 -32 -33 -29 -38 -24 Z" fill="#B4BAE4" />
      {/* the folded wing, three rows of feathers */}
      <path d="M-10 4 C2 -7 24 -4 46 14 Q48 18 43 18 Q42 23 36 21 C14 27 -10 22 -10 4 Z" fill="#6A68A6" />
      <path d="M-10 4 C2 -7 22 -4 35 8 q0 6 -7 5 q-3 6 -9 3 q-5 5 -10 0 C-3 17 -10 12 -10 4 Z" fill="#9D9BCF" />
      <path d="M-10 4 C-2 -6 12 -5 22 2 q0 6 -6 5 q-3 5 -9 2 q-5 3 -9 0 Q-8 9 -10 4 Z" fill="#CFCDEC" />
      <path d="M-40 -15 L-51 -11 Q-52 -8 -48 -8 L-39 -9 Z" fill="#EC9548" />
      <path d="M-40 -18 Q-49 -17 -52 -10 Q-46 -12 -38 -11 Z" fill="#F9B45F" />
      <ellipse cx={-40.5} cy={-17.5} rx={3.6} ry={2.6} fill="#FFF7F0" />
      <circle cx={-29} cy={-22} r={6.6} fill="#fff" />
      <circle cx={-29.6} cy={-21.8} r={5.2} fill={EYE} />
      <circle cx={-31.2} cy={-24} r={1.9} fill="#fff" />
      <ellipse cx={-25} cy={-10.5} rx={5} ry={3} fill={BLUSH} />
    </svg>
  )
}

const HEADS = [
  { fur: '#D9CCFF', shade: '#B9A8EA', light: '#EDE6FF', ears: 'bunny' },
  { fur: '#FFC2A8', shade: '#EC9C88', light: '#FFDCCB', ears: 'cat' },
  { fur: '#C9A27A', shade: '#A67D5D', light: '#DFBF9B', ears: 'bear' },
  { fur: '#A8DCFF', shade: '#7DB6E8', light: '#CFEDFF', ears: 'cat' },
  { fur: '#FF8FB8', shade: '#E56C9C', light: '#FFB5D0', ears: 'bunny' },
  { fur: '#FBEA9A', shade: '#E5C468', light: '#FFF6C8', ears: 'bear' },
] as const
/** The left ear from behind; the right one is its mirror, in the shade. */
const HEAD_EARS = {
  bunny: 'M-27 -14 C-38 -40 -35 -72 -23 -73 C-9 -74 -4 -48 -6 -22 Z',
  cat: 'M-41 2 C-41 -20 -37 -42 -33 -49 Q-30 -53 -26 -50 L0 -30 Z',
  bear: 'M-45 -30 a16 16 0 1 1 32 0 a16 16 0 1 1 -32 0 Z',
}
const HEAD_BACK = 'M-47 60 C-51 8 -42 -34 0 -35 C42 -34 51 8 47 60 Z'

/** The back of an audience member's head in the front row: a bunny, a kitten or a bear cub. */
export function CrowdHead({ i, size }: { i: number; size: number }) {
  const h = HEADS[i % HEADS.length]
  const id = useId()
  return (
    <svg viewBox="-50 -70 100 130" width={size} height={size * 1.3} style={{ display: 'block', overflow: 'visible' }}>
      <clipPath id={id}>
        <path d={HEAD_BACK} />
      </clipPath>
      <path d={HEAD_EARS[h.ears]} fill={h.fur} />
      <path d={HEAD_EARS[h.ears]} fill={h.shade} transform="scale(-1 1)" />
      <path d={HEAD_BACK} fill={h.fur} />
      <g clipPath={`url(#${id})`}>
        <path d="M22 -40 C40 -8 38 34 22 70 H60 V-40 Z" fill={h.shade} />
        <path d="M-56 14 C-46 -12 -26 -26 12 -34 L0 -50 H-60 Z" fill={h.light} />
        {/* the shoulders, in the soft shade under the head */}
        <path d="M-60 26 C-34 50 34 50 60 26 V70 H-60 Z" fill={h.shade} />
        <path d="M-60 40 C-44 44 -30 52 -18 70 H-60 Z" fill={h.fur} />
      </g>
    </svg>
  )
}

/** The conductor's podium, with its music stand. */
export function Podium({ w, h, style }: { w: number; h: number; style?: CSSProperties }) {
  return (
    <svg viewBox="0 0 100 120" preserveAspectRatio="none" width={w} height={h} style={{ display: 'block', overflow: 'visible', ...style }}>
      <path d="M8 18 H92 L86 120 H14 Z" fill="#B07A52" stroke={INK} strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
      <rect x={2} y={8} width={96} height={14} rx={5} fill="#C98B5B" stroke={INK} strokeWidth={5} vectorEffect="non-scaling-stroke" />
      <path d="M32 50 H68 M30 72 H70" stroke="#8A5A3C" strokeWidth={5} vectorEffect="non-scaling-stroke" strokeLinecap="round" />
      <circle cx={50} cy={60} r={7} fill="#FFC83D" stroke={INK} strokeWidth={3} vectorEffect="non-scaling-stroke" />
    </svg>
  )
}

const STAR = 'M-4.5 -44 Q0 -53 4.5 -44 L13 -24 Q15 -19 20 -18.5 L43 -17 Q52 -15 45.5 -8.5 L28 6.5 Q24 10 25.5 15 L32 36 Q34 46 25 41 L5 28.5 Q0 25.5 -5 28.5 L-25 41 Q-34 46 -32 36 L-25.5 15 Q-24 10 -28 6.5 L-45.5 -8.5 Q-52 -15 -43 -17 L-20 -18.5 Q-15 -19 -13 -24 Z'

/** A kawaii star (the wand's tip and the Trevi wishing star). */
export function StarFace({ size, glow = false }: { size: number; glow?: boolean }) {
  const id = useId()
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ display: 'block', overflow: 'visible', filter: glow ? 'drop-shadow(0 0 10px #FFF2A8)' : undefined }}>
      <clipPath id={id}>
        <path d={STAR} />
      </clipPath>
      <path d={STAR} fill="#F5B93F" />
      <g clipPath={`url(#${id})`}>
        <path d={STAR} fill="#FFDB66" transform="translate(-5 -7)" />
        <path d="M-3 -40 Q-4 -46 0 -45 L-10 -20 Q-12 -14 -18 -13.5 L-38 -12 Q-46 -13 -40 -15 L-21 -16.5 Q-14 -17 -12 -22 Z" fill="#FFF0AE" />
      </g>
      {[-10, 10].map((x) => (
        <g key={x}>
          <ellipse cx={x} cy={-2} rx={4.4} ry={5.4} fill={EYE} />
          <circle cx={x - 1.4} cy={-4} r={1.7} fill="#fff" />
        </g>
      ))}
      <path d="M-5 7 q5 5 10 0" fill="none" stroke={EYE} strokeWidth={3} strokeLinecap="round" />
      <ellipse cx={-18} cy={7} rx={5.5} ry={3.4} fill="#FFAFA6" />
      <ellipse cx={18} cy={7} rx={5.5} ry={3.4} fill="#FFAFA6" />
    </svg>
  )
}

/** A red rose thrown onto the stage. */
export function Rose({ size }: { size: number }) {
  return (
    <svg viewBox="-40 -40 80 100" width={size} height={size * 1.25} style={{ display: 'block', overflow: 'visible' }}>
      <path d="M0 10 Q-6 34 0 56" fill="none" stroke={INK} strokeWidth={10} strokeLinecap="round" />
      <path d="M0 10 Q-6 34 0 56" fill="none" stroke="#5DBB7A" strokeWidth={5} strokeLinecap="round" />
      <path d="M-2 34 Q-22 26 -24 38 Q-12 44 -2 38 Z" fill="#5DBB7A" stroke={INK} strokeWidth={3.5} strokeLinejoin="round" />
      <circle r={24} fill="#E8574F" stroke={INK} strokeWidth={4.5} />
      <path d="M-12 -4 Q0 -18 12 -4 Q4 8 -6 2 Q2 -6 6 -2" fill="none" stroke="#B83A35" strokeWidth={3.5} strokeLinecap="round" />
    </svg>
  )
}

/** One of the Frecce Tricolori: a chubby blue jet, nose to the right. */
export function Jet({ size }: { size: number }) {
  return (
    <svg viewBox="-60 -24 120 48" width={size} height={size * 0.4} style={{ display: 'block', overflow: 'visible' }}>
      <path d="M-40 -2 L-56 -20 L-34 -8 Z" fill="#4F74D0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M-50 0 C-50 -12 30 -14 52 0 C30 14 -50 12 -50 0 Z" fill="#6E95E6" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-6 4 L-22 22 L8 6 Z" fill="#4F74D0" stroke={INK} strokeWidth={4} strokeLinejoin="round" />
      <path d="M14 -8 C20 -12 32 -10 38 -4 L16 -3 Z" fill="#A8DCFF" stroke={INK} strokeWidth={3} strokeLinejoin="round" />
      <circle cx={22} cy={4} r={2.5} fill={EYE} />
    </svg>
  )
}

/** Nino's little upright piano. */
export function Piano({ w }: { w: number }) {
  return (
    <svg viewBox="0 0 120 90" width={w} height={w * 0.75} style={{ display: 'block', overflow: 'visible' }}>
      <rect x={6} y={4} width={108} height={60} rx={8} fill="#FF8FB8" stroke={INK} strokeWidth={5} />
      <rect x={18} y={12} width={84} height={18} rx={4} fill="#FFC4D8" stroke={INK} strokeWidth={3} />
      <rect x={2} y={44} width={116} height={18} rx={3} fill="#FFF7F0" stroke={INK} strokeWidth={4} />
      {[0, 1, 2, 3, 4, 5, 6].map((k) => k !== 2 && k !== 6 && <rect key={k} x={14 + k * 14} y={44} width={7} height={10} fill={INK} />)}
      <path d="M16 64 V86 M104 64 V86" stroke={INK} strokeWidth={6} strokeLinecap="round" />
    </svg>
  )
}

/** The picnic: a checked blanket with a pizza Margherita and gelato. */
export function Pizza({ size }: { size: number }) {
  return (
    <svg viewBox="-60 -60 120 120" width={size} height={size} style={{ display: 'block', overflow: 'visible' }}>
      <circle r={54} fill="#F2B872" stroke={INK} strokeWidth={5} />
      <circle r={44} fill="#E8574F" />
      {[
        [-18, -14],
        [16, -20],
        [4, 14],
        [-22, 20],
        [26, 12],
      ].map(([x, y], i) => (
        <ellipse key={i} cx={x} cy={y} rx={11} ry={9} fill="#FFF7F0" stroke={INK} strokeWidth={2.5} />
      ))}
      {[
        [-2, -28],
        [30, -4],
        [-34, 0],
        [12, 30],
      ].map(([x, y], i) => (
        <path key={i} d={`M${x - 7} ${y} q7 -9 14 0 q-7 9 -14 0 Z`} fill="#5DBB7A" stroke={INK} strokeWidth={2.5} />
      ))}
    </svg>
  )
}

export function Gelato({ size }: { size: number }) {
  return (
    <svg viewBox="-40 -60 80 120" width={size * 0.67} height={size} style={{ display: 'block', overflow: 'visible' }}>
      <path d="M-24 0 L0 56 L24 0 Z" fill="#F2B872" stroke={INK} strokeWidth={4.5} strokeLinejoin="round" />
      <path d="M-14 12 L8 34 M2 6 L14 18 M-6 30 L12 12" stroke="#D99A55" strokeWidth={3} />
      <circle cx={-12} cy={-10} r={18} fill="#FFC4D8" stroke={INK} strokeWidth={4.5} />
      <circle cx={12} cy={-10} r={18} fill="#8FE3C8" stroke={INK} strokeWidth={4.5} />
      <circle cx={0} cy={-32} r={18} fill="#FFF7F0" stroke={INK} strokeWidth={4.5} />
      <circle cx={2} cy={-52} r={6} fill="#E8574F" stroke={INK} strokeWidth={3} />
    </svg>
  )
}
