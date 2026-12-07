// Shanghai from the Bund at dusk, drawn by hand (no generated pictures, docs/art.md): the riverside walk and its stone
// railing, the Huangpu with its ferries, and across the water the towers of Pudong (the Pearl Tower with its pink
// balls, the stepped Jin Mao, the "bottle opener" and the twisting Shanghai Tower) under a pink and lavender sky.
// One camera: straight on from the walk. Scenery has the game shelf's flat look (no outlines; a base, a shade and a
// light tone). It is the backdrop of the opening story (kit/StoryBeat's `scene`): a picture, nothing in it is tapped,
// and Sparkle stands on the walk at the bottom.
import type { CSSProperties } from 'react'

/** From the bottom of the screen: the walk, then the river up to the far bank. */
const WALK = '17cqh'
const BANK = '53cqh'
const CITY_H = '41cqh'

const rnd = (i: number, n: number) => {
  const v = Math.sin((i + 1) * 12.9898 * n) * 43758.5453
  return v - Math.floor(v)
}

const LIT = '#FFF3C8'
const PASTEL: [base: string, shade: string][] = [
  ['#A8DCFF', '#86C3EE'],
  ['#C9B8F8', '#AC98EC'],
  ['#9FE6CF', '#7CCDB3'],
  ['#FFD0B8', '#F2B49A'],
  ['#FBE7A0', '#EFD07A'],
  ['#FFB3CF', '#F394B8'],
]

// ---- the city across the river (viewBox 2400 x 440, the bank at y = 440; the famous towers stand in the middle,
// so a tall phone still shows all four) ----

interface Block {
  x: number
  w: number
  h: number
  c: number
  cap: 'flat' | 'dome' | 'step' | 'point'
}
/** The ordinary towers: seeded, left to right, leaving the middle to the famous ones. */
const BLOCKS: Block[] = (() => {
  const out: Block[] = []
  let x = -20
  let i = 0
  while (x < 2420) {
    const w = 50 + Math.round(rnd(i, 1.3) * 46)
    const middle = x + w > 985 && x < 1420
    const h = middle ? 70 + rnd(i, 2.1) * 60 : 96 + rnd(i, 2.1) * 150
    out.push({ x, w, h, c: i % PASTEL.length, cap: (['flat', 'dome', 'step', 'point'] as const)[Math.floor(rnd(i, 3.7) * 4)] })
    x += w + 8 + Math.round(rnd(i, 5.3) * 26)
    i++
  }
  return out
})()

function Tower({ x, w, h, c, cap }: Block) {
  const [base, shade] = PASTEL[c]
  const y = 440 - h
  const rows = Math.max(1, Math.floor((h - 26) / 26))
  const cols = Math.max(1, Math.floor((w - 14) / 16))
  const gap = (w - cols * 9) / (cols + 1)
  return (
    <g>
      {cap === 'dome' && <path d={`M${x + 6} ${y + 1} A${w / 2 - 6} ${w / 2 - 6} 0 0 1 ${x + w - 6} ${y + 1}Z`} fill={shade} />}
      {cap === 'step' && <rect x={x + w * 0.22} y={y - 16} width={w * 0.56} height="18" rx="3" fill={shade} />}
      {cap === 'point' && <path d={`M${x + w * 0.2} ${y + 1} L${x + w / 2} ${y - 30} L${x + w * 0.8} ${y + 1}Z`} fill={shade} />}
      <rect x={x} y={y} width={w} height={h} rx="5" fill={base} />
      <rect x={x + w * 0.7} y={y} width={w * 0.3} height={h} rx="5" fill={shade} />
      {Array.from({ length: rows * cols }, (_, k) => {
        const r = Math.floor(k / cols)
        const col = k % cols
        // not every window is lit yet
        if (rnd(k + x, 7.1) < 0.3) return null
        return <rect key={k} x={x + gap + col * (9 + gap)} y={y + 14 + r * 26} width="9" height="13" rx="2.5" fill={LIT} opacity="0.9" />
      })}
    </g>
  )
}

/** The Oriental Pearl Tower: three legs, a tall stem, and pink balls. */
function PearlTower({ x }: { x: number }) {
  const ball = (cy: number, r: number) => (
    <g>
      <circle cx={x} cy={cy} r={r} fill="#FF8FB8" />
      <path d={`M${x} ${cy - r} A${r} ${r} 0 0 1 ${x} ${cy + r} A${r * 0.45} ${r} 0 0 0 ${x} ${cy - r}Z`} fill="#E7699C" />
      <path d={`M${x - r} ${cy} A${r} ${r * 0.3} 0 0 0 ${x + r} ${cy}`} fill="none" stroke={LIT} strokeWidth={Math.max(2.5, r * 0.12)} strokeDasharray="1 7" strokeLinecap="round" />
      <circle cx={x - r * 0.4} cy={cy - r * 0.4} r={r * 0.22} fill="#FFD3E3" />
    </g>
  )
  return (
    <g>
      <path d={`M${x} 26 L${x} 110`} stroke="#F5C6DA" strokeWidth="5" strokeLinecap="round" />
      <path d={`M${x - 56} 440 L${x - 44} 440 L${x - 4} 300 L${x - 12} 296Z M${x + 56} 440 L${x + 44} 440 L${x + 4} 300 L${x + 12} 296Z`} fill="#E9A7C4" />
      <rect x={x - 10} y="110" width="20" height="330" fill="#F9D3E2" />
      <rect x={x + 2} y="110" width="8" height="330" fill="#E9A7C4" />
      {ball(302, 38)}
      {ball(176, 27)}
      {ball(112, 12)}
      <circle cx={x} cy="372" r="11" fill="#FFB3CF" />
      <circle cx={x} cy="236" r="9" fill="#FFB3CF" />
    </g>
  )
}

/** Jin Mao: steps that get narrower, and a spire. */
function JinMao({ x }: { x: number }) {
  const tiers = [[76, 78], [68, 62], [58, 52], [48, 42], [36, 32], [24, 24]]
  let y = 440
  return (
    <g>
      <path d={`M${x} 104 L${x} 160`} stroke="#AC98EC" strokeWidth="5" strokeLinecap="round" />
      {tiers.map(([w, h], i) => {
        y -= h
        return (
          <g key={i}>
            <rect x={x - w / 2} y={y} width={w} height={h + 1} fill="#C9B8F8" />
            <rect x={x + w * 0.2} y={y} width={w * 0.3} height={h + 1} fill="#AC98EC" />
            <rect x={x - w / 2 - 3} y={y} width={w + 6} height="6" rx="3" fill="#E4DAFF" />
            {i < 4 && <rect x={x - w * 0.3} y={y + h * 0.4} width="8" height="12" rx="2.5" fill={LIT} />}
            {i < 4 && <rect x={x - 2} y={y + h * 0.4} width="8" height="12" rx="2.5" fill={LIT} />}
          </g>
        )
      })}
    </g>
  )
}

/** The World Financial Center: a tall blade with a gap at its top, like a bottle opener. */
function BottleOpener({ x }: { x: number }) {
  return (
    <g>
      <path fillRule="evenodd" d={`M${x - 38} 440 L${x + 38} 440 L${x + 22} 112 L${x - 22} 112Z M${x - 12} 130 L${x + 12} 130 L${x + 9} 166 L${x - 9} 166Z`} fill="#A8DCFF" />
      <path d={`M${x + 12} 440 L${x + 38} 440 L${x + 22} 112 L${x + 13} 112 L${x + 12} 130 L${x + 9} 166Z`} fill="#86C3EE" />
      {Array.from({ length: 8 }, (_, i) => (
        <rect key={i} x={x - 14} y={196 + i * 29} width="9" height="14" rx="2.5" fill={LIT} opacity={i % 3 === 1 ? 0.5 : 0.95} />
      ))}
    </g>
  )
}

/** The Shanghai Tower: the tallest, with a gentle twist. */
function ShanghaiTower({ x }: { x: number }) {
  const d = `M${x - 42} 440 C${x - 46} 300 ${x - 32} 150 ${x - 16} 36 L${x + 8} 18 C${x + 30} 150 ${x + 46} 300 ${x + 42} 440Z`
  return (
    <g>
      <path d={d} fill="#B9E3FF" />
      <path d={`M${x + 8} 18 C${x + 30} 150 ${x + 46} 300 ${x + 42} 440 L${x + 14} 440 C${x + 20} 300 ${x + 12} 150 ${x - 2} 28Z`} fill="#8FC9F2" />
      <path d={`M${x - 40} 400 C${x - 10} 330 ${x + 12} 210 ${x + 2} 60`} fill="none" stroke="#E6F5FF" strokeWidth="7" strokeLinecap="round" />
      {Array.from({ length: 9 }, (_, i) => (
        <rect key={i} x={x - 26 + i * 1.6} y={400 - i * 36} width="9" height="14" rx="2.5" fill={LIT} opacity={i % 4 === 2 ? 0.5 : 0.95} />
      ))}
    </g>
  )
}

const cityBox: CSSProperties = { position: 'absolute', left: '50%', height: CITY_H, aspectRatio: '2400 / 440', transform: 'translateX(-50%)', display: 'block', overflow: 'visible' }

function City() {
  return (
    <svg viewBox="0 0 2400 440" aria-hidden style={{ ...cityBox, bottom: BANK }}>
      {/* far away: one pale row */}
      {BLOCKS.map((b, i) => (
        <rect key={i} x={b.x + 30} y={440 - b.h * 0.8 - 40} width={b.w} height={b.h * 0.8 + 40} rx="5" fill="#E7B4DD" opacity="0.6" />
      ))}
      {BLOCKS.map((b, i) => (
        <Tower key={i} {...b} />
      ))}
      <ShanghaiTower x={1352} />
      <BottleOpener x={1262} />
      <JinMao x={1172} />
      <PearlTower x={1052} />
      {/* trees along the far bank */}
      {Array.from({ length: 62 }, (_, i) => (
        <circle key={i} cx={i * 40 - 10} cy={436 - (i % 3) * 3} r={20 + (i % 4) * 3} fill={i % 2 ? '#7CCBA2' : '#68BD93'} />
      ))}
      <rect x="-40" y="432" width="2480" height="10" fill="#5FAF88" />
    </svg>
  )
}

/** The city's lights lying on the water, under the famous towers. */
function Reflections() {
  const streak = (x: number, color: string, n: number, w: number) =>
    Array.from({ length: n }, (_, i) => <rect key={`${x}-${i}`} x={x - (w * (1 - i / (n + 1))) / 2} y={10 + i * 34} width={w * (1 - i / (n + 1))} height="13" rx="6.5" fill={color} opacity={0.75 - i * 0.07} />)
  return (
    <svg viewBox="0 0 2400 440" aria-hidden style={{ ...cityBox, top: `calc(100cqh - ${BANK})` }}>
      {streak(1052, '#FF9CC4', 7, 86)}
      {streak(1172, '#D9CCFF', 5, 60)}
      {streak(1262, '#C4E6FF', 6, 56)}
      {streak(1352, '#D6EEFF', 7, 70)}
      {streak(640, '#FFE9A8', 4, 60)}
      {streak(1700, '#FFD0E0', 4, 60)}
    </svg>
  )
}

function Ferry() {
  return (
    <svg viewBox="0 0 220 90" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <rect x="92" y="6" width="22" height="22" rx="4" fill="#E8504F" />
      <rect x="52" y="24" width="104" height="26" rx="8" fill="#FFF7F0" />
      <rect x="46" y="20" width="116" height="9" rx="4.5" fill="#E8504F" />
      {[62, 84, 106, 128].map((x) => (
        <rect key={x} x={x} y="33" width="14" height="11" rx="4" fill="#FFE08A" />
      ))}
      <path d="M10 50 L210 50 Q204 78 180 80 L44 80 Q18 78 10 50Z" fill="#FFF1DC" />
      <path d="M10 50 L210 50 L207 60 L14 60Z" fill="#E8504F" />
      <path d="M150 60 L207 60 Q202 78 180 80 L140 80Z" fill="#F2DCC2" />
      <path d="M0 84 Q20 76 40 84 T80 84 T120 84 T160 84 T200 84 T240 84" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

/** An old sailing boat with red sails. */
function Junk() {
  return (
    <svg viewBox="0 0 160 150" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M62 14 L62 116 M108 34 L108 116" stroke="#8A5A44" strokeWidth="5" strokeLinecap="round" />
      <path d="M62 16 Q100 22 104 100 L30 100 Q28 44 62 16Z" fill="#E8504F" />
      <path d="M62 16 Q100 22 104 100 L78 100 Q80 48 62 16Z" fill="#C93F44" />
      <path d="M108 38 Q138 46 140 100 L96 100 Q96 62 108 38Z" fill="#F0685F" />
      <path d="M36 74 L102 74 M32 54 L92 54" stroke="#FFC83D" strokeWidth="3" opacity="0.7" />
      <path d="M14 108 L150 108 Q142 136 120 138 L42 138 Q22 136 14 108Z" fill="#9A6248" />
      <path d="M14 108 L150 108 L147 118 L18 118Z" fill="#B97B5C" />
      <path d="M0 142 Q20 134 40 142 T80 142 T120 142 T160 142" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

function Cloud({ tone = '#FFE9EF' }: { tone?: string }) {
  return (
    <svg viewBox="0 0 200 70" aria-hidden style={{ width: '100%', display: 'block' }}>
      <path d="M22 66 Q0 66 4 48 Q8 32 30 36 Q34 12 62 14 Q78 0 100 12 Q128 4 138 28 Q168 20 176 42 Q200 44 194 60 Q190 66 176 66Z" fill={tone} />
    </svg>
  )
}

/** A plum blossom branch reaching in from the corner. */
function Branch() {
  const flower = (x: number, y: number, r: number, pale?: boolean) => (
    <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 - Math.PI / 2
        return <circle key={i} cx={(Math.cos(a) * r * 0.62).toFixed(1)} cy={(Math.sin(a) * r * 0.62).toFixed(1)} r={(r * 0.56).toFixed(1)} fill={pale ? '#FFC4DA' : '#FF8FB8'} />
      })}
      <circle r={r * 0.34} fill="#FFE08A" />
    </g>
  )
  return (
    <svg viewBox="0 0 420 300" aria-hidden style={{ width: '100%', display: 'block', overflow: 'visible' }}>
      <path d="M430 -10 C360 30 300 40 240 80 C200 106 170 150 120 170 M300 48 C290 100 250 130 244 180 M240 80 C200 70 170 40 130 44 M360 22 C340 60 350 100 330 130" fill="none" stroke="#8A5A44" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M430 -10 C360 30 300 40 240 80" fill="none" stroke="#A46E55" strokeWidth="5" strokeLinecap="round" />
      {flower(120, 170, 30)}
      {flower(244, 184, 26, true)}
      {flower(130, 44, 24, true)}
      {flower(330, 132, 28)}
      {flower(196, 112, 22)}
      {flower(284, 96, 20, true)}
      {flower(372, 60, 24)}
      {flower(182, 60, 15)}
      {[[160, 142], [218, 150], [300, 150], [90, 60], [256, 40]].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="8" fill="#FF6FA5" />
      ))}
    </svg>
  )
}

/** The stone railing of the walk: posts with round tops and two rails. */
function Railing() {
  const posts = Array.from({ length: 13 }, (_, i) => i * 200 - 400)
  return (
    <svg viewBox="0 0 1600 150" preserveAspectRatio="xMidYMax slice" aria-hidden style={{ position: 'absolute', left: 0, width: '100%', bottom: `calc(${WALK} - 0.5cqh)`, height: '14cqh', display: 'block' }}>
      <rect x="-400" y="52" width="2400" height="20" rx="10" fill="#FFF7EE" />
      <rect x="-400" y="62" width="2400" height="10" fill="#EAD5C3" />
      <rect x="-400" y="104" width="2400" height="16" rx="8" fill="#FFF7EE" />
      <rect x="-400" y="112" width="2400" height="8" fill="#EAD5C3" />
      {posts.map((x) => (
        <g key={x}>
          <rect x={x - 21} y="34" width="42" height="120" rx="6" fill="#FFF1E4" />
          <rect x={x + 6} y="34" width="15" height="120" rx="6" fill="#EAD5C3" />
          <circle cx={x} cy="22" r="22" fill="#FFF7EE" />
          <path d={`M${x} 0 A22 22 0 0 1 ${x} 44 A10 22 0 0 0 ${x} 0Z`} fill="#EAD5C3" />
        </g>
      ))}
    </svg>
  )
}

/** Fills its parent. */
export function BundScene() {
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', background: '#C9B3F0', pointerEvents: 'none' }}>
      <style>{`@keyframes bund-drift { from { transform: translateX(-30cqw) } to { transform: translateX(130cqw) } }
@keyframes bund-back { from { transform: translateX(120cqw) } to { transform: translateX(-40cqw) } }
@keyframes bund-bob { 0%, 100% { transform: translateY(0) rotate(-1.5deg) } 50% { transform: translateY(-0.6cqh) rotate(1.5deg) } }
@keyframes bund-sway { 0%, 100% { transform: rotate(-1.6deg) } 50% { transform: rotate(1.6deg) } }`}</style>
      {/* the sky: flat bands, lavender down to butter at the far bank */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: BANK, background: 'linear-gradient(#C9B3F0 0 30%, #DDB5EA 30% 50%, #F5B9D6 50% 68%, #FFC6B6 68% 84%, #FFDDAA 84% 100%)' }} />
      {/* the sun going down behind the city */}
      <div style={{ position: 'absolute', left: '24cqw', bottom: `calc(${BANK} + 1cqh)`, width: '22cqmin', height: '22cqmin', borderRadius: '50%', background: '#FFF0B8', boxShadow: '0 0 0 3cqmin rgba(255, 240, 184, 0.35)' }} />
      <div style={{ position: 'absolute', left: 0, top: 'calc(var(--top-clear, 96px) * 0.4 + 6cqh)', width: '26cqmin', willChange: 'transform', animation: 'bund-drift 95s linear -30s infinite' }}>
        <Cloud />
      </div>
      <div style={{ position: 'absolute', left: 0, top: 'calc(var(--top-clear, 96px) * 0.4 + 17cqh)', width: '18cqmin', willChange: 'transform', animation: 'bund-drift 130s linear -85s infinite' }}>
        <Cloud tone="#FFF3E6" />
      </div>
      <City />
      {/* the river */}
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: BANK, background: 'linear-gradient(#D2C4F6 0 9%, #BDB0F2 9% 45%, #AFA2EE 45% 100%)' }} />
      <Reflections />
      <div style={{ position: 'absolute', left: 0, bottom: `calc(${BANK} - 7.5cqh)`, width: '15cqmin', willChange: 'transform', animation: 'bund-back 80s linear -20s infinite' }}>
        <Ferry />
      </div>
      <div style={{ position: 'absolute', left: '72cqw', bottom: `calc(${BANK} - 15cqh)`, width: '13cqmin', transformOrigin: '50% 100%', willChange: 'transform', animation: 'bund-bob 4s ease-in-out infinite' }}>
        <Junk />
      </div>
      <div style={{ position: 'absolute', left: 0, bottom: `calc(${WALK} + 13cqh)`, width: '24cqmin', willChange: 'transform', animation: 'bund-drift 60s linear -22s infinite' }}>
        <Ferry />
      </div>
      {/* the walk */}
      <Railing />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: WALK, background: 'linear-gradient(#E3CDBB 0 5%, #F8E8DA 5% 100%)' }} />
      <svg viewBox="0 0 1600 200" preserveAspectRatio="none" aria-hidden style={{ position: 'absolute', left: 0, bottom: 0, width: '100%', height: `calc(${WALK} * 0.95)`, display: 'block' }}>
        <path d="M0 62 L1600 62 M0 136 L1600 136 M-200 200 L330 0 M400 200 L620 0 M1200 200 L980 0 M1800 200 L1270 0" stroke="#EAD5C3" strokeWidth="4" fill="none" />
      </svg>
      <div style={{ position: 'absolute', right: '-3cqmin', top: '-1cqmin', width: '50cqmin', transformOrigin: '100% 0%', willChange: 'transform', animation: 'bund-sway 6s ease-in-out infinite' }}>
        <Branch />
      </div>
    </div>
  )
}
