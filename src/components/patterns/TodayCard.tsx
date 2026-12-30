import { CheckFatIcon, CoatHangerIcon, FlameIcon } from '@phosphor-icons/react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { DAILY_TARGET, doneToday, streaks } from '@/lib/habits'
import { mascotLines } from '@/lib/mascot'
import { Mascot } from './Mascot'
import { Reveal } from './Reveal'
import type { HistoryAttempt } from '@/lib/queries'
import { dueReviews, nextReviewLabel, reviewPlan } from '@/lib/review'

/** Stamps are never quite straight. */
const tilt = [-9, 6, -4, 10, -7]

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
      <ul aria-hidden="true" className="mt-4 flex justify-between gap-2">
        {Array.from({ length: DAILY_TARGET }, (_, i) =>
          i < done ? (
            <Reveal as="li" key={i} effect="fade">
              <span
                className="stamp bg-ink text-marker grid size-11 place-items-center rounded-full"
                style={{
                  rotate: `${tilt[i]}deg`,
                  animationDelay: `${150 + i * 130}ms`,
                }}
              >
                <CheckFatIcon weight="fill" className="size-6" />
              </span>
            </Reveal>
          ) : (
            <li
              key={i}
              className="border-ink/50 grid size-11 place-items-center rounded-full border-2 border-dashed font-semibold"
            >
              {i + 1}
            </li>
          ),
        )}
      </ul>
      <div className="mt-1.5 flex min-h-11 items-center justify-between gap-3 text-sm">
        <p className="text-muted-foreground">
          {done >= DAILY_TARGET
            ? `Tercapai! ${done} soal hari ini.`
            : `${done} dari ${DAILY_TARGET} soal`}
        </p>
        <Link
          to="/dandani"
          className="focus-visible:ring-ring inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-md font-semibold underline underline-offset-4 outline-none focus-visible:ring-[3px]"
        >
          <CoatHangerIcon aria-hidden="true" className="size-5" />
          Dandani si C
        </Link>
      </div>
      {plan.length > 0 && (
        <div className="mt-2.5 flex items-center gap-3 border-t pt-4">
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
