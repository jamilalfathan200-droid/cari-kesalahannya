import {
  HourglassMediumIcon,
  TrayIcon,
  WarningCircleIcon,
  type Icon,
} from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Button } from '@/components/ui/button'
import { CoretanLoop } from './Coretan'

type StateProps = {
  title: string
  children?: ReactNode
  /** One action, e.g. a Button or Link. */
  action?: ReactNode
  icon?: Icon
}

function StateBox({
  title,
  children,
  action,
  icon: Glyph,
  tone,
  marked,
}: StateProps & { icon: Icon; tone: string; marked?: boolean }) {
  const circle = (
    <span
      aria-hidden="true"
      className={`grid size-12 place-items-center rounded-full ${tone}`}
    >
      <Glyph className="size-6" />
    </span>
  )
  return (
    <div className="flex flex-col items-center px-4 py-10 text-center">
      {marked ? <CoretanLoop>{circle}</CoretanLoop> : circle}
      <p className="mt-4 text-lg font-semibold">{title}</p>
      {children && <div className="text-muted-foreground mt-1">{children}</div>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

/** Nothing to show yet. Say why and what to do next. */
export function EmptyState(props: StateProps) {
  return (
    <StateBox
      icon={TrayIcon}
      tone="bg-primary/10 text-primary"
      marked
      {...props}
    />
  )
}

/** Something failed. Say what happened in plain words and offer one way out. */
export function ErrorState(props: StateProps) {
  return (
    <div role="alert">
      <StateBox
        icon={WarningCircleIcon}
        tone="bg-destructive-soft text-destructive"
        {...props}
      />
    </div>
  )
}

export function LoadingState({ label = 'Memuat...' }: { label?: string }) {
  return (
    <div
      role="status"
      className="text-muted-foreground flex items-center justify-center gap-3 py-12"
    >
      {/* Static on purpose: DESIGN.md allows no looping motion. */}
      <HourglassMediumIcon aria-hidden="true" className="size-6" />
      <span>{label}</span>
    </div>
  )
}

/** A data view that failed to load, with one retry. */
export function LoadFailed({
  title,
  onRetry,
}: {
  title: string
  onRetry: () => void
}) {
  return (
    <ErrorState
      title={title}
      action={<Button onClick={onRetry}>Coba lagi</Button>}
    >
      Periksa internetmu, lalu coba lagi.
    </ErrorState>
  )
}
