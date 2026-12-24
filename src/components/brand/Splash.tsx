import { SpeakerHighIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { play } from '@/lib/sound'

const KEY = 'carikes.splash'
const PLAY_MS = 3000
const LEAVE_MS = 460
/** Where the chime starts in intro.mp3: the moment the dot lands. */
const CHIME_S = 1.05

/** Only on the two front doors, once per visit, and never for people who asked for less motion. */
function shouldPlay() {
  return (
    ['/', '/masuk'].includes(location.pathname) &&
    !sessionStorage.getItem(KEY) &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

const at = (ms: number) => ({ animationDelay: `${ms}ms` })

/** Opening screen: light draws the logo ring, the dot lands, the name rises, then the page opens through the ring. A tap or key skips it. */
export function Splash() {
  const [stage, setStage] = useState<'play' | 'leave' | 'gone'>(() =>
    shouldPlay() ? 'play' : 'gone',
  )
  const [muted, setMuted] = useState(false)
  // Goes up when the opening starts over, now with sound.
  const [run, setRun] = useState(0)

  useEffect(() => {
    if (stage !== 'play') return
    let on = true
    void play('intro').then((ok) => on && setMuted(!ok))
    return () => {
      on = false
    }
  }, [stage, run])

  useEffect(() => {
    const html = document.documentElement
    if (stage === 'gone') {
      delete html.dataset.splash
      return
    }
    sessionStorage.setItem(KEY, '1')
    if (stage === 'play') html.dataset.splash = ''
    // The page underneath starts moving while the logo flies past.
    else delete html.dataset.splash
    const next = () => setStage(stage === 'play' ? 'leave' : 'gone')
    const timer = setTimeout(next, stage === 'play' ? PLAY_MS : LEAVE_MS)
    if (stage === 'play') addEventListener('keydown', next)
    return () => {
      clearTimeout(timer)
      removeEventListener('keydown', next)
    }
  }, [stage, run])

  if (stage === 'gone') return null
  return (
    <div
      // The sign-in page repeats all of this as real text.
      aria-hidden="true"
      key={run}
      onClick={() => {
        if (stage !== 'play') return
        if (muted) void play('intro', CHIME_S)
        setStage('leave')
      }}
      className={`bg-ink bg-kotak text-ink-foreground fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden px-8 text-center ${stage === 'leave' ? 'splash-leave' : ''}`}
    >
      <Marks />
      <svg viewBox="8 8 48 48" className="splash-logo size-32">
        <g fill="none" strokeWidth="9" strokeLinecap="round">
          <path
            className="splash-ring"
            pathLength={1}
            stroke="var(--ink-foreground)"
            d="M43.3 20.7A16 16 0 1 0 43.3 43.3"
          />
          <path
            className="splash-light"
            pathLength={1}
            stroke="var(--marker)"
            d="M43.3 20.7A16 16 0 1 0 43.3 43.3"
          />
        </g>
        <circle
          className="splash-pop"
          style={at(1050)}
          cx="47.5"
          cy="32"
          r="5"
          fill="var(--pen)"
        />
      </svg>
      <p className="font-display mt-5 text-6xl leading-tight font-extrabold">
        {[...'carikes'].map((c, i) => (
          <span
            key={i}
            className="splash-letter inline-block"
            style={at(1100 + i * 45)}
          >
            {c}
          </span>
        ))}
      </p>
      <p
        className="splash-pop bg-marker text-marker-foreground mt-2 -rotate-2 rounded-md px-3 py-1 font-semibold"
        style={at(1500)}
      >
        Cari Kesalahannya
      </p>
      <p
        className="splash-letter text-ink-foreground/80 mt-5 max-w-72 text-balance"
        style={at(1700)}
      >
        Latihan menemukan dan memperbaiki langkah yang salah, untuk SMP dan SMA.
      </p>
      {muted && (
        <button
          type="button"
          tabIndex={-1}
          onClick={(e) => {
            e.stopPropagation()
            setRun(run + 1)
          }}
          className="bg-ink-foreground/15 absolute bottom-[max(1.5rem,env(safe-area-inset-bottom))] flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-semibold"
        >
          <SpeakerHighIcon className="size-5" />
          Putar dengan suara
        </button>
      )}
    </div>
  )
}

const marks = [
  { text: '2x + 5 = 13', x: '6%', y: '12%', turn: -8, ms: 500 },
  { text: 'H₂O', x: '74%', y: '9%', turn: 10, ms: 620 },
  { text: 'She goes', x: '60%', y: '24%', turn: -5, ms: 740 },
  { text: 'a² + b²', x: '8%', y: '76%', turn: 7, ms: 680 },
  { text: 'F = m × a', x: '58%', y: '82%', turn: -9, ms: 560 },
  { text: 'for i in range(3)', x: '10%', y: '84%', turn: 3, ms: 800 },
]

/** Scraps from the subjects, like notes on squared paper around the logo. */
function Marks() {
  return marks.map((m) => (
    <span
      key={m.text}
      className="absolute"
      style={{ left: m.x, top: m.y, rotate: `${m.turn}deg` }}
    >
      <span
        className="splash-pop text-ink-foreground/45 block text-sm font-medium whitespace-nowrap"
        style={at(m.ms)}
      >
        {m.text}
      </span>
    </span>
  ))
}
