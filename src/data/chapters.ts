import type { Chapter, Level, SubjectSlug } from '@/types/domain'

// Every chapter of grades 7-12, in book order, from docs/BAB.md (Kurikulum
// Merdeka Buku Siswa; see the sources and open checks there).
// SMP IPA and IPS are one book each: every chapter carries the discipline it
// is filed under, and sort_order keeps the book's chapter number.
// Chapters added in T-62 (from CP 2025) come after the book's own chapters.
// Always append: a chapter's id holds its place in the list.

type Row = [SubjectSlug, Level, number, string, number]

/** One subject's book: chapters in order. */
const book = (
  slug: SubjectSlug,
  level: Level,
  grade: number,
  titles: string[],
): Row[] => titles.map((t, i) => [slug, level, grade, t, i + 1])

/** One SMP IPA or IPS book: [discipline, title] in order. */
const mixed = (grade: number, list: [SubjectSlug, string][]): Row[] =>
  list.map(([slug, t], i) => [slug, 'SMP', grade, t, i + 1])

const rows: Row[] = [
  // Matematika
  ...book('matematika', 'SMP', 7, [
    'Bilangan Bulat',
    'Bilangan Rasional',
    'Rasio',
    'Bentuk Aljabar',
    'Kesebangunan',
    'Data dan Diagram',
    'Aritmetika Sosial',
    'Garis dan Sudut',
  ]),
  ...book('matematika', 'SMP', 8, [
    'Bilangan Berpangkat',
    'Teorema Pythagoras',
    'Persamaan dan Pertidaksamaan Linear Satu Variabel',
    'Relasi dan Fungsi',
    'Persamaan Garis Lurus',
    'Statistika',
    'Pola Bilangan',
    'Lingkaran',
  ]),
  ...book('matematika', 'SMP', 9, [
    'Sistem Persamaan Linear Dua Variabel',
    'Bangun Ruang',
    'Transformasi Geometri',
    'Peluang dan Pemilihan Sampel',
    'Kekongruenan dan Kesebangunan',
  ]),
  ...book('matematika', 'SMA', 10, [
    'Eksponen dan Logaritma',
    'Barisan dan Deret',
    'Vektor dan Operasinya',
    'Trigonometri',
    'Sistem Persamaan dan Pertidaksamaan Linear',
    'Fungsi Kuadrat',
    'Statistika',
    'Peluang',
    'Persamaan Kuadrat',
    'Fungsi Eksponen',
  ]),
  ...book('matematika', 'SMA', 11, [
    'Komposisi Fungsi dan Fungsi Invers',
    'Lingkaran',
    'Statistika',
  ]),
  ...book('matematika', 'SMA', 12, [
    'Barisan dan Deret',
    'Investasi dan Pinjaman',
    'Kaidah Pencacahan',
    'Peluang',
    'Transformasi Fungsi',
    'Busur dan Juring Lingkaran',
  ]),

  // Matematika Tingkat Lanjut (elective, grades 11-12)
  ...book('matematika-lanjut', 'SMA', 11, [
    'Bilangan Kompleks',
    'Polinomial',
    'Matriks',
    'Transformasi Geometri dengan Matriks',
    'Fungsi dan Pemodelannya',
    'Identitas Trigonometri, Aturan Sinus dan Cosinus',
    'Vektor pada Bidang Datar',
  ]),
  ...book('matematika-lanjut', 'SMA', 12, [
    'Geometri Analitik',
    'Limit Fungsi',
    'Turunan Fungsi',
    'Integral',
    'Distribusi Peluang',
  ]),

  // IPA SMP (Fisika, Kimia, Biologi in one book)
  ...mixed(7, [
    ['fisika', 'Hakikat Ilmu Sains dan Metode Ilmiah'],
    ['kimia', 'Zat dan Perubahannya'],
    ['fisika', 'Suhu, Kalor, dan Pemuaian'],
    ['fisika', 'Gerak dan Gaya'],
    ['biologi', 'Karakteristik dan Klasifikasi Makhluk Hidup'],
    ['biologi', 'Ekologi dan Pelestarian Lingkungan'],
    ['fisika', 'Bumi dan Tata Surya'],
  ]),
  ...mixed(8, [
    [
      'biologi',
      'Struktur dan Fungsi Tubuh (I): Pencernaan dan Peredaran Darah',
    ],
    ['biologi', 'Struktur dan Fungsi Tubuh (II): Pernapasan dan Ekskresi'],
    ['fisika', 'Usaha, Energi, dan Pesawat Sederhana'],
    ['fisika', 'Teknologi Penerapan Tekanan pada Zat'],
    ['fisika', 'Manfaat Gelombang dan Cahaya bagi Manusia'],
    ['kimia', 'Pemisahan Campuran di Sekitar Kita'],
    ['biologi', 'Tanah bagi Kehidupan Berkelanjutan'],
    ['biologi', 'Pengenalan Sel'],
    ['biologi', 'Sistem Gerak Manusia'],
    ['kimia', 'Unsur, Senyawa, dan Campuran'],
    ['kimia', 'Zat Aditif dan Zat Adiktif'],
    ['fisika', 'Struktur Bumi dan Perkembangannya'],
  ]),
  ...mixed(9, [
    ['biologi', 'Pertumbuhan dan Perkembangan'],
    ['biologi', 'Sistem Koordinasi, Reproduksi, dan Homeostasis Manusia'],
    ['fisika', 'Tekanan'],
    ['fisika', 'Listrik, Magnet, dan Sumber Energi Alternatif'],
    ['kimia', 'Reaksi-Reaksi Kimia dan Dinamikanya'],
    ['biologi', 'Pewarisan Sifat dan Bioteknologi'],
    ['biologi', 'Isu-Isu Lingkungan'],
  ]),

  // IPS SMP (Ekonomi, Geografi in one book)
  ...mixed(7, [
    ['geografi', 'Kehidupan Sosial dan Kondisi Lingkungan Sekitar'],
    ['geografi', 'Keberagaman Lingkungan Sekitar'],
    ['ekonomi', 'Potensi Ekonomi Lingkungan'],
    ['ekonomi', 'Pemberdayaan Masyarakat'],
    ['ekonomi', 'Harga, Pasar, dan Lembaga Keuangan'],
  ]),
  ...mixed(8, [
    ['geografi', 'Kondisi Geografis dan Pelestarian Sumber Daya Alam'],
    ['ekonomi', 'Kemajemukan Masyarakat Indonesia'],
    ['ekonomi', 'Nasionalisme dan Jati Diri Bangsa'],
    ['ekonomi', 'Pembangunan Perekonomian Indonesia'],
  ]),
  ...mixed(9, [
    ['geografi', 'Manusia dan Perubahan'],
    ['ekonomi', 'Perkembangan Ekonomi Digital'],
    ['ekonomi', 'Tantangan Pembangunan Indonesia'],
    ['geografi', 'Kerja Sama Dunia'],
  ]),

  // Fisika SMA
  ...book('fisika', 'SMA', 10, [
    'Pengukuran dalam Kerja Ilmiah',
    'Energi Terbarukan',
    'Pemanasan Global: Konsep dan Solusi',
    'Gerak Dua Dimensi',
  ]),
  ...book('fisika', 'SMA', 11, [
    'Vektor',
    'Kinematika',
    'Dinamika Gerak Partikel',
    'Fluida',
    'Gelombang, Bunyi, dan Cahaya',
    'Kalor',
    'Termodinamika',
    'Usaha, Energi, dan Momentum',
    'Momen Gaya dan Kesetimbangan Benda Tegar',
  ]),
  ...book('fisika', 'SMA', 12, [
    'Listrik Statis',
    'Listrik Arus Searah',
    'Kemagnetan',
    'Arus Bolak-Balik',
    'Gelombang Elektromagnetik',
    'Pengantar Fisika Modern',
    'Relativitas',
    'Gejala Kuantum',
    'Fisika Inti dan Radioaktivitas',
    'Pengantar Instrumen Digital',
  ]),

  // Kimia SMA
  ...book('kimia', 'SMA', 10, [
    'Kimia Hijau dalam Pembangunan Berkelanjutan 2030',
    'Hukum Dasar Kimia di Sekitar Kita',
    'Struktur Atom dan Keunggulan Nanomaterial',
    'Konsep Mol dan Stoikiometri',
  ]),
  ...book('kimia', 'SMA', 11, [
    'Struktur Atom dan Sistem Periodik Unsur',
    'Ikatan Kimia',
    'Stoikiometri',
    'Hidrokarbon',
    'Termokimia',
    'Laju Reaksi',
    'Kesetimbangan Kimia',
  ]),
  ...book('kimia', 'SMA', 12, [
    'Larutan dan Koloid',
    'Elektrokimia',
    'Gugus Fungsi dalam Senyawa Karbon',
    'Makromolekul Organik',
    'Sifat Koligatif dan Daya Hantar Larutan',
  ]),

  // Biologi SMA
  ...book('biologi', 'SMA', 10, [
    'Keanekaragaman Hayati',
    'Virus dan Peranannya',
    'Inovasi Teknologi Biologi',
    'Komponen Ekosistem dan Interaksinya',
    'Perubahan dan Pelestarian Lingkungan Hidup',
    'Bakteri dan Jamur',
  ]),
  ...book('biologi', 'SMA', 11, [
    'Sel',
    'Struktur dan Fungsi Jaringan',
    'Sistem Sirkulasi',
    'Sistem Pencernaan',
    'Sistem Pertahanan Tubuh terhadap Penyakit',
    'Sistem Koordinasi',
    'Sistem Reproduksi',
    'Tumbuh Kembang Makhluk Hidup',
    'Pergerakan Zat melalui Membran Sel',
    'Sistem Pernapasan',
    'Sistem Ekskresi',
    'Sistem Gerak',
  ]),
  ...book('biologi', 'SMA', 12, [
    'Enzim dan Metabolisme',
    'Genetik dan Pewarisan Sifat',
    'Teori Evolusi',
    'Inovasi Bioteknologi',
    'Pembelahan Sel',
  ]),

  // Ekonomi SMA
  ...book('ekonomi', 'SMA', 10, [
    'Konsep Dasar Ilmu Ekonomi',
    'Permasalahan Ekonomi dalam Sistem Ekonomi',
    'Peran Pelaku Ekonomi dalam Kegiatan Ekonomi',
    'Terbentuknya Harga Pasar',
    'Lembaga Jasa Keuangan dalam Perekonomian Indonesia',
    'Bank Sentral, Sistem Pembayaran, dan Alat Pembayaran',
  ]),
  ...book('ekonomi', 'SMA', 11, [
    'Badan Usaha dalam Perekonomian',
    'Pendapatan Nasional dan Kesenjangan Ekonomi',
    'Ketenagakerjaan',
    'Teori Uang, Indeks Harga, dan Inflasi',
    'Kebijakan Moneter dan Kebijakan Fiskal',
    'Perpajakan',
  ]),
  ...book('ekonomi', 'SMA', 12, [
    'Pertumbuhan dan Pembangunan Ekonomi',
    'Ekonomi Internasional',
    'APBN dan APBD',
    'Persamaan Dasar dan Siklus Akuntansi',
    'Laporan Keuangan',
  ]),

  // Geografi SMA
  ...book('geografi', 'SMA', 10, [
    'Pengetahuan Dasar Geografi',
    'Dasar-Dasar Pemetaan, Penginderaan Jauh, dan SIG',
    'Penelitian Geografi',
    'Bumi sebagai Ruang Kehidupan',
    'Dinamika Litosfer',
    'Dinamika Atmosfer',
    'Dinamika Hidrosfer',
  ]),
  ...book('geografi', 'SMA', 11, [
    'Posisi Strategis Indonesia dan Potensi Sumber Daya Alam',
    'Keragaman Hayati',
    'Lingkungan dan Kependudukan',
    'Mitigasi dan Adaptasi Kebencanaan',
  ]),
  ...book('geografi', 'SMA', 12, [
    'Pengembangan Wilayah, Tata Ruang, dan Kebahagiaan',
    'Pembangunan Wilayah, Revolusi Industri, dan Kesejahteraan',
    'Dinamika Kerja Sama Antarnegara dan Ketahanan Wilayah Indonesia',
  ]),

  // Sosiologi SMA
  ...book('sosiologi', 'SMA', 10, [
    'Pengantar Sosiologi',
    'Penelitian Sosial',
    'Identitas Diri, Tindakan Sosial, dan Hubungan Sosial',
    'Lembaga Sosial',
    'Gejala Sosial dalam Masyarakat Multikultural',
  ]),
  ...book('sosiologi', 'SMA', 11, [
    'Kelompok Sosial',
    'Permasalahan Sosial Akibat Pengelompokan Sosial',
    'Konflik Sosial',
    'Membangun Harmoni Sosial',
  ]),
  ...book('sosiologi', 'SMA', 12, [
    'Perubahan Sosial',
    'Globalisasi dan Masyarakat Digital',
    'Masalah Sosial Akibat Globalisasi dan Era Digital',
    'Pemberdayaan Komunitas Berbasis Kearifan Lokal',
  ]),

  // Bahasa Indonesia
  ...book('bahasa-indonesia', 'SMP', 7, [
    'Jelajah Nusantara',
    'Berkelana di Dunia Imajinasi',
    'Hal yang Baik bagi Tubuh',
    'Aksi Nyata Para Pelindung Bumi',
    'Membuka Gerbang Dunia',
    'Sampaikan melalui Surat',
  ]),
  ...book('bahasa-indonesia', 'SMP', 8, [
    'Menulis Teks Laporan Hasil Observasi',
    'Membuat Iklan, Slogan, dan Poster',
    'Menulis Artikel Ilmiah Populer',
    'Mengulas Karya Fiksi',
    'Menciptakan Puisi',
    'Menulis Teks Pidato',
  ]),
  ...book('bahasa-indonesia', 'SMP', 9, [
    'Demi Keluarga',
    'Buku-Buku Berbicara',
    'Komunikasi Ujung Jari',
    'Dari Hobi Menjadi Pundi-Pundi',
    'Menuju Laut',
    'Merencanakan Masa Depan',
  ]),
  ...book('bahasa-indonesia', 'SMA', 10, [
    'Mengungkap Fakta Alam secara Objektif',
    'Mengungkapkan Kritik lewat Humor',
    'Nilai dalam Cerita Lintas Zaman',
    'Menjadi Negosiator Ulung',
    'Biografi Tokoh Inspiratif',
    'Berkarya melalui Puisi',
  ]),
  ...book('bahasa-indonesia', 'SMA', 11, [
    'Mengenalkan dan Mempromosikan Produk Pangan Lokal Indonesia',
    'Menyajikan Berita Inovasi yang Menghibur',
    'Menggali Nilai Sejarah Bangsa lewat Cerita Pendek',
    'Menulis Puisi tentang Kesempatan untuk Semua',
    'Mengenal Keberagaman Indonesia lewat Pertunjukan Drama',
    'Berperan dalam Konservasi Alam lewat Karya Ilmiah',
  ]),
  ...book('bahasa-indonesia', 'SMA', 12, [
    'Mengkritisi Informasi tentang Tokoh',
    'Mempresentasikan Ide Kewirausahaan',
    'Memahami dan Mendiskusikan Fenomena Kecerdasan Buatan',
    'Menyampaikan Opini tentang Perundungan',
    'Mengungkapkan Kekaguman dalam Narasi Kearifan Lokal',
    'Menulis Praktik Baik dan Cerita tentang Lingkungan',
  ]),

  // Bahasa Inggris (chapter titles stay in English, as in the books)
  ...book('bahasa-inggris', 'SMP', 7, [
    'About Me',
    'Culinary and Me',
    'Home Sweet Home',
    'My School Activities',
    'This Is My School',
  ]),
  ...book('bahasa-inggris', 'SMP', 8, [
    'Celebrating Independence Day',
    'Kindness Begins with Me',
    'Love Our World',
    'No Littering',
    'Embrace Yourself',
  ]),
  ...book('bahasa-inggris', 'SMP', 9, [
    'Exploring Fauna of Indonesia',
    'Taking Trips',
    'Journey to Fantasy Worlds',
    'Upcycling Used Materials',
  ]),
  ...book('bahasa-inggris', 'SMA', 10, [
    'Language, Lens of Understanding',
    'Unlock the Ideas to Arts',
    'When a Disease Was Declared a Pandemic',
    'Good Habits during Pandemics',
    'Smart Teenagers in a Smart Community',
    'Help the Planet We Call Home',
  ]),
  ...book('bahasa-inggris', 'SMA', 11, [
    'Digital Literacies and My Identities',
    'Love Your Environment',
    'Healthy Life for a Healthy Future',
    'Indonesian Environmental Figures',
    'Personal Money Management',
  ]),
  ...book('bahasa-inggris', 'SMA', 12, [
    'Narrative Text: The Story of a Friendly Future',
    'Argumentative Text: E-Money',
    'Hortatory Exposition: Netiquette',
    'Discussion Text: Carbon Footprints',
  ]),

  // Informatika
  ...book('informatika', 'SMP', 7, [
    'Informatika dan Keterampilan Generik',
    'Berpikir Komputasional',
    'Teknologi Informasi dan Komunikasi',
    'Sistem Komputer',
    'Jaringan Komputer dan Internet',
    'Analisis Data',
    'Algoritma dan Pemrograman',
    'Dampak Sosial Informatika',
    'Praktik Lintas Bidang Informatika',
  ]),
  ...book('informatika', 'SMP', 8, [
    'Informatika dan Pembelajarannya',
    'Berpikir Komputasional',
    'Teknologi Informasi dan Komunikasi',
    'Sistem Komputer',
    'Jaringan Komputer dan Internet',
    'Analisis Data',
    'Algoritma dan Pemrograman',
    'Dampak Sosial Informatika',
    'Praktik Lintas Bidang Informatika',
  ]),
  ...book('informatika', 'SMP', 9, [
    'Informatika SMP',
    'Berpikir Komputasional',
    'Teknologi Informasi dan Komunikasi',
    'Sistem Komputer',
    'Jaringan Komputer dan Internet',
    'Analisis Data',
    'Algoritma dan Pemrograman',
    'Dampak Sosial Informatika',
    'Praktik Lintas Bidang Informatika',
  ]),
  ...book('informatika', 'SMA', 10, [
    'Informatika dan Keterampilan Generik',
    'Berpikir Komputasional',
    'Teknologi Informasi dan Komunikasi',
    'Sistem Komputer',
    'Jaringan Komputer dan Internet',
    'Analisis Data',
    'Algoritma dan Pemrograman',
    'Dampak Sosial Informatika',
    'Praktik Lintas Bidang Informatika',
  ]),
  ...book('informatika', 'SMA', 11, [
    'Tentang Informatika',
    'Strategi Algoritmik dan Pemrograman',
    'Berpikir Kritis dan Dampak Sosial Informatika',
    'Jaringan Komputer dan Internet',
    'Aplikasi Mobile dengan Library Kecerdasan Artifisial',
    'Proyek Analisis Data',
  ]),
  ...book('informatika', 'SMA', 12, [
    'Informatika Sekarang dan Masa Depan',
    'Sistem Komputer',
    'Berpikir Komputasional dan Algoritma Pemrograman',
    'Jaringan Komputer dan Internet',
    'Dampak Sosial Informatika',
  ]),
]

// id = ch-<subject>-<grade>-<n>, n counting that subject's chapters in the grade.
export const chapters: Chapter[] = rows.map(
  ([slug, level, grade, title, sort_order], i) => {
    const n = rows
      .slice(0, i + 1)
      .filter(([s, , g]) => s === slug && g === grade).length
    return {
      id: `ch-${slug}-${grade}-${n}`,
      subject_id: `sub-${slug}`,
      level,
      grade,
      title,
      sort_order,
    }
  },
)
