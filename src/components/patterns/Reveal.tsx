import sal from 'sal.js'
import { useEffect, useRef, useState, type ComponentProps } from 'react'
import { cn } from '@/lib/utils'

type Effect =
  'fade' | 'slide-up' | 'slide-left' | 'slide-right' | 'zoom-in' | 'flip-up'

const still = matchMedia('(prefers-reduced-motion: reduce)').matches

// One Sal for the whole app; `update` makes it notice elements React added.
let instance: ReturnType<typeof sal> | undefined
function watch() {
  // A disabled Sal has no observer, and `update` would throw on it.
  if (instance) return still ? undefined : instance.update()
  // Sal's default threshold, half the element, never fires for one taller than two screens.
  instance = sal({ root: null, threshold: 0.1, disabled: still })
}

/** Content that animates in once when it is scrolled into view, with Sal (.claude/skills/sal-animasi). */
export function Reveal({
  as = 'div',
  effect = 'slide-up',
  delay = 0,
  className,
  ...props
}: ComponentProps<'div'> & {
  as?: 'div' | 'li'
  effect?: Effect
  /** Steps of 50 up to 1000 (Sal's CSS has no others). */
  delay?: number
}) {
  const Tag = as as 'div' // same props either way; keeps the ref type simple
  const ref = useRef<HTMLDivElement>(null)
  const [shown, setShown] = useState(false)
  useEffect(() => {
    const el = ref.current!
    // Sal adds its class to the DOM only; React would drop it on the next className change.
    const show = (e: Event) => e.target === el && setShown(true)
    el.addEventListener('sal:in', show)
    watch()
    return () => el.removeEventListener('sal:in', show)
  }, [])
  return (
    <Tag
      ref={ref}
      data-sal={effect}
      data-sal-duration="400"
      data-sal-delay={delay || undefined}
      data-sal-easing="ease-out-back"
      className={cn(className, shown && 'sal-animate')}
      {...props}
    />
  )
}
