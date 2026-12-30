import { useEffect, useRef, useState } from 'react'
import type { MascotLine } from '@/lib/mascot'
import { play } from '@/lib/sound'
import { Character } from './Character'

const READ_MS = 5000
/** It says hello aloud once per visit, not on every return to Beranda. */
let greeted = false

/**
 * The logo's letter C with eyes, arms and legs. Once it is on screen it says
 * its lines one by one and stops at the last; a tap asks for the next one.
 */
export function Mascot({ lines }: { lines: MascotLine[] }) {
  const root = useRef<HTMLButtonElement>(null)
  const [seen, setSeen] = useState(false)
  const [tapped, setTapped] = useState(false)
  const [turn, setTurn] = useState(0)
  const index = turn % lines.length
  const line = lines[index]

  useEffect(() => {
    const watch = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        watch.disconnect()
        setSeen(true)
        // Phones block sound before the first touch; then it stays silent.
        if (!greeted && navigator.userActivation?.hasBeenActive) play('hello')
        greeted = true
      },
      { threshold: 0.6 },
    )
    watch.observe(root.current!)
    return () => watch.disconnect()
  }, [])

  // Without a tap it goes through its lines once. Not for students who asked
  // their phone for less movement: they turn the lines themselves.
  useEffect(() => {
    if (!seen || tapped || turn >= lines.length - 1) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const next = setTimeout(() => setTurn(turn + 1), READ_MS)
    return () => clearTimeout(next)
  }, [seen, tapped, turn, lines.length])

  // The eyes follow the finger or the mouse.
  useEffect(() => {
    const look = (e: PointerEvent) => {
      const box = root.current!.getBoundingClientRect()
      const x = e.clientX - (box.left + box.width / 2)
      const y = e.clientY - (box.top + box.height / 4)
      const far = Math.hypot(x, y) || 1
      root.current!.style.setProperty('--look-x', `${(x / far) * 3.5}px`)
      root.current!.style.setProperty('--look-y', `${(y / far) * 3.5}px`)
    }
    addEventListener('pointermove', look, { passive: true })
    addEventListener('pointerdown', look, { passive: true })
    return () => {
      removeEventListener('pointermove', look)
      removeEventListener('pointerdown', look)
    }
  }, [])

  return (
    <div className="mt-3 flex items-center gap-3">
      <button
        ref={root}
        type="button"
        aria-label="Sapa si C"
        onClick={() => {
          setTapped(true)
          setTurn(turn + 1)
          play('hello')
        }}
        className="focus-visible:ring-ring focus-visible:ring-offset-background w-28 shrink-0 rounded-[20px] transition-transform outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-95"
      >
        {/* The key restarts the gesture for every line. */}
        <Character
          key={seen ? turn : 'waiting'}
          pose={seen ? line.pose : undefined}
          className="w-full"
        />
      </button>
      <p
        aria-live={tapped ? 'polite' : 'off'}
        className="bubble bg-field text-foreground before:bg-field grid min-w-0 flex-1 rounded-[16px] px-4 py-3 leading-snug font-medium wrap-anywhere"
      >
        {/* Every line takes the same cell, so the box never changes height. */}
        {lines.map((l, i) => (
          <span
            key={l.text}
            aria-hidden={i !== index}
            className={
              i === index
                ? 'animate-in fade-in col-start-1 row-start-1 self-center duration-300'
                : 'invisible col-start-1 row-start-1'
            }
          >
            {l.text}
          </span>
        ))}
      </p>
    </div>
  )
}
