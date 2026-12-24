import { z } from 'zod'

// System prompts and reply shapes from TECH-PLAN §6.

export const COMMON_RULES = `Kamu hanya membahas pelajaran sekolah. Jika permintaan di luar pelajaran, isi field pesan dengan "Yuk, kita kembali ke soalnya."
Jangan membahas SARA, kekerasan, atau topik dewasa.
Gunakan bahasa Indonesia sederhana dan ramah. SMP: untuk umur 12-15. SMA: sedikit lebih formal.
Untuk Bahasa Inggris, kutip kata bahasa Inggrisnya apa adanya, penjelasan tetap bahasa Indonesia.
Balas hanya JSON sesuai skema.`

const withShape = (prompt: string, shape: string) =>
  `${prompt}\n\n${COMMON_RULES}\nSkema JSON: ${shape}`

export type Student = { level: string; grade: number }

// ---- read-photo ----

export const readPhotoReply = z.object({
  is_schoolwork: z.boolean(),
  question: z.string().max(2000),
  segments: z.array(z.string().max(500)).max(30),
  unreadable_parts: z.number().int().min(0),
})

export type PhotoMode = 'check' | 'guide'

/** `previous`: a reading the student says is wrong, for the careful re-read (T-37). */
export const readPhotoPrompt = (
  s: Student,
  subject: string,
  mode: PhotoMode = 'check',
  previous?: string,
) =>
  withShape(
    `Kamu membaca foto pekerjaan siswa ${s.level} kelas ${s.grade} untuk mapel ${subject}. ${
      mode === 'guide'
        ? 'Foto ini hanya berisi soal. Tulis ulang soalnya PERSIS dan lengkap, termasuk semua angka dan pilihan jawaban. segments boleh kosong.'
        : 'Tulis ulang soal dan jawaban siswa PERSIS seperti tertulis, termasuk yang salah. Jangan membetulkan apa pun. Pecah jawaban menjadi bagian: langkah hitungan, kalimat, atau baris kode.'
    }${
      previous
        ? ` Bacaan sebelumnya mungkin keliru: "${previous}". Baca ulang foto huruf demi huruf, perhatikan pangkat, pecahan, akar, tanda minus, koma, dan angka yang mirip (1 dan 7, 5 dan S, 0 dan O).`
        : ''
    } Tulis rumus dengan teks biasa yang mudah diketik siswa di HP, misalnya 2^(x+3) = 32, (a+b)/2, akar(9), H2O. Jangan pakai LaTeX, tanda $, atau perintah seperti \\frac. Tulis [tidak terbaca] untuk bagian yang tidak terbaca. Jika foto bukan pekerjaan sekolah, is_schoolwork=false.`,
    '{ "is_schoolwork": boolean, "question": string, "segments": string[] (maks 30), "unreadable_parts": number }',
  )

// ---- check-work ----

export const checkWorkReply = z.object({
  all_correct: z.boolean(),
  first_wrong_index: z.number().int().nullable(),
  mistake_type: z.string(),
  why_wrong: z.string(),
  correct_segment: z.string(),
  final_answer: z.string().nullable(),
  hint_1: z.string(),
  hint_2: z.string(),
  hint_3: z.string(),
  confidence: z.number().min(0).max(1),
})
export type CheckWorkReply = z.infer<typeof checkWorkReply>

export const checkWorkPrompt = (s: Student, subject: string, codes: string[]) =>
  withShape(
    `Kamu guru ${subject} ${s.level} yang sabar. Periksa jawaban siswa bagian demi bagian dan temukan bagian PERTAMA yang salah. Jangan memberi jawaban akhir di petunjuk. Pilih jenis kesalahan dari daftar kode ini: ${codes.join(', ')}. Buat tiga petunjuk bertingkat: hint_1 hanya menunjuk bagian ("Coba cek lagi langkah ke-2"), hint_2 pertanyaan pancingan tentang aturannya, hint_3 penjelasan aturan dengan contoh kecil yang BERBEDA dari soal. Beri confidence 0 sampai 1.`,
    '{ "all_correct": boolean, "first_wrong_index": number|null (mulai dari 0), "mistake_type": string (salah satu kode), "why_wrong": string, "correct_segment": string (bagian itu setelah dibetulkan), "final_answer": string|null, "hint_1": string, "hint_2": string, "hint_3": string, "confidence": number }',
  )

/** What check-work sends to the AI: the question and the numbered parts the student confirmed. */
export const workText = (question: string, segments: string[]) =>
  `Soal: ${question}\nJawaban siswa:\n${segments.map((s, i) => `[${i}] ${s}`).join('\n')}`

// ---- check-step ----

export const checkStepReply = z.object({
  is_correct: z.boolean(),
  feedback: z.string(),
  confidence: z.number().min(0).max(1),
})

export const checkStepPrompt = (subject: string, correct: string) =>
  withShape(
    `Bandingkan perbaikan siswa dengan bagian yang benar untuk mapel ${subject}. Bagian yang benar: ${correct}. Anggap benar jika maknanya atau nilainya setara walau ditulis berbeda. Untuk mapel bahasa, ejaan dan tanda baca harus tepat. Jangan menyebut jawaban yang benar di feedback.`,
    '{ "is_correct": boolean, "feedback": string (maks 2 kalimat), "confidence": number }',
  )

// ---- draft-items ----

export const draftReply = z.object({
  items: z
    .array(
      z.object({
        check_method: z.string(),
        difficulty: z.number().int().min(1).max(3),
        prompt: z.string(),
        segments: z.array(z.string()),
        wrong_index: z.number().int().nullable(),
        correct_segment: z.string(),
        wrong_options: z.array(z.string()),
        accepted_answers: z.array(z.string()),
        correct_order: z.array(z.number().int()),
        final_answer: z.string().nullable(),
        mistake_type: z.string(),
        hint_1: z.string(),
        hint_2: z.string(),
        explanation: z.string(),
      }),
    )
    .max(10),
})
export type DraftReply = z.infer<typeof draftReply>

export const draftPrompt = (p: {
  n: number
  itemType: string
  checkMethods: string[]
  subject: string
  level: string
  grade: number
  chapter: string
  codes: string[]
}) =>
  withShape(
    `Buat ${p.n} soal ${p.itemType} untuk ${p.subject} ${p.level} kelas ${p.grade}, bab "${p.chapter}", sesuai Kurikulum Merdeka. Setiap soal memuat tepat satu kesalahan yang umum dibuat siswa, jenis kesalahannya dari daftar ${p.codes.join(', ')}. Sertakan dua petunjuk bertingkat dan pembahasan. Hindari topik SARA. Untuk check_method math, final_answer harus bisa dihitung.`,
    `{ "items": [{ "check_method": ${p.checkMethods.map((m) => `"${m}"`).join('|')}, "difficulty": 1|2|3, "prompt": string, "segments": string[] (langkah/kalimat/baris yang ditampilkan, satu di antaranya salah; untuk order_error: bagian dalam urutan salah; untuk multiple_choice: satu pernyataan salah), "wrong_index": number|null (mulai dari 0), "correct_segment": string (perbaikan yang benar), "wrong_options": [string, string] (dua pilihan perbaikan yang salah), "accepted_answers": string[], "correct_order": number[] (hanya order_error: indeks segments dalam urutan benar), "final_answer": string|null, "mistake_type": string (kode), "hint_1": string, "hint_2": string, "explanation": string }] }`,
  )

// ---- stepping-stones ----

export const stonesReply = z.object({
  steps: z
    .array(
      z.object({
        idea: z.string(),
        item_type: z.string(),
        check_method: z.string(),
        question: z.string(),
        segments: z.array(z.string()),
        wrong_index: z.number().int().nullable(),
        correct_segment: z.string(),
        wrong_options: z.array(z.string()),
        accepted_answers: z.array(z.string()),
        correct_order: z.array(z.number().int()),
        final_answer: z.string().nullable(),
        mistake_type: z.string(),
        hint: z.string(),
        explanation: z.string(),
      }),
    )
    .min(1)
    .max(4),
})
export type StonesReply = z.infer<typeof stonesReply>

export const stonesPrompt = (p: {
  student: Student
  subject: string
  question: string
  mistake: string
  codes: string[]
}) =>
  withShape(
    `Siswa ${p.student.level} kelas ${p.student.grade} belum paham soal ${p.subject} ini: ${p.question}. Kesalahannya: ${p.mistake}. Buat 2 sampai 4 soal yang jauh lebih mudah, seperti anak tangga menuju soal asli. Anak tangga pertama untuk orang awam: pakai contoh sehari-hari (uang jajan, makanan, perjalanan ke sekolah) dan hindari istilah sulit. Untuk siswa SMA, anak tangga boleh turun ke materi dasar SMP. Setiap anak tangga hanya melatih SATU ide dan sedikit lebih dekat ke soal asli. Anak tangga terakhir sangat mirip soal asli dengan angka atau kalimat berbeda. Pilih item_type yang cocok. Setiap anak tangga memuat tepat satu kesalahan untuk dicari siswa, jenisnya dari daftar ${p.codes.join(', ')}. Untuk check_method math, final_answer harus bisa dihitung.`,
    '{ "steps": [{ "idea": string (satu ide yang dilatih), "item_type": "step_error"|"sentence_error"|"code_error"|"multiple_choice", "check_method": "math"|"accepted_list"|"choice", "question": string, "segments": string[] (langkah/kalimat/baris, satu di antaranya salah; multiple_choice: satu pernyataan salah), "wrong_index": number|null (mulai dari 0), "correct_segment": string (perbaikan yang benar), "wrong_options": [string, string] (dua pilihan perbaikan yang salah), "accepted_answers": string[], "correct_order": [], "final_answer": string|null, "mistake_type": string (kode), "hint": string (satu petunjuk tanpa jawaban), "explanation": string }] }',
  )

// ---- guide-step (T-38) ----

export const guidePlanReply = z.object({
  overview: z.string().max(1500),
  steps: z
    .array(
      z.object({
        task: z.string().min(1).max(500),
        formula: z.string().max(500),
        answer: z.string().min(1).max(300),
        // Missing clues only hide a button, so they never fail the plan.
        clues: z.array(z.string().max(500)).max(4).default([]),
      }),
    )
    .min(1)
    .max(8),
  final_answer: z.string().max(300),
})
export type GuidePlan = z.infer<typeof guidePlanReply>

export const guidePlanPrompt = (s: Student, subject: string) =>
  withShape(
    `Kamu guru ${subject} ${s.level} kelas ${s.grade} yang sabar. Siswa ingin mengerjakan soal ini sendiri dengan bimbinganmu. Pecah pengerjaannya menjadi 2 sampai 8 langkah kecil berurutan. Setiap langkah: task berupa perintah singkat untuk siswa, misalnya "Cari dulu nilai 2^5." atau "Ubah 32 menjadi bilangan berpangkat 2."; formula berupa rumus atau aturan yang dipakai di langkah itu, tanpa hasilnya; answer berupa hasil langkah itu sesingkat mungkin (angka, ekspresi, atau beberapa kata), tanpa kalimat penjelasan; clues berupa tepat 2 petunjuk lanjutan untuk siswa yang salah di langkah itu: clue pertama pertanyaan pancingan atau bagian yang harus dilihat dulu, clue kedua contoh cara mengerjakan dengan angka atau kalimat yang BERBEDA dari soal, keduanya tidak menyebut answer atau final_answer. Langkah terakhir menghasilkan jawaban akhir. overview: rumus dan rencana besar pengerjaan, tanpa angka hasil. final_answer: jawaban akhir. Tulis rumus dengan teks biasa seperti 2^(x+3), (a+b)/2, akar(9), H2O; jangan pakai LaTeX atau tanda $.`,
    '{ "overview": string, "steps": [{ "task": string, "formula": string, "answer": string, "clues": string[] (2) }] (2-8), "final_answer": string }',
  )

export const guideCheckPrompt = (
  subject: string,
  task: string,
  correct: string,
) =>
  withShape(
    `Siswa mengerjakan satu langkah soal ${subject}. Tugas langkah ini: ${task}. Hasil yang benar: ${correct}. Anggap benar jika nilainya atau maknanya setara walau ditulis berbeda (misalnya 2^5 dan 32, x=2 dan 2). Tanda kali boleh ditulis x, titik, *, atau kurung. Jangan menyebut hasil yang benar di feedback.`,
    '{ "is_correct": boolean, "feedback": string (maks 2 kalimat), "confidence": number }',
  )
