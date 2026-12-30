import {
  ArrowCounterClockwiseIcon,
  CaretDownIcon,
  CheckCircleIcon,
  MinusCircleIcon,
  XCircleIcon,
} from '@phosphor-icons/react'
import { useEffect } from 'react'
import { Link } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { NextButton } from '@/components/patterns/NextButton'
import { MathText } from '@/components/player/MathText'
import { UnsavedNote } from '@/components/player/UnsavedNote'
import { useSaveAttempts } from '@/components/player/useSaveAttempts'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { chapters } from '@/data/chapters'
import { gradeExam, isRight, PASS, type Exam } from '@/lib/exam'
import { cn } from '@/lib/utils'
import type { Item } from '@/types/domain'

// One save per exam, also when React runs the effect twice.
const savedKey = (exam: Exam) => `carikes.ujian.simpan.${exam.startedAt}`

function firstTime(key: string) {
  try {
    if (sessionStorage.getItem(key)) return false
    sessionStorage.setItem(key, '1')
  } catch {
    // Storage blocked: a reload also loses the exam, so it cannot save twice.
  }
  return true
}

export function ExamResult({
  exam,
  items,
  onAgain,
}: {
  exam: Exam
  items: Item[]
  onAgain: () => void
}) {
  const grade = gradeExam(items, exam.answers)
  const saving = useSaveAttempts()
  const { save } = saving

  useEffect(() => {
    if (!firstTime(savedKey(exam))) return
    // Unanswered questions were not done, so they stay out of the history.
    save(
      items
        .filter((i) => exam.answers[i.id] !== undefined)
        .map((i) => {
          const right = isRight(i, exam.answers[i.id])
          return {
            item_id: i.id,
            subject_id: chapters.find((c) => c.id === i.chapter_id)!.subject_id,
            chapter_id: i.chapter_id,
            mistake_type_id: i.mistake_type_id,
            found_mistake: right,
            wrong_taps: right ? 0 : 1,
            fix_correct: right,
            final_correct: null,
          }
        }),
    )
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per exam
  }, [])

  const minutes = Math.max(
    1,
    Math.round((exam.finishedAt! - exam.startedAt) / 60_000),
  )
  const weak = grade.chapters.filter((c) => c.right / c.total < PASS)
  const strong = grade.chapters.filter((c) => c.right / c.total >= PASS)

  return (
    <DetailLayout title="Hasil simulasi" reserveFooter>
      <div className="text-center">
        <p className="text-muted-foreground">Nilaimu untuk {exam.title}</p>
        <p className="font-display text-6xl leading-tight font-bold">
          {grade.score}
        </p>
        <p className="mt-1">
          {grade.right} dari {grade.total} soal benar dalam {minutes} menit.
        </p>
      </div>
      <UnsavedNote saving={saving} />

      {weak.length > 0 && (
        <section aria-labelledby="perlu-dilatih" className="mt-7">
          <h2 id="perlu-dilatih" className="text-lg font-semibold">
            Bab yang perlu dilatih
          </h2>
          <ChapterScores list={weak} withLinks />
        </section>
      )}
      {strong.length > 0 && (
        <section aria-labelledby="sudah-kuat" className="mt-7">
          <h2 id="sudah-kuat" className="text-lg font-semibold">
            Bab yang sudah kuat
          </h2>
          <ChapterScores list={strong} />
        </section>
      )}

      <section aria-labelledby="pembahasan" className="mt-7">
        <h2 id="pembahasan" className="text-lg font-semibold">
          Pembahasan
        </h2>
        <ol className="mt-3 flex flex-col gap-2.5">
          {items.map((item, n) => (
            <Explained key={item.id} item={item} n={n + 1} exam={exam} />
          ))}
        </ol>
      </section>

      <Button variant="outline" className="mt-6 w-full" onClick={onAgain}>
        <ArrowCounterClockwiseIcon aria-hidden="true" />
        Buat simulasi baru
      </Button>
      <NextButton to="/">Kembali ke Beranda</NextButton>
    </DetailLayout>
  )
}

function ChapterScores({
  list,
  withLinks,
}: {
  list: ReturnType<typeof gradeExam>['chapters']
  withLinks?: boolean
}) {
  return (
    <ul className="mt-3 flex flex-col gap-2.5">
      {list.map((c) => {
        const chapter = chapters.find((x) => x.id === c.chapter_id)
        return (
          <li key={c.chapter_id} className="bg-card rounded-[20px] border p-4">
            <p className="leading-snug font-semibold">{chapter?.title}</p>
            <Progress
              aria-hidden="true"
              value={(c.right / c.total) * 100}
              className="mt-2"
            />
            <p className="text-muted-foreground mt-1.5 text-sm">
              {c.right} dari {c.total} benar
            </p>
            {withLinks && (
              <div className="mt-3 flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <Link to={`/materi/${c.chapter_id}`}>
                    Baca rangkuman
                    <span className="sr-only">: {chapter?.title}</span>
                  </Link>
                </Button>
                <Button asChild size="sm">
                  <Link to={`/latihan/${c.chapter_id}`}>
                    Latih bab
                    <span className="sr-only">: {chapter?.title}</span>
                  </Link>
                </Button>
              </div>
            )}
          </li>
        )
      })}
    </ul>
  )
}

const marks = {
  right: { icon: CheckCircleIcon, tone: 'text-success', word: 'Benar' },
  wrong: { icon: XCircleIcon, tone: 'text-destructive', word: 'Belum tepat' },
  empty: {
    icon: MinusCircleIcon,
    tone: 'text-muted-foreground',
    word: 'Tidak dijawab',
  },
}

function Explained({ item, n, exam }: { item: Item; n: number; exam: Exam }) {
  const answer = exam.answers[item.id]
  const mark =
    marks[
      answer === undefined ? 'empty' : isRight(item, answer) ? 'right' : 'wrong'
    ]
  const mono = item.item_type === 'code_error'
  const show = (text: string) => (mono ? text : <MathText text={text} />)
  const wrongPart =
    item.wrong_index === null ? '' : item.segments[item.wrong_index]
  const yours =
    typeof answer === 'number'
      ? item.segments[answer]
      : typeof answer === 'string'
        ? answer
        : null
  const fact = (label: string, text: string) => (
    <p>
      <span className="text-muted-foreground">{label}: </span>
      <span className={cn('font-semibold', mono && 'font-mono')}>
        {show(text)}
      </span>
    </p>
  )
  return (
    <li>
      <details className="group bg-card rounded-[20px] border px-4">
        <summary className="focus-visible:ring-ring flex min-h-12 cursor-pointer items-center gap-2.5 rounded-md outline-none focus-visible:ring-[3px]">
          <mark.icon
            aria-hidden="true"
            weight="fill"
            className={cn('size-5 shrink-0', mark.tone)}
          />
          <span className="font-semibold">Soal {n}</span>
          <span className="text-muted-foreground ml-auto text-sm">
            {mark.word}
          </span>
          <CaretDownIcon
            aria-hidden="true"
            className="text-muted-foreground size-5 shrink-0 transition-transform group-open:rotate-180"
          />
        </summary>
        <div className="flex flex-col gap-3 pb-4 break-words">
          {item.prompt.split('\n').map((line, i) => (
            <p key={i}>
              <MathText text={line} />
            </p>
          ))}
          {item.item_type === 'order_error' ? (
            <div>
              <p className="text-muted-foreground">Urutan yang benar:</p>
              <ol className="mt-1 list-decimal pl-5">
                {item.correct_order?.map((i) => (
                  <li key={i}>{show(item.segments[i])}</li>
                ))}
              </ol>
            </div>
          ) : (
            <>
              {yours !== null &&
                yours !== undefined &&
                fact('Pilihanmu', yours)}
              {wrongPart && fact('Bagian yang salah', wrongPart)}
              {item.correct_segment && fact('Yang benar', item.correct_segment)}
            </>
          )}
          <p>
            <MathText text={item.explanation} />
          </p>
        </div>
      </details>
    </li>
  )
}
