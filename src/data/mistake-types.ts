import type { MistakeType, SubjectSlug } from '@/types/domain'
import { subjects } from './subjects'

// Mistake labels per subject, from the original plan's table. Every subject
// also gets "other" (TECH-PLAN §3). The seed in T-15 copies these.
const rows: [SubjectSlug, string, string, string][] = [
  [
    'matematika',
    'sign_change',
    'Lupa ganti tanda saat pindah ruas',
    'Saat suku pindah ruas, tanda + berubah menjadi - dan sebaliknya.',
  ],
  [
    'matematika',
    'order_of_operations',
    'Urutan operasi salah',
    'Kerjakan yang di dalam kurung dulu, lalu pangkat, kali dan bagi, baru tambah dan kurang.',
  ],
  [
    'matematika',
    'fraction_add',
    'Penyebut pecahan ikut dijumlah',
    'Samakan penyebutnya dulu, lalu jumlahkan pembilangnya saja.',
  ],
  [
    'matematika-lanjut',
    'sign_change',
    'Tanda plus dan minus tertukar',
    'Periksa tanda setiap suku saat memakai rumus, membuka kurung, atau memindahkan ruas.',
  ],
  [
    'fisika',
    'unit_conversion',
    'Satuan tidak dikonversi',
    'Ubah semua besaran ke satuan SI sebelum menghitung. Dari km/jam ke m/s: bagi 3,6.',
  ],
  [
    'fisika',
    'formula_swap',
    'Rumus tertukar',
    'Tulis dulu besaran yang diketahui dan ditanya, lalu pilih rumus yang memuat semuanya.',
  ],
  [
    'kimia',
    'unbalanced',
    'Reaksi belum setara',
    'Jumlah setiap jenis atom di ruas kiri harus sama dengan di ruas kanan.',
  ],
  [
    'kimia',
    'mole_calc',
    'Salah hitung mol',
    'Mol = massa dibagi massa molekul relatif (Mr).',
  ],
  [
    'biologi',
    'process_order',
    'Urutan proses tertukar',
    'Ikuti jalannya proses dari awal sampai akhir, satu tahap demi satu tahap.',
  ],
  [
    'biologi',
    'cause_effect',
    'Sebab dan akibat terbalik',
    'Tanyakan: mana yang terjadi lebih dulu dan menyebabkan yang lain?',
  ],
  [
    'ekonomi',
    'demand_law',
    'Hukum permintaan terbalik',
    'Jika harga naik, jumlah barang yang diminta turun, selama faktor lain tetap.',
  ],
  [
    'ekonomi',
    'debit_credit',
    'Debit dan kredit tertukar',
    'Harta bertambah dicatat di debit; utang dan modal bertambah dicatat di kredit.',
  ],
  [
    'geografi',
    'scale_calc',
    'Salah hitung skala',
    'Jarak sebenarnya = jarak peta × penyebut skala, lalu ubah ke satuan yang diminta.',
  ],
  [
    'geografi',
    'process_order',
    'Urutan proses alam tertukar',
    'Ikuti urutan prosesnya, misalnya siklus air: penguapan, pengembunan, hujan.',
  ],
  [
    'sosiologi',
    'term_swap',
    'Istilah tertukar',
    'Mobilitas vertikal berarti status naik atau turun; mobilitas horizontal berarti pindah ke posisi yang setara.',
  ],
  [
    'sosiologi',
    'concept_example',
    'Contoh tidak sesuai konsep',
    'Cocokkan ciri pada contoh dengan definisi konsepnya.',
  ],
  [
    'bahasa-indonesia',
    'preposition',
    'Kata depan di/ke ditulis salah',
    'Kata depan di dan ke yang menunjukkan tempat ditulis terpisah: di rumah, ke pasar.',
  ],
  [
    'bahasa-indonesia',
    'capitalization',
    'Huruf kapital salah',
    'Huruf kapital dipakai di awal kalimat dan untuk nama orang, tempat, hari, dan bulan.',
  ],
  [
    'bahasa-inggris',
    'sv_agreement',
    'Kata kerja tidak cocok dengan subjek',
    'Dalam simple present, subjek he, she, atau it memakai kata kerja + s/es (She goes).',
  ],
  [
    'bahasa-inggris',
    'tense',
    'Tenses salah',
    'Lihat keterangan waktunya: every day berarti simple present, yesterday berarti simple past.',
  ],
  [
    'informatika',
    'loop_range',
    'Batas perulangan salah',
    'range(n) menghasilkan angka 0 sampai n - 1.',
  ],
  [
    'informatika',
    'index_start',
    'Indeks mulai dari 1, bukan 0',
    'Di Python, elemen pertama list ada di indeks 0.',
  ],
]

export const mistakeTypes: MistakeType[] = [
  ...rows,
  ...subjects.map(({ slug }): [SubjectSlug, string, string, string] => [
    slug,
    'other',
    'Kesalahan lain',
    'Baca lagi soalnya pelan-pelan dan cek setiap bagian.',
  ]),
].map(([slug, code, label_id, hint_rule]) => ({
  id: `mt-${slug}-${code}`,
  subject_id: `sub-${slug}`,
  code,
  label_id,
  hint_rule,
}))
