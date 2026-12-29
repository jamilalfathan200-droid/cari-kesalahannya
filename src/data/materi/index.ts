import type { Chapter } from '@/types/domain'

// Chapter summaries (PRD F-21). One text file per subject and level, loaded only
// when a student opens a summary. Written with AI help, not yet checked by a teacher.
//
//   # ch-matematika-7-1            chapter id
//   - text                         key point (3 to 5)
//   = name :: formula              rule worth remembering; also becomes a flashcard
//   ? question                     one worked example ...
//   > step                         ... and its steps, the last one ends with the answer
//   ! text                         the mistake students make most
//
// "$...$" is TeX, as in the question bank.

export type Summary = {
  points: string[]
  formulas: { name: string; text: string }[]
  example: { question: string; steps: string[] }
  watchOut: string
}

export function parseSummaries(text: string): Map<string, Summary> {
  const out = new Map<string, Summary>()
  let now: Summary | undefined
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line) continue
    const value = line.slice(2)
    if (line.startsWith('# ')) {
      if (out.has(value)) throw new Error(`${value} appears twice`)
      now = {
        points: [],
        formulas: [],
        example: { question: '', steps: [] },
        watchOut: '',
      }
      out.set(value, now)
      continue
    }
    if (!now) throw new Error(`Text before the first chapter: ${line}`)
    if (line.startsWith('- ')) now.points.push(value)
    else if (line.startsWith('= ')) {
      const [name, formula, ...rest] = value.split(' :: ')
      if (!formula || rest.length > 0) throw new Error(`Bad formula: ${line}`)
      now.formulas.push({ name, text: formula })
    } else if (line.startsWith('? ')) now.example.question = value
    else if (line.startsWith('> ')) now.example.steps.push(value)
    else if (line.startsWith('! ')) now.watchOut = value
    else throw new Error(`Unknown line: ${line}`)
  }
  return out
}

const files = import.meta.glob<string>('./*.txt', {
  query: '?raw',
  import: 'default',
})

export async function loadSummary(chapter: Chapter): Promise<Summary | null> {
  const file = `./${chapter.subject_id.slice(4)}-${chapter.level.toLowerCase()}.txt`
  const load = files[file]
  return load ? (parseSummaries(await load()).get(chapter.id) ?? null) : null
}
