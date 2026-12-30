# Tasks: carikes (versi pertama)

How to use: send Claude Code one task per message, e.g. `Kerjakan T-02 dari docs/TASKS.md`. Tasks marked **Owner: user** are done by you (Claude Code can guide you). Tick `[x]` when done. The owner tasks (T-12, T-17, T-19, T-24, T-27, T-32) are collected in the order to do them in `docs/LANGKAH-PEMILIK.md`. Never renumber finished tasks; new tasks get new IDs at the end of their phase.

Phases: 0 Setup · 1 Prototype · 2 Backend · 3 Frontend wiring · 4 Integration · 5 Testing & polish · 6 Deploy

---

## Phase 0 Setup

### T-01 Siapkan akun GitHub dan Vercel
- [x] status
- Phase: 0 Setup · Depends on: - · Feature: - · **Owner: user**
- Goal: Have the repo and a Vercel account ready.
- Do (Indonesian, click by click):
  1. Pastikan repo GitHub `cari-kesalahannya` sudah ada dan berisi folder `docs/` dan `CLAUDE.md`.
  2. Buka https://vercel.com → **Sign Up** → **Continue with GitHub** → izinkan.
  3. Di Vercel, pilih paket **Hobby** (gratis).
- Done when: repo exists with docs; Vercel account linked to GitHub.
- How to check (for the user): Anda bisa membuka repo di GitHub dan masuk ke dashboard Vercel.

### T-02 Buat kerangka proyek
- [x] status
- Notes (done 2026-12-17): oxlint (the Vite template's linter) replaces ESLint. shadcn/ui components were copied from the official GitHub source into `src/components/ui/` because the session network blocks ui.shadcn.com; they use Phosphor icons and 44px targets. `toast` is the shadcn `sonner` component. Design skills `ui-ux-pro-max` and `antislop` installed in `.claude/skills/`.
- Phase: 0 Setup · Depends on: T-01 · Feature: -
- Goal: Empty Vite + React + TS app with tooling, runnable and buildable.
- Do:
  1. Scaffold Vite React-TS in the repo root (keep `docs/`, `CLAUDE.md`).
  2. Add Tailwind CSS, shadcn/ui (init + `button`, `card`, `input`, `tabs`, `dialog`, `badge`, `progress`, `checkbox`, `select`, `toast`), react-router, zod.
  3. Linter (oxlint) + Prettier, `npm run lint`, `npm run typecheck`, Vitest with one sample test, `npm test`.
  4. Path alias `@/` → `src/`.
  5. `vercel.json` SPA rewrite (TECH-PLAN §4). `.env.example` with the three `VITE_` vars. `.gitignore` includes `.env*` except `.env.example`.
  6. Placeholder page "Cari Kesalahannya: segera hadir" with Indonesian `<html lang="id">`, viewport meta, app title.
  7. GitHub Actions `ci.yml`: install, lint, typecheck, test, build on every push.
  8. Fill the Commands section of `CLAUDE.md` if any differ.
- Done when: `npm run dev`, `npm run build`, `npm test`, `npm run lint` all succeed; CI green.
- How to check (for the user): di tab **Actions** di GitHub, tanda centang hijau muncul.

### T-03 Deploy pertama ke Vercel
- [x] status
- Notes (done 2026-12-17): live at https://cari-kesalahannya.vercel.app, connected through v0.app (Vercel). Every push to `main` redeploys. Code changes go through Claude Code tasks, not the v0 chat, so two tools never edit the repo at once.
- Phase: 0 Setup · Depends on: T-02 · Feature: - · **Owner: user**
- Goal: The empty app is live, so deploy problems show up early.
- Do (click by click):
  1. Vercel → **Add New… → Project** → pilih repo `cari-kesalahannya` → **Import**.
  2. Framework terdeteksi **Vite**. Biarkan pengaturan lain → **Deploy**.
  3. Setelah selesai, buka **Settings → Domains**, ubah alamat menjadi `cari-kesalahannya.vercel.app` (atau nama mirip yang tersedia). Catat alamatnya.
- Done when: the placeholder page opens at the Vercel URL on a phone.
- How to check (for the user): buka alamat Vercel di HP, terlihat tulisan "segera hadir".

---

## Phase 1 Prototype (dummy data, no backend)

### T-04 Kerangka tampilan dan data contoh
- [x] status
- Phase: 1 Prototype · Depends on: T-02 · Feature: F-03, F-04
- Goal: App shell with navigation and realistic dummy data for every page.
- Do:
  1. `AppShell` with top bar + bottom nav (Beranda, Buku Kesalahan, Profil), max-width 480px centered on desktop.
  2. Create all routes from TECH-PLAN §4 as placeholder pages with Indonesian titles; admin routes reachable via a temporary dev toggle.
  3. `src/types/domain.ts`: types for Subject, Chapter, MistakeType, Item, PlayableItem, Attempt, Profile matching TECH-PLAN §3.
  4. `src/data/`: 10 subjects (with colors/icons), 2 chapters per subject per level, mistake types, and the 10 example items from the original plan (TECH-PLAN §2.2 rules), plus a dummy profile switchable between SMP 8, SMA 10, SMA 11 (Fisika + Ekonomi).
  5. Theme tokens, Poppins font, and the patterns from `docs/DESIGN.md` (floating pill bottom nav, header card, pill chips, list card, detail-with-sheet, floating CTA) as reusable components; subject accent colors as small-accent tokens.
- Done when: every route renders; build passes.
- How to check (for the user): buka app, tekan semua menu bawah; tidak ada halaman kosong atau error.
- Notes (done 2026-12-17):
  - Bottom nav has 4 items (Beranda, Foto, Buku, Profil) as in `docs/DESIGN.md`, which came after this task was written. The top bar is `PageHeader`; Beranda uses the header card instead.
  - Prototype state (`src/lib/prototype.ts`, localStorage): intro passed, dummy profile, admin toggle. `src/routes/guards.tsx` reads it until T-18 swaps in Supabase. Switch profile and admin menu in **Profil > Mode prototipe**, which also links every route.
  - Placeholder pages live in `src/routes/placeholders.tsx`; each says which task builds it. A task that builds a page moves it into its own file.
  - Beranda lists every subject of the profile's level for now; T-05 replaces it with tiles that follow the visibility rules.
  - Bundle: 154 KB gzip of the 200 KB budget (TECH-PLAN §9). Full zod adds about 50 KB gzip, so the prototype store checks by hand; T-05 should consider `zod/mini` for forms and lazy-load the admin pages before Supabase arrives.

### T-05 Prototipe masuk, data awal, beranda, mapel
- [x] status
- Phase: 1 Prototype · Depends on: T-04 · Feature: F-01, F-02, F-03
- Goal: Clickable login, onboarding, home and chapter list using dummy data.
- Do:
  1. `/masuk`: logo (`LogoMark`), Google button + email field (fake success → `/mulai`), footer credit "Dibuat oleh alfadev" (DESIGN.md full-color intro).
  2. `/mulai`: nickname, level, grade (filtered by level), elective picker for grade 11-12 (min 1), parent email (zod email), consent checkbox; validation messages in Indonesian. Save to localStorage.
  3. `src/lib/visibility.ts` + unit tests implementing TECH-PLAN §2.1 (SMP groups IPA/IPS, SMA 10 all, SMA 11-12 required + electives, empty-subject rule).
  4. `/` Beranda: greeting, subject tiles, "Foto PR-ku" button, mistake card with empty state "Belum ada data. Yuk mulai latihan!".
  5. `/mapel/:slug`: chapters for the grade with progress bar; discipline label for IPA/IPS.
- Done when: PRD 6 criteria for F-03 hold with dummy data; visibility tests pass.
- How to check (for the user): isi data awal sebagai siswa SMP kelas 8, lihat 6 kotak mapel. Ulangi sebagai SMA kelas 11 dengan pilihan Fisika dan Ekonomi, lihat hanya 5 mapel.
- Notes (done 2026-12-17):
  - Sign-in is simulated: the Google button and the "Buka link masuk" button only set the prototype state. T-18 connects Supabase Auth and swaps the Phosphor Google icon for the official Google sign-in asset.
  - Forms validate with `zod/mini` (`src/lib/schemas/onboarding.ts`); cross-field rules (grade matches level, at least 1 elective for SMA 11-12) are checked by hand because zod/mini skips object refinements when a field already failed.
  - Profil gets "Isi ulang data awal" so the owner can redo onboarding as another student.
  - With only 10 example items, most SMA tiles show "Soal sedang disiapkan." This is the empty-subject rule working, not a bug.
  - Bundle: 165 KB gzip of the 200 KB budget. T-10 builds the admin prototype: lazy-load the admin pages there.

### T-06 Pemeriksa jawaban otomatis
- [x] status
- Phase: 1 Prototype · Depends on: T-04 · Feature: F-04
- Goal: Pure, tested answer-checking library.
- Do:
  1. Install mathjs. Implement `src/lib/check/` exactly as TECH-PLAN §2.3.
  2. `tests/fixtures/math-cases.json` with all required cases + 20 more (fractions, negative numbers, units of speed/mass/length, percent, Indonesian decimals, garbage input).
  3. Vitest tests for every function; `check()` dispatch test per check method.
- Done when: all tests pass; no function throws on bad input.
- How to check (for the user): Claude Code menunjukkan daftar tes yang lulus, termasuk "13−5 = 8", "72 km/jam = 20 m/s", dan "ke  pasar".
- Notes (done 2026-12-17):
  - Files: `src/lib/check/` (`math.ts`, `text.ts`, `index.ts`) with tests next to them; `tests/fixtures/math-cases.json` has the 9 required cases and 45 more.
  - TECH-PLAN §2.3 now also covers rules the example items needed: steps written as equations or chains (`a = 20 / 4 = 5 m/s²`), variables like `2x`, percent, `sekon`, "6 x 7", a third `subject` argument for `check`, exact punctuation for Informatika, case-sensitive `choice` (capital-letter mistakes) and `checkFinal`.
  - A test plays every example item: its right answers pass and exactly one of its 3 options is right.
  - Even the small mathjs instance is about 95 KB gzip. Nothing imports the checker yet, so the initial bundle is unchanged; T-07 must load it lazily (TECH-PLAN §9).

### T-07 Layar latihan: soal ketuk bagian yang salah
- [x] status
- Phase: 1 Prototype · Depends on: T-06 · Feature: F-04
- Goal: `ItemPlayer` works for step_error, sentence_error, code_error.
- Do:
  1. `src/components/player/` per TECH-PLAN §2.4: SegmentCards (monospace for code), hint flow (hint_1, hint_2, reveal + explanation), FixPanel tabs ("Pilih jawaban" shuffled 3 options / "Ketik sendiri" checked with `check()`), final answer step, Summary.
  2. `MathText` component rendering `$...$` with lazy KaTeX.
  3. `/latihan/:chapterId` plays dummy items easy→hard; "Soal berikutnya"; end screen "Bab selesai!".
  4. After the 3rd wrong tap show the button "Naik tangga pelan-pelan" (links to dummy `/tangga/demo`).
- Done when: the 3 tap types can be completed on a 360px viewport; `onDone` returns the result object.
- How to check (for the user): buka Matematika → bab pertama. Ketuk bagian yang salah, perbaiki dengan mengetik "2x = 13 - 5", isi jawaban 4, lihat ringkasan. Coba juga soal Bahasa Indonesia "kepasar".
- Notes (done 2026-12-17):
  - `src/components/player/`: `ItemPlayer`, `SegmentCards`, `FixPanel` (+ `AnswerForm`), `Feedback` (hint box, result note), `Summary`, `MathText`. The flow is a pure reducer in `machine.ts` with tests; `onDone` returns `{ found_mistake, wrong_taps, fix_correct, final_correct }`.
  - Wrong-tapped cards stay tappable: most items have 3 segments, so locking them would make the 3rd wrong tap (and the staircase offer) impossible.
  - `/latihan/:chapterId` is a lazy route: the answer checker (mathjs) is a 105 KB gzip chunk loaded only there; the first download stays 165 KB gzip. KaTeX (78 KB gzip) loads only when a text has `$...$`; no example item does yet.
  - Results are kept on the page only ("Prototipe: hasil ini belum disimpan"); T-21 saves attempts. Mapel progress therefore still shows 0.
  - Order and multiple-choice items show "Jenis soal ini belum bisa dimainkan" with "Lewati soal ini" until T-08.
  - Fixed: Latihan's back link for SMP Biologi/Fisika/Kimia/Ekonomi/Geografi now goes to the IPA/IPS tile instead of a subject the student cannot open.

### T-08 Layar latihan: soal urutan dan pilihan ganda
- [x] status
- Phase: 1 Prototype · Depends on: T-07 · Feature: F-04
- Goal: `ItemPlayer` supports order_error and multiple_choice.
- Do:
  1. Install dnd-kit; `OrderCards` with touch + pointer sensors, plus up/down buttons for accessibility; "Periksa urutan" button.
  2. `ChoiceList` for multiple_choice.
  3. Same hint flow as T-07 (wrong check counts as wrong tap).
- Done when: all 5 item types finish end to end on 360px, including drag with a finger (Playwright touch emulation or manual).
- How to check (for the user): di HP, buka Biologi (SMP lewat IPA) dan seret kartu "usus halus" ke atas "usus besar". Coba soal Sosiologi pilihan ganda sebagai siswa SMA.
- Notes (done 2026-12-17):
  - `OrderCards` uses dnd-kit `MouseSensor` (5px) + `TouchSensor` (press 200ms) instead of `PointerSensor`, so a finger can still scroll the page over the cards. Up/down buttons move a card one place and keep focus usable at the ends.
  - No separate `ChoiceList`: multiple choice reuses `SegmentCards` (same tap, hint and reveal flow), so the planned component was not needed.
  - New reducer phase `review` for order and multiple choice (they have no fix step). `fix_correct` for them = solved before the reveal.
  - Latihan chunk grew to 121 KB gzip (dnd-kit); the first download stays 165 KB gzip.
  - All 5 item types now play end to end; the "belum bisa dimainkan" notice from T-07 is gone.

### T-09 Prototipe foto PR dan batu loncatan
- [x] status
- Phase: 1 Prototype · Depends on: T-08 · Feature: F-05, F-06
- Goal: Clickable photo flow and staircase with fake AI responses.
- Do:
  1. `/foto`: subject picker (allowed subjects only), photo tip text, `<input type="file" accept="image/*" capture="environment">`, preview.
  2. `src/lib/image.ts`: compress to max 1600px JPEG 0.8 via canvas (also strips EXIF); unit-test the size math.
  3. `/foto/:sessionId` with fake data: editable segment list "Ini yang aku baca dari fotomu. Sudah benar?", "Benar, periksa", then hint flow with answer box, "Minta petunjuk lagi", "Aku belum paham", "Aku kurang yakin" banner variant, `AiBadge` + `ReportButton` (fake).
  4. `/tangga/:setId`: staircase progress (Anak tangga 1, 2, 3 … Soal asli) reusing `ItemPlayer`; wrong twice → explanation + retry; end → "Sekarang coba lagi soal awalmu!".
- Done when: the whole flow can be clicked through with fake data.
- How to check (for the user): tekan "Foto PR-ku", pilih Matematika, ambil foto apa saja, lalu ikuti petunjuk sampai tangga dan kembali ke soal awal.
- Notes (done 2026-12-17):
  - `/foto`: subject pills from `allowedSubjects()` (new in `visibility.ts`, tested), camera and gallery buttons, `compressImage` in `src/lib/image.ts` (long side 1600px, JPEG 0.8, EXIF dropped; checked in the browser: a 3000x4000 photo became 1200x1600 without EXIF).
  - Fake AI in `src/data/fake-ai.ts` (tested): the "reading" is the subject's example item, so every subject can be clicked through. Fixing the planted line while confirming gives the "all correct" screen. Fisika shows the "Aku kurang yakin" notice.
  - Stepping-stone samples exist for Matematika (3 steps, PRD F-06) and Bahasa Inggris (2 steps); other subjects borrow the Matematika set and say so on screen.
  - `ItemPlayer` got `maxWrong` (stepping stones: 2). New patterns `AiBadge` and `ReportButton` in `src/components/patterns/ai.tsx`; reports are not sent yet (T-25).
  - Not in the prototype: polite refusal of non-schoolwork photos and the daily photo limit (T-25), saving progress to the database (T-25, T-29).
  - `/foto/:sessionId` and `/tangga/:setId` are lazy routes. First download 168 KB gzip (was 165; `/foto` is in it), answer checker chunk 99 KB gzip.

### T-10 Prototipe profil, buku kesalahan, pengaturan, privasi, admin
- [x] status
- Phase: 1 Prototype · Depends on: T-08 · Feature: F-07, F-08, F-09, F-10
- Goal: Remaining MVP pages clickable with dummy data.
- Do:
  1. `/profil`: totals and accuracy per subject.
  2. Beranda mistake card with dummy top-3 per subject + "Latih ini" → `/latih/:mistakeTypeId`.
  3. `/buku-kesalahan` with filters (subject, chapter, mistake type) and empty state.
  4. `/pengaturan`: edit fields, sign out, "Hapus semua dataku" with confirm dialog (type "HAPUS").
  5. `/privasi`: draft Indonesian privacy text (what is stored, why, how long: photos 7 days; parent rights; contact email placeholder).
  6. `/hapus-data`: parent confirmation page.
  7. Admin: queue table with filters, item form for every item_type with live `ItemPlayer` preview, "Buat draf dengan AI" button (disabled), reports list.
- Done when: all pages render with loading/empty/error variants (toggle in dev).
- How to check (for the user): buka Profil, Buku Kesalahan, Pengaturan, dan halaman Admin; buat soal contoh di form admin dan lihat pratinjaunya.
- Notes (done 2026-12-17):
  - Data views: Profil > Mode prototipe > "Tampilan data" switches every data page (Beranda, Profil, Buku Kesalahan, Latih ini, admin queue and reports) between sample history, empty, loading and error. Checked in the browser at 360px in all four views.
  - Sample history in `src/data/attempts.ts` (tested), stats in `src/lib/stats.ts` (tested). Fisika is the top mistake subject, as in PRD F-07; for SMP 8 its "Latih ini" honestly says the items are not ready yet, because the only Fisika example item is SMA 11.
  - "Latih ini" (`/latih/:mistakeTypeId`) and Latihan share the new `Practice` component.
  - Pengaturan reuses the onboarding fields (`ProfileFields`) and rules. The parent email is shown but not editable by the student; the privacy page says how parents change it. "Keluar" keeps the profile; "Hapus semua dataku" clears this browser and Masuk confirms it once.
  - Privasi is a draft with the placeholder "[email kontak belum diisi]"; T-28 fills it in. Open point for T-24/T-28: the free Gemini API tier may use what is sent to improve Google's products, so for children's photos plan on the paid tier (or check Google's current terms) before real students use it.
  - Admin: queue with status tabs (with counts) and a subject filter; approve or reject only on the item page, after the preview. The item form covers all 5 item types with `validateItem` (`src/lib/schemas/item.ts`, tested on every example item and the sample drafts) and a live ItemPlayer preview. Admin pages are lazy.
  - First download 170 KB gzip (was 168).


### T-35 Tampilkan semua bab dan daftar bab Kurikulum Merdeka
- [x] status
- Phase: 1 Prototype · Depends on: T-05 · Feature: F-03
- Goal: Every subject lists all its Kurikulum Merdeka chapters for the student's grade, not only chapters that have items.
- Do:
  1. Research the Buku Siswa chapter lists for every subject, grades 7-12; write `docs/BAB.md` (tables, Bab numbers, discipline for SMP IPA/IPS, ★ priority per subject per grade, sources, "Perlu dicek guru").
  2. `src/data/chapters.ts`: the same 267 chapters, `sort_order` = Bab number; remap example items, drafts and photo examples to the right chapters.
  3. `visibility.ts`: list every chapter of the grade in book order; chapters with no approved item show muted with "Soal sedang disiapkan"; tiles show "N bab" and "X siap dilatih".
  4. Update PRD F-03, TECH-PLAN §2.1, DESIGN (muted list card) and T-15/T-20/T-34.
- Done when: SMP 8 Matematika lists Bab 1-6 with only Bab 3 playable; IPA lists 7 chapters in book order with discipline labels; tests pass.
- How to check (for the user): di Beranda, setiap kotak mapel menulis "N bab · X siap dilatih". Buka satu mapel: semua bab tampil berurutan "Bab 1, Bab 2, ...", bab tanpa soal tampil abu-abu dengan tulisan "Soal sedang disiapkan".
- Notes (done 2026-12-17):
  - Asked by the owner: "kok setiap pelajaran cuman bisa 1 bab?". Replaces the old F-03 rule that hid chapters without items.
  - 267 chapters. Only 10 have example items so far; the rest wait for T-16/T-26/T-32. BAB.md lists 11 points a teacher should check before T-15 seeds the database.
  - Example items moved to the right grade: Ekonomi (harga keseimbangan) to SMA 10 Bab 4, Geografi (skala peta) to SMP 7 Bab 1, Sosiologi to SMA 11 Bab 2.
  - Research: 61 web searches, USD 0.30.
  - First download 173 KB gzip (was 170): the chapter list adds about 3 KB.


### T-36 Hiasan coretan dan efek suara
- [x] status
- Phase: 1 Prototype · Depends on: T-10 · Feature: F-19
- Goal: The app is less plain: a few hand-drawn marks and soft sounds at the moments that matter, without clutter.
- Do:
  1. Install the canvas-design, real-sfx and openverse-audio skills in `.claude/skills/`.
  2. canvas-design: philosophy `docs/brand/coretan-teliti.md` + canvas `docs/brand/coretan-teliti.png`; app marks in `src/components/patterns/Coretan.tsx` on the Beranda heading, empty states and end screens.
  3. real-sfx/uisfx: five CC0 sounds in `public/sounds/`, `src/lib/sound.ts` (+ test), `<Sound>`; wired into BottomNav, NextButton, ResultNote and the three end screens; "Efek suara" switch in Pengaturan.
  4. DESIGN.md "Hiasan" and "Suara", PRD F-19.
- Done when: each of the five sounds plays once at its moment and never when switched off; marks never cover text at 360px.
- How to check (for the user): nyalakan suara HP. Ketuk menu bawah (bunyi pelan), kerjakan satu soal (bunyi benar atau salah), selesaikan bab (bunyi selesai). Matikan di Profil > Pengaturan > Suara, lalu coba lagi: tidak ada bunyi.
- Notes (done 2026-12-17):
  - Sounds checked by measurement (length, loudness) and by a browser test that records which file plays when; nobody has listened yet. If one sounds wrong on a real phone, say which and it can be swapped for another uisfx pack (e.g. "organic", "glass").
  - The Openverse zip's SKILL.md is a copy of another skill (cartoon-audio-short); only its README has the Openverse API examples. Openverse was not used: it needs a token and api.openverse.org is not allowed here.
  - First download 174 KB gzip (was 173).


### T-11 Coba prototipe di HP dan setujui
- [x] status
- Phase: 1 Prototype · Depends on: T-05, T-07, T-08, T-09, T-10 · Feature: - · **Owner: user**
- Goal: You approve the look and flow before backend work.
- Do:
  1. Push sudah otomatis ter-deploy ke Vercel. Buka alamatnya di HP murah (kalau ada).
  2. Coba satu soal dari setiap mapel sebagai SMP dan sebagai SMA.
  3. Tulis daftar perubahan, satu masalah per baris, lalu kirim ke Claude Code satu per pesan.
  4. (Opsional) Ganti alamat ke `carikes.vercel.app`: Vercel → project → **Settings → Domains** → ketik `carikes.vercel.app` → **Add**. Kalau sudah dipakai orang lain, Vercel akan menolak; pakai nama mirip atau tetap `cari-kesalahannya.vercel.app`. Lakukan sebelum fase 2, supaya alamat di Supabase dan Google cukup diisi sekali.
- Done when: you say "prototipe disetujui".
- How to check (for the user): semua halaman sudah Anda coba dan perubahannya sudah dikerjakan.
- Notes (done 2026-12-17): the owner approved the prototype ("prototype di setujui").

---

## Phase 2 Backend

### T-12 Buat project Supabase
- [x] status
- Phase: 2 Backend · Depends on: T-11 · Feature: - · **Owner: user**
- Goal: A Supabase project exists and the app knows its address.
- Do (click by click):
  1. Buka https://supabase.com → **Start your project** → masuk dengan GitHub.
  2. **New project**: nama `cari-kesalahannya`, region **Southeast Asia (Singapore)**, buat kata sandi database yang kuat dan simpan di pengelola kata sandi.
  3. Tunggu selesai. Buka **Project Settings → API**. Salin **Project URL** dan **publishable key** (atau **anon key**).
  4. Simpan **Project URL** dan **publishable key** di catatan Anda. Belum dipasang di Vercel: itu langkah terakhir T-17, supaya app contoh tetap bisa dicoba sampai login Google siap.
  5. Catat **project ref** (bagian acak di URL) untuk langkah 7. Tidak perlu dikirim ke Claude Code. Jangan kirim kata sandi database atau service role key di chat.
  6. (Ditambahkan di T-13, supaya database diisi otomatis tanpa terminal.) Supabase → klik foto profil kanan atas → **Account preferences → Access Tokens → Generate new token**, nama `github-carikes`, salin token-nya.
  7. GitHub → repo `cari-kesalahannya` → **Settings → Secrets and variables → Actions → New repository secret**, buat tiga secret: `SUPABASE_ACCESS_TOKEN` (token dari langkah 6), `SUPABASE_DB_PASSWORD` (kata sandi database dari langkah 2), `SUPABASE_PROJECT_REF` (project ref). Nilainya hanya diketik di GitHub, tidak pernah di chat.
  8. GitHub → **Actions → Database → Run workflow**. Tunggu centang hijau.
- Done when: the three GitHub secrets exist; the Database workflow is green.
- How to check (for the user): dashboard Supabase menampilkan project berstatus hijau.

### T-13 Skema database
- [x] status
- Phase: 2 Backend · Depends on: T-12 · Feature: F-01–F-10
- Goal: All tables, constraints, indexes and views from TECH-PLAN §3 as migrations.
- Do:
  1. Add Supabase CLI (`supabase init`), link to the project ref.
  2. Migration `..._schema.sql`: tables profiles, subjects, chapters, mistake_types, items, attempts, photo_sessions, stepping_stone_sets, ai_usage, ai_reports, with all checks, FKs (`on delete cascade` to profiles), indexes, `updated_at` triggers.
  3. Views `chapter_stats`, `my_mistake_profile` (security invoker).
  4. Generate `src/types/database.ts`.
  5. Apply to the remote project (`supabase db push`); ask the user to run it if the CLI cannot log in from this environment.
- Done when: migrations apply cleanly to a fresh local DB and to the project; types generated.
- How to check (for the user): di Supabase → **Table Editor**, tabel-tabel baru terlihat.
- Notes (2026-12-17, waiting on T-12 steps 6-8 for the remote push):
  - `supabase/migrations/20261217000000_schema.sql`: the 10 tables, checks (item shape per type, grade per level, grade 11-12 needs an elective, one chapter number per subject and grade), indexes, `updated_at` triggers and both views. RLS is already on for every table with no policies, so the Data API returns nothing until T-14.
  - Verified on a fresh local Supabase Postgres 17 (`supabase db start` + `db reset`): `supabase/tests/schema.sql` passes (bad items, profiles and chapters are rejected; views; deleting the auth user deletes the data) and fails when a check is broken. All 267 chapters and the 15 example items load.
  - `src/types/database.ts` generated with `supabase gen types typescript --local`.
  - The remote push runs from GitHub Actions (`.github/workflows/db.yml`), because this environment has no Supabase login. It skips quietly until the three secrets exist, and runs on every push that changes `supabase/migrations/`.
  - Open point for T-15: the prototype uses readable ids (`ch-matematika-8-3`); the database uses uuids. The seed needs a stable mapping (e.g. `md5(id)::uuid`) so links keep working.

### T-14 Aturan akses data (RLS) dan admin
- [x] status
- Phase: 2 Backend · Depends on: T-13 · Feature: F-08, F-09, F-10
- Goal: Students only reach their own data; admins manage content; nobody can promote themselves.
- Do:
  1. Migration: `is_admin()`, RLS enabled on every table, policies per TECH-PLAN §3, `protect_profile_columns` trigger, stepping_stone_sets column guard.
  2. Storage bucket `homework-photos` (private, 2 MB, image/jpeg) + insert policy for own folder only.
  3. `supabase/tests/rls.sql` (pgTAP or plain SQL with `set local role` + `request.jwt.claims`): student A cannot read B's attempts/photo_sessions; student cannot read draft items; student cannot update own role; non-admin cannot insert items; anon reads nothing.
  4. Add RLS test run to CI if a local Supabase can run there; otherwise document the manual command.
- Done when: all RLS tests pass.
- How to check (for the user): Claude Code menunjukkan hasil tes "siswa A tidak bisa melihat data siswa B" lulus.
- Notes (done 2026-12-17):
  - `supabase/migrations/20261217000100_rls.sql`: `is_admin()`, policies for every table, `protect_profile_columns` (also guards `consent_at`), the stepping-stone column guard, and the private `homework-photos` bucket (2 MB, JPEG) with an own-folder upload policy. No read policy on photos: only Edge Functions (service role) read them.
  - `supabase/tests/rls.sql`: 31 checks, all passing on the local Supabase Postgres, e.g. "student A cannot read B's attempts", "student cannot make themselves admin", "student cannot read draft items", "non-admin cannot insert items", "anon reads nothing", "admin cannot view photos". A deliberately broken check fails as it should.
  - CI job `database` starts a local Supabase database and runs every file in `supabase/tests/`.

### T-15 Daftar bab dan jenis kesalahan
- [x] status
- Phase: 2 Backend · Depends on: T-13 · Feature: F-03, F-07
- Goal: Seed subjects, mistake types and chapters, and give the user a readable chapter list to review.
- Do:
  1. `docs/BAB.md`: done early in T-35 (267 chapters, ★ priority per subject per grade). Apply the teacher's corrections from its "Perlu dicek guru" list to BAB.md and `src/data/chapters.ts` together.
  2. Mistake types per subject (from the original plan table) with `label_id` and one-sentence `hint_rule`, plus `other`.
  3. `supabase/seed.sql`: subjects (TECH-PLAN §2.1), mistake types, chapters from BAB.md (generate from `src/data/chapters.ts` so ids and `sort_order` match).
- Done when: seed runs on a fresh DB; BAB.md readable.
- Notes (done 2026-12-17): `supabase/seed.sql` is generated by `npm run seed` (`scripts/seed.ts` → `src/data/seed.ts`) from the prototype data, so DB and prototype match. Ids are `md5('<readable id>')::uuid`, the same in every database. Subjects, mistake types and chapters are upserted; items are insert-only, so admin edits survive. `src/data/seed.test.ts` fails when seed.sql is stale. The Database workflow pushes with `--include-seed`. The teacher's corrections from BAB.md are still open (owner).
- How to check (for the user): buka `docs/BAB.md` di GitHub, periksa judul bab bersama guru, kirim koreksi ke Claude Code.

### T-16 Soal awal di bank soal
- [x] status
- Phase: 2 Backend · Depends on: T-15 · Feature: F-04
- Goal: Starter items so the app is not empty.
- Do:
  1. Add to seed the 10 example items from the original plan as `status='approved', created_by='human'`.
  2. Add ~85 more items (5 per subject per level total, every item_type covered, priority chapters first) as `status='draft', created_by='ai'`; they need admin approval (T-22).
  3. Validate every seeded item with the zod item schema and the checker (math items: `final_answer` must pass `mathEqual` against a recomputation where possible) in a Vitest test that parses seed data from a shared JSON file `supabase/seed/items.json`.
- Done when: seed runs; validation test passes.
- Notes (done 2026-12-17): 85 drafts in `supabase/seed/items.json`, 5 items per subject per level with the 10 examples, all 5 item types. `src/data/seed.test.ts` checks each item with the admin form rules, the checker (right fix passes, every wrong option fails) and a recomputed final answer for every math item. Capitalization items use `choice`, because typed answers ignore letter case.
- How to check (for the user): di Supabase **Table Editor → items**, ada 10 soal "approved" dan sisanya "draft".

### T-17 Siapkan login Google
- [ ] status
- Phase: 2 Backend · Depends on: T-12 · Feature: F-01 · **Owner: user**
- Goal: Google sign-in is configured.
- Do (click by click; Claude Code can walk you through each screen):
  1. Buka https://console.cloud.google.com → buat project `cari-kesalahannya`.
  2. **APIs & Services → OAuth consent screen**: tipe **External**, nama app, email Anda, simpan.
  3. **Credentials → Create credentials → OAuth client ID** → **Web application**. Di **Authorized redirect URIs** tempel alamat callback dari Supabase (**Authentication → Sign In / Providers → Google**, ada tulisan *Callback URL*).
  4. Salin **Client ID** dan **Client secret** ke Supabase **Authentication → Providers → Google** → aktifkan → simpan.
  5. Supabase **Authentication → URL Configuration**: Site URL = alamat Vercel; tambahkan `http://localhost:5173/**` dan alamat Vercel + `/**` ke Redirect URLs.
  6. Vercel → project → **Settings → Environment Variables**: tambahkan `VITE_SUPABASE_URL` (Project URL) dan `VITE_SUPABASE_PUBLISHABLE_KEY` (publishable key) dari T-12 langkah 4. Lalu **Deployments** → titik tiga di deploy teratas → **Redeploy**. Mulai saat itu app memakai login sungguhan; tanpa dua isian ini app tetap berjalan sebagai prototipe.
- Done when: Google provider enabled in Supabase; the two env vars are set in Vercel and redeployed.
- How to check (for the user): di Supabase, Google berstatus **Enabled**; di HP, buka app → **Masuk dengan Google** membuka layar pilih akun Google.

### T-18 Login sungguhan dan data awal tersimpan
- [x] status
- Phase: 2 Backend · Depends on: T-14, T-17 · Feature: F-01, F-02
- Goal: Real auth, profile saved, guards active.
- Do:
  1. `src/lib/supabase.ts` client; auth context with session listener.
  2. `/masuk`: Google OAuth + magic link (`signInWithOtp`, redirect `/auth/callback`). Note: until T-27, magic-link email only reaches Supabase team member addresses.
  3. `/mulai` inserts the `profiles` row (`consent_at = now()`); redirects to `/`.
  4. Guards `RequireAuth`, `RequireProfile`, `RequireAdmin` (reads `role`). Remove the dev admin toggle.
  5. Sign out in `/pengaturan`.
- Done when: PRD 6 F-01 and F-02 criteria (except parent email delivery) pass.
- Notes (done 2026-12-17):
  - `src/lib/supabase.ts` exports `live` (true when both `VITE_SUPABASE_*` vars exist) and a lazily imported client, so the prototype never downloads supabase-js (first download 175 KB gzip). `src/lib/session.ts` is the one API for pages and guards: `useSession`, `useProfile`, `signInWithGoogle`, `sendMagicLink`, `createProfile`, `updateProfile`, `signOut`, `deleteMyData`; without keys it reads the prototype store.
  - The app keeps the readable ids of `src/data`; `src/lib/ids.ts` converts them to the seed's `md5()::uuid` and back (tested against Postgres values).
  - Before redirecting to Google, the app checks `/auth/v1/settings`; while Google is off (T-17) it says so instead of opening a raw error page. Redirects use the page's own origin, so `VITE_SITE_URL` was dropped.
  - The prototype section of Profil (dummy students, admin toggle, data views) shows only without keys; with keys an admin sees a "Halaman admin" button.
  - Checked in a browser against local Supabase (Auth + Mailpit): magic link → /mulai → profile row → reload stays signed in → Pengaturan edit (electives round-trip as uuids) → admin blocked, then open after the T-19 SQL → sign out → reused link shows "Link masuk sudah tidak berlaku" → second sign-in goes straight to Beranda. Google itself needs the owner's T-17 setup to test.
  - "Hapus semua dataku" calls the `delete-my-data` Edge Function (added with the functions in T-25).
- How to check (for the user): masuk dengan Google di HP, isi data awal, keluar, masuk lagi → langsung ke Beranda.

### T-19 Jadikan Anda admin
- [ ] status
- Phase: 2 Backend · Depends on: T-18 · Feature: F-09 · **Owner: user**
- Goal: Your account (and later 1-2 teachers) has the admin role.
- Do:
  1. Masuk ke app sekali dengan akun Anda dan isi data awal.
  2. Supabase → **SQL Editor** → jalankan (ganti email): `update profiles set role = 'admin' where id = (select id from auth.users where email = 'email-anda@contoh.com');`
  3. Ulangi untuk guru setelah mereka mendaftar.
- Done when: your profile row shows `admin`.
- How to check (for the user): menu Admin muncul di app.

---

## Phase 3 Frontend wiring

### T-20 Beranda dan mapel dari database
- [x] status
- Phase: 3 Frontend wiring · Depends on: T-16, T-18 · Feature: F-03
- Goal: Subjects and chapters come from Supabase.
- Do:
  1. Data hooks (`useSubjects`, `useChapters`) with loading/empty/error states.
  2. Use `visibility.ts` + `chapter_stats` to mark chapters with no approved item "Soal sedang disiapkan" (muted, not clickable).
  3. Chapter progress = distinct approved items with an attempt by this user / approved count.
- Done when: F-03 criteria pass with real data.
- How to check (for the user): sebagai siswa SMP, buka Matematika: semua bab tampil, dan hanya bab yang punya soal disetujui yang bisa dibuka.
- Notes: subjects and chapters ship in the app bundle (`src/data`, the same rows `npm run seed` writes), so only `chapter_stats` is fetched (`useApprovedCounts` in `src/lib/queries.ts`). Without Supabase keys the app keeps the prototype sample data.

### T-21 Latihan bank soal tersimpan ke riwayat
- [x] status
- Phase: 3 Frontend wiring · Depends on: T-20 · Feature: F-04, F-08
- Goal: Practice uses real items and saves attempts.
- Do:
  1. `/latihan/:chapterId`: load approved items, unanswered first, then difficulty asc.
  2. Insert one `attempts` row per finished item (`source='bank'`, mistake type from the item).
  3. Error state if saving fails, with "Coba lagi" (do not lose the result: retry from memory).
- Done when: attempts appear in the table after playing; F-04 criteria pass.
- How to check (for the user): kerjakan 3 soal, lalu buka Supabase **Table Editor → attempts**: ada 3 baris baru.
- Notes: items are frozen when the session starts; a failed save keeps the result in memory and the end screen shows "N hasil belum tersimpan" with "Coba simpan lagi". Checked end to end against local Supabase (save blocked, then retried, row verified).

### T-22 Halaman admin sungguhan
- [x] status
- Phase: 3 Frontend wiring · Depends on: T-19, T-16 · Feature: F-09
- Goal: Admins can approve, edit, reject and create items.
- Do:
  1. Queue: drafts with filters (subject, level, item_type, created_by); Approve sets `status, reviewed_by, reviewed_at`; Reject sets `rejected`.
  2. Form: create/edit with the zod item schema; live `ItemPlayer` preview; mistake type dropdown filtered by subject.
  3. Reports list (`ai_reports`) with link to the related item/session id.
- Done when: F-09 criteria pass (AI draft button comes in T-26).
- How to check (for the user): setujui 3 soal draf di Admin, lalu sebagai siswa soal itu muncul di babnya.
- Notes: queue filters are status and subject (level and creator can be added if the queue grows). Approving saves the form's edits first. Reports list is wired; it stays empty until the AI tasks write `ai_reports`.

### T-23 Profil, buku kesalahan, dan "Latih ini"
- [x] status
- Phase: 3 Frontend wiring · Depends on: T-21 · Feature: F-07, F-08
- Goal: Stats, mistake book and weakness practice from real data.
- Do:
  1. `/profil`: totals + accuracy per subject from attempts.
  2. Beranda card from `my_mistake_profile`: top 3 per subject (subjects with data only), "Latih ini".
  3. `/latih/:mistakeTypeId`: up to 5 approved items with that mistake type for the student's level; message "Belum ada soal untuk jenis kesalahan ini." if none.
  4. `/buku-kesalahan`: wrong attempts (all sources) with question, wrong part, correct part, explanation; filters.
  5. Delete `src/data/` dummy data that is no longer used.
- Done when: F-07 and F-08 criteria pass.
- How to check (for the user): salah 3 kali di soal konversi satuan Fisika, lalu lihat "Lupa konversi satuan" di urutan teratas kartu Beranda.
- Notes: the Beranda card and the Profil stats are computed in the browser from the student's own attempts (`src/lib/stats.ts`, same rules as the `my_mistake_profile` view), so prototype and live share one code path. Sample data in `src/data/` is kept for the prototype mode, not deleted.

---

## Phase 4 Integration

### T-24 Kunci API Gemini
- [x] status
- Phase: 4 Integration · Depends on: T-12 · Feature: F-05, F-06, F-09 · **Owner: user**
- Goal: The app can call Gemini, with a spending cap.
- Do (click by click):
  1. Buka https://aistudio.google.com → masuk → **Get API key** → **Create API key** → pilih project `cari-kesalahannya`.
  2. Aktifkan penagihan (billing) di Google Cloud untuk project itu, lalu buat **Budget alert** sebesar Rp 300.000/bulan (**Billing → Budgets & alerts**).
  3. Di halaman harga Gemini (https://ai.google.dev/pricing), catat nama model Flash terbaru dan harganya. Nama itu diisi ke `AI_MODEL` di langkah 4 (kalau dikosongkan, aplikasi memakai `gemini-flash-latest`).
  4. Supabase → **Edge Functions → Secrets**: tambahkan `GEMINI_API_KEY` (kunci tadi), `AI_MODEL` (nama model), `AI_ENABLED` = `true`, `AI_MONTHLY_CALL_LIMIT` = `5000`.
  5. Jangan tempel kunci API di chat.
- Done when: secrets set in Supabase.
- How to check (for the user): di Supabase **Edge Functions → Secrets**, keempat nama itu terlihat.

### T-25 Foto PR: baca foto dan konfirmasi
- [x] status
- Phase: 4 Integration · Depends on: T-24, T-21 · Feature: F-05, F-10
- Goal: Real photo upload and AI transcription with daily limit.
- Do:
  1. `_shared/` modules: `ai.ts`, `limits.ts`, `auth.ts`, `cors.ts`, `prompts.ts` (TECH-PLAN §5-6), with Deno unit tests for `limits.ts` (mock DB) and JSON validation/retry.
  2. Edge Function `read-photo`; upload compressed photo to `homework-photos/{user_id}/{session_id}.jpg` from the browser, then call the function.
  3. Wire `/foto` and `/foto/:sessionId` confirm step; non-schoolwork → polite refusal; daily limit and `ai_paused` messages.
  4. `ReportButton` writes to `ai_reports`.
- Done when: a real photo is transcribed and editable; 6th photo of the day blocked; no API key in browser network traffic.
- How to check (for the user): foto PR matematika sungguhan, lihat hasil bacaannya, betulkan satu angka. Coba foto benda lain: muncul penolakan sopan.
- Notes: done in code and checked end to end against local Supabase with a fake Gemini server (`GEMINI_BASE_URL`): upload to the student's own folder, reading, confirm, refusal for non-schoolwork, 6th photo blocked with the PRD text, monthly cap pauses AI, report saved, no API key in browser traffic. A real photo needs T-24's key; try it then. Functions deploy through `.github/workflows/functions.yml` once the T-13 secrets exist. Photos refused by a limit stay in storage until T-28's daily cleanup.

### T-26 Foto PR: periksa dan petunjuk bertingkat
- [x] status
- Phase: 4 Integration · Depends on: T-25 · Feature: F-05
- Goal: AI finds the first mistake and tutors without revealing the answer.
- Do:
  1. Edge Functions `check-work`, `next-hint`, `check-step` per TECH-PLAN §5-6 (hints 2-3 and final answer stay server-side; local `mathEqual`/`listMatch` before AI in `check-step`; 10 checks per session).
  2. `_shared/math.ts` + run `tests/fixtures/math-cases.json` in a Deno test.
  3. `needs_review` banner. Save `attempts` with `source='photo'`.
  4. Also wire the admin "Buat draf dengan AI" button to a new `draft-items` function (same shared code).
- Done when: PRD 6 F-05 criteria (math, English, biology, informatics examples) pass using real photos or typed transcriptions; admin AI drafts land as drafts.
- How to check (for the user): foto "2x + 5 = 13, 2x = 18, x = 9" tulisan tangan. App menunjuk langkah 1 dan tidak menyebut angka 4 sebelum Anda mencoba.
- Notes: checked with the fake Gemini: ring on step 1, hint 1 only, hints 2-3 and the final answer never reach the browser before they are shown (column grants hide `ai_result`), a wrong fix gets only "Belum tepat", the right fix shows the final answer and saves the photo attempt. `check-step` checks locally first (shared `src/lib/check`). Admin "Buat draf dengan AI" makes 3 drafts; invalid ones are dropped by `validateItem`. Live mode hides "Aku belum paham" until the staircase (T-29). The real F-05 examples need T-24's key.

### T-27 Email: domain dan Resend
- [x] status
- Phase: 4 Integration · Depends on: T-18 · Feature: F-01, F-02, F-10 · **Owner: user**
- Goal: The app can email anyone (magic links, parent notices).
- Do (click by click):
  1. Beli domain murah, misalnya `.my.id` (sekitar Rp 15.000–30.000/tahun) di registrar Indonesia mana pun.
  2. Buka https://resend.com → daftar → **Domains → Add Domain** → masukkan domain → salin catatan DNS yang diberikan ke pengaturan DNS di registrar → tunggu status **Verified**.
  3. Resend → **API Keys → Create** → salin.
  4. Supabase **Authentication → Emails → SMTP Settings** → aktifkan custom SMTP: host `smtp.resend.com`, port `465`, user `resend`, password = API key, sender `halo@domain-anda`.
  5. Supabase **Edge Functions → Secrets**: `RESEND_API_KEY`, `EMAIL_FROM` (`carikes <halo@domain-anda>`), `SITE_URL` (alamat Vercel).
- Done when: domain verified; SMTP saved; secrets set.
- How to check (for the user): masuk ke app dengan link email memakai alamat email lain (misalnya email keluarga): emailnya sampai.
- Notes: no code is needed for this task; `docs/LANGKAH-PEMILIK.md` step 3 has the clicks and puts it before the Vercel switch in T-17 step 6, because without custom SMTP Supabase only emails the project's team. `RESEND_API_KEY`, `EMAIL_FROM` and `SITE_URL` are read by T-28.

### T-28 Email orang tua, hapus data, dan hapus foto otomatis
- [x] status
- Phase: 4 Integration · Depends on: T-27, T-25 · Feature: F-02, F-10
- Goal: Parent notice, both deletion paths, and the 7-day photo cleanup.
- Do:
  1. `notify-parent`: Indonesian email (who signed up by nickname, what data is stored, link `/privasi`, link `/hapus-data?token=...`); called once after onboarding; failure shows a retry banner on Beranda, does not block the student.
  2. `delete-my-data` and `parent-delete-data` (TECH-PLAN §5), wired to `/pengaturan` and `/hapus-data`.
  3. `cleanup-photos` + Supabase Cron daily at 03:00 WIB via pg_net with `x-cron-secret`; ask the user to add `CRON_SECRET` in Secrets.
  4. Finalize `/privasi` text with the real contact email and the 7-day photo rule.
- Done when: F-02 parent email and F-10 deletion/cleanup criteria pass (cleanup tested by temporarily back-dating a session).
- How to check (for the user): daftar akun uji dengan email orang tua = email Anda; email masuk; klik link hapus; akun uji hilang dan tidak bisa masuk lagi dengan riwayat lama.
- Note (17 Dec 2026): built and tested locally against a fake Resend: email sent once after onboarding (banner + "Kirim lagi" when it fails), parent link and "Hapus semua dataku" remove the account and photos, a reused link says it is no longer valid, 11th parent-link try in an hour gets 429, cleanup removes only photos older than 7 days and keeps the reading. The real email and the cron run need the owner's steps 3.7, 3.8 and `VITE_CONTACT_EMAIL` in `docs/LANGKAH-PEMILIK.md`. The privacy text itself is reviewed in T-34.

### T-29 Soal batu loncatan dari AI
- [x] status
- Phase: 4 Integration · Depends on: T-26 · Feature: F-06
- Goal: Real stepping-stone sets from photo and bank flows.
- Do:
  1. Edge Function `stepping-stones` (TECH-PLAN §5-6): mathjs verification, regenerate once, drop still-wrong steps; if fewer than 2 valid steps remain, return an error and the UI shows the explanation instead.
  2. `src/lib/steppingStones.ts` converts steps to `PlayableItem` (unit-tested).
  3. Triggers: photo flow after hint_3 + "Aku belum paham" or 2 failed fixes; bank after 3rd wrong tap.
  4. `/tangga/:setId` persists `current_step`/`completed`; attempts with `source='stepping_stone'`; return to the original item or photo session at the end. `AiBadge` + `ReportButton` on every step.
- Done when: PRD 6 F-06 criteria pass; 4th set in a day blocked.
- How to check (for the user): di soal 2x + 5 = 13, salah 3 kali, tekan "Naik tangga pelan-pelan": anak tangga pertama berupa cerita sehari-hari, dan di akhir Anda kembali ke soal awal.

---

### T-37 Foto PR: papan soal, ketik sendiri, baca ulang lebih teliti
- [x] status
- Phase: 4 Integration · Depends on: T-25 · Feature: F-05
- Goal: The student can fix a wrong reading in one tap: confirm it, type it, or ask the AI to read the photo again more carefully.
- Do:
  1. `read-photo`: `{ session_id, reread: true }` re-reads a `confirming` session's photo with the previous reading as "may be wrong" and `thinkingBudget` 2048; max 2 per session (`revealed.rereads`), counted as `read-photo-retry` (monthly cap only). Tests.
  2. FotoSesi confirm screen: "papan soal" with MathText and buttons "Soal sudah benar", "Ketik sendiri", "Baca ulang lebih teliti"; check mode keeps the answer lines.
  3. `src/lib/ai.ts`: `rereadPhoto(id)`.
- Done when: a re-read replaces the reading on screen; a third re-read is refused politely; the daily photo count does not change.
- How to check (for the user): foto soal. Kalau bacaannya salah, tekan "Baca ulang lebih teliti" dan tunggu; atau tekan "Ketik sendiri" dan betulkan. Lalu tekan "Soal sudah benar".
- Notes (done 2026-12-19):
  - The papan soal raises typed exponents (`2^(x+3)` shows as a superscript; `akar(9)` becomes √(9)) through `prettyPlain` in `src/components/player/math-text.ts` (tested). Fractions stay as typed.
  - Re-reads are refused after 2 (`reread_limit`) and when the photo is gone; e2e `photo-guide.spec.ts` checks the usage counts.

### T-38 Bimbingan langkah demi langkah dari foto soal
- [x] status
- Phase: 4 Integration · Depends on: T-37 · Feature: F-20
- Goal: From a photo of only the question, the AI gives one small task at a time and the student works it out.
- Do:
  1. Migration `20261219000000_photo_guide.sql`: `photo_sessions.mode` (`check` | `guide`) + column grant; schema/RLS tests.
  2. `read-photo` accepts `mode`; guide prompt reads only the question.
  3. New Edge Function `guide-step` (`start`, `overview`, `formula`, `answer`, `show`), prompt `guidePlanPrompt`, daily limit `guide-plan` 5; tests.
  4. Foto: "Bimbing aku mengerjakan" / "Periksa jawabanku" choice (live mode). FotoSesi: guide start ("Paparkan rumus soalnya" / "Langsung mulai"), step list, "Tunjukkan rumus langkah ini", answer box, done screen.
  5. e2e:live with the fake Gemini.
- Done when: PRD F-20 criteria hold; the step answers and the final answer never reach the browser before they may be shown (`ai_result` stays private).
- How to check (for the user): Foto PR → pilih "Bimbing aku mengerjakan" → foto soalnya saja → "Soal sudah benar" → pilih "Paparkan rumus soalnya" atau "Langsung mulai" → kerjakan tugas langkah 1, coba tekan "Tunjukkan rumus langkah ini".
- Notes (done 2026-12-19):
  - Check-mode functions (`check-work`, `check-step`, `next-hint`, `stepping-stones`) now refuse guide sessions, and `guide-step` refuses check sessions.
  - A guide session writes no `attempts` row: there is no planted or found mistake to count. Open point: count finished guide sessions in the history later if the owner wants it.
  - The mode choice shows in live mode only; the prototype has no guide sample.

### T-39 Foto PR lebih cepat
- [x] status
- Phase: 4 Integration · Depends on: T-37 · Feature: F-05
- Goal: The first reading and every step check come back fast.
- Do:
  1. `_shared/ai.ts`: when a model refuses `thinkingBudget`, retry with `thinkingLevel: 'low'` before dropping thinking config (newer Gemini models).
  2. Step checks (`check-step`, `guide-step` answer) use thinking 0; local mathjs check first.
  3. Log the time of each AI call (`console.log` with function name and ms) so slow calls show in the Supabase logs.
- Done when: tests cover the fallback; the owner sees the first reading in about 10 seconds.
- How to check (for the user): foto soal dan hitung berapa detik sampai hasil bacaan muncul.
- Notes (done 2026-12-19): fallback order is `thinkingBudget`, then `thinkingLevel` (`minimal` for 0, else `low`), then no thinking config; the guide answer check uses thinking 0. Every good reply logs `gemini ok <model> <ms>` (Supabase > Edge Functions > Logs). The 10-second target still needs the owner's timing on a phone.

### T-40 Bimbingan: petunjuk lanjutan dan lihat jawaban langkah
- [x] status
- Phase: 4 Integration · Depends on: T-38 · Feature: F-20
- Goal: After one wrong try the student may choose a further clue or see that step's answer.
- Do: `clues` (2 per step) in the guide plan, `guide-step` action `clue`, `show` from the first wrong try, two buttons in the guide page; unit and e2e tests.
- Done when: both buttons appear only after a wrong try; clues and answers stay on the server until opened; the last step keeps the old rule (formula open and 3 tries) because its answer is the final answer.
- How to check (for the user): Foto PR → "Bimbing aku mengerjakan" → foto soal baru → jawab langkah 1 dengan salah. Muncul "Minta petunjuk lanjutan" dan "Lihat jawaban langkah ini".
- Notes (done 2026-12-24): sessions started before this change have no clues, so only the answer button shows there. Also fixed: answers written as `f(2) = ...` failed the local check even when identical to the right answer (`dropLabels` in `tutor.ts`, tested).

### T-41 AI lebih cepat dan lebih paham
- [x] status
- Phase: 4 Integration · Depends on: T-39, T-40 · Feature: F-05, F-20
- Goal: Reading a photo and judging an answer come back quickly, with better verdicts.
- Do: fast model for the first reading and answer checks, thinking levels the models accept, hand-over when a model is busy or slow, side-by-side requests, wrong whole numbers judged without AI, rewritten reading and judging prompts, one request less per answer.
- Done when: tests cover the model order and hand-over; the owner times both on a phone.
- How to check (for the user): foto soal, hitung detik sampai Papan soal muncul. Jawab satu langkah, hitung detik sampai hasilnya muncul.
- Notes (done 2026-12-24): T-39 sent settings that Google's current Flash docs say are refused, so each call was probably sent up to three times and then ran with default thinking. Not measured in production: there is no log access from the build environment. `gemini ok <model> <setting> <ms>` in Supabase > Edge Functions > Logs shows the real time.

### T-42 Bimbingan lebih cepat, petunjuk, tombol "?" dan tampilan rapi
- [x] status
- Phase: 4 Integration · Depends on: T-41 · Feature: F-05, F-20
- Goal: Less waiting in the photo flow, a clue as soon as a formula is open, plain explanations beside important buttons, a tidier guide.
- Do: send the photo straight to the AI function, plan the steps ahead, more verdicts without AI, clue offer after the formula, `WithHelp`, step cards, light colors only, timings for the admin.
- Done when: e2e shows the plan is made before start and not paid twice, clues appear after the formula, help opens and closes, students see no timings.
- How to check (for the user): foto soal, tunggu Papan soal, tekan "Soal sudah benar" lalu "Langsung mulai": langkah 1 muncul cepat. Buka rumus, tombol "Minta petunjuk" muncul. Ketuk "?" di samping tombol. Di bawah halaman ada "Waktu AI" (khusus admin).
- Notes (done 2026-12-24): real waiting times are not measured from the build environment; the admin line shows them on the phone. A corrected question costs a second plan.

### T-43 Rumus dan langkah siap lebih cepat
- [x] status
- Phase: 4 Integration · Depends on: T-42 · Feature: F-20
- Goal: The student no longer waits for the slow model when the formula and steps are prepared.
- Do: quick plan by the fast model, stronger model as backup after 4 s, stronger plan in the background.
- Done when: tests cover the backup and the background plan; the owner times it on a phone.
- How to check (for the user): foto soal, tekan "Soal sudah benar", lalu "Paparkan rumus soalnya", hitung detiknya.
- Notes (done 2026-12-24): each plan now costs two AI calls. A student who starts at once works with the fast model's plan, which is more likely to hold a mistake. Not measured in production.

### T-44 Gerakan halus saat konten baru muncul
- [x] status
- Phase: 3 Frontend wiring · Depends on: T-43 · Feature: all pages with cards
- Goal: New steps, hints, results and cards slide in softly.
- Do: add `motion`, one `Reveal` component on `motion/mini`, use it for guide steps, hint boxes, result notes, "?" explanations, Beranda and Mapel cards.
- Done when: each element moves once, nothing moves under reduced motion, e2e passes.
- How to check (for the user): buka Beranda dan geser ke bawah: kartu mapel muncul pelan. Ketuk "?" di halaman foto: penjelasannya naik pelan.
- Notes (done 2026-12-24): the owner also asked for `sal.js` and `animate-anything`. `sal.js` does what `Reveal` does with `inView`, and has had no release since 2022. `animate-anything` is an AI video model that needs a GPU server; it cannot run in a web app.

## Phase 5 Testing & polish
- Note (17 Dec 2026): built and tested locally against a fake Gemini: bank (3rd wrong tap) and photo (after hint 3) both open an AI staircase; a step with a wrong answer is regenerated; progress survives a reload; each step saves an attempt; the end returns to the same problem; reports land in `ai_reports`; the 4th set in a day is refused; when the AI keeps writing wrong steps the student is sent back to the explanation. The step schema in TECH-PLAN §6 gained `correct_segment` and `wrong_options` (the fix step needs them). Real Gemini output is untested until the owner's step 2.

### T-30 Tes otomatis kriteria diterima
- [x] status
- Phase: 5 Testing & polish · Depends on: T-29, T-28, T-23, T-22 · Feature: all MVP
- Goal: Playwright covers PRD section 6 for non-AI flows; AI flows have mocked tests.
- Do:
  1. Playwright config: mobile viewport 360x740, `--trace off` default.
  2. Test users created via a test-only seed script against a local Supabase (never production).
  3. Specs: onboarding variants (SMP 8, SMA 10, SMA 11 electives), each item type, checker equivalences in the UI, drafts hidden, admin guard, mistake card, mistake book filters, delete my data.
  4. AI functions: tests with a mocked Gemini response (env flag in `_shared/ai.ts` honored only when `AI_MOCK=true` locally).
  5. Fix bugs found; list any unfixed bug as a new task.
- Done when: all specs pass in CI or locally with a documented command.
- How to check (for the user): Claude Code menunjukkan ringkasan tes yang lulus; centang hijau di GitHub Actions.
- Note (17 Dec 2026): 11 specs in `tests/e2e/` (6 prototype, 5 live), all passing locally and run in CI (`e2e-prototype`, `e2e-live`). Instead of an `AI_MOCK` flag in `_shared/ai.ts`, the live specs point `GEMINI_BASE_URL`/`RESEND_BASE_URL` at a fake server, so production code has no test switch. No new bugs found while porting; the one found during T-29 (mathjs in the first bundle) was fixed there.

### T-31 Aksesibilitas dan kecepatan di HP murah
- [x] status
- Notes (2026-12-17): Lighthouse mobile (simulated throttling, cold cache, prototype build): Beranda performance 98 / accessibility 100 / best practices 100 (FCP 1.8 s, LCP 2.1 s, TBT 70 ms, CLS 0.001); Latihan (`/latihan/ch-matematika-8-3`) 90 / 100 / 100 (LCP 3.4 s, mathjs loads with the route); Masuk 98. Accessibility 100 on Profil, Buku Kesalahan, Foto, Pengaturan, Mapel, Privasi, Hapus Data, Tangga, Foto sesi, Admin, Admin soal baru, Admin laporan. Initial JS 178 KB gzip before, 163 KB after lazy routes (live build 164 KB; supabase-js 56 KB, mathjs 86 KB, KaTeX 76 KB stay in their own chunks). Slow 3G (400 ms latency, 400 Kbps, CPU 4x): placeholder after 0.55 s, Beranda ready 4.9 s; every tap shows feedback within 0.2 s (Mapel, Latihan, Buku Kesalahan, Profil, Foto). Changes: lazy routes for Privasi, Hapus Data, Mulai, Mapel, Foto, Profil, Admin; first-paint placeholder in `index.html`; e2e live functions server now stops with SIGINT so its edge runtime container does not linger. Not checked: a real low-end phone and the hosted live app.
- Phase: 5 Testing & polish · Depends on: T-30 · Feature: all MVP
- Goal: Meets TECH-PLAN §9.
- Do:
  1. Lighthouse mobile on Beranda and Latihan (>= 80 performance, >= 90 accessibility); fix top issues.
  2. Check initial JS bundle < 200 KB gzip; lazy-load KaTeX, mathjs, dnd-kit, admin pages.
  3. Keyboard and screen-reader labels on cards; color + icon for correct/wrong; contrast AA.
  4. Test on a slow 3G profile: every page shows loading state within 1 s.
- Done when: scores and bundle size recorded in the task notes.
- How to check (for the user): buka app di HP murah dengan data seluler; halaman terbuka tanpa terasa macet.

### T-32 Isi bank soal dan uji foto sungguhan
- [x] status
- Notes (2026-12-17): bank ready for review: 95 items in the seed, 10 approved + 85 drafts, exactly 5 per subject per level (19 groups). Owner steps written as LANGKAH-PEMILIK step 7; photo log template in `docs/UJI-FOTO.md`. Waiting on the owner: teacher review on the live app and the 15-photo test.
- Notes (2026-12-24): step 1 done differently, by the owner's order: the owner asked Claude Code to check and approve all 85 drafts and to fill every chapter with at least 20 questions (T-49). All 85 were read one by one and recomputed; no teacher has reviewed them. Step 2 (15 real homework photos) was stopped by the owner on 2026-12-24 after 1 photo (read right, hint safe): the PRD's 80% reading goal is therefore not measured.
- Phase: 5 Testing & polish · Depends on: T-26, T-22 · Feature: F-04, F-05 · **Owner: user**
- Goal: Enough approved items and real-world photo accuracy data.
- Do:
  1. Bersama 1–2 guru, setujui atau buat soal sampai minimal 5 soal disetujui per mapel per jenjang (±95). Pakai "Buat draf dengan AI", lalu periksa satu per satu.
  2. Foto 15 PR sungguhan: 5 hitungan (Matematika/Fisika), 5 karangan/kalimat (Bahasa), 5 kode atau esai singkat. Catat berapa yang hasil bacaannya benar tanpa banyak diedit, dan berapa kesalahan yang ditemukan dengan benar.
  3. Laporkan masalah ke Claude Code satu per pesan.
- Done when: ≥95 approved items; accuracy notes written in `docs/UJI-FOTO.md` (Claude Code can create the file from your notes).
- How to check (for the user): setiap mapel di Beranda bisa dibuka sebagai SMP dan SMA.

### T-45 Tampilan baru: animasi pembuka, geser halus, warna, font, dan suara tombol
- [x] status
- Phase: 5 Testing & polish · Depends on: T-44 · Feature: F-19
- Goal: The app feels lively and modern, as in the owner's three reference videos (24 Dec 2026).
- Do:
  1. Opening screen drawn from the logo with a short description, once per visit, skippable.
  2. New colors, desk scene, full-color subject tiles, swipe cards, new sign-in screen.
  3. Page slides, swiping between tabs, pressable buttons, count-up numbers, scraps on "Betul!".
  4. Sal for scroll animations (`Reveal`) and the project skill `sal-animasi`.
  5. New fonts (Plus Jakarta Sans, Bricolage Grotesque) with ligatures off, because "2x" became "2×".
  6. Soft sound on every button from the owner's real-sfx skill.
- Done when: `motion.spec.ts` passes with motion on and with reduced motion; no contrast below AA; every other spec still passes.
- How to check (for the user): tutup lalu buka lagi app; animasi logo tampil. Geser layar ke samping di Beranda. Tekan tombol dengan suara HP menyala.

### T-46 Suara pilihan pemilik dan suara animasi pembuka
- [x] status
- Phase: 5 Testing & polish · Depends on: T-45 · Feature: F-19
- Goal: The sounds are the ones the owner chose, and the opening has its own quiet sound.
- Do:
  1. Click, back, step and finish from the owner's four files, trimmed and levelled; remove the uisfx press, open, check, swipe, tap and next cues.
  2. Sound for a found mistake and for a right guide step, which had none.
  3. `intro.mp3` mixed from the CC0 uisfx pack; "Putar dengan suara" when the phone blocks sound.
- Done when: the browser specs record the right file at each moment.
- How to check (for the user): nyalakan suara HP, buka app, tekan tombol, jawab satu soal sampai akhir.
- Open: the licence of the owner's four files is unknown; see DESIGN.md "Suara".

### T-47 Hanya suara pilihan pemilik
- [x] status
- Phase: 5 Testing & polish · Depends on: T-46 · Feature: F-19
- Goal: Every press is the owner's mouse click and no older sound can be heard.
- Do:
  1. Remove the opening sound, "Putar dengan suara", the `wrong` sound and the swipe sound.
  2. Import the four files so their names carry a hash; the old fixed names let phones replay a cached sound.
- Done when: a browser test compares the bytes played on a card with the click file.
- How to check (for the user): tutup tab carikes, buka lagi, tekan "Foto PR-ku" dan satu mapel; bunyinya klik mouse.

### T-48 Perayaan penuh, tanpa batas foto, periksa jawaban lebih cepat
- [x] status
- Phase: 5 Testing & polish · Depends on: T-47 · Feature: F-05, F-06, F-19, F-20
- Goal: Finishing a photo question feels like a reward, students are never told they used up their turns, and checks answer sooner.
- Do:
  1. `Celebration.tsx`: full-screen end of a photo question (DESIGN "Gerak") with "Kembali ke Foto PR" and "Ke Beranda".
  2. `correct` and `done` 6 to 8 dB softer.
  3. Remove the student limits: 5 photos, 10 guide plans and 3 staircases a day, 2 re-reads a photo, 10 or 20 checks a question. Keep the kill switch, the monthly cap and the admin draft limit.
  4. `check-work` runs ahead while the student checks the reading; fewer round trips and AI calls in the answer checks (TECH-PLAN §5).
- Done when: e2e shows the early check is used and not paid twice, its answer never reaches the browser, 23 photos in a day work, and a reopened finished question shows no second party.
- How to check (for the user): foto PR yang jawabannya benar, tekan "Benar, periksa", ketuk lembar jawaban di layar perayaan, lalu tekan "Kembali ke Foto PR".
- Note: real AI speed is not measured; production logs are out of reach here. The admin sees it under "Waktu AI" on the photo page.

### T-49 Minimal 20 soal di setiap bab
- [x] status
- Phase: 5 Testing & polish · Depends on: T-16, T-22 · Feature: F-04, F-09
- Goal: Every one of the 267 chapters has at least 20 approved questions, live (owner's order, 2026-12-24).
- Do:
  1. Write the bank in `src/data/bank/` (5,357 questions) with a checker.
  2. Deliver it through `supabase/bank/*.sql` and the `Database` workflow; keep admin edits and rejections.
  3. Admin list with thousands of questions: filter by status, subject and chapter; load one question by id.
- Done when: tests prove 20 per chapter, no broken question, no duplicate; the local database shows 0 chapters under 20; the live push succeeded.
- How to check (for the user): buka mapel apa saja; setiap bab bertuliskan "0 dari 20 soal" atau lebih.
- Note: the 56 Python questions were run with python3 (the right version prints what the question says, the wrong ones do not). Calculations are computed by the generator. Facts were written and checked by Claude Code, not by a teacher.

### T-50 Bimbingan yang membaca jawaban siswa
- [x] status
- Phase: 4 Integration · Depends on: T-43, T-48 · Feature: F-20
- Goal: The AI leads the student bit by bit, based on what they typed (owner's request, 2026-12-24).
- Do:
  1. Smaller plan steps with an easy first one, and a reason after each finished step.
  2. `guide-step` `coach`: a reply to each wrong answer with one smaller question.
  3. `guide-step` `split`: "Pecah jadi lebih kecil".
  4. Server check that keeps answers out of both; unit and e2e tests.
- Done when: tests show that coaching or small tasks holding an answer never reach the browser, and that a split step comes back.
- How to check (for the user): Foto PR → "Bimbing aku mengerjakan" → foto soal baru → jawab langkah 1 dengan salah. Muncul kotak kuning "Dari jawabanmu". Tekan "Pecah jadi lebih kecil".
- Notes (done 2026-12-24): tested with a fake Gemini only; the owner then tried the real AI and called its coaching good (one try; speed not reported). Each wrong answer now costs one more AI call. The leak check finds the answer as written, not in other words. "Periksa jawabanku" is unchanged.

---

## Phase 6 Deploy

### T-33 Produksi: pengaturan akhir, cadangan, pemantauan
- [x] status
- Notes (2026-12-24): built `backup.yml`, `settings.yml`, `scripts/check-settings.sh`, `scripts/restore-backup.sh`, `/admin/cadangan` (key pair in the browser) and `docs/OPERASIONAL.md`; privacy page mentions the locked copies. Changed from the plan: no `SUPABASE_DB_URL` (the `Database` secrets are enough) and the public key is a repository file, not a secret. Dump, lock, open and restore were tested on the local database: identical data. `CRON_SECRET` is set and the owner's test call to `cleanup-photos` succeeded. The owner's public key is installed and the first backup ran on 2026-12-24. Email: `carikes.my.id` is verified in Resend, all six function secrets are set, custom SMTP is on and the owner received the sign-in email. `VITE_CONTACT_EMAIL` is set in Vercel. The owner received the parent email too.
- Phase: 6 Deploy · Depends on: T-30 · Feature: F-10
- Goal: Production is configured, backed up and observable.
- Do:
  1. Verify Vercel env vars, Supabase Site URL/redirects, Google OAuth redirect, all Edge Function secrets present (script that lists missing names without printing values).
  2. `.github/workflows/backup.yml`: weekly `supabase db dump` with `SUPABASE_DB_URL` secret, encrypted with `age` to the public key in secret `BACKUP_AGE_RECIPIENT` before upload, uploaded as an artifact with 14-day retention; manual trigger enabled. The repo is public, so artifacts are downloadable by any GitHub user: never upload an unencrypted dump. Guide the user to generate the age key pair on their own computer (or a password manager), keep the private key offline, and add both secrets (DB URL from Supabase **Project Settings → Database → Connection string**) in GitHub **Settings → Secrets and variables → Actions**.
  3. `docs/OPERASIONAL.md` (Indonesian): how to see errors (Supabase **Edge Functions → Logs**, Vercel **Logs**), SQL to check AI usage this month, how to set `AI_ENABLED=false` in an emergency, how to restore a backup.
  4. Add a weekly AI-usage SQL snippet to the doc.
- Done when: backup workflow runs once successfully; doc written.
- How to check (for the user): di GitHub **Actions → backup**, jalankan manual, lihat centang hijau.

### T-51 AI yang boleh dipakai siswa di bawah 18 tahun
- [ ] status
- Phase: 4 Integration · Depends on: T-50 · Feature: F-05, F-06, F-20 · **Replaced by T-52**
- Goal: The AI provider's terms allow an app made for students under 18.
- Why (found 2026-12-24): Google's Gemini API Additional Terms (https://ai.google.dev/gemini-api/terms) do not allow use in an app directed at, or likely to be used by, people under 18. Read through search results; the page itself is not reachable from the build environment.
- Do: replace the call in `_shared/ai.ts` with the Claude API (owner's choice, 2026-12-24), keep the zod schemas and limits; meet Anthropic's guidelines for organizations serving minors (https://support.claude.com/en/articles/9307344); update Privasi, the owner steps and the settings check.
- Done when: reading, checking, guide, coaching, stairs and drafts work with the new provider; no call goes to Gemini.
- How to check (for the user): Foto PR berjalan seperti biasa, dan halaman Privasi menyebut layanan AI yang baru.
- Notes (code done 2026-12-24): tested with a fake Claude API only; reading quality, speed and cost with the real one are not measured yet. The owner chose Haiku 5.5 for everything to keep the cost low; if hints are often wrong on hard questions, set `CLAUDE_MODEL` to `claude-sonnet-5-6` (about 20 times the price per token) without a code change. Without the key the AI features rest with a clear message. T-24 describes the old Gemini key.

### T-52 AI gratis dari Cloudflare
- [x] status
- Phase: 4 Integration · Depends on: T-51 · Feature: F-05, F-06, F-20
- Goal: The AI features run without paying (owner's decision, 2026-12-24: no prepaid balance).
- Do: call Workers AI (Gemma 4 26B) in `_shared/ai.ts` instead of Claude; tell students when the daily free allocation is spent; stop paying twice (no second plan, no second model beside a slow one); update Privasi, the owner steps and the settings check. The safeguards of T-51 stay.
- Done when: reading, checking, guide, coaching, stairs and drafts work with a real token.
- How to check (for the user): Foto PR berjalan, dan halaman Privasi menyebut Cloudflare.
- Notes (code done 2026-12-24): the owner confirmed on 2026-12-24 that Foto PR works with the real token. Photos per day are not measured. Checked in Cloudflare's own docs: free plan, no training on inputs, inputs not kept. Not checked: the full subscription agreement (cloudflare.com is not reachable from the build environment); searches found no rule against apps for students under 18. Read it before the trial (T-34).

### T-53 Pecah langkah lebih cepat
- [x] status
- Phase: 5 Testing & polish · Depends on: T-52 · Feature: F-20
- Goal: "Pecah jadi lebih kecil" answers quickly (owner's report, 2026-12-24).
- Do: ask the AI only for task, formula and answer; prepare the small tasks once the student opens the formula or answers wrong.
- Done when: a prepared split makes no new AI call on the tap.
- How to check (for the user): di Bimbingan, buka rumus atau jawab salah, tunggu sebentar, tekan "Pecah jadi lebih kecil": tugas kecil langsung muncul.
- Notes (2026-12-24): tested with a fake AI; the real waiting time is in "Waktu AI" on the photo page (admin only).

### T-54 Langkah 1 dulu, sisanya menyusul
- [x] status
- Phase: 5 Testing & polish · Depends on: T-53 · Feature: F-05, F-20
- Goal: "Paparkan rumus soalnya", "Langsung mulai" and "Periksa jawaban" answer sooner (owner's report, 2026-12-24).
- Do: plan only the overview and step 1 first and the rest in the background; one short AI call per verdict; decide more wrong answers without the AI; ask again beside a slow call; shorter check-work texts.
- Done when: the student can start before the whole plan exists, and an answer sent before it exists still works.
- How to check (for the user): kirim foto soal di Bimbingan, tekan "Langsung mulai", lalu jawab langkah 1.
- Notes (2026-12-24): tested with a fake AI only. Speed and quality with the real model are not measured; the times are in "Waktu AI" on the photo page (admin only).

### T-55 Periksa jawaban lebih cepat dan tombol yang terlihat bekerja
- [x] status
- Phase: 5 Testing & polish · Depends on: T-54 · Feature: F-05, F-20
- Goal: "Periksa jawaban" answers sooner, and every busy button shows it is working (owner's request, 2026-12-24).
- Do: judge before the later steps exist; decide more wrong answers without the AI; three bouncing dots after the label in busy buttons.
- Done when: a wrong answer to step 1 does not wait for the other steps, and busy buttons show the dots.
- How to check (for the user): jawab satu langkah; tombolnya bertuliskan "Memeriksa" dengan tiga titik naik turun.
- Notes (2026-12-24): tested with a fake AI; real times are in "Waktu AI" (admin only).

### T-56 Pecah langkah selalu memberi bantuan
- [x] status
- Phase: 5 Testing & polish · Depends on: T-55 · Feature: F-20
- Goal: "Pecah jadi lebih kecil" no longer ends in "AI-nya belum bisa menjawab" (owner's report, 2026-12-24).
- Do: stop dropping harmless small tasks; accept small slips in the AI's JSON; open the formula and clues when no small task can be made.
- Done when: the button gives small tasks, or the formula and clues with one plain sentence.
- How to check (for the user): di Bimbingan, tekan "Pecah jadi lebih kecil".
- Notes (2026-12-24): the likely causes were reproduced with made-up replies; what the real model wrote is not known.

### T-57 Aturan pakai
- [x] status
- Phase: 5 Testing & polish · Depends on: T-52 · Feature: F-10
- Goal: Students agree to plain use rules, which Cloudflare's AI Acceptable Use Policy (6.4) asks of apps built on Workers AI.
- Do: an "Aturan pakai" part on `/privasi`; the consent line and link in onboarding name it.
- Done when: a new student sees and accepts the rules before starting.
- How to check (for the user): buka halaman Privasi, cari bagian "Aturan pakai".

### T-58 Alamat carikes.my.id
- [x] status
- Phase: 6 Deploy · Depends on: T-27 · Feature: F-01 · Owner: user + agent
- Goal: `carikes.my.id` opens the app and sign-in works there.
- Do: (1) owner adds the domain in Vercel; (2) in Hostinger only the record `A @` changes, from the parking page `2.57.91.91` to Vercel's `76.76.21.21`; the email records stay; (3) owner adds `https://www.carikes.my.id/**` to Supabase **Redirect URLs**.
- Done when: a student types `carikes.my.id`, signs in with Google or the email link, and stays on the new address.
- How to check (for the user): buka https://carikes.my.id, lalu masuk dengan Google.
- Notes: done on 2026-12-25; the owner signed in with Google on the new address. Vercel forwards `carikes.my.id` to `www.carikes.my.id`. The old address `cari-kesalahannya.vercel.app` keeps working, and `SITE_URL` still uses it.

### T-59 Muncul di pencarian Google
- [ ] status
- Phase: 6 Deploy · Depends on: T-58 · Feature: F-01 · Owner: user + agent
- Goal: someone who searches Google for "carikes" can find the app.
- Do: (1) page title, canonical address and `robots.txt`; (2) owner adds `https://www.carikes.my.id` in Google Search Console as a URL prefix, and the agent puts its HTML tag in `index.html`; (3) owner presses Verify, then asks Google to index the address.
- Done when: Search Console says the address is on Google.
- How to check (for the user): cari `site:carikes.my.id` di Google. Biasanya baru muncul setelah beberapa hari sampai beberapa minggu.
- Notes: (1)-(3) done on 2026-12-25; Google accepted the indexing request. Tick this once `site:carikes.my.id` shows the app. Keep the Google tag in `index.html`: Google checks it again.

### T-60 Soal bahasa selalu punya teksnya
- [x] status
- Phase: 5 Testing & polish · Depends on: T-49 · Feature: F-03
- Goal: a Bahasa Indonesia or Bahasa Inggris question about a text always shows that text.
- Do: (1) read every language question and write the missing story, poem, news item, dialogue or ad; (2) show the text in its own box above the question; (3) let `check.ts` refuse a question that mentions a text without one.
- Done when: no language question refers to a text the student cannot see.
- How to check (for the user): buka Latihan, pilih Bahasa Indonesia, lalu kerjakan soal di bab puisi atau cerpen. Bacaannya tampil di kotak abu-abu di atas pertanyaan.
- Notes: 72 questions rewritten on 2026-12-29 (57 Indonesian, 15 English), same ids. Situations in other subjects use the same box.

### T-61 Soal bacaan di setiap bab bahasa
- [x] status
- Phase: 5 Testing & polish · Depends on: T-60 · Feature: F-03
- Goal: Every language chapter opens with questions about a text on screen (owner's report with a screenshot: a "tiga catatan" question showed no text).
- Do: replace 390 loose statements (6 in each of the 65 chapters) with questions about 130 new texts; drop the "tiga catatan" form in both languages; give the questions with a text the lowest difficulty.
- Done when: each language chapter has at least 6 easy questions with a text; no language question uses "tiga catatan".
- How to check (for the user): buka Bahasa Indonesia kelas 11, bab pertama. Soal pertama menampilkan bacaan di kotak.
- Notes: the texts are new and written for the app; a teacher has not reviewed them.

### T-62 Lengkapi bab sesuai Capaian Pembelajaran 2025
- [x] status
- Phase: 5 Testing & polish · Depends on: T-49, T-61 · Feature: F-03
- Goal: No main topic of the 2025 curriculum is missing from the chapter list of a subject the app covers (owner's request; a grade 12 student missed chapters in Matematika).
- Do:
  1. Compare every chapter and its questions with the official CP 2025; record sources in `docs/BAB.md`.
  2. Append 42 chapters (267 to 309) and the elective Matematika Tingkat Lanjut (12 of them, grades 11-12).
  3. Write at least 20 questions for each new chapter in `src/data/bank/`.
  4. Beranda, grades 11-12: link to Pengaturan for choosing electives.
  5. Deliver subjects and chapters through a hashed file too (`supabase/bank/00-subjects.<hash>.sql`), because the CLI runs a seed path only once; `supabase/seed.sql` is gone.
- Done when: `node scripts/bank.mjs` reports 0 problems and no chapter under 20; grade 10 does not see the new elective, grades 11-12 see it once chosen.
- How to check (for the user): masuk sebagai kelas 12, tekan "Ubah mapel pilihan" di Beranda, centang Matematika Tingkat Lanjut, simpan. Kartunya muncul di Beranda dengan 5 bab. Matematika kelas 12 sekarang 6 bab.
- Notes: no teacher has reviewed the new questions. Still outside the app: Sejarah, Pendidikan Pancasila, Agama, Antropologi, Koding dan KA, Bahasa Indonesia/Inggris Tingkat Lanjut.

### T-63 Ulangan Pintar, target harian, dan lencana
- [x] status
- Phase: 5 Testing & polish · Depends on: T-22, T-49 · Feature: F-12, F-14
- Goal: a student comes back every day and meets their old mistakes again before forgetting them (owner approved the plan on 2026-12-29).
- Do: `review.ts` and `habits.ts` with tests; `/ulangan`; today card on Beranda; badges on Profil; load the full history in pages.
- Done when: a bank question answered wrong yesterday is offered today; the target counts today's questions; badges come only from the student's own answers.
- How to check (for the user): jawab satu soal dengan salah hari ini, lalu buka Beranda besok. Ada tombol "Ulang soal".

### T-64 Simulasi Ujian
- [x] status
- Phase: 5 Testing & polish · Depends on: T-49 · Feature: F-15
- Goal: practise for a test under time pressure and learn which chapters are weak.
- Do: `exam.ts` with tests; `/ujian` with setup, run and result; swipe card on Beranda.
- Done when: a reload keeps the answers and the clock; time up hands in; the result lists weak chapters with links; answers are saved once.
- How to check (for the user): di Beranda geser kartu ke samping, pilih "Simulasi Ujian", pilih mapel, lalu "Mulai ujian".

### T-65 Rangkuman Bab dan kartu hafalan
- [x] status
- Phase: 5 Testing & polish · Depends on: T-62 · Feature: F-21
- Goal: read the core of a chapter before practising it.
- Do: write 309 summaries in `src/data/materi/`; parser and tests; `/materi/:chapterId`; flashcards from formulas and approved questions; links from Mapel and the exam result.
- Done when: every chapter has a summary, all formulas render, and the page says that AI wrote it and no teacher has checked it.
- How to check (for the user): buka satu mapel, tekan "Baca rangkuman" di bawah nama bab, lalu tab "Kartu hafalan".
- Notes: a script compared both sides of every numeric equation in the examples (127, all equal). The wording still needs a teacher's eye.

### T-66 Rangkum halaman buku
- [x] status
- Phase: 4 Integration · Depends on: T-65 · Feature: F-11
- Goal: a photo of a textbook page becomes key points and a short quiz.
- Do: `read-page` function; `/halaman`; `PhotoField` shared with Foto PR; report with the AI's text (`ai_reports.excerpt`); admin only through `STUDY_AI_OPEN`.
- Done when: an admin gets a summary and a quiz, a student account is refused by the server, and nothing but the usage row is stored.
- How to check (for the user): masuk dengan akun admin, buka Foto PR, tekan "Rangkum halaman buku", foto satu halaman materi.
- Notes: checked with a stand-in AI only. How well the real model reads a book page still has to be tried on the live app.

### T-67 Tanya tutor AI
- [x] status
- Phase: 4 Integration · Depends on: T-65 · Feature: F-22
- Goal: ask about a chapter and get an explanation, not the answer.
- Do: `ask-tutor` function with the answer check; `/tanya/:chapterId`; link on the summary page; admin only through `STUDY_AI_OPEN`.
- Done when: a reply holding the answer never reaches the browser, a student account is refused by the server, and the talk is not stored.
- How to check (for the user): masuk dengan akun admin, buka rangkuman satu bab, tekan "Tanya tutor AI", lalu minta jawaban satu soal.
- Notes: checked with a stand-in AI only, as T-66.

### T-68 Buka T-66 dan T-67 untuk siswa
- [x] status
- Phase: 6 Deploy · Depends on: T-66, T-67 · Feature: F-11, F-22 · **Owner: user** decided on 30 Desember 2026
- Goal: students can use both tools, and their parents know first.
- Do: text on `/privasi`; `profiles.study_ai_notice_at` (migration `20261230000000`); `notify-parent` covers new students; `announce-study-ai` and `/admin/kabar` cover existing ones; `STUDY_AI_OPEN` removed.
- Done when: a student whose parent was told gets replies, any other student is refused by the server and sees why, and a student cannot set the column.
- How to check (for the user): Profil, Halaman admin, "Kabar ortu", lalu "Kirim email dan buka fiturnya". Setelah itu masuk dengan akun siswa dan buka "Rangkum materi" di Beranda.
- Notes: Cloudflare has not answered the question about users under 18 (T-34). Its terms, read on 25 Desember 2026, set no age limit for end users.

### T-69 Unggah file di Rangkum halaman buku
- [x] status
- Phase: 4 Integration · Depends on: T-66 · Feature: F-11
- Goal: use a book page that is already on the phone, as an image or a PDF.
- Do: "Unggah file" in `PhotoField` (only `/halaman`); `src/lib/pdf.ts`; page picker for PDFs.
- Done when: a PDF opens, the page can be changed, and only that page is sent; other files get a clear refusal.
- How to check (for the user): akun admin, Foto PR, "Rangkum halaman buku", "Unggah file (PDF atau gambar)".

### T-70 Rangkum materi: banyak halaman, lengkap, buat soal
- [x] status
- Phase: 4 Integration · Depends on: T-66, T-69 · Feature: F-11
- Goal: photos or a file of up to 10 pages become a complete summary, and questions on request.
- Do: `PagePicker`; `read-page` returns explained sections; `make-quiz`; "Rangkum materi" as the first card on Beranda; the last summary survives a reload.
- Done when: every page gets its own summary, a failed page can be tried again alone, and "Buat soal lain" gives other questions.
- How to check (for the user): Beranda, "Rangkum materi", pilih mapel, foto dua halaman, "Rangkum", lalu "Buat soal".
- Notes: checked with a stand-in AI only. How complete the real model's summary is still has to be tried on the live app. The free AI quota is shared by everyone and resets every day.

### T-71 Penjelasan lengkap dan kartu hafalan untuk 309 bab
- [x] status
- Phase: 5 Testing & polish · Depends on: T-65 · Feature: F-21
- Goal: a chapter can be understood from its summary alone, in casual language.
- Do: at least 4 explained parts and 250 words per chapter; 15 to 30 cards; the opening sentence names every feature.
- Done when: `materi.test.ts` passes for all 309 chapters.
- How to check (for the user): buka satu bab, "Baca rangkuman", lalu tab "Kartu hafalan".
- Notes: written with AI from general knowledge and not reviewed by a teacher.

### T-72 Tanpa email orang tua, dua alat AI terbuka untuk semua siswa
- [x] status
- Phase: 5 Testing & polish · Depends on: T-68, T-70 · Feature: F-02, F-11, F-22
- Goal: the app never asks for or writes to a parent; the owner decided this on 30 Desember 2026.
- Do: drop the parent email from `/mulai` and Pengaturan, the retry banner, `/admin/kabar`, `notify-parent`, `announce-study-ai` and `_shared/email.ts`; remove the gate of T-68; `parent_email` becomes nullable (migration `20261230100000`); update `/privasi`.
- Done when: a new student signs up without a parent email and can open both tools at once.
- How to check (for the user): daftar dengan akun baru; tidak ada kolom email orang tua, dan "Rangkum materi" langsung ada di Beranda.
- Notes: the consent checkbox stays. `/hapus-data` and `parent-delete-data` stay, so links in emails already sent still work. Addresses collected earlier were erased in T-74. Both functions were deleted from Supabase on 30 Desember 2026.

### T-73 Kotak berwarna, latar mint, dan karakter C
- [x] status
- Phase: 5 Testing & polish · Depends on: T-45, T-63 · Feature: F-14
- Goal: no plain white boxes, and a character that invites the student to reach today's target (owner's request, 30 Desember 2026).
- Do: tokens `background`, `card`, `card-coral`, `field`; `bg-subject`; `Mascot` with `src/lib/mascot.ts`; sound `hello`.
- Done when: every text pair is at least 4.5:1, the box color says what it is about, and the letter C changes its line and gesture on a tap.
- How to check (for the user): Beranda, kartu "Target hari ini", ketuk si C beberapa kali. Lalu buka Foto, Buku, dan Profil.

### T-74 Hapus email orang tua yang lama
- [x] status
- Phase: 5 Testing & polish · Depends on: T-72 · Feature: F-01
- Goal: no parent address is left in the database (owner's decision, 30 Desember 2026).
- Do: migration `20261230200000` empties `profiles.parent_email` and fails if one is left. The column stays so older backups can be restored.
- Done when: the Database workflow is green; the accounts and their answers are unchanged.
- Notes: locked weekly backups made before this day still hold the addresses until GitHub deletes them (14 days). After restoring one, run the update of this migration again.

### T-75 Panduan fitur di Beranda
- [x] status
- Phase: 5 Testing & polish · Depends on: T-73 · Feature: F-24
- Goal: a student can read what every feature is for, how to use it and what comes out (owner's request).
- Do: round "Panduan" button in the Beranda header; page `/panduan`. A new or changed feature is updated there too.
- Done when: every student feature is listed and every button in the guide opens a real page.
- How to check (for the user): Beranda, tombol "?" di kanan atas, lalu ketuk beberapa fitur.

### T-76 Lima tambahan desain interaktif
- [x] status
- Phase: 5 Testing & polish · Depends on: T-73, T-75 · Feature: F-04, F-14, F-21
- Goal: practising feels livelier without distracting (owner chose all five).
- Do: the letter C reacts in the player; flashcards turn over and can be swiped; a new badge is celebrated once; the daily target is five stamps; badges open clothes for the letter C on `/dandani`.
- Done when: all five work at 360px, by keyboard and with reduced motion; the old card buttons still work.
- How to check (for the user): jawab satu soal, buka Kartu hafalan lalu ketuk dan geser, lalu tekan "Dandani si C" di Beranda.

### T-34 Pemeriksaan akhir dan uji coba ke siswa
- [ ] status
- Phase: 6 Deploy · Depends on: T-31, T-32, T-33 · Feature: all MVP · **Owner: user**
- Goal: Launch the trial with 10-20 students.
- Do:
  1. Jalankan daftar cek akhir bersama Claude Code (`Bantu saya cek akhir sebelum uji coba`): halaman privasi, hapus data, batas bulanan AI, bab tanpa soal tampil "Soal sedang disiapkan".
  2. Bagikan alamat app ke 10–20 siswa SMP dan SMA yang sudah diizinkan orang tuanya.
  3. Setelah 2 minggu, periksa tujuan di PRD bagian 2 (10 soal/minggu, akurasi foto, biaya). Tulis hasilnya untuk memutuskan fitur v2.
- Done when: trial running; results noted.
- How to check (for the user): siswa uji coba bisa masuk dan mengerjakan soal, dan jatah AI harian cukup.
- Notes (2026-12-25): the owner approved the privacy text, so the "Draf" label is gone; all 7 settings are present after the old AI keys were deleted. Cloudflare's terms, read on 2026-12-25: the Self-Serve Agreement, the Workers AI terms and the AI Services Acceptable Use Policy (all updated 2026-12-14 or undated) have no rule against end users under 18. The privacy policy says the Services are "not intended for" people under 18, and under 16 from 2027-01-15, but also that it does not cover customers' own apps. That is unclear for SMP students, so the owner asks Cloudflare in writing before Foto PR goes to them. The AI policy also asks for (6.3) a lawful basis and notice, which the parent email and Privasi give, and (6.4) use rules for the app's users (T-57). The owner sent the question to Cloudflare on 2026-12-25; no answer yet. Google sign-in works on the live app for the owner's account (2026-12-25). Gemma 4's licence link leads to Apache 2.0; the page itself was not readable.
