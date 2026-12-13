// Write Like a Pharaoh: her name in hieroglyphs inside a cartouche (the oval kings and queens wrote their names in).
// For each letter Sparkle says its sound; she presses and HOLDS the matching wooden stamp until it thunks onto the
// papyrus. The first three spots show a faint outline of the sign; the last three don't. The ibis (the scribes' bird)
// nods along. Then the cartouche turns gold, the signs fill with the scribes' colors and Miu reads it out.
// All drawn by hand in the scribe's room (Room.tsx, props.tsx); the lamp, the pens, the scrolls, the pot, the ibis and
// Miu all answer a poke.
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { burst, say, sample, shuffle, sounds, useAlive, useLandscape, wait, type PuppetHandle, useTimers } from '../../../../../sdk'
import { Poke } from '../../../../kit/Poke'
import { Stage, WIGGLE } from '../../../../kit/Stage'
import { StoryBeat } from '../../../../kit/StoryBeat'
import { useSections } from '../../../../kit/sections'
import { L } from '../../lines'
import type { ActivityProps } from '../../Place'
import { Ibis } from '../../puppets/Ibis'
import { Miu } from '../../puppets/Miu'
import { ALL_GLYPHS, Glyph, GLYPH_INK, NAME_GLYPHS, type GlyphId } from './glyphs'
import { Knob, Lamp, PenPot, Roller, ScrollStack, Shelf, StampArt, Table, WaterPot } from './props'
import { ScribeRoom } from './Room'
import SECTIONS from './sections'
import { ssfx } from './sfx'

const PROMPTS = [L.scribe.k, L.scribe.a, L.scribe.y, L.scribe.l, L.scribe.e, L.scribe.e2]
const HINTED = 3 // the first three spots show a faint outline
const HOLD_MS = 550
/** Seconds with no stamp before the right one glows and the sound is said again. */
const STUCK_MS = 9000

// Papyrus: strips of reed laid across each other, so faint lines both ways, at uneven spacing.
const PAPYRUS = [
  'repeating-linear-gradient(0deg, rgba(196,140,72,0.09) 0 1px, transparent 1px 7px)',
  'repeating-linear-gradient(0deg, rgba(196,140,72,0.12) 0 2px, transparent 2px 19px)',
  'repeating-linear-gradient(90deg, rgba(196,140,72,0.05) 0 1px, transparent 1px 11px)',
  'repeating-linear-gradient(90deg, rgba(196,140,72,0.07) 0 2px, transparent 2px 31px)',
  'linear-gradient(160deg, #FFF1D2, #F6DCA6)',
].join(', ')
const GOLD = '#E8A91C'

function choicesFor(i: number): GlyphId[] {
  const want = NAME_GLYPHS[i].glyph
  return shuffle([want, ...sample(ALL_GLYPHS.filter((g) => g !== want), 2)])
}

const BOB = { y: [0, -14, 0, -4, 0], rotate: [0, -4, 3, 0], transition: { duration: 0.55 } }
const ROCK = { rotate: [0, -9, 7, -4, 2, 0], transition: { duration: 0.7 } }

export function Scribe({ onDone, setProgress }: ActivityProps) {
  const timers = useTimers()
  const { start, param, enter } = useSections(SECTIONS)
  const steps = ['k', 'a', 'y', 'l', 'e-1', 'e-2'] as const
  const seed = start === 'framed' ? 6 : Math.max(0, steps.indexOf(start as (typeof steps)[number]))
  const [written, setWritten] = useState<GlyphId[]>(() => {
    const letters = param('letters').split(',')
    return NAME_GLYPHS.slice(0, seed).map((n, i) => (ALL_GLYPHS.includes(letters[i] as GlyphId) ? (letters[i] as GlyphId) : n.glyph))
  })
  const [story, setStory] = useState(!start || start === 'story')
  const [done, setDone] = useState(seed)
  const [choices, setChoices] = useState<GlyphId[]>(() => choicesFor(Math.min(seed, 5)))
  const [holding, setHolding] = useState<GlyphId | null>(null)
  const [wiggle, setWiggle] = useState<GlyphId | null>(null)
  const [help, setHelp] = useState(false)
  const [framed, setFramed] = useState(start === 'framed')
  const [pokes, setPokes] = useState({ lamp: 0, pens: 0, basket: 0 })
  const timer = useRef<number>(undefined)
  const early = useRef(0)
  const hinted = useRef(-1)
  const busy = useRef(start === 'framed')
  const ibis = useRef<PuppetHandle>(null)
  const miu = useRef<PuppetHandle>(null)
  const alive = useAlive()
  const landscape = useLandscape()
  const want = NAME_GLYPHS[Math.min(done, NAME_GLYPHS.length - 1)].glyph

  useEffect(() => {
    enter(story ? 'story' : framed ? 'framed' : steps[Math.min(done, 5)], { letters: [...written, ...NAME_GLYPHS.slice(written.length).map((n) => n.glyph)].join(',') })
  }, [story, framed, done, written, enter])

  // Three stars (one per two letters): six would crowd the prompt on a phone.
  useEffect(() => setProgress(Math.floor(done / 2), NAME_GLYPHS.length / 2), [done, setProgress])
  useEffect(() => () => clearTimeout(timer.current), [])
  useEffect(() => ssfx.room(), [])

  // Stuck on a letter: the right stamp glows, the ibis points with his beak and the sound is said again.
  useEffect(() => {
    if (story || framed || done >= NAME_GLYPHS.length) return
    const t = timers.later(() => {
      setHelp(true)
      void ibis.current?.play('peck')
      void say(PROMPTS[done])
    }, STUCK_MS)
    return () => clearTimeout(t)
  }, [story, framed, done])

  const press = (g: GlyphId) => {
    if (busy.current || done >= NAME_GLYPHS.length) return
    if (g !== want) {
      // A silly boing and a wobble, never an "oops". The hint is said once a letter; then the right stamp glows.
      ssfx.boing()
      setWiggle(g)
      setHelp(true)
      timers.later(() => setWiggle(null), 500)
      void ibis.current?.play('wiggle')
      if (hinted.current !== done) {
        hinted.current = done
        void say(L.scribe.hint)
      }
      return
    }
    setHolding(g)
    timer.current = timers.later(() => void stamp(), HOLD_MS)
  }

  const release = () => {
    if (!holding) return
    clearTimeout(timer.current)
    setHolding(null)
    // Let go too soon: tell her how (again every other time, so tapping never feels broken).
    if (!busy.current && early.current++ % 2 === 0) void say(L.scribe.hold)
  }

  const stamp = async () => {
    busy.current = true
    setHolding(null)
    const n = done + 1
    setWritten((letters) => [...letters, want])
    setDone(n)
    setHelp(false)
    ssfx.stamp()
    sounds.note(n + 2)
    void ibis.current?.play('nod')
    await wait(500)
    if (!alive()) return
    if (n < NAME_GLYPHS.length) {
      setChoices(choicesFor(n))
      busy.current = false
      return
    }
    setFramed(true)
    await finishFrame()
  }

  const finishFrame = async () => {
    ssfx.gold()
    burst(0.5, 0.4)
    void miu.current?.play('cheer')
    void ibis.current?.play('cheer')
    // The gold name stays on screen at least a couple of seconds, even if a line is quick or doesn't load.
    await Promise.all([say(L.scribe.done), wait(2400)])
    if (!alive()) return
    void ibis.current?.play('dance')
    void miu.current?.play('dance')
    await say(L.scribe.cartouche)
    await wait(400)
    if (alive()) onDone()
  }

  useEffect(() => {
    if (start === 'framed') void finishFrame()
  }, [])

  if (story) return <StoryBeat lines={[L.scribe.story]} friend={<Miu height="100%" />} scene={<ScribeRoom table />} onDone={() => setStory(false)} />

  // Sizes, in the play area's own units (it runs from under the prompt to the bottom of the screen).
  const table = landscape ? 16 : 11
  const slot = landscape ? 'min(10.5cqw, 25cqh)' : 'min(10cqh, 30cqw)'
  const stampW = landscape ? 'min(19cqh, 12cqw)' : 'min(11.5cqh, 24cqw)'
  const ibisH = landscape ? 'min(34cqh, 24cqw)' : 'min(15cqh, 30cqw)'
  const miuH = landscape ? 'min(25cqh, 18cqw)' : 'min(12cqh, 24cqw)'
  const poke = (k: keyof typeof pokes) => setPokes((p) => ({ ...p, [k]: p[k] + 1 }))

  // The stamps stay on the table through the finale (pressing them does nothing then), so nothing jumps or leaves a gap.
  const stamps = choices.map((g) => (
      <motion.div key={`${Math.min(done, NAME_GLYPHS.length - 1)}-${g}`} initial={{ scale: 0 }} animate={wiggle === g ? { ...WIGGLE, scale: 1 } : { scale: 1, x: 0, rotate: 0 }} transition={{ type: 'spring', bounce: 0.5 }} style={{ position: 'relative' }}>
        <button
          aria-label={`${g} stamp`}
          data-glyph={g}
          onPointerDown={() => press(g)}
          onPointerUp={release}
          onPointerLeave={release}
          onPointerCancel={release}
          onContextMenu={(e) => e.preventDefault()}
          style={{ display: 'block', width: stampW, minWidth: 'max(64px, calc(var(--target) * 0.8))', padding: 0, border: 0, background: 'none', pointerEvents: 'auto', touchAction: 'none', WebkitUserSelect: 'none', userSelect: 'none', cursor: 'pointer' }}
        >
          <StampArt glyph={g} holding={holding === g} glow={help && g === want} holdMs={HOLD_MS} />
        </button>
        {!landscape && <Shelf />}
      </motion.div>
    ))

  const ibisEl = (
    <div style={{ position: 'relative', height: ibisH, aspectRatio: '400 / 480', pointerEvents: 'auto' }}>
      <Ibis
        ref={ibis}
        height="100%"
        onTap={() => {
          // He's the scribes' helper: a poke makes him flap, and while a letter is waiting the right stamp lights up.
          ssfx.flap()
          void ibis.current?.play('flap')
          if (!busy.current && done < NAME_GLYPHS.length) setHelp(true)
        }}
      />
      {!landscape && <Shelf />}
    </div>
  )
  const miuEl = (
    <div style={{ height: miuH, aspectRatio: '400 / 480', pointerEvents: 'auto' }}>
      <Miu
        ref={miu}
        height="100%"
        onTap={() => {
          ssfx.purr()
          void miu.current?.play('purr')
        }}
      />
    </div>
  )

  return (
    <Stage scene={<ScribeRoom />} prompt={PROMPTS[Math.min(done, NAME_GLYPHS.length - 1)]} promptHidden={done >= NAME_GLYPHS.length} style={{ padding: 'var(--top-clear) 16px 0' }}>
      <div style={{ position: 'absolute', inset: 0, containerType: 'size' }}>
        {/* The table, out past the stage's side padding to both edges of the screen. */}
        <div style={{ position: 'absolute', left: -16, right: -16, bottom: 0, height: `${table}cqh` }}>
          <Table />
        </div>

        {/* Things on the table to poke. */}
        <Poke name="lamp" label="lamp" onPoke={() => poke('lamp')} sound={ssfx.lamp} move={{ scale: [1, 1.06, 1], transition: { duration: 0.3 } }} style={{ transformOrigin: '50% 100%', left: landscape ? '1cqw' : '2cqw', bottom: `${table - 3}cqh`, height: landscape ? '11cqh' : 'min(8cqh, 11cqw)' }}>
          <Lamp flare={pokes.lamp} />
        </Poke>
        <Poke name="pens" label="pens" onPoke={() => poke('pens')} sound={ssfx.brushes} move={ROCK} style={{ transformOrigin: '50% 100%', left: landscape ? '9.5cqw' : '14cqw', bottom: `${table - 3}cqh`, height: landscape ? '14cqh' : 'min(10cqh, 14cqw)' }}>
          <PenPot jiggle={pokes.pens} />
        </Poke>
        <Poke name="scrolls" label="scrolls" onPoke={() => poke('basket')} sound={ssfx.rustle} move={BOB} style={{ transformOrigin: '50% 100%', right: landscape ? '9cqw' : undefined, left: landscape ? undefined : '25cqw', bottom: `${table - 3.2}cqh`, height: landscape ? '11cqh' : 'min(7cqh, 13cqw)' }}>
          <ScrollStack hop={pokes.basket} />
        </Poke>
        <Poke name="pot" label="pot" sound={ssfx.pot} move={ROCK} style={{ transformOrigin: '50% 100%', right: landscape ? '1.5cqw' : undefined, left: landscape ? undefined : '39cqw', bottom: `${table - 3}cqh`, height: landscape ? '11cqh' : 'min(8cqh, 11cqw)' }}>
          <WaterPot />
        </Poke>

        {/* The papyrus on the wall, with the cartouche on it. */}
        <div style={landscape ? { position: 'absolute', left: 0, right: 0, top: '1cqh', bottom: `calc(${table}cqh + ${ibisH} + 1cqh)`, display: 'grid', placeItems: 'center' } : { position: 'absolute', left: '1cqw', width: '50cqw', top: '1cqh', bottom: `${table + 11}cqh`, display: 'grid', placeItems: 'center' }}>
          <Papyrus landscape={landscape}>
            <Cartouche landscape={landscape} slot={slot} done={done} written={written} framed={framed} />
          </Papyrus>
        </div>

        {/* The stamps, the ibis who helps and Miu: in a row on the table, or on wall shelves when the screen is tall. */}
        {landscape ? (
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: `${table - 3}cqh`, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', gap: '2.6cqw' }}>
            {ibisEl}
            {stamps}
            {miuEl}
          </div>
        ) : (
          <div style={{ position: 'absolute', left: '53cqw', right: '2cqw', top: '1cqh', bottom: `${table - 2.6}cqh`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'space-between' }}>
            {ibisEl}
            {stamps}
            {miuEl}
          </div>
        )}
      </div>
    </Stage>
  )
}

/** The sheet of papyrus, rolled up at both ends (left and right when wide, top and bottom when tall). */
function Papyrus({ landscape, children }: { landscape: boolean; children: ReactNode }) {
  const roll = 'max(18px, 4.4cqmin)'
  const knob = 'max(14px, 3.4cqmin)'
  const end = (side: 'a' | 'b') =>
    landscape ? (
      <div key={side} style={{ position: 'absolute', top: '-3.5%', bottom: '-3.5%', width: roll, [side === 'a' ? 'left' : 'right']: `calc(${roll} * -0.6)` }}>
        <Roller along="y" />
        <Knob style={{ width: knob, left: `calc((${roll} - ${knob}) / 2)`, top: `calc(${knob} * -0.75)` }} />
        <Knob style={{ width: knob, left: `calc((${roll} - ${knob}) / 2)`, bottom: `calc(${knob} * -0.75)` }} />
      </div>
    ) : (
      <div key={side} style={{ position: 'absolute', left: '-4%', right: '-4%', height: roll, [side === 'a' ? 'top' : 'bottom']: `calc(${roll} * -0.6)` }}>
        <Roller along="x" />
        <Knob style={{ height: knob, width: knob, top: `calc((${roll} - ${knob}) / 2)`, left: `calc(${knob} * -0.75)` }} />
        <Knob style={{ height: knob, width: knob, top: `calc((${roll} - ${knob}) / 2)`, right: `calc(${knob} * -0.75)` }} />
      </div>
    )
  return (
    <div style={{ position: 'relative', pointerEvents: 'none' }}>
      <div style={{ position: 'relative', background: PAPYRUS, padding: landscape ? '3.2cqmin 6cqmin' : '6cqmin 4cqmin', boxShadow: '0.6cqmin 1.2cqmin 0 rgba(150,70,90,0.16), inset 0 0 2.4cqmin rgba(214,150,90,0.5)' }}>{children}</div>
      {end('a')}
      {end('b')}
    </div>
  )
}

/** The cartouche: a loop of rope (a double line) with a bar across one end, and a spot for each letter of her name. */
function Cartouche({ landscape, slot, done, written, framed }: { landscape: boolean; slot: string; done: number; written: GlyphId[]; framed: boolean }) {
  const rope = framed ? GOLD : GLYPH_INK
  const width = 'max(8px, 1.3cqmin)'
  return (
    <motion.div
      animate={framed ? { scale: [1, 1.07, 1] } : {}}
      transition={{ duration: 0.8 }}
      style={{
        display: 'flex',
        flexDirection: landscape ? 'row' : 'column',
        alignItems: 'center',
        gap: landscape ? '1cqmin' : '0.6cqmin',
        padding: landscape ? '1.6cqmin 4.4cqmin 1.6cqmin 3.6cqmin' : '3.4cqmin 2cqmin 4.4cqmin',
        borderRadius: 999,
        border: `${width} double ${rope}`,
        background: framed ? 'rgba(255, 228, 140, 0.35)' : 'rgba(255,255,255,0.18)',
        boxShadow: framed ? '0 0 4cqmin rgba(255, 214, 90, 0.9)' : 'none',
        position: 'relative',
        transition: 'border-color 0.5s, background 0.5s, box-shadow 0.5s',
      }}
    >
      {NAME_GLYPHS.map((n, i) => (
        <div key={i} data-slot={i} style={{ display: 'flex', flexDirection: landscape ? 'column' : 'row', alignItems: 'center', gap: '0.4cqmin' }}>
          <motion.div
            animate={i === done && !framed ? { scale: [1, 1.05, 1] } : { scale: 1 }}
            transition={{ repeat: i === done ? Infinity : 0, duration: 1.2 }}
            style={{ position: 'relative', width: slot, height: slot, borderRadius: '22%', display: 'grid', placeItems: 'center', background: i === done ? 'rgba(255, 200, 61, 0.3)' : 'transparent', outline: i === done ? 'max(3px, 0.5cqmin) dashed var(--gold)' : 'none', willChange: 'transform' }}
          >
            {i < done ? (
              <>
                <motion.div initial={{ scale: 1.7, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: 'spring', bounce: 0.5 }}>
                  <Glyph id={written[i]} size={`calc(${slot} * 0.86)`} />
                </motion.div>
                {/* the ink pressed out round the stamp's edge */}
                <motion.div initial={{ scale: 0.4, opacity: 0.7 }} animate={{ scale: 1.25, opacity: 0 }} transition={{ duration: 0.5, ease: 'easeOut' }} style={{ position: 'absolute', inset: '4%', borderRadius: '24%', border: `max(3px, 0.6cqmin) solid ${GLYPH_INK}`, pointerEvents: 'none' }} />
                <AnimatePresence>
                  {framed && (
                    <motion.div initial={{ opacity: 0, scale: 0.7 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.25 + i * 0.14, type: 'spring', bounce: 0.55 }} style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
                      <Glyph id={written[i]} size={`calc(${slot} * 0.86)`} painted />
                    </motion.div>
                  )}
                </AnimatePresence>
              </>
            ) : i === done && i < HINTED ? (
              <Glyph id={n.glyph} size={`calc(${slot} * 0.86)`} faint />
            ) : null}
          </motion.div>
          <span style={{ fontSize: `calc(${slot} * ${landscape ? 0.24 : 0.3})`, fontWeight: 700, color: i < done ? 'var(--hotpink)' : '#C3A47E', lineHeight: 1, minWidth: '1.4ch', textAlign: 'center' }}>{n.letter}</span>
        </div>
      ))}
      {/* The bar at the end of a cartouche, where the rope is tied. */}
      <div style={{ position: 'absolute', ...(landscape ? { right: `calc(${width} * -2.4)`, top: '14%', bottom: '14%', width } : { bottom: `calc(${width} * -2.4)`, left: '14%', right: '14%', height: width }), background: rope, borderRadius: 4, transition: 'background 0.5s' }} />
      {/* A glint of light runs across the gold. */}
      {framed && (
        <div style={{ position: 'absolute', inset: 0, borderRadius: 999, overflow: 'hidden', pointerEvents: 'none' }}>
          <motion.div initial={{ x: '-120%' }} animate={{ x: '320%' }} transition={{ duration: 1.4, delay: 0.3, ease: 'easeInOut' }} style={{ position: 'absolute', top: '-20%', bottom: '-20%', width: '40%', background: 'linear-gradient(100deg, rgba(255,255,255,0) 0%, rgba(255,255,255,0.75) 50%, rgba(255,255,255,0) 100%)', willChange: 'transform' }} />
        </div>
      )}
    </motion.div>
  )
}
