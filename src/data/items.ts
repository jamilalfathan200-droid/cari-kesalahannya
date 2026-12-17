import type { Item } from '@/types/domain'

// The 10 example items from the original plan, one per subject, following the
// rules in docs/TECH-PLAN.md §2.2. T-16 seeds them into the database.
type ItemFields = Pick<
  Item,
  | 'id'
  | 'chapter_id'
  | 'item_type'
  | 'check_method'
  | 'difficulty'
  | 'prompt'
  | 'segments'
  | 'mistake_type_id'
  | 'hint_1'
  | 'hint_2'
  | 'explanation'
> &
  Partial<Item>

const CREATED = '2026-12-17T00:00:00+07:00'

/** Fills the fields most items leave empty. Also used by the admin sample drafts. */
export function item(fields: ItemFields): Item {
  return {
    wrong_index: null,
    correct_segment: null,
    accepted_answers: [],
    fix_options: null,
    correct_order: null,
    final_answer: null,
    status: 'approved',
    created_by: 'human',
    reviewed_by: null,
    reviewed_at: null,
    created_at: CREATED,
    updated_at: CREATED,
    ...fields,
  }
}

export const items: Item[] = [
  item({
    id: 'item-matematika-1',
    chapter_id: 'ch-matematika-8-1',
    item_type: 'step_error',
    check_method: 'math',
    difficulty: 1,
    prompt: 'Tentukan nilai x dari 2x + 5 = 13.',
    segments: ['2x = 13 + 5', '2x = 18', 'x = 9'],
    wrong_index: 0,
    correct_segment: '2x = 13 - 5',
    accepted_answers: ['2x = 8'],
    fix_options: ['2x = 13 - 5', '2x = 5 - 13', 'x = 13 - 5'],
    final_answer: '4',
    mistake_type_id: 'mt-matematika-sign_change',
    hint_1: 'Coba cek lagi langkah ke-1.',
    hint_2: 'Waktu +5 pindah ke ruas kanan, tandanya berubah jadi apa?',
    explanation:
      '+5 pindah ke ruas kanan menjadi -5, jadi 2x = 13 - 5 = 8. Lalu x = 8 : 2 = 4.',
  }),
  item({
    id: 'item-fisika-1',
    chapter_id: 'ch-fisika-11-1',
    item_type: 'step_error',
    check_method: 'math',
    difficulty: 2,
    prompt:
      'Sebuah mobil melaju 72 km/jam, lalu direm sampai berhenti dalam 4 sekon. Berapa perlambatannya?',
    segments: [
      'v₀ = 72 km/jam, v = 0, t = 4 s',
      'a = (v₀ - v) / t',
      'a = 72 / 4 = 18 m/s²',
    ],
    wrong_index: 2,
    correct_segment: 'a = 20 / 4 = 5 m/s²',
    accepted_answers: ['a = 5 m/s²', 'a = 5 m/s^2'],
    fix_options: [
      'a = 20 / 4 = 5 m/s²',
      'a = 72 / 3,6 = 20 m/s²',
      'a = 4 / 20 = 0,2 m/s²',
    ],
    final_answer: '5 m/s^2',
    mistake_type_id: 'mt-fisika-unit_conversion',
    hint_1: 'Coba cek lagi langkah ke-3.',
    hint_2:
      'Angka 72 itu satuannya km/jam. Apakah sudah cocok dengan m/s² di hasilnya?',
    explanation:
      '72 km/jam harus diubah dulu ke m/s: 72 : 3,6 = 20 m/s. Jadi a = 20 / 4 = 5 m/s².',
  }),
  item({
    id: 'item-kimia-1',
    chapter_id: 'ch-kimia-10-1',
    item_type: 'multiple_choice',
    check_method: 'choice',
    difficulty: 1,
    prompt:
      'Seorang siswa menulis: "H₂ + O₂ → H₂O sudah setara." Persamaan mana yang benar-benar setara?',
    segments: ['H₂ + O₂ → H₂O sudah setara.'],
    correct_segment: '2H₂ + O₂ → 2H₂O',
    fix_options: ['2H₂ + O₂ → 2H₂O', 'H₂ + O₂ → 2H₂O', '2H₂ + 2O₂ → 2H₂O'],
    mistake_type_id: 'mt-kimia-unbalanced',
    hint_1: 'Hitung atom O di ruas kiri dan di ruas kanan.',
    hint_2:
      'Di kiri ada 2 atom O, di kanan cuma 1. Koefisien berapa yang perlu ditulis di depan H₂O, lalu di depan H₂?',
    explanation:
      'Beri koefisien 2 di depan H₂O supaya atom O sama-sama 2. Atom H di kanan jadi 4, jadi H₂ di kiri juga diberi 2: 2H₂ + O₂ → 2H₂O.',
  }),
  item({
    id: 'item-biologi-1',
    chapter_id: 'ch-biologi-8-1',
    item_type: 'order_error',
    check_method: 'order',
    difficulty: 1,
    prompt: 'Susun jalur makanan di saluran pencernaan manusia.',
    segments: ['Mulut', 'Kerongkongan', 'Lambung', 'Usus besar', 'Usus halus'],
    correct_order: [0, 1, 2, 4, 3],
    mistake_type_id: 'mt-biologi-process_order',
    hint_1: 'Perhatikan dua bagian terakhir.',
    hint_2:
      'Sari makanan diserap lebih dulu, baru sisa airnya. Bagian mana yang menyerap sari makanan?',
    explanation:
      'Dari lambung, makanan masuk ke usus halus untuk diserap sarinya. Sisanya baru masuk ke usus besar.',
  }),
  item({
    id: 'item-ekonomi-1',
    chapter_id: 'ch-ekonomi-11-1',
    item_type: 'sentence_error',
    check_method: 'accepted_list',
    difficulty: 1,
    prompt: 'Baca penjelasan tentang hukum permintaan ini.',
    segments: [
      'Hukum permintaan menjelaskan hubungan harga dengan jumlah barang yang diminta.',
      'Jika harga naik, permintaan juga naik.',
      'Hukum ini berlaku jika faktor lain dianggap tetap (ceteris paribus).',
    ],
    wrong_index: 1,
    correct_segment: 'Jika harga naik, permintaan turun.',
    accepted_answers: [
      'Jika harga naik, permintaan akan turun.',
      'Jika harga naik, jumlah barang yang diminta turun.',
    ],
    fix_options: [
      'Jika harga naik, permintaan turun.',
      'Jika harga turun, permintaan juga turun.',
      'Jika harga naik, permintaan tetap.',
    ],
    mistake_type_id: 'mt-ekonomi-demand_law',
    hint_1: 'Coba cek lagi kalimat ke-2.',
    hint_2:
      'Kalau harga jajanan favoritmu naik, kamu cenderung membeli lebih banyak atau lebih sedikit?',
    explanation:
      'Menurut hukum permintaan, harga naik membuat jumlah barang yang diminta turun, selama faktor lain tetap.',
  }),
  item({
    id: 'item-geografi-1',
    chapter_id: 'ch-geografi-8-1',
    item_type: 'step_error',
    check_method: 'math',
    difficulty: 2,
    prompt:
      'Jarak dua kota di peta 5 cm. Skala peta 1:100.000. Berapa jarak sebenarnya?',
    segments: [
      'Jarak sebenarnya = jarak peta × penyebut skala',
      '= 5 cm × 100.000 = 500.000 cm',
      '= 500 m',
    ],
    wrong_index: 2,
    correct_segment: '= 5 km',
    accepted_answers: ['5 km', '5.000 m', '5000 m'],
    fix_options: ['= 5 km', '= 50 km', '= 0,5 km'],
    final_answer: '5 km',
    mistake_type_id: 'mt-geografi-scale_calc',
    hint_1: 'Coba cek lagi langkah ke-3.',
    hint_2: '1 m sama dengan 100 cm. Jadi 500.000 cm itu berapa meter?',
    explanation:
      '500.000 cm : 100 = 5.000 m, dan 5.000 m = 5 km. Jawaban 500 m terjadi karena salah membagi.',
  }),
  item({
    id: 'item-sosiologi-1',
    chapter_id: 'ch-sosiologi-11-1',
    item_type: 'multiple_choice',
    check_method: 'choice',
    difficulty: 1,
    prompt:
      'Seorang siswa menulis: "Guru yang naik jabatan menjadi kepala sekolah mengalami mobilitas horizontal." Pernyataan mana yang benar?',
    segments: [
      'Guru yang naik jabatan menjadi kepala sekolah mengalami mobilitas horizontal.',
    ],
    correct_segment: 'Itu mobilitas vertikal naik, karena statusnya naik.',
    fix_options: [
      'Itu mobilitas vertikal naik, karena statusnya naik.',
      'Itu mobilitas horizontal, karena ia tetap bekerja di sekolah.',
      'Itu mobilitas antargenerasi, karena terjadi pada orang dewasa.',
    ],
    mistake_type_id: 'mt-sosiologi-term_swap',
    hint_1: 'Apakah status guru itu naik, turun, atau tetap setara?',
    hint_2:
      'Mobilitas horizontal berarti pindah ke posisi yang setara. Apakah kepala sekolah setara dengan guru?',
    explanation:
      'Kepala sekolah punya status lebih tinggi dari guru, jadi ini mobilitas vertikal naik. Contoh mobilitas horizontal: guru pindah mengajar ke sekolah lain.',
  }),
  item({
    id: 'item-bahasa-indonesia-1',
    chapter_id: 'ch-bahasa-indonesia-8-1',
    item_type: 'sentence_error',
    check_method: 'accepted_list',
    difficulty: 1,
    prompt: 'Ada satu kalimat dengan kesalahan penulisan.',
    segments: [
      'Setiap Minggu pagi, Rani membantu ibunya.',
      'Dia pergi kepasar.',
      'Di sana ia membeli sayur dan ikan.',
    ],
    wrong_index: 1,
    correct_segment: 'Dia pergi ke pasar.',
    accepted_answers: ['ke pasar'],
    fix_options: [
      'Dia pergi ke pasar.',
      'Dia pergi ke-pasar.',
      'Dia pergi kepasar-pasar.',
    ],
    mistake_type_id: 'mt-bahasa-indonesia-preposition',
    hint_1: 'Coba cek lagi kalimat ke-2.',
    hint_2:
      'Kata "ke" di situ menunjukkan tempat. Ditulis menyatu atau terpisah?',
    explanation:
      'Kata depan "ke" yang menunjukkan tempat ditulis terpisah dari kata sesudahnya: ke pasar, ke sekolah.',
  }),
  item({
    id: 'item-bahasa-inggris-1',
    chapter_id: 'ch-bahasa-inggris-8-1',
    item_type: 'sentence_error',
    check_method: 'accepted_list',
    difficulty: 1,
    prompt: 'Ada satu kalimat yang tata bahasanya salah.',
    segments: [
      'My sister is a student.',
      'She go to school every day.',
      'She likes math very much.',
    ],
    wrong_index: 1,
    correct_segment: 'She goes to school every day.',
    accepted_answers: ['goes'],
    fix_options: [
      'She goes to school every day.',
      'She going to school every day.',
      'She gone to school every day.',
    ],
    mistake_type_id: 'mt-bahasa-inggris-sv_agreement',
    hint_1: 'Coba cek lagi kalimat ke-2.',
    hint_2:
      'Subjeknya "She". Dalam simple present, kata kerja "go" untuk she berubah menjadi apa?',
    explanation:
      'Untuk subjek he, she, atau it dalam simple present, kata kerja ditambah -s atau -es: go menjadi goes.',
  }),
  item({
    id: 'item-informatika-1',
    chapter_id: 'ch-informatika-10-1',
    item_type: 'code_error',
    check_method: 'accepted_list',
    difficulty: 1,
    prompt:
      'Program ini seharusnya mencetak angka 0 sampai 9. Ada satu baris yang salah.',
    segments: ['for i in range(1, 10):', '    print(i)', 'print("Selesai")'],
    wrong_index: 0,
    correct_segment: 'for i in range(10):',
    accepted_answers: ['for i in range(0, 10):'],
    fix_options: [
      'for i in range(10):',
      'for i in range(1, 11):',
      'for i in range(0, 9):',
    ],
    mistake_type_id: 'mt-informatika-loop_range',
    hint_1: 'Coba cek lagi baris ke-1.',
    hint_2: 'range(1, 10) dimulai dari angka berapa? Angka berapa yang hilang?',
    explanation:
      'range(1, 10) menghasilkan 1 sampai 9, jadi angka 0 tidak tercetak. Pakai range(10) atau range(0, 10).',
  }),
]
