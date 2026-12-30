import { ArrowLeftIcon, CaretDownIcon, TimerIcon } from '@phosphor-icons/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { NextButton } from '@/components/patterns/NextButton'
import { Prompt } from '@/components/player/ItemPlayer'
import { OptionCards } from '@/components/player/OptionCards'
import { OrderCards } from '@/components/player/OrderCards'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { clock, examOptions, type Exam, type ExamAnswer } from '@/lib/exam'
import { cn } from '@/lib/utils'
import type { Item } from '@/types/domain'

const WARNING = 5 * 60_000

/** Ticks once a second; `onEnd` runs once when the time is up, also after a reload or a sleeping phone. */
function useTimeLeft(endsAt: number, onEnd: () => void) {
  const [now, setNow] = useState(Date.now)
  const end = useRef(onEnd)
  useEffect(() => {
    end.current = onEnd
  })
  useEffect(() => {
    let done = false
    const tick = () => {
      if (done) return
      setNow(Date.now())
      if (Date.now() >= endsAt) {
        done = true
        end.current()
      }
    }
    tick()
    const timer = setInterval(tick, 1000)
    return () => {
      done = true
      clearInterval(timer)
    }
  }, [endsAt])
  return endsAt - now
}

export function ExamRun({
  exam,
  items,
  onChange,
}: {
  exam: Exam
  items: Item[]
  onChange: (exam: Exam) => void
}) {
  const [asking, setAsking] = useState(false)
  const finish = useCallback(
    () => onChange({ ...exam, finishedAt: Math.min(Date.now(), exam.endsAt) }),
    [exam, onChange],
  )
  const left = useTimeLeft(exam.endsAt, finish)
  const index = Math.min(exam.index, items.length - 1)
  const item = items[index]
  const isLast = index === items.length - 1
  const open = items.filter((i) => exam.answers[i.id] === undefined).length
  const go = (to: number) => onChange({ ...exam, index: to })

  return (
    <DetailLayout title={`Simulasi ${exam.title}`} reserveFooter>
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-semibold">
          Soal {index + 1} dari {items.length}
        </h2>
        <p
          role="timer"
          aria-label="Sisa waktu"
          className={cn(
            'flex items-center gap-1.5 rounded-full px-3 py-1.5 font-semibold tabular-nums',
            left <= WARNING
              ? 'bg-destructive-soft text-destructive'
              : 'bg-muted',
          )}
        >
          <TimerIcon aria-hidden="true" className="size-5" />
          {clock(left)}
        </p>
      </div>
      <p role="status" className="sr-only">
        {left <= WARNING && 'Sisa waktu kurang dari 5 menit.'}
      </p>

      <div className="mt-5">
        <Question
          key={item.id}
          item={item}
          answer={exam.answers[item.id]}
          onAnswer={(answer) =>
            onChange({
              ...exam,
              index,
              answers: { ...exam.answers, [item.id]: answer },
            })
          }
        />
      </div>

      {index > 0 && (
        <Button
          variant="outline"
          className="mt-6 w-full"
          onClick={() => go(index - 1)}
        >
          <ArrowLeftIcon aria-hidden="true" />
          Soal sebelumnya
        </Button>
      )}

      <details className="group bg-card mt-4 rounded-[20px] border px-4">
        <summary className="focus-visible:ring-ring flex min-h-12 cursor-pointer items-center justify-between gap-3 rounded-md font-semibold outline-none focus-visible:ring-[3px]">
          Daftar soal
          <span className="text-muted-foreground ml-auto text-sm font-normal">
            {items.length - open} terjawab
          </span>
          <CaretDownIcon
            aria-hidden="true"
            className="text-muted-foreground size-5 shrink-0 transition-transform group-open:rotate-180"
          />
        </summary>
        <ol className="flex flex-wrap gap-2 pt-1 pb-4">
          {items.map((i, n) => {
            const answered = exam.answers[i.id] !== undefined
            return (
              <li key={i.id}>
                <Button
                  size="icon"
                  variant={answered ? 'default' : 'outline'}
                  aria-current={n === index ? 'step' : undefined}
                  aria-label={`Soal ${n + 1}, ${answered ? 'terjawab' : 'belum dijawab'}`}
                  className={cn(
                    n === index &&
                      'ring-hint ring-offset-card ring-2 ring-offset-2',
                  )}
                  onClick={() => go(n)}
                >
                  {n + 1}
                </Button>
              </li>
            )
          })}
        </ol>
        <Button
          variant="outline"
          className="mb-4 w-full"
          onClick={() => setAsking(true)}
        >
          Kumpulkan sekarang
        </Button>
      </details>

      <NextButton onClick={() => (isLast ? setAsking(true) : go(index + 1))}>
        {isLast ? 'Kumpulkan jawaban' : 'Soal berikutnya'}
      </NextButton>

      <Dialog open={asking} onOpenChange={setAsking}>
        <DialogContent className="rounded-[20px]">
          <DialogHeader className="text-left">
            <DialogTitle className="pr-10">Kumpulkan jawaban?</DialogTitle>
            <DialogDescription>
              {open > 0
                ? `${open} soal belum dijawab dan akan dihitung salah.`
                : 'Semua soal sudah dijawab.'}{' '}
              Setelah dikumpulkan, jawaban tidak bisa diubah.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <DialogClose asChild>
              <Button variant="outline">Periksa lagi</Button>
            </DialogClose>
            <Button onClick={finish}>Kumpulkan</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </DetailLayout>
  )
}

function Question({
  item,
  answer,
  onAnswer,
}: {
  item: Item
  answer: ExamAnswer | undefined
  onAnswer: (answer: ExamAnswer) => void
}) {
  if (item.item_type === 'order_error') {
    const order = Array.isArray(answer)
      ? answer
      : item.segments.map((_, i) => i)
    return (
      <>
        <Prompt text={item.prompt} />
        <p className="text-muted-foreground mt-1 mb-3">
          Susun kartu ke urutan yang benar. Tekan lama lalu seret, atau pakai
          tombol panah.
        </p>
        <OrderCards
          segments={item.segments}
          order={order}
          onChange={onAnswer}
        />
      </>
    )
  }
  const isChoice = item.item_type === 'multiple_choice'
  const options = isChoice ? examOptions(item) : item.segments
  const ask = isChoice
    ? 'Pilih jawaban yang benar.'
    : 'Pilih bagian yang salah.'
  const picked =
    typeof answer === 'number'
      ? answer
      : typeof answer === 'string'
        ? options.indexOf(answer)
        : null
  return (
    <>
      <Prompt text={item.prompt} />
      <fieldset className="mt-1">
        <legend className="text-muted-foreground mb-3">{ask}</legend>
        <OptionCards
          options={options}
          mono={item.item_type === 'code_error'}
          picked={picked}
          onPick={(i) => onAnswer(isChoice ? options[i] : i)}
        />
      </fieldset>
    </>
  )
}
