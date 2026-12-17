import { Link } from 'react-router'
import type { SubjectTile as Tile } from '@/lib/visibility'
import { SubjectIcon } from './SubjectIcon'

/** Beranda subject tile. A subject with no chapter in the student's grade is plain text, not a link (TECH-PLAN §2.1). */
export function SubjectTile({ tile }: { tile: Tile }) {
  const count = tile.chapters.length
  const ready = tile.chapters.filter((c) => c.approvedCount > 0).length
  const body = (
    <>
      <SubjectIcon color={tile.color} icon={tile.icon} />
      <span className="mt-3 block leading-snug font-semibold">{tile.name}</span>
      <span className="text-muted-foreground mt-0.5 block text-sm">
        {count ? `${count} bab` : 'Soal sedang disiapkan.'}
      </span>
      {count > 0 && (
        <span className="text-muted-foreground block text-sm">
          {ready ? `${ready} siap dilatih` : 'Soal sedang disiapkan'}
        </span>
      )}
    </>
  )
  if (!count) {
    return <div className="bg-muted h-full rounded-[20px] p-4">{body}</div>
  }
  return (
    <Link
      to={`/mapel/${tile.key}`}
      className="bg-card hover:border-primary/40 focus-visible:ring-ring focus-visible:ring-offset-background block h-full rounded-[20px] border p-4 transition-colors outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-[0.98]"
    >
      {body}
    </Link>
  )
}
