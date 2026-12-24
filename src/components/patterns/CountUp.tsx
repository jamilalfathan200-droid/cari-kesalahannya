import { useEffect, useRef } from 'react'

const MS = 700

/** A number from the student's own work that counts up once when it arrives. */
export function CountUp({
  value,
  suffix = '',
}: {
  value: number
  suffix?: string
}) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const el = ref.current!
    if (!value || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    let frame = 0
    const start = performance.now()
    const tick = (now: number) => {
      const t = Math.min(1, Math.max(0, now - start) / MS)
      el.textContent = Math.round(value * (1 - (1 - t) ** 3)) + suffix
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(frame)
      el.textContent = value + suffix
    }
  }, [value, suffix])
  return <span ref={ref}>{value + suffix}</span>
}
