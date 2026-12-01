// Shared pizzeria layouts: an overhead prep board with a separate chef window and order ticket,
// station tabs, and the 1889 storybook frame. The worktop and everything on it is drawn by hand (scenes/Worktop.tsx).
import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { HudGlyph, PlayArea, useLandscape, type Line } from '../../../../../sdk'
import { PromptBubble } from '../../../../kit/Stage'
import { WordCard, type WordId } from '../../WordCard'
import { StationIcon } from './icons'
import { Sepia, sepiaText } from './scenes/sepia'
import { C } from './scenes/stage'
import { FlourCorner, KitchenNook, PrepRow, VegCorner, Worktop } from './scenes/Worktop'

export type StationId = 'order' | 'dough' | 'sauce' | 'toppings' | 'oven' | 'cut'
const STATIONS: StationId[] = ['order', 'dough', 'sauce', 'toppings', 'oven', 'cut']

/** The row of station tabs at the bottom; the current one is lit. Just a picture of where the pizza is (not buttons). */
export function StationBar({ at }: { at: StationId }) {
  const i = STATIONS.indexOf(at)
  return (
    <div aria-hidden style={{ position: 'absolute', left: '50%', bottom: 'calc(var(--safe-bottom) + 24px)', translate: '-50% 0', display: 'flex', gap: 'min(1.4vw, 10px)', padding: '7px 11px', background: 'rgba(255,253,248,.96)', borderRadius: 999, boxShadow: '0 5px 0 rgba(110,59,36,.16), 0 10px 22px rgba(110,59,36,.14)', zIndex: 15, pointerEvents: 'none' }}>
      {STATIONS.map((id, j) => (
        <motion.div
          key={id}
          animate={j === i ? { scale: [1, 1.14, 1] } : { scale: 1 }}
          transition={j === i ? { repeat: Infinity, duration: 1.2 } : undefined}
          style={{ width: 'clamp(36px, min(5.2vw, 5.2vh), 54px)', aspectRatio: '1', borderRadius: '50%', display: 'grid', placeItems: 'center', background: j === i ? '#FFE27A' : j < i ? '#C7F3E4' : '#F6EEE4', boxShadow: j === i ? 'inset 0 0 0 3px #FFC83D' : undefined, color: '#2B7A5F', willChange: j === i ? 'transform' : undefined }}
        >
          {j < i ? <HudGlyph icon="check" style={{ width: '56%', height: '56%' }} /> : <div style={{ width: '66%', height: '66%', opacity: j > i ? 0.45 : 1 }}><StationIcon id={id} size="100%" /></div>}
        </motion.div>
      ))}
    </div>
  )
}

/** Cream page border with photo corners, drawn over a storybook scene. */
export function StoryFrame() {
  return (
    <div aria-hidden style={{ position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 18, border: 'min(18px, 2.4vmin) solid #F7E9D0', boxShadow: 'inset 0 0 0 4px #D9B98C', willChange: 'transform' }}>
      {(['left top', 'right top', 'left bottom', 'right bottom'] as const).map((corner) => {
        const [h, v] = corner.split(' ')
        return <div key={corner} style={{ position: 'absolute', [h]: -2, [v]: -2, width: 'min(46px, 6vmin)', aspectRatio: '1', background: '#E9CFA4', clipPath: `polygon(${h === 'left' ? '0 0, 100% 0, 0 100%' : '100% 0, 0 0, 100% 100%'})`, transform: v === 'bottom' ? 'scaleY(-1)' : undefined }} />
      })}
    </div>
  )
}

export interface KitchenProps {
  chef: ReactNode
  at: StationId
  prompt?: Line
  ticket?: ReactNode
  word?: WordId | null
  old?: boolean
  children?: ReactNode
}

/** Prep is seen from overhead. The chef has a separate little kitchen window, so the round pizza and its
 * tools share one camera angle on the marble worktop rather than floating in front of a kitchen wall. */
export function Kitchen({ chef, at, prompt, ticket, word, old, children }: KitchenProps) {
  const landscape = useLandscape()
  const top = 'calc(var(--top-clear) + 96px)'
  const under = `calc(${top} + var(--ticket) * 1.1 + 30px)`
  const foot = 'calc(var(--safe-bottom) + 100px)'
  // In the 1889 story everything still is a sepia page (scenes/sepia.tsx); what moves keeps its colours.
  const page = old ? 'sepia' : undefined
  const aged = (css: string) => (old ? sepiaText(css) : css)
  return (
    <PlayArea style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: C.marble, ['--ticket' as string]: landscape ? 'min(24vh, 17vw, 200px)' : 'min(15vh, 24vw, 170px)' }}>
      <Worktop old={page} />
      <div aria-hidden style={{ position: 'absolute', inset: 0 }}>
        {/* The little things a pizza maker keeps around the board. */}
        {landscape ? (
          <>
            <div style={{ position: 'absolute', left: '3%', width: 'var(--ticket)', top: under, bottom: foot }}>
              <Sepia old={page}><FlourCorner /></Sepia>
            </div>
            <div style={{ position: 'absolute', right: '3%', width: 'var(--ticket)', top: under, bottom: foot }}>
              <Sepia old={page}><VegCorner /></Sepia>
            </div>
          </>
        ) : (
          <div style={{ position: 'absolute', left: 'calc(3% + var(--ticket) + 16px)', right: 'calc(3% + var(--ticket) + 16px)', top, height: 'calc(var(--ticket) * 1.1)' }}>
            <Sepia old={page}><PrepRow /></Sepia>
          </div>
        )}
      </div>
      {/* A front-facing portrait belongs in its own window, away from the overhead workspace. */}
      <div style={{ position: 'absolute', left: '3%', top, width: 'var(--ticket)', height: 'calc(var(--ticket) * 1.1)', border: `7px solid ${aged(C.woodLight)}`, borderRadius: 26, overflow: 'hidden', background: '#FFEFD6', boxShadow: `0 7px 0 ${aged(C.woodShade)}, 0 13px 0 rgba(110,59,36,.12)`, zIndex: 2 }}>
        {/* The nook is part of the sepia page; the chef keeps their colours, like the Queen at the counter. */}
        <Sepia old={page}><KitchenNook /></Sepia>
        <div style={{ position: 'absolute', inset: '6% 0 -24%', display: 'flex', justifyContent: 'center' }}>{chef}</div>
        <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: '12%', background: '#FFFDF8', borderTop: '5px solid #EADFD3' }} />
      </div>
      <div
        data-pizza-worktop
        style={{
          position: 'absolute',
          left: landscape ? 'calc(var(--ticket) + 5%)' : '4%',
          right: landscape ? 'calc(var(--ticket) + 5%)' : '4%',
          top: landscape ? 'calc(var(--top-clear) + 100px)' : 'calc(var(--top-clear) + 116px + var(--ticket) * 1.1)',
          bottom: 'calc(var(--safe-bottom) + 104px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          zIndex: 6, containerType: 'size',
        }}
      >
        {/* An overhead wooden board grounds all the prep tools on a tangible surface. */}
        <div aria-hidden style={{ position: 'absolute', inset: -8, borderRadius: 40, background: aged('repeating-linear-gradient(0deg, transparent 0 58px, #E9BE9455 59px 62px, transparent 63px 121px), linear-gradient(160deg, #F7DCB6, #F1CDA2)'), boxShadow: aged(`inset 0 4px 0 #FFEBCD, 0 10px 0 ${C.wood}, 0 18px 0 rgba(110,59,36,.14)`), pointerEvents: 'none' }} />
        <div style={{ position: 'absolute', inset: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', containerType: 'size' }}>{children}</div>
      </div>
      {ticket && <div style={{ position: 'absolute', right: '3%', top, zIndex: 7, pointerEvents: 'none', width: 'var(--ticket)', display: 'flex', justifyContent: 'center' }}>{ticket}</div>}
      {prompt && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', padding: '0 28px', zIndex: 20, pointerEvents: 'none' }}>
          <div style={{ pointerEvents: 'auto' }}><PromptBubble text={prompt} /></div>
        </div>
      )}
      <StationBar at={at} />
      {old && <StoryFrame />}
      <WordCard word={word ?? null} />
    </PlayArea>
  )
}
