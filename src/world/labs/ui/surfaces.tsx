// What the labs' controls sit on: cards, panel heads, sections, toasts, and what goes around a lab (its bar, the menus
// under the bar's buttons, the drawer below it). Part of the kit (index.ts): plain React, nothing from the game.
import { useEffect, useRef, type ButtonHTMLAttributes, type HTMLAttributes, type ReactNode } from 'react'

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

/** A white card (or the theme's panel color). */
export function Card({ as: Tag = 'div', className, ...rest }: HTMLAttributes<HTMLElement> & { as?: 'div' | 'section' | 'aside' }) {
  return <Tag className={cx('cl-card', className)} {...rest} />
}

/** A panel's head: its picture, its name and what it's for, then its buttons. */
export function PanelHead({ logo, title, sub, children }: { logo: ReactNode; title: ReactNode; sub: ReactNode; children?: ReactNode }) {
  return (
    <div className="cl-head">
      {typeof logo === 'string' ? <div className="cl-logo">{logo}</div> : logo}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div className="cl-title">{title}</div>
        <div className="cl-sub">{sub}</div>
      </div>
      {children}
    </div>
  )
}

export function Section({ title, aside, children }: { title: ReactNode; aside?: ReactNode; children?: ReactNode }) {
  return (
    <div className="cl-section">
      <div className="cl-section-head">
        <span>{title}</span>
        {aside}
      </div>
      {children}
    </div>
  )
}

/** A short note over the lab ("Saved", "Link copied"). */
export function Toast({ className, children }: { className?: string; children: ReactNode }) {
  return <div className={cx('cl-toast', className)}>{children}</div>
}

// ---------------------------------------------------------------- around a lab

/** The one bar over a lab: where it is on the left, `children` (its buttons) on the right. */
export function Toolbar({ title, hint, label, status, children }: { title: ReactNode; hint?: string; label: string; status?: ReactNode; children?: ReactNode }) {
  return (
    <header className="cl-bar" role="toolbar" aria-label={label}>
      <span className="cl-bar-title" title={hint}>
        {title}
      </span>
      {status}
      <span className="cl-bar-gap" />
      {children}
    </header>
  )
}

export type Tone = 'idle' | 'ok' | 'warn' | 'bad'
/** A colored dot and a word or two about how something is doing. */
export function StatusDot({ tone = 'idle', title, children }: { tone?: Tone; title?: string; children: ReactNode }) {
  return (
    <span className={cx('cl-status', tone)} title={title} role="status">
      <i aria-hidden="true" />
      {children}
    </span>
  )
}

/** How far along, 0 to 1; undefined while nobody knows. */
export function ProgressBar({ value, label = 'Progress' }: { value?: number; label?: string }) {
  const percent = value === undefined ? undefined : Math.round(value * 100)
  return (
    <span className="cl-progress" role="progressbar" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}>
      <i style={percent === undefined ? { width: '35%', opacity: 0.5 } : { width: `${percent}%` }} />
    </span>
  )
}

/** A card that opens under the bar's buttons. */
export function Popover({ label, width, className, onClose, children }: { label: string; width: number; className?: string; onClose?: () => void; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null)
  const close = useRef(onClose)
  close.current = onClose
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === 'Escape' && close.current?.()
    const press = (e: PointerEvent) => {
      const at = e.target as Element
      // The button that opened it closes it by itself.
      if (!box.current?.contains(at) && !at.closest('[aria-expanded="true"]')) close.current?.()
    }
    // A press inside a frame (a lab in DimSum) reaches this window only as the focus leaving for it.
    const blur = () => document.activeElement?.tagName === 'IFRAME' && close.current?.()
    window.addEventListener('keydown', key)
    window.addEventListener('pointerdown', press)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', key)
      window.removeEventListener('pointerdown', press)
      window.removeEventListener('blur', blur)
    }
  }, [])
  return (
    <div ref={box} className={cx('cl-pop', className)} role="dialog" aria-label={label} style={{ width }}>
      {children}
    </div>
  )
}

/** A choice in a Popover: what it does, and a line about it. */
export function MenuItem({ title, detail, className, ...rest }: Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'title'> & { title: ReactNode; detail?: ReactNode }) {
  return (
    <button type="button" className={cx('cl-menu-item', className)} {...rest}>
      <strong>{title}</strong>
      {detail ? <span>{detail}</span> : null}
    </button>
  )
}

/** The drawer under a lab: a head (what, how it's going, its buttons) and whatever it shows. */
export function Drawer({ label, title, state, hint, actions, children }: { label: string; title: ReactNode; state: ReactNode; hint?: string; actions?: ReactNode; children: ReactNode }) {
  return (
    <section className="cl-drawer" aria-label={label}>
      <div className="cl-drawer-head">
        <strong>{title}</strong>
        <span className="cl-drawer-state" role="status" title={hint}>
          {state}
        </span>
        {actions}
      </div>
      <div className="cl-drawer-body">{children}</div>
    </section>
  )
}
