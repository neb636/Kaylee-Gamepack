// Inside the pyramid, drawn by hand (no generated pictures): one straight-on side view of a sandstone room with a
// heavy stone ceiling (big roof slabs, so the room is plainly closed in: no sky), a painted frieze, two pillars and two
// torches.
// `hall` is where the story starts: a dark doorway leads on into the tunnels. `treasure` is the room at the end: a Nile
// mural, heaps of gold, jars and a chest along the walls. Scenery has flat tones and no outlines
// (src/world/shelf/STYLE.md). With `onTap` the torches, jars, gold, chest and mural answer a tap.
import { motion, useAnimationControls, type TargetAndTransition } from 'motion/react'
import { useState, type CSSProperties, type ReactNode } from 'react'
import { PaintingArt } from './paintings'
import { Flame } from './props'
import type { Painting } from './maze'

/** Where the floor meets the wall, from the bottom of the screen. */
export const FLOOR_LINE = '24cqh'
const U = (n: number) => `calc(var(--u) * ${n})`

const WALL = '#F1CE96'
const blocks = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 40 20'><rect width='40' height='20' fill='${WALL}'/><path d='M0 0.3H40M0 10.3H40M10 0.3V10.3M30 0.3V10.3M20 10.3V20' stroke='#DCAE72' stroke-width='0.6' fill='none'/><path d='M1 1.5H8M11 1.5H15M21 11.5H27M31 1.5H35M1 11.5H4' stroke='#FBE3B8' stroke-width='0.7' stroke-linecap='round'/></svg>`,
)}")`
const FRIEZE: Painting[] = ['lotus', 'cat', 'boat', 'sun', 'duck', 'ibis', 'scarab', 'lotus', 'cat', 'boat', 'sun', 'duck', 'ibis', 'scarab']
/** The ceiling runs under the top bar's buttons (plain stone there, nothing to cut off); the frieze starts below it. */
const CEILING = 'var(--bar-clear)'
const FRIEZE_H = 13
const BELOW_FRIEZE = `calc(${CEILING} + ${U(FRIEZE_H)})`
/** The hall's doorway: narrow enough to leave the torches room, low enough to stay under the frieze. */
const DOOR_H = `min(58cqh, 62cqw, calc(100cqh - ${FLOOR_LINE} - ${BELOW_FRIEZE} - ${U(2)}))`
/** The roof slabs' joints and a worn highlight on each, tiled across the ceiling (the slabs' own colour is a gradient
 *  under them: darker up where the torchlight doesn't reach). */
const slabs = `url("data:image/svg+xml,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 60 40' preserveAspectRatio='none'><path d='M0.4 0V40' stroke='#7A5240' stroke-width='0.9'/><path d='M1.2 0V40' stroke='#D2A27C' stroke-width='0.5' opacity='0.6'/><path d='M10 30H24M34 14H44' stroke='#D2A27C' stroke-width='0.8' stroke-linecap='round' opacity='0.5'/></svg>`,
)}")`

export type TombTap = 'torch' | 'jar' | 'coins' | 'chest' | 'duck'

const abs: CSSProperties = { position: 'absolute', pointerEvents: 'none' }

/** A wall torch: a bracket, a gold cup and a flickering flame, with its warm glow on the stones. Tap it and it flares. */
function Torch({ side, onTap }: { side: 'left' | 'right'; onTap?: (what: TombTap) => void }) {
  const flare = useAnimationControls()
  return (
    // A div, not a <button>: in the story the whole room sits inside StoryBeat's skip button.
    <div
      role={onTap ? 'button' : undefined}
      aria-label={onTap ? 'Torch' : undefined}
      onPointerDown={(e) => {
        if (!onTap) return
        e.stopPropagation()
        onTap('torch')
        void flare.start({ scale: [1, 1.5, 1], transition: { duration: 0.6 } })
      }}
      style={{ position: 'absolute', [side]: '17cqw', top: `max(30cqh, calc(${BELOW_FRIEZE} + ${U(3)}))`, width: U(16), height: U(30), translate: side === 'left' ? '-50% 0' : '50% 0', padding: 0, background: 'none', border: 'none', pointerEvents: onTap ? 'auto' : 'none', touchAction: 'none' }}
    >
      <div style={{ ...abs, left: '50%', top: '18%', width: U(44), height: U(44), translate: '-50% -50%', borderRadius: '50%', background: 'radial-gradient(circle, rgba(255,226,140,0.75) 0%, rgba(255,214,120,0.35) 40%, rgba(255,214,120,0) 70%)' }} />
      <svg viewBox="0 0 40 60" style={{ ...abs, left: 0, top: '32%', width: '100%', height: '68%' }}>
        <path d="M17 14 H23 L22 46 H18 Z" fill="#C99266" />
        <path d="M20 14 H23 L22 46 H20 Z" fill="#A46E4B" />
        <rect x="14" y="30" width="12" height="5" rx="2" fill="#6B432E" />
        <path d="M8 6 H32 L27 16 H13 Z" fill="#FFC83D" />
        <path d="M20 6 H32 L27 16 H20 Z" fill="#EBA123" />
        <rect x="6" y="3" width="28" height="5" rx="2.5" fill="#FFE189" />
      </svg>
      <motion.div animate={flare} style={{ ...abs, left: '18%', width: '64%', top: '-6%', height: '42%', transformOrigin: '50% 100%' }}>
        <Flame />
      </motion.div>
    </div>
  )
}

/** A square pillar with painted bands at its top and foot, from the ceiling down to the floor. */
function Pillar({ side }: { side: 'left' | 'right' }) {
  const band = (edge: 'top' | 'bottom', at: number, h: number, color: string, inset = U(1.3)) => (
    <div style={{ position: 'absolute', left: inset, right: inset, [edge]: U(at), height: U(h), background: color }} />
  )
  return (
    <div style={{ ...abs, [side]: '-1cqw', top: CEILING, bottom: `calc(${FLOOR_LINE} - 1px)`, width: U(13) }}>
      <div style={{ position: 'absolute', inset: `0 ${U(1.3)}`, background: side === 'left' ? 'linear-gradient(90deg, #F7D9A4 0 69%, #E3BB7A 69%)' : 'linear-gradient(90deg, #E3BB7A 0 31%, #F7D9A4 31%)' }} />
      {band('top', 0, 2.6, '#3FC1CF')}
      {band('top', 2.6, 1, '#FF8FB8')}
      {band('top', 3.6, 1, '#FFC83D')}
      {band('bottom', 4.6, 1, '#FFC83D')}
      {band('bottom', 2.3, 2.3, '#3FC1CF')}
      {band('bottom', 0, 2.3, '#E3BB7A', '0px')}
    </div>
  )
}

/** Something in the treasure room she can tap: it plays `react` and calls `onTap`. A pad round it keeps it a big
 *  enough target on a phone. */
function Prop({ style, label, react, onTap, children }: { style: CSSProperties; label: string; react: TargetAndTransition; onTap?: () => void; children: ReactNode }) {
  const controls = useAnimationControls()
  return (
    <motion.div
      animate={controls}
      role={onTap ? 'button' : undefined}
      aria-label={onTap ? label : undefined}
      onPointerDown={(e) => {
        if (!onTap) return
        e.stopPropagation()
        onTap()
        void controls.start(react)
      }}
      style={{ ...abs, transformOrigin: '50% 100%', ...style, pointerEvents: onTap ? 'auto' : 'none', touchAction: 'none' }}
    >
      <div style={{ position: 'absolute', inset: '-12px' }} />
      {children}
    </motion.div>
  )
}

/** A heap of gold coins with a few gems: a mound in three golds, round coins on top. Each `pop` sends three coins
 *  hopping off the top. Fills its box (2:1). */
function GoldHeap({ flip = false, pop = 0 }: { flip?: boolean; pop?: number }) {
  return (
    <svg viewBox="0 0 200 100" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible', transform: flip ? 'scaleX(-1)' : undefined }}>
      <path d="M4 100 C14 70 40 44 92 38 C140 34 182 60 196 100 Z" fill="#FFC83D" />
      <path d="M120 36 C160 44 186 66 196 100 L132 100 C136 76 132 54 120 36 Z" fill="#EBA123" />
      <path d="M30 72 C46 56 64 48 86 46" stroke="#FFE189" strokeWidth="6" strokeLinecap="round" fill="none" />
      {[
        [60, 64, 10],
        [96, 52, 11],
        [134, 62, 10],
        [80, 80, 9],
        [118, 84, 10],
        [40, 88, 8],
        [156, 84, 9],
      ].map(([x, y, r]) => (
        <g key={`${x}${y}`}>
          <ellipse cx={x} cy={y} rx={r} ry={r * 0.6} fill="#FFE189" />
          <ellipse cx={x} cy={y} rx={r * 0.55} ry={r * 0.32} fill="#FFC83D" />
        </g>
      ))}
      <path d="M100 26 L112 40 L100 50 L88 40 Z" fill="#FF8FB8" />
      <path d="M100 26 L112 40 L100 40 Z" fill="#FFC4DA" />
      <path d="M150 54 L160 64 L150 72 L140 64 Z" fill="#3FC1CF" />
      <path d="M150 54 L160 64 L150 64 Z" fill="#8FE3EA" />
      {pop > 0 &&
        [
          [-34, 0],
          [6, 0.06],
          [40, 0.12],
        ].map(([dx, delay]) => (
          <motion.g key={`${pop}-${dx}`} initial={{ x: 0, y: 0, opacity: 1 }} animate={{ x: [0, dx * 0.6, dx], y: [0, -46, 26], opacity: [1, 1, 0] }} transition={{ duration: 0.8, delay, ease: 'easeOut' }}>
            <ellipse cx="100" cy="40" rx="10" ry="6" fill="#FFE189" />
            <ellipse cx="100" cy="40" rx="5.5" ry="3.2" fill="#FFC83D" />
          </motion.g>
        ))}
    </svg>
  )
}

/** A tall jar with painted bands. Fills its box (1:1.6). */
function Jar({ color = '#F6A283', shade = '#E9785A' }: { color?: string; shade?: string }) {
  return (
    <svg viewBox="0 0 100 160" style={{ display: 'block', width: '100%', height: '100%' }}>
      <path d="M36 8 H64 V24 C86 34 96 60 94 92 C92 126 74 152 50 152 C26 152 8 126 6 92 C4 60 14 34 36 24 Z" fill={color} />
      <path d="M64 24 C86 34 96 60 94 92 C92 126 74 152 50 152 C70 140 80 116 80 90 C80 62 72 38 60 26 Z" fill={shade} />
      <rect x="30" y="4" width="40" height="8" rx="4" fill={shade} />
      <path d="M8 76 C30 82 70 82 92 76 L93 90 C70 96 30 96 7 90 Z" fill="#3FC1CF" />
      <path d="M12 104 C34 110 66 110 88 104 L86 110 C64 116 36 116 14 110 Z" fill="#FFC83D" />
      <path d="M22 50 C20 60 20 66 22 72" stroke="#FFE2D4" strokeWidth="6" strokeLinecap="round" fill="none" />
    </svg>
  )
}

/** A little treasure chest. Each `pop` lifts its lid and a pink gem jumps out. Fills its box (4:3). */
function Chest({ pop = 0 }: { pop?: number }) {
  return (
    <svg viewBox="0 0 120 90" style={{ display: 'block', width: '100%', height: '100%', overflow: 'visible' }}>
      {pop > 0 && (
        <motion.g key={pop} initial={{ y: 0, opacity: 0 }} animate={{ y: [10, -44, -30], opacity: [0, 1, 0] }} transition={{ duration: 1.1, ease: 'easeOut' }}>
          <path d="M60 14 L72 26 L60 38 L48 26 Z" fill="#FF8FB8" />
          <path d="M60 14 L72 26 L60 26 Z" fill="#FFC4DA" />
        </motion.g>
      )}
      <rect x="10" y="30" width="100" height="8" fill="#5B3B47" />
      <motion.g key={`lid${pop}`} initial={{ y: 0 }} animate={pop ? { y: [0, -12, 0, -4, 0] } : { y: 0 }} transition={{ duration: 0.6 }}>
        <path d="M8 34 C8 14 28 6 60 6 C92 6 112 14 112 34 Z" fill="#C99266" />
        <path d="M60 6 C92 6 112 14 112 34 L84 34 C84 18 76 8 60 6 Z" fill="#A46E4B" />
        <rect x="22" y="6" width="10" height="28" fill="#FFC83D" />
        <rect x="88" y="10" width="10" height="24" fill="#EBA123" />
      </motion.g>
      <rect x="8" y="34" width="104" height="52" fill="#C99266" />
      <rect x="78" y="34" width="34" height="52" fill="#A46E4B" />
      <rect x="8" y="34" width="104" height="8" fill="#FFC83D" />
      <rect x="22" y="34" width="10" height="52" fill="#FFC83D" />
      <rect x="88" y="34" width="10" height="52" fill="#EBA123" />
      <rect x="50" y="38" width="20" height="20" rx="4" fill="#FFE189" />
      <ellipse cx="60" cy="50" rx="3" ry="4" fill="#8A5B3D" />
    </svg>
  )
}

/** The doorway on into the tunnels: a stone frame, shadowy rock steps going down, a torch glowing far inside (the
 *  tunnels' own rock colours, so it reads as deeper in the pyramid, not a night sky). Fills its box (200:260). */
function Doorway() {
  return (
    <svg viewBox="0 0 200 260" style={{ display: 'block', width: '100%', height: '100%' }}>
      <path d="M8 260 L22 28 L178 28 L192 260 Z" fill="#E3BB7A" />
      <path d="M150 28 L178 28 L192 260 L162 260 Z" fill="#D4A167" />
      <defs>
        <radialGradient id="door-glow">
          <stop offset="0" stopColor="#FFE2A0" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#FFC870" stopOpacity="0.45" />
          <stop offset="1" stopColor="#FFC870" stopOpacity="0" />
        </radialGradient>
      </defs>
      <path d="M38 260 L48 62 L152 62 L162 260 Z" fill="#6E4A3A" />
      <path d="M48 62 L152 62 L130 110 L70 110 Z" fill="#5B3B30" />
      <path d="M48 62 L70 110 L66 200 L38 260 Z" fill="#5B3B30" />
      <path d="M152 62 L162 260 L134 200 L130 110 Z" fill="#7E5642" />
      <path d="M70 110 L130 110 L134 200 L66 200 Z" fill="#432A24" />
      <circle cx="100" cy="150" r="34" fill="url(#door-glow)" />
      <path d="M100 136 C106 144 107 150 100 156 C93 150 94 144 100 136 Z" fill="#FFB547" />
      <path d="M100 144 C103 148 103 151 100 154 C97 151 97 148 100 144 Z" fill="#FFE189" />
      <path d="M38 260 L66 200 L134 200 L162 260 Z" fill="#A6765A" />
      <path d="M52 232 H148 M60 216 H140" stroke="#C99A78" strokeWidth="5" />
      <rect x="0" y="0" width="200" height="34" rx="6" fill="#F7D9A4" />
      <rect x="0" y="22" width="200" height="12" fill="#3FC1CF" />
      <g fill="#FFC83D">
        {[30, 60, 100, 140, 170].map((x) => (
          <circle key={x} cx={x} cy="11" r="4.5" />
        ))}
      </g>
    </svg>
  )
}

/** A big painting of the Nile on the treasure room's wall: the river, a felucca, papyrus, a duck, a lotus and the sun,
 *  in a turquoise frame. Fills its box (8:5). */
function Mural({ pop = 0 }: { pop?: number }) {
  const papyrus = (x: number, h: number, lean: number) => (
    <g transform={`translate(${x} 176)`}>
      <path d={`M0 0 Q${lean * 0.4} ${-h * 0.5} ${lean} ${-h}`} stroke="#3E9E78" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d={`M${lean} ${-h} l-14 -10 a16 16 0 0 1 28 0 Z`} fill="#69C19A" />
    </g>
  )
  return (
    <svg viewBox="0 0 320 200" style={{ display: 'block', width: '100%', height: '100%' }}>
      <rect x="0" y="0" width="320" height="200" rx="10" fill="#3FC1CF" />
      <rect x="8" y="8" width="304" height="184" rx="6" fill="#FFC83D" />
      <rect x="12" y="12" width="296" height="176" rx="4" fill="#FFF3DA" />
      <path d="M12 130 C60 122 110 136 160 130 C210 124 260 136 308 128 V184 C308 186 306 188 304 188 H16 C14 188 12 186 12 184 Z" fill="#8FE3EA" />
      <path d="M30 150 q8 -6 16 0 t16 0 M120 166 q8 -6 16 0 t16 0 M220 152 q8 -6 16 0 t16 0 M250 174 q8 -6 16 0 t16 0" stroke="#3FC1CF" strokeWidth="4" strokeLinecap="round" fill="none" />
      <g transform="translate(224 20) scale(0.8)">
        <PaintingArt kind="sun" />
      </g>
      <motion.g key={`boat${pop}`} initial={{ rotate: 0 }} animate={pop ? { rotate: [0, -5, 4, -2, 0] } : {}} transition={{ duration: 1 }} style={{ transformBox: 'fill-box', originX: '50%', originY: '85%' }}>
        <g transform="translate(82 54) scale(1.5)">
          <PaintingArt kind="boat" />
        </g>
      </motion.g>
      <motion.g key={`duck${pop}`} initial={{ y: 0 }} animate={pop ? { y: [0, -9, 0, -6, 0] } : {}} transition={{ duration: 0.7 }}>
        <g transform="translate(20 108) scale(0.62)">
          <PaintingArt kind="duck" />
        </g>
      </motion.g>
      <g transform="translate(228 118) scale(0.5)">
        <PaintingArt kind="lotus" />
      </g>
      {papyrus(24, 92, -6)}
      {papyrus(38, 76, 4)}
      {papyrus(290, 96, 6)}
      {papyrus(278, 74, -4)}
    </svg>
  )
}

/** The room. Fills its parent. Pass `onTap` to let its things be tapped (not in the story: StoryBeat's skip button
 *  holds the whole room). */
export function TombRoom({ kind, onTap }: { kind: 'hall' | 'treasure'; onTap?: (what: TombTap) => void }) {
  const treasure = kind === 'treasure'
  const [pops, setPops] = useState<Record<string, number>>({})
  const tap = (id: string, what: TombTap) =>
    onTap
      ? () => {
          setPops((p) => ({ ...p, [id]: (p[id] ?? 0) + 1 }))
          onTap(what)
        }
      : undefined
  const wobble: TargetAndTransition = { rotate: [0, -8, 6, -3, 1, 0], transition: { duration: 0.7 } }
  const squash: TargetAndTransition = { scaleY: [1, 0.9, 1.05, 1], scaleX: [1, 1.04, 0.98, 1], transition: { duration: 0.5 } }
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', containerType: 'size', ['--u' as string]: '1cqmin', backgroundColor: WALL, backgroundImage: blocks, backgroundSize: `${U(40)} ${U(20)}`, pointerEvents: 'none' }}>
      {/* The ceiling: big stone roof slabs, darker up away from the torches, with a ledge along the top of the wall
          and its shadow falling on the frieze. */}
      <div style={{ ...abs, left: 0, right: 0, top: 0, height: CEILING, backgroundColor: '#A87656', backgroundImage: `${slabs}, linear-gradient(180deg, #8A5E45 0%, #B98868 100%)`, backgroundSize: `${U(30)} 100%, 100% 100%` }} />
      <div style={{ ...abs, left: 0, right: 0, top: `calc(${CEILING} - ${U(2.2)})`, height: U(2.2), background: 'linear-gradient(180deg, #DDB07E 0 55%, #C08E62 55%)' }} />
      {/* The frieze below it: painted bands and a row of little paintings. */}
      <div style={{ ...abs, left: 0, right: 0, top: CEILING, height: U(FRIEZE_H), background: '#FBE6C0' }}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: U(1.6), background: '#3FC1CF' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, top: U(1.6), height: U(0.7), background: '#FF8FB8' }} />
        <div style={{ position: 'absolute', left: '50%', top: U(3), height: U(7.4), display: 'flex', gap: U(4.5), translate: '-50% 0' }}>
          {FRIEZE.map((k, i) => (
            <svg key={i} viewBox="0 0 100 70" style={{ height: '100%', aspectRatio: '100 / 70', flexShrink: 0 }}>
              <PaintingArt kind={k} />
            </svg>
          ))}
        </div>
        <div style={{ position: 'absolute', left: 0, right: 0, top: U(2.3), height: U(2.4), background: 'linear-gradient(180deg, rgba(122,82,64,0.28), rgba(122,82,64,0))' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: U(1.4), height: U(0.7), background: '#FFC83D' }} />
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: U(1.4), background: '#3FC1CF' }} />
      </div>

      {/* Warm torchlight on the walls, and the corners falling into lavender shade. */}
      <div style={{ ...abs, inset: 0, background: treasure ? 'radial-gradient(ellipse at 50% 55%, rgba(255,236,180,0.45) 0%, rgba(255,236,180,0) 55%)' : 'radial-gradient(ellipse at 50% 60%, rgba(255,236,180,0.25) 0%, rgba(255,236,180,0) 50%)' }} />
      <div style={{ ...abs, inset: 0, background: `radial-gradient(ellipse at 50% 45%, rgba(122,92,170,0) 45%, rgba(122,92,170,${treasure ? 0.22 : 0.4}) 100%)` }} />

      <Pillar side="left" />
      <Pillar side="right" />

      {treasure && (
        <div style={{ ...abs, left: 0, right: 0, top: `calc(${BELOW_FRIEZE} + ${U(3)})`, bottom: `calc(${FLOOR_LINE} + ${U(10)})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Prop label="The Nile painting" react={{ scale: [1, 1.03, 1], transition: { duration: 0.4 } }} onTap={tap('mural', 'duck')} style={{ position: 'relative', height: '31cqw', maxHeight: '100%', aspectRatio: '8 / 5', transformOrigin: '50% 50%' }}>
            <Mural pop={pops.mural} />
          </Prop>
        </div>
      )}
      {!treasure && (
        <div style={{ ...abs, left: '50%', bottom: `calc(${FLOOR_LINE} - 1px)`, height: DOOR_H, aspectRatio: '200 / 260', translate: '-50% 0' }}>
          <Doorway />
        </div>
      )}

      {/* The floor: big slabs, the wall's shadow where they meet. */}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ ...abs, left: 0, bottom: 0, width: '100%', height: FLOOR_LINE }}>
        <rect width="100" height="100" fill="#F6DCAA" />
        <path d="M0 34 H100 M0 70 H100 M20 0 L12 100 M40 0 L36 100 M60 0 L64 100 M80 0 L88 100 M4 0 L-12 100 M96 0 L112 100" stroke="#E6C38A" strokeWidth="0.8" vectorEffect="non-scaling-stroke" fill="none" />
        <rect width="100" height="7" fill="#D9AD72" opacity="0.55" />
      </svg>
      <div style={{ ...abs, left: 0, right: 0, bottom: `calc(${FLOOR_LINE} - 1px)`, height: U(1.4), background: '#E3BB7A' }} />

      {treasure && (
        <>
          {/* Treasure along the walls, at the sides, behind where the friends stand. */}
          <Prop label="Jar" react={wobble} onTap={tap('jar1', 'jar')} style={{ left: U(6), bottom: `calc(${FLOOR_LINE} - ${U(6)})`, width: U(17), height: U(27) }}>
            <Jar />
          </Prop>
          <Prop label="Gold" react={squash} onTap={tap('gold1', 'coins')} style={{ left: U(17), bottom: `calc(${FLOOR_LINE} - ${U(9)})`, width: U(34), height: U(17) }}>
            <GoldHeap pop={pops.gold1} />
          </Prop>
          <Prop label="Chest" react={{ y: [0, -6, 0], transition: { duration: 0.4 } }} onTap={tap('chest', 'chest')} style={{ right: U(18), bottom: `calc(${FLOOR_LINE} - ${U(4)})`, width: U(22), height: U(16.5) }}>
            <Chest pop={pops.chest} />
          </Prop>
          <Prop label="Jar" react={wobble} onTap={tap('jar2', 'jar')} style={{ right: U(5), bottom: `calc(${FLOOR_LINE} - ${U(5)})`, width: U(14), height: U(22.4) }}>
            <Jar color="#B9A6F5" shade="#937EE0" />
          </Prop>
          <Prop label="Gold" react={squash} onTap={tap('gold2', 'coins')} style={{ right: U(12), bottom: `calc(${FLOOR_LINE} - ${U(11)})`, width: U(30), height: U(15) }}>
            <GoldHeap flip pop={pops.gold2} />
          </Prop>
        </>
      )}

      <Torch side="left" onTap={onTap} />
      <Torch side="right" onTap={onTap} />
    </div>
  )
}
