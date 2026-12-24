// Shows the question bank for reading: node scripts/bank.mjs [chapter] [all]
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const aliased = {
  resolve: {
    alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) },
  },
}

const { module: bank } = await runnerImport('/src/data/bank/index.ts', aliased)
const { module: checks } = await runnerImport(
  '/src/data/bank/check.ts',
  aliased,
)
const [want = '', all] = process.argv.slice(2)
const count = new Map()
let bad = 0
for (const i of bank.bankItems) {
  if (!i.chapter_id.includes(want)) continue
  count.set(i.chapter_id, (count.get(i.chapter_id) ?? 0) + 1)
  const problems = checks.problemsOf(i)
  bad += problems.length
  if (problems.length)
    console.log('PROBLEM', i.id, problems.join('; '), i.segments)
  if (all && (all === 'all' || i.id.endsWith('-1')))
    console.log(
      `${i.id} ${i.check_method} ${i.prompt} » ${i.segments.map((s, k) => (k === i.wrong_index ? '✗' : '') + s).join(' | ')} » ✓${(i.fix_options ?? i.correct_order).join(' / ')} » ${i.final_answer ?? '-'} » ${all === 'all' ? `${i.hint_1} » ${i.hint_2} » ` : ''}${i.explanation}`,
    )
}
const few = [...count].filter(([, n]) => n < 20)
console.log(
  `${bank.bankItems.length} items, ${count.size} chapters here, ${bad} problems`,
)
if (few.length) console.log('under 20:', few.map((x) => x.join(' ')).join(', '))
