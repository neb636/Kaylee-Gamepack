// One mini-game's whole script, in play order (lines.ts order) with when each line plays: its cast on top (tap a
// character to open their page), then every line. Tap a line to hear it; Play all reads the scene through.
import { useEffect, useMemo } from 'react'
import { hasClip, lineMs } from '../../../sdk/speech'
import { Card, Icon } from '../ui'
import { linesOf, type Group, type Script } from './script'
import { Avatar, LineRow, linesFile, lineNote, nameOf, partOf, PlayAll, ProviderBadge, quote, keyOf, voiceLabel, voiceNote, type Player, type Take } from './parts'
import { StudioBar } from './StudioBar'
import { toolsFor, type Studio } from './studio'

export function SceneView({
  script,
  group,
  placeName,
  player,
  onCharacter,
  onCopy,
  browse,
  studio,
  toast,
}: {
  script: Script
  group: Group
  placeName: string
  player: Player
  onCharacter: (id: string) => void
  onCopy: (text: string, label: string) => void
  browse: React.ReactNode
  /** Inside DimSum: Edit, Plan and Record (studio.ts). */
  studio: Studio
  toast: (message: string) => void
}) {
  const lines = useMemo(() => linesOf(script, group.id), [script, group])
  const cast = useMemo(() => [...new Set(lines.map((l) => l.speaker))], [lines])
  const total = lines.reduce((sum, l) => sum + lineMs(l.line), 0)
  const missing = lines.filter((l) => !hasClip(l.line)).length
  const takes: Take[] = lines.map((l, i) => ({ key: l.path.join('.'), line: l.line, newPart: i > 0 && partOf(l, group.id) !== partOf(lines[i - 1], group.id) }))
  const counts = (id: string) => lines.filter((l) => l.speaker === id).length
  const { wantBase, framed } = studio
  useEffect(() => wantBase(script.place), [script.place, framed])

  const copyScript = () => {
    const head = [`Country: ${placeName}`, `Mini-game: ${group.label} (${lines.length} lines)`, `File: ${linesFile(script.place)}`, '']
    let last = ''
    const body = lines.flatMap((l) => {
      const part = partOf(l, group.id)
      const s = script.speakers[l.speaker]
      const out = part !== last ? ['', `## ${part || group.label}`] : []
      last = part
      out.push(`- ${nameOf(s, l.speaker)} (${voiceNote(s)}) · ${keyOf(l)}: ${quote(l.text)}${l.note ? `  [when: ${l.note}]` : ''}`)
      return out
    })
    onCopy([...head, ...body.slice(body[0] === '' ? 1 : 0), '', 'Changes: '].join('\n'), 'Script')
  }

  let lastPart = ''
  return (
    <>
      <Card as="section" className="dl-head">
        <div className="dl-head-top">
          {browse}
          <div className="dl-title">
            <span className="dl-crumb">{placeName}</span>
            <h2>{group.label}</h2>
          </div>
          <span className="dl-spacer" />
          <button className="dl-copy" onClick={copyScript} disabled={!lines.length} title="Copy every line of this game, with who says it and where it lives, to paste to an agent">
            <Icon name="copy" size={14} />
            Copy script
          </button>
          <PlayAll player={player} takes={takes} />
        </div>
        <div className="dl-stats cl-sub">
          {lines.length} lines{total ? ` · ${Math.round(total / 1000)}s spoken` : ''}
          {missing ? <span className="dl-flag"> · {missing} not recorded yet</span> : ''}
        </div>
        {group.note && <p className="dl-game">{group.note}</p>}
        <StudioBar studio={studio} place={script.place} placeName={placeName} scripts={[script]} />
        <div className="dl-cast-row">
          {cast.map((id) => {
            const s = script.speakers[id]
            return (
              <button key={id} className="dl-chip" onClick={() => onCharacter(id)} title={`Open ${nameOf(s, id)}: their voice and every line`}>
                <Avatar id={id} speaker={s} size={22} />
                <span className="dl-chip-name">{nameOf(s, id)}</span>
                {s?.config.provider === 'elevenlabs' && <ProviderBadge speaker={s} small />}
                <span className="dl-voice">
                  {s?.config.provider === 'elevenlabs' ? '' : `${voiceLabel(s)} · `}
                  {counts(id)}
                </span>
              </button>
            )
          })}
        </div>
      </Card>

      <Card as="section" className="dl-script">
        {lines.map((l, i) => {
          const part = partOf(l, group.id)
          const head = part !== lastPart ? part : null
          lastPart = part
          const note = () => lineNote(l, script.speakers[l.speaker], { place: script.place, placeName, game: group.label, part })
          return (
            <div key={takes[i].key}>
              {head && <h3 className="dl-part">{head}</h3>}
              <LineRow
                take={takes[i]}
                line={l}
                player={player}
                who={{ id: l.speaker, speaker: script.speakers[l.speaker], onOpen: () => onCharacter(l.speaker) }}
                onCopy={() => onCopy(note(), 'Line')}
                tools={toolsFor(studio, script, l, note, toast)}
              />
            </div>
          )
        })}
      </Card>
    </>
  )
}

