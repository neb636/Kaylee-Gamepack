// What floats over the character lab's stage: who is on the turntable (with the way to the next and the last one),
// the few tools you reach for all the time (frame, turntable, the view back to the front, the link, a PNG), and the
// lineup when several stand side by side.
import { useEffect } from 'react'
import { Button, Card, Icon, IconButton } from '../../../labs/ui'
import type { LabApi } from './api'
import { castById, GROUPS } from './catalog'
import { speciesName } from './facets'
import { usePortrait } from './portraits'

/** Who is on the turntable. `onOpen`: the name opens the cast (where it isn't already beside the stage). */
export function NamePlate({ lab, onOpen }: { lab: LabApi; onOpen?: () => void }) {
  const { entry, shown } = lab
  const src = usePortrait(lab.portraits, entry.id)
  // (Their tile may be far down the list, or the cast closed: ask for the portrait here too.)
  useEffect(() => lab.portraits.want(entry.id), [lab.portraits, entry.id, src])
  const at = shown.findIndex((e) => e.id === entry.id)
  const scene = GROUPS.find((g) => g.id === entry.group)!.name
  const who = (
    <>
      <span className="cl-plate-pic" style={src ? undefined : { background: entry.color }}>
        {src ? <img src={src} alt="" draggable={false} /> : null}
      </span>
      <span className="cl-plate-text">
        <strong>{entry.name}</strong>
        <span className="cl-sub">
          {speciesName(entry.species)} · {scene}
          {at >= 0 && shown.length > 1 ? ` · ${at + 1} of ${shown.length}` : ''}
        </span>
      </span>
    </>
  )
  return (
    <Card className="cl-plate" data-selected={entry.id}>
      <IconButton icon="back" label="Previous character" tip="Previous  ←" onClick={() => lab.step(-1)} />
      {onOpen ? (
        <button type="button" className="cl-plate-who" aria-label={`${entry.name}: browse the cast`} onClick={onOpen}>
          {who}
        </button>
      ) : (
        <span className="cl-plate-who">{who}</span>
      )}
      <IconButton icon="forward" label="Next character" tip="Next  →" onClick={() => lab.step(1)} />
    </Card>
  )
}

/** Inside DimSum, Export is Save (into the worktree) and Attach (onto the lab agent's prompt), and a contact sheet. */
export interface FramedExport {
  onSave: () => void
  onAttach?: () => void
  onSheet?: () => void
}

const SHOT_NAME = { body: 'the whole body', face: 'the face', lineup: 'the lineup' } as const

export function StageTools({ lab, onExport, onShare, onAsk, framed }: { lab: LabApi; onExport: () => void; onShare: () => void; onAsk?: () => void; framed?: FramedExport }) {
  const { view, set } = lab
  const cycleShot = () => {
    const order: (typeof view.shot)[] = view.ids.length > 1 ? ['body', 'face', 'lineup'] : ['body', 'face']
    set({ shot: order[(order.indexOf(view.shot) + 1) % order.length], zoom: 1 })
  }
  return (
    <Card className="cl-toolbar" role="toolbar" aria-label="Studio tools">
      <IconButton icon={view.shot === 'face' ? 'smile' : view.shot === 'lineup' ? 'users' : 'crop'} label="Frame" tip={`Framing ${SHOT_NAME[view.shot]}`} onClick={cycleShot} />
      <IconButton icon={view.spin ? 'pause' : 'play'} label={view.spin ? 'Stop the turntable' : 'Turntable'} tip="Turntable" pressed={view.spin} fill onClick={() => set({ spin: !view.spin })} />
      {/* (Always there: a sideways move isn't in the link, so the lab can't tell when there is nothing to undo.) */}
      <IconButton icon="fit" label="Back to the front" tip="Back to the front" onClick={lab.recenter} />
      <span className="cl-divider" />
      <IconButton icon="link" label="Share" tip="Copy a link to this view" onClick={onShare} />
      {framed ? (
        <>
          <IconButton icon="download" label="Save a PNG" tip="Save a PNG into qa-output/lab" onClick={framed.onSave} />
          {framed.onAttach && <IconButton icon="clip" label="Attach a PNG" tip="Attach a PNG to the agent's prompt" onClick={framed.onAttach} />}
          {framed.onSheet && <IconButton icon="grid" label="Contact sheet" tip="Contact sheet (qa.art-pass): every side and the face" onClick={framed.onSheet} />}
        </>
      ) : (
        <Button className="cl-export" aria-label="Export" title="Save this view as a PNG" onClick={onExport}>
          <Icon name="download" size={16} />
          <span>Export</span>
        </Button>
      )}
      {onAsk && (
        <Button primary onClick={onAsk} title="Who's on stage, their files and the studio's picture, into the lab agent's prompt (you press Send)">
          Ask agent
        </Button>
      )}
    </Card>
  )
}

/** Everyone standing side by side: tap one to work on them, × takes them off. */
export function LineupStrip({ lab }: { lab: LabApi }) {
  const { view } = lab
  if (view.ids.length < 2) return null
  return (
    <Card className="cl-lineup" role="group" aria-label="On stage">
      {view.ids.map((id) => {
        const e = castById(id)
        if (!e) return null
        return (
          <span key={id} className="cl-lineup-one" aria-current={id === view.selected}>
            <button type="button" onClick={() => lab.select(id)}>
              <i style={{ background: e.color }} />
              {e.name}
            </button>
            <button type="button" aria-label={`Take ${e.name} off the stage`} onClick={() => lab.toggleLineup(id)}>
              <Icon name="x" size={12} />
            </button>
          </span>
        )
      })}
      <button type="button" className="cl-lineup-clear" onClick={() => lab.set({ ids: [view.selected], shot: view.shot === 'lineup' ? 'body' : view.shot })}>
        Just {castById(view.selected)?.name ?? 'one'}
      </button>
    </Card>
  )
}
