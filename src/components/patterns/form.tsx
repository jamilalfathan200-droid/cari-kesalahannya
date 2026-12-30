import { CheckIcon, WarningCircleIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

/** Error under a field: color plus icon plus words, never color alone (DESIGN.md). */
export function FieldError({
  id,
  children,
}: {
  id: string
  children: ReactNode
}) {
  return (
    <p id={id} className="text-destructive mt-1.5 flex gap-1.5 text-sm">
      <WarningCircleIcon
        aria-hidden="true"
        className="mt-0.5 size-4 shrink-0"
      />
      {children}
    </p>
  )
}

type ChoiceGroupProps<T extends string | number> = {
  /** Also the id prefix; the first option gets id "field-{name}" so errors can focus it. */
  name: string
  legend: string
  hint?: string
  type: 'radio' | 'checkbox'
  options: { value: T; label: string }[]
  value: T[]
  onChange: (value: T[]) => void
  error?: string
}

/** Pill-shaped radios or checkboxes (DESIGN.md: pills mark what you can tap). A check icon marks the chosen ones. */
export function ChoiceGroup<T extends string | number>({
  name,
  legend,
  hint,
  type,
  options,
  value,
  onChange,
  error,
}: ChoiceGroupProps<T>) {
  const describedBy =
    [hint && `${name}-hint`, error && `${name}-error`]
      .filter(Boolean)
      .join(' ') || undefined
  return (
    <fieldset aria-describedby={describedBy}>
      <legend className="font-medium">{legend}</legend>
      {hint && (
        <p id={`${name}-hint`} className="text-muted-foreground text-sm">
          {hint}
        </p>
      )}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map((o, i) => {
          const checked = value.includes(o.value)
          return (
            <label
              key={o.value}
              className={cn(
                'has-focus-visible:ring-ring has-focus-visible:ring-offset-background inline-flex h-11 cursor-pointer items-center gap-1.5 rounded-full border px-4 text-sm transition-colors has-focus-visible:ring-[3px] has-focus-visible:ring-offset-2',
                checked
                  ? 'bg-primary border-primary text-primary-foreground font-semibold'
                  : 'bg-field border-input text-foreground hover:bg-accent font-medium',
              )}
            >
              <input
                id={i === 0 ? `field-${name}` : undefined}
                type={type}
                name={name}
                className="sr-only"
                checked={checked}
                onChange={() =>
                  onChange(
                    type === 'radio'
                      ? [o.value]
                      : checked
                        ? value.filter((v) => v !== o.value)
                        : [...value, o.value],
                  )
                }
              />
              {checked && (
                <CheckIcon
                  aria-hidden="true"
                  className="size-4"
                  weight="bold"
                />
              )}
              {o.label}
            </label>
          )
        })}
      </div>
      {error && <FieldError id={`${name}-error`}>{error}</FieldError>}
    </fieldset>
  )
}
