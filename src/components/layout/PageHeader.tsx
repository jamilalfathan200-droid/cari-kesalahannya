import type { ReactNode } from 'react'
import { BackButton } from './BackButton'

type PageHeaderProps = {
  title: string
  /** Show a back button that falls back to this path. */
  back?: string
  /** One round icon button on the right. */
  action?: ReactNode
}

/** Top bar for list pages on the light background. */
export function PageHeader({ title, back, action }: PageHeaderProps) {
  return (
    <header className="flex min-h-11 items-center gap-2">
      {back && <BackButton fallback={back} />}
      <h1 className="text-2xl leading-tight font-bold">{title}</h1>
      {action && <div className="ml-auto">{action}</div>}
    </header>
  )
}
