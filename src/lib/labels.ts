import type { Item, Profile } from '@/types/domain'

export const itemTypeLabels: Record<Item['item_type'], string> = {
  step_error: 'Cari langkah yang salah',
  sentence_error: 'Cari kalimat yang salah',
  code_error: 'Cari baris kode yang salah',
  order_error: 'Susun urutan yang benar',
  multiple_choice: 'Pilih pernyataan yang benar',
}

/** Name of one segment card, read before its text ("Langkah 2: ..."). */
export const segmentUnitLabels: Partial<Record<Item['item_type'], string>> = {
  step_error: 'Langkah',
  sentence_error: 'Kalimat',
  code_error: 'Baris',
  multiple_choice: 'Pilihan',
}

export const itemStatusLabels: Record<Item['status'], string> = {
  draft: 'Draf',
  approved: 'Disetujui',
  rejected: 'Ditolak',
}

export const difficultyLabels: Record<Item['difficulty'], string> = {
  1: 'Mudah',
  2: 'Sedang',
  3: 'Sulit',
}

export const gradeLabel = (p: Pick<Profile, 'level' | 'grade'>) =>
  `${p.level} · Kelas ${p.grade}`
