import { useEffect, type ReactNode } from 'react'
import { HourglassMediumIcon } from '@phosphor-icons/react'
import { Outlet, ScrollRestoration, useNavigation } from 'react-router'
import { NewBadge } from '@/components/patterns/NewBadge'
import { Splash } from '@/components/brand/Splash'
import { soundOnPress } from '@/lib/sound'
import { BottomNav } from './BottomNav'
import { useTabSwipe } from './useTabSwipe'

/** Root route: new pages open at the top, back keeps the old scroll spot. */
export function Root() {
  useEffect(soundOnPress, [])
  // Lazy pages (Latihan carries mathjs) can take a moment on a slow phone.
  const loading = useNavigation().state === 'loading'
  return (
    <>
      <ScrollRestoration />
      <Outlet />
      <Splash />
      {loading && (
        <div
          role="status"
          className="bg-foreground text-background shadow-float fixed inset-x-0 top-3 z-30 mx-auto flex w-max items-center gap-2 rounded-full px-4 py-2 text-sm font-medium"
        >
          <HourglassMediumIcon aria-hidden="true" className="size-4" />
          Memuat...
        </div>
      )}
    </>
  )
}

/** Student pages with the floating bottom nav. */
export function AppShell() {
  const main = useTabSwipe<HTMLElement>()
  return (
    <div className="mx-auto min-h-svh max-w-[480px] overflow-x-clip">
      {/* Bottom padding = nav height + its gap + safe area, so nothing hides under it. */}
      <main
        ref={main}
        className="px-5 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))]"
      >
        <Outlet />
      </main>
      <BottomNav />
      <NewBadge />
    </div>
  )
}

/** Pages without the bottom nav: public pages, onboarding, errors. */
export function PlainLayout({ children }: { children?: ReactNode }) {
  return (
    <div className="mx-auto min-h-svh max-w-[480px] px-5 pt-6 pb-[max(2.5rem,env(safe-area-inset-bottom))]">
      <main>{children ?? <Outlet />}</main>
    </div>
  )
}
