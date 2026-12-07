// Small pieces of the parade: the word card, and what she plays with, drawn by hand with China's ink line: the
// dragon's cloth, the drum, the gong, the red envelope and the sparkle that says "tap the sky".
import { AnimatePresence, motion } from 'motion/react'
import { useId } from 'react'
import { INK } from '../../puppets/ink'
import { WORDS } from '../../WordCard'

export interface Word {
  zh: string
  py: string
  en: string
}
export const PARADE_WORDS = {
  xiexie: WORDS.xiexie as Word,
  hongbao: { zh: '红包', py: 'hóngbāo', en: 'red envelope' } as Word,
  xinnian: { zh: '新年快乐', py: 'xīnnián kuàilè', en: 'Happy New Year' } as Word,
}

/** The little card with the real Chinese characters and pinyin (for Dad; she sees what the word looks like). */
export function ParadeCard({ word, top }: { word: Word | null; top: number }) {
  return (
    <AnimatePresence>
      {word && (
        <motion.div
          key={word.zh}
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: -3 }}
          exit={{ scale: 0, opacity: 0 }}
          transition={{ type: 'spring', bounce: 0.45 }}
          style={{ position: 'absolute', right: 'max(12px, 3vw)', top, zIndex: 3001, background: '#FFF7F0', border: `5px solid ${INK}`, borderRadius: 20, padding: '6px 16px 8px', boxShadow: 'var(--shadow)', textAlign: 'center', pointerEvents: 'none' }}
        >
          <div lang="zh-CN" style={{ fontSize: 'clamp(30px, 5vmin, 48px)', fontWeight: 700, color: '#E8504F', fontFamily: '"PingFang SC", "Hiragino Sans GB", "Noto Sans SC", sans-serif', lineHeight: 1.1 }}>
            {word.zh}
          </div>
          <div style={{ fontSize: 'clamp(16px, 2.4vmin, 22px)', fontWeight: 600, color: INK }}>{word.py}</div>
          <div style={{ fontSize: 'clamp(13px, 1.9vmin, 17px)', color: '#8A6A5A' }}>{word.en}</div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** A round golden gong on a little red frame. */
export function GongArt({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ display: 'block', overflow: 'visible' }} aria-hidden>
      <g stroke={INK} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round">
        <path d="M30 196 L44 40 L156 40 L170 196" fill="none" stroke={INK} strokeWidth="22" />
        <path d="M30 196 L44 40 L156 40 L170 196" fill="none" stroke="#E8504F" strokeWidth="11" />
        <circle cx="100" cy="104" r="66" fill="#FFD04A" />
        <circle cx="100" cy="104" r="46" fill="#FFE27A" />
        <circle cx="100" cy="104" r="22" fill="#FFC21F" />
        <path d="M60 78 Q72 62 90 58" fill="none" stroke="#fff" strokeWidth="6" opacity="0.7" />
      </g>
    </svg>
  )
}

const O = { stroke: INK, strokeWidth: 6, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const }
const RED = '#F2484E'
const RED_D = '#D2363F'
const GOLD = '#FFD04A'
const GOLD_D = '#F2A91E'
const JADE = '#8EDDB2'
const CREAM = '#FFF1DC'

/** One piece of the dragon's body, in Long Long's colors: silk with gold scales, a jade fin along the top and a gold
 *  fringe. It hangs over the friend who carries it, low enough that their face shows above it. Fills a square box. */
export function DragonCloth() {
  const id = useId()
  const body = 'M10 102 C10 88 40 82 100 82 C160 82 190 88 190 102 L190 158 Q190 172 178 172 L22 172 Q10 172 10 158Z'
  const scales: [number, number, boolean][] = []
  for (let row = 0; row < 4; row++) for (let i = -1; i < 6; i++) scales.push([24 + i * 38 + (row % 2) * 19, 92 + row * 24, (i + row) % 2 === 0])
  const fin = 'M28 92 C26 68 44 58 52 76 C56 56 76 52 82 74 C88 52 108 52 112 74 C118 54 140 56 142 76 C150 60 174 68 172 92Z'
  const fringe = Array.from({ length: 9 }, (_, i) => `Q${19 + i * 18 + 9} ${200} ${19 + (i + 1) * 18} ${176}`).join(' ')
  return (
    <svg viewBox="0 0 200 200" aria-hidden style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', overflow: 'visible', display: 'block' }}>
      <path d={fin} fill={JADE} {...O} />
      <path d={`M19 168 L19 176 ${fringe} L181 168Z`} fill={GOLD} {...O} />
      <path d={body} fill={RED} {...O} />
      <clipPath id={id}>
        <path d={body} />
      </clipPath>
      {/* the scales: quiet lines in the silk's own colors, so only the cloth's edge wears the ink line */}
      <g clipPath={`url(#${id})`}>
        {scales.map(([x, y, gold], i) => (
          <path key={i} d={`M${x - 19} ${y} A19 19 0 0 0 ${x + 19} ${y}Z`} fill={gold ? GOLD : '#FF6468'} stroke={gold ? GOLD_D : RED_D} strokeWidth="3" strokeLinejoin="round" />
        ))}
        <path d="M150 82 L190 82 L190 176 L160 176 Q176 130 150 82Z" fill={RED_D} opacity="0.3" />
        <path d="M26 96 Q20 120 26 146" fill="none" stroke="#fff" strokeWidth="6" strokeLinecap="round" opacity="0.4" />
      </g>
      <path d={body} fill="none" {...O} />
    </svg>
  )
}

/** A big red barrel drum on a wooden stand, its skin toward her, with two sticks lying on it. */
export function DrumArt({ size }: { size: number }) {
  const id = useId()
  const barrel = 'M24 84 C16 112 18 138 30 158 C62 176 138 176 170 158 C182 138 184 112 176 84Z'
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{ display: 'block', overflow: 'visible' }} aria-hidden>
      {/* the stand */}
      <path d="M52 150 L40 194 M148 150 L160 194 M46 180 L154 180" fill="none" stroke={INK} strokeWidth="22" strokeLinecap="round" />
      <path d="M52 150 L40 194 M148 150 L160 194 M46 180 L154 180" fill="none" stroke="#C98A52" strokeWidth="11" strokeLinecap="round" />
      <path d={barrel} fill={RED} {...O} />
      <clipPath id={id}>
        <path d={barrel} />
      </clipPath>
      <g clipPath={`url(#${id})`}>
        <path d="M10 84 L190 84 L190 108 Q100 126 10 108Z" fill={CREAM} />
        <path d="M10 152 Q100 172 190 152 L190 190 L10 190Z" fill={CREAM} />
        <path d="M140 84 L190 84 L190 190 L150 190 Q170 140 140 84Z" fill={RED_D} opacity="0.35" />
        {[34, 62, 100, 138, 166].map((x, i) => (
          <circle key={x} cx={x} cy={[104, 111, 114, 111, 104][i]} r="6.5" fill={GOLD} stroke={INK} strokeWidth="3" />
        ))}
        {[44, 80, 120, 156].map((x, i) => (
          <circle key={x} cx={x} cy={[162, 167, 167, 162][i]} r="6" fill={GOLD} stroke={INK} strokeWidth="3" />
        ))}
      </g>
      <path d={barrel} fill="none" {...O} />
      {/* the skin */}
      <ellipse cx="100" cy="78" rx="80" ry="34" fill={CREAM} {...O} />
      <ellipse cx="100" cy="80" rx="60" ry="23" fill="#F6DCC4" />
      {/* the ring handles */}
      <circle cx="22" cy="132" r="11" fill="none" stroke={INK} strokeWidth="11" />
      <circle cx="22" cy="132" r="11" fill="none" stroke={GOLD} strokeWidth="5" />
      <circle cx="178" cy="132" r="11" fill="none" stroke={INK} strokeWidth="11" />
      <circle cx="178" cy="132" r="11" fill="none" stroke={GOLD} strokeWidth="5" />
      {/* two sticks lying on the skin */}
      <path d="M54 92 L124 62 M78 104 L148 76" fill="none" stroke={INK} strokeWidth="17" strokeLinecap="round" />
      <path d="M54 92 L124 62 M78 104 L148 76" fill="none" stroke="#F3D6A4" strokeWidth="8" strokeLinecap="round" />
      <circle cx="126" cy="61" r="12" fill={RED} {...O} strokeWidth={5} />
      <circle cx="150" cy="75" r="12" fill={RED} {...O} strokeWidth={5} />
    </svg>
  )
}

/** The red envelope: gold corners, a gold plum blossom and a round gold clasp on its flap. Fills its box. */
export function EnvelopeArt() {
  const id = useId()
  const paper = 'M22 8 L138 8 Q152 8 152 22 L152 178 Q152 192 138 192 L22 192 Q8 192 8 178 L8 22 Q8 8 22 8Z'
  return (
    <svg viewBox="0 0 160 200" aria-hidden style={{ width: '100%', height: '100%', display: 'block', overflow: 'visible' }}>
      <path d={paper} fill={RED} {...O} />
      <clipPath id={id}>
        <path d={paper} />
      </clipPath>
      <g clipPath={`url(#${id})`} fill="none" stroke={GOLD} strokeWidth="7">
        <circle cx="8" cy="192" r="26" />
        <circle cx="8" cy="192" r="42" />
        <circle cx="152" cy="192" r="26" />
        <circle cx="152" cy="192" r="42" />
        <path d="M112 8 L152 8 L152 192 L120 192 Q140 100 112 8Z" fill={RED_D} stroke="none" opacity="0.4" />
      </g>
      {/* the plum blossom */}
      <g transform="translate(80 122)">
        {Array.from({ length: 5 }, (_, i) => {
          const a = (i / 5) * Math.PI * 2 - Math.PI / 2
          return <circle key={i} cx={(Math.cos(a) * 20).toFixed(1)} cy={(Math.sin(a) * 20).toFixed(1)} r="15" fill={GOLD} stroke={INK} strokeWidth="5" />
        })}
        <circle r="22" fill={GOLD} />
        <circle r="8" fill={GOLD_D} stroke={INK} strokeWidth="4" />
      </g>
      {/* the flap and its clasp */}
      <path d="M8 26 Q80 92 152 26" fill="none" {...O} />
      <path d={paper} fill="none" {...O} />
      <circle cx="80" cy="60" r="16" fill={GOLD} {...O} strokeWidth={5} />
      <path d="M72 55 Q75 50 81 49" fill="none" stroke="#fff" strokeWidth="4" strokeLinecap="round" opacity="0.8" />
    </svg>
  )
}

/** A gold sparkle: "tap the sky". */
export function SkySparkle({ size }: { size: number }) {
  const star = (r: number) => `M0 ${-r} Q${r * 0.16} ${-r * 0.16} ${r} 0 Q${r * 0.16} ${r * 0.16} 0 ${r} Q${-r * 0.16} ${r * 0.16} ${-r} 0 Q${-r * 0.16} ${-r * 0.16} 0 ${-r}Z`
  return (
    <svg viewBox="-50 -50 100 100" width={size} height={size} style={{ display: 'block', overflow: 'visible' }} aria-hidden>
      <path d={star(40)} fill={GOLD} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
      <path d={star(13)} fill="#FFF6C8" transform="translate(27 -27)" stroke={INK} strokeWidth="3.5" strokeLinejoin="round" />
      <path d={star(9)} fill="#FFF6C8" transform="translate(-30 26)" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}
