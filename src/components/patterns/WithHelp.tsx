import { QuestionIcon } from '@phosphor-icons/react'
import { useId, useState, type ReactNode } from 'react'
import { Reveal } from './Reveal'
import { Button } from '@/components/ui/button'

/** A button with a small round "?" beside it that opens one plain sentence on what the button does. */
export function WithHelp({
  name,
  help,
  children,
}: {
  /** The button's own words, for screen readers. */
  name: string
  help: string
  children: ReactNode
}) {
  const id = useId()
  const [open, setOpen] = useState(false)
  return (
    <div>
      <div className="flex items-center gap-1">
        <div className="min-w-0 flex-1 *:w-full">{children}</div>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="text-muted-foreground"
          aria-label={`Penjelasan: ${name}`}
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen((x) => !x)}
        >
          <QuestionIcon aria-hidden="true" weight={open ? 'fill' : 'regular'} />
        </Button>
      </div>
      <div id={id} role="status">
        {open && (
          <Reveal className="bg-muted mt-2 rounded-[14px] px-4 py-3 text-sm">
            {help}
          </Reveal>
        )}
      </div>
    </div>
  )
}
