import {
  CameraIcon,
  HouseIcon,
  NotebookIcon,
  UserCircleIcon,
  type Icon,
} from '@phosphor-icons/react'
import { Link, useLocation } from 'react-router'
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

/** Floating pill nav from DESIGN.md: current item = fill icon + white label. */
export function BottomNav() {
  const { pathname } = useLocation()
  return (
    <nav
      aria-label="Menu utama"
      className="fixed inset-x-0 bottom-0 z-10 mx-auto max-w-[480px] px-4 pb-[max(1rem,env(safe-area-inset-bottom))]"
    >
      <ul className="bg-primary shadow-float flex h-16 items-center rounded-full px-2">
        {items.map(({ to, label, icon: Glyph, active }) => {
          const current = active(pathname)
          return (
            <li key={to} className="flex-1">
              <Link
                to={to}
                aria-current={current ? 'page' : undefined}
                onClick={() => !current && play('tap')}
                className={cn(
                  'focus-visible:ring-primary-foreground flex h-14 flex-col items-center justify-center gap-0.5 rounded-full text-xs outline-none focus-visible:ring-[3px]',
                  current
                    ? 'text-primary-foreground font-semibold'
                    : 'text-primary-foreground/80 hover:text-primary-foreground font-medium',
                )}
              >
                <Glyph
                  aria-hidden="true"
                  className="size-6"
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
