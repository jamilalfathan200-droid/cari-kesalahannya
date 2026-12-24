import { MathOperationsIcon } from '@phosphor-icons/react'
import { cn } from '@/lib/utils'
import { subjectIcons } from './subject-icons'

type SubjectIconProps = {
  /** Subject color token, e.g. "subject-matematika". */
  color: string
  icon: string
  className?: string
}

/** Small colored chip that helps spot a subject. Always place it next to the subject name. */
export function SubjectIcon({ color, icon, className }: SubjectIconProps) {
  const Glyph = subjectIcons[icon] ?? MathOperationsIcon
  return (
    <span
      aria-hidden="true"
      className={cn(
        'text-primary-foreground grid size-11 shrink-0 place-items-center rounded-full',
        className,
      )}
      style={{ backgroundColor: `var(--${color})` }}
    >
      <Glyph className="size-6" />
    </span>
  )
}
