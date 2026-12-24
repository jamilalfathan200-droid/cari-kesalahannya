# Uji foto sungguhan (T-32)

Catatan 15 foto PR sungguhan yang diuji dengan **Foto PR** di app live. Isi satu baris per foto. Jangan tulis nama siswa.

Kolom:
- **Bacaan**: hasil bacaan AI dibanding tulisan di kertas. `benar` = tanpa edit, `sedikit` = 1–2 kata atau angka dibetulkan, `banyak` = harus diketik ulang.
- **Kesalahan**: apakah AI menemukan kesalahan yang memang ada. `tepat`, `meleset` (menunjuk bagian yang benar), `terlewat` (ada salah tapi tidak ditemukan), atau `tidak ada` (PR memang benar dan AI bilang benar).
- **Petunjuk**: `aman` = petunjuk 1 tidak membocorkan jawaban akhir, `bocor` = jawabannya langsung terlihat.

| No | Mapel | Jenis (hitungan / kalimat / kode-esai) | Bacaan | Kesalahan | Petunjuk | Catatan |
| -- | ----- | -------------------------------------- | ------ | --------- | -------- | ------- |
| 1 | | hitungan | benar | | aman | 24 Des 2026; pemilik menjawab "aman", mapel dan ketepatan kesalahan tidak disebut |
| 2  |       | hitungan                               |        |           |          |         |
| 3  |       | hitungan                               |        |           |          |         |
| 4  |       | hitungan                               |        |           |          |         |
| 5  |       | hitungan                               |        |           |          |         |
| 6  |       | kalimat                                |        |           |          |         |
| 7  |       | kalimat                                |        |           |          |         |
| 8  |       | kalimat                                |        |           |          |         |
| 9  |       | kalimat                                |        |           |          |         |
| 10 |       | kalimat                                |        |           |          |         |
| 11 |       | kode-esai                              |        |           |          |         |
| 12 |       | kode-esai                              |        |           |          |         |
| 13 |       | kode-esai                              |        |           |          |         |
| 14 |       | kode-esai                              |        |           |          |         |
| 15 |       | kode-esai                              |        |           |          |         |

## Ringkasan

Pemilik menghentikan uji ini pada 24 Des 2026 setelah 1 foto. Angka di bawah sengaja kosong karena belum diukur.

- Bacaan benar atau sedikit diedit: \_\_ dari 15
- Kesalahan ditemukan dengan tepat: \_\_ dari \_\_ PR yang memang ada salahnya
- Petunjuk bocor: \_\_ kali
- Tujuan PRD bagian 2: minimal 80% bacaan benar atau sedikit diedit (12 dari 15).

## Masalah yang dilaporkan

(diisi Claude Code dari laporan pemilik)

1. **2026-12-19, Matematika (eksponen):** membaca foto dan memeriksa terasa sangat lama; soal tertulis dengan LaTeX (`$$2^{x+3} = 32$$`) sehingga sulit dibetulkan di HP. Perbaikan (c067a15): mode berpikir Gemini dimatikan untuk membaca foto dan dibatasi untuk memeriksa; prompt membaca meminta rumus teks biasa (`2^(x+3) = 32`). Perlu diuji ulang dengan foto baru.
