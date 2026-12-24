import {
  CheckCircleIcon,
  LightbulbIcon,
  XCircleIcon,
} from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Burst } from '@/components/patterns/Burst'
import { Reveal } from '@/components/patterns/Reveal'
import { Sound } from '@/components/patterns/Sound'
import { MathText } from './MathText'

/** Amber hint box: the app's one accent, used only for hints and the found-mistake ring (DESIGN.md). */
export function HintBox({
  title,
  text,
  ask,
  pretty,
}: {
  title: string
  text: string
  /** A question for the student to think about, under the text. */
  ask?: string
  /** Raise typed exponents such as 2^(x+3). */
  pretty?: boolean
}) {
  return (
    <Reveal className="bg-hint-soft text-hint-foreground flex gap-3 rounded-[20px] p-4">
      <LightbulbIcon
        aria-hidden="true"
        weight="fill"
        className="text-hint mt-0.5 size-5 shrink-0"
      />
      <div>
        <p className="font-semibold">{title}</p>
        <p className="mt-0.5">
          <MathText text={text} pretty={pretty} />
        </p>
        {ask && (
          <p className="mt-2 font-semibold">
            <MathText text={ask} pretty={pretty} />
          </p>
        )}
      </div>
    </Reveal>
  )
}

/** Correct or not, always as icon + word + color (DESIGN.md rules). */
export function ResultNote({
  correct,
  last,
  children,
}: {
  correct: boolean
  /** The last answer of the question: a bigger sound than for a step. */
  last?: boolean
  children?: ReactNode
}) {
  const Icon = correct ? CheckCircleIcon : XCircleIcon
  return (
    <Reveal
      className={
        correct
          ? 'bg-success-soft text-success relative flex gap-3 rounded-[20px] p-4'
          : 'bg-destructive-soft text-destructive flex gap-3 rounded-[20px] p-4'
      }
    >
      {correct && (
        <>
          <Sound cue={last ? 'done' : 'correct'} />
          <Burst />
        </>
      )}
      <Icon
        aria-hidden="true"
        weight="fill"
        className="animate-in zoom-in-50 mt-0.5 size-5 shrink-0 duration-150"
      />
      <div>
        <p className="font-semibold">{correct ? 'Betul!' : 'Belum tepat'}</p>
        {children && <div className="text-foreground mt-0.5">{children}</div>}
      </div>
    </Reveal>
  )
}
