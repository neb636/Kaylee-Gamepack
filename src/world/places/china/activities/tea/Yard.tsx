// STUB: replaced by the real round.
import { useEffect } from 'react'
import type { ActivityProps } from '../../Place'

export type Phase = 'toss' | 'roast' | 'hide'
export function Yard({ start, onSection, onDone }: ActivityProps & { start?: Phase | null; onSection?: (id: Phase) => void }) {
  useEffect(() => {
    onSection?.(start ?? 'toss')
    onDone()
  }, [])
  return null
}
