# Design guide

Source of direction: the owner's visual reference (17 Dec 2026), a mobile job-app concept in strong indigo with white rounded cards, pill chips and a floating pill bottom nav. Copy only its **style** (colors, shapes, spacing, type), never its content, photos or layout pixel for pixel (antislop R-30). The reference image is not stored in the repo (third-party work).

Checked with the two design skills in `.claude/skills/`:
- `ui-ux-pro-max` (design-system search for "education learning app students mobile") confirmed an indigo primary for education apps, asked for darker secondary text and warned against dark mode for this product. Its other picks were **not** adopted: Claymorphism (the owner chose flat color blocks) and Baloo 2 / Comic Neue (too childish for SMA students aged 15-18).
- `antislop` (mode: during) sets the rules below: written reasons, contrast checks, honest placeholders, Delivery Gate.

## Design Read and dials

> Reading this as: a mobile learning app for Indonesian students aged 12-18, in the owner's flat indigo color-block style, dial **ENERGY 2 / RHYTHM 2 / MOTION 2**.

| Dial | Value | Meaning here |
| --- | --- | --- |
| ENERGY | 2 | Bold indigo headers and banners say hello; content areas (questions, answers) stay calm and white so reading is easy |
| RHYTHM | 2 | Consistent cards and lists, with deliberate breaks: the full-color header card, the photo banner, the detail sheet |
| MOTION | 2 | Motion only for feedback and place: correct/wrong feedback, sheet slide-in, tab change, new content arriving (`Reveal`). Nothing loops, nothing decorates |
| SOUND | 1 | Soft sounds only at five moments (see "Suara"); off with one switch in Pengaturan |

**Identity motif: the ring.** A thick ring is a magnifying-glass lens: "cari kesalahannya" means "find the mistake". It appears as the faint decorative rings on indigo headers, as the ring drawn around a mistake once the student finds it, and in the placeholder logo. Use it in those places, not as random decoration.

**One accent: warm amber** (`hint`). It appears only at the two moments that matter: a hint, and the ring around a found mistake. Not on buttons, not on links, not on badges.

**Focal point:** every screen has one. Beranda: the header card. Latihan: the question sheet. Foto: the camera button. Everything else defers to it.

## Tokens

All text pairs checked with `.claude/skills/antislop-human/contrast-check.py` (WCAG AA: 4.5:1 normal text, 3:1 large text and UI boundaries).

| Token | Value | Use | Checked contrast |
| --- | --- | --- | --- |
| `primary` | `#3B2FE3` | Headers, primary buttons, active tab/chip, bottom nav, focus ring | white on it 7.77:1 |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary | |
| `primary-soft` | `#5A4FEA` | Banner background (e.g. "Foto PR-ku"), secondary status button | white on it 5.61:1 |
| `background` | `#F3F2FE` | Page background (light lavender) | text on it 15.35:1 |
| `card` | `#FFFFFF` | Cards, sheets, inputs | |
| `muted` | `#EEEDF7` | Unselected tab/chip background | text on it 14.66:1, primary on it 6.70:1 |
| `foreground` | `#1B1A2E` | Headings, body | |
| `muted-foreground` | `#67657F` | Secondary text and meta ("Kelas 8", dates) | 5.06:1 on background, 4.83:1 on muted |
| `border` | `#E6E4F5` | Card outline (decorative, not a control boundary) | |
| `input` | `#85839D` | Input, select and checkbox borders | 3.31:1 on background, 3.66:1 on white |
| `success` / `success-soft` | `#15803D` / `#ECFDF3` | Correct or done, always with a check icon and a word | 5.02:1 on white, 4.76:1 on soft, 4.52:1 on background |
| `destructive` / `destructive-soft` | `#C2262B` / `#FDECEC` | Wrong, always with an x icon and a word; gentle, never shaming. Field errors use the same red with a warning icon | 5.10:1 on soft, 5.82:1 on white, 5.25:1 on background |
| `hint` | `#B07800` | Amber accent: hint icon, ring around a found mistake | 3.80:1 on white (UI) |
| `hint-soft` / `hint-foreground` | `#FFF6DB` / `#7A4F00` | Hint box background and its text; "Ini bagian yang salah" label | 6.60:1 on soft, 7.13:1 on white; `hint` icon on soft 3.52:1 (UI) |

On `primary`, secondary text is white at 80% opacity or more (5.48:1). On `primary-soft`, use full white only (80% white drops to 3.96:1). Never put `muted-foreground` on `primary`.

On the header card's stat tiles (`primary-foreground` at 10% over `primary`), labels at white 80% measure 4.68:1 and numbers in full white 6.36:1.

**Subject colors** are a small, defined system (R-29): one color per subject, used only as a small icon chip (white Phosphor icon on the color, 44px circle) on subject tiles and list cards, and a 6px dot in lists, always next to the subject name. Reason: students recognize their subject at a glance in a grid of up to 10. They never color a background, button or text. Tokens are `--subject-<slug>` in `src/index.css`; the `subjects.color` column stores the token name (e.g. `subject-matematika`), never a hex value.

| Subject | Token value | White icon on it |
| --- | --- | --- |
| Matematika | `#1D4ED8` | 6.70:1 |
| Fisika | `#0E7490` | 5.36:1 |
| Kimia | `#7E22CE` | 6.98:1 |
| Biologi | `#4D7C0F` | 4.99:1 |
| Ekonomi | `#C2410C` | 5.18:1 |
| Geografi | `#0F766E` | 5.47:1 |
| Sosiologi | `#BE185D` | 6.04:1 |
| Bahasa Indonesia | `#B91C1C` | 6.47:1 |
| Bahasa Inggris | `#854D0E` | 6.85:1 |
| Informatika | `#334155` | 10.35:1 |

The SMP tiles IPA and IPS borrow the color of one member (IPA = Fisika, IPS = Ekonomi), so the palette stays at 10 colors; their icons are Microscope and MapTrifold.

## Type, shape, elevation, icons

| Decision | Choice | Reason (one line, R-31) |
| --- | --- | --- |
| Typeface | **Poppins** 400/500/600/700, self-hosted Latin subset (`@fontsource/poppins`) | Round geometric letters read friendly for age 12 and not childish for age 18, matching the owner's reference; self-hosted so no third-party request |
| Type scale | Body 16px (never smaller for reading text), meta 14px, chips 12px medium, card title 18px semibold, screen title 22-24px bold, header numbers 20px bold | Worked answers must stay readable on a cheap 360px phone |
| Radius | Cards and sheets 20px; inputs and selects 14px; checkbox 6px (round would read as a radio); buttons, chips and tabs pill; icon buttons circle | Pills mark what you can tap or filter, rectangles hold content: radius carries meaning (R-11) |
| Elevation | Border only on cards. Shadow `shadow-float` only on the floating bottom nav, the floating main button and dialogs | Shadow says "this floats above the content", nothing else (R-12) |
| Icons | **Phosphor** (`@phosphor-icons/react`), regular weight; fill weight for the active bottom-nav item | One set with matching regular and fill weights gives a clear active state, as in the reference (R-04). No emoji in UI |
| Arrow | Only the main forward button carries the white circle arrow ("Mulai latihan", "Soal berikutnya") | The arrow means "go to the next step"; on any other button it is noise (R-08) |
| Theme | Light only for version 1 | Owner's direction is light and `ui-ux-pro-max` marks dark mode "avoid" for this product; one theme keeps every contrast check honest (R-21, R-34). Revisit if students ask |
| Forced dark | `color-scheme: only light` in the page head and `:root` | Phones that force dark colors onto pages broke the checked contrasts |
| Logo | **Logo C** (chosen by the owner, 17 Dec 2026): an open ring that is both the letter C (Cari) and a lens, with an amber dot in the gap for the mistake found. Files in `docs/brand/`; in code use `<LogoMark tone="onPrimary" \| "onLight" />`. Wordmark: **carikes** in lowercase Poppins bold (owner's choice, 17 Dec 2026); the full name "Cari Kesalahannya" sits under it in semibold where there is room (intro, lockups). Lowercase keeps the "c" the same shape as the open ring | It carries the identity motif (the ring) and stays readable at 16px. Dot is `brand-amber` `#F5B400` on indigo and `hint` `#B07800` on light backgrounds |
| People | No photos. Avatars are the nickname's first letter in a circle | No real student photos (privacy) and no invented people (R-18, R-23) |

## Patterns (reference to this app)

| Pattern | Look | Where |
| --- | --- | --- |
| Full-color intro | `primary` top: logo mark, "carikes" wordmark (48px bold), "Cari Kesalahannya", one line on what the app does, a faint ring. A white sheet (20px top radius) overlaps it and holds the sign-in form, so field errors use the normal red on white instead of a weaker red on indigo. The creator credit "Dibuat oleh **alfadev**" sits in the footer, and the whole screen fits 360 x 740 without scrolling | `/masuk`, the first screen every visitor sees. The credit is the owner's request and stays on the first screen |
| Header card | `primary` card: initial avatar + nickname + "SMP · Kelas 8", round icon buttons, a row of 3 real numbers with labels in soft tiles: **Dikerjakan / Ketemu / Akurasi** | Beranda top. Numbers come from the student's own attempts; a new student sees 0, Akurasi shows "-" (read as "belum ada"), plus a one-line nudge, never invented numbers (R-17) |
| Section title | Bold 18-20px, up to 2 lines ("Ayo cari kesalahannya") | Beranda, Mapel |
| Filter tabs | Horizontal scroll; selected = `primary` pill with white text, others `muted` pill; 44px tall; `aria-pressed` buttons in a named group. Counts go in the label when they help ("Draf (4)") | Buku Kesalahan subjects, Admin queue status |
| Filter select | Labelled dropdown (14px label above a 48px select), first choice "Semua"; two side by side when both fit. A status line under the filters says "X dari Y soal", and an empty result offers "Hapus saringan" | Buku Kesalahan bab and jenis kesalahan (after a subject is picked), Admin queue mapel |
| Banner | `primary-soft` card, white title + one line, a Phosphor icon in a soft circle on the right (`primary-foreground` at 15%, white icon on it 4.22:1, UI only) (no stock illustration, R-22). The whole banner is one link | "Foto PR-ku" on Beranda |
| Subject tile | 2-column grid of white cards: subject icon circle, subject name (semibold, may wrap), "{n} bab". A subject with no approved chapter yet is a `muted` card that says "Soal sedang disiapkan." and is not a link (no dead control) | Beranda "Ayo cari kesalahannya"; SMP IPA/IPS is one tile each |
| Choice pills | Radio or checkbox options as 44px pills that wrap; chosen = `primary` with a bold check icon and white text, others white with `input` border. The real input is visually hidden, so keyboard and screen readers work as normal | Onboarding level, grade, electives |
| Field error | Under the field: `destructive` text 14px with a warning-circle icon, linked by `aria-describedby`; the field gets `aria-invalid`. On submit, focus moves to the first wrong field | Masuk, Mulai, every form |
| Progress bar | 8px pill, `primary` fill on `primary` at 20% (5.48:1), always next to the words "{done} dari {total} soal" (the bar is `aria-hidden`) | Chapter cards on Mapel |
| List card | White card, subject icon chip, semibold 18px title, muted subtitle, small chips with real data (kelas, jumlah soal, progres), a caret on the right because the whole card is one link | Chapter cards, mistake-book entries |
| List card, not ready | Same layout on `bg-muted`, no caret, not a link; the chip says "Soal sedang disiapkan". `muted-foreground` on it is 4.83:1 | Chapters with no approved item yet |
| Empty, loading, error | No card: a 48px circle (`primary` at 10% for empty, `destructive-soft` for error) with a Phosphor icon that names the page's job (camera for Foto, magnifier for "not found"), a semibold title, one plain sentence, at most one action. Loading shows a static hourglass icon and "Memuat..." (no spinner: nothing loops) | Every data view; prototype placeholders also say which task builds the page |
| Detail with sheet | `primary` top with back button + centered title, white sheet with 20px top radius overlapping it | Latihan, Foto session, Tangga |
| Segment card | Full-width white card (20px radius, `border`), number in a 28px `muted` circle, 16px text; monospace with kept indentation for code. While looking it is a button. Wrong tap: `destructive-soft` background, x icon + "Bukan ini", one 200ms shake; the card stays tappable so the 3rd wrong tap can happen. Found: amber ring (`hint` border + 4px `hint` ring at 40%) with check icon + "Ketemu!" in `success`. Shown after 3 wrong taps: the same ring with magnifier + "Ini bagian yang salah". Multiple choice reuses these cards ("Pilihan N"): "Betul!" when picked right, check icon + "Ini jawaban yang benar" after 3 wrong picks | Latihan, Tangga, Latih ini (ItemPlayer). The ring is the identity motif: the lens drawn around the mistake |
| Button help | A 44px ghost icon button with a round question mark to the right of the button it explains (filled while open); a tap opens one or two plain sentences in a `muted` box (14px radius, 14.66:1) under both. Only where the effect is not obvious from the label, never on "Periksa jawaban" or "Ketik sendiri" | Photo session: formula, start, re-read, clue, show answer, staircase |
| Guide step | The current step is the only card with a 2px `primary` border: task, formula and clues, answer box, result, then "Butuh bantuan?" with small outline buttons under a divider. Finished steps are plain bordered cards with the answer and a folded formula | Guided photo session |
| Hint box | `hint-soft` card, filled lightbulb in `hint`, title "Petunjuk 1" / "Petunjuk 2" + one sentence in `hint-foreground`; hints stack and sit in an `aria-live` area | ItemPlayer find step |
| Result note | `success-soft` + filled check + "Betul!", or `destructive-soft` + filled x + "Belum tepat" with "Yang benar: ..." in body text; the icon scales in (150ms) | Fix and final steps |
| Option cards | Radio options as full-width cards (20px radius, `input` border, 56px min height) with a 20px circle that fills `primary` with a check when picked; picked card gets `primary` border on `primary` at 10%. Long sentences need full width, so not pills | Fix step "Pilih jawaban" |
| Order cards | Segment-card look with a 6-dot drag handle on the left and two 44px ghost icon buttons (caret up / caret down, named "Naikkan X" / "Turunkan X") on the right; the button at an end is disabled. Press and hold 200ms, then drag (mouse: move 5px); the dragged card gets `shadow-float` and a `primary` border. Each move is announced in a live region ("X dipindah ke posisi N."). After the check the list becomes numbered static cards in the correct order | `order_error` items in ItemPlayer |
| Photo picker | One white card: subject choice pills (only the student's subjects; SMP lists IPA/IPS members one by one), then the focal `primary` "Ambil foto" button (opens the back camera) with an outline "Pilih dari galeri" under it, then the tips as a checklist. After a photo: the preview (20px radius, `muted` behind, contained), "Ganti foto" and "Kirim foto". The 7-day deletion line sits under the card | `/foto` |
| Reading check | Editable list: "Soal" textarea and one labeled input per line ("Langkah 1"), a trash icon button (44px, named "Hapus langkah 1") beside each, "Tambah langkah" outline button, then "Benar, periksa". Code lines use monospace and keep their spaces | `/foto/:sessionId` before checking |
| Unsure notice | `muted` card, filled warning-circle in `primary` (6.70:1) and the sentence in `foreground`. Not red: nothing is wrong, the student should double-check with a teacher | Photo check when the AI is unsure |
| AI label | `muted` chip with plain words: "Dibaca oleh AI", "Diperiksa oleh AI", "Dibuat oleh AI". No icon (sparkle and robot icons are hype, antislop R-04) | Photo session, every stepping stone |
| Report button | Ghost 44px button, flag icon + "Laporkan", in `muted-foreground` (5.61:1 on white), on the right of the AI label. Opens a dialog with an optional note (max 500); after sending it becomes a check + "Terima kasih, laporanmu tercatat." | Next to every AI label |
| Staircase | "Anak tangga N dari M" plus rising blocks (one per step and one for "Soal asli"), `primary` up to the current step with a 4px `primary` 30% ring on it, `primary` 20% ahead; "Mulai" and "Soal asli" under the ends. The blocks are `aria-hidden`; the words carry the meaning. Rising blocks because it is a staircase | `/tangga/:setId` |
| Loading pill | Small `foreground` pill at the top center with a static hourglass + "Memuat..." while a lazy page loads | Any navigation to Latihan (it carries the answer checker) |
| Dashed divider | Dashed `border` line | Between the question and the explanation in the summary |
| Checklist | Filled circle check icon + text | Summary "Yang kamu pelajari", onboarding steps |
| Main forward button | Large pill `primary` button, white circle arrow on the right, fixed above the bottom edge on long screens | Latihan and Tangga only |
| Status button | Small solid pill on the card's bottom-right (`primary` or `primary-soft`), 44px tall | "Latih ini", admin "Periksa" |
| Stats card | White card per subject: subject icon, name, "X% akurasi" on the right (bold number), "N soal dikerjakan", progress bar for the accuracy (`aria-hidden`; the words carry it). A totals line sits above the cards | Profil "Hasil per mapel" |
| Mistake list | Inside a white card: subject name with its color dot, then rows of mistake label + "N kali" (muted) and a "Latih ini" status button whose screen-reader name includes the label. One line says the time window (30 days) | Beranda "Kesalahan yang sering kamu lewatkan" |
| Destructive confirm | A plain section (heading, one sentence on what goes and that it cannot be undone) with a full-width `destructive` button + trash icon (white on red 5.82:1). Students: a dialog asks to type HAPUS (case ignored, phone keyboards capitalize); a wrong word shows a field error on submit instead of a disabled button. Parents: a checkbox "Saya orang tua atau wali..." with the same error-on-submit. Afterwards a `success-soft` note with a filled check says the data is gone | Pengaturan, `/hapus-data`, Masuk after deletion |
| Admin item form | Two tabs: "Isian" and "Pratinjau". Isian groups fields under semibold headings with a bottom border (Tempat soal, Bentuk soal, Isi soal, Bantuan untuk siswa); choice pills for type, check method (its rule shown as the hint) and difficulty; the card editor reuses the Reading check rows; the wrong card is a pill radio; the right order uses Order cards. Pratinjau shows the real ItemPlayer in a dashed frame, restarting whenever the content changes; when rules fail it lists the missing fields with "Lengkapi isian". "Buat draf dengan AI" stays a disabled outline button with the reason under it until T-26. Approving happens here, after the preview | `/admin/soal/baru`, `/admin/soal/:id` |
| Floating bottom nav | Pill-shaped `primary` bar inset from the screen edges, 4 items with icon + label: Beranda, Foto, Buku, Profil. Active = fill icon + white label; others = regular icon + white 80% label | Student pages. Admin uses top tabs |

## Hiasan: coretan teliti

Owner's request (17 Dec 2026): "tambahkan visual menarik yang tidak berlebihan, hanya sebagai penghias". Made with the canvas-design skill: philosophy `docs/brand/coretan-teliti.md`, canvas study `docs/brand/coretan-teliti.png` (a field of ticks and one circled cross). Reason (R-22): the marks a careful reader leaves on a page are what the app teaches, so they decorate without being generic illustration. They complement the ring; they never replace it on the indigo headers.

| Mark | Where | Rule |
| --- | --- | --- |
| Hand-drawn underline (`CoretanUnderline`) | "kesalahannya" in the Beranda heading | `primary` at 40%, under the word, never through it |
| Hand-drawn loop (`CoretanLoop`) | Around the icon of every `EmptyState` (not errors) | `primary` at 30%, 2px |
| Three small ticks (`CoretanCheer`) | End screens: Latihan "selesai", Tangga done, Foto PR done | `primary` at 40%, beside the icon circle |

All marks are `aria-hidden` SVG in `currentColor`, round caps, no motion, never on top of text. Do not add them elsewhere without a written reason here.

## Suara

Owner's request (17 Dec 2026): sounds for moving between pages, correct, wrong and finishing. Files: `public/sounds/*.mp3`, from the uisfx "soft" pack (CC0, "rounded felt, warm and reassuring"), via the real-sfx skill, mono 64 kbps, 31 KB in all. Levels are baked into the files (iOS ignores `audio.volume`): taps quiet, outcomes clearer.

| Cue | File (uisfx soft) | Level | Plays when |
| --- | --- | --- | --- |
| `tap` | select | -30 LUFS | A bottom-nav item that is not the current page |
| `next` | forward | -27 LUFS | The fixed `NextButton` |
| `correct` | success | -23 LUFS | A "Betul!" `ResultNote` appears (also when "Efek suara" is turned on) |
| `wrong` | error | -25 LUFS | A "Belum tepat" `ResultNote` appears |
| `done` | complete | -23 LUFS | An end screen appears (cuts the `next` tap that opened it) |

`src/lib/sound.ts` plays one sound at a time and stays silent when blocked; `<Sound cue>` plays on appear. "Efek suara" in Pengaturan (`carikes.suara` in localStorage) turns all sounds off. Sound never carries meaning alone: every cue sits next to an icon and words.

## Rules

- Mobile-first, 360px minimum; content max-width 480px centered on wider screens over `background`.
- Tap targets at least 44 x 44px with 8px between them; a small-looking chip gets padding to reach 44px. The checkbox looks 24px but an invisible `::after` makes its tap area 44px.
- Pages with the bottom nav reserve its height plus `env(safe-area-inset-bottom)` as bottom padding, so the last item is never hidden.
- Focus: 3px `primary` ring with a 2px `background` offset on every control. Never remove an outline without this replacement.
- Correct, wrong and hint states always pair color with an icon and a word ("Betul!", "Belum tepat", "Petunjuk").
- Every data view has an empty, a loading and an error state, each with one plain sentence and, where useful, one action.
- Motion: correct = check icon scales in (150ms); wrong = one gentle 200ms shake of the tapped card; sheets slide in (250ms). New content (a guide step, hint, result, "?" explanation, and cards on Beranda and Mapel when they scroll into view) slides up 12px and fades in once over 250ms with `<Reveal>`, built on `motion/mini` (owner's request, 24 Dec 2026). Reason: it shows where something new appeared. Nothing loops. Everything stops under `prefers-reduced-motion`.
- Decorative rings are `aria-hidden` CSS shapes, not images.
- Copy: specific verbs on buttons ("Mulai latihan", "Periksa jawaban", "Soal berikutnya"), never generic ones like "Mulai Sekarang" or "Pelajari lebih lanjut". No em dashes, no emoji, no hype words ("canggih", "revolusioner", "AI Powered").
- Before delivering any UI task, run the antislop Delivery Gate (`.claude/skills/antislop/SKILL.md`) and report it.
