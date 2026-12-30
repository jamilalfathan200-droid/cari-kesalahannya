import { CaretRightIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { slide } from '@/lib/slide'
import { subjectTint } from './subject-icons'
import { Badge } from '@/components/ui/badge'

type ListCardProps = {
  /** Leave out for an item that cannot be opened yet: a muted card with no caret. */
  to?: string
  title: string
  subtitle?: string
  /** Usually a <SubjectIcon>. */
  leading?: ReactNode
  /** Short facts from real data, e.g. "Kelas 8", "1 soal". */
  chips?: string[]
  /** A color of its own: the subject token, or coral for summaries. Soft blue without it. */
  tone?: string
  /** Extra content under the chips, e.g. a progress bar. */
  children?: ReactNode
}

/** Colored card that opens a page. The whole card is one link; the caret says so. */
export function ListCard({
  to,
  title,
  subtitle,
  leading,
  chips,
  tone,
  children,
}: ListCardProps) {
  const body = (
    <>
      {leading}
      <div className="min-w-0 flex-1">
        <p className="text-lg leading-snug font-semibold">{title}</p>
        {subtitle && (
          <p className="text-muted-foreground text-sm">{subtitle}</p>
        )}
        {chips && chips.length > 0 && (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {chips.map((c) => (
              <Badge key={c} variant="muted">
                {c}
              </Badge>
            ))}
          </div>
        )}
        {children}
      </div>
    </>
  )
  if (!to) {
    return (
      <div className="bg-muted flex items-center gap-4 rounded-[20px] p-4">
        {body}
      </div>
    )
  }
  return (
    <Link
      to={to}
      viewTransition
      onClick={() => slide(1)}
      style={subjectTint(tone)}
      className={`group ${tone === 'coral' ? 'bg-card-coral' : tone ? 'bg-subject' : 'bg-card'} hover:border-primary/40 focus-visible:ring-ring focus-visible:ring-offset-background flex items-center gap-4 rounded-[20px] border p-4 transition outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-[0.97]`}
    >
      {body}
      <CaretRightIcon
        aria-hidden="true"
        className="text-muted-foreground size-5 shrink-0 transition-transform group-active:translate-x-1"
      />
    </Link>
  )
}
