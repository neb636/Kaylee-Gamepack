import { useRef, type ReactNode } from 'react'
import { clamp, sounds, toLocal, usePointerDrag, type DragInfo } from '../../../../../sdk'
import { cookie } from './House'
import { Sweet, frost, type Icing } from './Sweets'
import type { Hat, Coat } from './Santa'

type Point = { x: number; y: number }
type Candy = Point & { kind: number }
type Ribbon = { line: string; color: Icing }
export type Design = { icing: Icing; hat: Hat; coat: Coat; candy: Candy[]; ribbons: Ribbon[] }

// Coordinates are always in the cookie's viewBox, including after a rotation mid-game.
export function landing(box: Element, d: Point): Point {
  const p = toLocal(box, d.x, d.y)
  const y = Math.round(clamp(540*p.y, 84, 478))
  const span = Math.min(222, (y-46)*1.23)
  return { x: Math.round(clamp(p.x*600, 300-span, 300+span)), y }
}

// A tap on the tin places a piece. Fill the spaces around the windows first,
// skipping any she already used by hand.
const spots = [[200,235],[400,235],[159,369],[441,369],[300,444],[244,278],[356,278],[159,279],[441,279],[236,180],[364,180],[74,343],[526,343],[74,423],[526,423],[300,134],[300,207]]
export function freeSpot(candy: Candy[]): Point {
  const space = (x: number, y: number) => Math.min(...candy.map(c => Math.hypot(c.x - x, c.y - y)))
  for (const [x, y] of spots) if (space(x, y) > 50) return { x, y }

  // Keep tapping the same button and the sweets spread into the biggest
  // remaining gaps, even if she filled all the suggested places herself.
  let best = { x: 300, y: 100 }
  let gap = 0
  for (let y = 100; y <= 475; y += 25) {
    const span = Math.min(220, y - 55)
    for (let x = 300 - span; x <= 300 + span; x += 25) {
      const distance = space(x, y)
      if (distance > gap) {
        gap = distance
        best = { x, y }
      }
    }
  }
  return best
}

export function Choice({ selected, label, children, choose }: { selected: boolean; label: string; children: ReactNode; choose: (d?: Point) => void }) {
  const button = useRef<HTMLButtonElement>(null)
  const ghost = useRef<HTMLSpanElement>(null)
  function clear() { ghost.current!.style.transform = '' }
  usePointerDrag(button, {
    onTap: () => choose(),
    onStart: () => sounds.pickup(),
    onMove: d => { ghost.current!.style.transform = `translate(${d.dx}px, ${d.dy}px) scale(1.16)` },
    onCancel: clear,
    onEnd: d => { clear(); choose(d) },
  })
  return <button ref={button} aria-label={label} aria-pressed={selected} onClick={e => { if (!e.detail) choose() }}>
    <span ref={ghost}>{children}</span>
  </button>
}

// Candy sits on top of the icing. A fingertip moves the nearest sweet, and
// the piping bag makes a continuous trail instead. Keep drawing out of React.
export function Decorations({ design, tool, edit, onShow }: {
  design: Design; tool: number; edit: (change: Partial<Design>) => void; onShow?: () => void
}) {
  const board = useRef<SVGSVGElement>(null)
  const draft = useRef<SVGPathElement>(null)
  const drag = useRef<{ index: number; start: Point; last: Point; points: number } | null>(null)
  const { candy, icing, ribbons } = design
  const pipe = tool === 4
  const position = (d: Point) => landing(board.current!, d)
  const piece = (n: number) => board.current?.querySelectorAll<SVGGElement>('.gb-piece')[n]
  const cancel = () => {
    if (drag.current) piece(drag.current.index)?.removeAttribute('transform')
    draft.current?.removeAttribute('d')
    drag.current = null
  }
  const move = (d: DragInfo) => {
    const g = drag.current
    if (!g) return
    const { x, y } = position(d)
    if (pipe) {
      if (Math.hypot(g.last.x-x, g.last.y-y) < 6 || g.points >= 220) return
      draft.current!.setAttribute('d', draft.current!.getAttribute('d') + `L${x} ${y}`)
      g.last = { x, y }
      g.points++
    } else if (g.index >= 0) {
      piece(g.index)?.setAttribute('transform', `translate(${x-g.start.x} ${y-g.start.y})`)
    }
  }
  const add = (d: Point) => {
    const { x,y } = position(d)
    if (pipe) {
      const line = draft.current!.getAttribute('d') || `M${x-32} ${y}q16 25 32 0t32 0`
      edit({ ribbons: [...ribbons.slice(-31), { color: icing, line }] })
    } else if (drag.current && drag.current.index >= 0) {
      edit({ candy: candy.map((c,i) => i === drag.current!.index ? { ...c, x, y } : c) })
    } else {
      edit({ candy: [...candy.slice(-47), { kind: tool, x,y }] })
    }
    cancel()
  }
  usePointerDrag(board, {
    disabled: !!onShow,
    onStart: d => {
      const start = position({x: d.startX, y: d.startY})
      let index = -1, closest = 48
      candy.forEach((c,i) => {
        const distance = Math.hypot(c.x-start.x,c.y-start.y)
        if (distance <= closest) { closest = distance; index = i }
      })
      drag.current = { index, start, last: start, points: 1 }
      if (pipe) draft.current!.setAttribute('d', `M${start.x} ${start.y}l.1 .1`)
      sounds.pickup()
    },
    onMove: move, onEnd: add, onCancel: cancel, onTap: add,
  })
  return <svg ref={board} viewBox="0 0 600 540" width="100%" height="100%" onClick={onShow} style={{position:'absolute', inset:0}}>
    <clipPath id="gb-wall"><path d={cookie}/></clipPath>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round" clipPath="url(#gb-wall)">
      {ribbons.map(({color,line},i) => <g key={i}>
        <path d={line} stroke={frost[color][2]} strokeWidth="19" transform="translate(0 3)"/>
        <path d={line} stroke={frost[color][0]} strokeWidth="17"/>
        <path d={line} stroke="white" strokeWidth="5" opacity=".86" transform="translate(-1 -3)"/>
      </g>)}
      <path ref={draft} stroke={frost[icing][0]} strokeWidth="18"/>
    </g>
    {candy.map(({x,y,kind},i) => <g key={i} className="gb-piece">
      <g transform={`translate(${x} ${y}) rotate(${(i*13)%25-12}) scale(.65) translate(-50 -50)`}>
        <g className="gb-pop"><Sweet kind={kind}/></g>
      </g>
    </g>)}
  </svg>
}
