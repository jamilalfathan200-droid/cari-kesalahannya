# Tech Plan: carikes (Cari Kesalahannya)

Display name in the UI, browser tab and emails: **carikes** (lowercase). Full name "Cari Kesalahannya" appears under the logo. Repo, package and project identifiers stay `cari-kesalahannya`.

Read with `docs/PRD.md`. Feature IDs (F-xx) refer to the PRD. UI text is Indonesian; code, comments, DB names are English.

## 1. Stack

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | React 18+ + TypeScript + Vite | Chosen in the original plan; simple SPA, fast dev server |
| Routing | react-router (data router) | Standard for Vite SPAs |
| Styling/UI | Tailwind CSS v4 + shadcn/ui (vendored in `src/components/ui/`) + Phosphor icons | Accessible components, mobile-first; Phosphor gives regular + fill weights for active states (see `docs/DESIGN.md`) |
| Drag to order | dnd-kit (`@dnd-kit/core`, `@dnd-kit/sortable`) with TouchSensor + PointerSensor | Works with touch on cheap phones |
| Formulas | KaTeX (lazy-loaded) | Fast math rendering incl. chemistry like `H_2O` |
| Answer checking | mathjs (lazy-loaded) | Numeric and unit equivalence without AI |
| Validation | zod | Same schemas for forms and AI output |
| Backend | Supabase: Postgres + Row Level Security, Auth (magic link + Google), Storage, Edge Functions (Deno), Cron | One managed service, free tier, RLS protects children's data |
| AI | Cloudflare Workers AI, free plan, model Gemma 4 26B (`@cf/google/gemma-4-26b-a4b-it`), called only from Edge Functions | Free (owner's choice, T-52), reads photos and handwriting, inputs are not kept or used for training, JSON output |
| Email | Resend (SMTP for Supabase Auth + API for parent emails) | Supabase's built-in SMTP only reaches project team addresses |
| Hosting | Vercel (static SPA) | Free, deploys on every push |
| Tests | Vitest (unit), Playwright (e2e, mobile viewport 360x740) | Vitest fits Vite; Playwright is pre-installed in Claude Code cloud |
| Backups | GitHub Actions weekly `supabase db dump` → encrypted with `age` → artifact, 14-day retention | Free tier has no downloadable backups; repo is public, so dumps must be encrypted |

## 2. Domain rules (read before writing any logic)

### 2.1 Subjects and visibility

11 disciplines stored in `subjects`. Display rules:

| slug | name | levels | smp_group | is_sma_elective |
| --- | --- | --- | --- | --- |
| matematika | Matematika | SMP, SMA | null | false |
| matematika-lanjut | Matematika Tingkat Lanjut | SMA (grades 11-12) | null | true |
| fisika | Fisika | SMP, SMA | IPA | true |
| kimia | Kimia | SMP, SMA | IPA | true |
| biologi | Biologi | SMP, SMA | IPA | true |
| ekonomi | Ekonomi | SMP, SMA | IPS | true |
| geografi | Geografi | SMP, SMA | IPS | true |
| sosiologi | Sosiologi | SMA | null | true |
| bahasa-indonesia | Bahasa Indonesia | SMP, SMA | null | false |
| bahasa-inggris | Bahasa Inggris | SMP, SMA | null | false |
| informatika | Informatika | SMP, SMA | null | true |

- SMP (grade 7-9): show tiles Matematika, IPA, IPS, Bahasa Indonesia, Bahasa Inggris, Informatika. IPA tile lists chapters of fisika+kimia+biologi for the grade, each labeled with its discipline. Same for IPS (ekonomi+geografi).
- SMA grade 10: every subject except `matematika-lanjut`, which starts in grade 11 (`FROM_GRADE_11` in `src/lib/visibility.ts`).
- SMA grade 11-12: subjects where `is_sma_elective = false` plus those in `profiles.elective_subject_ids`.
- Every chapter of the student's grade is listed (309 chapters for grades 7-12, from `docs/BAB.md`), in book order by `sort_order`. New chapters are appended after the last one, because question ids contain the chapter number. SMP IPA/IPS mix disciplines in one book, so the tile's chapters are sorted by `sort_order` across disciplines, and each shows its discipline.
- A chapter with no item where `status = 'approved'` is shown muted, cannot be opened, and says "Soal sedang disiapkan". A subject tile says "N bab" and "X siap dilatih" (or "Soal sedang disiapkan" when X = 0); it is clickable whenever it has chapters.
- Implement once in `src/lib/visibility.ts` (`visibleSubjectTiles(profile, subjects)`) with unit tests.

### 2.2 Item types and check methods

| item_type | Student sees | Fix check |
| --- | --- | --- |
| step_error | `segments` as tappable cards; `wrong_index` is the wrong one | `check_method` (`math` or `accepted_list` or `choice`) |
| sentence_error | same, text | `accepted_list` or `choice` |
| code_error | same, monospace | `accepted_list` or `choice` |
| order_error | `segments` in stored (wrong) order, draggable | `order` against `correct_order` |
| multiple_choice | `prompt` statement + `fix_options` | `choice` |

- `correct_order` is an array of indices into `segments` giving the right sequence.
- `fix_options` always has 3 strings, exactly one equal to `correct_segment`. Shuffle on display.
- Typed fix answers are accepted if they match `correct_segment` or any of `accepted_answers` under the item's `check_method`.
- `final_answer` (optional) is checked with `math` if `check_method = 'math'`, otherwise with `accepted_list` normalization.

### 2.3 Answer checker (`src/lib/check/`)

Pure functions, no React, 100% unit-tested. Used by the browser and, unchanged, by the Edge Functions (T-25): `src/lib/check/*` and `src/lib/schemas/item.ts` use relative imports with `.ts` extensions (no `@/` paths), so Deno and the Supabase bundler can load them. It builds a small mathjs instance (arithmetic + units only), so typed answers cannot call matrix, range or import functions. That instance is still about 95 KB gzip: load the checker lazily (the Latihan page, Buku Kesalahan "Latih ini" and Tangga), never in the initial bundle.

- `normalizeText(s)`: trim, lowercase, collapse whitespace, normalize unicode quotes/dashes (`−` `–` → `-`).
- `normalizeMath(s)`:
  - `×`, `·` → `*`; `÷`, `:` between numbers in expressions → `/` (but NOT in scale strings like `1:100.000`; handle scale with a dedicated `parseScale`); `−` → `-`; `²` `³` → `^2` `^3`.
  - Indonesian numbers: if a token matches `^\d{1,3}(\.\d{3})+(,\d+)?$` remove dots (thousands) and turn the comma into a decimal point; otherwise a single comma between digits is a decimal point (`2,5` → `2.5`).
  - Unit aliases: `jam` → `h`, `menit` → `min`, `detik` and `sekon` → `s`, `km/jam` → `km/h`, `ons` → `100 g`, `liter` → `L`, `Rp` prefix removed.
  - A letter `x` between two numbers with spaces (`6 x 7`) means times; `2x` stays a variable. `%` after a number is percent (`25%` = 0.25).
- `mathEqual(a, b)`: evaluate both with mathjs. If both have units, convert to the same base unit and compare; if only one has units, return false. Numeric tolerance: relative 1e-6, absolute 1e-9. Parsing errors return false, never throw. Inputs over 200 characters return false.
  - Steps are often equations or chains (`2x = 13 - 5`, `a = 20 / 4 = 5 m/s²`, `= 5 km`). Split on `=`; a leading `=` (a continued line) is dropped. The last parts must be equal, and the first parts too when both answers have a left side. So `2x = 8` matches `2x = 13 - 5`, `x = 13 - 5` does not, and `x = 4` matches the final answer `4`.
  - Free symbols that are not unit names (`x`, `a`) are variables: both sides are compared at 3 fixed points. Unit names (`m`, `s`, `t` = tonne) stay units.
  - A map scale `1:N` counts as the number 1/N; `parseScale(s)` returns N or null.
- `listMatch(answer, accepted[], subject)`: `normalizeText` equality with any. For `bahasa-indonesia`, `bahasa-inggris` and `informatika` items, punctuation and spelling must be exact (only case and whitespace normalized; in code, punctuation is syntax); for other subjects also strip trailing punctuation.
- `orderMatch(order, correct)`: array equality.
- `check(item, answer, subject)`: dispatches by `check_method`, returns `{ correct: boolean }`. `math` also accepts an answer that matches as text. `choice` compares with `correct_segment` keeping letter case (spaces and curly quotes tidied), so an item whose mistake is a capital letter must use `choice`, not `accepted_list`.
- `checkFinal(item, answer, subject)`: the `final_answer` rule from 2.2; false when the item has none.

Required test cases (from PRD 6): `"13 - 5"`, `"13−5"`, `"8"` equal 8; `"72 km/jam"` = `"72 km/h"` = `"20 m/s"`; `"2,5"` = 2.5; `"100.000"` = 100000; `"Ke Pasar"` and `"ke  pasar"` match `["ke pasar"]`; `"for i in range(10):"` matches; garbage input returns false.

Chemistry equations are not evaluated; use `accepted_list` or `choice` for them.

### 2.4 Play flow state (bank, "Latih ini" and stepping stones share one component)

`PlayableItem` type = the student-facing subset of `items` (also produced from stepping-stone JSON). Component `<ItemPlayer item subject mistake? stairsTo? nextLabel onDone(result) onNext>` in `src/components/player/`; the flow is a pure reducer (`machine.ts`, unit-tested). `onDone` fires once when the summary opens; `onNext` is the summary's forward button. States:

1. `find`: tap a segment (step/sentence/code), drag cards then "Periksa urutan" (`order_error`), or pick an option (`multiple_choice`, options are the shuffled `fix_options`, checked with `check()`). Each wrong tap, wrong order check or wrong pick counts as one wrong tap: #1 → show `hint_1`; #2 → `hint_2`; #3 → highlight the correct segment (or show the correct order / mark the right option), show `explanation`, offer "Naik tangga pelan-pelan" (bank only) and continue.
2. `fix` (step/sentence/code only): tabs "Pilih jawaban" / "Ketik sendiri" (only options for `check_method = 'choice'`, only typing when there are no `fix_options`). One try: a wrong fix shows "Yang benar: ..." and the flow continues.
   `review` (`order_error`, `multiple_choice`): replaces `fix`. The answered cards are locked, the result or explanation shows, and "Lihat ringkasan" (or "Isi jawaban akhir") continues. For these types `fix_correct` = solved before the reveal.
3. `final`: only if `final_answer`.
4. `summary`: mistake type `label_id`, `hint_rule`, `explanation`, "Soal berikutnya".

`onDone` returns `{ found_mistake, wrong_taps, fix_correct, final_correct }` and the page writes one `attempts` row.

Bank runs (Latihan, one chapter; "Latih ini", one mistake type, up to 5 approved items of the student's level, easiest first) share `<Practice>` in `src/components/player/Practice.tsx`: one item per screen, then an end screen with the score. The admin item form renders `ItemPlayer` as its live preview.

Stepping stones pass `maxWrong={2}`: they carry one hint, so the 2nd wrong tap shows the answer and explanation. If the step was not found alone, the summary's button is "Coba lagi anak tangga ini" and the same step starts again; otherwise it climbs to the next step. After the last step: "Sekarang coba lagi soal awalmu!" and a button back to the original item or photo session.

### 2.4.1 Prototype data (until T-20 to T-23)

- `src/data/attempts.ts`: a sample history filtered to the profile's subjects and level; `useHistory()` feeds Beranda, Profil and Buku Kesalahan. `src/lib/stats.ts` turns attempts into totals, per-subject accuracy (`statsBySubject`) and the 30-day top-3 mistakes per subject (`mistakeProfile`), all tested. T-23 swaps the sample for `attempts` rows and the `mistake_profile` view.
- `src/data/chapters.ts`: the full chapter list from `docs/BAB.md`, ids `ch-<subject>-<grade>-<n>` (n counts that subject's chapters in the grade). Only 10 chapters have example items; the rest show "Soal sedang disiapkan".
- `src/data/admin.ts`: sample drafts and reports with `useAdminItems()` / `useReports()`; review decisions last until reload. T-22 reads `items` and `ai_reports`.
- The prototype store (`src/lib/prototype.ts`) has `view`: `sample`, `empty`, `loading` or `error`, switched under Profil > Mode prototipe ("Tampilan data"), so every data page can show its empty, loading and error states. "Coba lagi" switches back to `sample`.
- `src/lib/schemas/item.ts`: `validateItem` holds the §2.2 rules for the admin form (and the AI drafts in T-26), tested against every example item. The form edits `fix_options` as "correct + 2 wrong", so exactly one option equals `correct_segment` by construction.
- "Hapus semua dataku" and `/hapus-data` only clear this browser's data or show the done state; in live mode they call `delete-my-data` and `parent-delete-data` (T-28).

### 2.4.2 Live mode and ids (T-18)

- `live` (`src/lib/supabase.ts`) is true when the build has `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`. Without them the app is the prototype on sample data, so a deploy without keys keeps working. supabase-js is imported lazily.
- Subjects, chapters and mistake types are shipped with the app from `src/data` (the same files generate `supabase/bank/00-subjects.<hash>.sql`), so pages need no request for them. The app uses the readable ids; the database stores `md5(readable id)::uuid`. `src/lib/ids.ts` converts at the boundary (`dbId`, `appId`). Items, attempts and sessions keep their database uuids.
- `src/lib/session.ts` is the only place that talks to Supabase Auth and `profiles`.

### 2.5 Photo tutoring flow (`/foto/:sessionId`)

1. Confirm: the student edits the reading (question + lines, add/remove lines) and presses "Benar, periksa".
2. Check: the first wrong line gets the ring, hint 1 shows. "Minta petunjuk lagi" opens hint 2, then hint 3. The fix box checks the typed line; a wrong fix says only "Belum tepat".
3. After hint 3: "Aku belum paham" goes to the staircase; two wrong fixes after hint 3 also offer it. The final answer is shown only once the fix is right.
4. All correct (or fixed): a done screen with "Foto PR lain".

T-37 (reading): the confirm screen starts with the "papan soal": the question rendered with MathText and three buttons, "Soal sudah benar", "Ketik sendiri" (opens the textarea) and "Baca ulang lebih teliti" (`read-photo` with `{ session_id, reread: true }`). Check mode keeps the answer lines under it.

T-38 (guide mode, F-20): `photo_sessions.mode = 'guide'`. The photo holds only the question; the reading has no segments. After "Soal sudah benar" the student picks "Paparkan rumus soalnya" or "Langsung mulai"; both call `guide-step` `start`, which builds the plan once (AI) and moves the session to `tutoring`. The page then shows the solved steps, the current task, "Rumus langkah ini" and an answer box. After one wrong try (T-40) the page offers "Minta petunjuk" and "Lihat jawaban"; the last step's answer, which is the final answer, still needs its formula open and 3 wrong tries; the last step's correct answer ends the session (`solved`) and shows the final answer.

T-42 (speed and help): the photo goes straight to `read-photo` as form data; the function stores it while the AI reads. `/foto` wakes that function with an OPTIONS request; nothing is uploaded before "Kirim foto". While the question board shows, the page calls `guide-step` `prepare`, so `start` usually finds the plan ready. Clues open once the step's formula is open or a try was wrong. `WithHelp` puts a round "?" beside buttons whose effect is not obvious. Function replies that used the AI carry `trace` (model, setting or error, ms) and `server_ms`, never content; the photo session page lists them for the admin role only.

T-43 (plan speed): the plan the student waits for comes from the fast model with low thinking (effort `quick`). For `fast` and `quick`, `callAi` also asks the stronger model after 4 s of silence and takes the first good reply. After `prepare` has stored the quick plan, the stronger model plans again through `EdgeRuntime.waitUntil` (counted as `guide-plan-second`, monthly cap only); its plan replaces the quick one only while the session is still `confirming` with the same question.

T-50 (coaching): the plan asks for smaller steps (2-7, one new idea each, an easy first step) and a `why` per step, shown once it is done. After a wrong answer the page calls `guide-step` `coach` by itself: the verdict shows at once, the coaching follows. The AI gets the finished steps, the hidden answer, the student's last 4 wrong answers and the questions it already asked, and returns `{ look, ask }`. `split` puts 1-3 small tasks (`sub: true`) in front of the current step in `ai_result.steps`; labels become `2a`, `2b`, then `2`. A step splits once, a small task never. Answers stay hidden: `leaks()` in `_shared/guide.ts` refuses coaching that holds an unseen answer (this step, later steps, final), which counts as a bad reply, so the stronger model is asked; small tasks with the answer are dropped; the last step keeps its lock (formula and 3 tries, counted again after a split). Failed coaching is silent. Counted as `guide-coach` and `guide-split` (monthly cap only).

T-53 (split speed): small tasks hold only `task`, `formula` and `answer` (no clues, reason or other spellings), about a quarter of the text. When a step may be split and the student opens its formula or answers wrong, the page calls `guide-step` `prepare-split`; the result waits in `ai_result.split` (service-only, matched by the step's task) and `split` uses it without a new AI call.

T-54 (first step first; replaces the T-43 plan speed): `prepare` and `start` ask the AI only for the overview and step 1 (`guideFirstPrompt`) and store `ai_result` with `open: true`. The page then calls `rest`, which plans the other steps, both clues and reasons of step 1, and the final answer (`guideRestPrompt`, counted as `guide-rest`) while the student works on step 1. While a plan is open, step 1 is never the last step and the page shows no total. The page waits for `rest` before every action except formula and overview; if it failed or the page was reloaded, the server plans the rest inside that action. Only the first writer closes an open plan, and only for the same question. A verdict is one AI call that returns `{ feedback, is_correct }`; there is no second look any more. More wrong answers are decided without the AI: another choice letter, the same unit with another whole number, a whole number that differs from the plan's other spelling. `callAi` has `patience`: without a reply after 8 to 25 s it asks once more beside the first try, takes the first good reply and drops the other.

T-55 (verdict first): `answer` is judged at once, also while the plan is open. Only a right answer needs the next step; `planning: true` says the page's `rest` request is still running, so the server waits for its result (up to 20 s) instead of paying twice. Without the AI the computer also refuses: another result behind the same left side (`2x = 18` for `2x = 13 - 5`) and another expression in the same variables. The plan prefers tasks answered with a number, an expression or up to three words.

T-56 (a split always helps): small tasks are dropped only for the current step's answer or the final answer, not for words of later steps. A bare number, a missing formula or too many tasks no longer spoils a reply. When both AI tries still fail, `split` opens the step's formula and all its clues and sets `revealed.unsplit` (no second split of that step) instead of an error; a used-up allocation is still reported. The admin's "Waktu AI" names the field that was wrong, never its text.

Prototype (T-09): `src/data/fake-ai.ts` stands in for `read-photo`, `check-work`, `check-step` and `stepping-stones`. The reading is the subject's example item; ids are `contoh` or `contoh-<subject>`; progress lives in `sessionStorage`; `?kembali=` (in-app paths only) says where the staircase returns. T-25 and T-26 replaced these in live mode (keys set) with the Edge Functions and `photo_sessions` (the page reads the row; `revealed` holds what the student has been shown). Since T-29 live mode offers the staircase too: the button opens `/tangga/baru?foto=<session>` (or `?soal=<item>` from the bank), which calls `stepping-stones` and replaces itself with `/tangga/<set id>`. A photo session reuses its set (no second AI call) and has its try counters reset. Practice links back with `?soal=<item>` so the student lands on the problem they climbed from. Live progress (`current_step`, `completed`) is saved on every step; each finished step writes an `attempts` row with `source = 'stepping_stone'`; a finished set opens again from step 1.

## 3. Data model (Postgres, schema `public`)

All `id` are `uuid default gen_random_uuid()` unless stated. All `created_at timestamptz default now()`. Every user-owned table references `profiles(id) on delete cascade` so deleting the auth user deletes everything.

Migrations live in `supabase/migrations/` and reach the project through the `Database` GitHub Actions workflow (`supabase db push`). Table privileges are granted explicitly (`20261218000000_api_grants.sql`): new Supabase projects no longer grant them to the API roles by default. `authenticated` and `service_role` get table privileges, `anon` gets none, and RLS decides the rows. The schema migration turns RLS on for every table with no policies; the policies below arrive in the RLS migration (T-14). Checks in the database mirror the structural rules of §2.2 (shape per `item_type`, `fix_options` contains `correct_segment`), the grade per level, and "grade 11-12 has at least one elective"; `src/lib/schemas/` keeps the friendlier messages.

Helper: `is_admin()` SQL function, `security definer`, `stable`, returns `exists(select 1 from profiles where id = auth.uid() and role = 'admin')`. Set `search_path = public`.

### profiles
| column | type | notes |
| --- | --- | --- |
| id | uuid pk | references `auth.users(id) on delete cascade` |
| nickname | text not null | 2-30 chars |
| level | text not null | check in ('SMP','SMA') |
| grade | int not null | check 7-12; SMP 7-9, SMA 10-12 (check constraint) |
| elective_subject_ids | uuid[] not null default '{}' | used only for grade 11-12 |
| role | text not null default 'student' | check in ('student','admin') |
| parent_email | text not null | |
| parent_token | uuid not null default gen_random_uuid() unique | used in the parent delete link |
| consent_at | timestamptz not null | when the student ticked consent |
| parent_notified_at | timestamptz | set by `notify-parent` |
| study_ai_notice_at | timestamptz | when the parent was told about F-11 and F-22; opens both tools; set by `notify-parent` and `announce-study-ai` |
| created_at | timestamptz | |

RLS: select/update own row (`id = auth.uid()`); insert own row only as `role = 'student'` with `parent_notified_at` and `study_ai_notice_at` null; admin select all. Trigger `protect_profile_columns` (before update): if the caller is the `authenticated` role and not `is_admin()`, reject changes to `role`, `parent_token`, `parent_notified_at`, `study_ai_notice_at`, `consent_at` (the SQL editor and Edge Functions run as other roles). Admins are promoted by SQL in the Supabase dashboard only.

### subjects
`id, slug text unique, name text, levels text[], smp_group text null check in ('IPA','IPS'), is_sma_elective bool, color text, icon text, sort_order int`.
RLS: select for `authenticated`; write admin only.

### chapters
`id, subject_id → subjects, level text, grade int, title text, sort_order int`. Index `(subject_id, grade)`. `sort_order` is the chapter number in the Buku Siswa; for SMP IPA/IPS it is the number in the one mixed book. Seeded from `docs/BAB.md` (same rows as `src/data/chapters.ts`).
RLS: select `authenticated`; write admin.

### mistake_types
`id, subject_id → subjects, code text, label_id text, hint_rule text`, unique `(subject_id, code)`. Every subject has a row with code `other` ("Kesalahan lain").
RLS: select `authenticated`; write admin.

### items
| column | type | notes |
| --- | --- | --- |
| id | uuid pk | |
| chapter_id | uuid → chapters | |
| item_type | text | check in ('step_error','sentence_error','order_error','code_error','multiple_choice') |
| check_method | text | check in ('math','choice','accepted_list','order') |
| difficulty | int | 1-3 |
| prompt | text | may contain LaTeX between `$...$` |
| segments | jsonb | string[] |
| wrong_index | int null | null for order_error and multiple_choice |
| correct_segment | text null | |
| accepted_answers | text[] default '{}' | |
| fix_options | jsonb null | string[3] |
| correct_order | int[] null | order_error only |
| final_answer | text null | |
| mistake_type_id | uuid → mistake_types | |
| hint_1, hint_2, explanation | text not null | |
| status | text default 'draft' | check in ('draft','approved','rejected') |
| created_by | text | check in ('human','ai') |
| reviewed_by | uuid null → profiles | |
| reviewed_at | timestamptz null | |
| created_at, updated_at | timestamptz | |

Check constraints per type (e.g. order_error requires `correct_order`; tap types require `wrong_index`). zod schema `src/lib/schemas/item.ts` mirrors them for the admin form and AI drafts.
RLS: students select only `status = 'approved'`; admin all.
Index `(chapter_id, status, difficulty)`, `(mistake_type_id, status)`.

shortcut: answers are readable by the student's browser, fine for self-practice; move checking server-side before graded class quizzes (v2).

### attempts
`id, user_id → profiles, item_id null → items, source text check in ('bank','photo','stepping_stone'), subject_id → subjects, chapter_id null, photo_session_id null, stepping_stone_set_id null, found_mistake bool, wrong_taps int, fix_correct bool, final_correct bool null, mistake_type_id null → mistake_types, created_at`.
Index `(user_id, created_at desc)`, `(user_id, subject_id, mistake_type_id)`.
RLS: select/insert own; no update/delete by students (delete happens through account deletion cascade).

### photo_sessions
`id, user_id, subject_id, image_path text null, transcription jsonb, confirmed_segments jsonb, ai_result jsonb, hint_level int default 0, check_step_count int default 0, needs_review bool default false, status text check in ('reading','confirming','tutoring','solved','stepping_stones','rejected'), revealed jsonb default '{}', created_at, updated_at`.
`revealed` (T-25): what the student has been shown: `question, wrong_index, mistake_type_id, hints[], tries, wrong_after_3, solved, final_answer`. T-37 adds `rereads` (careful re-reads used; no maximum since T-48).
T-38 (migration `20261219000000_photo_guide.sql`): `mode text not null default 'check' check in ('check','guide')`, readable through the column grant. Guide sessions keep the plan in `ai_result`: `{ overview, steps: [{ task, formula, answer, clues[] }], final_answer }` (2-8 steps; plans from before T-40 have no `clues`), and `revealed` adds `overview?, step` (current index), `tasks[]` (tasks shown), `formulas[]` (formula per shown step or null), `answers[]` (the student's correct answers), `shown[]` (indexes whose answer the student chose to see), `clues[]` (opened for the current step), and `clues_left, can_show, can_split, last_step` (which buttons the page offers). T-50 adds `why?` and `sub?` to the plan's steps, and `wrong[], coach?, asked[]` (current step), `whys[]`, `labels[]`, `total` to `revealed`; older sessions work without them.
RLS: select own, but only through column grants that leave out `ai_result` and `image_path` (migration `20261217000200_photo_private.sql`); insert/update only by Edge Functions (service role). `image_path` set to null when the photo is deleted.

### stepping_stone_sets
`id, user_id, subject_id, source_attempt_id null, photo_session_id null, steps jsonb, current_step int default 0, completed bool default false, created_at`.
RLS: select own; update own `current_step`, `completed` only (trigger guards other columns); insert by Edge Function.

### ai_usage
`id, user_id null, function_name text, created_at`. Index `(user_id, function_name, created_at)`, `(created_at)`.
RLS: none for students (service role only).

### ai_reports
`id, user_id, ref_table text, ref_id uuid, note text (max 500), excerpt text (max 2000), created_at`. `ref_table`: `items`, `photo_sessions`, `stepping_stone_sets`, and since T-66/T-67 `subjects` (book page) and `chapters` (tutor); only those two fill `excerpt`, because nothing else keeps what the AI wrote.
RLS: insert own; admin select all.

### Storage
Bucket `homework-photos`, private. Path `{user_id}/{photo_session_id}.jpg`. Policy: insert into own folder (`(storage.foldername(name))[1] = auth.uid()::text`), max 2 MB, `image/jpeg` only. No select policy for anyone except service role (admins cannot view photos).

### Views
- `chapter_stats` (security invoker): per chapter, `approved_count`. Used to mark chapters with no approved item as "Soal sedang disiapkan".
- `my_mistake_profile` (security invoker): for `auth.uid()`, last 30 days, per subject + mistake type, count of attempts where `found_mistake = false or fix_correct = false or final_correct = false`.

## 4. Routes

| Path | Auth | Page |
| --- | --- | --- |
| `/masuk` | public | Login (Google button, magic-link email) |
| `/auth/callback` | public | Supabase redirect handler |
| `/privasi` | public | Privacy page |
| `/hapus-data?token=` | public | Parent delete confirmation |
| `/mulai` | user without profile | Onboarding |
| `/` | student | Beranda |
| `/mapel/:slug` | student | Chapters (`slug` may be `ipa` / `ips` for SMP groups) |
| `/latihan/:chapterId` | student | Bank practice, easy to hard (difficulty asc, then created_at), unanswered first |
| `/materi/:chapterId` | student | Chapter explanation and flashcards |
| `/halaman` | student, after the notice to parents | "Rangkum materi": up to 10 pages, then sections, formulas and self-made questions (F-11) |
| `/tanya/:chapterId` | student, after the notice to parents | Tutor for one chapter (F-22) |
| `/ulangan` | student | Bank items due for review today, max 10 |
| `/ujian` | student | Mock exam: setup, run, result (one route; state in `sessionStorage`) |
| `/latih/:mistakeTypeId` | student | 5 approved items of that mistake type for the student's level |
| `/foto` | student | New photo session |
| `/foto/:sessionId` | student | Confirm transcription + tutoring |
| `/tangga/:setId` | student | Stepping stones |
| `/buku-kesalahan` | student | Mistake book with filters |
| `/profil` | student | Stats per subject |
| `/pengaturan` | student | Edit profile, sign out, delete my data |
| `/admin` | admin | Review queue |
| `/admin/soal/baru`, `/admin/soal/:id` | admin | Item form + live preview + AI draft |
| `/admin/laporan` | admin | AI reports |
| `/admin/kabar` | admin | Email parents about F-11 and F-22 and open both for existing students |

Route guards in `src/routes/guards.tsx`: `RequireAuth`, `RequireProfile`, `RequireAdmin`. Guards are UX only; RLS is the real protection.

Vercel SPA rewrite: `vercel.json` with `{"rewrites":[{"source":"/(.*)","destination":"/index.html"}]}`.

## 5. Server endpoints (Supabase Edge Functions)

All in `supabase/functions/`. Shared code in `supabase/functions/_shared/`:
- `ai.ts` (T-52): `callAi({ system, parts, schema })`: Workers AI chat completions through `fetch`. The zod schema is sent as `response_format`, without text lengths and number bounds (Workers AI refuses some, error 8007), and the reply is checked with zod again. Only `finish_reason: stop` counts. A failed call is tried once more without `response_format` (every prompt describes the shape too), then a typed 502. The admin sees the status and Cloudflare error code of failed calls under "Waktu AI" on both photo pages.
- Free allocation: 10,000 neurons a day for the whole account, back at 00:00 UTC (07:00 WIB). Gemma 4 costs 9,091 neurons per million input tokens and 27,273 per million output tokens (https://developers.cloudflare.com/workers-ai/platform/pricing/). When it is spent (error 3036) the student gets 503 `ai_paused` with the time it comes back. On the Workers Free plan nothing is billed.
- Speed (T-41, T-52): Gemma's thinking is off: other projects report that it uses up the whole reply and leaves it empty. 60 s at most per try. There is one model, so no second model runs beside a slow one and the guide is planned once: both would spend the free allocation twice. Login, profile, limit counts and the photo download run side by side.
- Speed of answer checks (T-48): the cost check starts beside the first queries, judge prompts are short, the guide plan lists other accepted spellings (`also`) so more answers need no AI, step replies carry the new state (no second request), and focusing the answer box wakes the function.
- `limits.ts`: `assertAiAllowed(userId, fn)`: checks `AI_ENABLED`, monthly total in `ai_usage` < `AI_MONTHLY_CALL_LIMIT`, the daily limit of admin drafts (day boundary in `Asia/Jakarta`). Inserts the `ai_usage` row on success.
- `auth.ts`: get user from the `Authorization` header; reject if missing.
- `tutor.ts`: imports the app's checker from `src/lib/check` (one copy; `math.test.ts` runs `tests/fixtures/math-cases.json` under Deno): `needsReview`, `fixIsCorrect` (local check before AI), `mistakeIdFor` (unknown code → `other`). `drafts.ts`: AI draft → `ItemDraft`, then `validateItem` from `src/lib/schemas/item.ts`.
- Gateway `verify_jwt` is off for every function (`supabase/config.jsonc`): it does not understand the new asymmetric signing keys. Each function calls `requireUser` itself.
- `CLOUDFLARE_BASE_URL` (optional) points `ai.ts` at a fake server in local tests; never set it in production.
- Safeguards for minors (T-51): grade and parent consent at onboarding, content rules in `COMMON_RULES`, a distress rule in the coach prompt, AI labels, Laporkan → `/admin/laporan`, safe-use tips and the privacy law on `/privasi`.
- Deploy: `.github/workflows/functions.yml` (`supabase functions deploy`, same secrets as the Database workflow). Tests: `npm run test:functions` (Deno check + test); CI job `functions`.
- `prompts.ts`: system prompts below.
- `cors.ts`.

Limits (T-48): students have no daily, per-photo or per-session limits. `draft-items` 50 a day (admin). Limit reached → HTTP 429 with `{ code: 'daily_limit', message }`; monthly cap or `AI_ENABLED=false` → HTTP 503 `{ code: 'ai_paused' }`.

| Function | Input | Output | Notes |
| --- | --- | --- | --- |
| `read-photo` | `{ subject_id, image_path }` | `{ session_id, is_schoolwork, question, segments[], unreadable_parts }` | Creates `photo_sessions`; downloads image with service role; sends inline base64 |
| `read-photo` (T-37/38) | Form data `photo` (JPEG, max 2 MB), `session_id` (new uuid), `subject_id`, `mode` (T-42); or the older `{ subject_id, image_path, mode? }`; or `{ session_id, reread: true }` | same | `mode` `'guide'` reads only the question. A re-read needs status `confirming` and the photo; counted in `revealed.rereads` and as `read-photo-retry` (monthly cap only); sends the previous reading as "may be wrong" and thinks longer (effort `careful`). The first read uses the fast model; gaps (`unreadable_parts`, no question, not schoolwork) get a second look by the stronger one, counted as `read-photo-retry` |
| `guide-step` (T-38) | `{ session_id, action: 'prepare', question }` · `{ session_id, action: 'start', question, overview: boolean }` · `{ session_id, action: 'formula' \| 'overview' \| 'clue' \| 'show' }` · `{ session_id, action: 'split' \| 'coach' }` (T-50) · `{ session_id, action: 'prepare-split' }` (T-53) · `{ session_id, action: 'rest' }` (T-54) · `{ session_id, action: 'answer', answer }` | `{ ok, status, revealed }`; `prepare`: `{ ok }`; `coach`: `{ ok, coach }` | `prepare` (T-42) plans in advance while `confirming` and stores the plan with its question in `ai_result` (service-only); a slower plan for an older question never replaces a newer one. `start` reuses the plan when the question matches. `start` claims `confirming` → `tutoring` (double tap pays once) and calls the AI once (`guide-plan`). `answer`: local check (`fixIsCorrect`) first, then two different whole numbers are simply wrong (`surelyWrong`), else AI (`judge.ts`: fast model, an unsure "no" is judged again by the stronger one); the reply carries `status` and `revealed`, so the page needs no second request; 20 checks per session (`check_step_count`). `clue` (no AI call, stored in the plan) and `show` from the first wrong try; on the last step `show` needs the formula open and `tries >= 3` |
| `check-work` | `{ session_id, confirmed_segments[], question, prepare? }` | The new state: `{ status, confirmed_segments, hint_level, needs_review, revealed }`; `prepare`: `{ ok }` | `prepare: true` (T-48) checks the reading while the student still compares it with the photo and keeps the reply in `ai_result` with a hash of the text (`for`); confirming the same text uses it at once. Claims the session (`confirming` → `tutoring`) so a double tap pays once. Stores the full AI result in `ai_result` (not readable by students: column grants); `revealed` holds only hint_1. Inserts the `attempts` row (`source='photo'`, `found_mistake = fix_correct = all_correct`) |
| `read-page` (T-66, T-70) | Form data `photo` (JPEG, max 2 MB), `subject_id`, `before` (title of the previous page, optional) | `{ title, sections[], formulas[] }` | One page per call; the browser asks for the pages one by one. Stores nothing but the `ai_usage` row. 422 `not_a_page`; 403 `not_open` without `study_ai_notice_at` |
| `make-quiz` (T-70) | `{ subject_id, notes, n, avoid }`: the summary text, how many questions, questions already asked | `{ quiz[] }` | Questions from the summary the student is looking at. Questions without exactly one right option are dropped (`usableQuiz`). Same gate; stores nothing but the `ai_usage` row |
| `ask-tutor` (T-67) | `{ chapter_id, talk: [{ from: 'student' \| 'tutor', text }] }` (last 7 lines used, the last one from the student) | `{ reply, ask }` | Stores nothing but the `ai_usage` row. The model also writes the exercise's `answer`; a reply that holds it is refused (`leaks`) and asked again once; `answer` never leaves the server. 403 `not_open` as above |
| `next-hint` | `{ session_id }` | `{ hint_level, revealed }` | No AI call; reads stored `hint_2`/`hint_3` |
| `check-step` | `{ session_id, answer }` | `{ is_correct, status, revealed }` | Local check first (`localVerdict`), AI only when it cannot decide. A wrong fix gets only "Belum tepat."; `final_answer` only when correct (then the attempt gets `fix_correct = true`). |
| `stepping-stones` | `{ source: 'photo'\|'bank', session_id?, item_id?, attempt_id? }` | `{ set_id }` | Verifies math steps with mathjs, regenerates once if wrong, drops steps still wrong |
| `draft-items` | `{ chapter_id, item_type, n (1-10) }` | `{ created: number }` | Admin only; inserts `status='draft', created_by='ai'` after zod validation |
| `notify-parent` | none (uses caller's profile) | `{ ok }` | Called after onboarding; sends Resend email; sets `parent_notified_at` and `study_ai_notice_at`; once per profile |
| `announce-study-ai` (T-68) | none | `{ sent, left }` | Admin only. Emails the parents of existing students who had the first email but not this one, 40 per call with a pause between them, and sets `study_ai_notice_at` for each email that went out |
| `delete-my-data` | none | `{ ok }` | Deletes storage folder then `auth.admin.deleteUser` (cascade) |
| `parent-delete-data` | `{ token }` | `{ ok }` | Public; looks up `parent_token`; same deletion; rate-limited by IP (10/hour) |
| `cleanup-photos` | header `x-cron-secret` | `{ deleted }` | Daily via Supabase Cron + pg_net; removes photos older than 7 days via Storage API and sets `image_path = null` |

T-28 notes (migration `20261217000300_cleanup_and_limits.sql`):
- `request_log (id, key, created_at)`: RLS on, no policies, so only the service role reads or writes it. `parent-delete-data` logs `parent-delete:<sha256 of IP>` (no raw IP) and refuses with 429 after 10 tries in an hour; `cleanup-photos` drops rows older than a day.
- `old_photo_paths(days)`: security definer, executable by `service_role` only; lists `homework-photos` objects older than `days` (1000 per run).
- Cron job `cleanup-photos` at `0 20 * * *` UTC (03:00 WIB) calls the function with `net.http_post`, reading the URL and secret from Vault (`project_url`, `cron_secret`), so no secret sits in a migration.
- `notify-parent` runs once right after onboarding without blocking it. If it fails, `parent_notified_at` stays null and Beranda shows "Kirim lagi". `RESEND_BASE_URL` exists only so local tests can point at a fake Resend.
- `verify_jwt = false` for all four (the functions check the caller themselves); `parent-delete-data` and `cleanup-photos` need no login.

Why `check-work` hides hints 2/3 and the final answer from the client: the "never reveal before trying" rule must hold even if a student reads network responses.

## 6. AI prompts used in the app

Common rules appended to every system prompt (`COMMON_RULES`):
```
Kamu hanya membahas pelajaran sekolah. Jika permintaan di luar pelajaran, isi field pesan dengan "Yuk, kita kembali ke soalnya."
Jangan membahas SARA, kekerasan, atau topik dewasa.
Gunakan bahasa Indonesia sederhana dan ramah. SMP: untuk umur 12-15. SMA: sedikit lebih formal.
Untuk Bahasa Inggris, kutip kata bahasa Inggrisnya apa adanya, penjelasan tetap bahasa Indonesia.
Balas hanya JSON sesuai skema.
```

### read-photo
System:
```
(teks terbaru: readPhotoPrompt di supabase/functions/_shared/prompts.ts)
```
Schema: `{ is_schoolwork: boolean, question: string, segments: string[] (max 30), unreadable_parts: number }`.

### read-photo, guide mode and careful re-read (T-37/38)
Guide mode: same prompt, but "Foto ini hanya berisi soal. Tulis ulang soalnya saja dengan lengkap; segments boleh kosong." Re-read appends the previous reading: "Bacaan sebelumnya mungkin keliru: {question}. Baca ulang foto huruf demi huruf, perhatikan pangkat, pecahan, tanda minus dan koma."

### guide-plan, guide-rest, guide-coach, guide-split (T-38, T-50, T-54)
Newest texts and schemas: `guideFirstPrompt`, `guideRestPrompt` (T-54), `guideCoachPrompt`, `guideSplitPrompt` in `supabase/functions/_shared/prompts.ts`. Effort `quick`.

### check-work
System:
```
Kamu guru {mapel} {jenjang} yang sabar. Periksa jawaban siswa bagian demi bagian dan temukan bagian PERTAMA yang salah. Jangan memberi jawaban akhir di petunjuk. Pilih jenis kesalahan dari daftar kode ini: {codes}. Buat tiga petunjuk bertingkat: hint_1 hanya menunjuk bagian ("Coba cek lagi langkah ke-2"), hint_2 pertanyaan pancingan tentang aturannya, hint_3 penjelasan aturan dengan contoh kecil yang BERBEDA dari soal. Beri confidence 0 sampai 1.
```
Schema: `{ all_correct: boolean, first_wrong_index: number|null, mistake_type: string, why_wrong: string, correct_segment: string, final_answer: string|null, hint_1: string, hint_2: string, hint_3: string, confidence: number }`.
Post-processing: map `mistake_type` to `mistake_types.id` of that subject, else `other`. For subjects matematika, fisika, kimia, ekonomi, geografi: if `final_answer` and the student's last segment parse with mathjs, recompute; if AI and mathjs disagree, or `confidence < 0.7`, set `needs_review = true` and the UI shows "Aku kurang yakin dengan pemeriksaan ini. Coba tanya gurumu juga."

### check-step
System:
```
(teks terbaru: checkStepPrompt dan guideCheckPrompt di supabase/functions/_shared/prompts.ts)
```
Schema: `{ feedback: string (max 6 words), is_correct: boolean }`.
Before calling AI: if `mathEqual(answer, correct_segment)` or `listMatch`, return correct without AI (saves cost).

### stepping-stones
System:
```
Siswa {jenjang} kelas {kelas} belum paham soal {mapel} ini: {soal}. Kesalahannya: {mistake_label} - {why_wrong}. Buat 2 sampai 4 soal yang jauh lebih mudah, seperti anak tangga menuju soal asli. Anak tangga pertama untuk orang awam: pakai contoh sehari-hari (uang jajan, makanan, perjalanan ke sekolah) dan hindari istilah sulit. Untuk siswa SMA, anak tangga boleh turun ke materi dasar SMP. Setiap anak tangga hanya melatih SATU ide dan sedikit lebih dekat ke soal asli. Anak tangga terakhir sangat mirip soal asli dengan angka atau kalimat berbeda. Pilih item_type yang cocok.
```
Schema (T-29; the first draft had no `correct_segment`, which the fix step needs, so it now matches the draft-items shape): `{ steps: [{ idea, item_type, check_method, question, segments, wrong_index, correct_segment, wrong_options: [string, string], accepted_answers, correct_order, final_answer, mistake_type, hint, explanation }] }`, 2-4 steps, no `order_error`. `src/lib/steppingStones.ts` (shared with the function, unit-tested) turns each step into a `Stone` (`PlayableItem` + `idea`, `hint_2 = hint_1`) through `validateItem`, then for `math` steps asks mathjs: the final answer parses, solves a one-letter equation in the question when there is one (`solvesEquation`), the planted line really differs from the fix, and no wrong option equals the fix. Any dropped step triggers one regeneration (counted as `stepping-stones-retry`, monthly cap only); the better reply is kept; fewer than 2 good steps → 422 `no_steps` and the page sends the student back to the explanation.

### read-page, make-quiz, ask-tutor (T-66, T-67, T-70)
`readPagePrompt`, `makeQuizPrompt` and `askTutorPrompt` in `_shared/prompts.ts`; checks in `_shared/study.ts`. The tutor prompt sends personal trouble to a parent, school counselor or trusted adult.

### draft-items
System:
```
Buat {n} soal {item_type} untuk {mapel} {jenjang} kelas {kelas}, bab "{bab}", sesuai Kurikulum Merdeka. Setiap soal memuat tepat satu kesalahan yang umum dibuat siswa, jenis kesalahannya dari daftar {codes}. Sertakan dua petunjuk bertingkat dan pembahasan. Hindari topik SARA. Untuk check_method math, final_answer harus bisa dihitung.
```
Schema: array of the `items` zod schema minus ids/status. Math items whose `final_answer` fails mathjs recheck are dropped.

## 7. Environment variables

Never commit real values. `.env.example` lists the frontend ones.

| Name | Where | Secret? | Purpose |
| --- | --- | --- | --- |
| `VITE_SUPABASE_URL` | Vercel, `.env.local` | no | Supabase project URL |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Vercel, `.env.local` | no (public by design, RLS protects data) | Supabase publishable (anon) key |
| `CLOUDFLARE_ACCOUNT_ID` | Supabase function secrets | no | Workers AI account; without it or the token the AI features show the "sedang istirahat" message |
| `CLOUDFLARE_API_TOKEN` | Supabase function secrets | **yes** | Workers AI token (Workers AI permissions only) |
| `CLOUDFLARE_MODEL` | Supabase function secrets | no | Another Workers AI model that reads images (default `@cf/google/gemma-4-26b-a4b-it`) |
| `AI_ENABLED` | Supabase function secrets | no | `true`/`false` kill switch |
| `AI_MONTHLY_CALL_LIMIT` | Supabase function secrets | no | Default 5000; the free daily allocation usually stops the AI first |
| `RESEND_API_KEY` | Supabase function secrets + Auth SMTP settings | **yes** | Email |
| `EMAIL_FROM` | Supabase function secrets | no | e.g. `carikes <halo@domain.my.id>` |
| `SITE_URL` | Supabase function secrets | no | Links in emails |
| `CRON_SECRET` | Supabase function secrets + Vault `cron_secret` | **yes** | Protects `cleanup-photos` |
| `VITE_CONTACT_EMAIL` | Vercel, `.env.local` | no | Contact shown on `/privasi` |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` | auto-provided in Edge Functions | **yes** (service role) | Never in frontend code |

## 8. Folder structure

```
cari-kesalahannya/
├── CLAUDE.md
├── docs/                 PRD.md, TECH-PLAN.md, TASKS.md, BAB.md
├── src/
│   ├── main.tsx, App.tsx
│   ├── routes/           one file per page + guards.tsx
│   ├── components/
│   │   ├── ui/           shadcn generated
│   │   ├── player/       ItemPlayer, SegmentCards (also multiple choice), OrderCards, FixPanel, Feedback, Summary
│   │   ├── layout/       AppShell, BottomNav
│   │   └── common/       EmptyState, ErrorState, Loading, MathText (KaTeX), AiBadge, ReportButton
│   ├── lib/
│   │   ├── check/        normalize.ts, math.ts, index.ts (+ *.test.ts)
│   │   ├── schemas/      zod schemas (item, ai outputs)
│   │   ├── visibility.ts
│   │   ├── steppingStones.ts
│   │   ├── image.ts      browser compression
│   │   └── supabase.ts   client
│   ├── data/             dummy data (prototype only; deleted in Phase 3)
│   └── types/            database.ts (generated), domain.ts
├── supabase/
│   ├── config.toml
│   ├── migrations/       timestamped SQL
│   ├── bank/*.sql        subjects, mistake types and chapters (`00-subjects`), then every question, one file per subject; ids are md5(readable id)::uuid; generated by `npm run seed` (see "Question bank" below)
│   ├── seed/items.json   the 85 questions of T-16
│   ├── tests/            RLS tests (SQL)
│   └── functions/        _shared/, read-photo/, check-work/, ... (see section 5)
├── tests/
│   ├── e2e/              Playwright specs
│   └── fixtures/         math-cases.json
├── .github/workflows/    ci.yml, db.yml, functions.yml, settings.yml, backup.yml
├── vercel.json
└── .env.example
```

### Study tools (T-63, T-64, T-65)

- No new tables. Reviews (`src/lib/review.ts`), the daily target, streaks and badges (`src/lib/habits.ts`) are computed from `attempts` on the phone, in the phone's own time zone. `useHistory` therefore loads every attempt, 1,000 rows at a time.
- Review plan: per bank item, the first wrong answer starts at 1 day; a right answer on or after its due day moves to 3, 7, 14 days and then out; a wrong answer goes back to 1 day. Withdrawn items (no readable prompt) are skipped.
- Exam (`src/lib/exam.ts`): items spread evenly over the chosen chapters, 90 s each, kept in `sessionStorage` as ids and answers, so a reload keeps the exam and the end time. Answered items are saved as normal `bank` attempts once per exam. Like all bank practice, answers are checked in the browser, so a determined student can read them in the network tab; the exam is a self-test, not a graded one.
- Summaries: `src/data/materi/<subject>-<level>.txt`, one block per chapter; the format is described in `index.ts`. Each file is its own chunk, loaded when a student opens a summary. `materi.test.ts` checks that every chapter has at least 4 parts, 250 words and 15 to 30 different cards, and that all TeX renders. Written with AI, not reviewed by a teacher.
- Flashcards (`src/lib/cards.ts`): the terms, formulas and card-only questions of the summary. No saved state.

### Rangkum materi and tutor (T-66, T-67, T-70)

- PDF upload (T-69, T-70): `src/lib/pdf.ts` opens the file in the browser with `pdfjs-dist` (legacy build for older phones; about 2 MB, loaded only when a PDF is chosen) and draws each chosen page as a JPEG of at most 1600 px, so the PDF never leaves the phone. Decoders for scanned pages and missing fonts are served as hashed assets; Asian character maps are left out.
- The last summary stays in `sessionStorage` (`carikes.rangkum`), so a reload does not spend the AI quota again.
- Gate (T-68): `mayUseStudyAi` in `src/lib/features.ts` (admin, or `study_ai_notice_at` set), used by the pages (`useStudyAi`) and by the Edge Functions (`requireStudyAi`).
- The questions are made for one summary and live in the page only, so their answers do reach the browser; it is a self-test, not homework.
- The answer check catches the answer as the model wrote it, not the same answer in other words; the prompt forbids that. When the model leaves `answer` empty for an exercise, nothing is checked.

### Backup and settings check (T-33)

- `backup.yml` (weekly, and when the key file changes): `supabase db dump --data-only` of `auth` and `public` with the secrets the `Database` workflow already has, without sessions, one-time links and `request_log`; gzip; `age` with the public key in `.github/backup-key.txt`; artifact for 14 days. No key file yet: the job warns and makes nothing. The table structure is not in the dump, the migrations are.
- The owner makes the key pair in `/admin/cadangan` (`age-encryption`, loaded on click). The secret key is never stored or sent. The public key is public by design, so it lives in the repository instead of a GitHub secret.
- `scripts/restore-backup.sh` loads a decrypted dump into a new project and refuses one that already has accounts. Steps: `docs/OPERASIONAL.md`.
- `settings.yml` + `scripts/check-settings.sh` name the Edge Function secrets that are missing, never a value. `scripts/check-email-dns.sh` checks the Resend DNS records of `carikes.my.id`.

### Question bank (T-49)

- Sources: `src/data/items.ts` (10), `supabase/seed/items.json` (85) and `src/data/bank/` (6,225): `facts/*.txt` are statements with a planted mistake, `calc/*.ts` are worked calculations with several number sets; `build.ts` turns both into items, `check.ts` lists what is wrong with one. `node scripts/bank.mjs [chapter] [first|all]` prints counts, problems and items. The app never imports the bank; it only reads the database.
- Texts (T-60): in `items.prompt`, the last line is the question and the lines above it are a text to read, shown in its own box by `ItemPlayer`; with two or more lines above, the first is the instruction ("Baca puisi ini."). In `facts/*.txt` a new line is written ` // `. A prompt holds at most 500 characters, text included. `check.ts` refuses a language question that mentions "teks itu", "the story is" and so on without a text on screen.
- Reading questions (T-61): every Indonesian and English chapter has at least 6 questions about a text (two texts, three questions each), and they are the easy ones, so a practice starts with them (`seed.test.ts` checks this). The "tiga catatan" form is no longer used in the two languages; other subjects keep it.
- Delivery: `npm run seed` writes `supabase/bank/00-subjects.<hash>.sql` and `supabase/bank/<subject>.<hash>.sql`. `supabase db push --include-seed` runs each seed path once and ignores later changes to it, so the content hash in the name is what makes changed questions and chapters run (T-62: a fixed `seed.sql` never delivered new chapters). Files run in name order. `config.jsonc` `sql_paths` is `./bank/*.sql`; the `Database` workflow starts on `supabase/bank/**`.
- The upsert only touches rows with `created_by = 'ai'` and `status <> 'rejected'`. Saving a question in the admin form sets `created_by = 'human'`, so admin edits and rejections survive every later push. Questions removed from the sources stay in the database until an admin rejects them.
- Admin list: counts per status come from head requests; the list loads at most 100 rows for the chosen status, subject and chapter; the form loads one item by id.

## 9. Non-functional

- Mobile-first, min width 360px, tap targets >= 44px, works with touch only.
- Initial JS < 200 KB gzip; KaTeX, mathjs, dnd-kit loaded lazily on pages that need them.
- Lighthouse mobile performance >= 80 on Beranda and Latihan.
- Accessibility: every interactive card is a button with a label; colors are never the only signal (icons for correct/wrong); contrast AA.
- Visual style, colors, font and components follow `docs/DESIGN.md` (ink headers, electric blue buttons, highlighter and red-pen accents, white rounded cards, floating pill bottom nav, Plus Jakarta Sans + Bricolage Grotesque). Subject colors fill only the subject tiles and icon chips; correct = green, wrong = soft red, hint = yellow. Encouraging tone, never shaming. No public leaderboard.
- Every data screen has loading, empty and error states.
- Dates and daily limits use `Asia/Jakarta`.
- Loading on slow networks (T-31): `index.html` holds a "Memuat carikes..." placeholder inside `#root` that shows before the script arrives; React replaces it. Only Masuk, Beranda and the guards load eagerly; every other route is a `lazy` route in `src/App.tsx`, and the shell shows "Memuat..." while a route chunk loads. Possible later saving: Phosphor icons ship all six weights (~88 KB minified in the initial chunk); importing only the weights used would cut that.

### 9.1 End-to-end tests (T-30)

`playwright.config.ts` has two projects, each with its own build (the app reads its keys at build time):

- `prototype` (`npm run e2e`): built with empty Supabase keys, served on port 4173. Onboarding (SMP 8, SMA 10, SMA 11 electives), every item type, checker equivalences in the UI, the sample photo flow and staircase, profile, mistake book filters, settings, delete, admin screens, decoration and sounds.
- `live` (`npm run e2e:live`, after `npx supabase start -x edge-runtime`, since the specs serve the functions with their own env): built against the local stack, served on 4174, one worker because specs share the database. Magic link via Mailpit, onboarding, admin guard, drafts hidden from students, practice saving attempts, mistake book, "Latih ini", admin review, photo tutoring, limits, AI drafts, stepping stones, parent email, both deletion paths, photo cleanup.
- AI and email are mocked without a production code path: `tests/e2e/functions.env` points `CLOUDFLARE_BASE_URL` and `RESEND_BASE_URL` at `tests/e2e/support/fake-services.mjs` (reached from the edge runtime as `host.docker.internal`). This replaces the `AI_MOCK` flag first planned in T-30. Machine-only settings for `functions serve` (a proxy CA) go in the gitignored `supabase/functions/.local/extra.env`.
- Users are created through the real sign-in (Mailpit) with unique emails; admin rights and test rows are set with `psql` on the local database only. Keys come from `npx supabase status`, never from a hosted project.
- Each spec gathers problems (including the `audit` checks: one h1 and main, no sideways scroll, 44px targets, named controls, no em dash) and fails once at the end with the full list. CI runs both projects (`e2e-prototype`, `e2e-live`).
