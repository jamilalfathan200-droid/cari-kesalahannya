import {
  BookOpenTextIcon,
  CameraIcon,
  CardsIcon,
  CaretDownIcon,
  ChartBarIcon,
  ChatCircleTextIcon,
  ClockCounterClockwiseIcon,
  CoatHangerIcon,
  CrosshairIcon,
  ExamIcon,
  FlameIcon,
  MagnifyingGlassIcon,
  NotebookIcon,
  FileArrowUpIcon,
  StairsIcon,
  StepsIcon,
  type Icon,
} from '@phosphor-icons/react'
import { Link } from 'react-router'
import { DetailLayout } from '@/components/layout/DetailLayout'
import { Button } from '@/components/ui/button'

type Feature = {
  name: string
  icon: Icon
  /** What it is for: one sentence, always visible. */
  use: string
  /** How to use it. Button names must match the ones on screen. */
  steps: string[]
  /** What the student gets. */
  result: string
  /** Leave out when it only opens from inside another feature. */
  open?: { to: string; label: string }
}

const beranda = { to: '/', label: 'Pilih mapel di Beranda' }
const foto = { to: '/foto', label: 'Buka Foto PR' }

// A new or changed feature is updated here too (docs/PRD.md section 5).
const groups: { id: string; title: string; tone: string; items: Feature[] }[] =
  [
    {
      id: 'latihan',
      title: 'Latihan soal',
      tone: 'bg-card',
      items: [
        {
          name: 'Cari kesalahan',
          icon: MagnifyingGlassIcon,
          use: 'Melatih kamu menemukan bagian yang salah di sebuah jawaban.',
          steps: [
            'Pilih mapel di Beranda, lalu pilih bab.',
            'Ketuk bagian yang menurutmu salah.',
            'Betulkan bagian itu.',
          ],
          result: 'Petunjuk kalau keliru, lalu pembahasan soalnya.',
          open: beranda,
        },
        {
          name: 'Naik tangga pelan-pelan',
          icon: StairsIcon,
          use: 'Membantu saat satu soal terasa terlalu sulit.',
          steps: [
            'Tombolnya muncul setelah petunjukmu habis.',
            'Kerjakan soal yang lebih mudah satu per satu.',
          ],
          result: '2 sampai 4 soal ringan, lalu kamu kembali ke soal awal.',
        },
        {
          name: 'Simulasi Ujian',
          icon: ExamIcon,
          use: 'Mencoba suasana ujian: ada batas waktu, tanpa petunjuk.',
          steps: [
            'Pilih mapel, bab, dan jumlah soal.',
            'Tekan "Mulai ujian" dan kerjakan sampai selesai.',
          ],
          result: 'Nilai, bab yang perlu dilatih, dan pembahasan semua soal.',
          open: { to: '/ujian', label: 'Buka Simulasi Ujian' },
        },
      ],
    },
    {
      id: 'foto',
      title: 'Bantuan PR',
      tone: 'bg-card',
      items: [
        {
          name: 'Periksa jawabanku',
          icon: CameraIcon,
          use: 'AI mencari kesalahan pertama di PR yang sudah kamu kerjakan.',
          steps: [
            'Buka Foto PR, pilih mapel dan "Periksa jawabanku".',
            'Foto soal beserta jawabanmu.',
            'Cocokkan hasil bacaannya, lalu tekan "Benar, periksa".',
          ],
          result: 'Petunjuk bertahap supaya kamu bisa membetulkan sendiri.',
          open: foto,
        },
        {
          name: 'Bimbing aku mengerjakan',
          icon: StepsIcon,
          use: 'AI menemani kamu mengerjakan soal yang belum bisa dijawab.',
          steps: [
            'Buka Foto PR, pilih mapel dan "Bimbing aku mengerjakan".',
            'Foto soalnya saja.',
            'Kerjakan tugas kecilnya satu per satu.',
          ],
          result:
            'Rumus, tugas tiap langkah, dan petunjuk sampai soalnya beres.',
          open: foto,
        },
      ],
    },
    {
      id: 'materi',
      title: 'Belajar materi',
      tone: 'bg-card-coral',
      items: [
        {
          name: 'Rangkuman bab',
          icon: BookOpenTextIcon,
          use: 'Memahami isi satu bab dengan bahasa santai.',
          steps: [
            'Pilih mapel di Beranda.',
            'Tekan "Baca rangkuman" di bawah nama bab.',
          ],
          result: 'Penjelasan, rumus, contoh soal, dan kesalahan yang sering.',
          open: beranda,
        },
        {
          name: 'Kartu hafalan',
          icon: CardsIcon,
          use: 'Menghafal istilah dan rumus satu bab.',
          steps: [
            'Buka rangkuman bab, lalu pilih "Kartu hafalan".',
            'Ingat dulu jawabannya, lalu ketuk kartunya supaya berbalik.',
            'Geser ke kanan kalau hafal, ke kiri kalau belum. Tombol di bawahnya sama saja.',
          ],
          result: '15 sampai 30 kartu. Yang belum hafal muncul lagi.',
          open: beranda,
        },
        {
          name: 'Tanya tutor AI',
          icon: ChatCircleTextIcon,
          use: 'Bertanya kalau ada bagian bab yang belum kamu pahami.',
          steps: [
            'Buka rangkuman bab, lalu tekan "Tanya tutor AI".',
            'Tulis pertanyaanmu.',
          ],
          result: 'Penjelasan dan langkah awal, bukan jawaban akhir.',
          open: beranda,
        },
        {
          name: 'Rangkum materi',
          icon: FileArrowUpIcon,
          use: 'Merangkum buku atau catatanmu sendiri.',
          steps: [
            'Foto materinya, atau unggah gambar atau PDF.',
            'Pilih mapel, lalu tekan tombol "Rangkum".',
            'Kalau mau berlatih, tekan "Buat soal".',
          ],
          result: 'Rangkuman, rumus, dan 5 sampai 15 soal dari materimu.',
          open: { to: '/halaman', label: 'Buka Rangkum materi' },
        },
      ],
    },
    {
      id: 'ulang',
      title: 'Ulang dan pantau',
      tone: 'bg-card',
      items: [
        {
          name: 'Target hari ini',
          icon: FlameIcon,
          use: 'Mengajak kamu belajar sedikit setiap hari.',
          steps: [
            'Kerjakan 5 soal sehari. Tiap soal selesai, satu bulatan dicap.',
            'Ketuk si C di Beranda untuk membaca ajakannya.',
          ],
          result: 'Jumlah soal hari ini dan berapa hari kamu beruntun.',
          open: { to: '/', label: 'Lihat di Beranda' },
        },
        {
          name: 'Ulangan Pintar',
          icon: ClockCounterClockwiseIcon,
          use: 'Mengulang soal yang pernah salah supaya tidak lupa.',
          steps: [
            'Lihat kartu Target hari ini di Beranda.',
            'Tekan "Ulang soal" kalau ada yang perlu diulang.',
          ],
          result: 'Soal lama muncul lagi setelah 1, 3, 7, dan 14 hari.',
          open: { to: '/ulangan', label: 'Buka Ulangan Pintar' },
        },
        {
          name: 'Buku Kesalahan',
          icon: NotebookIcon,
          use: 'Menyimpan semua soal yang pernah salah.',
          steps: [
            'Buka menu Buku.',
            'Saring menurut mapel, bab, atau jenis kesalahan.',
          ],
          result: 'Daftar soal yang salah beserta pembahasannya.',
          open: { to: '/buku-kesalahan', label: 'Buka Buku Kesalahan' },
        },
        {
          name: 'Latih ini',
          icon: CrosshairIcon,
          use: 'Melatih satu jenis kesalahan yang sering kamu buat.',
          steps: [
            'Lihat "Kesalahan yang sering kamu lewatkan" di Beranda.',
            'Tekan "Latih ini" di samping jenis kesalahannya.',
          ],
          result: 'Sampai 5 soal dengan jenis kesalahan yang sama.',
          open: { to: '/', label: 'Lihat di Beranda' },
        },
        {
          name: 'Profil dan lencana',
          icon: ChartBarIcon,
          use: 'Melihat kemajuan belajarmu.',
          steps: ['Buka menu Profil.'],
          result: 'Akurasi tiap mapel dan 8 lencana yang bisa kamu kumpulkan.',
          open: { to: '/profil', label: 'Buka Profil' },
        },
        {
          name: 'Dandani si C',
          icon: CoatHangerIcon,
          use: 'Memakaikan topi, kacamata, tas, dan lainnya ke si C.',
          steps: [
            'Kumpulkan lencana. Setiap lencana membuka satu barang.',
            'Tekan "Dandani si C" di kartu Target hari ini.',
            'Ketuk barangnya untuk memakai atau melepas.',
          ],
          result:
            'Si C tampil dengan barang pilihanmu di Beranda dan saat latihan. Pilihannya tersimpan di HP itu saja.',
          open: { to: '/dandani', label: 'Buka Dandani si C' },
        },
      ],
    },
  ]

export default function Panduan() {
  return (
    <DetailLayout title="Panduan fitur">
      <p>Ketuk satu fitur untuk melihat cara pakai dan hasilnya.</p>
      {groups.map(({ id, title, tone, items }) => (
        <section key={id} aria-labelledby={id} className="mt-7">
          <h2 id={id} className="text-lg font-semibold">
            {title}
          </h2>
          <ul className="mt-3 flex flex-col gap-3">
            {items.map((f) => (
              <li key={f.name}>
                <FeatureCard feature={f} tone={tone} />
              </li>
            ))}
          </ul>
        </section>
      ))}
    </DetailLayout>
  )
}

function FeatureCard({ feature, tone }: { feature: Feature; tone: string }) {
  const { name, icon: FeatureIcon, use, steps, result, open } = feature
  return (
    <details className={`group ${tone} rounded-[20px] border px-4`}>
      <summary className="focus-visible:ring-ring flex cursor-pointer items-center gap-3 rounded-md py-4 outline-none focus-visible:ring-[3px]">
        <span
          aria-hidden="true"
          className="bg-field text-primary grid size-11 shrink-0 place-items-center rounded-full"
        >
          <FeatureIcon className="size-6" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block leading-snug font-semibold">{name}</span>
          <span className="text-muted-foreground mt-0.5 block text-sm">
            {use}
          </span>
        </span>
        <CaretDownIcon
          aria-hidden="true"
          className="text-muted-foreground size-5 shrink-0 transition-transform group-open:rotate-180"
        />
      </summary>
      <div className="border-t pt-3 pb-4">
        <h3 className="text-sm font-semibold">Cara pakai</h3>
        <ol className="mt-1 list-decimal space-y-1 pl-5">
          {steps.map((s) => (
            <li key={s}>{s}</li>
          ))}
        </ol>
        <h3 className="mt-3 text-sm font-semibold">Hasilnya</h3>
        <p className="mt-1">{result}</p>
        {open && (
          <Button asChild size="sm" className="mt-4">
            <Link to={open.to}>{open.label}</Link>
          </Button>
        )}
      </div>
    </details>
  )
}
