import { animate } from 'motion/mini'
import { useEffect, useRef } from 'react'

const colors = ['bg-marker', 'bg-pen', 'bg-primary', 'bg-success']

/** Paper scraps that fly out once for a right answer. Put it in a `relative` box. */
export function Burst({
  at = { x: 24, y: 24 },
  size = 1,
  delay = 0,
}: {
  /** Where the scraps start, in px from the top left of the box. */
  at?: { x: number; y: number }
  /** How far they fly; 1 is a small pop. */
  size?: number
  /** Seconds. */
  delay?: number
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const runs = [...ref.current!.children].map((el, i, all) => {
      const angle = (i / all.length) * Math.PI * 2
      const far = (50 + (i % 3) * 24) * size
      const x = Math.cos(angle) * far
      const y = Math.sin(angle) * far * 0.8
      return animate(
        el,
        {
          opacity: [0, 1, 1, 0],
          transform: [
            'translate(0px, 0px) rotate(0deg)',
            `translate(${x}px, ${y}px) rotate(${120 + i * 20}deg)`,
            `translate(${x * 1.15}px, ${y + 30}px) rotate(${200 + i * 20}deg)`,
          ],
        },
        { duration: 0.9, delay, ease: 'easeOut' },
      )
    })
    return () => runs.forEach((r) => r.cancel())
  }, [size, delay])
  return (
    <span
      ref={ref}
      aria-hidden="true"
      className="pointer-events-none absolute z-10"
      style={{ left: at.x, top: at.y }}
    >
      {Array.from({ length: size > 1 ? 28 : 14 }, (_, i) => (
        <span
          key={i}
          className={`absolute h-2.5 w-1.5 rounded-[2px] opacity-0 ${colors[i % colors.length]}`}
        />
      ))}
    </span>
  )
}
