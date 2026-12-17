import {
  ArrowCounterClockwiseIcon,
  ChartBarIcon,
  GearSixIcon,
  SignOutIcon,
} from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { EmptyState } from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { items } from '@/data/items'
import {
  dummyProfileLabels,
  dummyProfiles,
  type DummyProfileKey,
} from '@/data/profiles'
import { gradeLabel } from '@/lib/labels'
import { setPrototype, useProfile, usePrototype } from '@/lib/prototype'

// Every route, so the owner can open each page while it is still a placeholder.
const pages: [string, string][] = [
  ['/', 'Beranda'],
  ['/mapel/matematika', 'Mapel: Matematika'],
  [`/latihan/${items[0].chapter_id}`, 'Latihan satu bab'],
  [`/latih/${items[0].mistake_type_id}`, 'Latih satu jenis kesalahan'],
  ['/foto', 'Foto PR'],
  ['/foto/contoh', 'Sesi foto'],
  ['/tangga/contoh', 'Batu loncatan'],
  ['/buku-kesalahan', 'Buku Kesalahan'],
  ['/pengaturan', 'Pengaturan'],
  ['/privasi', 'Privasi'],
  ['/hapus-data', 'Hapus data (untuk orang tua)'],
  ['/auth/callback', 'Proses masuk lewat email'],
  ['/halaman-yang-tidak-ada', 'Contoh alamat salah'],
]

export default function Profil() {
  const { admin } = usePrototype()
  const profile = useProfile()
  const navigate = useNavigate()

  return (
    <>
      <PageHeader
        title="Profil"
        action={
          <Button asChild variant="ghost" size="icon">
            <Link to="/pengaturan" aria-label="Pengaturan">
              <GearSixIcon className="size-6" />
            </Link>
          </Button>
        }
      />
      <div className="bg-card mt-5 flex items-center gap-3 rounded-[20px] border p-4">
        <span
          aria-hidden="true"
          className="bg-primary text-primary-foreground grid size-12 shrink-0 place-items-center rounded-full text-lg font-bold"
        >
          {profile.nickname.charAt(0).toUpperCase()}
        </span>
        <div>
          <p className="text-lg font-semibold">{profile.nickname}</p>
          <p className="text-muted-foreground text-sm">{gradeLabel(profile)}</p>
        </div>
      </div>
      <EmptyState title="Statistik belum ada" icon={ChartBarIcon}>
        Jumlah soal dan akurasi per mapel muncul di sini setelah kamu berlatih.
        Dibuat di T-10.
      </EmptyState>

      <section
        aria-labelledby="mode-prototipe"
        className="border-input rounded-[20px] border border-dashed p-4"
      >
        <h2 id="mode-prototipe" className="text-lg font-semibold">
          Mode prototipe (sementara)
        </h2>
        <p className="text-muted-foreground mt-1 text-sm">
          Hanya untuk mencoba tampilan. Bagian ini hilang setelah login
          sungguhan dibuat.
        </p>

        <fieldset className="mt-5">
          <legend className="font-medium">Coba sebagai</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(Object.keys(dummyProfileLabels) as DummyProfileKey[]).map((k) => (
              <Button
                key={k}
                size="sm"
                variant={
                  profile.id === dummyProfiles[k].id ? 'default' : 'outline'
                }
                aria-pressed={profile.id === dummyProfiles[k].id}
                onClick={() => setPrototype({ profile: dummyProfiles[k] })}
              >
                {dummyProfileLabels[k]}
              </Button>
            ))}
          </div>
        </fieldset>
        <Button
          variant="outline"
          className="mt-3"
          onClick={() => {
            setPrototype({ profile: null })
            navigate('/mulai')
          }}
        >
          <ArrowCounterClockwiseIcon className="size-5" />
          Isi ulang data awal
        </Button>

        <div className="mt-5 flex min-h-11 items-center gap-3">
          <Checkbox
            id="admin-menu"
            checked={admin}
            onCheckedChange={(v) => setPrototype({ admin: v === true })}
          />
          <Label htmlFor="admin-menu" className="text-base">
            Tampilkan menu admin
          </Label>
        </div>
        {admin && (
          <Button asChild variant="outline" className="mt-2">
            <Link to="/admin">Buka halaman admin</Link>
          </Button>
        )}

        <h3 className="mt-6 font-medium">Semua halaman</h3>
        <ul className="mt-1">
          {pages.map(([to, label]) => (
            <li key={to}>
              <Link
                to={to}
                className="text-primary focus-visible:ring-ring flex min-h-11 items-center rounded-md underline underline-offset-4 outline-none focus-visible:ring-[3px]"
              >
                {label}
              </Link>
            </li>
          ))}
        </ul>

        <Button
          variant="outline"
          className="mt-5 w-full"
          onClick={() => {
            setPrototype({ entered: false })
            navigate('/masuk')
          }}
        >
          <SignOutIcon className="size-5" />
          Kembali ke layar pembuka
        </Button>
      </section>
    </>
  )
}
