import { useEffect, useRef, useState } from 'react'
import { burst, say, sounds, useSaved, type PuppetHandle } from '../../../../../sdk'
import { go } from '../../../../../router'
import { ends } from '../../../../ends'
import { WORLD_LINES } from '../../../../lines'
import { Guide, type GuideHandle } from '../../../../kit/Guide'
import { HudButton, EndCard } from '../../../../kit/Hud'
import { useSections } from '../../../../kit/sections'
import { WinterNight } from '../../../../kit/christmas/WinterNight'
import { bed, clip } from '../../../../kit/clips'
import { L as Italy } from '../../../italy/lines'
import { L } from '../../lines'
import { url } from '../../sfx'
import type { CanadaActivityProps } from '../props'
import { House } from './House'
import { Present } from './Present'
import { OutfitPiece, Santa, coats, hats, type Coat, type Hat } from './Santa'
import { Sweet, sweets, frost, type Icing } from './Sweets'
import { Choice, Decorations, freeSpot, landing, type Design } from './Workshop'
import sections from './sections'
import './gingerbread.css'

const drop = clip(url('campfire-skewer'), sounds.place, { jitter: .2 })
const squish = clip(url('bath-paint'), sounds.pop)
const bells = clip(url('snowman-bells'), sounds.sparkle)
const boing = clip(url('snowman-boing'), sounds.pop)
const light = clip(url('hub-glow'), sounds.fanfare)
const colors = Object.keys(frost) as Icing[]
const outfits = ['Santa hat', 'Reindeer antlers', 'Sugar crown', 'Red coat', 'Pink coat', 'Evergreen coat']
const fresh: Design = { candy: [], ribbons: [], hat: 'red', coat: 'red', icing: 'pink' }
const sample: Design['candy'] = []
for (const kind of [0,0,3,3,1,2,2,1,1]) sample.push({ kind, ...freeSpot(sample) })

export function Gingerbread({ setProgress }: CanadaActivityProps) {
  const { start, param, enter } = useSections(sections)
  const [stage, setStage] = useState(start ?? 'decorate')
  const dressing = stage === 'dress'
  const lit = stage === 'lights'
  const [saved, save] = useSaved<Design>('world:gingerbread:1', fresh)
  // Opening her card brings back her own work. A section link is a staging
  // example, so just visiting one never replaces her saved picture.
  const mine = !start || param('mine') === '1'
  const [example, setExample] = useState<Design>(() => ({
    ...fresh, candy: start === 'decorate' ? [] : sample, icing: param('icing') as Icing, hat: param('hat') as Hat, coat: param('coat') as Coat,
  }))
  const design = mine ? saved : example
  const commit = mine ? save : setExample
  const [history, setHistory] = useState<Design[]>([])
  const [tool, setTool] = useState(0)
  const [changes, setChanges] = useState(0)
  const house = useRef<HTMLDivElement>(null)
  const santa = useRef<PuppetHandle>(null)
  const guide = useRef<GuideHandle>(null)
  const { candy, ribbons, icing, hat, coat } = design
  const count = candy.length + ribbons.length
  const decorated = count > 0 || icing !== 'pink'
  const hint = dressing ? WORLD_LINES.shelf.kinds.dressup : Italy.pizza.decorate
  const ready = dressing ? changes > 0 : count >= 6

  useEffect(() => bed(url('snowman-bed'), .24), [])
  useEffect(() => {
    enter(stage, mine ? { mine: '1' } : { hat: example.hat, coat: example.coat, icing: example.icing })
  }, [enter, stage, mine, example.hat, example.coat, example.icing])
  useEffect(() => {
    if (stage === 'lights') {
      ends.finished()
      light()
      burst(.5, .32)
      void santa.current?.play('cheer')
      void say(Italy.tickle.bruno[0])
    } else {
      guide.current?.speak(hint, true)
      void santa.current?.play('wave')
    }
  }, [stage])
  useEffect(() => {
    // The check starts pulsing. Explain it once, even if she never pauses for a hint.
    if (!lit && ready) guide.current?.once('gingerbread:check', Italy.pizza.doneButton, true)
  }, [lit, ready])
  useEffect(() => setProgress(lit ? 3 : dressing ? changes ? 2 : 1 : +decorated, 3), [lit, dressing, changes, decorated, setProgress])

  const edit = (change: Partial<Design>) => {
    setHistory(h => [...h.slice(-47), design])
    commit({ ...design, ...change })
    if (change.candy) drop()
    else squish()
    if (count === 3 && change.candy?.length === 4) bells()
    if (count % 4 === 2 || change.icing) void santa.current?.play('cheer')
  }
  const tickle = () => {
    boing()
    void santa.current?.play('laugh')
    void say(Italy.tickle.bruno[2])
  }
  const sparkle = () => {
    bells()
    burst(.5,.35)
    void santa.current?.play('cheer')
    guide.current?.speak(L.campfire.lights)
  }
  const undo = () => {
    // An outfit picked since the last edit stays on him.
    commit({ ...history[history.length-1], hat, coat })
    setHistory(history.slice(0,-1))
    sounds.whoosh()
  }
  return (
    <div className={`gb gb-${stage}`}>
      <WinterNight lit={lit}/>
      <div className="gb-house" ref={house} aria-label="Gingerbread house">
        <House icing={icing} lit={lit} />
        <Decorations design={design} tool={tool} edit={edit} onShow={lit ? sparkle : dressing ? () => { sounds.pop(); setStage('decorate') } : undefined}/>
        {lit && <div className="gb-sparks" key="shine" aria-hidden>
          {Array.from({length: 20}, (_,i) => <i key={i} style={{ left: (i*37)%103+'%', top: (i*23)%93+'%', animationDelay: -(i%9)*.23+'s' }}/>)}
        </div>}
      </div>
      <button className="gb-santa" aria-label="Tickle Santa" onClick={tickle}>
        <Santa ref={santa} hat={hat} coat={coat}/>
        {dressing && changes > 0 && <span className="gb-sparks gb-magic" aria-hidden key={changes}>
          {Array.from({ length: 12 }, (_, i) => <i key={i} style={{ left: (i*37)%97+'%', top: (i*17)%95+'%', animationDelay: (i%5)*.055+'s' }}/>)}
        </span>}
      </button>
      {!dressing && <Present count={count} lit={lit}/>}
      <div className="gb-guide"><Guide key={stage} ref={guide} hint={lit ? L.campfire.lights : (decorated || dressing) ? Italy.pizza.doneButton : hint} stuckS={8} quiet={lit}/></div>
      {stage === 'decorate' && (history.length || decorated) ? (
        <div className="gb-tools">
          {history.length > 0 && <HudButton size="sm" role="leave" icon="back" label="Undo" pop={false} onClick={undo}/>}
          {decorated && <HudButton size="sm" role="again" icon="again" label="Fresh cookie" onClick={() => {
            setChanges(0)
            edit({ candy: [], ribbons: [], icing: 'pink' })
            setTool(0)
          }}/>}
        </div>
      ) : null}
      {dressing && <HudButton size="sm" role="leave" slot="top-right" icon="back" label="Back to the house" onClick={() => setStage('decorate')}/>}
      {lit ? <EndCard>
        <HudButton role="again" icon="again" label="Decorate again" onClick={() => {
          ends.again()
          setChanges(0)
          setStage('decorate')
        }}/>
        <HudButton role="go" size="lg" icon="home" label="Choose another game" onClick={() => go.world()}/>
      </EndCard> : <>
        <div className="gb-tray" key={stage}>
          {dressing ? outfits.map((label,i) =>
            <Choice key={label} label={label} selected={i < 3 ? hat === hats[i] : coat === coats[i-3]} choose={() => {
              commit(i < 3 ? { ...design, hat: hats[i] } : { ...design, coat: coats[i-3] })
              bells()
              setChanges(n => n + 1)
              void santa.current?.play('cheer')
            }}><OutfitPiece index={i}/></Choice>
          ) : sweets.map((label,i) =>
            <Choice key={label} label={label} selected={tool===i} choose={d => {
              setTool(i)
              if (i === 4) {
                if (tool !== 4) guide.current?.once('gingerbread:icing', WORLD_LINES.coloringHow)
                edit({ icing: colors[(colors.indexOf(icing) + 1) % colors.length] })
              } else {
                const p = d ? landing(house.current!,d) : freeSpot(candy)
                edit({ candy: [...candy.slice(-47), { kind: i, ...p }] })
              }
            }}><svg viewBox="0 0 100 100"><Sweet kind={i} icing={icing}/></svg></Choice>
          )}
        </div>
        {(decorated || dressing) && <HudButton key={stage+'-go'} role="done" slot="bottom-right" icon="check" pulse={ready}
          label={dressing ? 'Light up the house' : 'Dress Santa'} onClick={() => setStage(dressing ? 'lights' : 'dress')}/>}
      </>}
    </div>
  )
}
