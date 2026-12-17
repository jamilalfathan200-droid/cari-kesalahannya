import type { ReactNode } from 'react'
import { Outlet, ScrollRestoration } from 'react-router'
import { BottomNav } from './BottomNav'

/** Root route: new pages open at the top, back keeps the old scroll spot. */
export function Root() {
  return (
    <>
      <ScrollRestoration />
      <Outlet />
    </>
  )
}

/** Student pages with the floating bottom nav. */
export function AppShell() {
  return (
    <div className="mx-auto min-h-svh max-w-[480px]">
      {/* Bottom padding = nav height + its gap + safe area, so nothing hides under it. */}
      <main className="px-5 pt-6 pb-[calc(7rem+env(safe-area-inset-bottom))]">
        <Outlet />
      </main>
      <BottomNav />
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
