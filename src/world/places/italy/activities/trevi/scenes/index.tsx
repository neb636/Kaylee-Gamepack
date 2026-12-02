import type { LevelId } from '../geo'
import { HillBack, HillFront, type SceneProps } from './Hill'
import { RomeBack, RomeFront } from './Rome'
import { Defs } from './tones'
import { ValleyBack, ValleyFront } from './Valley'

export { TONE } from './tones'
export { Bays } from './Valley'

type Props = SceneProps & { level: LevelId }

/** What the water runs over. */
export function SceneBack({ level, ...p }: Props) {
  return (
    <>
      <Defs H={p.geo.box.H} />
      {level === 'hill' ? <HillBack {...p} /> : level === 'valley' ? <ValleyBack {...p} /> : <RomeBack {...p} />}
    </>
  )
}

/** What stands on it (drawn over the water). */
export function SceneFront({ level, ...p }: Props) {
  return level === 'hill' ? <HillFront {...p} /> : level === 'valley' ? <ValleyFront {...p} /> : <RomeFront {...p} />
}
