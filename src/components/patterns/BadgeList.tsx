import { CheckCircleIcon } from '@phosphor-icons/react'
import { badges } from '@/lib/habits'
import { cn } from '@/lib/utils'
import type { Attempt } from '@/types/domain'
import { badgeIcons } from './badge-icons'

/** Profil: "Detektif" badges, earned or with the progress so far (PRD F-14). */
export function BadgeList({ attempts }: { attempts: Attempt[] }) {
  return (
    <ul className="mt-3 grid grid-cols-2 gap-2.5">
      {badges(attempts).map((b) => {
        const Glyph = badgeIcons[b.kind]
        return (
          <li
            key={b.id}
            className={cn(
              'flex flex-col rounded-[20px] p-4',
              b.earned ? 'bg-card border' : 'bg-muted',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid size-11 place-items-center rounded-full',
                b.earned
                  ? 'bg-marker text-marker-foreground'
                  : 'bg-field text-muted-foreground',
              )}
            >
              <Glyph
                className="size-6"
                weight={b.earned ? 'fill' : 'regular'}
              />
            </span>
            <p className="mt-2 leading-snug font-semibold">{b.name}</p>
            <p className="text-muted-foreground text-sm">{b.goal}</p>
            <p className="mt-auto pt-2 text-sm font-medium">
              {b.earned ? (
                <span className="text-success flex items-center gap-1">
                  <CheckCircleIcon
                    aria-hidden="true"
                    weight="fill"
                    className="size-4"
                  />
                  Didapat
                </span>
              ) : (
                `${b.value} dari ${b.target}`
              )}
            </p>
          </li>
        )
      })}
    </ul>
  )
}
