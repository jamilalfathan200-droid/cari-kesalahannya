import type { BookPage } from '@/lib/ai'

// The prototype's stand-in replies; the live app asks the AI (T-66, T-67).

export const samplePage: BookPage = {
  title: 'Contoh: Fotosintesis',
  points: [
    'Fotosintesis mengubah air dan karbon dioksida menjadi glukosa dan oksigen.',
    'Prosesnya terjadi di kloroplas, yang mengandung klorofil.',
    'Cahaya matahari menjadi sumber energinya.',
  ],
  formulas: [{ name: 'Reaksi', text: '6 CO2 + 6 H2O menjadi C6H12O6 + 6 O2' }],
  quiz: [
    {
      question: 'Di bagian sel mana fotosintesis terjadi?',
      correct: 'Kloroplas',
      wrong: ['Mitokondria', 'Inti sel'],
      explanation: 'Kloroplas mengandung klorofil yang menangkap cahaya.',
    },
  ],
}

export const sampleTutorReply = {
  reply:
    'Contoh jawaban: mulai dari yang diketahui di soal, lalu cari aturan yang menghubungkannya dengan yang ditanyakan.',
  ask: 'Apa saja yang sudah diketahui di soalmu?',
}
