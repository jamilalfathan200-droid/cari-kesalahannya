import { StairsIcon } from '@phosphor-icons/react'
import { useEffect, useId, useReducer, useRef, useState } from 'react'
import { Link } from 'react-router'
import { NextButton } from '@/components/patterns/NextButton'
import { Button } from '@/components/ui/button'
import type { PlayableItem, SubjectSlug } from '@/types/domain'
import { CharacterSays } from '@/components/patterns/Character'
import { Sound } from '@/components/patterns/Sound'
import { coachLine } from './coach'
import { HintBox, ResultNote } from './Feedback'
import { AnswerForm, FixPanel } from './FixPanel'
import {
  hasFixStep,
  initialState,
  reducer,
  resultOf,
  type PlayerAction,
  type PlayerState,
  type PlayResult,
} from './machine'
import { MathText } from './MathText'
import { OrderCards, StaticOrder } from './OrderCards'
import { SegmentCards } from './SegmentCards'
import { shuffle } from './shuffle'
import { Summary, type MistakeInfo } from './Summary'

type ItemPlayerProps = {
  item: PlayableItem
  subject: SubjectSlug
  mistake?: MistakeInfo
  /** Bank items offer the staircase after the 3rd wrong tap (PRD flow step 8). */
  stairsTo?: string
  /** Wrong taps before the answer is shown (default 3; stepping stones use 2). */
  maxWrong?: number
  /** One rung of a staircase: its last answer still sounds like a step. */
  rung?: boolean
  /** Label of the summary's forward button, e.g. "Soal berikutnya". */
  nextLabel: string
  /** Called once, when the summary opens; the page saves the attempt. */
  onDone: (result: PlayResult) => void
  onNext: () => void
}

/** The question is the last line. Lines above it are a text to read, after an optional "Baca ... ini." */
export function Prompt({ text }: { text: string }) {
  const lines = text.split('\n').filter((l) => l.trim())
  const question = lines.pop()
  const intro = lines.length > 1 && lines.shift()
  return (
    <>
      {intro && <p className="font-semibold">{intro}</p>}
      {lines.length > 0 && (
        <div className="bg-muted mt-2 mb-4 flex flex-col gap-1 rounded-[20px] p-4 leading-relaxed">
          {lines.map((l, i) => (
            <p key={i}>
              <MathText text={l} />
            </p>
          ))}
        </div>
      )}
      <p className="text-lg font-semibold">
        <MathText text={question ?? ''} />
      </p>
    </>
  )
}

/** One item from "find the mistake" to the summary. Shared by Latihan, "Latih ini" and Tangga (TECH-PLAN 2.4). */
export function ItemPlayer({
  item,
  subject,
  mistake,
  stairsTo,
  maxWrong,
  rung,
  nextLabel,
  onDone,
  onNext,
}: ItemPlayerProps) {
  const [state, dispatch] = useReducer(
    (s: PlayerState, a: PlayerAction) =>
      reducer({ item, subject, maxWrong }, s, a),
    initialState,
  )
  const id = useId()
  const hints = useRef<HTMLDivElement>(null)
  const [options] = useState(() => shuffle(item.fix_options ?? []))
  const [order, setOrder] = useState(() => item.segments.map((_, i) => i))
  const isOrder = item.item_type === 'order_error'
  const isChoice = item.item_type === 'multiple_choice'
  const withFix = hasFixStep(item)
  const lastIsNow = !rung && !item.final_answer

  // Move focus to the newest step so keyboard and screen reader users follow along.
  const target =
    state.phase === 'find'
      ? null
      : state.found === false &&
          (state.phase === 'fix' || state.phase === 'review')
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

  if (state.phase === 'summary') {
    return (
      <section aria-labelledby={`${id}-summary`}>
        {heading('summary', 'Ringkasan')}
        <div className="mt-3">
          <Summary
            result={resultOf(item, state)}
            hasFix={withFix}
            mistake={mistake}
            explanation={item.explanation}
          />
        </div>
        <NextButton onClick={onNext}>{nextLabel}</NextButton>
      </section>
    )
  }

  const looking = state.phase === 'find'
  const says = coachLine(state, withFix)
  const coach = says && <CharacterSays line={says} />
  const marked =
    state.found === null
      ? null
      : isChoice
        ? options.indexOf(item.correct_segment ?? '')
        : item.wrong_index
  const instruction = looking
    ? isOrder
      ? 'Susun kartu ke urutan yang benar. Tekan lama lalu seret, atau pakai tombol panah.'
      : isChoice
        ? 'Pilih jawaban yang benar.'
        : 'Ketuk bagian yang salah.'
    : isOrder
      ? 'Urutan yang benar:'
      : isChoice
        ? 'Pilihan jawaban:'
        : 'Jawaban yang diperiksa:'
  return (
    <div className="flex flex-col gap-6">
      <section aria-labelledby={`${id}-find`}>
        <Prompt text={item.prompt} />
        <h2
          id={`${id}-find`}
          className="text-muted-foreground mt-1 mb-3 text-base font-normal"
        >
          {instruction}
        </h2>
        {isOrder ? (
          looking ? (
            <>
              <OrderCards
                segments={item.segments}
                order={order}
                onChange={setOrder}
              />
              <Button
                className="mt-4 w-full"
                onClick={() => dispatch({ type: 'order', order })}
              >
                Periksa urutan
              </Button>
            </>
          ) : (
            <StaticOrder
              segments={item.segments}
              order={item.correct_order ?? order}
            />
          )
        ) : (
          <SegmentCards
            itemType={item.item_type}
            segments={isChoice ? options : item.segments}
            onTap={
              looking
                ? (index) =>
                    dispatch(
                      isChoice
                        ? { type: 'pick', index, option: options[index] }
                        : { type: 'tap', index },
                    )
                : undefined
            }
            tapped={state.tapped}
            marked={marked}
            found={state.found}
          />
        )}
        <div
          ref={hints}
          aria-live="polite"
          className="flex flex-col gap-2.5 pt-3 empty:pt-0"
        >
          {looking && coach}
          {looking && isOrder && state.wrongTaps >= 1 && (
            <ResultNote correct={false}>
              Urutannya belum benar. Coba susun lagi.
            </ResultNote>
          )}
          {looking && state.wrongTaps >= 1 && (
            <HintBox title="Petunjuk 1" text={item.hint_1} />
          )}
          {looking && state.wrongTaps >= 2 && (
            <HintBox title="Petunjuk 2" text={item.hint_2} />
          )}
        </div>
      </section>

      {state.found === false && (
        <section aria-labelledby={`${id}-reveal`}>
          {heading('reveal', 'Ini pembahasannya')}
          {!state.fix && state.phase !== 'final' && coach}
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

      {!withFix && !looking && state.found && (
        <div
          id={`${id}-review`}
          tabIndex={-1}
          className="scroll-mt-4 outline-none"
        >
          <ResultNote correct last={lastIsNow}>
            {isOrder ? 'Urutannya sudah benar.' : 'Pilihanmu tepat.'}
          </ResultNote>
          {state.phase === 'review' && coach}
        </div>
      )}

      {withFix && !looking && (
        <section aria-labelledby={`${id}-fix`}>
          {state.found && <Sound cue="correct" />}
          {heading('fix', 'Perbaiki bagian ini')}
          {state.found && !state.fix && coach}
          <div className="mt-3">
            <FixPanel
              item={item}
              result={state.fix}
              last={lastIsNow}
              onCheck={(answer) => dispatch({ type: 'checkFix', answer })}
            />
          </div>
          {state.phase === 'fix' && state.fix && coach}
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
              <ResultNote correct={state.final.correct} last={!rung}>
                {!state.final.correct && (
                  <>
                    Yang benar:{' '}
                    <span className="font-semibold">{item.final_answer}</span>
                  </>
                )}
              </ResultNote>
              {coach}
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
        state.phase === 'review' ||
        (state.phase === 'final' && state.final)) && (
        <NextButton onClick={() => dispatch({ type: 'continue' })}>
          {state.phase !== 'final' && item.final_answer
            ? 'Isi jawaban akhir'
            : 'Lihat ringkasan'}
        </NextButton>
      )}
    </div>
  )
}
