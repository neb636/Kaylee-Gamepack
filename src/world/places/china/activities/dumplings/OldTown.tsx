// The walk through Shanghai's old town: a long street drawn by hand (scene/OldTownScene.tsx) that pans left to right.
// Tap the zig-zag bridge (they zig-zag along), then the dumpling house door: it swings open and Chef Fu bursts out.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useMemo, useRef, useState } from 'react'
import { say, SparklePuppet, useAlive, useElementSize, wait, type PuppetHandle, useTimers } from '../../../../../sdk'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { ChefFu } from '../../puppets/ChefFu'
import { DouDou } from '../../puppets/DouDou'
import { WordCard } from '../../WordCard'
import { BRIDGE, DOOR, oldTownGeo, OldTownScene, panFor, spot, WALK_Y } from './scene/OldTownScene'
import { dsfx } from './sfx'
import { useWord } from './shared'

const D = L.dumplings

export function OldTown({ onDone }: { onDone: () => void }) {
  const timers = useTimers()
  const box = useRef<HTMLDivElement>(null)
  const { width: W, height: H } = useElementSize(box)
  const [stage, setStage] = useState<'bridge' | 'walk' | 'door' | 'chef'>('bridge')
  const sparkle = useRef<PuppetHandle>(null)
  const dou = useRef<PuppetHandle>(null)
  const chef = useRef<PuppetHandle>(null)
  const [word, showWord] = useWord()
  const alive = useAlive()

  // The street is drawn for this screen; it pans so the spot of interest is in view.
  const g = useMemo(() => oldTownGeo(W, H), [W, H])
  const pan = g ? panFor(g, stage === 'bridge' ? 'bridge' : 'door') : 0

  useEffect(() => {
    const t = timers.later(() => {
      void sparkle.current?.play('wave')
      void dou.current?.play('wave')
    }, 400)
    return () => clearTimeout(t)
  }, [])

  const tapBridge = async () => {
    if (stage !== 'bridge') return
    dsfx.trot()
    setStage('walk')
    void dou.current?.play('run')
    void sparkle.current?.play('hop')
    await say(D.zigzag)
    await wait(300)
    if (alive()) setStage('door')
  }
  const tapDoor = async () => {
    if (stage !== 'door') return
    dsfx.door()
    setStage('chef')
    await wait(350)
    if (alive()) dsfx.burst()
    void chef.current?.play('aiyo')
    showWord('aiyo')
    await say(D.aiyo)
    await wait(300)
    if (alive()) onDone()
  }

  // The friends are as big as the street makes them (strip units), standing on the walkway near its front edge. They
  // walk until they are just left of the door; Chef Fu comes out a step in front of it.
  const big = g && !g.wide ? 1.2 : 1 // a tall screen has more walkway in front: they stand nearer, so bigger
  const sparkleH = g ? 262 * g.k * big : 0
  const douH = g ? 208 * g.k * big : 0
  const gap = Math.min(16, W * 0.02)
  const left = W * 0.04
  const feet = H * 0.04
  const doorX = g ? pan + (DOOR.x + DOOR.w / 2) * g.k : 0
  const chefH = g ? 400 * g.k * (big > 1 ? 1.1 : 1) : 0
  const walkTo = g ? Math.max(0, doorX - chefH * 0.42 - (sparkleH * 0.87 + douH * 0.83 + gap) - left) : 0
  const feetY = g ? (H - feet - g.oy) / g.k : 0 // the friends' feet, in strip units
  const chefBottom = g ? H - (g.oy + (WALK_Y + (feetY - WALK_Y) * 0.6) * g.k) : 0
  const hop = H * 0.03

  return (
    <div ref={box} style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#A183DC' }}>
      {g && (
        <OldTownScene g={g} pan={pan} open={stage === 'chef'}>
          <button aria-label="zig-zag bridge" onClick={tapBridge} className={stage === 'bridge' ? 'world-glow' : undefined} style={{ ...spot(g, BRIDGE), background: 'rgba(255,255,255,0.01)', border: 'none', borderRadius: 40 * g.k, padding: 0 }} />
          <button aria-label="dumpling house door" onClick={tapDoor} className={stage === 'door' ? 'world-glow' : undefined} style={{ ...spot(g, DOOR), background: 'rgba(255,255,255,0.01)', border: 'none', borderRadius: 8 * g.k, padding: 0 }} />
        </OldTownScene>
      )}
      {/* Chef Fu bursts out of the door. */}
      <AnimatePresence>
        {stage === 'chef' && g && (
          <motion.div key="chef" initial={{ scale: 0.2, y: -40 * g.k, opacity: 0 }} animate={{ scale: 1, y: 0, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }} style={{ position: 'absolute', left: doorX, bottom: chefBottom, translate: '-50% 0', height: chefH, zIndex: 5, transformOrigin: '50% 100%' }}>
            <ChefFu ref={chef} height="100%" />
          </motion.div>
        )}
      </AnimatePresence>
      {/* Sparkle and Dou Dou on the walkway; they zig-zag along when she taps the bridge. */}
      {g && (
        <motion.div
          animate={stage === 'walk' ? { x: [0, walkTo * 0.27, walkTo * 0.53, walkTo * 0.8, walkTo], y: [0, -hop, 0, -hop, 0] } : stage === 'bridge' ? { x: 0 } : { x: walkTo, y: 0 }}
          transition={{ duration: stage === 'walk' ? 1.8 : 0.4 }}
          style={{ position: 'absolute', left, bottom: feet, display: 'flex', alignItems: 'flex-end', gap, zIndex: 4, pointerEvents: 'none' }}
        >
          <SparklePuppet ref={sparkle} height={`${sparkleH}px`} lookToward={0.6} />
          <DouDou ref={dou} height={`${douH}px`} />
        </motion.div>
      )}
      {stage !== 'chef' && (
        <div style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', padding: '0 12px', zIndex: 20 }}>
          <PromptBubble text={stage === 'bridge' ? D.bridge : stage === 'door' ? D.door : D.zigzag} speak={stage !== 'walk'} />
        </div>
      )}
      <WordCard word={word} />
    </div>
  )
}
