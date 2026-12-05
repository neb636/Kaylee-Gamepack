// STUB: replaced by the real round.
import { useEffect } from 'react'
import type { ActivityProps } from '../../Place'

export type Phase = 'pour' | 'party'
export function Party({ start, onSection, onDone }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  useEffect(() => {
    onSection?.(start ?? 'pour')
    onDone()
  }, [])
  return null
}
