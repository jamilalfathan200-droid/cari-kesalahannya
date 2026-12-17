import { MagnifyingGlassIcon } from '@phosphor-icons/react'
import { Link, Navigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlainLayout } from '@/components/layout/shells'
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { useSession } from '@/lib/session'
import { live } from '@/lib/supabase'

// Small pages: the auth callback, not found and the route error screen.

const toBeranda = (
  <Button asChild variant="outline">
    <Link to="/">Ke Beranda</Link>
  </Button>
)

/** Where Google and the email link come back. supabase-js reads the tokens from the URL by itself. */
export function AuthCallback() {
  const { ready, entered } = useSession()
  const params = new URLSearchParams(
    window.location.hash.slice(1) || window.location.search,
  )
  if (!live) return <Navigate to="/masuk" replace />
  if (!params.has('error') && !ready) return <LoadingState label="Masuk..." />
  if (!params.has('error') && entered) return <Navigate to="/" replace />
  return (
    <>
      <PageHeader title="Belum berhasil masuk" />
      <ErrorState
        title="Link masuk sudah tidak berlaku"
        action={
          <Button asChild>
            <Link to="/masuk">Minta link baru</Link>
          </Button>
        }
      >
        Link hanya bisa dipakai sekali dan berlaku sebentar. Minta link baru,
        lalu buka di HP yang sama.
      </ErrorState>
    </>
  )
}

export function NotFound() {
  return (
    <>
      <PageHeader title="Halaman tidak ditemukan" />
      <EmptyState
        title="Alamat ini tidak ada di carikes"
        icon={MagnifyingGlassIcon}
        action={toBeranda}
      >
        Periksa lagi alamatnya, atau mulai dari Beranda.
      </EmptyState>
    </>
  )
}

export function RouteError() {
  return (
    <PlainLayout>
      <PageHeader title="carikes" />
      <ErrorState
        title="Halaman ini gagal dibuka"
        action={
          <div className="flex flex-wrap justify-center gap-2">
            <Button onClick={() => window.location.reload()}>Muat ulang</Button>
            <Button asChild variant="outline">
              {/* A full page load, in case the router itself is stuck. */}
              <a href="/">Ke Beranda</a>
            </Button>
          </div>
        }
      >
        Ada masalah di aplikasi. Muat ulang halaman; kalau masih gagal, mulai
        lagi dari Beranda.
      </ErrorState>
    </PlainLayout>
  )
}
