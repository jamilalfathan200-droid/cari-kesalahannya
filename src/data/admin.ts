import { item, items } from '@/data/items'
import { usePrototype } from '@/lib/prototype'
import type { Item } from '@/types/domain'

// Prototype admin data: a few drafts for the review queue and some student
// reports. T-22 reads items and ai_reports from the database instead.

export const draftItems: Item[] = [
  item({
    id: 'draft-matematika-1',
    chapter_id: 'ch-matematika-8-3',
    item_type: 'step_error',
    check_method: 'math',
    difficulty: 1,
    prompt: 'Tentukan nilai x dari 3x - 4 = 11.',
    segments: ['3x = 11 - 4', '3x = 7', 'x = 7/3'],
    wrong_index: 0,
    correct_segment: '3x = 11 + 4',
    accepted_answers: ['3x = 15'],
    fix_options: ['3x = 11 + 4', '3x = 4 - 11', 'x = 11 + 4'],
    final_answer: '5',
    mistake_type_id: 'mt-matematika-sign_change',
    hint_1: 'Coba cek lagi langkah ke-1.',
    hint_2: 'Waktu -4 pindah ke ruas kanan, tandanya berubah jadi apa?',
    explanation:
      '-4 pindah ke ruas kanan menjadi +4, jadi 3x = 11 + 4 = 15. Lalu x = 15 : 3 = 5.',
    status: 'draft',
    created_by: 'ai',
    created_at: '2026-12-16T09:12:00+07:00',
  }),
  item({
    id: 'draft-bahasa-inggris-1',
    chapter_id: 'ch-bahasa-inggris-8-5',
    item_type: 'sentence_error',
    check_method: 'accepted_list',
    difficulty: 1,
    prompt: 'Ada satu kalimat yang tata bahasanya salah.',
    segments: [
      'Every morning, Budi wakes up at five.',
      'He brush his teeth.',
      'Then he has breakfast with his family.',
    ],
    wrong_index: 1,
    correct_segment: 'He brushes his teeth.',
    accepted_answers: ['brushes'],
    fix_options: [
      'He brushes his teeth.',
      'He brushing his teeth.',
      'He brushed his teeths.',
    ],
    mistake_type_id: 'mt-bahasa-inggris-sv_agreement',
    hint_1: 'Coba cek lagi kalimat ke-2.',
    hint_2:
      'Subjeknya "He". Dalam simple present, kata kerja "brush" untuk he berubah menjadi apa?',
    explanation:
      'Kata kerja yang berakhiran -sh ditambah -es untuk he, she, atau it: brush menjadi brushes.',
    status: 'draft',
    created_by: 'ai',
    created_at: '2026-12-16T09:14:00+07:00',
  }),
  item({
    id: 'draft-informatika-1',
    chapter_id: 'ch-informatika-10-7',
    item_type: 'code_error',
    check_method: 'accepted_list',
    difficulty: 2,
    prompt:
      'Program ini seharusnya mencetak huruf pertama dari nama. Ada satu baris yang salah.',
    segments: ['nama = "Sinta"', 'print(nama[1])'],
    wrong_index: 1,
    correct_segment: 'print(nama[0])',
    fix_options: ['print(nama[0])', 'print(nama[-1])', 'print(nama(0))'],
    final_answer: 'S',
    mistake_type_id: 'mt-informatika-index_start',
    hint_1: 'Coba cek lagi baris ke-2.',
    hint_2: 'Di Python, huruf pertama ada di indeks berapa?',
    explanation:
      'Indeks di Python dimulai dari 0, jadi huruf pertama adalah nama[0]. nama[1] adalah huruf kedua.',
    status: 'draft',
    created_by: 'human',
    created_at: '2026-12-15T19:40:00+07:00',
  }),
  item({
    id: 'draft-biologi-1',
    chapter_id: 'ch-biologi-8-1',
    item_type: 'order_error',
    check_method: 'order',
    difficulty: 2,
    prompt: 'Susun jalur darah dari jantung ke paru-paru dan kembali.',
    segments: [
      'Bilik kanan',
      'Paru-paru',
      'Serambi kiri',
      'Arteri pulmonalis',
      'Vena pulmonalis',
    ],
    correct_order: [0, 3, 1, 4, 2],
    mistake_type_id: 'mt-biologi-process_order',
    hint_1: 'Perhatikan bagian yang membawa darah keluar dari bilik kanan.',
    hint_2:
      'Arteri membawa darah meninggalkan jantung, vena membawanya kembali. Mana yang lebih dulu?',
    explanation:
      'Bilik kanan memompa darah lewat arteri pulmonalis ke paru-paru. Dari paru-paru, darah kembali lewat vena pulmonalis ke serambi kiri.',
    status: 'draft',
    created_by: 'ai',
    created_at: '2026-12-16T10:02:00+07:00',
  }),
  item({
    id: 'draft-ekonomi-1',
    chapter_id: 'ch-ekonomi-7-1',
    item_type: 'multiple_choice',
    check_method: 'choice',
    difficulty: 1,
    prompt:
      'Seorang siswa menulis: "Pasar tradisional tidak punya tawar-menawar." Pernyataan mana yang benar?',
    segments: ['Pasar tradisional tidak punya tawar-menawar.'],
    correct_segment: 'Di pasar tradisional, harga biasanya bisa ditawar.',
    fix_options: [
      'Di pasar tradisional, harga biasanya bisa ditawar.',
      'Di pasar tradisional, harga selalu sudah ditempel.',
      'Pasar tradisional hanya ada di kota besar.',
    ],
    mistake_type_id: 'mt-ekonomi-other',
    hint_1: 'Ingat saat belanja sayur di pasar dekat rumah.',
    hint_2:
      'Apakah penjual di pasar tradisional biasanya mau menurunkan harga kalau ditawar?',
    explanation:
      'Ciri pasar tradisional adalah adanya tawar-menawar antara penjual dan pembeli. Harga pas biasanya ada di pasar modern.',
    status: 'rejected',
    created_by: 'ai',
    created_at: '2026-12-14T08:30:00+07:00',
  }),
]

export type AiReport = {
  id: string
  /** What the student reported, e.g. "Petunjuk AI di foto PR". */
  what: string
  subject_id: string
  note: string | null
  /** Photo reports: the photo itself stays out of reach (TECH-PLAN §3 Storage). */
  fromPhoto: boolean
  created_at: string
}

export const sampleReports: AiReport[] = [
  {
    id: 'report-1',
    what: 'Petunjuk AI di foto PR',
    subject_id: 'sub-fisika',
    note: 'Katanya langkah 2 salah, padahal rumusnya sama dengan buku.',
    fromPhoto: true,
    created_at: '2026-12-16T20:15:00+07:00',
  },
  {
    id: 'report-2',
    what: 'Soal batu loncatan',
    subject_id: 'sub-matematika',
    note: null,
    fromPhoto: false,
    created_at: '2026-12-16T18:02:00+07:00',
  },
  {
    id: 'report-3',
    what: 'Hasil bacaan foto PR',
    subject_id: 'sub-kimia',
    note: 'Angka 2 kecil di H₂O terbaca jadi H2O biasa.',
    fromPhoto: true,
    created_at: '2026-12-15T21:47:00+07:00',
  },
]

/** All items an admin sees: the approved bank plus drafts and rejected ones. */
export const adminItems: Item[] = [...draftItems, ...items]

// shortcut: review decisions last until reload; T-22 saves status and reviewed_by.
const decisions = new Map<string, Item['status']>()

export const statusOf = (i: Item) => decisions.get(i.id) ?? i.status

export function decide(id: string, status: Item['status']) {
  decisions.set(id, status)
}

type Loaded<T> =
  { state: 'loading' } | { state: 'error' } | { state: 'ready'; rows: T[] }

/** Follows the prototype "Tampilan data" switch, like useHistory. */
function useSample<T>(rows: T[]): Loaded<T> {
  const { view } = usePrototype()
  if (view === 'loading') return { state: 'loading' }
  if (view === 'error') return { state: 'error' }
  return { state: 'ready', rows: view === 'empty' ? [] : rows }
}

export const useAdminItems = () => useSample(adminItems)
export const useReports = () => useSample(sampleReports)
