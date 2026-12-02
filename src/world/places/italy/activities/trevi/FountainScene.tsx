// The Trevi Fountain from the front, drawn by hand in code (scenes/tones.tsx has the look): the palace wall with its
// columns and big niche, the sea king in the middle, the rocks, the three shell bowls the water pours from and the
// wide basin. Dry, the basin is bare stone; full, the water falls, the jets arc and the basin is blue.
import { motion } from 'motion/react'
import { memo, useRef } from 'react'
import { useElementSize } from '../../../../../sdk'
import type { Pt } from './geo'
import { Cloud, Defs, Jig, scatter, TONE, type Poke } from './scenes/tones'

export interface FountainLayout {
  W: number
  H: number
  cx: number
  /** The basin's rim (the water's surface is an ellipse around here). */
  rimY: number
  bw: number
  /** The piazza's line under the basin wall. */
  gy: number
  fw: number
  fh: number
  /** Where the coins wait. */
  pile: Pt
  /** Things that answer a tap. */
  jets: [Pt, Pt]
  king: Pt
  birds: Pt
  friendH: number
}

export function fountainLayout(W: number, H: number, top: number): FountainLayout {
  const wide = W > H
  const cx = W / 2
  const gy = H - (wide ? 190 : 300)
  const rimY = gy - 78
  const bw = Math.min(W - 60, wide ? 1180 : 920)
  const fw = Math.min(W + 60, bw * (wide ? 0.94 : 1.04))
  const fh = Math.min(rimY - Math.max(20, top - 60), wide ? 640 : 780)
  return { W, H, cx, rimY, bw, gy, fw, fh, pile: { x: cx, y: H - (wide ? 84 : 120) }, jets: [{ x: cx - bw * 0.3, y: rimY - 70 }, { x: cx + bw * 0.3, y: rimY - 70 }], king: { x: cx, y: rimY - fh * 0.5 }, birds: { x: cx + fw * 0.3, y: rimY - fh - 6 }, friendH: wide ? 250 : 240 }
}

/** A scallop shell bowl around (0, 0), `w` wide. */
function Shell({ w }: { w: number }) {
  return (
    <g>
      <path d={`M${-w / 2} 0C${-w / 2} ${w * 0.3} ${w / 2} ${w * 0.3} ${w / 2} 0Z`} fill={TONE.stoneShade} />
      <ellipse cx={0} cy={0} rx={w / 2} ry={w * 0.12} fill={TONE.stoneLight} />
      <ellipse cx={0} cy={1} rx={w * 0.4} ry={w * 0.07} fill={TONE.stoneDeep} opacity={0.5} />
    </g>
  )
}

/** The sea king in his niche: a stone statue with a round tummy and a big beard, standing on a shell. */
function King({ spout }: { spout: boolean }) {
  return (
    <g>
      <ellipse cx={0} cy={4} rx={86} ry={18} fill={TONE.stoneShade} />
      <path d="M-58 0C-70-70-52-150-34-190H34C52-150 70-70 58 0Z" fill={TONE.stoneLight} />
      <path d="M10-190H34C52-150 70-70 58 0H16C34-60 30-140 10-190Z" fill={TONE.stone} />
      <path d="M-40-150C-10-120 10-60-20 0M-10-160C20-120 40-70 20 0" fill="none" stroke={TONE.stoneShade} strokeWidth={6} strokeLinecap="round" />
      <path d="M-34-170C-70-170-96-200-104-232" fill="none" stroke={TONE.stoneLight} strokeWidth={24} strokeLinecap="round" />
      <path d="M34-170C60-160 70-130 64-104" fill="none" stroke={TONE.stone} strokeWidth={24} strokeLinecap="round" />
      <circle cx={0} cy={-226} r={44} fill={TONE.stoneLight} />
      <path d="M0-270A44 44 0 0 1 44-226C44-210 36-196 24-190C34-214 26-250 0-270Z" fill={TONE.stone} />
      <path d="M-40-222C-44-170-20-150 0-150C20-150 44-170 40-222C24-204-24-204-40-222Z" fill={TONE.stone} />
      <path d="M-26-196q8 22 0 34M0-190q8 26 0 40M26-196q-8 22 0 34" fill="none" stroke={TONE.stoneShade} strokeWidth={5} strokeLinecap="round" />
      <path d="M-36-258l12-24l12 20l12-26l12 26l12-20l12 24Z" fill={TONE.gold} />
      <ellipse cx={-15} cy={-232} rx={4.5} ry={5.5} fill={TONE.stoneDeep} />
      <ellipse cx={15} cy={-232} rx={4.5} ry={5.5} fill={TONE.stoneDeep} />
      <ellipse cx={0} cy={-212} rx={spout ? 9 : 7} ry={spout ? 9 : 4} fill={TONE.stoneDeep} />
      {spout && (
        <motion.path d="M0-212C40-250 90-190 96-60" fill="none" stroke={TONE.water} strokeWidth={13} strokeLinecap="round" strokeDasharray="30 16" initial={{ pathLength: 0, opacity: 1 }} animate={{ pathLength: 1, strokeDashoffset: [0, -92], opacity: [1, 1, 0] }} transition={{ duration: 1 }} />
      )}
    </g>
  )
}

const Palace = memo(function Palace({ L }: { L: FountainLayout }) {
  const { fw, fh, W, H, cx, rimY, gy } = L
  const attic = fh * 0.2
  const col = fw * 0.05
  const rnd = scatter(5)
  const cobbles = Array.from({ length: Math.round((W * (H - gy)) / 12000) }, () => ({ x: rnd() * W, y: gy + 40 + rnd() * (H - gy - 50) }))
  const nicheW = fw * 0.13
  const nicheTop = -fh + attic + 50
  return (
    <g>
      <rect width={W} height={H} fill="url(#trevi-sky)" />
      <Cloud x={W * 0.1} y={Math.max(60, rimY - fh - 40)} s={1.1} />
      <Cloud x={W * 0.92} y={Math.max(90, rimY - fh + 20)} s={0.8} />
      {/* The houses of the square on each side. */}
      {[-1, 1].map((d) => (
        <g key={d} transform={`translate(${cx + d * (fw / 2 + 110)} ${gy})`}>
          <rect x={-130} y={-fh * 0.74} width={260} height={fh * 0.74 + 20} fill={d < 0 ? '#FFD9C4' : '#FDEBB8'} />
          <rect x={d < 0 ? 60 : 60} y={-fh * 0.74} width={70} height={fh * 0.74 + 20} fill={d < 0 ? '#F5BFA6' : '#EFD592'} />
          <path d={`M-146 ${-fh * 0.74}L0 ${-fh * 0.74 - 50}L146 ${-fh * 0.74}Z`} fill={TONE.terracotta} />
          {[0.2, 0.48].map((k) => [-70, 10].map((x) => <rect key={`${k}${x}`} x={x} y={-fh * 0.74 + fh * k} width={46} height={64} rx={20} fill="#8FC7E8" />))}
        </g>
      ))}
      <path d={`M-20 ${gy + 14}H${W + 20}V${H + 10}H-20Z`} fill={TONE.paving} />
      <path d={`M-20 ${gy + 14}H${W + 20}V${gy + 34}H-20Z`} fill={TONE.pavingShade} opacity={0.7} />
      {cobbles.map((c, i) => (
        <path key={i} d={`M${c.x - 11} ${c.y}q11-11 22 0`} fill="none" stroke="#EBCFA8" strokeWidth={4} strokeLinecap="round" opacity={0.8} />
      ))}
      <g transform={`translate(${cx} ${rimY})`}>
        {/* The palace wall. */}
        <rect x={-fw / 2} y={-fh} width={fw} height={fh + 30} fill={TONE.stone} />
        <rect x={fw / 2 - fw * 0.06} y={-fh} width={fw * 0.06} height={fh + 30} fill={TONE.stoneShade} />
        <rect x={-fw / 2 - 14} y={-fh - 18} width={fw + 28} height={26} rx={8} fill={TONE.stoneLight} />
        <rect x={-fw / 2 - 8} y={-fh + attic - 12} width={fw + 16} height={24} rx={8} fill={TONE.stoneLight} />
        <rect x={-fw / 2 - 8} y={-fh + attic + 8} width={fw + 16} height={8} fill={TONE.stoneShade} opacity={0.7} />
        {/* The attic: little square windows and a golden crest in the middle. */}
        {[-0.36, -0.22, 0.22, 0.36].map((k) => (
          <rect key={k} x={fw * k - 26} y={-fh + attic * 0.3} width={52} height={attic * 0.42} rx={8} fill={TONE.stoneShade} />
        ))}
        <path d={`M-70 ${-fh + attic - 14}V${-fh + 26}Q0 ${-fh - 60} 70 ${-fh + 26}V${-fh + attic - 14}Z`} fill={TONE.stoneLight} />
        <circle cx={0} cy={-fh + attic * 0.42} r={26} fill={TONE.gold} />
        <circle cx={-6} cy={-fh + attic * 0.42 - 6} r={9} fill={TONE.goldLight} />
        {/* Side bays: a tall window over a small niche. */}
        {[-0.27, 0.27].map((k) => (
          <g key={k} transform={`translate(${fw * k} 0)`}>
            <path d={`M-34 ${-fh * 0.42}V${nicheTop + 60}a34 34 0 0 1 68 0V${-fh * 0.42}Z`} fill="#9FCBE8" />
            <path d={`M-34 ${-fh * 0.42}V${nicheTop + 60}a34 34 0 0 1 20-31V${-fh * 0.42}Z`} fill="#7FB4D8" />
            <rect x={-46} y={-fh * 0.42} width={92} height={14} rx={7} fill={TONE.stoneLight} />
            <path d={`M-30 ${-150}V${-fh * 0.33}a30 30 0 0 1 60 0V${-150}Z`} fill={TONE.stoneShade} />
          </g>
        ))}
        {/* The big niche. */}
        <path d={`M${-nicheW} -90V${nicheTop + nicheW}a${nicheW} ${nicheW} 0 0 1 ${nicheW * 2} 0V-90Z`} fill="#E3C8A2" />
        <path d={`M${-nicheW} -90V${nicheTop + nicheW}a${nicheW} ${nicheW} 0 0 1 ${nicheW * 0.6}-${nicheW * 0.92}V-90Z`} fill={TONE.stoneDeep} opacity={0.6} />
        {[-0.5, 0, 0.5].map((k) => (
          <path key={k} d={`M${nicheW * k} ${nicheTop + 14 + Math.abs(k) * 30}V${nicheTop + nicheW * 0.8}`} stroke={TONE.stoneShade} strokeWidth={6} strokeLinecap="round" />
        ))}
        {/* Four columns. */}
        {[-0.4, -0.17, 0.17, 0.4].map((k) => (
          <g key={k} transform={`translate(${fw * k} 0)`}>
            <rect x={-col / 2} y={-fh + attic + 34} width={col} height={fh - attic - 100} fill={TONE.stoneLight} />
            <rect x={col * 0.14} y={-fh + attic + 34} width={col * 0.36} height={fh - attic - 100} fill={TONE.stone} />
            <rect x={-col * 0.72} y={-fh + attic + 14} width={col * 1.44} height={26} rx={8} fill={TONE.stoneLight} />
            <rect x={-col * 0.72} y={-86} width={col * 1.44} height={24} rx={6} fill={TONE.stoneLight} />
          </g>
        ))}
      </g>
    </g>
  )
})

/** A curtain of falling water from (0, 0), `w` wide and `h` tall. */
function Fall({ w, h }: { w: number; h: number }) {
  return (
    <g>
      <rect x={-w / 2} y={0} width={w} height={h} rx={w * 0.2} fill={TONE.waterLight} />
      {[-0.3, 0, 0.3].map((k, i) => (
        <motion.path key={k} d={`M${w * k} 6V${h}`} stroke={TONE.water} strokeWidth={w * 0.07} strokeLinecap="round" strokeDasharray="30 26" opacity={0.7} animate={{ strokeDashoffset: [0, -96] }} transition={{ repeat: Infinity, duration: 0.7 + i * 0.12, ease: 'linear' }} />
      ))}
      <motion.ellipse cx={0} cy={h} rx={w * 0.8} ry={12} fill="#fff" initial={{ scaleX: 0.7 }} animate={{ scaleX: [0.7, 1, 0.7], opacity: [0.95, 0.6, 0.95] }} transition={{ repeat: Infinity, duration: 0.6 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} />
    </g>
  )
}

export interface FountainArtProps {
  L: FountainLayout
  full: boolean
  poke: Poke
  /** Where sunk coins lie. */
  coins?: Pt[]
}

export function FountainArt({ L, full, poke, coins = [] }: FountainArtProps) {
  const { fw, fh, bw, cx, rimY, gy } = L
  const wall = gy - rimY
  const rocks = `M${-fw * 0.44} 6C${-fw * 0.46}-50 ${-fw * 0.38}-96 ${-fw * 0.3}-84C${-fw * 0.26}-150 ${-fw * 0.16}-150 ${-fw * 0.13}-104C${-fw * 0.08}-150 ${fw * 0.08}-150 ${fw * 0.13}-104C${fw * 0.16}-150 ${fw * 0.26}-150 ${fw * 0.3}-84C${fw * 0.38}-96 ${fw * 0.46}-50 ${fw * 0.44} 6Z`
  return (
    <g>
      <Defs H={L.H} />
      <Palace L={L} />
      <g transform={`translate(${cx} ${rimY})`}>
        <g transform={`translate(0 ${-fh * 0.16})`}>
          <Jig id="king" poke={poke} move="squash">
            <g transform={`scale(${Math.min(1.25, fh / 620)})`}>
              <King spout={full && poke.id === 'king'} key={poke.n} />
            </g>
          </Jig>
        </g>
        {/* The rocks the water tumbles over. */}
        <path d={rocks} fill={TONE.stone} />
        <path d={`M${fw * 0.13}-104C${fw * 0.16}-150 ${fw * 0.26}-150 ${fw * 0.3}-84C${fw * 0.38}-96 ${fw * 0.46}-50 ${fw * 0.44} 6H${fw * 0.2}C${fw * 0.26}-40 ${fw * 0.2}-80 ${fw * 0.13}-104Z`} fill={TONE.stoneShade} />
        <path d={`M${-fw * 0.3}-84C${-fw * 0.26}-150 ${-fw * 0.16}-150 ${-fw * 0.13}-104C${-fw * 0.18}-110 ${-fw * 0.24}-100 ${-fw * 0.3}-84Z`} fill={TONE.stoneLight} />
        {[-0.36, -0.2, 0.06, 0.24].map((k, i) => (
          <path key={k} d={`M${fw * k}-${40 + (i % 2) * 24}q14-12 30 0`} fill="none" stroke={TONE.stoneDeep} strokeWidth={5} strokeLinecap="round" opacity={0.5} />
        ))}
        {/* The basin: its back rim, the floor or the water, then the front wall. */}
        <ellipse cx={0} cy={0} rx={bw / 2} ry={58} fill={TONE.stoneShade} />
        <ellipse cx={0} cy={2} rx={bw / 2 - 22} ry={46} fill={full ? TONE.waterDeep : '#D9BE98'} />
        {full ? (
          <motion.ellipse cx={0} cy={6} rx={bw / 2 - 30} ry={40} fill={TONE.water} initial={{ scaleY: 0 }} animate={{ scaleY: 1 }} transition={{ duration: 0.8 }} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }} />
        ) : (
          <>
            <ellipse cx={0} cy={8} rx={bw / 2 - 34} ry={36} fill="#E6CFAC" />
            <path d={`M${-bw * 0.2} 4l30 10l-10 16M${bw * 0.1}-6l14 20l34 2M${bw * 0.26} 14l-26-6`} fill="none" stroke="#CDB088" strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
            <ellipse cx={-bw * 0.3} cy={10} rx={16} ry={7} fill="#C9A86A" transform={`rotate(-20 ${-bw * 0.3} 10)`} />
            <ellipse cx={bw * 0.18} cy={22} rx={14} ry={6} fill="#B9B36A" transform={`rotate(24 ${bw * 0.18} 22)`} />
          </>
        )}
        {/* Coins on the bottom, glinting through the water. */}
        {coins.map((c, i) => (
          <g key={i} transform={`translate(${c.x - cx} ${c.y - rimY})`}>
            <ellipse rx={15} ry={7} fill={TONE.goldShade} />
            <ellipse cy={-2} rx={15} ry={7} fill={TONE.gold} />
            <motion.ellipse cx={-4} cy={-4} rx={5} ry={2} fill="#fff" animate={{ opacity: [0.9, 0.2, 0.9] }} transition={{ repeat: Infinity, duration: 1.4 + (i % 3) * 0.3 }} />
          </g>
        ))}
        {full && (
          <>
            {[-0.3, -0.1, 0.16, 0.34].map((k, i) => (
              <motion.path key={k} d={`M${bw * k - 30} ${6 + (i % 2) * 16}q15-8 30 0t30 0`} fill="none" stroke={TONE.waterLight} strokeWidth={4} strokeLinecap="round" animate={{ x: [0, 16, 0], opacity: [0.9, 0.4, 0.9] }} transition={{ repeat: Infinity, duration: 2.2 + i * 0.3 }} />
            ))}
            <g transform="translate(0 -96)">
              <Fall w={fw * 0.15} h={104} />
            </g>
            {[-1, 1].map((d) => (
              <g key={d} transform={`translate(${d * fw * 0.24} -70)`}>
                <Fall w={fw * 0.085} h={74} />
              </g>
            ))}
            {/* Two jets arcing up out of the basin. */}
            {[-1, 1].map((d) => (
              <Jig key={d} id={d < 0 ? 'jet0' : 'jet1'} poke={poke} move="squash">
                <path d={`M${d * bw * 0.37} 12C${d * bw * 0.37}-170 ${d * bw * 0.25}-170 ${d * bw * 0.23} 12`} fill="none" stroke={TONE.water} strokeWidth={18} strokeLinecap="round" />
                <motion.path d={`M${d * bw * 0.37} 12C${d * bw * 0.37}-170 ${d * bw * 0.25}-170 ${d * bw * 0.23} 12`} fill="none" stroke={TONE.waterLight} strokeWidth={7} strokeLinecap="round" strokeDasharray="26 22" animate={{ strokeDashoffset: [0, -96] }} transition={{ repeat: Infinity, duration: 0.6, ease: 'linear' }} />
              </Jig>
            ))}
          </>
        )}
        <g transform="translate(0 -100)">
          <Shell w={fw * 0.2} />
        </g>
        {[-1, 1].map((d) => (
          <g key={d} transform={`translate(${d * fw * 0.24} -74)`}>
            <Shell w={fw * 0.12} />
          </g>
        ))}
        <path d={`M${-bw / 2} 0A${bw / 2} 58 0 0 0 ${bw / 2} 0V${wall}A${bw / 2} 58 0 0 1 ${-bw / 2} ${wall}Z`} fill={TONE.stone} />
        <path d={`M${bw * 0.24} 50A${bw / 2} 58 0 0 0 ${bw / 2} 0V${wall}A${bw / 2} 58 0 0 1 ${bw * 0.24} ${wall + 50}Z`} fill={TONE.stoneShade} />
        <path d={`M${-bw / 2 + 6} 4A${bw / 2 - 6} 56 0 0 0 ${bw / 2 - 6} 4`} fill="none" stroke={TONE.stoneLight} strokeWidth={12} strokeLinecap="round" />
        <path d={`M${-bw / 2 + 10} ${wall - 4}A${bw / 2} 58 0 0 0 ${bw / 2 - 10} ${wall - 4}`} fill="none" stroke={TONE.stoneDeep} strokeWidth={6} strokeLinecap="round" opacity={0.45} />
      </g>
    </g>
  )
}

/** The dry fountain, for the story: it fills the screen behind Lupa. */
export function DryFountain() {
  const ref = useRef<HTMLDivElement>(null)
  const { width, height } = useElementSize(ref)
  const u = Math.min(width, height) / 1000
  return (
    <div ref={ref} style={{ position: 'absolute', inset: 0, background: TONE.sky }}>
      {u > 0 && (
        <svg viewBox={`0 0 ${width / u} ${height / u}`} width="100%" height="100%" style={{ display: 'block' }}>
          <FountainArt L={fountainLayout(width / u, height / u, 110)} full={false} poke={{ id: '', n: 0 }} />
        </svg>
      )}
    </div>
  )
}
