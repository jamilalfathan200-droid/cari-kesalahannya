import type { Icon } from '@phosphor-icons/react'
import { Link } from 'react-router'

type BannerProps = {
  to: string
  title: string
  text: string
  icon: Icon
}

/** DESIGN.md banner: primary-soft card, full white text only (80% white fails on it). */
export function Banner({ to, title, text, icon: Glyph }: BannerProps) {
  return (
    <Link
      to={to}
      className="bg-primary-soft text-primary-foreground focus-visible:ring-ring focus-visible:ring-offset-background flex items-center gap-4 rounded-[20px] p-5 outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-[0.99]"
    >
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">{title}</span>
        <span className="mt-0.5 block text-sm">{text}</span>
      </span>
      <span
        aria-hidden="true"
        className="bg-primary-foreground/15 grid size-12 shrink-0 place-items-center rounded-full"
      >
        <Glyph className="size-6" />
      </span>
    </Link>
  )
}
