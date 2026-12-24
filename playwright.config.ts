import { defineConfig } from '@playwright/test'
import { localKeys } from './tests/e2e/support/live.ts'

// Two projects (docs/TECH-PLAN.md §9):
// - prototype: the app without Supabase keys, sample data. `npm run e2e`.
// - live: the app against the local Supabase stack with a fake Claude API and
//   Resend. Needs `npx supabase start -x edge-runtime` first; `npm run e2e:live`.
// The app reads its keys at build time, so each project gets its own build.

const live = process.env.E2E_LIVE === '1'
const keys = live ? localKeys() : null

const preview = (dir: string, port: number) =>
  `vite build --outDir ${dir} --emptyOutDir && vite preview --outDir ${dir} --port ${port} --strictPort`

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 180_000,
  expect: { timeout: 15_000 },
  retries: 0,
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    viewport: { width: 360, height: 740 },
    trace: 'off',
    // Specs check what is on the page, not the way in; motion.spec.ts turns motion on.
    contextOptions: { reducedMotion: 'reduce' },
    actionTimeout: 30_000,
  },
  projects: live
    ? [{ name: 'live', testMatch: 'live/**/*.spec.ts', fullyParallel: false }]
    : [{ name: 'prototype', testMatch: 'prototype/**/*.spec.ts' }],
  // Live specs share one database (limits, the monthly AI cap): one at a time.
  workers: live ? 1 : undefined,
  webServer: live
    ? [
        {
          command: 'node tests/e2e/support/fake-services.mjs',
          url: 'http://127.0.0.1:8787/health',
          reuseExistingServer: !process.env.CI,
        },
        {
          command: 'node tests/e2e/support/serve-functions.mjs',
          url: 'http://127.0.0.1:54321/functions/v1/next-hint',
          // One log line per request; E2E_VERBOSE=1 shows them.
          stderr: process.env.E2E_VERBOSE ? 'pipe' : 'ignore',
          // Never reuse: a running edge runtime lacks tests/e2e/functions.env.
          // Start the stack with `-x edge-runtime`.
          reuseExistingServer: false,
          // Ctrl-C lets the CLI remove its edge runtime container.
          gracefulShutdown: { signal: 'SIGINT', timeout: 15_000 },
          timeout: 180_000,
        },
        {
          command: preview('dist-e2e/live', 4174),
          url: 'http://localhost:4174',
          reuseExistingServer: !process.env.CI,
          env: {
            VITE_SUPABASE_URL: 'http://127.0.0.1:54321',
            VITE_SUPABASE_PUBLISHABLE_KEY: keys!.publishable,
          },
        },
      ]
    : {
        command: preview('dist-e2e/prototype', 4173),
        url: 'http://localhost:4173',
        reuseExistingServer: !process.env.CI,
        // Empty keys win over a developer's .env.local: the prototype build.
        env: { VITE_SUPABASE_URL: '', VITE_SUPABASE_PUBLISHABLE_KEY: '' },
      },
})
