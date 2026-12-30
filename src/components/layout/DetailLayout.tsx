import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'
import { BackButton } from './BackButton'

type DetailLayoutProps = {
  title: string
  /** Where the back button goes when there is no history. */
  back?: string
  children: ReactNode
  /** A fixed bottom action such as <NextButton>; the sheet makes room for it. */
  footer?: ReactNode
  /** Make the same room when a child renders its own <NextButton> (ItemPlayer). */
  reserveFooter?: boolean
}

/** DESIGN.md "detail with sheet": ink top, a sheet in the page color overlapping it. For Latihan, Foto and Tangga. */
export function DetailLayout({
  title,
  back = '/',
  children,
  footer,
  reserveFooter,
}: DetailLayoutProps) {
  return (
    <div className="mx-auto flex min-h-svh max-w-[480px] flex-col">
      <header className="bg-ink bg-kotak text-ink-foreground relative overflow-hidden px-5 pt-6 pb-12">
        <div
          aria-hidden="true"
          className="border-primary absolute -top-20 -right-16 size-48 rounded-full border-[32px]"
        />
        <div className="relative grid grid-cols-[2.75rem_1fr_2.75rem] items-center gap-2">
          <BackButton fallback={back} tone="onPrimary" />
          <h1 className="text-center text-lg leading-snug font-semibold">
            {title}
          </h1>
        </div>
      </header>
      <main
        className={cn(
          'bg-background relative -mt-6 flex-1 rounded-t-[20px] px-5 pt-6',
          footer || reserveFooter
            ? 'pb-[calc(8rem+env(safe-area-inset-bottom))]'
            : 'pb-[max(2.5rem,env(safe-area-inset-bottom))]',
        )}
      >
        {children}
      </main>
      {footer}
    </div>
  )
}
