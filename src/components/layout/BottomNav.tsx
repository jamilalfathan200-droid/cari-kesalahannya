import {
  CameraIcon,
  HouseIcon,
  NotebookIcon,
  UserCircleIcon,
  type Icon,
} from '@phosphor-icons/react'
import { Link, useLocation } from 'react-router'
import { slide } from '@/lib/slide'
import { play } from '@/lib/sound'
import { cn } from '@/lib/utils'

type NavItem = {
  to: string
  label: string
  icon: Icon
  /** Sub-pages that keep this item marked as current. */
  active: (path: string) => boolean
}

const items: NavItem[] = [
  {
    to: '/',
    label: 'Beranda',
    icon: HouseIcon,
    active: (p) => p === '/' || p.startsWith('/mapel/'),
  },
  {
    to: '/foto',
    label: 'Foto',
    icon: CameraIcon,
    active: (p) => p === '/foto',
  },
  {
    to: '/buku-kesalahan',
    label: 'Buku',
    icon: NotebookIcon,
    active: (p) => p === '/buku-kesalahan',
  },
  {
    to: '/profil',
    label: 'Profil',
    icon: UserCircleIcon,
    active: (p) => p === '/profil' || p === '/pengaturan',
  },
]

/** Floating pill nav from DESIGN.md: a highlighter bubble slides to the current item. */
export function BottomNav() {
  const { pathname } = useLocation()
  const now = items.findIndex((i) => i.active(pathname))
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[480px] px-4 pb-[max(1rem,env(safe-area-inset-bottom))] [view-transition-name:bottom-nav]"
    >
      <ul className="bg-ink shadow-float relative flex h-16 items-center rounded-full px-2">
        {now >= 0 && (
          <li
            aria-hidden="true"
            className="pointer-events-none absolute top-2 left-2 grid w-[calc((100%-1rem)/4)] place-items-center transition-transform duration-300 ease-[cubic-bezier(0.3,1.4,0.5,1)]"
            style={{ transform: `translateX(${now * 100}%)` }}
          >
            <span className="bg-marker h-8 w-14 rounded-full" />
          </li>
        )}
        {items.map(({ to, label, icon: Glyph }, i) => {
          const current = i === now
          return (
            <li key={to} className="relative flex-1">
              <Link
                to={to}
                aria-current={current ? 'page' : undefined}
                viewTransition
                onClick={() => {
                  if (current) return
                  play('tap')
                  slide(i > now ? 1 : -1)
                }}
                className={cn(
                  'focus-visible:ring-marker group flex h-14 flex-col items-center justify-start gap-1 rounded-full pt-1.5 text-xs outline-none focus-visible:ring-[3px]',
                  current
                    ? 'text-ink-foreground font-semibold'
                    : 'text-ink-foreground/80 hover:text-ink-foreground font-medium',
                )}
              >
                <Glyph
                  aria-hidden="true"
                  className={cn(
                    'size-6 transition-transform duration-150 group-active:scale-80',
                    current && 'text-marker-foreground',
                  )}
                  weight={current ? 'fill' : 'regular'}
                />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
