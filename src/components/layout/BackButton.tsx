import { CaretLeftIcon } from '@phosphor-icons/react'
import { useNavigate } from 'react-router'
import { Button } from '@/components/ui/button'
import { slide } from '@/lib/slide'
import { cn } from '@/lib/utils'

type BackButtonProps = {
  /** Where to go when the page was opened directly (no history to go back to). */
  fallback: string
  tone?: 'onLight' | 'onPrimary'
}

export function BackButton({ fallback, tone = 'onLight' }: BackButtonProps) {
  const navigate = useNavigate()
  // react-router stores the history position in history.state.idx.
  const canGoBack =
    ((window.history.state as { idx?: number } | null)?.idx ?? 0) > 0
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label="Kembali"
      data-sfx="back"
      onClick={() => {
        slide(-1)
        if (canGoBack) navigate(-1)
        else navigate(fallback, { viewTransition: true })
      }}
      className={cn(
        tone === 'onPrimary' &&
          'bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/25 hover:text-primary-foreground focus-visible:ring-primary-foreground focus-visible:ring-offset-ink',
      )}
    >
      <CaretLeftIcon className="size-6" weight="bold" />
    </Button>
  )
}
