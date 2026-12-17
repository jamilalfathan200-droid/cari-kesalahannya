# Cari Kesalahannya

Mobile-first web app for Indonesian SMP/SMA students (grades 7-12, Kurikulum Merdeka). Students find and fix one planted mistake in a worked answer; they can also photograph their own work and get AI hints that never reveal the answer first.

## Stack
React + TypeScript + Vite, Tailwind + shadcn/ui, react-router, dnd-kit, KaTeX, mathjs, zod. Supabase (Postgres + RLS, Auth, Storage, Edge Functions in Deno, Cron). Gemini Flash via Edge Functions only. Resend for email. Hosted on Vercel.

## Commands
- `npm run dev` — dev server (http://localhost:5173)
- `npm test` — Vitest unit tests
- `npm run lint` (oxlint) / `npm run typecheck` / `npm run format` (Prettier)
- `npm run build` — production build
- `npx playwright test --trace off` — e2e (mobile viewport)
- `supabase db push` — apply migrations · `supabase gen types typescript --linked > src/types/database.ts`

## Layout
- `docs/` — PRD.md (what), TECH-PLAN.md (how), TASKS.md (order), DESIGN.md (look), BAB.md (chapter list)
- `src/routes/` pages · `src/components/player/` the shared ItemPlayer · `src/lib/check/` answer checker
- `supabase/migrations/`, `supabase/seed.sql`, `supabase/functions/` (`_shared/` for AI, limits, auth, prompts)
- `tests/e2e/`, `tests/fixtures/`

## Rules
- Before a task, read `docs/PRD.md` and `docs/TECH-PLAN.md`, then the task in `docs/TASKS.md`.
- Do only the task asked. Do not start the next task. If the plan is wrong or missing something, say so and propose a new task instead of silently expanding scope.
- After a task: run lint, typecheck, tests and build; tick its checkbox in `docs/TASKS.md`; reply in simple Indonesian with what changed and how the user can check it (no terminal steps if possible).
- All UI text and AI replies to students in Bahasa Indonesia (English subject content stays English). Code, comments, DB names in English.
- Never commit secrets. Secrets live in Supabase function secrets, Vercel env vars or GitHub Actions secrets. The service role key and `GEMINI_API_KEY` must never reach frontend code.
- Every table has RLS. Never weaken a policy to make a feature work.
- AI is called only from Edge Functions, through `_shared/limits.ts` (daily + monthly limits) and `_shared/ai.ts` (zod-validated JSON).
- AI must never reveal a final answer before the student has tried after hint 3. Hints 2-3 and final answers stay server-side.
- Collect minimal personal data (children). Do not add fields like phone, address, school or face photos.
- Follow `docs/DESIGN.md` for every UI change.
- Mobile-first: test at 360px width; tap targets >= 44px; every data screen has loading, empty and error states.
- When the user changes a feature: update PRD, then TECH-PLAN if data changes, then add tasks with new IDs. Never renumber finished tasks.
