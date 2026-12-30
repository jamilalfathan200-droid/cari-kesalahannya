import type { BookPage, QuizItem } from '@/lib/ai'

// The prototype's stand-in replies; the live app asks the AI (T-66, T-67, T-70).

export const samplePage: BookPage = {
  title: 'Contoh: Fotosintesis',
  sections: [
    {
      heading: 'Apa itu fotosintesis',
      text: 'Fotosintesis adalah cara tumbuhan membuat makanannya sendiri. Air dari akar dan karbon dioksida dari udara diubah menjadi glukosa dan oksigen dengan bantuan cahaya.',
      points: [
        'Glukosa: gula yang menjadi sumber energi tumbuhan.',
        'Oksigen: hasil sampingan yang kita hirup.',
      ],
    },
    {
      heading: 'Tempat terjadinya',
      text: 'Fotosintesis terjadi di kloroplas, terutama di sel daun.',
      points: ['Klorofil: zat hijau daun yang menangkap cahaya matahari.'],
    },
  ],
  formulas: [{ name: 'Reaksi', text: '6 CO2 + 6 H2O menjadi C6H12O6 + 6 O2' }],
}

export const sampleQuiz: QuizItem[] = [
  {
    question: 'Di bagian sel mana fotosintesis terjadi?',
    correct: 'Kloroplas',
    wrong: ['Mitokondria', 'Inti sel'],
    explanation: 'Kloroplas mengandung klorofil yang menangkap cahaya.',
  },
]

export const sampleTutorReply = {
  reply:
    'Contoh jawaban: mulai dari yang diketahui di soal, lalu cari aturan yang menghubungkannya dengan yang ditanyakan.',
  ask: 'Apa saja yang sudah diketahui di soalmu?',
}
