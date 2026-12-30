import { assertEquals } from '@std/assert'
import { mayUseStudyAi } from '../../../src/lib/features.ts'
import { readTalk, safeTutorReply, talkText, usableQuiz } from './study.ts'

const ask = (text: string) => [{ from: 'student' as const, text }]

Deno.test('the study tools open once the parent was told', () => {
  const at = '2026-12-30T00:00:00Z'
  assertEquals(mayUseStudyAi({ role: 'admin' }), true)
  assertEquals(
    mayUseStudyAi({ role: 'student', study_ai_notice_at: null }),
    false,
  )
  assertEquals(mayUseStudyAi({ role: 'student', study_ai_notice_at: at }), true)
})

Deno.test('a tutor reply with the answer in it is refused', () => {
  const schema = safeTutorReply(ask('Berapa x kalau 2x + 5 = 13?'))
  const ok = (reply: string, answer = 'x = 4') =>
    schema.safeParse({ answer, reply, ask: '' }).success
  assertEquals(ok('Hasilnya x = 4.'), false)
  assertEquals(ok('Jadi 4, ya.'), false)
  assertEquals(ok('Pindahkan 5 ke kanan dulu. Tandanya jadi apa?'), true)
  // A concept question has no answer to hide.
  assertEquals(ok('Variabel adalah huruf pengganti angka.', ''), true)
})

Deno.test('the tutor may confirm an answer the student wrote', () => {
  const schema = safeTutorReply(ask('Aku dapat x = 4, benar?'))
  assertEquals(
    schema.safeParse({ answer: 'x = 4', reply: 'Benar, x = 4.', ask: '' })
      .success,
    true,
  )
})

Deno.test('readTalk keeps the last lines and refuses other shapes', () => {
  assertEquals(readTalk(undefined), null)
  assertEquals(readTalk([]), null)
  assertEquals(readTalk([{ from: 'system', text: 'x' }]), null)
  assertEquals(readTalk([{ from: 'student', text: '  ' }]), null)
  assertEquals(readTalk([{ from: 'tutor', text: 'halo' }]), null)
  const long = Array.from({ length: 21 }, (_, i) => ({
    from: i % 2 ? 'tutor' : 'student',
    text: 'a'.repeat(900),
  }))
  const lines = readTalk(long)!
  assertEquals(lines.length, 7)
  assertEquals(lines.at(-1)!.text.length, 500)
  assertEquals(talkText(readTalk(ask(' hai '))!), 'Siswa: hai')
})

Deno.test('a quiz question with two equal options is dropped', () => {
  const q = {
    question: 'Q',
    correct: 'Ya',
    wrong: ['Tidak', 'Bisa'],
    explanation: '',
  }
  assertEquals(usableQuiz([q, { ...q, wrong: ['ya.', 'Tidak'] }]), [q])
})
