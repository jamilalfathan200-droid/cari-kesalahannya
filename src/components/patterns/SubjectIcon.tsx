import {
  AtomIcon,
  CodeIcon,
  CoinsIcon,
  DnaIcon,
  FlaskIcon,
  GlobeHemisphereEastIcon,
  MapTrifoldIcon,
  MathOperationsIcon,
  MicroscopeIcon,
  TextAaIcon,
  TranslateIcon,
  UsersThreeIcon,
  type Icon,
} from '@phosphor-icons/react'
import { cn } from '@/lib/utils'

const icons: Record<string, Icon> = {
  math: MathOperationsIcon,
  atom: AtomIcon,
  flask: FlaskIcon,
  dna: DnaIcon,
  coins: CoinsIcon,
  globe: GlobeHemisphereEastIcon,
  users: UsersThreeIcon,
  text: TextAaIcon,
  translate: TranslateIcon,
  code: CodeIcon,
  microscope: MicroscopeIcon,
  map: MapTrifoldIcon,
}

type SubjectIconProps = {
  /** Subject color token, e.g. "subject-matematika". */
  color: string
  icon: string
  className?: string
}

/** Small colored chip that helps spot a subject. Always place it next to the subject name. */
export function SubjectIcon({ color, icon, className }: SubjectIconProps) {
  const Glyph = icons[icon] ?? MathOperationsIcon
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
