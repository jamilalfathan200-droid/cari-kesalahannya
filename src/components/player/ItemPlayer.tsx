import { HourglassMediumIcon, StairsIcon } from '@phosphor-icons/react'
import { useEffect, useId, useReducer, useRef } from 'react'
import { Link } from 'react-router'
import { NextButton } from '@/components/patterns/NextButton'
import { Button } from '@/components/ui/button'
import type { PlayableItem, SubjectSlug } from '@/types/domain'
import { HintBox, ResultNote } from './Feedback'
import { AnswerForm, FixPanel } from './FixPanel'
import {
  initialState,
  reducer,
  resultOf,
  type PlayerAction,
  type PlayerState,
  type PlayResult,
} from './machine'
import { MathText } from './MathText'
import { SegmentCards } from './SegmentCards'
import { Summary, type MistakeInfo } from './Summary'

const TAP_TYPES = ['step_error', 'sentence_error', 'code_error']

type ItemPlayerProps = {
  item: PlayableItem
  subject: SubjectSlug
  mistake?: MistakeInfo
  /** Bank items offer the staircase after the 3rd wrong tap (PRD flow step 8). */
  stairsTo?: string
  /** Label of the summary's forward button, e.g. "Soal berikutnya". */
  nextLabel: string
  /** Called once, when the summary opens; the page saves the attempt. */
  onDone: (result: PlayResult) => void
  onNext: () => void
}

/** One item from "find the mistake" to the summary. Shared by Latihan, "Latih ini" and Tangga (TECH-PLAN 2.4). */
export function ItemPlayer({
  item,
  subject,
  mistake,
  stairsTo,
  nextLabel,
  onDone,
  onNext,
}: ItemPlayerProps) {
  const [state, dispatch] = useReducer(
    (s: PlayerState, a: PlayerAction) => reducer({ item, subject }, s, a),
    initialState,
  )
  const id = useId()
  const hints = useRef<HTMLDivElement>(null)

  // Move focus to the newest step so keyboard and screen reader users follow along.
  const target =
    state.phase === 'find'
      ? null
      : state.phase === 'fix' && state.found === false
        ? 'reveal'
        : state.phase
  useEffect(() => {
    if (!target) return
    const el = document.getElementById(`${id}-${target}`)
    el?.focus({ preventScroll: true })
    el?.scrollIntoView({ block: 'start', behavior: 'smooth' })
  }, [id, target])

  useEffect(() => {
    if (state.wrongTaps > 0 && state.phase === 'find')
      hints.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' })
  }, [state.wrongTaps, state.phase])

  const done = useRef(false)
  useEffect(() => {
    if (state.phase !== 'summary' || done.current) return
    done.current = true
    onDone(resultOf(item, state))
  }, [state, item, onDone])

  const heading = (key: string, text: string) => (
    <h2
      id={`${id}-${key}`}
      tabIndex={-1}
      className="scroll-mt-4 text-lg font-semibold outline-none"
    >
      {text}
    </h2>
  )

  if (!TAP_TYPES.includes(item.item_type)) {
    return (
      <div className="flex flex-col items-center py-8 text-center">
        <span
          aria-hidden="true"
          className="bg-primary/10 text-primary grid size-12 place-items-center rounded-full"
        >
          <HourglassMediumIcon className="size-6" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">
          Jenis soal ini belum bisa dimainkan
        </h2>
        <p className="text-muted-foreground mt-1">
          Soal urutan dan pilihan ganda dibuat di T-08.
        </p>
        <NextButton onClick={onNext}>Lewati soal ini</NextButton>
      </div>
    )
  }

  if (state.phase === 'summary') {
    return (
      <section aria-labelledby={`${id}-summary`}>
        {heading('summary', 'Ringkasan')}
        <div className="mt-3">
          <Summary
            result={resultOf(item, state)}
            mistake={mistake}
            explanation={item.explanation}
          />
        </div>
        <NextButton onClick={onNext}>{nextLabel}</NextButton>
      </section>
    )
  }

  const marked = state.found === null ? null : item.wrong_index
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby={`${id}-find`}>
        <p className="text-lg font-semibold">
          <MathText text={item.prompt} />
        </p>
        <h2
          id={`${id}-find`}
          className="text-muted-foreground mt-1 mb-3 text-base font-normal"
        >
          {state.phase === 'find'
            ? 'Ketuk bagian yang salah.'
            : 'Jawaban yang diperiksa:'}
        </h2>
        <SegmentCards
          itemType={item.item_type}
          segments={item.segments}
          onTap={
            state.phase === 'find'
              ? (index) => dispatch({ type: 'tap', index })
              : undefined
          }
          tapped={state.tapped}
          marked={marked}
          found={state.found}
        />
        <div
          ref={hints}
          aria-live="polite"
          className="flex flex-col gap-2.5 pt-3 empty:pt-0"
        >
          {state.phase === 'find' && state.wrongTaps >= 1 && (
            <HintBox title="Petunjuk 1" text={item.hint_1} />
          )}
          {state.phase === 'find' && state.wrongTaps >= 2 && (
            <HintBox title="Petunjuk 2" text={item.hint_2} />
          )}
        </div>
      </section>

      {state.found === false && (
        <section aria-labelledby={`${id}-reveal`}>
          {heading('reveal', 'Ini pembahasannya')}
          <p className="mt-1">
            <MathText text={item.explanation} />
          </p>
          {stairsTo && (
            <div className="bg-muted mt-4 rounded-[20px] p-4">
              <p>
                Masih bingung? Coba soal yang lebih ringan dulu, satu per satu.
              </p>
              <Button asChild variant="outline" className="mt-3 w-full">
                <Link to={stairsTo}>
                  <StairsIcon aria-hidden="true" />
                  Naik tangga pelan-pelan
                </Link>
              </Button>
            </div>
          )}
        </section>
      )}

      {state.phase !== 'find' && (
        <section aria-labelledby={`${id}-fix`}>
          {heading('fix', 'Perbaiki bagian ini')}
          <div className="mt-3">
            <FixPanel
              item={item}
              result={state.fix}
              onCheck={(answer) => dispatch({ type: 'checkFix', answer })}
            />
          </div>
        </section>
      )}

      {state.phase === 'final' && (
        <section aria-labelledby={`${id}-final`}>
          {heading('final', 'Jawaban akhir')}
          <p className="text-muted-foreground mt-1 mb-3">
            Sekarang selesaikan soalnya sampai akhir.
          </p>
          {state.final ? (
            <div className="flex flex-col gap-3">
              <p>
                <span className="text-muted-foreground">Jawabanmu: </span>
                <span className="font-semibold">{state.final.answer}</span>
              </p>
              <ResultNote correct={state.final.correct}>
                {!state.final.correct && (
                  <>
                    Yang benar:{' '}
                    <span className="font-semibold">{item.final_answer}</span>
                  </>
                )}
              </ResultNote>
            </div>
          ) : (
            <AnswerForm
              label="Jawaban akhirmu"
              onSubmit={(answer) => dispatch({ type: 'checkFinal', answer })}
            />
          )}
        </section>
      )}

      {((state.phase === 'fix' && state.fix) ||
        (state.phase === 'final' && state.final)) && (
        <NextButton onClick={() => dispatch({ type: 'continue' })}>
          {state.phase === 'fix' && item.final_answer
            ? 'Isi jawaban akhir'
            : 'Lihat ringkasan'}
        </NextButton>
      )}
    </div>
  )
}
