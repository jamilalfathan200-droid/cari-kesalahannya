import { inView } from 'motion'
import { animate } from 'motion/mini'
import { useLayoutEffect, useRef, type ComponentProps } from 'react'

/** Content that slides up softly the first time it is on screen (DESIGN.md "Motion"). Plain content under reduced motion. */
export function Reveal({
  as = 'div',
  ...props
}: ComponentProps<'div'> & { as?: 'div' | 'li' }) {
  const ref = useRef<HTMLElement>(null)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    // Hidden from here, not in the markup: without this script it just shows.
    el.style.opacity = '0'
    const stop = inView(el, () => {
      animate(
        el,
        { opacity: [0, 1], transform: ['translateY(12px)', 'none'] },
        { duration: 0.25, ease: 'easeOut' },
      )
    })
    return () => {
      stop()
      el.style.opacity = ''
    }
  }, [])
  const Tag = as as 'div'
  return <Tag ref={ref as React.RefObject<HTMLDivElement>} {...props} />
}
