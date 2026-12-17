# Design guide

Visual reference chosen by the owner (17 Dec 2026): a mobile job-app concept in strong indigo, with white rounded cards, pill chips, and a floating pill bottom nav. Copy only the **style** (colors, shapes, spacing, type). Not its content, images or layout pixel for pixel. The reference image is not stored in the repo (third-party work).

## Tokens

| Token | Value | Use |
| --- | --- | --- |
| `primary` | `#3B2FE3` | Headers, primary buttons, active chips, bottom nav, selected tab |
| `primary-foreground` | `#FFFFFF` | Text/icons on primary |
| `primary-soft` | `#7B72F0` | Secondary chips, banners, decorative circles (also as primary at 30% opacity) |
| `surface` | `#FFFFFF` | Cards, sheets |
| `background` | `#F3F2FE` | Page background (very light lavender) |
| `muted` | `#EEEDF7` | Unselected tab/chip background, input background |
| `text` | `#1B1A2E` | Headings, body |
| `text-muted` | `#8C8AA3` | Secondary text, meta (dates, "Kelas 8") |
| `border` | `#E6E4F5` | Card outline |
| `success` | `#16A34A` | Correct (always with a check icon) |
| `error` | `#E5484D` on `#FDECEC` | Wrong (always with an x icon), soft, never shaming |
| `hint` | `#F5B400` on `#FFF6DB` | Hint boxes |

Subject colors stay as **small** accents only (icon chip, thin left bar on chapter cards). Large areas are always `primary` or white.

Font: **Poppins** (self-hosted via `@fontsource/poppins`, weights 400/500/600/700; no Google Fonts request). Headings 600-700, body 400, chips 500 at 12px.

Radius: cards and sheets 20px (`rounded-[20px]`), buttons and chips full pill (`rounded-full`), inputs 14px. Shadow: soft lavender `0 8px 24px rgb(59 47 227 / 0.12)` on floating elements only.

## Patterns (reference → this app)

| Pattern | Look | Where in this app |
| --- | --- | --- |
| Full-color splash | Whole screen `primary`, large white title, decorative semi-transparent circles in corners, bottom "Mulai" text + white circle arrow button | `/masuk` intro |
| Header stats card | `primary` card, avatar + name + subtitle, round icon buttons on the right, centered pill label, row of 4 numbers with small labels | Beranda top: nickname, "SMP · Kelas 8", label "Latihanku", stats Dikerjakan / Benar / Diperbaiki / Runtunan hari |
| Section title | Bold 18px, 2 lines allowed ("Ayo cari kesalahannya") | Beranda, Mapel |
| Search + action | Rounded input with search icon, square primary icon button next to it | Optional; Buku Kesalahan filter |
| Filter tabs | Horizontal scroll; selected = `primary` pill with white text, others `muted` pill | Mapel tabs on Beranda, Buku Kesalahan filters, Admin queue |
| Promo banner | `primary-soft` rounded card, white title + small subtitle, illustration on the right | "Foto PR-ku" banner on Beranda |
| List card | White card, icon on left, bold title, muted subtitle, row of small pill chips, meta row at bottom | Chapter cards (chips: kelas, jumlah soal, progres), mistake-book entries |
| Detail with sheet | `primary` top with back arrow + centered title + action icon, white rounded sheet overlapping it, icon centered on top | Latihan item screen, Foto PR session, Tangga |
| Dashed divider | Dashed line between summary and body | Item summary vs explanation |
| Checklist | Circular filled check icons with text | Summary "Yang kamu pelajari", onboarding steps |
| Floating CTA | Large pill `primary` button with white circle arrow on the right, floating above content | "Mulai latihan", "Periksa", "Soal berikutnya" |
| Status button | Small solid pill on card bottom-right (`primary` or `primary-soft`) | "Latih ini", admin Approve |
| Floating bottom nav | Pill-shaped `primary` bar with margin from screen edges, 4 icons with labels, active item = white icon + white label, others 60% white | Beranda, Foto, Buku, Profil (admin uses top tabs instead) |

## Rules

- Mobile-first, 360px minimum; content max-width 480px centered on larger screens, page background `background`.
- Tap targets >= 44px even when chips look small (pad the hit area).
- Contrast AA: never put `text-muted` on `primary`; use white at >= 80% opacity there.
- Decorative circles are `aria-hidden` CSS shapes, not images.
- Illustrations: simple, friendly, no real student photos. Until real art exists, use an icon in a soft circle.
