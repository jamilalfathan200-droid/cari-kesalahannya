import { ArrowRightIcon } from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { Button } from '@/components/ui/button'
import { play } from '@/lib/sound'

type NextButtonProps = {
  children: ReactNode
  to?: string
  onClick?: () => void
  disabled?: boolean
  /** One line above the button, e.g. why it is disabled. */
  note?: string
}

/** The main forward button fixed at the bottom (DESIGN.md). Only Latihan and Tangga use it. */
export function NextButton({
  children,
  to,
  onClick,
  disabled,
  note,
}: NextButtonProps) {
  const inner = (
    <>
      {children}
      <span
        aria-hidden="true"
        className="bg-primary-foreground text-primary grid size-10 place-items-center rounded-full"
      >
        <ArrowRightIcon className="size-5" weight="bold" />
      </span>
    </>
  )
  return (
    <div className="bg-card fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[480px] px-5 pt-3 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
      {note && (
        <p className="text-muted-foreground mb-2 text-center text-sm">{note}</p>
      )}
      <Button
        size="lg"
        className="shadow-float w-full justify-between pr-2 pl-6"
        disabled={disabled}
        onClick={() => {
          play('next')
          onClick?.()
        }}
        asChild={Boolean(to) && !disabled}
      >
        {to && !disabled ? <Link to={to}>{inner}</Link> : inner}
      </Button>
    </div>
  )
}
