// One character's page: how their voice is made (provider, voice, model, settings, acting direction, pitch, playback
// volume, and the exact request the recorder sends, from sdk/voice-request.ts) and every line they say, in every game
// and country, grouped by scene. Play all reads their part through; a scene's heading opens that scene.
import { useEffect, useMemo, useState } from 'react'
import { hasClip, lineMs, volumeOf } from '../../../sdk/speech'
import { ELEVEN_MODEL, OPENAI_MODEL, postProcess, PROVIDER_NAME, providerOf, voiceRequest } from '../../../sdk/voice-request'
import { Icon, IconButton } from '../ui'
import { LeverTable } from './LeverTable'
import { groupOf, humanize, type Character, type Group, type Script, type ScriptLine } from './script'
import { Avatar, castFile, keyOf, LineRow, lineNote, linesFile, partOf, PlayAll, ProviderBadge, quote, voiceNote, type Player, type Take } from './parts'
import { LeverEditor, StudioBar } from './StudioBar'
import { toolsFor, type Studio } from './studio'

interface Block {
  place: string
  group?: Group
  lines: ScriptLine[]
}

export function CharacterView({
  character,
  scripts,
  placeName,
  player,
  onScene,
  onVoice,
  onCopy,
  browse,
  studio,
  toast,
}: {
  character: Character
  scripts: Map<string, Script>
  placeName: (place: string) => string
  player: Player
  onScene: (place: string, group: string) => void
  /** Open their voice in the catalog (`openai:coral`). */
  onVoice: (key: string) => void
  onCopy: (text: string, label: string) => void
  browse: React.ReactNode
  /** Inside DimSum: Edit, levers, Plan and Record (studio.ts). */
  studio: Studio
  toast: (message: string) => void
}) {
  const { speaker: s, home } = character
  const { wantBase, framed } = studio
  const placesKey = [...new Set(character.lines.map((l) => l.place))].join()
  useEffect(() => {
    for (const p of placesKey.split(',')) if (p) wantBase(p)
  }, [placesKey, framed])
  const config = s.config
  const provider = providerOf(config)
  const eleven = provider === 'elevenlabs'
  const where = castFile(s, home)

  // Their lines by scene, in play order; a scene can come back (a game's two parts), so a block per run.
  const blocks = useMemo(() => {
    const out: Block[] = []
    for (const { place, line } of character.lines) {
      const g = groupOf(scripts.get(place)!, line)
      const last = out[out.length - 1]
      if (last && last.place === place && last.group?.id === g?.id) last.lines.push(line)
      else out.push({ place, group: g, lines: [line] })
    }
    return out
  }, [character, scripts])
  const all = character.lines.map((l) => l.line)
  const takes: Take[] = blocks.flatMap((b, bi) => b.lines.map((l, i) => ({ key: `${b.place}:${l.path.join('.')}`, line: l.line, newPart: bi > 0 && i === 0 })))
  const total = all.reduce((sum, l) => sum + lineMs(l.line), 0)
  const missing = all.filter((l) => !hasClip(l.line)).length
  const places = new Set(character.lines.map((l) => l.place)).size

  const sample = all[0]?.text ?? 'Hello.'
  const request = voiceRequest(config, sample)
  const volume = volumeOf(s.id)

  const copyCharacter = () =>
    onCopy(
      [
        `Character: ${s.name} (${s.id})`,
        `Cast: ${where} → speakers.${s.id}`,
        `Voice: ${voiceNote(s)}`,
        `Settings: ${JSON.stringify(config)}`,
        '',
        `## Lines (${all.length})`,
        ...blocks.flatMap((b) => [`### ${placeName(b.place)} › ${b.group?.label ?? ''} (${linesFile(b.place)})`, ...b.lines.map((l) => `- ${keyOf(l)}: ${quote(l.text)}${l.note ? `  [when: ${l.note}]` : ''}`)]),
        '',
        'Changes: ',
      ].join('\n'),
      'Character',
    )

  return (
    <>
      <section className="cl-card dl-head">
        <div className="dl-head-top">
          {browse}
          <Avatar id={s.id} speaker={s} size={44} />
          <div className="dl-title">
            <span className="dl-crumb">{s.global ? 'Everywhere' : placeName(home)} · Character</span>
            <h2>
              {s.name} <ProviderBadge speaker={s} />
            </h2>
          </div>
          <span className="dl-spacer" />
          <button className="dl-copy" onClick={copyCharacter} title="Copy their voice settings and every line, to paste to an agent">
            <Icon name="copy" size={14} />
            Copy character
          </button>
          <PlayAll player={player} takes={takes} />
        </div>
        <div className="dl-stats cl-sub">
          {all.length} lines{places > 1 ? ` in ${places} places` : ''}
          {total ? ` · ${Math.round(total / 1000)}s spoken` : ''}
          {missing ? <span className="dl-flag"> · {missing} not recorded yet</span> : ''}
        </div>
        {!s.global && scripts.get(home) && <StudioBar studio={studio} place={home} placeName={placeName(home)} scripts={[...scripts.values()]} />}
      </section>

      <section className="cl-card dl-voicecard">
        <h3 className="dl-card-title">Voice</h3>
        <dl className="dl-kv">
          <dt>Provider</dt>
          <dd>
            <ProviderBadge speaker={s} />
          </dd>
          <dt>Voice</dt>
          <dd>
            <code>{s.voice}</code>
            {eleven && <IconButton icon="copy" label="Copy the voice id" tip="Copy the voice id" small onClick={() => onCopy(s.voice, 'Voice id')} />}
            <button className="dl-copy small" onClick={() => onVoice(`${provider}:${s.voice}`)} title="Hear the voice plain, next to every other voice">
              <Icon name="volume" size={13} />
              In the catalog
            </button>
          </dd>
          <dt>Model</dt>
          <dd>
            <code>{eleven ? (config.model ?? ELEVEN_MODEL) : OPENAI_MODEL}</code>
          </dd>
          {eleven && (
            <>
              <dt>Settings</dt>
              <dd>
                {config.settings ? (
                  <span className="dl-settings">
                    {Object.entries(config.settings).map(([k, v]) => (
                      <span key={k} className="dl-setting">
                        {humanize(k)} <b>{String(v)}</b>
                      </span>
                    ))}
                  </span>
                ) : (
                  <span className="cl-sub">the voice's saved defaults</span>
                )}
              </dd>
            </>
          )}
          <dt>Direction</dt>
          <dd>
            {s.about ? <q className="dl-direction">{s.about}</q> : <span className="cl-sub">none</span>}
            <span className="dl-sent">{eleven ? 'Not sent: notes for people. The ElevenLabs voice carries the acting.' : 'Sent as the instructions of every line.'}</span>
          </dd>
          <dt>Pitch</dt>
          <dd>{s.pitch ? `${s.pitch > 0 ? '+' : ''}${s.pitch} semitones (ffmpeg, after recording)` : <span className="cl-sub">as recorded</span>}</dd>
          <dt>Speed</dt>
          <dd>{config.speed !== undefined ? `${config.speed}× (sent to ${PROVIDER_NAME[provider]})` : <span className="cl-sub">normal</span>}</dd>
          <dt>Playback</dt>
          <dd>{volume === 1 ? <span className="cl-sub">full volume</span> : `${Math.round(volume * 100)}% volume (speech.ts)`}</dd>
          <dt>Lives in</dt>
          <dd>
            <code>
              {where} → speakers.{s.id}
            </code>
          </dd>
        </dl>
        <Request request={request} pitch={s.pitch} sample={sample} onCopy={onCopy} provider={PROVIDER_NAME[provider]} />
        <LeverEditor key={`${home}/${s.id}/${JSON.stringify(config)}`} studio={studio} speaker={s} home={home} />
      </section>

      <section className="cl-card dl-voicecard">
        <h3 className="dl-card-title">Every lever · {PROVIDER_NAME[provider]}</h3>
        <p className="dl-sent">Their value, or the normal one. Changing a cast.json lever re-records only their lines; playback needs no recording; held-still ones are the same for everyone.</p>
        <LeverTable provider={provider} speaker={config} volume={volume} />
      </section>

      <section className="cl-card dl-script">
        {!blocks.length && <div className="dl-note cl-sub">No lines yet.</div>}
        {blocks.map((b, bi) => (
          <div key={`${b.place}:${b.group?.id}:${bi}`}>
            <button className="dl-scene-link" onClick={() => b.group && onScene(b.place, b.group.id)} title="Open this scene: everyone's lines, in play order">
              <span>
                {s.global || b.place !== home ? `${placeName(b.place)} › ` : ''}
                {b.group?.label ?? 'Other lines'}
              </span>
              <span className="dl-open">
                Open scene <Icon name="right" size={12} />
              </span>
            </button>
            {b.lines.map((l) => {
              const take = takes.find((t) => t.key === `${b.place}:${l.path.join('.')}`)!
              const part = b.group ? partOf(l, b.group.id) : ''
              const note = () => lineNote(l, s, { place: b.place, placeName: placeName(b.place), game: b.group?.label ?? '', part })
              return (
                <div key={take.key}>
                  {part && <span className="dl-part-tag">{part}</span>}
                  <LineRow
                    take={take}
                    line={l}
                    player={player}
                    onCopy={() => onCopy(note(), 'Line')}
                    tools={toolsFor(studio, scripts.get(b.place)!, l, note, toast)}
                  />
                </div>
              )
            })}
          </div>
        ))}
      </section>
    </>
  )
}

/** The request for one of their lines, exactly as the recorder posts it, and what ffmpeg does to the clip after. */
function Request({ request, pitch, sample, onCopy, provider }: { request: ReturnType<typeof voiceRequest>; pitch: number; sample: string; onCopy: (t: string, l: string) => void; provider: string }) {
  const [open, setOpen] = useState(false)
  const header = request.provider === 'elevenlabs' ? 'xi-api-key: $ELEVENLABS_API_KEY' : 'Authorization: Bearer $OPENAI_API_KEY'
  const text = `POST ${request.url}\n${header}\nContent-Type: application/json\n\n${JSON.stringify(request.body, null, 2)}`
  const chain = postProcess(pitch)
  return (
    <div className="dl-request">
      <button className="dl-request-toggle" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
        <Icon name="chevron" size={14} />
        The request sent to {provider}
        <span className="cl-sub">for “{sample.length > 40 ? `${sample.slice(0, 40)}…` : sample}”</span>
      </button>
      {open && (
        <>
          <div className="dl-pre-wrap">
            <pre className="dl-pre">{text}</pre>
            <span className="dl-pre-copy">
              <IconButton icon="copy" label="Copy the request" tip="Copy the request" small onClick={() => onCopy(text, 'Request')} />
            </span>
          </div>
          <p className="dl-sent">
            Then ffmpeg, on every clip: {pitch ? 'shift the pitch, ' : ''}trim the silence at both ends, even out the loudness (−16 LUFS), 24 kHz mono mp3 at 64 kbps.
          </p>
          <pre className="dl-pre small">{chain.join(',\n')}</pre>
          <p className="dl-sent">A change to any of these (except the name) re-records this character's lines, and only theirs.</p>
        </>
      )}
    </div>
  )
}
