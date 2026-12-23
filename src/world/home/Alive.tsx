// A card whose friend moves now and then, like the portraits on a wizard's wall: a blink, a wave, a tipped head, then still
// again. The still cover shows first; once its layers have loaded they take its place, looking just the same. Only one
// card on the screen stirs at a time, with a rest in between (`useStirring`). What they do: moves.ts.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { useTimers } from '../../sdk'
import parts from '../shelf/alive/parts.json'
import { MOVES, type Act } from './moves'

interface Part {
  id: string
  /** It rides on this part. */
  on?: string
  /** Where it turns, percent of the picture. */
  joint: number[]
  /** Someone stands in front of some of it: `<id>-front` is what shows. */
  behind?: boolean
  /** Always behind everyone (a tail): drawn only there. */
  back?: boolean
  looks?: string[]
}
const PARTS: Record<string, Part[]> = parts
const files = import.meta.glob<string>('../shelf/alive/**/*.webp', { eager: true, import: 'default', query: '?no-inline' })

/** The moving cards on the page now. */
const cards = new Set<{ name: string; el: HTMLElement; last: number }>()

/** The card's layers over its still picture, if it has any (`name`: its key). */
export function Alive({ name, still, children }: { name: string; /** The cover's own file. */ still: string; children: ReactNode }) {
  return PARTS[name] && MOVES[name] ? <Layers name={name} still={still}>{children}</Layers> : children
}

function Layers({ name, still, children }: { name: string; still: string; children: ReactNode }) {
  const el = useRef<HTMLSpanElement>(null)
  const [near, setNear] = useState(false)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    const seen = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return
      seen.disconnect()
      setNear(true)
    })
    seen.observe(el.current!)
    return () => seen.disconnect()
  }, [])
  useEffect(() => {
    if (!near) return
    let here = true
    // (A layer that won't load leaves the still picture up.)
    void Promise.all([...el.current!.querySelectorAll('img')].map((img) => img.decode())).then(() => here && setReady(true), () => {})
    return () => void (here = false)
  }, [near])
  useEffect(() => {
    if (!ready) return
    const card = { name, el: el.current!, last: -1 }
    cards.add(card)
    return () => void cards.delete(card)
  }, [ready, name])

  const src = (layer: string) => files[`../shelf/alive/${name}/${layer}.webp`]
  const all = PARTS[name]
  /** On its joint, and on the joint of whatever it rides on. */
  const joined = (p: Part, inside: ReactNode): ReactNode => {
    const turning = (
      <span data-part={p.id} style={{ transformOrigin: `${p.joint[0]}% ${p.joint[1]}%` }}>
        {inside}
      </span>
    )
    const under = all.find((q) => q.id === p.on)
    return under ? joined(under, turning) : turning
  }
  return (
    <>
      {!ready && children}
      <span ref={el} className="home-layers" style={{ opacity: ready ? 1 : 0 }} aria-hidden>
        {near && (
          <>
            {/* All of each part, behind the body: its shadow on the card, and what comes out from behind as it turns. */}
            {all.map((p) => (
              <span key={p.id}>{joined(p, <Lit src={src(p.id)} edge={p.back ? src(p.id) : undefined} shadow />)}</span>
            ))}
            <Lit src={src('body')} edge={still} shadow />
            {all.filter((p) => !p.back).map((p) => (
              <span key={p.id}>{joined(p, <Lit src={src(p.behind ? `${p.id}-front` : p.id)} edge={src(p.id)} looks={p.looks?.map((l) => [l, src(`${p.id}-${l}`)])} />)}</span>
            ))}
          </>
        )}
      </span>
    </>
  )
}

/** One layer with the light and shade every cover has (Home.tsx `Drawing`), and the eyes' other looks over it. `edge`: the
 *  shape whose upper left edges catch the light (all of the part, so none falls where something in front cuts it off). */
function Lit({ src, edge, shadow, looks = [] }: { src: string; edge?: string; shadow?: boolean; looks?: string[][] }) {
  const shape = `url("${src}")`
  return (
    <span className="home-layer">
      <img src={src} className={shadow ? 'home-layer-shadow' : undefined} alt="" draggable={false} />
      {looks.map(([look, eyes]) => (
        <img key={look} className="home-look" data-look={look} src={eyes} alt="" draggable={false} />
      ))}
      <span className="home-shade" style={{ maskImage: shape }} />
      {edge && <span className="home-lit" style={{ maskImage: `${shape}, url("${edge}")` }} />}
    </span>
  )
}

/** Plays an act on a card, and says how long it takes (ms). The browser runs it, so nothing here ticks. */
export function play(el: HTMLElement, act: Act): number {
  let end = 0
  for (const step of act) {
    end = Math.max(end, step.at + step.ms)
    for (const part of el.querySelectorAll(`[data-part="${step.part}"]`)) {
      if ('look' in step) {
        // A look that rides on another part belongs to that one.
        part.querySelector(`[data-look="${step.look}"]`)?.animate([{ opacity: 1 }, { opacity: 1 }], { delay: step.at, duration: step.ms })
      } else part.animate(['none', ...step.through, 'none'].map((transform) => ({ transform, easing: 'ease-in-out' })), { delay: step.at, duration: step.ms })
    }
  }
  return end
}

const onScreen = (el: HTMLElement) => {
  const r = el.getBoundingClientRect()
  return r.left > -r.width * 0.2 && r.right < innerWidth + r.width * 0.2 && r.top > -r.height * 0.2 && r.bottom < innerHeight + r.height * 0.2
}

/** Now and then, one of the moving cards on the screen does something. `on`: not while a card is opening. */
export function useStirring(on: boolean) {
  const timers = useTimers()
  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let timer: number
    let before = ''
    const next = () => {
      const seen = document.hidden ? [] : [...cards].filter((c) => onScreen(c.el))
      // Somebody else's turn, if there is somebody else.
      const others = seen.filter((c) => c.name !== before)
      const from = others.length ? others : seen
      const card = from[Math.floor(Math.random() * from.length)]
      let rest = 900
      if (card) {
        const acts = MOVES[card.name]
        card.last = card.last < 0 ? Math.floor(Math.random() * acts.length) : (card.last + 1 + Math.floor(Math.random() * (acts.length - 1))) % acts.length
        before = card.name
        rest = play(card.el, acts[card.last]) + 1800 + Math.random() * 2600
      }
      timer = timers.later(next, rest)
    }
    timer = timers.later(next, 1500)
    return () => timers.cancel(timer)
  }, [on, timers])
}
