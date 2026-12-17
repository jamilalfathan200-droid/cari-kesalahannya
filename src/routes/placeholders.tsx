import {
  CameraIcon,
  ChatCircleTextIcon,
  EnvelopeSimpleIcon,
  FilePlusIcon,
  GearSixIcon,
  IdentificationCardIcon,
  ListChecksIcon,
  MagnifyingGlassIcon,
  NotebookIcon,
  ShieldCheckIcon,
  StepsIcon,
  type Icon,
} from '@phosphor-icons/react'
import type { ReactNode } from 'react'
import { Link, useParams } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { PageHeader } from '@/components/layout/PageHeader'
import { PlainLayout } from '@/components/layout/shells'
import { EmptyState, ErrorState } from '@/components/patterns/states'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { items } from '@/data/items'
import { mistakeTypes } from '@/data/mistake-types'
import { itemTypeLabels } from '@/lib/labels'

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

export function Foto() {
  return (
    <>
      <PageHeader title="Foto PR" />
      <Planned title="Foto PR sedang dibuat" icon={CameraIcon} task="T-09">
        Nanti kamu memotret PR-mu, lalu mendapat petunjuk bertahap tanpa
        langsung diberi jawaban.
      </Planned>
    </>
  )
}

export function FotoSesi() {
  return (
    <DetailLayout title="Sesi foto" back="/foto">
      <Planned title="Sesi foto sedang dibuat" icon={CameraIcon} task="T-09">
        Di sini kamu memeriksa hasil bacaan fotomu, lalu mendapat petunjuk satu
        per satu.
      </Planned>
    </DetailLayout>
  )
}

export function Tangga() {
  return (
    <DetailLayout title="Batu loncatan">
      <Planned title="Batu loncatan sedang dibuat" icon={StepsIcon} task="T-09">
        Soal-soal kecil yang menuntunmu pelan-pelan kembali ke soal awal.
      </Planned>
    </DetailLayout>
  )
}

export function LatihJenis() {
  const { mistakeTypeId } = useParams()
  const mistake = mistakeTypes.find((m) => m.id === mistakeTypeId)
  if (!mistake) {
    return (
      <DetailLayout title="Latih ini">
        <EmptyState
          title="Jenis kesalahan tidak ditemukan"
          icon={MagnifyingGlassIcon}
          action={toBeranda}
        >
          Alamat ini tidak cocok dengan jenis kesalahan mana pun.
        </EmptyState>
      </DetailLayout>
    )
  }
  return (
    <DetailLayout title={mistake.label_id}>
      <Planned
        title="Latihan sejenis sedang dibuat"
        icon={ListChecksIcon}
        task="T-10"
      >
        Lima soal dengan jenis kesalahan yang sama, supaya kamu tidak
        mengulanginya.
      </Planned>
    </DetailLayout>
  )
}

export function BukuKesalahan() {
  return (
    <>
      <PageHeader title="Buku Kesalahan" />
      <Planned
        title="Belum ada kesalahan tercatat"
        icon={NotebookIcon}
        task="T-10"
        action={toBeranda}
      >
        Kesalahan dari latihanmu akan terkumpul di sini, bisa disaring per mapel
        dan bab.
      </Planned>
    </>
  )
}

export function Pengaturan() {
  return (
    <>
      <PageHeader title="Pengaturan" back="/profil" />
      <Planned title="Pengaturan sedang dibuat" icon={GearSixIcon} task="T-10">
        Nanti kamu bisa mengubah data, keluar, dan menghapus semua datamu di
        sini.
      </Planned>
    </>
  )
}

export function Mulai() {
  return (
    <>
      <PageHeader title="Data awal" />
      <Planned
        title="Isian data awal sedang dibuat"
        icon={IdentificationCardIcon}
        task="T-05"
        action={toBeranda}
      >
        Nama panggilan, jenjang, kelas, mapel pilihan, email orang tua, dan
        persetujuan.
      </Planned>
    </>
  )
}

export function Privasi() {
  return (
    <>
      <PageHeader title="Privasi" back="/" />
      <Planned
        title="Kebijakan privasi sedang ditulis"
        icon={ShieldCheckIcon}
        task="T-10"
      >
        Data apa yang disimpan, untuk apa, berapa lama, dan hak orang tua.
      </Planned>
    </>
  )
}

export function HapusData() {
  return (
    <>
      <PageHeader title="Hapus data anak" />
      <Planned
        title="Halaman untuk orang tua sedang dibuat"
        icon={ShieldCheckIcon}
        task="T-10"
      >
        Orang tua membuka halaman ini dari link di email, lalu menghapus semua
        data anaknya.
      </Planned>
    </>
  )
}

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

export function AdminAntrean() {
  return (
    <>
      <h2 className="sr-only">Antrean soal</h2>
      <Planned
        title="Antrean soal sedang dibuat"
        icon={ListChecksIcon}
        task="T-10"
        action={
          <Button asChild variant="outline">
            <Link to={`/admin/soal/${items[0].id}`}>Buka contoh soal</Link>
          </Button>
        }
      >
        Daftar soal draf untuk disetujui, dengan saringan mapel dan status.
      </Planned>
    </>
  )
}

export function AdminSoalBaru() {
  return (
    <>
      <h2 className="sr-only">Soal baru</h2>
      <Planned
        title="Formulir soal sedang dibuat"
        icon={FilePlusIcon}
        task="T-10"
      >
        Formulir untuk semua jenis soal, dengan pratinjau langsung seperti yang
        dilihat siswa.
      </Planned>
    </>
  )
}

export function AdminSoal() {
  const { id } = useParams()
  const item = items.find((i) => i.id === id)
  if (!item) {
    return (
      <EmptyState title="Soal tidak ditemukan" icon={MagnifyingGlassIcon}>
        Alamat ini tidak cocok dengan soal mana pun.
      </EmptyState>
    )
  }
  return (
    <>
      <h2 className="text-lg font-semibold">Ubah soal</h2>
      <p className="mt-2">{item.prompt}</p>
      <div className="mt-3 flex flex-wrap gap-1.5">
        <Badge variant="muted">{itemTypeLabels[item.item_type]}</Badge>
        <Badge variant="muted">
          {item.status === 'approved' ? 'Disetujui' : 'Draf'}
        </Badge>
      </div>
      <Planned
        title="Formulir ubah soal sedang dibuat"
        icon={FilePlusIcon}
        task="T-10"
      >
        Semua isian soal bisa diubah di sini, lalu disetujui atau ditolak.
      </Planned>
    </>
  )
}

export function AdminLaporan() {
  return (
    <>
      <h2 className="sr-only">Laporan</h2>
      <Planned
        title="Laporan sedang dibuat"
        icon={ChatCircleTextIcon}
        task="T-10"
      >
        Laporan dari siswa saat jawaban atau petunjuk AI terasa keliru.
      </Planned>
    </>
  )
}
