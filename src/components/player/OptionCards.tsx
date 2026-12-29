import { CheckIcon } from '@phosphor-icons/react'
import { useId, type Ref } from 'react'
import { cn } from '@/lib/utils'
import { MathText } from './MathText'

/** Radio options as full-width cards (DESIGN.md "Option cards"). Put them in a fieldset with a legend. */
export function OptionCards({
  options,
  mono,
  picked,
  onPick,
  firstRef,
}: {
  options: string[]
  mono?: boolean
  picked: number | null
  onPick: (index: number) => void
  firstRef?: Ref<HTMLInputElement>
}) {
  const name = useId()
  return (
    <div className="flex flex-col gap-2.5">
      {options.map((o, i) => {
        const checked = picked === i
        return (
          <label
            key={i}
            className={cn(
              'has-focus-visible:ring-ring has-focus-visible:ring-offset-background flex min-h-14 items-start gap-3 rounded-[20px] border p-4 transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-offset-2',
              checked
                ? 'border-primary bg-primary/10'
                : 'border-input bg-card hover:bg-accent',
            )}
          >
            <input
              ref={i === 0 ? firstRef : undefined}
              type="radio"
              name={name}
              className="sr-only"
              checked={checked}
              onChange={() => onPick(i)}
            />
            <span
              aria-hidden="true"
              className={cn(
                'mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border-2',
                checked
                  ? 'border-primary bg-primary text-primary-foreground'
                  : 'border-input',
              )}
            >
              {checked && <CheckIcon weight="bold" className="size-3" />}
            </span>
            <span
              className={cn(
                'min-w-0 flex-1 break-words',
                mono && 'font-mono whitespace-pre-wrap',
              )}
            >
              {mono ? o : <MathText text={o} />}
            </span>
          </label>
        )
      })}
    </div>
  )
}
