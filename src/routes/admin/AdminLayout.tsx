import { NavLink, Outlet } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { cn } from '@/lib/utils'

const tabs: [string, string][] = [
  ['/admin', 'Antrean'],
  ['/admin/soal/baru', 'Soal baru'],
  ['/admin/laporan', 'Laporan'],
  ['/admin/kabar', 'Kabar ortu'],
  ['/admin/cadangan', 'Cadangan'],
]

/** Admin uses top pill tabs instead of the student bottom nav (DESIGN.md). */
export default function AdminLayout() {
  return (
    <div className="mx-auto min-h-svh max-w-[480px] px-5 pt-6 pb-10">
      <PageHeader title="Admin" back="/profil" />
      <nav aria-label="Menu admin" className="-mx-5 mt-4 overflow-x-auto px-5">
        <ul className="flex gap-2">
          {tabs.map(([to, label]) => (
            <li key={to}>
              <NavLink
                to={to}
                end
                className={({ isActive }) =>
                  cn(
                    'focus-visible:ring-ring focus-visible:ring-offset-background inline-flex h-11 items-center rounded-full px-5 text-sm whitespace-nowrap outline-none focus-visible:ring-[3px] focus-visible:ring-offset-2',
                    isActive
                      ? 'bg-primary text-primary-foreground font-semibold'
                      : 'bg-muted text-foreground hover:bg-accent hover:text-accent-foreground font-medium',
                  )
                }
              >
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mt-6">
        <Outlet />
      </main>
    </div>
  )
}
