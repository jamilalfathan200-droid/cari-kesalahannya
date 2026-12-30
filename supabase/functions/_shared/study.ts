import { leaks } from './guide.ts'
import { askTutorReply, type MakeQuizReply } from './prompts.ts'

// Checks for "Rangkum halaman buku" (T-66) and "Tanya tutor" (T-67).

const same = (s: string) => s.toLowerCase().replace(/[\s.]+/g, '')

/** Quiz questions whose options are all different; the rest is dropped. */
export const usableQuiz = (quiz: MakeQuizReply['quiz']) =>
  quiz.filter((q) => {
    const options = [q.correct, ...q.wrong].map(same)
    return new Set(options).size === options.length
  })

export type Line = { from: 'student' | 'tutor'; text: string }

const MAX_LINES = 7

/** The talk as the browser sends it: the last lines, ending with the student's; null when it is not one. */
export function readTalk(talk: unknown): Line[] | null {
  if (!Array.isArray(talk) || talk.length === 0) return null
  const lines: Line[] = []
  for (const raw of talk.slice(-MAX_LINES)) {
    const { from, text } = (raw ?? {}) as Record<string, unknown>
    if ((from !== 'student' && from !== 'tutor') || typeof text !== 'string')
      return null
    // The page allows 500 characters per question; a tutor's reply is longer.
    lines.push({
      from,
      text: text.trim().slice(0, from === 'student' ? 500 : 1600),
    })
  }
  const last = lines.at(-1)!
  return last.from === 'student' && last.text ? lines : null
}

export const talkText = (lines: Line[]) =>
  lines
    .map((l) => `${l.from === 'student' ? 'Siswa' : 'Kamu'}: ${l.text}`)
    .join('\n')

/** A reply that gives the exercise's answer away counts as a bad reply, unless the student wrote it first. */
export const safeTutorReply = (lines: Line[]) =>
  askTutorReply.refine(
    (r) =>
      !leaks(
        `${r.reply} ${r.ask}`,
        [r.answer],
        lines.filter((l) => l.from === 'student').map((l) => l.text),
      ),
  )
