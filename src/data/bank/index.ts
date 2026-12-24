import { buildCalc, buildFacts, type BankItem, type Template } from './build'

const facts = import.meta.glob<string>('./facts/*.txt', {
  query: '?raw',
  import: 'default',
  eager: true,
})
const calc = import.meta.glob<Record<string, Record<string, Template[]>>>(
  './calc/*.ts',
  { eager: true },
)

export const bankItems: BankItem[] = [
  ...Object.values(calc).flatMap((m) => Object.values(m).flatMap(buildCalc)),
  ...Object.values(facts).flatMap(buildFacts),
]
