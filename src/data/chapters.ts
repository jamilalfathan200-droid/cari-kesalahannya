import type { Chapter, Level, SubjectSlug } from '@/types/domain'

// Prototype chapters only: two per subject per level, for the three dummy
// profiles (SMP 8, SMA 10, SMA 11). The real list comes from docs/BAB.md (T-15).
const rows: [SubjectSlug, Level, number, string][] = [
  ['matematika', 'SMP', 8, 'Persamaan Linear Satu Variabel'],
  ['matematika', 'SMP', 8, 'Teorema Pythagoras'],
  ['matematika', 'SMA', 10, 'Eksponen dan Logaritma'],
  ['matematika', 'SMA', 11, 'Komposisi dan Invers Fungsi'],
  ['fisika', 'SMP', 8, 'Gerak dan Gaya'],
  ['fisika', 'SMP', 8, 'Tekanan Zat'],
  ['fisika', 'SMA', 10, 'Besaran dan Pengukuran'],
  ['fisika', 'SMA', 11, 'Kinematika Gerak Lurus'],
  ['kimia', 'SMP', 8, 'Zat dan Perubahannya'],
  ['kimia', 'SMP', 8, 'Unsur, Senyawa, dan Campuran'],
  ['kimia', 'SMA', 10, 'Hukum Dasar dan Persamaan Reaksi'],
  ['kimia', 'SMA', 11, 'Stoikiometri'],
  ['biologi', 'SMP', 8, 'Sistem Pencernaan Manusia'],
  ['biologi', 'SMP', 8, 'Sistem Peredaran Darah'],
  ['biologi', 'SMA', 10, 'Keanekaragaman Hayati'],
  ['biologi', 'SMA', 11, 'Sel'],
  ['ekonomi', 'SMP', 8, 'Kegiatan Ekonomi Masyarakat'],
  ['ekonomi', 'SMP', 8, 'Pasar'],
  ['ekonomi', 'SMA', 10, 'Kelangkaan dan Masalah Ekonomi'],
  ['ekonomi', 'SMA', 11, 'Permintaan, Penawaran, dan Harga Keseimbangan'],
  ['geografi', 'SMP', 8, 'Peta dan Skala'],
  ['geografi', 'SMP', 8, 'Kondisi Geografis Indonesia'],
  ['geografi', 'SMA', 10, 'Peta dan Penginderaan Jauh'],
  ['geografi', 'SMA', 11, 'Dinamika Atmosfer'],
  ['sosiologi', 'SMA', 10, 'Sosiologi sebagai Ilmu'],
  ['sosiologi', 'SMA', 11, 'Kelompok Sosial dan Mobilitas Sosial'],
  ['bahasa-indonesia', 'SMP', 8, 'Ejaan dan Tanda Baca'],
  ['bahasa-indonesia', 'SMP', 8, 'Teks Berita'],
  ['bahasa-indonesia', 'SMA', 10, 'Teks Laporan Hasil Observasi'],
  ['bahasa-indonesia', 'SMA', 11, 'Teks Eksposisi'],
  ['bahasa-inggris', 'SMP', 8, 'Daily Routines (Simple Present)'],
  ['bahasa-inggris', 'SMP', 8, 'Describing People'],
  ['bahasa-inggris', 'SMA', 10, 'Descriptive Text'],
  ['bahasa-inggris', 'SMA', 11, 'Analytical Exposition'],
  ['informatika', 'SMP', 8, 'Berpikir Komputasional'],
  ['informatika', 'SMP', 8, 'Algoritma dan Pemrograman'],
  ['informatika', 'SMA', 10, 'Pemrograman Python Dasar'],
  ['informatika', 'SMA', 11, 'Struktur Data'],
]

export const chapters: Chapter[] = rows.map(
  ([slug, level, grade, title], i) => {
    const n = rows
      .slice(0, i + 1)
      .filter(([s, , g]) => s === slug && g === grade).length
    return {
      id: `ch-${slug}-${grade}-${n}`,
      subject_id: `sub-${slug}`,
      level,
      grade,
      title,
      sort_order: n,
    }
  },
)
