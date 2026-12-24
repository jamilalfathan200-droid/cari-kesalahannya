# carikes (Cari Kesalahannya)

Display name is **carikes** (lowercase); "Cari Kesalahannya" is the full name shown under the logo. Repo and package names stay `cari-kesalahannya`.

Mobile-first web app for Indonesian SMP/SMA students (grades 7-12, Kurikulum Merdeka). Students find and fix one planted mistake in a worked answer; they can also photograph their own work and get AI hints that never reveal the answer first.

## Stack
React + TypeScript + Vite, Tailwind + shadcn/ui (vendored in `src/components/ui/`, Phosphor icons), react-router, dnd-kit, Sal (`sal.js`, through `src/components/patterns/Reveal.tsx` only), Motion (`motion/mini`, in `Burst.tsx` only), KaTeX, mathjs, zod. Supabase (Postgres + RLS, Auth, Storage, Edge Functions in Deno, Cron). Cloudflare Workers AI (free plan, Gemma 4) via Edge Functions only. Resend for email. Hosted on Vercel.

## Commands
- `npm run dev`: dev server (http://localhost:5173)
- `npm test`: Vitest unit tests
- `npm run lint` (oxlint) / `npm run typecheck` / `npm run format` (Prettier)
- `npm run build`: production build
- `npm run e2e`: Playwright on the prototype build · `npm run e2e:live`: Playwright against the local Supabase stack with a fake Workers AI and Resend (run `npx supabase start -x edge-runtime` first; the specs start the functions themselves). Mobile viewport, traces off; details in TECH-PLAN §9.1
- `npx supabase db start` / `npx supabase db reset --local`: local Postgres with the migrations (needs Docker) · `psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -v ON_ERROR_STOP=1 -f supabase/tests/schema.sql`: schema checks
- `npm run test:functions`: Deno type check + tests for `supabase/functions` · local functions: `npx supabase functions serve --env-file supabase/functions/.local/fn.env` (gitignored; for a fake AI set `CLOUDFLARE_BASE_URL`)
- `npm run seed`: regenerate `supabase/seed.sql` and `supabase/bank/*.sql` (all questions) from `src/data` and `supabase/seed/items.json` (a test fails when they are stale) · `node scripts/bank.mjs [chapter] [first|all]`: check and print the question bank (TECH-PLAN "Question bank")
- Remote migrations: the `Database` GitHub Actions workflow runs `supabase db push` (secrets `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_PROJECT_REF`) · types: `npx supabase gen types typescript --local > src/types/database.ts`

## Layout
- `docs/`: PRD.md (what), TECH-PLAN.md (how), TASKS.md (order), DESIGN.md (look), BAB.md (chapter list), LANGKAH-PEMILIK.md (owner's click-by-click steps, in order), OPERASIONAL.md (errors, AI usage, backups)
- `src/routes/` pages · `src/components/player/` the shared ItemPlayer · `src/lib/check/` answer checker
- `supabase/migrations/`, `supabase/seed.sql`, `supabase/functions/` (`_shared/` for AI, limits, auth, prompts)
- `tests/e2e/`, `tests/fixtures/`

## Rules
- Before a task, read `docs/PRD.md` and `docs/TECH-PLAN.md`, then the task in `docs/TASKS.md`.
- Do only the task asked. Do not start the next task. If the plan is wrong or missing something, say so and propose a new task instead of silently expanding scope.
- After a task: run lint, typecheck, tests and build; tick its checkbox in `docs/TASKS.md`; reply in simple Indonesian with what changed and how the user can check it (no terminal steps if possible).
- Every reply about a change to the app ends with a clickable link to the live app: [Buka carikes](https://cari-kesalahannya.vercel.app) (owner's request).
- End every reply about a change to the app with a clickable link to the live app: [Buka carikes](https://cari-kesalahannya.vercel.app) (owner's request, 2026-12-19).
- All UI text and AI replies to students in Bahasa Indonesia (English subject content stays English). Code, comments, DB names in English.
- Never commit secrets. Secrets live in Supabase function secrets, Vercel env vars or GitHub Actions secrets. The service role key and `CLOUDFLARE_API_TOKEN` must never reach frontend code.
- Every table has RLS. Never weaken a policy to make a feature work.
- AI is called only from Edge Functions, through `_shared/limits.ts` (kill switch + monthly cap; students have no daily or per-photo limits, owner's decision T-48) and `_shared/ai.ts` (zod-validated JSON).
- AI must never reveal a final answer before the student has tried after hint 3. Hints 2-3 and final answers stay server-side.
- Collect minimal personal data (children). Do not add fields like phone, address, school or face photos.
- Follow `docs/DESIGN.md` for every UI change. Use only its tokens (`bg-primary`, `text-muted-foreground`, ...), never raw hex in components.
- Icons come from `@phosphor-icons/react`. When adding a shadcn/ui component, copy it into `src/components/ui/`, swap `lucide-react` icons for Phosphor ones and keep tap targets >= 44px.
- Mobile-first: test at 360px width; tap targets >= 44px; every data screen has loading, empty and error states.
- When the user changes a feature: update PRD, then TECH-PLAN if data changes, then add tasks with new IDs. Never renumber finished tasks.

## Design skills (installed in `.claude/skills/`)
- `ui-ux-pro-max`: design and UX data. For a new page or component, query it first, e.g. `python3 .claude/skills/ui-ux-pro-max/scripts/search.py "bottom navigation mobile" --domain ux` or `--stack react`. Treat results as advice: `docs/DESIGN.md` wins when they conflict. Do not run `--persist`; `docs/DESIGN.md` is the single design source.
- `canvas-design`: decoration art and its philosophy (`docs/brand/coretan-teliti.md`, `docs/brand/stabilo.md`); `real-sfx` (with the CC0 uisfx pack in `vendor/`): UI sounds. Follow `docs/DESIGN.md` "Hiasan" and "Suara" before adding either. `openverse-audio` holds Openverse API curl examples (its SKILL.md is mispackaged; the API needs a token and the host is not allowed in this environment).
- `sal-animasi` (ours): how Sal scroll animations work here, how to use `<Reveal>`, and its traps. Read it before adding or debugging a scroll animation.
- Contrast checks: `python3 .claude/skills/antislop-human/contrast-check.py "#FFFFFF" "#2B45FF"`. Check every new color pair and add the ratio to `docs/DESIGN.md`.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.claude/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.claude/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.claude/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.claude/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.claude/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.claude/skills/antislop-code/SKILL.md`
- Pixel clone or measured design spec: `antislop-pixel`: `.claude/skills/antislop-pixel/SKILL.md`
Mode for this project: the owner chose **during** on 2026-12-17 ("pakai skill ini dalam membuat desain aplikasi"). Treat it as the explicit session instruction in every session in this repo unless the owner says otherwise in the conversation: announce `antislop active: during (session override).` once before the first UI edit, apply the rules while building, and end UI tasks with the Delivery Gate report.
For a task with no UI, copy, interface, or comment surface, do not load or apply antislop.
<!-- antislop:end -->
