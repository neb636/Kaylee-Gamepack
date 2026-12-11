// The labs' small controls: buttons, chips, a segmented control, a toggle, a slider row, a dropdown menu, a search box.
// Part of the kit (index.ts): plain React, no packages, nothing from the game.
import { useEffect, useRef, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type Ref } from 'react'
import { Icon, type IconName } from './icons'

const cx = (...names: (string | false | undefined)[]) => names.filter(Boolean).join(' ')

/** A button with words on it. `primary`: the one dark button of a row. */
export function Button({ primary, className, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { primary?: boolean }) {
  return <button type={type} className={cx('cl-btn', primary && 'primary', className)} {...rest} />
}

/** A small choice (a pose, a screen, a guide): `aria-pressed` fills it in. */
export function Chip({ className, type = 'button', ...rest }: ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={cx('cl-chip', className)} {...rest} />
}

/** A magnifier and an input, with whatever goes at the end (a Clear button, a key hint). */
export function SearchField({ value, onChange, className, iconSize = 14, inputRef, children, ...rest }: Omit<InputHTMLAttributes<HTMLInputElement>, 'onChange' | 'value'> & { value: string; onChange: (text: string) => void; iconSize?: number; inputRef?: Ref<HTMLInputElement>; children?: ReactNode }) {
  return (
    <label className={className}>
      <Icon name="search" size={iconSize} />
      <input ref={inputRef} value={value} onChange={(e) => onChange(e.target.value)} {...rest} />
      {children}
    </label>
  )
}

export function IconButton({ icon, label, onClick, pressed, small, disabled, tip, fill }: { icon: IconName; label: string; onClick: () => void; pressed?: boolean; small?: boolean; disabled?: boolean; tip?: string; fill?: boolean }) {
  return (
    <button type="button" className={`cl-icon${small ? ' sm' : ''}${tip ? ' cl-tip' : ''}`} aria-label={label} title={tip ? undefined : label} data-tip={tip} aria-pressed={pressed} disabled={disabled} onClick={onClick}>
      <Icon name={icon} size={small ? 15 : 17} fill={fill} />
    </button>
  )
}

export function Segmented<T extends string | number>({ value, options, onChange }: { value: T; options: { id: T; label: ReactNode; disabled?: boolean }[]; onChange: (v: T) => void }) {
  return (
    <div className="cl-seg" role="group">
      {options.map((o) => (
        <button key={String(o.id)} aria-pressed={o.id === value} disabled={o.disabled} onClick={() => onChange(o.id)}>
          {o.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ on, onChange, label }: { on: boolean; onChange: (on: boolean) => void; label: string }) {
  return <button className="cl-toggle" role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} />
}

export function Field({ label, children }: { label: ReactNode; children: ReactNode }) {
  return (
    <div className="cl-field">
      <span>{label}</span>
      {children}
    </div>
  )
}

export function Slider({ label, value, min, max, step, onChange, digits = 2 }: { label: string; value: number; min: number; max: number; step: number; onChange: (v: number) => void; digits?: number }) {
  return (
    <label className="cl-slider">
      <span className="cl-sub">{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(+e.target.value)} />
      <output>{value.toFixed(digits)}</output>
    </label>
  )
}

/** A button that opens a small menu of choices (above or below it). */
export function Select<T extends string | number>({ value, options, onChange, label, icon, up, align = 'left' }: { value: T; options: { id: T; label: ReactNode }[]; onChange: (v: T) => void; label: ReactNode; icon?: ReactNode; up?: boolean; align?: 'left' | 'right' }) {
  const [open, setOpen] = useState(false)
  const [at, setAt] = useState<DOMRect | null>(null)
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!open) return
    setAt(ref.current?.getBoundingClientRect() ?? null)
    const close = (e: PointerEvent) => !ref.current?.contains(e.target as Node) && setOpen(false)
    window.addEventListener('pointerdown', close)
    return () => window.removeEventListener('pointerdown', close)
  }, [open])
  return (
    <div className="cl-select" ref={ref}>
      <button aria-haspopup="menu" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        {icon}
        {label}
        <Icon name="chevron" size={14} />
      </button>
      {open && at && (
        // Fixed, so a scrolling toolbar doesn't clip it.
        <div
          className="cl-menu"
          role="menu"
          style={{
            position: 'fixed',
            ...(up ? { bottom: window.innerHeight - at.top + 6 } : { top: at.bottom + 6 }),
            ...(align === 'left' ? { left: Math.max(8, Math.min(at.left, window.innerWidth - 300)) } : { right: window.innerWidth - at.right }),
            maxWidth: 'min(420px, calc(100vw - 16px))',
          }}
        >
          {options.map((o) => (
            <button
              key={String(o.id)}
              role="menuitemradio"
              aria-checked={o.id === value}
              aria-pressed={o.id === value}
              onClick={() => {
                onChange(o.id)
                setOpen(false)
              }}
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
