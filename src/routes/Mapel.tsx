import { HourglassMediumIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { ListCard } from '@/components/patterns/ListCard'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import { EmptyState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { subjects } from '@/data/subjects'
import { useProfile } from '@/lib/prototype'
import { doneItemsInChapter } from '@/lib/stats'
import { countApproved, visibleSubjectTiles } from '@/lib/visibility'

const approved = countApproved(items)

const toBeranda = (
  <Button asChild variant="outline">
    <Link to="/">Kembali ke Beranda</Link>
  </Button>
)

export default function Mapel() {
  const { slug } = useParams()
  const profile = useProfile()
  const tile = visibleSubjectTiles(profile, subjects, chapters, approved).find(
    (t) => t.key === slug,
  )

  if (!tile) {
    return (
      <>
        <PageHeader title="Mapel" back="/" />
        <EmptyState
          title="Mapel ini tidak ada di kelasmu"
          icon={MagnifyingGlassIcon}
          action={toBeranda}
        >
          Pilih mapel dari Beranda. Mapel yang tampil mengikuti jenjang, kelas,
          dan mapel pilihanmu.
        </EmptyState>
      </>
    )
  }

  return (
    <>
      <PageHeader title={tile.name} back="/" />
      {tile.chapters.length === 0 ? (
        <EmptyState
          title="Soal sedang disiapkan."
          icon={HourglassMediumIcon}
          action={toBeranda}
        >
          Belum ada bab {tile.name} untuk kelas {profile.grade}. Coba mapel lain
          dulu.
        </EmptyState>
      ) : (
        <ul className="mt-5 space-y-3">
          {tile.chapters.map(({ chapter, subject, approvedCount }) => {
            // IPA/IPS chapters say which discipline they belong to (PRD page list).
            const chips = tile.isGroup ? [subject.name] : undefined
            const leading = (
              <SubjectIcon color={subject.color} icon={subject.icon} />
            )
            const subtitle = `Bab ${chapter.sort_order}`
            if (approvedCount === 0) {
              return (
                <li key={chapter.id}>
                  <ListCard
                    title={chapter.title}
                    subtitle={subtitle}
                    leading={leading}
                    chips={chips}
                  >
                    <p className="text-muted-foreground mt-1.5 text-sm">
                      Soal sedang disiapkan
                    </p>
                  </ListCard>
                </li>
              )
            }
            // shortcut: no attempts are saved before T-21, so progress starts at 0.
            const done = doneItemsInChapter([], chapter.id)
            return (
              <li key={chapter.id}>
                <ListCard
                  to={`/latihan/${chapter.id}`}
                  title={chapter.title}
                  subtitle={subtitle}
                  leading={leading}
                  chips={chips}
                >
                  <Progress
                    aria-hidden="true"
                    value={(done / approvedCount) * 100}
                    className="mt-3"
                  />
                  <p className="text-muted-foreground mt-1.5 text-sm">
                    {done} dari {approvedCount} soal
                  </p>
                </ListCard>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}
