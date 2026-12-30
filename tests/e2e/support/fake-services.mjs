// Stand-in for Workers AI (chat completions) and Resend (/emails) in the live e2e
// specs. The Edge Functions reach it through CLOUDFLARE_BASE_URL and
// RESEND_BASE_URL (tests/e2e/functions.env). Replies are picked by the start of
// the system prompt. Test controls: POST /mode {mode: 'school'|'cat'} for
// read-photo
// and read-page, POST /stones {mode: 'good'|'onebad'|'bad'}, POST /email-fail
// {fail}, POST /split {leaks}, GET /emails, GET /calls.
import http from 'node:http'
let mode = 'school'
const calls = []
const emails = []
let emailFail = false
let stonesMode = 'good'
let splitLeaks = false
let stonesCalls = 0
const S1 = {
  idea: 'Uang bertambah lalu dikurangi lagi',
  item_type: 'multiple_choice',
  check_method: 'choice',
  question:
    'TANGGA-1: Uang jajan Dina ditambah Rp5.000, sekarang Rp13.000. Dina menulis: "Uang mula-mula 13.000 + 5.000." Mana yang benar?',
  segments: ['Uang mula-mula 13.000 + 5.000.'],
  wrong_index: null,
  correct_segment: 'Rp8.000, dari 13.000 - 5.000',
  wrong_options: [
    'Rp18.000, dari 13.000 + 5.000',
    'Rp5.000, karena itu tambahannya',
  ],
  accepted_answers: [],
  correct_order: [],
  final_answer: null,
  mistake_type: 'sign_change',
  hint: 'Uangnya bertambah 5.000. Untuk kembali, 5.000 diapakan?',
  explanation: '13.000 - 5.000 = 8.000.',
}
const S2 = {
  idea: 'Pindah ruas',
  item_type: 'step_error',
  check_method: 'math',
  question: 'TANGGA-2: Tentukan nilai x dari x + 5 = 13.',
  segments: ['x = 13 + 5', 'x = 18'],
  wrong_index: 0,
  correct_segment: 'x = 13 - 5',
  wrong_options: ['x = 5 - 13', 'x = 13 : 5'],
  accepted_answers: ['x = 8'],
  correct_order: [],
  final_answer: '8',
  mistake_type: 'sign_change',
  hint: '+5 pindah ruas jadi apa?',
  explanation: 'x = 13 - 5 = 8.',
}
const S3 = {
  ...S2,
  idea: 'Mirip soal asli',
  question: 'TANGGA-3: Tentukan nilai x dari 3x + 4 = 19.',
  segments: ['3x = 19 + 4', '3x = 23', 'x = 23 : 3'],
  correct_segment: '3x = 19 - 4',
  wrong_options: ['3x = 4 - 19', 'x = 19 - 4'],
  accepted_answers: ['3x = 15'],
  final_answer: '5',
  explanation: '3x = 15, x = 5.',
}
const reply = (res, obj) => {
  res.writeHead(200, { 'Content-Type': 'application/json' })
  res.end(
    JSON.stringify({
      choices: [
        {
          finish_reason: 'stop',
          message: { role: 'assistant', content: JSON.stringify(obj) },
        },
      ],
    }),
  )
}
http
  .createServer((req, res) => {
    let body = ''
    req.on('data', (c) => (body += c))
    req.on('end', () => {
      if (req.url === '/health') {
        res.end('ok')
        return
      }
      if (req.url === '/mode') {
        mode = JSON.parse(body).mode
        res.end('ok')
        return
      }
      if (req.url === '/emails') {
        if (req.method === 'GET') {
          res.end(JSON.stringify(emails))
          return
        }
        if (emailFail) {
          res.writeHead(500)
          res.end('{"message":"down"}')
          return
        }
        emails.push({ auth: req.headers.authorization, ...JSON.parse(body) })
        res.end('{"id":"e1"}')
        return
      }
      if (req.url === '/email-fail') {
        emailFail = JSON.parse(body).fail
        res.end('ok')
        return
      }
      if (req.url === '/split') {
        splitLeaks = JSON.parse(body).leaks
        res.end('ok')
        return
      }
      if (req.url === '/stones') {
        stonesMode = JSON.parse(body).mode
        stonesCalls = 0
        res.end('ok')
        return
      }
      if (req.url === '/calls') {
        res.end(JSON.stringify(calls))
        return
      }
      const b = JSON.parse(body || '{}')
      const system = b.messages?.[0]?.content ?? ''
      const user = (b.messages?.[1]?.content ?? [])
        .map((p) => p.text ?? '[image]')
        .join('\n')
      calls.push({
        url: req.url,
        key: req.headers.authorization,
        system: system.slice(0, 40),
        user: user.slice(0, 80),
      })
      if (
        system.startsWith('Kamu membaca foto') &&
        system.includes('Bacaan sebelumnya')
      ) {
        return reply(res, {
          is_schoolwork: true,
          question: 'BACA-ULANG: Tentukan nilai x dari 2^(x+3) = 32.',
          segments: [],
          unreadable_parts: 0,
        })
      }
      if (
        system.startsWith('Kamu membaca foto') &&
        system.includes('hanya berisi soal')
      ) {
        return reply(res, {
          is_schoolwork: true,
          question: 'Tentukan nilai x dari 2^(x+3) = 23.',
          segments: [],
          unreadable_parts: 0,
        })
      }
      if (system.startsWith('Kamu guru') && system.includes('bimbinganmu')) {
        return reply(res, {
          overview: 'RENCANA: samakan basisnya, lalu samakan pangkatnya.',
          task: 'Ubah 32 menjadi 2 pangkat berapa.',
          formula: 'RUMUS-1: 2^n = 2 x 2 x ... (n kali)',
          answer: '2^5',
        })
      }
      if (system.includes('langkah pertamanya sudah ada')) {
        return reply(res, {
          first: {
            why: 'ALASAN-1: basisnya jadi sama.',
            clues: [
              'PETUNJUK-A: 2 x 2 x 2 berapa?',
              'PETUNJUK-B: contoh lain, 27 = 3^3.',
            ],
          },
          steps: [
            {
              task: 'Samakan pangkatnya, lalu cari x.',
              formula: 'RUMUS-2: a^m = a^n maka m = n',
              answer: 'x = 2',
            },
          ],
          final_answer: 'x = 2',
        })
      }
      if (system.startsWith('Kamu merangkum satu halaman')) {
        return reply(
          res,
          mode === 'school'
            ? {
                is_book_page: true,
                title: 'HALAMAN-1: Fotosintesis',
                sections: [
                  {
                    heading: 'Pengertian',
                    text: 'INTI-1: tumbuhan membuat glukosa dari air dan CO2.',
                    points: ['Klorofil: zat hijau daun.'],
                  },
                ],
                formulas: [{ name: 'Bahan', text: 'H2O + CO2' }],
              }
            : { is_book_page: false, title: '', sections: [], formulas: [] },
        )
      }
      if (/^Kamu membuat \d+ soal/.test(system)) {
        return reply(res, {
          quiz: [
            {
              question: 'KUIS-1: di mana fotosintesis terjadi?',
              correct: 'Kloroplas',
              wrong: ['Mitokondria', 'Inti sel'],
              explanation: 'ALASAN-K: klorofil ada di kloroplas.',
            },
            {
              question: 'KUIS-RUSAK: pilihannya kembar.',
              correct: 'Ya',
              wrong: ['ya', 'Tidak'],
              explanation: '',
            },
          ],
        })
      }
      if (system.startsWith('Kamu menemani siswa')) {
        // The first reply gives the answer away: the server must ask again.
        const slip = !calls.some((c) => c.tutored)
        calls.at(-1).tutored = true
        return reply(res, {
          answer: 'x = 4',
          reply: slip
            ? 'BOCOR: hasilnya x = 4.'
            : 'TUTOR-1: pindahkan 5 ke ruas kanan dulu.',
          ask: 'Tandanya berubah jadi apa?',
        })
      }
      if (system.startsWith('Kamu tutor')) {
        // The first coaching gives the answer away: the server must drop it.
        const slip = !calls.some((c) => c.coached)
        calls.at(-1).coached = true
        return reply(
          res,
          slip
            ? { look: 'BOCOR: hasilnya 2^5.', ask: 'Tulis 2^5, ya?' }
            : {
                look: 'ARAHAN: kamu menulis angka, padahal yang dicari pangkatnya.',
                ask: '2 x 2 x 2 hasilnya berapa?',
              },
        )
      }
      if (system.startsWith('Kamu memecah satu langkah')) {
        const small = { formula: '', also: [], clues: [], why: '' }
        if (splitLeaks)
          return reply(res, {
            steps: [{ ...small, task: 'BOCOR: tulis x = 2.', answer: 'x = 2' }],
          })
        return reply(res, {
          steps: [
            { ...small, task: 'KECIL-1: 2 x 2 x 2 berapa?', answer: '8' },
            { ...small, task: 'KECIL-2: 8 x 2 x 2 berapa?', answer: '32' },
            { ...small, task: 'BOCOR: tulis x = 2.', answer: 'x = 2' },
          ],
        })
      }
      if (system.startsWith('Siswa mengerjakan satu langkah')) {
        return reply(res, {
          is_correct: false,
          feedback: 'Belum.',
        })
      }
      if (system.startsWith('Kamu membaca foto')) {
        return reply(
          res,
          mode === 'school'
            ? {
                is_schoolwork: true,
                question: 'Tentukan nilai x dari 2x + 5 = 13.',
                segments: ['2x = 13 + 5', '2x = 18', 'x = 9'],
                unreadable_parts: 0,
              }
            : {
                is_schoolwork: false,
                question: '',
                segments: [],
                unreadable_parts: 0,
              },
        )
      }
      if (system.startsWith('Kamu guru')) {
        return reply(res, {
          all_correct: false,
          first_wrong_index: 0,
          mistake_type: 'sign_change',
          why_wrong: '+5 pindah ruas tetap +5',
          correct_segment: '2x = 13 - 5',
          final_answer: 'x = 4',
          hint_1: 'Coba cek lagi langkah ke-1.',
          hint_2: 'RAHASIA-H2: kalau +5 pindah ruas, tandanya jadi apa?',
          hint_3: 'RAHASIA-H3: contoh lain, y + 2 = 7 menjadi y = 7 - 2.',
          confidence: 0.92,
        })
      }
      if (system.startsWith('Bandingkan perbaikan')) {
        return reply(res, {
          is_correct: false,
          feedback: 'Belum.',
        })
      }
      if (system.startsWith('Siswa ')) {
        stonesCalls++
        const bad = { ...S3, final_answer: '6' }
        if (stonesMode === 'bad') return reply(res, { steps: [S1, bad, bad] })
        if (stonesMode === 'onebad' && stonesCalls === 1)
          return reply(res, { steps: [S1, S2, bad] })
        return reply(res, { steps: [S1, S2, S3] })
      }
      if (system.startsWith('Buat ')) {
        const ok = {
          check_method: 'math',
          difficulty: 1,
          prompt: 'AI-DRAF: Tentukan x dari x + 3 = 10.',
          segments: ['x = 10 + 3', 'x = 13'],
          wrong_index: 0,
          correct_segment: 'x = 10 - 3',
          wrong_options: ['x = 3 - 10', 'x = 10 : 3'],
          accepted_answers: ['x = 7'],
          correct_order: [],
          final_answer: '7',
          mistake_type: 'sign_change',
          hint_1: 'Cek langkah 1.',
          hint_2: '+3 pindah ruas jadi apa?',
          explanation: 'x = 10 - 3 = 7.',
        }
        return reply(res, {
          items: [
            ok,
            { ...ok, prompt: 'AI-DRAF rusak', wrong_options: [] },
            {
              ...ok,
              prompt: 'AI-DRAF tanpa jawaban',
              final_answer: 'tujuh ((',
            },
          ],
        })
      }
      res.writeHead(400)
      res.end('{}')
    })
  })
  .listen(8787, '0.0.0.0', () => console.log('fake services on 8787'))
