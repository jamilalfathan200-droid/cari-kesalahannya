import {
  BookOpenTextIcon,
  HourglassMediumIcon,
  MagnifyingGlassIcon,
} from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { Reveal } from '@/components/patterns/Reveal'
import { ListCard } from '@/components/patterns/ListCard'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { chapters } from '@/data/chapters'
import { subjects } from '@/data/subjects'
import { useApprovedCounts, useHistory } from '@/lib/queries'
import { useProfile } from '@/lib/session'
import { doneItemsInChapter } from '@/lib/stats'
import { visibleSubjectTiles } from '@/lib/visibility'
import type { Chapter } from '@/types/domain'

const toBeranda = (
  <Button asChild variant="outline">
    <Link to="/">Kembali ke Beranda</Link>
  </Button>
)

function SummaryLink({ chapter }: { chapter: Chapter }) {
  return (
    <Link
      to={`/materi/${chapter.id}`}
      aria-label={`Baca rangkuman: ${chapter.title}`}
      className="text-primary focus-visible:ring-ring ml-4 inline-flex min-h-11 items-center gap-2 rounded-md font-medium outline-none focus-visible:ring-[3px]"
    >
      <BookOpenTextIcon aria-hidden="true" className="size-5" />
      Baca rangkuman
    </Link>
  )
}

export default function Mapel() {
  const { slug } = useParams()
  const profile = useProfile()
  const counts = useApprovedCounts()
  const history = useHistory()

  if (counts.state !== 'ready') {
    return (
      <>
        <PageHeader title="Mapel" back="/" />
        {counts.state === 'loading' ? (
          <LoadingState />
        ) : (
          <LoadFailed title="Bab belum bisa dimuat" onRetry={counts.retry} />
        )}
      </>
    )
  }
  // Progress waits for the history quietly; the chapters show right away.
  const attempts = history.state === 'ready' ? history.data : []
  const tile = visibleSubjectTiles(
    profile,
    subjects,
    chapters,
    counts.data,
  ).find((t) => t.key === slug)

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
                <Reveal as="li" key={chapter.id}>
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
                  <SummaryLink chapter={chapter} />
                </Reveal>
              )
            }
            const done = Math.min(
              doneItemsInChapter(attempts, chapter.id),
              approvedCount,
            )
            return (
              <Reveal as="li" key={chapter.id}>
                <ListCard
                  to={`/latihan/${chapter.id}`}
                  title={chapter.title}
                  subtitle={subtitle}
                  leading={leading}
                  chips={chips}
                  tone={subject.color}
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
                <SummaryLink chapter={chapter} />
              </Reveal>
            )
          })}
        </ul>
      )}
    </>
  )
}
