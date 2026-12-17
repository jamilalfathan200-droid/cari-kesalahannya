// Starts `supabase functions serve` with tests/e2e/functions.env, plus
// supabase/functions/.local/extra.env when it exists (gitignored; for
// machine-only settings such as a proxy CA certificate).
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const extra = 'supabase/functions/.local/extra.env'
const out = 'supabase/functions/.local/e2e.env'
mkdirSync('supabase/functions/.local', { recursive: true })
writeFileSync(
  out,
  readFileSync('tests/e2e/functions.env', 'utf8') +
    (existsSync(extra) ? '\n' + readFileSync(extra, 'utf8') : ''),
)
const child = spawn(
  'npx',
  ['supabase', 'functions', 'serve', '--env-file', out],
  {
    stdio: 'inherit',
  },
)
for (const sig of ['SIGINT', 'SIGTERM']) process.on(sig, () => child.kill(sig))
child.on('exit', (code) => process.exit(code ?? 0))
