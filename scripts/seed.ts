// Writes supabase/seed.sql from src/data (see src/data/seed.ts).
import { writeFileSync } from 'node:fs'
import { runnerImport } from 'vite'

const { module } = await runnerImport<{ buildSeedSql: () => string }>(
  '/src/data/seed.ts',
)
writeFileSync('supabase/seed.sql', module.buildSeedSql())
console.log('supabase/seed.sql written')
