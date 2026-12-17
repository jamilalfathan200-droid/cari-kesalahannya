import { ListChecksIcon, MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Practice } from '@/components/player/Practice'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { mistakeTypes } from '@/data/mistake-types'
import { subjects } from '@/data/subjects'
import { useMistakeItems } from '@/lib/queries'
import { useProfile } from '@/lib/session'

const toBeranda = (
  <Button asChild variant="outline">
    <Link to="/">Kembali ke Beranda</Link>
  </Button>
)

/** PRD F-07 "Latih ini": up to 5 approved items of one mistake type for the student's level, easy first. */
export default function LatihJenis() {
  const { mistakeTypeId } = useParams()
  const profile = useProfile()
  const mistake = mistakeTypes.find((m) => m.id === mistakeTypeId)
  const subject = subjects.find((s) => s.id === mistake?.subject_id)
  const items = useMistakeItems(mistake?.id ?? '', profile.level)

  if (!mistake || !subject) {
    return (
      <DetailLayout title="Latih ini">
        <EmptyState
          title="Jenis kesalahan tidak ditemukan"
          icon={MagnifyingGlassIcon}
          action={toBeranda}
        >
          Alamat ini tidak cocok dengan jenis kesalahan mana pun.
        </EmptyState>
      </DetailLayout>
    )
  }

  if (items.state !== 'ready') {
    return (
      <DetailLayout title={mistake.label_id}>
        {items.state === 'loading' ? (
          <LoadingState />
        ) : (
          <LoadFailed title="Soal belum bisa dimuat" onRetry={items.retry} />
        )}
      </DetailLayout>
    )
  }

  const list = items.data
  if (list.length === 0) {
    return (
      <DetailLayout title={mistake.label_id}>
        <EmptyState
          title="Soalnya belum ada"
          icon={ListChecksIcon}
          action={toBeranda}
        >
          Soal {subject.name} {profile.level} untuk kesalahan ini sedang
          disiapkan. Sambil menunggu, coba latihan per bab dulu.
        </EmptyState>
      </DetailLayout>
    )
  }

  return (
    <Practice
      key={mistake.id}
      title={mistake.label_id}
      back="/"
      backLabel="Kembali ke Beranda"
      name="latihan"
      list={list}
      subject={subject}
    />
  )
}
