import {
  CheckCircleIcon,
  MagnifyingGlassIcon,
  XCircleIcon,
} from '@phosphor-icons/react'
import type { ItemType } from '@/types/domain'
import { cn } from '@/lib/utils'
import { MathText } from './MathText'

const unitLabel: Partial<Record<ItemType, string>> = {
  step_error: 'Langkah',
  sentence_error: 'Kalimat',
  code_error: 'Baris',
  multiple_choice: 'Pilihan',
}

type SegmentCardsProps = {
  itemType: ItemType
  segments: string[]
  /** Cards are buttons only while the student is still looking. */
  onTap?: (index: number) => void
  tapped: number[]
  /** Index to ring once found or shown; null while still looking. */
  marked: number | null
  found: boolean | null
}

export function SegmentCards({
  itemType,
  segments,
  onTap,
  tapped,
  marked,
  found,
}: SegmentCardsProps) {
  const unit = unitLabel[itemType] ?? 'Bagian'
  const isChoice = itemType === 'multiple_choice'
  const isCode = itemType === 'code_error'
  const last = tapped[tapped.length - 1]

  return (
    <ol className="flex flex-col gap-2.5">
      {segments.map((text, i) => {
        const wrongTapped = marked === null && tapped.includes(i)
        const isMarked = marked === i
        const body = (
          // Keyed by tap count so the shake replays on every wrong tap of this card.
          <span
            key={i === last ? tapped.length : 0}
            className={cn(
              'flex w-full items-start gap-3',
              i === last && marked === null && 'animate-shake',
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full text-sm font-semibold',
                isMarked
                  ? 'bg-hint-soft text-hint-foreground'
                  : 'bg-muted text-muted-foreground',
              )}
            >
              {i + 1}
            </span>
            <span className="min-w-0 flex-1">
              <span className="sr-only">
                {unit} {i + 1}:{' '}
              </span>
              <span
                className={cn(
                  'block text-left text-base break-words',
                  isCode && 'font-mono whitespace-pre-wrap',
                )}
              >
                {isCode ? text : <MathText text={text} />}
              </span>
              {wrongTapped && (
                <span className="text-destructive mt-1 flex items-center gap-1 text-sm font-medium">
                  <XCircleIcon aria-hidden="true" className="size-4" />
                  Bukan ini
                </span>
              )}
              {isMarked && found && (
                <span className="text-success mt-1 flex items-center gap-1 text-sm font-semibold">
                  <CheckCircleIcon
                    aria-hidden="true"
                    weight="fill"
                    className="animate-in zoom-in-50 size-4 duration-150"
                  />
                  {isChoice ? 'Betul!' : 'Ketemu!'}
                </span>
              )}
              {isMarked && found === false && (
                <span className="text-hint-foreground mt-1 flex items-center gap-1 text-sm font-semibold">
                  {isChoice ? (
                    <CheckCircleIcon aria-hidden="true" className="size-4" />
                  ) : (
                    <MagnifyingGlassIcon
                      aria-hidden="true"
                      className="size-4"
                    />
                  )}
                  {isChoice
                    ? 'Ini jawaban yang benar'
                    : 'Ini bagian yang salah'}
                </span>
              )}
            </span>
          </span>
        )
        const card = cn(
          'flex min-h-14 w-full rounded-[20px] border p-4 transition-colors',
          isMarked
            ? 'border-hint ring-hint/40 ring-4'
            : wrongTapped
              ? 'border-destructive/40 bg-destructive-soft'
              : 'border-border bg-card',
        )
        return (
          <li key={i}>
            {onTap ? (
              <button
                type="button"
                onClick={() => onTap(i)}
                className={cn(
                  card,
                  'hover:border-primary focus-visible:ring-ring focus-visible:ring-offset-background outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2 active:scale-[0.99]',
                )}
              >
                {body}
              </button>
            ) : (
              <div className={card}>{body}</div>
            )}
          </li>
        )
      })}
    </ol>
  )
}
