import { MathOperationsIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { slide } from '@/lib/slide'
import type { SubjectTile as Tile } from '@/lib/visibility'
import { subjectIcons } from './subject-icons'
import { SubjectIcon } from './SubjectIcon'

/** Beranda subject tile, filled with the subject's color. A subject with no chapter in the student's grade is plain text, not a link (TECH-PLAN §2.1). */
export function SubjectTile({ tile }: { tile: Tile }) {
  const count = tile.chapters.length
  const ready = tile.chapters.filter((c) => c.approvedCount > 0).length
  if (!count) {
    return (
      <div className="bg-muted h-full rounded-[20px] p-4">
        <SubjectIcon color={tile.color} icon={tile.icon} />
        <span className="mt-3 block leading-snug font-semibold">
          {tile.name}
        </span>
        <span className="text-muted-foreground mt-0.5 block text-sm">
          Soal sedang disiapkan.
        </span>
      </div>
    )
  }
  const Glyph = subjectIcons[tile.icon] ?? MathOperationsIcon
  return (
    <Link
      to={`/mapel/${tile.key}`}
      viewTransition
      onClick={() => slide(1)}
      style={{ backgroundColor: `var(--${tile.color})` }}
      className="group text-primary-foreground focus-visible:ring-ring focus-visible:ring-offset-background relative flex h-full min-h-40 flex-col justify-end overflow-hidden rounded-[20px] p-4 transition outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-[0.95]"
    >
      {/* Darker than the tile: text that crosses it gains contrast. */}
      <Glyph
        aria-hidden="true"
        weight="fill"
        className="text-ink absolute -top-3 -right-3 size-24 rotate-12 opacity-25 transition-transform duration-300 group-active:scale-110 group-active:rotate-0"
      />
      <span className="font-display relative block text-xl leading-snug font-bold">
        {tile.name}
      </span>
      <span className="relative mt-0.5 block text-sm">{count} bab</span>
      <span className="relative block text-sm">
        {ready ? `${ready} siap dilatih` : 'Soal sedang disiapkan'}
      </span>
    </Link>
  )
}
