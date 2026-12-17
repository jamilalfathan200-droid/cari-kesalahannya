import { ShieldCheckIcon } from '@phosphor-icons/react'
import { Link, Navigate, Outlet } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlainLayout } from '@/components/layout/shells'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { retrySession, useSession } from '@/lib/session'
import { live } from '@/lib/supabase'

// Guards are UX only; RLS is the real protection (TECH-PLAN §4).

export function RequireAuth() {
  const { ready, entered } = useSession()
  if (!ready) return <LoadingState />
  if (!entered) return <Navigate to="/masuk" replace />
  return <Outlet />
}

/** Signed in but no onboarding yet: go to /mulai first (TECH-PLAN §4). */
export function RequireProfile() {
  const { failed, profile } = useSession()
  if (failed)
    return (
      <PlainLayout>
        <LoadFailed title="Datamu belum bisa dimuat" onRetry={retrySession} />
      </PlainLayout>
    )
  if (!profile) return <Navigate to="/mulai" replace />
  return <Outlet />
}

export function RequireAdmin() {
  const { admin } = useSession()
  if (admin) return <Outlet />
  return (
    <PlainLayout>
      <PageHeader title="Admin" back="/profil" />
      <EmptyState
        title={live ? 'Halaman ini khusus admin' : 'Menu admin belum aktif'}
        icon={ShieldCheckIcon}
        action={
          <Button asChild>
            <Link to="/profil">Buka Profil</Link>
          </Button>
        }
      >
        {live
          ? 'Akunmu belum terdaftar sebagai admin.'
          : 'Nyalakan "Tampilkan menu admin" di Profil, bagian Mode prototipe.'}
      </EmptyState>
    </PlainLayout>
  )
}
