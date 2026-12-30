import { FlameIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { DAILY_TARGET, doneToday, streaks } from '@/lib/habits'
import { mascotLines } from '@/lib/mascot'
import { Mascot } from './Mascot'
import type { HistoryAttempt } from '@/lib/queries'
import { dueReviews, nextReviewLabel, reviewPlan } from '@/lib/review'

/** Beranda: today's target, the study streak and the questions due for review (PRD F-12, F-14). */
export function TodayCard({
  attempts,
  nickname,
}: {
  attempts: HistoryAttempt[]
  nickname: string
}) {
  const done = doneToday(attempts)
  const { current } = streaks(attempts)
  const plan = reviewPlan(attempts)
  const due = dueReviews(plan).length
  const next = nextReviewLabel(plan)

  return (
    <section
      aria-labelledby="hari-ini"
      className="bg-marker text-marker-foreground mt-4 rounded-[20px] border p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <h2 id="hari-ini" className="text-lg leading-snug font-semibold">
          Target hari ini
        </h2>
        {current > 0 && (
          <p className="flex shrink-0 items-center gap-1 text-sm font-semibold">
            <FlameIcon aria-hidden="true" weight="fill" className="size-5" />
            {current} hari beruntun
          </p>
        )}
      </div>
      <Mascot
        lines={mascotLines({
          nickname,
          done,
          target: DAILY_TARGET,
          due,
          streak: current,
        })}
      />
      <Progress
        aria-hidden="true"
        value={Math.min(done / DAILY_TARGET, 1) * 100}
        className="mt-3"
      />
      <p className="text-muted-foreground mt-1.5 text-sm">
        {done >= DAILY_TARGET
          ? `Tercapai! ${done} soal sudah kamu kerjakan hari ini.`
          : `${done} dari ${DAILY_TARGET} soal`}
      </p>
      {plan.length > 0 && (
        <div className="mt-4 flex items-center gap-3 border-t pt-4">
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Ulangan Pintar</p>
            <p className="text-muted-foreground text-sm">
              {due > 0
                ? `${due} soal yang pernah salah perlu diulang.`
                : `Sudah beres. Ulangan berikutnya ${next}.`}
            </p>
          </div>
          {due > 0 && (
            <Button asChild size="sm">
              <Link to="/ulangan">Ulang soal</Link>
            </Button>
          )}
        </div>
      )}
    </section>
  )
}
