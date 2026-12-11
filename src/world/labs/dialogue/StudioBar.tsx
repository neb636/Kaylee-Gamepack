// The dialogue lab's recording bar and lever editor, inside DimSum only (studio.ts does the work): Plan shows how many
// lines Record would record and roughly what it costs, Record records them (DimSum asks you to confirm), and its
// progress shows here and in the drawer under the lab. The lever editor saves pitch, speed, the direction and the name
// into the character's cast.json.
import { useState } from 'react'
import { PROVIDER_NAME, providerOf } from '../../../sdk/voice-request'
import { useLabSaved } from '../bridge/host'
import { LAB_METHODS, QUEUED_NOTE, type CastPlace } from '../bridge/protocol'
import type { Script, Speaker } from './script'
import type { RunView, Studio } from './studio'

const ACTIVE = ['asking', 'awaiting-approval', 'queued', 'running']
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

function runText(r: RunView): string {
  const pct = r.progress !== undefined ? ` ${Math.round(r.progress * 100)}%` : ''
  switch (r.state) {
    case 'asking':
      return 'Checking the keys…'
    case 'awaiting-approval':
      return 'Confirm in DimSum’s dialog…'
    case 'queued':
      return 'Queued behind another recording…'
    case 'running':
      return `${r.label ?? 'Recording'}${pct}`
    case 'succeeded':
      return r.kept ? 'Recorded: play Before and After on each line' : 'Recorded'
    case 'cancelled':
      return r.error === 'Not allowed to run.' ? 'Not recorded: you said no' : 'Cancelled'
    default:
      return r.error ?? 'Failed: see the drawer below'
  }
}

export function StudioBar({ studio, place, placeName, scripts }: { studio: Studio; place: string; placeName: string; scripts: Script[] }) {
  if (!studio.canRecord) return null
  const p = studio.plans[place]
  const r = studio.runs[place]
  const active = !!r && ACTIVE.includes(r.state)
  const plan = p?.plan
  const cost = plan && [plan.openai ? `about $${Math.max(0.01, plan.usd).toFixed(2)}` : '', plan.elevenlabs ? `about ${plan.elevenCredits} ElevenLabs credits` : ''].filter(Boolean).join(' + ')
  return (
    <div className="dl-studio" data-testid="dl-studio">
      <button className="cl-btn" onClick={() => void studio.plan(place)} disabled={p?.busy || active} title={`Count what Record would record in ${placeName} (free)`}>
        {p?.busy ? 'Planning…' : 'Plan'}
      </button>
      {plan && (
        <span className="dl-plan" data-testid="dl-plan">
          {plan.count
            ? `${plural(plan.count, 'line')} to record in ${placeName} · ${plan.openai} OpenAI${plan.elevenlabs ? ` · ${plan.elevenlabs} ElevenLabs` : ''} · ${cost}`
            : `Every line in ${placeName} has its clip`}
        </span>
      )}
      {plan?.count ? (
        <button className="cl-btn primary" onClick={() => void studio.record(place, scripts)} disabled={active}>
          Record {plural(plan.count, 'line')}
        </button>
      ) : null}
      {p?.error && <span className="dl-flag">{p.error}</span>}
      {r && (
        <span className={`dl-run${r.state === 'failed' ? ' dl-flag' : ''}`} role="status" data-testid="dl-run">
          {runText(r)}
        </span>
      )}
      {plan?.count ? (
        <details className="dl-plan-lines">
          <summary>Which lines</summary>
          <ul>
            {plan.lines.map((l) => (
              <li key={l.file}>
                <b>{l.voice}</b> {l.why === 'settings' ? '(new settings)' : l.why === 'missing' ? '(clip missing)' : ''}: {l.text}
              </li>
            ))}
          </ul>
        </details>
      ) : null}
    </div>
  )
}

/** Pitch, speed, the direction and the name, saved into the character's cast.json. */
export function LeverEditor({ studio, speaker, home }: { studio: Studio; speaker: Speaker; home: string }) {
  const c = speaker.config
  const start = { name: c.name ?? '', pitch: c.pitch === undefined ? '' : String(c.pitch), speed: c.speed === undefined ? '' : String(c.speed), instructions: c.instructions ?? '' }
  const [open, setOpen] = useState(false)
  const [v, setV] = useState(start)
  // The levers as the form showed them when it opened: a save changes only what you changed, and is refused if the
  // file has moved on since (the agent's edit) rather than undoing it. A cast refresh doesn't reset an open form.
  const wasOf = () => ({ name: c.name ?? null, pitch: c.pitch ?? null, speed: c.speed ?? null, instructions: c.instructions ?? null })
  const [base, setBase] = useState(wasOf)
  const [busy, setBusy] = useState(false)
  const [note, setNote] = useState('')
  // A save waiting for the agent's turn to end (M4): the form stays open until the extension says how it went.
  const [queued, setQueued] = useState(false)
  const place = (speaker.global ? 'sdk' : home) as CastPlace
  useLabSaved((n) => {
    if (!queued || n.method !== LAB_METHODS.saveCast || n.params.speaker !== speaker.id || n.params.place !== place) return
    setQueued(false)
    if (n.result.saved) {
      setNote('')
      setOpen(false)
    } else setNote(n.result.message)
  })
  if (!studio.canCast) return null
  const eleven = providerOf(c) === 'elevenlabs'
  if (!open)
    return (
      <button
        className="cl-btn"
        onClick={() => {
          setV(start)
          setBase(wasOf())
          setNote('')
          setOpen(true)
        }}
      >
        Edit levers
      </button>
    )
  const num = (s: string) => (s.trim() === '' ? null : Number(s))
  const text = (s: string) => (s.trim() === '' ? null : s.trim())
  const save = async () => {
    const now = { name: text(v.name), pitch: num(v.pitch), speed: num(v.speed), instructions: text(v.instructions) }
    const was = base
    const keys = (Object.keys(now) as (keyof typeof now)[]).filter((k) => now[k] !== was[k])
    if (!keys.length) return setOpen(false)
    if (keys.some((k) => typeof now[k] === 'number' && !Number.isFinite(now[k]))) return setNote('Pitch and speed are numbers')
    setBusy(true)
    const problem = await studio.saveCast(place, speaker.id, Object.fromEntries(keys.map((k) => [k, now[k]])), Object.fromEntries(keys.map((k) => [k, was[k]])))
    setBusy(false)
    if (problem === QUEUED_NOTE) setQueued(true)
    else if (problem) setNote(problem)
    else setOpen(false)
  }
  return (
    <form
      className="dl-levers"
      onSubmit={(e) => {
        e.preventDefault()
        void save()
      }}
    >
      {speaker.global && <p className="dl-flag">Sparkle lives in src/sdk/cast.json: a change re-records her lines in every country.</p>}
      <label>
        Name <input value={v.name} disabled={queued} placeholder="from the direction" onChange={(e) => setV({ ...v, name: e.target.value })} />
      </label>
      <label>
        Pitch <input type="number" step={0.25} min={-6} max={6} value={v.pitch} disabled={queued} placeholder="0" onChange={(e) => setV({ ...v, pitch: e.target.value })} />
        <span className="cl-sub">semitones, after recording</span>
      </label>
      <label>
        Speed <input type="number" step={0.05} min={0.7} max={1.5} value={v.speed} disabled={queued} placeholder="1" onChange={(e) => setV({ ...v, speed: e.target.value })} />
        <span className="cl-sub">sent to {PROVIDER_NAME[providerOf(c)]}</span>
      </label>
      <label className="wide">
        Direction
        <textarea rows={4} value={v.instructions} disabled={queued} onChange={(e) => setV({ ...v, instructions: e.target.value })} />
        <span className="cl-sub">{eleven ? 'Notes for people: ElevenLabs doesn’t hear it.' : 'Sent with every line.'}</span>
      </label>
      <div className="dl-edit-row">
        <button type="submit" className="cl-btn primary" disabled={busy || queued}>
          {busy ? 'Saving…' : queued ? 'Waiting…' : 'Save levers'}
        </button>
        {/* Cancel doesn't take back a save that waits: it still goes in when the turn ends. */}
        <button
          type="button"
          className="cl-btn"
          disabled={busy}
          onClick={() => {
            setOpen(false)
            setQueued(false)
          }}
        >
          Cancel
        </button>
        <span className={note ? 'dl-flag' : 'cl-sub'} role={note ? 'alert' : undefined}>
          {note || (queued ? `${QUEUED_NOTE}.` : 'A change (except the name) re-records only their lines: Plan, then Record.')}
        </span>
      </div>
    </form>
  )
}
