// The Look tab's Eyes section: try a patch over a character's own eyes and brows (eyes.ts), then copy only what differs
// from the species or style defaults (or, inside DimSum, ask the lab's agent to save it).
import { BROW_DEFAULTS, BROW_RANGE, BROW_STYLE, browProps, EYE_DEFAULTS, EYE_RANGE, eyeProps, lookEye, paintBrow } from '../../../engine3d/characters/eyes'
import { BROW_STYLES, EYE_STYLES, formatEye, parseEye, withEye, type BrowProps, type BrowStyle, type EyeProps } from '../../../engine3d/characters/look'
import { Field, Section, Segmented, Slider, Toggle, useThrottled } from '../../../labs/ui'
import type { LabApi } from './api'

/** Iris colors to try in one tap (any other from the picker). */
const EYE_COLORS: [string, string][] = [
  ['Brown', EYE_DEFAULTS.color],
  ['Dark', '#3A2418'],
  ['Hazel', '#8C5A22'],
  ['Green', '#4E8A4A'],
  ['Blue', '#3F7FD0'],
  ['Grey', '#6F7E90'],
]

/** How long an eye or brow slider (or color picker) holds its changes back while it moves (ms): each one builds the
 *  character again and paints new pictures, so every pointer move would stutter. */
const EYE_WAIT = 110

const BROW_NAMES: Record<BrowStyle, string> = { soft: 'Soft', line: 'Fine line', bold: 'Bold', swoop: 'Swoop', comma: 'Comma', dot: 'Dot', straight: 'Flat', bushy: 'Bushy' }

const browCards = new Map<string, string>()
/** A style's eyebrow as it starts out, in `color`: a small picture for its card (all styles to one scale). */
function browCard(style: BrowStyle, color: string): string {
  const key = `${style}|${color}`
  let url = browCards.get(key)
  if (!url) {
    const S = 128
    const data = paintBrow(EYE_DEFAULTS, browProps({ style, color })!, S, 1.5)
    const canvas = document.createElement('canvas')
    canvas.width = canvas.height = S
    const img = new ImageData(S, S)
    // (The picture's first row is its bottom.)
    for (let j = 0; j < S; j++) img.data.set(data.subarray((S - 1 - j) * S * 4, (S - j) * S * 4), j * S * 4)
    canvas.getContext('2d')!.putImageData(img, 0, 0)
    url = canvas.toDataURL()
    if (browCards.size > 80) browCards.clear()
    browCards.set(key, url)
  }
  return url
}

/** Try a patch over the character's own eyes. Copy only what differs from the species or style defaults. */
export function EyesPanel({ lab, start, ask }: { lab: LabApi; start: Partial<EyeProps>; ask?: (code: string) => void }) {
  const copy = lab.copy
  const { view, set, entry } = lab
  const look = entry.look
  const tried = parseEye(view.eye)
  const own = withEye(start, tried)
  const p = eyeProps({ lashes: !!look?.lashes, ...own }, look?.species)
  const inherited = look ? lookEye({ ...look, eye: undefined }) : { style: 'round' as const }
  const base = eyeProps({ lashes: !!look?.lashes, ...withEye(inherited, { style: p.style }) }, look?.species)
  const brow = browProps(own.brow)
  // Their animal's brows if they're this style; else this style as it starts out (and whatever their animal's brows
  // set has to be said again, or it would come back under the new style).
  const animalBrow = browProps(inherited?.brow)
  const sameStyle = !!brow && animalBrow?.style === brow.style
  const browBase = (sameStyle ? animalBrow : brow && browProps({ style: brow.style })) ?? BROW_DEFAULTS
  const put = (patch: Partial<EyeProps>) => set({ eye: formatEye({ ...tried, ...patch }) })
  // Another style starts from their animal's eye in it (their own numbers were set for the other one).
  const restyle = (style: EyeProps['style']) => {
    const b = eyeProps({ style }, look?.species)
    return { color: b.color, width: b.width, height: b.height, iris: b.iris, irisX: b.irisX, pupil: b.pupil, irisY: b.irisY, hood: b.hood, cheek: b.cheek, tilt: b.tilt, spacing: b.spacing }
  }
  const putBrow = (patch: Partial<BrowProps> | null) => put({ brow: patch && { ...(tried.brow ?? {}), ...patch } })
  // What to paste into their look: only what differs from the standard (lashes stay the look's own field).
  const props: Record<string, unknown> = { ...(p.style !== (inherited?.style ?? EYE_DEFAULTS.style) ? { style: p.style } : {}), ...Object.fromEntries(Object.entries(p).filter(([k, v]) => k !== 'lashes' && k !== 'brow' && k !== 'style' && v !== base[k as keyof EyeProps])) }
  // An inherited eye sets its own lashes, so a change to them goes inside `eye`, not on the look.
  if (p.lashes !== base.lashes) props.lashes = p.lashes
  if (own.brow === null) props.brow = null
  else if (brow) props.brow = { ...(sameStyle ? {} : { style: brow.style }), ...Object.fromEntries(Object.entries(brow).filter(([k, v]) => k !== 'style' && (v !== browBase[k as keyof BrowProps] || (!sameStyle && !!inherited?.brow && k in inherited.brow)))) }
  const field = entry.toyFace ? `'${entry.toyFace}'` : 'eye'
  const code = `${field}: ${JSON.stringify(props).replace(/"(\w+)":/g, '$1: ').replace(/,/g, ', ').replace(/"/g, "'")}`
  const browSlider = (k: keyof typeof BROW_RANGE, label: string, step: number, digits = 2) =>
    brow && <Slider label={label} value={brow[k]} min={BROW_RANGE[k][0]} max={BROW_RANGE[k][1]} step={step} digits={digits} wait={EYE_WAIT} onChange={(v) => putBrow({ [k]: v })} />
  // Another brow style starts from its own shape and paint (the place, size and color stay).
  const browStyle = (style: BrowStyle) => {
    const { arch, peak, inner, outer, soft, hairs } = BROW_STYLE[style]
    putBrow({ style, arch, peak, inner, outer, soft, hairs })
  }
  const [eyeColor] = useThrottled((color: string) => put({ color }), EYE_WAIT)
  const [browColor] = useThrottled((color: string) => putBrow({ color }), EYE_WAIT)
  const browColors: [string, string][] = [
    ...(look?.hairdo ? [['Hair', look.hairdo.color] as [string, string]] : []),
    ['Brown', BROW_DEFAULTS.color],
    ['Ink', '#2E1A16'],
    ['Fur', look?.dark ?? entry.color],
    ['White', '#FFFFFF'],
  ].filter(([, c], i, all) => all.findIndex(([, d]) => d.toUpperCase() === c.toUpperCase()) === i) as [string, string][]
  const slider = (k: keyof typeof EYE_RANGE, label: string, step: number, digits = 2) => (
    <Slider label={label} value={p[k] ?? EYE_DEFAULTS[k] ?? 0} min={EYE_RANGE[k][0]} max={EYE_RANGE[k][1]} step={step} digits={digits} wait={EYE_WAIT} onChange={(v) => put({ [k]: v })} />
  )
  return (
    <Section
      title="Eyes"
      aside={
        <span style={{ display: 'flex', gap: 10 }}>
          {view.eye && (
            <button className="cl-sub" onClick={() => set({ eye: '' })}>
              Reset
            </button>
          )}
          {ask ? (
            <button className="cl-sub" onClick={() => ask(code)} title={code}>
              Ask agent to save
            </button>
          ) : (
            <button className="cl-sub" onClick={() => copy(code, 'Eye props')} title={code}>
              Copy props
            </button>
          )}
        </span>
      }
    >
      <div className="cl-colors" style={{ marginBottom: 10, alignItems: 'center' }}>
        {EYE_COLORS.map(([name, c]) => (
          <button key={name} className="cl-color" style={{ background: c, boxShadow: p.color.toUpperCase() === c.toUpperCase() ? '0 0 0 2px var(--accent)' : undefined }} title={name} aria-label={`${name} eyes`} onClick={() => put({ color: c })} />
        ))}
        <input type="color" value={p.color} onChange={(e) => eyeColor(e.target.value.toUpperCase())} aria-label="Any eye color" style={{ width: 30, height: 28, border: 0, background: 'none', padding: 0 }} />
      </div>
      <Segmented value={p.style} onChange={(style) => put({ ...restyle(style), style })} options={EYE_STYLES.map((id) => ({ id, label: { painted: 'Painted (Kaylee’s)', round: 'Round', vinyl: 'Vinyl (Mom’s)', doll: 'Doll (Kaylee’s, rebuilt)' }[id] }))} />
      <div style={{ height: 10 }} />
      {slider('width', 'Width', 0.05)}
      {slider('height', 'Height', 0.05)}
      {slider('iris', 'Iris', 0.03)}
      {slider('irisX', 'Iris to middle', 0.05)}
      {slider('irisY', 'Iris up / down', 0.02)}
      {slider('pupil', 'Pupil', 0.03)}
      {p.style === 'round' && slider('hood', 'Lid down', 0.02)}
      {p.style === 'round' && slider('cheek', 'Smile', 0.02)}
      {p.style === 'round' && slider('lidLine', 'Lid line', 0.05)}
      {p.style === 'round' && slider('rim', 'Line all round', 0.05)}
      {p.style !== 'painted' && slider('shine', 'Shine', 0.05)}
      {p.style === 'round' && slider('lidShow', 'Lid shows', 0.05)}
      {p.style === 'round' && slider('plain', 'Plain iris', 0.05)}
      {slider('tilt', 'Tilt °', 1, 0)}
      {slider('spacing', 'Spacing', 0.02)}
      {slider('y', 'Up / down', 0.01)}
      {p.style === 'round' && look?.species === 'panda' && slider('patch', 'Eye patch', 0.02)}
      <Field label="Lashes">
        <Toggle on={p.lashes} onChange={(lashes) => put({ lashes })} label="Lashes" />
      </Field>
      {p.style === 'round' && p.lashes && slider('lashCount', 'How many', 1, 0)}
      {p.style === 'round' && p.lashes && slider('lashLength', 'Lash length', 0.05)}
      <div className="cl-sub" style={{ margin: '14px 0 8px' }}>
        Brows
      </div>
      {/* Each style as a picture, in their brow color on their fur. */}
      <div className="cl-brows">
        <button aria-pressed={!brow} onClick={() => putBrow(null)}>
          <span className="cl-brow-pic" style={{ background: entry.color }} />
          None
        </button>
        {BROW_STYLES.map((id) => (
          <button key={id} aria-pressed={brow?.style === id} onClick={() => browStyle(id)}>
            <span className="cl-brow-pic" style={{ background: `url(${browCard(id, (brow ?? browBase).color)}) center / 100% auto no-repeat ${entry.color}` }} />
            {BROW_NAMES[id]}
          </button>
        ))}
      </div>
      {brow && (
        <>
          <div className="cl-colors" style={{ margin: '10px 0', alignItems: 'center' }}>
            {browColors.map(([name, c]) => (
              <button key={name} className="cl-color" style={{ background: c, boxShadow: brow.color.toUpperCase() === c.toUpperCase() ? '0 0 0 2px var(--accent)' : undefined }} title={name} aria-label={`${name} brows`} onClick={() => putBrow({ color: c.toUpperCase() })} />
            ))}
            <input type="color" value={brow.color} onChange={(e) => browColor(e.target.value.toUpperCase())} aria-label="Any brow color" style={{ width: 30, height: 28, border: 0, background: 'none', padding: 0 }} />
          </div>
          <div className="cl-sub cl-brow-group">Place</div>
          {browSlider('gap', 'Gap', 0.05)}
          {browSlider('slide', 'In / out', 0.02)}
          {browSlider('angle', 'Angle °', 1, 0)}
          <div className="cl-sub cl-brow-group">Shape</div>
          {browSlider('length', 'Length', 0.02)}
          {browSlider('thickness', 'Thickness', 0.05)}
          {browSlider('arch', 'Arch', 0.01)}
          {browSlider('peak', 'Peak', 0.02)}
          {browSlider('inner', 'Inner end', 0.05)}
          {browSlider('outer', 'Outer end', 0.05)}
          <div className="cl-sub cl-brow-group">Paint</div>
          {browSlider('soft', 'Soft edge', 0.05)}
          {browSlider('hairs', 'Hairs', 0.05)}
        </>
      )}
    </Section>
  )
}
