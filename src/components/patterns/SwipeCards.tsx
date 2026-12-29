import type { Icon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { slide } from '@/lib/slide'

type SwipeCard = {
  to: string
  title: string
  text: string
  icon: Icon
  tone: 'primary' | 'ink' | 'marker' | 'pen'
}

// The big glyph always moves away from the text color, so text over it stays readable.
const tones = {
  primary: { card: 'bg-primary text-primary-foreground', glyph: 'text-ink/25' },
  ink: { card: 'bg-ink text-ink-foreground', glyph: 'text-primary' },
  marker: { card: 'bg-marker text-marker-foreground', glyph: 'text-card/60' },
  pen: { card: 'bg-pen text-pen-foreground', glyph: 'text-card/30' },
}

/** A row of big cards the student swipes; each one is a link. The next card peeks in to show there is more. */
export function SwipeCards({ cards }: { cards: SwipeCard[] }) {
  return (
    <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 [scrollbar-width:none] gap-3 overflow-x-auto px-5 py-2">
      {cards.map(({ to, title, text, icon: Glyph, tone }) => (
        <li key={to} className="swipe-card w-[78%] shrink-0 snap-start">
          <Link
            to={to}
            viewTransition
            onClick={() => slide(1)}
            className={`group focus-visible:ring-ring focus-visible:ring-offset-background relative flex h-full min-h-40 flex-col justify-end overflow-hidden rounded-[20px] p-5 transition outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-[0.97] ${tones[tone].card}`}
          >
            <Glyph
              aria-hidden="true"
              weight="fill"
              className={`absolute -top-4 -right-4 size-32 -rotate-12 transition-transform duration-300 group-active:scale-110 group-active:rotate-0 ${tones[tone].glyph}`}
            />
            <span className="font-display relative block text-2xl leading-tight font-bold">
              {title}
            </span>
            <span className="relative mt-1 block text-sm">{text}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
