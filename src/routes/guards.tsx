import { ShieldCheckIcon } from '@phosphor-icons/react'
import { Link, Navigate, Outlet, useLocation } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlainLayout } from '@/components/layout/shells'
import { EmptyState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { usePrototype } from '@/lib/prototype'

// Guards are UX only; RLS is the real protection (TECH-PLAN §4). Until real
// login lands (T-18) they read the prototype state instead of Supabase.

export function RequireAuth() {
  const { entered } = usePrototype()
  const { pathname } = useLocation()
  if (!entered)
    return <Navigate to="/masuk" replace state={{ from: pathname }} />
  return <Outlet />
}

/** Signed in but no onboarding yet: go to /mulai first (TECH-PLAN §4). */
export function RequireProfile() {
  const { profile } = usePrototype()
  if (!profile) return <Navigate to="/mulai" replace />
  return <Outlet />
}

export function RequireAdmin() {
  const { admin } = usePrototype()
  if (admin) return <Outlet />
  return (
    <PlainLayout>
      <PageHeader title="Admin" back="/profil" />
      <EmptyState
        title="Menu admin belum aktif"
        icon={ShieldCheckIcon}
        action={
          <Button asChild>
            <Link to="/profil">Buka Profil</Link>
          </Button>
        }
      >
        Nyalakan "Tampilkan menu admin" di Profil, bagian Mode prototipe.
      </EmptyState>
    </PlainLayout>
  )
}
