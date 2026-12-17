import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Practice } from '@/components/player/Practice'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { chapters } from '@/data/chapters'
import { subjects } from '@/data/subjects'
import { useChapterItems, useHistory } from '@/lib/queries'

export default function Latihan() {
  const { chapterId } = useParams()
  const chapter = chapters.find((c) => c.id === chapterId)
  const subject = subjects.find((s) => s.id === chapter?.subject_id)
  const items = useChapterItems(chapterId ?? '')
  const history = useHistory()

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

  // SMP disciplines live inside the IPA / IPS tile (TECH-PLAN 2.1).
  const tileKey =
    chapter.level === 'SMP' && subject.smp_group
      ? subject.smp_group.toLowerCase()
      : subject.slug
  const back = `/mapel/${tileKey}`
  if (items.state !== 'ready' || history.state === 'loading') {
    return (
      <DetailLayout title={chapter.title} back={back}>
        {items.state === 'error' ? (
          <LoadFailed title="Soal belum bisa dimuat" onRetry={items.retry} />
        ) : (
          <LoadingState />
        )}
      </DetailLayout>
    )
  }

  // Unanswered first, each group easy to hard (TECH-PLAN §4). A history that
  // failed to load only loses this ordering.
  const answered = new Set(
    history.state === 'ready' ? history.data.map((a) => a.item_id) : [],
  )
  const list = [...items.data].sort(
    (a, b) => Number(answered.has(a.id)) - Number(answered.has(b.id)),
  )

  if (list.length === 0) {
    return (
      <DetailLayout title={chapter.title} back={back}>
        <EmptyState title="Belum ada soal di bab ini">
          Soal untuk bab ini sedang disiapkan. Coba bab lain dulu.
        </EmptyState>
      </DetailLayout>
    )
  }

  return (
    <Practice
      key={chapter.id}
      title={chapter.title}
      back={back}
      backLabel="Pilih bab lain"
      name="bab"
      list={list}
      subject={subject}
    />
  )
}
