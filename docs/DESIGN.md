# Design guide

Source of direction: the owner's visual reference (17 Dec 2026), a mobile job-app concept in strong indigo with white rounded cards, pill chips and a floating pill bottom nav. Copy only its **style** (colors, shapes, spacing, type), never its content, photos or layout pixel for pixel (antislop R-30). The reference image is not stored in the repo (third-party work).

**Restyled on 24 Dec 2026 (T-45)** at the owner's request, with three reference videos: "tidak boring", an opening animation from the logo, smooth swiping, buttons that react, a busier design that fits the subject, newer colors and a newer font. The direction is **tinta, stabilo, pulpen merah**: ink, highlighter and red pen on squared math-book paper, the things on a student's desk. Philosophy in `docs/brand/stabilo.md` (canvas-design skill), study in `docs/brand/stabilo.png`. From the videos we took the ideas (a light that draws the logo, a picture header with a white sheet over it, side-swiping cards, numbers that count up), not their look.

Checked with the two design skills in `.claude/skills/`:
- `ui-ux-pro-max` (design-system search for "education learning app students mobile") confirmed an indigo primary for education apps, asked for darker secondary text and warned against dark mode for this product. Its other picks were **not** adopted: Claymorphism (the owner chose flat color blocks) and Baloo 2 / Comic Neue (too childish for SMA students aged 15-18).
- `antislop` (mode: during) sets the rules below: written reasons, contrast checks, honest placeholders, Delivery Gate.

## Design Read and dials

> Reading this as: a mobile learning app for Indonesian students aged 12-18, in a flat ink, highlighter and red-pen style, dial **ENERGY 3 / RHYTHM 3 / MOTION 3**.

| Dial | Value | Meaning here |
| --- | --- | --- |
| ENERGY | 3 | Front doors (opening, Masuk, Beranda) are loud: ink headers with the desk scene, full-color tiles. Questions and answers stay on one calm light color so reading is easy |
| RHYTHM | 3 | Ink header, swipe row, color tiles, colored boxes: each block of Beranda has its own shape |
| MOTION | 3 | See "Gerak". Every movement happens once and ends; only the busy dots loop |
| SOUND | 2 | Every button and link clicks softly, outcomes sound clearer (see "Suara"); off with one switch in Pengaturan |

**Identity motif: the ring.** A thick ring is a magnifying-glass lens: "cari kesalahannya" means "find the mistake". It appears as the ring on ink headers, as the ring drawn around a mistake once the student finds it, in the logo, and as the lens the opening screen passes through. Use it in those places, not as random decoration.

**Color roles.** `ink` fills headers, the bottom nav and the opening. `primary` is what can be pressed. `marker` (highlighter) marks where you are or what matters: active nav item, the name under the logo, the avatar. `pen` (red pen) is a small dot or loop: the logo dot, the circled mistake, one swipe card; never text on white. `hint` (amber) stays for hints and the ring around a found mistake only.

**Box colors (T-73, owner's request: no plain white boxes).** The color says what the box is about: `marker` = today's target, `card-coral` = summaries and mistakes, the subject's own light color = one subject, `card` (soft blue) = everything else, `muted` = not ready yet. White is left for what the student fills in or picks, so it stands out inside a box.

**Focal point:** every screen has one. Beranda: the header card. Latihan: the question sheet. Foto: the camera button. Everything else defers to it.

## Tokens

All text pairs checked with `.claude/skills/antislop-human/contrast-check.py` (WCAG AA: 4.5:1 normal text, 3:1 large text and UI boundaries).

| Token | Value | Use | Checked contrast |
| --- | --- | --- | --- |
| `primary` | `#2B45FF` | Buttons, links, chosen chip, focus ring | white on it 6.18:1; on background 5.52:1, on muted 5.15:1 |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary | |
| `primary-edge` | `#1A2CB8` | The lower edge of a primary button (decorative) | |
| `edge` | `#A9B6DF` | The lower edge of an outline button (decorative) | |
| `ink` / `ink-foreground` | `#0E1238` / `#FFFFFF` | Headers, bottom nav, opening screen | 18.07:1; white 80% on it 11.75:1, on its stat tiles 9.38:1 |
| `marker` / `marker-foreground` | `#D6FF3D` / `#0E1238` | Highlighter: active nav item, name under the logo, avatar, swipe card | 15.68:1 |
| `pen` / `pen-foreground` | `#FF5C4D` / `#0E1238` | Red pen: logo dot, circled mistake, swipe card | 5.93:1; pen on white 3.05:1 (UI only, never text) |
| `background` | `#E6F5F1` | Page and sheet background: white with a little mint (T-73) | text on it 16:1 |
| `card` | `#D2E0FF` | Boxes: soft blue, the family of "Foto PR" and of what can be pressed | text 13.63:1, `muted-foreground` 6.27:1, `primary` 4.66:1 |
| `card-coral` | `#FFD3CC` | Boxes about summaries and mistakes, the family of the red pen | text 13.29:1, `muted-foreground` 6.11:1, `primary` 4.54:1 |
| `bg-subject` | subject color at 24% on white (`--tint`) | Boxes that belong to one subject | `muted-foreground` at least 5.4:1 |
| `field` | `#FFFFFF` | Only inputs, choice pills, outline buttons, small chips and the speech bubble. Never a whole box | |
| `muted` | `#CFE5DE` | Unselected tab, box that is not ready yet, formula box | text on it 13.7:1, primary on it 4.7:1 |
| `foreground` | `#0E1238` | Headings, body | 18.07:1 on white |
| `muted-foreground` | `#474C6E` | Secondary text and meta ("Kelas 8", dates) | 7.4:1 on background, 6.3:1 on muted, 8.31:1 on white, 7.21:1 on marker |
| `border` | `ink` at 12% | Card outline (decorative, not a control boundary) | |
| `input` | `#666C90` | Input, select and checkbox borders | 4.5:1 on background, 5.11:1 on white, 3.85:1 on card |
| `success` / `success-soft` | `#0D6530` / `#ECFDF3` | Correct or done, always with a check icon and a word | 5.71:1 on white, 5.42:1 on soft, 5.10:1 on background |
| `destructive` / `destructive-soft` | `#AD1C22` / `#FDECEC` | Wrong, always with an x icon and a word; gentle, never shaming. Field errors use the same red with a warning icon | 5.10:1 on soft, 5.82:1 on white, 5.20:1 on background |
| `hint` | `#B07800` | Amber accent: hint icon, ring around a found mistake | 3.80:1 on white (UI) |
| `hint-soft` / `hint-foreground` | `#FFF6DB` / `#7A4F00` | Hint box background and its text; "Ini bagian yang salah" label | 6.60:1 on soft, 7.13:1 on white; `hint` icon on soft 3.52:1 (UI) |

On `ink` and `primary`, secondary text is white at 80% opacity or more. Never put `muted-foreground` on either.

**Subject colors** are a small, defined system (R-29): one color per subject, used as the full background of its Beranda tile (white text), as an icon chip (white Phosphor icon, 44px circle) on list cards, and as a 6px dot in lists, always next to the subject name. They never color a button or text. Reason: students recognize their subject at a glance in a grid of up to 11. White on the newest one, `--subject-matematika-lanjut` `#4338ca`, is 7.9:1. Tokens are `--subject-<slug>` in `src/index.css`; the `subjects.color` column stores the token name (e.g. `subject-matematika`), never a hex value.

| Subject | Token value | White text on it |
| --- | --- | --- |
| Matematika | `#2563EB` | 5.17:1 |
| Fisika | `#0B7A94` | 4.97:1 |
| Kimia | `#8B2FE0` | 5.86:1 |
| Biologi | `#3F7D14` | 5.05:1 |
| Ekonomi | `#C8430A` | 4.93:1 |
| Geografi | `#0F766E` | 5.47:1 |
| Sosiologi | `#C81E6B` | 5.45:1 |
| Bahasa Indonesia | `#C81E1E` | 5.74:1 |
| Bahasa Inggris | `#8F5200` | 6.22:1 |
| Informatika | `#3B4A63` | 8.95:1 |

The SMP tiles IPA and IPS borrow the color of one member (IPA = Fisika, IPS = Ekonomi), so the palette stays at 10 colors; their icons are Microscope and MapTrifold.

## Type, shape, elevation, icons

| Decision | Choice | Reason (one line, R-31) |
| --- | --- | --- |
| Typeface | **Plus Jakarta Sans** (`font-sans`, text and controls) and **Bricolage Grotesque** (`font-display`: `h1`, `h2`, wordmark, tile names, big numbers), variable, self-hosted (`@fontsource-variable/*`, about 69 KB Latin for both) | Owner asked for a newer, better font (24 Dec 2026). Jakarta Sans is open and easy to read small, was drawn for an Indonesian city, and gives the clean modern look; Bricolage has slightly cut, hand-made corners that suit the desk theme. Ligatures are **off** on `body`: Jakarta Sans turns the x in "2x" into a times sign, which changes the math |
| Type scale | Body 16px (never smaller for reading text), meta 14px, chips 12px medium, card title 18px semibold, screen title 22-24px bold, header numbers 20px bold | Worked answers must stay readable on a cheap 360px phone |
| Radius | Cards and sheets 20px; inputs and selects 14px; checkbox 6px (round would read as a radio); buttons, chips and tabs pill; icon buttons circle | Pills mark what you can tap or filter, rectangles hold content: radius carries meaning (R-11) |
| Elevation | Border only on cards. Filled and outline buttons have a 4px solid lower edge that goes down when pressed. Shadow `shadow-float` only on the floating bottom nav, the floating main button and dialogs | The edge says "press me"; the shadow says "this floats above the content", nothing else (R-12) |
| Icons | **Phosphor** (`@phosphor-icons/react`), regular weight; fill weight for the active bottom-nav item | One set with matching regular and fill weights gives a clear active state, as in the reference (R-04). No emoji in UI |
| Arrow | Only the main forward button carries the white circle arrow ("Mulai latihan", "Soal berikutnya") | The arrow means "go to the next step"; on any other button it is noise (R-08) |
| Theme | Light only for version 1 | Owner's direction is light and `ui-ux-pro-max` marks dark mode "avoid" for this product; one theme keeps every contrast check honest (R-21, R-34). Revisit if students ask |
| Forced dark | `color-scheme: only light` in the page head and `:root` | Phones that force dark colors onto pages broke the checked contrasts |
| Logo | **Logo C** (chosen by the owner, 17 Dec 2026): an open ring that is both the letter C (Cari) and a lens, with a red-pen dot in the gap for the mistake found. Files in `docs/brand/`; in code use `<LogoMark tone="onPrimary" \| "onLight" />`. Wordmark: **carikes** in lowercase Bricolage Grotesque extrabold (Poppins until 24 Dec 2026) (owner's choice, 17 Dec 2026); the full name "Cari Kesalahannya" sits under it in semibold where there is room (intro, lockups). Lowercase keeps the "c" the same shape as the open ring | It carries the identity motif (the ring) and stays readable at 16px. Dot is `pen` `#FF5C4D` everywhere; on light backgrounds the ring is `primary` |
| People | No photos. Avatars are the nickname's first letter in a circle | No real student photos (privacy) and no invented people (R-18, R-23) |

## Patterns (reference to this app)

| Pattern | Look | Where |
| --- | --- | --- |
| Full-color intro | `ink` top on squared paper (`bg-kotak`): logo mark, wordmark, "Cari Kesalahannya" on a highlighter stroke, one line on what the app does, the desk scene on the right. A sheet in the page color (28px top radius) slides up over it and holds the sign-in form, so field errors use the normal red on white. The creator credit "Dibuat oleh **alfadev**" sits in the footer, and the whole screen fits 360 x 740 without scrolling | `/masuk`, the first screen every visitor sees. The credit is the owner's request and stays on the first screen |
| Opening screen | `Splash`: `ink` on squared paper; a highlighter light draws the logo ring, the red dot lands, the letters of "carikes" stand up, "Cari Kesalahannya" on a highlighter stroke, then one sentence that names every feature. After 4 s the page opens through the ring. A tap or key skips it. `aria-hidden`; Masuk repeats the words as real text | `/` and `/masuk`, once per visit. Not on deep links: someone who came for one question should not wait |
| Desk scene | `DeskScene`: a flat SVG of a worksheet with one line marked and circled and the next one right, an atom, a flask, a pencil. `aria-hidden` | Masuk header, Beranda header. Reason (R-22): it shows what the app does, not generic decoration |
| Header card | Full-width `ink` header on squared paper: `marker` avatar with the initial, nickname + "SMP · Kelas 8", a 44px `marker` "?" button with "Panduan" under it, settings button, "Ada langkah yang salah. Ketemu?" beside the desk scene, and 3 real numbers in soft tiles that count up once: **Dikerjakan / Ketemu / Akurasi** | Beranda top. Numbers come from the student's own attempts; a new student sees 0, Akurasi shows "-" (read as "belum ada"), plus a one-line nudge, never invented numbers (R-17) |
| Section title | Bold 18-20px, up to 2 lines ("Ayo cari kesalahannya") | Beranda, Mapel |
| Filter tabs | Horizontal scroll; selected = `primary` pill with white text, others `muted` pill; 44px tall; `aria-pressed` buttons in a named group. Counts go in the label when they help ("Draf (4)") | Buku Kesalahan subjects, Admin queue status |
| Filter select | Labelled dropdown (14px label above a 48px select), first choice "Semua"; two side by side when both fit. A status line under the filters says "X dari Y soal", and an empty result offers "Hapus saringan" | Buku Kesalahan bab and jenis kesalahan (after a subject is picked), Admin queue mapel |
| Swipe cards | A row of large cards (78% wide, so the next one peeks in) that snaps while swiping; cards tilt a little as they enter or leave. `primary`, `marker` and `pen` with a title, one line and a big filled Phosphor glyph that always moves away from the text color, so text over it stays readable. Each card is one link; the list also scrolls with the keyboard | Beranda: "Foto PR-ku", "Simulasi Ujian" (`ink`, glyph in `primary`), "Ulangi yang salah", "Lihat hasilmu" |
| New badge | Dialog on `ink`: 96px `marker` circle with the badge icon, name and goal, a `background` box with the letter C wearing the new item, "Pakaikan sekarang" (`marker`) and "Nanti saja" | After practice, Beranda |
| Clothes tile | 2-column grid, a small letter C wearing only that item. Open = `card` button, worn = `primary` border and check "Dipakai". Locked = `muted`, faded picture, lock, goal and progress | `/dandani` |
| Feature card | `<details>` box (`card`, or `card-coral` for summaries): icon in a white circle, name, one sentence; open it shows "Cara pakai" (numbered), "Hasilnya" and a small button to the feature | Panduan |
| Today card | `marker` box (20px radius) under the swipe cards: "Target hari ini", a filled flame with "N hari beruntun" (only from 1 day), the letter C with its white speech bubble, five 44px circles (dashed with a number; done = `ink` with a `marker` check, slightly tilted), "N dari 5 soal" and the link "Dandani si C". Under a divider: "Ulangan Pintar" with the number due and a small `primary` button, or when the next one comes | Beranda |
| The letter C | The logo as a character: the ring is the body, the gap the mouth, the red dot stays; two eyes, `ink` arms and legs, no name. It is one 112px button "Sapa si C". The bubble keeps the height of its longest line. Lines come from `src/lib/mascot.ts` and use only the student's real numbers. `Character` draws it everywhere, in the student's own clothes (`src/lib/wardrobe.ts`: 8 items, one per badge, one per place on the body; only `ink`, `pen`, `field`). In the player it is 64px beside a white bubble with one line about the last answer (`coach.ts`) | Beranda, player, `/dandani` |
| Badge tile | 2-column grid. Earned = `card` box, icon on a `marker` circle, check + "Didapat" in `success`. Not yet = `muted` card, icon on a white circle, progress in words. No comparison with others | Profil "Lencana Detektif" |
| Fold row | `details` in a bordered 20px card, 48px summary row, a caret on the right that turns when open | Simulasi Ujian: chapters per grade, question list, explanations |
| Exam timer | Pill with a clock icon and `tabular-nums`, `muted`; under 5 minutes `destructive-soft` with `destructive` text, announced once | `/ujian` |
| Summary page | Tabs "Rangkuman" and "Kartu hafalan". The explanation first: one heading per part, short paragraphs, terms in semibold with their meaning. Then "Ringkasnya" as a list, formulas as `muted` boxes (14px name, 18px formula), numbered example steps, a `destructive-soft` box "Awas, sering salah" with a warning triangle, then the line that says AI helped and no teacher checked it | `/materi/:chapterId` |
| Flashcard | Bordered 20px card, min height 256px, front centered at 20px semibold; two card edges below it while more are waiting. A tap or "Lihat jawaban" turns it over; the back is `card-coral`. Then a swipe right (tag "Hafal") or left (tag "Belum") answers, and so do "Belum hafal" (outline) and "Sudah hafal" (primary) side by side | `/materi/:chapterId` |
| Tutor talk | Student lines right, `primary` with white text; tutor lines left, `muted`, with `AiBadge` and Laporkan under each. Field with a visible label above, 48px round send button. Example questions as 20px outline cards before the first message | `/tanya/:chapterId` |
| Page picker | Three outline buttons: camera, gallery, file. Chosen pages as numbered thumbnails with a 44px remove button. A PDF with more pages asks "dari halaman" and "sampai halaman" in number fields. At most 10 pages; the count is always shown | `/halaman` |
| Self-made questions | Under the summary: 5, 10 or 15 as choice chips and "Buat soal". One bordered 20px card per question with option cards and its own "Periksa"; two tries, then the answer and why | `/halaman` |
| Subject tile | 2-column grid of tiles in the full subject color with a big darker glyph, subject name (`font-display`, may wrap), "{n} bab" in white. A subject with no approved chapter yet is a `muted` card that says "Soal sedang disiapkan." and is not a link (no dead control) | Beranda "Ayo cari kesalahannya"; SMP IPA/IPS is one tile each |
| Choice pills | Radio or checkbox options as 44px pills that wrap; chosen = `primary` with a bold check icon and white text, others `field` with `input` border. The real input is visually hidden, so keyboard and screen readers work as normal | Onboarding level, grade, electives |
| Field error | Under the field: `destructive` text 14px with a warning-circle icon, linked by `aria-describedby`; the field gets `aria-invalid`. On submit, focus moves to the first wrong field | Masuk, Mulai, every form |
| Progress bar | 8px pill, `primary` fill on `primary` at 20% (5.48:1), always next to the words "{done} dari {total} soal" (the bar is `aria-hidden`) | Chapter cards on Mapel |
| List card | Box in the subject color, subject icon chip, semibold 18px title, muted subtitle, small chips with real data (kelas, jumlah soal, progres), a caret on the right because the whole card is one link | Chapter cards, mistake-book entries |
| List card, not ready | Same layout on `bg-muted`, no caret, not a link; the chip says "Soal sedang disiapkan". `muted-foreground` on it is 4.83:1 | Chapters with no approved item yet |
| Empty, loading, error | No card: a 48px circle (`primary` at 10% for empty, `destructive-soft` for error) with a Phosphor icon that names the page's job (camera for Foto, magnifier for "not found"), a semibold title, one plain sentence, at most one action. Loading shows a static hourglass icon and "Memuat..." (no spinner: nothing loops) | Every data view; prototype placeholders also say which task builds the page |
| Detail with sheet | `ink` top on squared paper with a `primary` ring, back button + centered title, sheet in the page color with 20px top radius overlapping it | Latihan, Foto session, Tangga |
| Segment card | Full-width `card` box (20px radius, `border`), number in a 28px white circle, 16px text; monospace with kept indentation for code. While looking it is a button. Wrong tap: `destructive-soft` background, x icon + "Bukan ini", one 200ms shake; the card stays tappable so the 3rd wrong tap can happen. Found: amber ring (`hint` border + 4px `hint` ring at 40%) with check icon + "Ketemu!" in `success`. Shown after 3 wrong taps: the same ring with magnifier + "Ini bagian yang salah". Multiple choice reuses these cards ("Pilihan N"): "Betul!" when picked right, check icon + "Ini jawaban yang benar" after 3 wrong picks | Latihan, Tangga, Latih ini (ItemPlayer). The ring is the identity motif: the lens drawn around the mistake |
| Button help | A 44px ghost icon button with a round question mark to the right of the button it explains (filled while open); a tap opens one or two plain sentences in a `muted` box (14px radius, 14.66:1) under both. Only where the effect is not obvious from the label, never on "Periksa jawaban" or "Ketik sendiri" | Photo session: formula, start, re-read, clue, show answer, staircase |
| Guide step | The current step is the only card with a 2px `primary` border: task, formula and clues, answer box, result, then the tutor's amber box "Dari jawabanmu" (its question in semibold), then "Butuh bantuan?" with small outline buttons under a divider. Finished steps are plain bordered cards with the answer and a folded formula | Guided photo session |
| Hint box | `hint-soft` card, filled lightbulb in `hint`, title "Petunjuk 1" / "Petunjuk 2" + one sentence in `hint-foreground`; hints stack and sit in an `aria-live` area | ItemPlayer find step |
| Result note | `success-soft` + filled check + "Betul!", or `destructive-soft` + filled x + "Belum tepat" with "Yang benar: ..." in body text; the icon scales in (150ms) | Fix and final steps |
| Option cards | Radio options as full-width cards (20px radius, `input` border, 56px min height) with a 20px circle that fills `primary` with a check when picked; picked card gets `primary` border on `primary` at 10%. Long sentences need full width, so not pills | Fix step "Pilih jawaban", every question in Simulasi Ujian |
| Order cards | Segment-card look with a 6-dot drag handle on the left and two 44px ghost icon buttons (caret up / caret down, named "Naikkan X" / "Turunkan X") on the right; the button at an end is disabled. Press and hold 200ms, then drag (mouse: move 5px); the dragged card gets `shadow-float` and a `primary` border. Each move is announced in a live region ("X dipindah ke posisi N."). After the check the list becomes numbered static cards in the correct order | `order_error` items in ItemPlayer |
| Photo picker | One `card` box: subject choice pills (only the student's subjects; SMP lists IPA/IPS members one by one), then the focal `primary` "Ambil foto" button (opens the back camera) with an outline "Pilih dari galeri" under it, then the tips as a checklist. After a photo: the preview (20px radius, `muted` behind, contained), "Ganti foto" and "Kirim foto". The 7-day deletion line sits under the card | `/foto` |
| Reading check | Editable list: "Soal" textarea and one labeled input per line ("Langkah 1"), a trash icon button (44px, named "Hapus langkah 1") beside each, "Tambah langkah" outline button, then "Benar, periksa". Code lines use monospace and keep their spaces | `/foto/:sessionId` before checking |
| Unsure notice | `muted` card, filled warning-circle in `primary` (6.70:1) and the sentence in `foreground`. Not red: nothing is wrong, the student should double-check with a teacher | Photo check when the AI is unsure |
| AI label | White chip with plain words: "Dibaca oleh AI", "Diperiksa oleh AI", "Dibuat oleh AI". No icon (sparkle and robot icons are hype, antislop R-04) | Photo session, every stepping stone |
| Report button | Ghost 44px button, flag icon + "Laporkan", in `muted-foreground` (5.61:1 on white), on the right of the AI label. Opens a dialog with an optional note (max 500); after sending it becomes a check + "Terima kasih, laporanmu tercatat." | Next to every AI label |
| Staircase | "Anak tangga N dari M" plus rising blocks (one per step and one for "Soal asli"), `primary` up to the current step with a 4px `primary` 30% ring on it, `primary` 20% ahead; "Mulai" and "Soal asli" under the ends. The blocks are `aria-hidden`; the words carry the meaning. Rising blocks because it is a staircase | `/tangga/:setId` |
| Loading pill | Small `foreground` pill at the top center with a static hourglass + "Memuat..." while a lazy page loads | Any navigation to Latihan (it carries the answer checker) |
| Dashed divider | Dashed `border` line | Between the question and the explanation in the summary |
| Checklist | Filled circle check icon + text | Summary "Yang kamu pelajari", onboarding steps |
| Main forward button | Large pill `primary` button, white circle arrow on the right, fixed above the bottom edge on long screens | Latihan and Tangga only |
| Status button | Small solid pill on the card's bottom-right (`primary`), 44px tall | "Latih ini", admin "Periksa" |
| Stats card | Box in the subject color per subject: subject icon, name, "X% akurasi" on the right (bold number), "N soal dikerjakan", progress bar for the accuracy (`aria-hidden`; the words carry it). A totals line sits above the cards | Profil "Hasil per mapel" |
| Mistake list | Inside a `card-coral` box: subject name with its color dot, then rows of mistake label + "N kali" (muted) and a "Latih ini" status button whose screen-reader name includes the label. One line says the time window (30 days) | Beranda "Kesalahan yang sering kamu lewatkan" |
| Destructive confirm | A plain section (heading, one sentence on what goes and that it cannot be undone) with a full-width `destructive` button + trash icon (white on red 5.82:1). Students: a dialog asks to type HAPUS (case ignored, phone keyboards capitalize); a wrong word shows a field error on submit instead of a disabled button. Parents: a checkbox "Saya orang tua atau wali..." with the same error-on-submit. Afterwards a `success-soft` note with a filled check says the data is gone | Pengaturan, `/hapus-data`, Masuk after deletion |
| Admin item form | Two tabs: "Isian" and "Pratinjau". Isian groups fields under semibold headings with a bottom border (Tempat soal, Bentuk soal, Isi soal, Bantuan untuk siswa); choice pills for type, check method (its rule shown as the hint) and difficulty; the card editor reuses the Reading check rows; the wrong card is a pill radio; the right order uses Order cards. Pratinjau shows the real ItemPlayer in a dashed frame, restarting whenever the content changes; when rules fail it lists the missing fields with "Lengkapi isian". "Buat draf dengan AI" stays a disabled outline button with the reason under it until T-26. Approving happens here, after the preview | `/admin/soal/baru`, `/admin/soal/:id` |
| Floating bottom nav | Pill-shaped `ink` bar inset from the screen edges, 4 items with icon + label: Beranda, Foto, Buku, Profil. The active icon is filled, in `ink` on a `marker` pill that slides to the new item; others = regular icon + white 80% label. A sideways swipe on the page moves to the next or previous item; it ignores the 24px screen edges (phone back gesture), fields and rows that scroll sideways | Student pages. Admin uses top tabs |

## Hiasan: coretan teliti

Owner's request (17 Dec 2026): "tambahkan visual menarik yang tidak berlebihan, hanya sebagai penghias". Made with the canvas-design skill: philosophy `docs/brand/coretan-teliti.md`, canvas study `docs/brand/coretan-teliti.png` (a field of ticks and one circled cross). Reason (R-22): the marks a careful reader leaves on a page are what the app teaches, so they decorate without being generic illustration. They complement the ring; they never replace it on the ink headers.

| Mark | Where | Rule |
| --- | --- | --- |
| Hand-drawn underline (`CoretanUnderline`) | "kesalahannya" in the Beranda heading | `primary` at 40%, under the word, never through it |
| Hand-drawn loop (`CoretanLoop`) | Around the icon of every `EmptyState` (not errors) | `primary` at 30%, 2px |
| Three small ticks (`CoretanCheer`) | End screens: Latihan "selesai", Tangga done, Foto PR done | `primary` at 40%, beside the icon circle |

All marks are `aria-hidden` SVG in `currentColor`, round caps, no motion, never on top of text. Do not add them elsewhere without a written reason here.

## Gerak

Owner's request (24 Dec 2026). All one-shot, 150 to 450 ms except the opening; only the busy dots loop; `prefers-reduced-motion` removes all of it.

| Movement | How | Reason |
| --- | --- | --- |
| The letter C | `Mascot` on the Target card. Each line it says plays one gesture of about 1.5 s: wave, point down, cheer (jump) or think; the mouth moves and the eyes blink once. The eyes follow the finger. Lines change by themselves every 5 s, once through the list, then stop; a tap gives the next line. With reduced motion only a tap changes the line | Owner's request (T-73): someone who invites the student to start |
| The letter C in the player | One gesture per answer: cheer when right, think after a miss, point to a hint. No sound of its own | The student feels accompanied, the note beside it says the same in words |
| Daily target | The done circles land as stamps one after the other, once the card is in view | Shows what today's work added |
| Flashcard | Turns over in 500 ms; follows the finger sideways, then flies off to the side of the answer | Works like a paper card |
| New badge | The badge lands as a stamp with scraps and the `done` sound, once per badge | Marks a rare moment |
| Opening screen | CSS keyframes in `src/index.css`, `Splash.tsx` | Introduces the name and what the app is for |
| Page change | View Transitions: forward slides left, back slides right, tabs follow their order (`src/lib/slide.ts`). Browsers without it change at once | Shows where you are going |
| Buttons | The lower edge sinks 3px while pressed; cards shrink to 97% | Answers the finger at once |
| Busy button | `<Dots>`: three dots bounce after the label, inside the button, which stays at full color until the work is done | Owner's request (T-55): shows that it is still working |
| Cards arriving | `<Reveal>` on Sal; how it works and its traps are in `.claude/skills/sal-animasi/SKILL.md` | Shows where something new appeared |
| Swipe cards | CSS view timeline tilt, where the browser supports it | Shows the row can move |
| Header numbers | `CountUp`, once | Draws the eye to the student's own progress |
| Photo question finished | `Celebration`: full screen on ink. The student's own sheet slides in, a red-pen tick lands on each step, then a marker stamp with scraps. Tapping the sheet leaves a sticker (max 24). About 2 seconds, once, only when the question was finished just now and the student found the last answer; not when the AI is unsure. Buttons: "Kembali ke Foto PR", "Ke Beranda", "Lihat pengerjaanku" | Owner's request (T-48): the end should feel like a reward and answer to the finger |
| "Betul!" | `Burst`: a few scraps in the four main colors fly out once (`motion/mini`) | A small celebration for the main moment |
| Wrong tap | One gentle 200ms shake | Feedback without shaming |

## Suara

Only the owner's own files, plus `hello` (owner's requests, 24 Dec 2026: use my mouse click, remove the old sounds, no sound in the opening). Files: `src/assets/sounds/*.mp3`, mono 96 kbps, about 60 KB in all, **imported** in `src/lib/sound.ts` so the build puts a hash in the name; with a fixed name in `public/` phones kept playing the old file. The silence at the start of each original is cut, and levels are baked in (iOS ignores `audio.volume`): `correct` and `done` about -28 LUFS since the owner found them too loud (T-48), `back` -24.

| Cue | From | Plays when |
| --- | --- | --- |
| `press` | "click sound effect" (mouse click) | Any button, link, card, choice or filter is pressed |
| `back` | "discoed leave" | The back button, any control whose name starts with "Kembali", and every link to Beranda |
| `correct` | "duolingo correct" | A step answered right: the mistake is found, the fix is right, a guide step or a staircase step is right (also when "Efek suara" is turned on) |
| `hello` | Made for this app: two soft wooden notes going up (T-73) | The letter C is tapped, and once per visit when it first greets (phones allow it only after the first touch) |
| `done` | "correct answer buzzer right" | The last answer of a question is right, a photo question is finished, a chapter or staircase ends |

Silent on purpose: the opening screen, page slides and swipes, typing, scrolling, text fields, the current nav item, a wrong answer (only the click of the button; the red note says the rest) and an answer opened with "Lihat jawaban". Do not add a sound that the owner did not ask for.

The licence of the four owner's files is not known; "duolingo correct" and "discoed leave" sound like other companies' brand sounds. Replace them before a wide launch.

`soundOnPress` listens once for the whole app and picks the cue (`cueFor`). One sound at a time: a result cuts the click that caused it. "Efek suara" in Pengaturan (`carikes.suara` in localStorage) turns all sounds off. Sound never carries meaning alone: every cue sits next to an icon and words.

## Rules

- Mobile-first, 360px minimum; content max-width 480px centered on wider screens over `background`.
- Tap targets at least 44 x 44px with 8px between them; a small-looking chip gets padding to reach 44px. The checkbox looks 24px but an invisible `::after` makes its tap area 44px.
- Pages with the bottom nav reserve its height plus `env(safe-area-inset-bottom)` as bottom padding, so the last item is never hidden.
- Focus: 3px `primary` ring with a 2px `background` offset on every control. Never remove an outline without this replacement.
- Correct, wrong and hint states always pair color with an icon and a word ("Betul!", "Belum tepat", "Petunjuk").
- Every data view has an empty, a loading and an error state, each with one plain sentence and, where useful, one action.
- Motion: only what "Gerak" lists. Never hide content behind an animation that might not run.
- Decorative rings are `aria-hidden` CSS shapes, not images.
- Copy: specific verbs on buttons ("Mulai latihan", "Periksa jawaban", "Soal berikutnya"), never generic ones like "Mulai Sekarang" or "Pelajari lebih lanjut". No em dashes, no emoji, no hype words ("canggih", "revolusioner", "AI Powered").
- Before delivering any UI task, run the antislop Delivery Gate (`.claude/skills/antislop/SKILL.md`) and report it.
