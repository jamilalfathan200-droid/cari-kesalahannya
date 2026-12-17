import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { NextButton } from '@/components/patterns/NextButton'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import { EmptyState } from '@/components/patterns/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { subjects } from '@/data/subjects'
import { difficultyLabels, itemTypeLabels } from '@/lib/labels'

// Placeholder: shows the chapter's first item. The player arrives in T-07.
export default function Latihan() {
  const { chapterId } = useParams()
  const chapter = chapters.find((c) => c.id === chapterId)
  const subject = subjects.find((s) => s.id === chapter?.subject_id)

  if (!chapter || !subject) {
    return (
      <DetailLayout title="Latihan">
        <EmptyState
          title="Bab tidak ditemukan"
          icon={MagnifyingGlassIcon}
          action={
            <Button asChild variant="outline">
              <Link to="/">Kembali ke Beranda</Link>
            </Button>
          }
        >
          Alamat ini tidak cocok dengan bab mana pun.
        </EmptyState>
      </DetailLayout>
    )
  }

  const list = items
    .filter((i) => i.chapter_id === chapter.id && i.status === 'approved')
    .sort((a, b) => a.difficulty - b.difficulty)
  const first = list[0]

  return (
    <DetailLayout
      title={chapter.title}
      back={`/mapel/${subject.slug}`}
      footer={
        first && (
          <NextButton disabled note="Layar latihan dibuat di T-07.">
            Mulai latihan
          </NextButton>
        )
      }
    >
      <div className="flex items-center gap-3">
        <SubjectIcon color={subject.color} icon={subject.icon} />
        <div>
          <p className="font-semibold">{subject.name}</p>
          <p className="text-muted-foreground text-sm">
            Kelas {chapter.grade} · {list.length} soal
          </p>
        </div>
      </div>
      {first ? (
        <section aria-labelledby="pratinjau" className="mt-6">
          <h2 id="pratinjau" className="text-lg font-semibold">
            Soal pertama
          </h2>
          <p className="mt-2">{first.prompt}</p>
          <div className="mt-3 flex flex-wrap gap-1.5">
            <Badge variant="muted">{itemTypeLabels[first.item_type]}</Badge>
            <Badge variant="muted">{difficultyLabels[first.difficulty]}</Badge>
          </div>
        </section>
      ) : (
        <EmptyState title="Belum ada soal di bab ini">
          Soal untuk bab ini sedang disiapkan. Coba bab lain dulu.
        </EmptyState>
      )}
    </DetailLayout>
  )
}
