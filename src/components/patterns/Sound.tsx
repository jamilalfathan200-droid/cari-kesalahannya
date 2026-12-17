import { useEffect } from 'react'
import { play, type Cue } from '@/lib/sound'

/** Plays once when it appears: put it inside a result or an end screen. */
export function Sound({ cue }: { cue: Cue }) {
  useEffect(() => play(cue), [cue])
  return null
}
