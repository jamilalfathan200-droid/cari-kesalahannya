import type { ReactNode } from 'react'

// "Coretan teliti": the marks a careful reader leaves on a page (docs/brand/coretan-teliti.md,
// DESIGN.md "Hiasan"). Decoration only: aria-hidden, never on top of text, no motion.

const svg = {
  'aria-hidden': true,
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  className: 'pointer-events-none absolute',
} as const

/** A hand-drawn loop around a 48px icon circle (empty states). */
export function CoretanLoop({ children }: { children: ReactNode }) {
  return (
    <span className="relative grid size-12 place-items-center">
      <svg
        {...svg}
        viewBox="0 0 80 80"
        strokeWidth={2}
        className={`${svg.className} text-primary/30 -inset-4 size-20`}
      >
        <path d="M65.2 19.8 L69 23.7 L72.2 28 L74.6 32.9 L75.9 38.2 L75.9 43.7 L74.4 49.1 L71.5 54.1 L67.6 58.4 L62.9 61.9 L57.9 64.6 L52.6 66.7 L47.2 68.3 L41.6 69.5 L35.8 70 L29.8 69.7 L24 68.4 L18.6 66 L14 62.4 L10.6 58 L8.3 53.1 L7.2 47.9 L7.1 42.8 L7.7 37.8 L8.9 32.9 L10.6 28.1 L13 23.5 L16.2 19 L20.3 15.1 L25.3 12 L31 10 L37 9.2 L42.9 9.7 L48.5 11.2 L53.6 13.4 L58.1 16.1 L62.3 19.2 L66 22.7 L69.4 26.6 L72.1 31 L73.9 35.9" />
      </svg>
      {children}
    </span>
  )
}

/** Three small ticks beside a 48px icon circle (end screens: a run is done). */
export function CoretanCheer({ children }: { children: ReactNode }) {
  return (
    <span className="relative grid size-12 place-items-center">
      <svg
        {...svg}
        viewBox="0 0 128 80"
        strokeWidth={2.5}
        className={`${svg.className} text-primary/40 -top-4 -left-10 h-20 w-32`}
      >
        <path d="M5.9 46.9 L8.3 48 L10.7 49.1 L13.1 50.3 L15.5 51.4 L16.2 47.2 L17.2 43.1 L18.4 39.1 L19.9 35.2 L21.6 31.4 L23.6 27.7" />
        <path d="M94.3 27.7 L96.1 30.1 L98 32.5 L99.9 34.8 L101.7 37.2 L104.6 33.3 L107.7 29.7 L110.9 26.3 L114.4 23.1 L118.2 20.1 L122.1 17.4" />
        <path d="M93 62.2 L94.4 63.3 L95.7 64.4 L97.1 65.6 L98.5 66.7 L99.6 64.1 L100.9 61.6 L102.4 59.3 L104 57 L105.7 54.8 L107.6 52.7" />
      </svg>
      {children}
    </span>
  )
}

/** A hand-drawn stroke under a word, like a reader marking what to look at. */
export function CoretanUnderline({ children }: { children: ReactNode }) {
  return (
    <span className="relative inline-block">
      {children}
      <svg
        {...svg}
        viewBox="0 0 120 12"
        preserveAspectRatio="none"
        strokeWidth={3}
        className={`${svg.className} text-primary/40 -bottom-2 left-0 h-2.5 w-full`}
      >
        <path vectorEffect="non-scaling-stroke" d="M3 8 C 30 3, 62 10, 117 4" />
      </svg>
    </span>
  )
}
