import { useState } from 'react'
import { saveAttempts, type AttemptInput } from '@/lib/queries'

/** Saves results in the background; the ones that fail stay in memory for "Coba simpan lagi" (T-21). */
export function useSaveAttempts() {
  const [unsaved, setUnsaved] = useState<AttemptInput[]>([])
  const [retrying, setRetrying] = useState(false)
  return {
    unsaved,
    retrying,
    save(list: AttemptInput[]) {
      saveAttempts(list).catch(() => setUnsaved((u) => [...u, ...list]))
    },
    async retry() {
      setRetrying(true)
      await saveAttempts(unsaved).then(
        // Results that failed meanwhile stay.
        () => setUnsaved((u) => u.slice(unsaved.length)),
        () => {},
      )
      setRetrying(false)
    },
  }
}
