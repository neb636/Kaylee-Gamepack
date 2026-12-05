// Picking tea on the hill. The verb is plucking: she pulls a bright tip, it stretches and snaps off the bush into her
// hand, and she drops it in the basket (two taps on a tip do the same by themselves). It gets richer three times: the
// near row with the basket standing still; then Po Po swings the basket onto her back and wanders along the row, so
// the basket is something to catch; then the morning mist rolls over the bushes and has to be rubbed away to find the
// tips. Nothing is wrong: a tip dropped on Bao Bao gets eaten ("Bleh!"), one on Po Po's hat is a decoration, one
// dropped anywhere else flutters to the path and waits for a tap; a big old leaf only shakes its bush; Po Po, poked,
// curls into a ball and rolls. Picked tips grow back, so the bushes are never bare.
import { animate, AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type CSSProperties } from 'react'
import { burst, clamp, say, spendHint, useAlive, useElementSize, useLandscape, usePointerDrag, useTimers, wait, type Line, type PuppetHandle } from '../../../../../sdk'
import { knobs } from '../../../../kit/knobs'
import { PromptBubble } from '../../../../kit/Stage'
import { L } from '../../lines'
import { BaoBao } from '../../puppets/BaoBao'
import { PoPo } from '../../puppets/PoPo'
import type { ActivityProps } from '../../Place'
import { BUSH_H, BUSH_TIPS, BUSH_W, NEAR, PATH, SPRIG_H, SPRIG_W } from './layout'
import { Basket, BigLeaf, Bush, MistPuff, Sprig } from './props'
import { TeaScene } from './Scene'
import { tsfx } from './sfx'

const T = L.tea
export type Phase = 'pick' | 'climb' | 'mist'
/** The activity's stars (the pill): two for picking, the rest for the farmyard and the party (TeaHill.tsx). */
const TOTAL = 6
/** Tips each round asks for, and how many were in the basket when it started. */
const NEED: Record<Phase, number> = { pick: 3, climb: 4, mist: 4 }
const BEFORE: Record<Phase, number> = { pick: 0, climb: 3, mist: 7 }
const ALL = 11
const NEXT: Record<Phase, Phase | null> = { pick: 'climb', climb: 'mist', mist: null }

const FILE = 'src/world/places/china/activities/tea/Hill.tsx'
const FEEL = knobs('teaPick', 'Picking tea', FILE, {
  pull: { value: 0.2, min: 0.06, max: 0.5, step: 0.01, label: 'Pull to snap', unit: '× bush', note: 'how far she pulls a tip before it snaps off, as a part of the bush width', main: true },
  stretch: { value: 0.7, min: 0, max: 1.6, step: 0.05, label: 'Stretch', note: 'how much longer a tip gets just before it snaps', main: true },
  fly: { value: 0.5, min: 0.2, max: 1.2, step: 0.05, label: 'Flight', unit: 's', note: 'how long a dropped tip takes to land', main: true },
  reach: { value: 1.25, min: 0.6, max: 2.5, step: 0.05, label: 'Basket reach', unit: '× basket', note: 'how near the basket a tip has to be let go to fall in', main: true },
  regrow: { value: 2.4, min: 0.5, max: 8, step: 0.1, label: 'Grow back', unit: 's', note: 'how soon a new tip grows where one was picked' },
  walk: { value: 9, min: 4, max: 20, step: 0.5, label: "Po Po's walk", unit: 's', note: 'how long she takes to cross the row with the basket' },
  wipe: { value: 0.3, min: 0.1, max: 1, step: 0.02, label: 'Mist rub', unit: '× width', note: 'how far a finger rubs to clear one puff of mist' },
})

interface Tip {
  id: number
  bush: number
  slot: number
}
interface Loose {
  id: number
  /** Where she let go, and where it lands (px in the field). */
  x: number
  y: number
  tx: number
  ty: number
  to: 'basket' | 'bao' | 'hat' | 'ground'
  /** Lying on the path, waiting for a tap. */
  down?: boolean
}
interface Puff {
  id: number
  x: number
  y: number
}

const BUSHES = 3
/** Which tip slots a bush starts with (the others are where new ones grow). */
const FIRST = [0, 1, 2]
let ids = 1

export function Hill({ start, onSection, onDone, setProgress }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  const timers = useTimers()
  const alive = useAlive()
  const landscape = useLandscape()
  const field = useRef<HTMLDivElement>(null)
  const { width: fw, height: fh } = useElementSize(field)
  const bao = useRef<PuppetHandle>(null)
  const popo = useRef<PuppetHandle>(null)
  const popoBox = useRef<HTMLDivElement>(null)
  const baoBox = useRef<HTMLDivElement>(null)
  const basketBox = useRef<HTMLDivElement>(null)
  const bushEls = useRef<(HTMLDivElement | null)[]>([])
  const busy = useRef(false)
  const idleAt = useRef(Date.now())
  const said = useRef({ first: false, big: false, bleh: 0, roll: 0, hat: false })

  const [phase, setPhase] = useState<Phase>(start ?? 'pick')
  const [count, setCount] = useState(BEFORE[start ?? 'pick'])
  const countRef = useRef(count)
  const [tips, setTips] = useState<Tip[]>(() => Array.from({ length: BUSHES }, (_, bush) => FIRST.map((slot) => ({ id: ids++, bush, slot }))).flat())
  const [loose, setLoose] = useState<Loose[]>([])
  const [puffs, setPuffs] = useState<Puff[]>([])
  const [hatLeaf, setHatLeaf] = useState(false)
  const [rolling, setRolling] = useState(false)
  const [prompt, setPrompt] = useState<Line | null>(null)
  const phaseRef = useRef(phase)
  phaseRef.current = phase
  const carried = phase !== 'pick' // the basket is on Po Po's back
  const walking = phase === 'climb' && !rolling

  // --- layout, from the field's size ---------------------------------------------------------------------------
  const ready = fw > 0 && fh > 0
  const bushW = Math.min(fw * (landscape ? 0.22 : 0.3), fh * 0.36)
  const bushH = (bushW * BUSH_H) / BUSH_W
  const bushX = (i: number) => fw * (landscape ? [0.28, 0.48, 0.68][i] : [0.19, 0.5, 0.81][i])
  const bushFoot = fh * NEAR + bushH * 0.3
  const sprigH = Math.max(bushH * 0.42, 54)
  const sprigW = (sprigH * SPRIG_W) / SPRIG_H
  const target = Math.min(fw, fh) < 500 ? 64 : 88
  const who = Math.min(fh * (landscape ? 0.34 : 0.26), fw * 0.3)
  const ground = fh * PATH
  const baoX = fw * (landscape ? 0.09 : 0.14)
  const popoHome = fw * (landscape ? 0.91 : 0.86)
  const basketW = Math.min(fw * 0.19, fh * 0.2, 210)
  const basketX = fw * (landscape ? 0.6 : 0.5)
  const tipAt = (t: Tip) => {
    const [x, y] = BUSH_TIPS[t.slot]
    return { x: bushX(t.bush) + (x / BUSH_W - 0.5) * bushW, y: bushFoot - bushH + (y / BUSH_H) * bushH }
  }

  const touch = () => (idleAt.current = Date.now())
  const local = (el: HTMLElement | null, fy = 0.5) => {
    const f = field.current?.getBoundingClientRect()
    const r = el?.getBoundingClientRect()
    return f && r ? { x: r.left + r.width / 2 - f.left, y: r.top + r.height * fy - f.top, h: r.height } : { x: 0, y: 0, h: 0 }
  }
  /** Where the basket's mouth is right now (on the path, or on Po Po's back as she walks). */
  const basketAt = () => (phaseRef.current === 'pick' ? local(basketBox.current, 0.3) : local(popoBox.current, 0.42))

  useEffect(() => tsfx.bed(), [])
  useEffect(() => {
    setProgress(phase === 'pick' ? 0 : 1, TOTAL)
    onSection?.(phase)
    if (phase === 'pick') setPrompt(T.pick)
    if (phase === 'mist') rollMist()
  }, [])
  // A quiet hint if she hasn't touched anything for a while.
  useEffect(() => {
    const t = timers.every(() => {
      if (busy.current || Date.now() - idleAt.current < 9000) return
      idleAt.current = Date.now() + 16000
      if (spendHint(T.hint)) setPrompt(T.hint)
    }, 1000)
    return () => clearInterval(t)
  }, [])

  // --- the mist ---------------------------------------------------------------------------------------------------
  const puffLife = useRef(new Map<number, number>())
  const puffEls = useRef(new Map<number, HTMLDivElement>())
  const puffW = bushW * 1.25
  function rollMist() {
    const list: Puff[] = Array.from({ length: BUSHES * 2 }, (_, i) => ({ id: ids++, x: Math.floor(i / 2) + (i % 2 ? 0.2 : -0.2), y: i % 2 ? 0.35 : 0.72 }))
    for (const p of list) puffLife.current.set(p.id, 1)
    setPuffs(list)
  }
  const lastPoof = useRef(0)
  /** A finger went `moved` px through the mist at this client point (a tap counts as a good rub). */
  const wipe = (cx: number, cy: number, moved: number) => {
    for (const [id, el] of puffEls.current) {
      const r = el.getBoundingClientRect()
      if (Math.hypot(cx - (r.left + r.width / 2), (cy - (r.top + r.height / 2)) * 1.4) > r.width * 0.55) continue
      const life = (puffLife.current.get(id) ?? 0) - moved / (fw * FEEL.wipe)
      puffLife.current.set(id, life)
      el.style.opacity = String(clamp(life, 0, 1) * 0.92)
      el.style.transform = `translate(-50%, -50%) scale(${1 + (1 - clamp(life, 0, 1)) * 0.25})`
      if (performance.now() - lastPoof.current > 260) {
        lastPoof.current = performance.now()
        tsfx.poof()
      }
      if (life <= 0) {
        puffLife.current.delete(id)
        setPuffs((list) => list.filter((p) => p.id !== id))
      }
    }
  }
  const wiping = useRef<{ id: number; x: number; y: number } | null>(null)
  useEffect(() => {
    const move = (e: PointerEvent) => {
      const w = wiping.current
      if (!w || e.pointerId !== w.id) return
      wipe(e.clientX, e.clientY, Math.hypot(e.clientX - w.x, e.clientY - w.y))
      w.x = e.clientX
      w.y = e.clientY
    }
    const up = (e: PointerEvent) => {
      if (wiping.current?.id === e.pointerId) wiping.current = null
    }
    window.addEventListener('pointermove', move)
    window.addEventListener('pointerup', up)
    window.addEventListener('pointercancel', up)
    return () => {
      window.removeEventListener('pointermove', move)
      window.removeEventListener('pointerup', up)
      window.removeEventListener('pointercancel', up)
    }
  }, [fw])

  // --- picking ----------------------------------------------------------------------------------------------------
  const regrow = (bush: number) =>
    timers.later(() => {
      setTips((list) => {
        const taken = list.filter((t) => t.bush === bush).map((t) => t.slot)
        const free = BUSH_TIPS.map((_, s) => s).filter((s) => !taken.includes(s))
        if (!free.length || taken.length >= 3) return list
        tsfx.sprout()
        return [...list, { id: ids++, bush, slot: free[Math.floor(Math.random() * free.length)] }]
      })
    }, FEEL.regrow * 1000)

  const popped = () => {
    touch()
    tsfx.pluck()
    if (said.current.first) return
    said.current.first = true
    setPrompt(null)
    void say(T.first).then(() => alive() && countRef.current === 0 && setPrompt(T.basket))
  }

  /** She let go of a tip at this client point (or `auto`: a tapped tip goes to the basket by itself). */
  const release = (tip: Tip, cx: number, cy: number, auto = false) => {
    const f = field.current!.getBoundingClientRect()
    const x = cx - f.left
    const y = cy - f.top
    const b = basketAt()
    const baoAt = local(baoBox.current, 0.42)
    const hat = local(popoBox.current, 0.12)
    let to: Loose['to'] = 'ground'
    let tx = clamp(x, fw * 0.06, fw * 0.94)
    let ty = ground - sprigH * 0.2
    if (auto || Math.hypot(x - b.x, y - b.y) < basketW * FEEL.reach) [to, tx, ty] = ['basket', b.x, b.y]
    else if (Math.hypot(x - baoAt.x, y - baoAt.y) < who * 0.42) [to, tx, ty] = ['bao', baoAt.x, baoAt.y + who * 0.08]
    else if (!carried && Math.hypot(x - hat.x, y - hat.y) < who * 0.4) [to, tx, ty] = ['hat', hat.x, hat.y]
    setTips((list) => list.filter((t) => t.id !== tip.id))
    setLoose((list) => [...list, { id: tip.id, x, y, tx, ty, to }])
    regrow(tip.bush)
  }

  const landed = (leaf: Loose) => {
    if (leaf.to === 'ground') {
      tsfx.flutter()
      setLoose((list) => list.map((l) => (l.id === leaf.id ? { ...l, x: l.tx, y: l.ty, down: true } : l)))
      return
    }
    setLoose((list) => list.filter((l) => l.id !== leaf.id))
    if (leaf.to === 'bao') {
      tsfx.munch()
      void bao.current?.play('munch')
      const n = said.current.bleh++
      if (n < 4) timers.later(() => void say(T.bleh[n % T.bleh.length]), 700)
      return
    }
    if (leaf.to === 'hat') {
      tsfx.drop()
      setHatLeaf(true)
      void popo.current?.play('wiggle')
      if (!said.current.hat) void say(T.hat)
      said.current.hat = true
      return
    }
    tsfx.drop()
    const n = ++countRef.current
    setCount(n)
    setPrompt(null)
    if (basketBox.current) void animate(basketBox.current, { scale: [1, 1.12, 0.96, 1] }, { duration: 0.35 })
    const p = phaseRef.current
    if (n >= BEFORE[p] + NEED[p] && !busy.current) void finishRound(p)
  }

  /** A leaf on the path, tapped: it hops into the basket. */
  const pickUp = (leaf: Loose) => {
    touch()
    tsfx.pluck()
    const b = basketAt()
    setLoose((list) => list.map((l) => (l.id === leaf.id ? { ...l, down: false, to: 'basket', tx: b.x, ty: b.y } : l)))
  }

  const finishRound = async (p: Phase) => {
    busy.current = true
    const next = NEXT[p]
    await wait(350)
    if (!alive()) return
    if (p === 'pick') {
      setProgress(1, TOTAL)
      tsfx.hoist()
      setPhase('climb')
      onSection?.('climb')
      void popo.current?.play('hop')
      await say(T.climb)
    } else if (p === 'climb') {
      setPhase('mist')
      onSection?.('mist')
      rollMist()
      setPrompt(T.mist)
    } else {
      setProgress(2, TOTAL)
      tsfx.full()
      burst()
      void popo.current?.play('cheer')
      void bao.current?.play('cheer')
      await say(T.full)
      await wait(600)
      if (alive()) onDone()
      return
    }
    busy.current = !next
    touch()
  }

  // --- pokes ------------------------------------------------------------------------------------------------------
  const shake = (bush: number) => {
    touch()
    tsfx.rustle()
    const el = bushEls.current[bush]
    if (el) void animate(el, { rotate: [0, -5, 4, -2, 0], scaleY: [1, 0.95, 1.03, 1] }, { duration: 0.5 })
    if (!said.current.big) void say(T.bigLeaf)
    said.current.big = true
  }
  const rollPopo = async () => {
    if (rolling || busy.current) return
    touch()
    setRolling(true)
    tsfx.roll()
    const n = said.current.roll++
    void say(T.roll[n % T.roll.length])
    const box = popoBox.current
    const away = (local(box).x > fw / 2 ? -1 : 1) * fw * 0.22
    if (box) void animate(box, { x: [0, away, 0] }, { duration: 1.9, times: [0, 0.5, 1], ease: 'easeInOut' })
    await popo.current?.play('roll')
    if (!alive()) return
    setRolling(false)
    if (n === 0) void say(T.rollFact, { interrupt: false })
  }
  const tickleBao = () => {
    touch()
    tsfx.boing()
    void bao.current?.play('roll')
  }
  const fact = (what: 'hill' | 'well') => {
    touch()
    void say(what === 'hill' ? T.factHill : T.factWell)
  }

  // Po Po wanders along the row with the basket (climb), and comes home for the mist.
  const walk = useRef<ReturnType<typeof animate> | null>(null)
  useEffect(() => {
    const box = popoBox.current
    if (!box || !ready) return
    walk.current?.stop()
    if (phase === 'climb') {
      const far = `${-(popoHome - fw * (landscape ? 0.2 : 0.3))}px`
      walk.current = animate(box, { left: ['0px', far] }, { duration: FEEL.walk, repeat: Infinity, repeatType: 'mirror', ease: 'easeInOut' })
    } else walk.current = animate(box, { left: '0px' }, { duration: 0.8 })
    return () => walk.current?.stop()
  }, [phase, ready, landscape])
  useEffect(() => {
    if (phase !== 'climb') return
    if (walking) walk.current?.play()
    else walk.current?.pause()
  }, [walking, phase])

  // The first few tips already show over the rim: a basket that looks empty after three picks reads as broken.
  const fill = clamp(count / ALL, 0, 1) ** 0.55
  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', background: '#CDEBD2' }}>
      <div ref={field} data-tea-phase={phase} data-tea-count={count} style={{ position: 'absolute', inset: 0, containerType: 'size' }}>
        {/* The hill: it slides down a little each time they climb a row. */}
        <motion.div initial={false} animate={{ y: phase === 'pick' ? '0%' : phase === 'climb' ? '9%' : '15%', scale: phase === 'pick' ? 1 : phase === 'climb' ? 1.16 : 1.3 }} transition={{ duration: 1.4, ease: 'easeInOut' }} style={{ position: 'absolute', inset: 0, transformOrigin: '50% 30%', willChange: 'transform', containerType: 'size' }}>
          <TeaScene onFact={fact} />
        </motion.div>
        {ready && (
          <>
            {/* The row she picks from. A new row slides in when they climb. */}
            <AnimatePresence initial={false}>
              <motion.div key={phase === 'pick' ? 'row0' : 'row1'} initial={{ y: -fh * 0.3, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: fh * 0.5, opacity: 0 }} transition={{ duration: 1.1, ease: 'easeInOut' }} style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
                {Array.from({ length: BUSHES }, (_, i) => (
                  <div key={i} ref={(el) => void (bushEls.current[i] = el)} style={{ position: 'absolute', left: bushX(i) - bushW / 2, top: bushFoot - bushH, width: bushW, height: bushH, transformOrigin: '50% 100%', willChange: 'transform' }}>
                    <Bush style={{ width: '100%', height: '100%' }} />
                    {/* Two big old leaves: a pull only shakes the bush. */}
                    {[[0.26, 0.62, -24], [0.72, 0.58, 20]].map(([x, y, r], k) => (
                      <button key={k} aria-label="A big old leaf" onClick={() => shake(i)} style={{ ...BARE, position: 'absolute', left: `${x * 100}%`, top: `${y * 100}%`, width: sprigW * 0.9, height: sprigH * 0.9, translate: '-50% -80%', rotate: `${r}deg`, pointerEvents: 'auto' }}>
                        <BigLeaf style={{ width: '100%', height: '100%' }} />
                      </button>
                    ))}
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* The friends, on the path in front of the row. */}
            <div ref={baoBox} style={{ position: 'absolute', left: baoX, top: ground - who, height: who, translate: '-50% 0', zIndex: 2 }}>
              <BaoBao ref={bao} height={`${who}px`} onTap={tickleBao} />
            </div>
            <div style={{ position: 'absolute', left: popoHome, top: ground - who * 0.86, height: who * 0.86, translate: '-50% 0', zIndex: 2 }}>
              <div ref={popoBox} style={{ position: 'relative', height: '100%', willChange: 'transform, left' }}>
                <PoPo ref={popo} height={`${who * 0.86}px`} basket={carried} leaf={hatLeaf} onTap={() => void rollPopo()} />
              </div>
            </div>
            {!carried && (
              <div ref={basketBox} data-basket style={{ position: 'absolute', left: basketX - basketW / 2, top: ground - basketW * 0.82, width: basketW, zIndex: 3, willChange: 'transform' }}>
                <Basket fill={fill} style={{ width: '100%' }} />
              </div>
            )}

            {/* The tips. */}
            {tips.map((t) => (
              <TipView key={t.id} at={tipAt(t)} w={sprigW} h={sprigH} target={target} pull={bushW * FEEL.pull} glow={phase === 'pick' && count === 0} onPop={popped} onRelease={(x, y) => release(t, x, y)} onAuto={(x, y) => (popped(), release(t, x, y, true))} onTouch={touch} />
            ))}

            {/* Tips in the air, and the ones lying on the path. */}
            {loose.map((l) =>
              l.down ? (
                <button key={`d${l.id}`} aria-label="A tea tip on the path" onClick={() => pickUp(l)} style={{ ...BARE, position: 'absolute', left: l.x, top: l.y, width: Math.max(sprigW, target), height: Math.max(sprigH, target), translate: '-50% -70%', rotate: '72deg', zIndex: 4 }}>
                  <Sprig style={{ width: sprigW, height: sprigH, margin: 'auto' }} />
                </button>
              ) : (
                <motion.div
                  key={`a${l.id}${l.to}`}
                  initial={{ x: l.x, y: l.y, rotate: 0, scale: 1.1 }}
                  animate={{ x: [l.x, (l.x + l.tx) / 2, l.tx], y: [l.y, Math.min(l.y, l.ty) - fh * 0.12, l.ty], rotate: l.to === 'ground' ? [0, 40, 72] : [0, 200, 380], scale: l.to === 'ground' ? 1 : [1.1, 1, 0.6] }}
                  transition={{ duration: FEEL.fly * (l.to === 'ground' ? 1.5 : 1), ease: 'easeIn', times: [0, 0.45, 1] }}
                  onAnimationComplete={() => landed(l)}
                  style={{ position: 'absolute', left: 0, top: 0, width: sprigW, height: sprigH, marginLeft: -sprigW / 2, marginTop: -sprigH * 0.7, pointerEvents: 'none', zIndex: 6, willChange: 'transform' }}
                >
                  <Sprig style={{ width: '100%', height: '100%' }} />
                </motion.div>
              ),
            )}

            {/* The morning mist over the bushes: rubbed away, or tapped away. */}
            <AnimatePresence>
              {puffs.map((p) => (
                <motion.div key={p.id} initial={{ opacity: 0, x: -fw * 0.3 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, scale: 1.3 }} transition={{ duration: 1.2, ease: 'easeOut' }} style={{ position: 'absolute', left: bushX(Math.round(p.x)) + (p.x - Math.round(p.x)) * bushW * 1.6, top: bushFoot - bushH * (1.15 - p.y * 0.75), zIndex: 5, pointerEvents: 'none' }}>
                  <div
                    ref={(el) => void (el ? puffEls.current.set(p.id, el) : puffEls.current.delete(p.id))}
                    data-mist
                    onPointerDown={(e) => {
                      touch()
                      wiping.current = { id: e.pointerId, x: e.clientX, y: e.clientY }
                      wipe(e.clientX, e.clientY, fw * FEEL.wipe * 0.5)
                    }}
                    style={{ width: puffW, transform: 'translate(-50%, -50%)', opacity: 0.92, pointerEvents: 'auto', touchAction: 'none', willChange: 'transform, opacity', cursor: 'pointer' }}
                  >
                    <MistPuff style={{ width: '100%' }} />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </>
        )}
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 'var(--top-clear)', display: 'flex', justifyContent: 'center', pointerEvents: 'none', zIndex: 8, padding: '0 12px' }}>
        <div style={{ pointerEvents: 'auto' }}>{prompt && <PromptBubble text={prompt} />}</div>
      </div>
    </div>
  )
}

const BARE: CSSProperties = { border: 'none', background: 'none', padding: 0, display: 'grid', placeItems: 'center', cursor: 'pointer' }

/** One tip on a bush. A pull stretches it toward her finger until it snaps off and rides in her hand; letting go
 *  sooner springs it back. The first tap makes it wiggle, the second picks it for her. */
function TipView({ at, w, h, target, pull, glow, onPop, onRelease, onAuto, onTouch }: { at: { x: number; y: number }; w: number; h: number; target: number; pull: number; glow: boolean; onPop: () => void; onRelease: (x: number, y: number) => void; onAuto: (x: number, y: number) => void; onTouch: () => void }) {
  const hit = useRef<HTMLDivElement>(null)
  const art = useRef<HTMLDivElement>(null)
  const off = useRef(false)
  const taps = useRef(0)
  const lastTug = useRef(0)
  const set = (transform: string, origin = '50% 100%', ease = false) => {
    const el = art.current
    if (!el) return
    el.style.transition = ease ? 'transform 0.35s cubic-bezier(.3,1.8,.5,1)' : 'none'
    el.style.transformOrigin = origin
    el.style.transform = transform
  }
  usePointerDrag(hit, {
    threshold: 4,
    onStart: onTouch,
    onMove: ({ dx, dy }) => {
      const d = Math.hypot(dx, dy)
      if (!off.current && d >= pull) {
        off.current = true
        if (hit.current) hit.current.style.zIndex = '7'
        onPop()
      }
      if (off.current) return set(`translate(${dx}px, ${dy}px) rotate(${clamp(dx * 0.08, -25, 25)}deg) scale(1.15)`, '50% 60%')
      const k = d / pull
      const lean = clamp((Math.atan2(dx, -dy) * 180) / Math.PI, -70, 70)
      set(`rotate(${lean * Math.min(1, k * 1.5)}deg) scaleY(${1 + k * FEEL.stretch}) scaleX(${1 - k * 0.12})`)
      if (performance.now() - lastTug.current > 140 && k > 0.25) {
        lastTug.current = performance.now()
        tsfx.tug(1 + k * 0.5)
      }
    },
    onEnd: ({ x, y }) => {
      if (off.current) return onRelease(x, y)
      tsfx.boing()
      set('none', '50% 100%', true)
    },
    onCancel: () => {
      off.current = false
      set('none', '50% 100%', true)
    },
    onTap: () => {
      onTouch()
      const r = art.current?.getBoundingClientRect()
      if (++taps.current >= 2 && r) return onAuto(r.left + r.width / 2, r.top + r.height / 2)
      tsfx.tug(1.3)
      art.current?.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(-16deg) scaleY(1.2)' }, { transform: 'rotate(12deg) scaleY(1.1)' }, { transform: 'rotate(0)' }], { duration: 380 })
    },
  })
  // A finger-sized place to pull: 88 px on an iPad, 64 on a phone (rule 4), however small the sprig is drawn.
  const side = Math.max(w, target)
  const tall = Math.max(h, target)
  return (
    <div ref={hit} role="button" aria-label="A tea tip" data-tip style={{ position: 'absolute', left: at.x - side / 2, top: at.y - tall, width: side, height: tall, display: 'grid', placeItems: 'end center', zIndex: 4, cursor: 'grab' }}>
      <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.55, duration: 0.6 }} style={{ transformOrigin: '50% 100%' }}>
        <div ref={art} style={{ width: w, height: h, willChange: 'transform' }}>
          <Sprig glow={glow} style={{ width: '100%', height: '100%' }} />
        </div>
      </motion.div>
    </div>
  )
}
