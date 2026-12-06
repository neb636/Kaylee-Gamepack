import { motion } from 'motion/react'
import type { CSSProperties, ReactNode } from 'react'
import { sounds } from '../sounds'

const COLORS = {
  pink: ['var(--hotpink)', '#fff'],
  lavender: ['var(--lavender-dark)', '#fff'],
  mint: ['var(--mint)', 'var(--ink)'],
  butter: ['var(--butter)', 'var(--ink)'],
  white: ['#fff', 'var(--ink)'],
  ink: ['var(--ink)', '#fff'],
} as const

export interface BigButtonProps {
  children: ReactNode
  onClick?: () => void
  color?: keyof typeof COLORS
  size?: 'md' | 'lg' | 'xl'
  style?: CSSProperties
  disabled?: boolean
  ariaLabel?: string
}

/** A drawn ▶ (the text ▶ sits on the font's baseline, so next to an emoji it rides low and off-center). */
export function PlayArrow({ size = '0.8em' }: { size?: string }) {
  return (
    <svg aria-hidden viewBox="0 0 20 20" style={{ width: size, height: size, display: 'block', flexShrink: 0 }}>
      <path d="M4 2.5 L17 10 L4 17.5Z" fill="currentColor" stroke="currentColor" strokeWidth="3" strokeLinejoin="round" />
    </svg>
  )
}

/** "🗺️ ▶" → the emoji and a drawn ▶, each centered in its own box, so the pair lines up on every device. */
function face(children: ReactNode): ReactNode {
  if (typeof children !== 'string') return children
  const text = children.trim()
  if (!text.endsWith('▶')) return children
  const icon = text.slice(0, -1).trim()
  return (
    <>
      {icon && <span style={{ display: 'block', lineHeight: 1 }}>{icon}</span>}
      <PlayArrow />
    </>
  )
}

/** Chunky pill button that squishes when tapped. A string ending in ▶ ("🗺️ ▶") gets a drawn, centered ▶. */
export function BigButton({ children, onClick, color = 'pink', size = 'lg', style, disabled, ariaLabel }: BigButtonProps) {
  const [bg, fg] = COLORS[color]
  const pad = { md: '14px 28px', lg: '20px 40px', xl: '26px 56px' }[size]
  const font = { md: 24, lg: 32, xl: 42 }[size]
  return (
    <motion.button
      aria-label={ariaLabel}
      disabled={disabled}
      whileTap={{ scale: 0.9 }}
      whileHover={{ scale: 1.03 }}
      onClick={() => {
        sounds.pop()
        onClick?.()
      }}
      style={{
        background: bg,
        color: fg,
        padding: pad,
        fontSize: font,
        fontWeight: 700,
        borderRadius: 999,
        minHeight: 88,
        minWidth: 88,
        boxShadow: 'var(--shadow)',
        opacity: disabled ? 0.5 : 1,
        display: 'inline-flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 12,
        ...style,
      }}
    >
      {face(children)}
    </motion.button>
  )
}
