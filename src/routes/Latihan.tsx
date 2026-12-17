import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Practice } from '@/components/player/Practice'
import { EmptyState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { chapters } from '@/data/chapters'
import { items } from '@/data/items'
import { subjects } from '@/data/subjects'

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

  // SMP disciplines live inside the IPA / IPS tile (TECH-PLAN 2.1).
  const tileKey =
    chapter.level === 'SMP' && subject.smp_group
      ? subject.smp_group.toLowerCase()
      : subject.slug
  const back = `/mapel/${tileKey}`
  const list = items
    .filter((i) => i.chapter_id === chapter.id && i.status === 'approved')
    .sort((a, b) => a.difficulty - b.difficulty)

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
