import { ArrowsClockwiseIcon } from '@phosphor-icons/react'
import { useState } from 'react'
import { Link } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Practice } from '@/components/player/Practice'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { useHistory, useItems, type HistoryAttempt } from '@/lib/queries'
import {
  dueReviews,
  nextReviewLabel,
  REVIEW_SIZE,
  reviewPlan,
} from '@/lib/review'

const title = 'Ulangan Pintar'

/** PRD F-12: the questions that are due today, up to 10 in one sitting. */
export default function Ulangan() {
  const history = useHistory()
  if (history.state !== 'ready') {
    return (
      <DetailLayout title={title}>
        {history.state === 'loading' ? (
          <LoadingState />
        ) : (
          <LoadFailed
            title="Ulangan belum bisa dimuat"
            onRetry={history.retry}
          />
        )}
      </DetailLayout>
    )
  }
  return <Today attempts={history.data} />
}

function Today({ attempts }: { attempts: HistoryAttempt[] }) {
  // Frozen: every saved answer changes what is due, which must not end the run.
  const [plan] = useState(() => reviewPlan(attempts))
  const [ids] = useState(() =>
    dueReviews(plan)
      .slice(0, REVIEW_SIZE)
      .map((c) => c.item_id),
  )
  const items = useItems(ids)

  if (ids.length > 0 && items.state !== 'ready') {
    return (
      <DetailLayout title={title}>
        {items.state === 'loading' ? (
          <LoadingState />
        ) : (
          <LoadFailed title="Soal belum bisa dimuat" onRetry={items.retry} />
        )}
      </DetailLayout>
    )
  }

  if (items.state !== 'ready' || items.data.length === 0) {
    const next = nextReviewLabel(plan)
    return (
      <DetailLayout title={title}>
        <EmptyState
          title="Tidak ada ulangan hari ini"
          icon={ArrowsClockwiseIcon}
          action={
            <Button asChild variant="outline">
              <Link to="/">Pilih mapel di Beranda</Link>
            </Button>
          }
        >
          {next && next !== 'hari ini'
            ? `Ulangan berikutnya ${next}. `
            : 'Soal latihan yang kamu jawab salah akan muncul lagi di sini. '}
          Soal yang pernah salah diulang setelah 1, 3, 7, dan 14 hari supaya
          kamu tidak lupa.
        </EmptyState>
      </DetailLayout>
    )
  }

  return (
    <Practice
      title={title}
      back="/"
      backLabel="Kembali ke Beranda"
      name="ulangan"
      list={items.data}
    />
  )
}
