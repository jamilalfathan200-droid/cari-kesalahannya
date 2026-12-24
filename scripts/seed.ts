// Writes supabase/seed.sql and supabase/bank/*.sql from src/data (see src/data/seed.ts).
import { mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { runnerImport } from 'vite'

const { module } = await runnerImport<{
  buildSeedSql: () => string
  buildBankSql: () => Map<string, string>
}>('/src/data/seed.ts', {
  resolve: {
    alias: { '@': fileURLToPath(new URL('../src', import.meta.url)) },
  },
})
writeFileSync('supabase/seed.sql', module.buildSeedSql())

const files = module.buildBankSql()
mkdirSync('supabase/bank', { recursive: true })
for (const old of readdirSync('supabase/bank'))
  if (!files.has(old)) rmSync(`supabase/bank/${old}`)
for (const [name, sql] of files) writeFileSync(`supabase/bank/${name}`, sql)
console.log(`supabase/seed.sql and ${files.size} bank files written`)
