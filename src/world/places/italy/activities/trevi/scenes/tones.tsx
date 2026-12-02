// The Trevi level is drawn by hand in code, in the flat look of the game shelf (src/world/shelf/STYLE.md), like the
// pizzeria: scenery has no dark outlines (a base, a shade and a light tone, light from the top left); the critters she
// plays with keep Italy's brown ink line.
import { motion, type TargetAndTransition } from 'motion/react'
import type { ReactNode } from 'react'
import { INK, inkPass } from '../../../puppets/ink'

export const TONE = {
  ink: INK,
  sky: '#8CCFFF',
  skyLow: '#D6EEFF',
  haze: '#FFEEDD',
  far: '#C9C4F0',
  farShade: '#B3ADE6',
  water: '#4FC3E8',
  waterDeep: '#2FA3D6',
  waterLight: '#D4F3FC',
  /** The stream's banks on grass, and the stone channel everywhere else. */
  bank: '#4FAE74',
  trough: '#C9BBA6',
  grass: '#93DB8C',
  grassShade: '#74C77F',
  grassDeep: '#58B26F',
  grassLight: '#BDEEA9',
  /** Travertine, Rome's warm cream stone. */
  stone: '#F4E0C3',
  stoneShade: '#DFC29D',
  stoneDeep: '#C9A57C',
  stoneLight: '#FCF1DE',
  rock: '#C9C2DE',
  rockShade: '#A9A0C8',
  rockLight: '#E6E1F3',
  earth: '#EBCF9E',
  earthShade: '#D8B480',
  earthDeep: '#C29A66',
  mud: '#D9B98C',
  mudShade: '#C29F70',
  terracotta: '#E9785A',
  terracottaShade: '#C65A45',
  terracottaLight: '#F6A283',
  leaf: '#73CF86',
  leafShade: '#48A96C',
  leafLight: '#AEE8B7',
  pine: '#3E9E78',
  pineShade: '#2B7A5F',
  lemon: '#FFE27A',
  lemonShade: '#F2C94C',
  wood: '#C99266',
  woodShade: '#A46E4B',
  woodLight: '#E5B78F',
  pink: '#FF8FB8',
  gold: '#FFC83D',
  goldShade: '#EBA123',
  goldLight: '#FFE189',
  paving: '#FFF0DA',
  pavingShade: '#F6DDBC',
  white: '#FFFFFF',
} as const

export interface Poke {
  id: string
  n: number
}

/** A seeded scatter, so the daisies are in the same place every time. */
export function scatter(seed: number) {
  let s = seed
  return () => {
    s = (s * 16807) % 2147483647
    return (s & 0xffff) / 0xffff
  }
}

/** One ink line round a group of overlapping shapes (kit/ink.ts): the shapes are drawn twice. */
export function Ink({ children, w = 4.5 }: { children: ReactNode; w?: number }) {
  return (
    <>
      <g {...inkPass(w)}>{children}</g>
      <g>{children}</g>
    </>
  )
}

const MOVES: Record<string, TargetAndTransition> = {
  wiggle: { rotate: [0, -9, 8, -5, 3, 0], transition: { duration: 0.6 } },
  hop: { y: [0, -34, 0, -12, 0], scaleY: [1, 1.06, 0.9, 1.03, 1], transition: { duration: 0.6 } },
  squash: { scaleX: [1, 1.14, 0.94, 1], scaleY: [1, 0.84, 1.08, 1], transition: { duration: 0.45 } },
  spin: { rotate: [0, 180], transition: { duration: 0.9, ease: 'easeInOut' } },
  nudge: { x: [0, 22, -10, 0], transition: { duration: 0.7 } },
}

/** Something that answers a tap: it plays its little move each time its id is poked. */
export function Jig({ id, poke, move = 'wiggle', origin = '50% 100%', children }: { id: string; poke: Poke; move?: keyof typeof MOVES; origin?: string; children: ReactNode }) {
  const on = poke.id === id
  return (
    <motion.g key={on ? poke.n : 'rest'} animate={on ? MOVES[move] : undefined} style={{ transformBox: 'fill-box', transformOrigin: origin }}>
      {children}
    </motion.g>
  )
}

/** Pops in when it first appears (lemons on the tree, a duck's ripple). */
export function Pop({ children, delay = 0, origin = '50% 50%' }: { children: ReactNode; delay?: number; origin?: string }) {
  return (
    <motion.g initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', bounce: 0.55, delay }} style={{ transformBox: 'fill-box', transformOrigin: origin }}>
      {children}
    </motion.g>
  )
}

/** A ring that breathes round the place the water is wanted. */
export function Wanted({ x, y, r, on }: { x: number; y: number; r: number; on: boolean }) {
  if (!on) return null
  return (
    <motion.circle cx={x} cy={y} r={r} fill="none" stroke="#fff" strokeWidth={6} strokeDasharray="4 18" strokeLinecap="round" animate={{ rotate: 360, opacity: [0.9, 0.45, 0.9] }} transition={{ rotate: { repeat: Infinity, duration: 14, ease: 'linear' }, opacity: { repeat: Infinity, duration: 1.6 } }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} />
  )
}

/** A ring that spreads on water, again and again. */
export function Ripple({ cx, cy, rx, ry, every = 1.6 }: { cx: number; cy: number; rx: number; ry: number; every?: number }) {
  return <motion.ellipse cx={cx} cy={cy} rx={rx} ry={ry} fill="none" stroke={TONE.waterLight} strokeWidth={4} initial={{ scale: 0.4, opacity: 0.9 }} animate={{ scale: [0.4, 1], opacity: [0.9, 0] }} transition={{ repeat: Infinity, duration: every }} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} />
}

export function Cloud({ x, y, s = 1, opacity = 1 }: { x: number; y: number; s?: number; opacity?: number }) {
  return <path transform={`translate(${x} ${y}) scale(${s})`} opacity={opacity} d="M-70 16C-92 16-96-12-74-16C-72-40-38-46-26-28C-12-54 34-50 38-20C62-26 80-2 66 12C62 18 54 16 50 16Z" fill="#fff" />
}

export function Sun({ x, y, poke }: { x: number; y: number; poke: Poke }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={150} fill="url(#trevi-sun)" />
      <Jig id="sun" poke={poke} move="spin" origin="50% 50%">
        {Array.from({ length: 10 }, (_, i) => (
          <path key={i} d="M0-64L7-86H-7Z" fill="#FFE9A3" transform={`rotate(${i * 36})`} />
        ))}
        <circle r={52} fill="#FFF3C4" />
        <circle r={44} fill="#FFE27A" />
      </Jig>
    </g>
  )
}

/** The gradients every scene shares. */
export function Defs({ H }: { H: number }) {
  return (
    <defs>
      <linearGradient id="trevi-sky" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2={H * 0.5}>
        <stop offset="0" stopColor={TONE.sky} />
        <stop offset="0.7" stopColor={TONE.skyLow} />
        <stop offset="1" stopColor={TONE.haze} />
      </linearGradient>
      <radialGradient id="trevi-sun">
        <stop offset="0" stopColor="#fff" stopOpacity="0.9" />
        <stop offset="1" stopColor="#FFF6CC" stopOpacity="0" />
      </radialGradient>
    </defs>
  )
}
