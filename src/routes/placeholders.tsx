import {
  EnvelopeSimpleIcon,
  MagnifyingGlassIcon,
  type Icon,
} from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlainLayout } from '@/components/layout/shells'
import { EmptyState, ErrorState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'

// Honest placeholders: each page says what it will hold and which task builds
// it. A task that builds a page moves it out of this file.

function Planned({
  title,
  task,
  icon,
  children,
  action,
}: {
  title: string
  task: string
  icon: Icon
  children: ReactNode
  action?: ReactNode
}) {
  return (
    <EmptyState title={title} icon={icon} action={action}>
      {children}
      <span className="mt-2 block text-sm">Dikerjakan di {task}.</span>
    </EmptyState>
  )
}

const toBeranda = (
  <Button asChild variant="outline">
    <Link to="/">Ke Beranda</Link>
  </Button>
)

export function AuthCallback() {
  return (
    <>
      <PageHeader title="Proses masuk" />
      <Planned
        title="Halaman ini dipakai saat masuk lewat email"
        icon={EnvelopeSimpleIcon}
        task="T-18"
        action={
          <Button asChild variant="outline">
            <Link to="/masuk">Ke layar pembuka</Link>
          </Button>
        }
      >
        Setelah login sungguhan aktif, link di email membawamu ke sini lalu
        langsung ke Beranda.
      </Planned>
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
