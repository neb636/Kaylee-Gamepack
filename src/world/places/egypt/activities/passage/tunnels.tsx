// The tunnels inside the pyramid, drawn by hand from the maze's own graph (maze.ts), so the floor is exactly where Miu
// can walk. One camera: looking down at a slant, like a board game, so the wall above each tunnel shows its painted
// face and Miu, the door, the bat and the pots stand up on the floor.
//
// Everything is worked out in screen units (the maze is turned on its side in portrait): the floor of each tunnel is a
// rectangle, and the wall face shows above each floor wherever no other tunnel runs on up. The paintings and the torch
// go on those faces, so they land on a wall in both orientations.
import { memo, useId } from 'react'
import { INK } from '../../../../kit/ink'
import type { Maze, Painting, Pt } from './maze'
import { PaintingArt } from './paintings'

/** Half a tunnel's width, in maze units (Miu walks the middle line). */
export const HALF = 8
/** How tall a wall face shows above a tunnel. */
export const FACE = 11

const ROCK = '#B98868'
const ROCK_LINE = '#A6765A'
const ROCK_LIGHT = '#C99A78'
const EDGE = '#5B3B47'
const WALL = '#EDC48C'
const WALL_LINE = '#D4A167'
const FLOOR = '#F8DFAE'
const FLOOR_LINE = '#EBC890'
const FLOOR_LIGHT = '#FDEFD0'
const TEAL = '#3FC1CF'
const GOLD = '#FFC83D'
const PINK = '#FF8FB8'

export interface Box {
  x0: number
  y0: number
  x1: number
  y1: number
}

export interface Layout {
  floors: Box[]
  /** The visible wall faces: the strip above a floor, where no other tunnel goes on up. */
  faces: Box[]
  paintings: { x: number; y: number; kind: Painting }[]
  /** The wall torch by the way in: where its flame is. */
  torch: Pt | null
  start: { at: Pt; dir: Pt }
}

/** Maze units → screen units (in portrait the maze is drawn turned, so its long side runs down the screen). */
export const toScreen = (landscape: boolean) => (p: Pt) => (landscape ? p : { x: p.y, y: p.x })

const PANEL = { w: 11, h: 7.6 }

export function layout(maze: Maze, landscape: boolean): Layout {
  const sv = toScreen(landscape)
  const floors = maze.edges.map(([a, b]) => {
    const p = sv(maze.nodes[a])
    const q = sv(maze.nodes[b])
    return { x0: Math.min(p.x, q.x) - HALF, y0: Math.min(p.y, q.y) - HALF, x1: Math.max(p.x, q.x) + HALF, y1: Math.max(p.y, q.y) + HALF }
  })
  const faces: Box[] = []
  floors.forEach((r, i) => {
    let runs: [number, number][] = [[r.x0, r.x1]]
    floors.forEach((o, j) => {
      // Another tunnel that goes on up past this floor's top edge hides that part of the wall.
      if (j === i || !(o.y0 < r.y0 - 0.01 && o.y1 > r.y0 - FACE)) return
      runs = runs.flatMap(([a, b]) => {
        if (o.x1 <= a || o.x0 >= b) return [[a, b] as [number, number]]
        const out: [number, number][] = []
        if (o.x0 > a) out.push([a, o.x0])
        if (o.x1 < b) out.push([o.x1, b])
        return out
      })
    })
    for (const [a, b] of runs) if (b - a > 0.5) faces.push({ x0: a, y0: r.y0 - FACE, x1: b, y1: r.y0 })
  })
  // Two tunnels meeting in a line share one wall: join faces that overlap or touch, so the wall has no seam (and its
  // shadow isn't doubled).
  faces.sort((a, b) => a.y0 - b.y0 || a.x0 - b.x0)
  for (let i = 1; i < faces.length; i++) {
    const a = faces[i - 1]
    const b = faces[i]
    if (Math.abs(a.y0 - b.y0) < 0.01 && b.x0 <= a.x1 + 0.01) {
      a.x1 = Math.max(a.x1, b.x1)
      faces.splice(i--, 1)
    }
  }

  const overlaps = (b: Box) => floors.some((f) => b.x0 < f.x1 && b.x1 > f.x0 && b.y0 < f.y1 && b.y1 > f.y0)
  const taken: Box[] = []
  /** The free spot on a wall face nearest to `want`, `w` wide. */
  const spot = (want: Pt, w: number) => {
    let best: { x: number; face: Box; d: number } | null = null
    for (const face of faces) {
      for (let x = face.x0 + w / 2 + 1.5; x <= face.x1 - w / 2 - 1.5; x += 0.5) {
        const box = { x0: x - w / 2 - 1.5, y0: face.y0, x1: x + w / 2 + 1.5, y1: face.y1 }
        if (overlaps(box) || taken.some((t) => box.x0 < t.x1 && box.x1 > t.x0 && box.y0 < t.y1 && box.y1 > t.y0)) continue
        const d = Math.hypot(x - want.x, (face.y0 + face.y1) / 2 - want.y)
        if (!best || d < best.d) best = { x, face, d }
      }
    }
    if (!best) return null
    taken.push({ x0: best.x - w / 2 - 1.5, y0: best.face.y0, x1: best.x + w / 2 + 1.5, y1: best.face.y1 })
    return { x: best.x, y: best.face.y0 }
  }

  // The torch first, by the way in, then each painting near where the maze asks for it.
  const s = sv(maze.nodes[maze.start])
  const t = spot({ x: s.x + 10, y: s.y - HALF }, 4)
  const torch = t ? { x: t.x, y: t.y + 5 } : null
  const paintings = maze.paintings.flatMap((p) => {
    const at = spot(sv(p.at), PANEL.w)
    return at ? [{ x: at.x, y: at.y, kind: p.kind }] : []
  })

  const e = maze.edges.find((edge) => edge.includes(maze.start))!
  const other = sv(maze.nodes[e[0] === maze.start ? e[1] : e[0]])
  const len = Math.hypot(other.x - s.x, other.y - s.y) || 1
  return { floors, faces, paintings, torch, start: { at: s, dir: { x: (other.x - s.x) / len, y: (other.y - s.y) / len } } }
}

const rect = (b: Box, grow = 0, key?: string | number, fill?: string) => (
  <rect key={key} x={b.x0 - grow} y={b.y0 - grow} width={b.x1 - b.x0 + grow * 2} height={b.y1 - b.y0 + grow * 2} fill={fill} />
)

/** The whole tunnel drawing, in screen units. It never changes while she plays, so it is drawn once. */
export const TunnelArt = memo(function TunnelArt({ lay, width, height }: { lay: Layout; width: number; height: number }) {
  const id = useId().replace(/:/g, '')
  const { floors, faces, paintings, torch, start } = lay
  return (
    <g>
      <defs>
        {/* The tops of the walls: big sandstone blocks, laid like bricks. */}
        <pattern id={`${id}-rock`} width="44" height="28" patternUnits="userSpaceOnUse">
          <rect width="44" height="28" fill={ROCK} />
          <path d="M0 0.3 H44 M0 14.3 H44 M30 0.3 V14.3 M8 14.3 V28" stroke={ROCK_LINE} strokeWidth="0.6" fill="none" />
          <path d="M1.5 1.8 H12 M31.5 1.8 H36 M9.5 15.8 H20" stroke={ROCK_LIGHT} strokeWidth="0.8" strokeLinecap="round" fill="none" />
          <circle cx="20" cy="8" r="0.7" fill={ROCK_LINE} />
          <circle cx="36" cy="22" r="0.9" fill={ROCK_LINE} />
        </pattern>
        {/* The floor: square slabs. */}
        <pattern id={`${id}-floor`} width="12" height="12" patternUnits="userSpaceOnUse">
          <rect width="12" height="12" fill={FLOOR} />
          <path d="M0 0.25 H12 M0.25 0 V12" stroke={FLOOR_LINE} strokeWidth="0.5" fill="none" />
          <path d="M1.4 1.6 H4.4" stroke={FLOOR_LIGHT} strokeWidth="0.6" strokeLinecap="round" />
          <circle cx="8.5" cy="7.5" r="0.45" fill={FLOOR_LINE} />
        </pattern>
        <clipPath id={`${id}-floors`}>{floors.map((f, i) => rect(f, 0, i))}</clipPath>
        <radialGradient id={`${id}-mat`}>
          <stop offset="0" stopColor="#FFF6CC" stopOpacity="0.9" />
          <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Rock all around, past the edges of the maze. */}
      <rect x={-width} y={-height} width={width * 3} height={height * 3} fill={`url(#${id}-rock)`} />

      {/* One dark edge round every tunnel and its wall. */}
      <g fill={EDGE}>
        {floors.map((f, i) => rect(f, 1.1, `f${i}`))}
        {faces.map((f, i) => rect(f, 1.1, `w${i}`))}
      </g>

      {/* The wall faces: a painted band along the top (turquoise, gold dots, a pink line), then two courses of blocks. */}
      {faces.map((f, i) => {
        const w = f.x1 - f.x0
        const joints: string[] = []
        for (let x = Math.ceil(f.x0 / 9) * 9; x < f.x1 - 0.5; x += 9) joints.push(`M${x} ${f.y0 + 4.2} V${f.y0 + 7.6}`)
        for (let x = Math.ceil((f.x0 - 4.5) / 9) * 9 + 4.5; x < f.x1 - 0.5; x += 9) if (x > f.x0 + 0.5) joints.push(`M${x} ${f.y0 + 7.6} V${f.y1}`)
        const dots: number[] = []
        for (let x = Math.ceil(f.x0 / 3) * 3 + 1.5; x < f.x1 - 0.8; x += 3) dots.push(x)
        return (
          <g key={i}>
            <rect x={f.x0} y={f.y0} width={w} height={FACE} fill={WALL} />
            <rect x={f.x0} y={f.y0} width={w} height={2.6} fill={TEAL} />
            {dots.map((x) => (
              <circle key={x} cx={x} cy={f.y0 + 1.3} r={0.6} fill={GOLD} />
            ))}
            <rect x={f.x0} y={f.y0 + 2.6} width={w} height={0.7} fill={PINK} />
            <path d={`M${f.x0} ${f.y0 + 4.2} H${f.x1} M${f.x0} ${f.y0 + 7.6} H${f.x1} ${joints.join(' ')}`} stroke={WALL_LINE} strokeWidth="0.5" fill="none" />
            <path d={`M${f.x0} ${f.y0 + 3.6} H${f.x1}`} stroke="#F8DBAA" strokeWidth="0.5" />
          </g>
        )
      })}

      {/* Paintings on the walls, each on a pale plaster panel. */}
      {paintings.map((p, i) => (
        <g key={i} transform={`translate(${p.x - PANEL.w / 2} ${p.y + 2.9})`}>
          <rect width={PANEL.w} height={PANEL.h} rx="0.6" fill="#FFF2D6" stroke={WALL_LINE} strokeWidth="0.45" />
          <g transform={`translate(0.5 0.4) scale(${(PANEL.w - 1) / 100} ${(PANEL.h - 0.8) / 70})`}>
            <PaintingArt kind={p.kind} />
          </g>
        </g>
      ))}

      {/* The torch's bracket on the wall (its flame is drawn over the dark, so it glows). */}
      {torch && (
        <g transform={`translate(${torch.x} ${torch.y})`}>
          <path d="M-0.9 1.6 H0.9 L0.6 5.2 H-0.6 Z" fill="#A46E4B" />
          <path d="M-2.2 0 H2.2 L1.4 2 H-1.4 Z" fill={GOLD} stroke={INK} strokeWidth="0.35" strokeLinejoin="round" />
        </g>
      )}

      {/* The floors. */}
      <g fill={`url(#${id}-floor)`}>{floors.map((f, i) => rect(f, 0, i))}</g>
      <g clipPath={`url(#${id}-floors)`}>
        {/* The wall's shadow on the floor, right under each face. */}
        <g fill="#C98F5C" opacity="0.22">
          {faces.map((f, i) => (
            <rect key={i} x={f.x0} y={f.y1} width={f.x1 - f.x0} height={2.6} />
          ))}
        </g>
        <g fill="#B47A4E" opacity="0.28">
          {faces.map((f, i) => (
            <rect key={i} x={f.x0} y={f.y1} width={f.x1 - f.x0} height={1.1} />
          ))}
        </g>
        {/* Sand blown into the corners at the ends of the tunnels. */}
        {floors.map((f, i) => (
          <g key={i} fill="#F2D29C">
            <ellipse cx={f.x0 + 2} cy={f.y1 - 1.5} rx="4.5" ry="2" />
            <ellipse cx={f.x1 - 2} cy={f.y1 - 1.5} rx="3.5" ry="1.6" />
          </g>
        ))}
      </g>

      {/* The way in: a striped mat on the floor, lit from the doorway she came through. */}
      <g transform={`translate(${start.at.x} ${start.at.y}) rotate(${(Math.atan2(start.dir.y, start.dir.x) * 180) / Math.PI})`}>
        <ellipse cx="-2" rx="13" ry="10" fill={`url(#${id}-mat)`} />
        <rect x="-7" y="-5.5" width="12" height="11" rx="1.6" fill="#FFC4DA" stroke={INK} strokeWidth="0.45" />
        <path d="M-4.6 -5.5 V5.5 M-1 -5.5 V5.5 M2.6 -5.5 V5.5" stroke={TEAL} strokeWidth="1.3" />
        <path d="M-7 -3.6 H5 M-7 3.6 H5" stroke={GOLD} strokeWidth="0.7" />
      </g>
    </g>
  )
})
