import { cn } from '@/lib/utils'

type FilterTabsProps<T extends string> = {
  /** Read by screen readers for the whole row, e.g. "Saring mapel". */
  label: string
  options: { value: T; label: string }[]
  value: T
  onChange: (value: T) => void
}

/** DESIGN.md filter tabs: one row of 44px pills that scrolls sideways; the chosen one is primary. */
export function FilterTabs<T extends string>({
  label,
  options,
  value,
  onChange,
}: FilterTabsProps<T>) {
  return (
    <div role="group" aria-label={label} className="-mx-5 overflow-x-auto px-5">
      <div className="flex w-max gap-2 py-1">
        {options.map((o) => {
          const active = o.value === value
          return (
            <button
              key={o.value}
              type="button"
              aria-pressed={active}
              onClick={() => onChange(o.value)}
              className={cn(
                'focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-11 items-center rounded-full px-5 text-sm whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2',
                active
                  ? 'bg-primary text-primary-foreground font-semibold'
                  : 'bg-muted text-foreground hover:bg-accent font-medium',
              )}
            >
              {o.label}
            </button>
          )
        })}
      </div>
    </div>
  )
}
