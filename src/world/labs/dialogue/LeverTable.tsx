// Every lever for a provider's voices (levers.ts) as a table: what it does, what it can be, where it is set. Given a
// character, each row shows their value, or the normal one when they leave it out.
import type { CastSpeaker, Provider } from '../../../sdk/voice-request'
import { KIND_NAME, LEVERS } from './levers'

export function LeverTable({ provider, speaker, volume }: { provider: Provider; speaker?: CastSpeaker; volume?: number }) {
  return (
    <div className="dl-levers" role="table" aria-label="Voice levers">
      {LEVERS[provider].map((l) => {
        const raw = l.key === 'volume' ? (volume === undefined || volume === 1 ? undefined : volume) : speaker && l.value?.(speaker)
        const set = raw !== undefined && raw !== '' && raw !== 0
        return (
          <div key={l.key} className={`dl-lever ${l.kind}`} role="row">
            <div className="dl-lever-name" role="cell">
              <b>{l.label}</b>
              <span className="dl-tag">{KIND_NAME[l.kind]}</span>
            </div>
            <div className="dl-lever-body" role="cell">
              {speaker && (
                <div className="dl-lever-value">
                  {set ? <code>{typeof raw === 'string' && raw.length > 90 ? `${raw.slice(0, 90)}…` : String(raw)}</code> : <span className="cl-sub">normal: {l.normal}</span>}
                </div>
              )}
              <div>{l.what}</div>
              <div className="cl-sub">
                {l.range} · {!speaker && `normal ${l.normal} · `}
                {l.where}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
