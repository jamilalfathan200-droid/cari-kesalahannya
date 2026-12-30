import {
  ArrowCounterClockwiseIcon,
  ChartBarIcon,
  GearSixIcon,
  ShieldCheckIcon,
  SignOutIcon,
} from '@phosphor-icons/react'
import { Link, useNavigate } from 'react-router'
import { PageHeader } from '@/components/layout/PageHeader'
import { BadgeList } from '@/components/patterns/BadgeList'
import { ChoiceGroup } from '@/components/patterns/form'
import { SubjectIcon } from '@/components/patterns/SubjectIcon'
import {
  EmptyState,
  LoadFailed,
  LoadingState,
} from '@/components/patterns/states'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Progress } from '@/components/ui/progress'
import { items } from '@/data/items'
import {
  dummyProfileLabels,
  dummyProfiles,
  type DummyProfileKey,
} from '@/data/profiles'
import { subjects } from '@/data/subjects'
import { subjectTint } from '@/components/patterns/subject-icons'
import { gradeLabel } from '@/lib/labels'
import { setPrototype, usePrototype, type DataView } from '@/lib/prototype'
import { useHistory } from '@/lib/queries'
import { useProfile, useSession } from '@/lib/session'
import { live } from '@/lib/supabase'
import { statsBySubject, summarizeAttempts } from '@/lib/stats'

// Every route, so the owner can open each page while it is still a placeholder.
const pages: [string, string][] = [
  ['/', 'Beranda'],
  ['/mapel/matematika', 'Mapel: Matematika'],
  [`/latihan/${items[0].chapter_id}`, 'Latihan satu bab'],
  [`/latih/${items[0].mistake_type_id}`, 'Latih satu jenis kesalahan'],
  ['/ulangan', 'Ulangan Pintar'],
  ['/ujian', 'Simulasi Ujian'],
  ['/foto', 'Foto PR'],
  ['/foto/contoh', 'Sesi foto'],
  ['/tangga/contoh', 'Batu loncatan'],
  ['/hapus-data?token=contoh', 'Hapus data (link di email lama)'],
  ['/buku-kesalahan', 'Buku Kesalahan'],
  ['/pengaturan', 'Pengaturan'],
  ['/privasi', 'Privasi'],
  ['/auth/callback', 'Proses masuk lewat email'],
  ['/halaman-yang-tidak-ada', 'Contoh alamat salah'],
]

const viewLabels: Record<DataView, string> = {
  sample: 'Riwayat contoh',
  empty: 'Siswa baru (kosong)',
  loading: 'Sedang memuat',
  error: 'Gagal memuat',
}

/** PRD F-08: total and accuracy per subject, from the student's own attempts. */
function SubjectStats() {
  const history = useHistory()
  if (history.state === 'loading') return <LoadingState />
  if (history.state === 'error') {
    return (
      <LoadFailed title="Hasil belum bisa dimuat" onRetry={history.retry} />
    )
  }
  const rows = statsBySubject(history.data)
  if (rows.length === 0) {
    return (
      <EmptyState
        title="Belum ada hasil"
        icon={ChartBarIcon}
        action={
          <Button asChild variant="outline">
            <Link to="/">Pilih mapel di Beranda</Link>
          </Button>
        }
      >
        Jumlah soal dan akurasi per mapel muncul di sini setelah kamu berlatih.
      </EmptyState>
    )
  }
  const total = summarizeAttempts(history.data)
  const sorted = rows
    .map((r) => ({
      ...r,
      subject: subjects.find((s) => s.id === r.subject_id),
    }))
    .sort(
      (a, b) => (a.subject?.sort_order ?? 99) - (b.subject?.sort_order ?? 99),
    )
  return (
    <>
      <p className="text-muted-foreground mt-1">
        {total.done} soal dikerjakan, akurasi {total.accuracy}%.
      </p>
      <ul className="mt-3 flex flex-col gap-2.5">
        {sorted.map((r) => (
          <li
            key={r.subject_id}
            style={subjectTint(r.subject?.color)}
            className="bg-subject flex items-center gap-3 rounded-[20px] border p-4"
          >
            {r.subject && (
              <SubjectIcon color={r.subject.color} icon={r.subject.icon} />
            )}
            <div className="min-w-0 flex-1">
              <div className="flex items-baseline justify-between gap-2">
                <p className="font-semibold">{r.subject?.name}</p>
                <p className="shrink-0">
                  <span className="text-lg font-bold">{r.accuracy}%</span>{' '}
                  <span className="text-muted-foreground text-sm">akurasi</span>
                </p>
              </div>
              <p className="text-muted-foreground text-sm">
                {r.done} soal dikerjakan
              </p>
              <Progress
                aria-hidden="true"
                value={r.accuracy ?? 0}
                className="mt-2"
              />
            </div>
          </li>
        ))}
      </ul>
      {!live && (
        <p className="text-muted-foreground mt-3 text-sm">
          Prototipe: ini riwayat contoh, bukan hasil latihanmu.
        </p>
      )}
    </>
  )
}

/** Silent while loading or failed: "Hasil per mapel" above already says so. */
function Badges() {
  const history = useHistory()
  if (history.state !== 'ready') return null
  return (
    <section aria-labelledby="lencana" className="mt-6">
      <h2 id="lencana" className="text-lg font-semibold">
        Lencana Detektif
      </h2>
      <BadgeList attempts={history.data} />
    </section>
  )
}

export default function Profil() {
  const { view } = usePrototype()
  const { admin } = useSession()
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
      <section aria-labelledby="hasil" className="mt-6">
        <h2 id="hasil" className="text-lg font-semibold">
          Hasil per mapel
        </h2>
        <SubjectStats />
      </section>
      <Badges />

      {live && admin && (
        <Button asChild variant="outline" className="mt-6 w-full">
          <Link to="/admin">
            <ShieldCheckIcon className="size-5" />
            Halaman admin
          </Link>
        </Button>
      )}

      {!live && (
        <section
          aria-labelledby="mode-prototipe"
          className="border-input mt-8 rounded-[20px] border border-dashed p-4"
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
              {(Object.keys(dummyProfileLabels) as DummyProfileKey[]).map(
                (k) => (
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
                ),
              )}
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

          <div className="mt-5">
            <ChoiceGroup<DataView>
              name="data-view"
              legend="Tampilan data"
              hint="Untuk melihat keadaan kosong, memuat, dan gagal di halaman yang memuat data."
              type="radio"
              options={(Object.keys(viewLabels) as DataView[]).map((v) => ({
                value: v,
                label: viewLabels[v],
              }))}
              value={[view]}
              onChange={([v]) => setPrototype({ view: v })}
            />
          </div>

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
      )}
    </>
  )
}
