# PRD: carikes (Cari Kesalahannya)

Versi dokumen: 1.2 · 17 Desember 2026 · Pembuat: alfadev · Sumber: rencana fitur @emong + jawaban "ikut saran semua"

## 1. Ringkasan

**carikes** (nama lengkap: Cari Kesalahannya) adalah web app belajar untuk HP, bagi siswa SMP dan SMA (kelas 7–12) sesuai Kurikulum Merdeka. Aplikasi menampilkan pembahasan soal yang sengaja diberi satu kesalahan. Siswa mencari bagian yang salah, memperbaikinya, lalu menyelesaikan soal. Kalau keliru, siswa mendapat petunjuk bertahap, bukan langsung jawabannya. Siswa juga bisa memotret PR-nya sendiri, lalu AI menemukan kesalahan pertama dan menuntunnya. Versi pertama mencakup 11 mapel dan ditujukan untuk siswa yang belajar sendiri.

## 2. Masalah & tujuan

**Masalah**
- Siswa terbiasa menghafal cara, tapi tidak terlatih memeriksa pekerjaannya sendiri. Kesalahan yang sama terus terulang.
- Kalau minta bantuan AI biasa, siswa langsung dapat jawaban, jadi tidak ikut berpikir.

**Tujuan terukur untuk uji coba (8 minggu setelah mulai dibangun, 10–20 siswa)**
- Setiap siswa uji coba menyelesaikan minimal 10 soal per minggu.
- Minimal 60% soal bank selesai tanpa membuka petunjuk ketiga.
- Minimal 80% hasil bacaan foto disetujui siswa tanpa diedit atau hanya dengan sedikit edit.
- Biaya AI Rp 0 (paket gratis, T-52); tidak pernah di atas Rp 300.000 per bulan.
- Bank soal berisi minimal 20 soal yang sudah disetujui di **setiap bab** (309 bab, SMP dan SMA). Keputusan pemilik 24 Des 2026, menggantikan target lama 5 soal per mapel per jenjang.

## 3. Pengguna & peran

| Peran | Kebutuhan | Boleh melakukan |
| --- | --- | --- |
| Siswa SMP (kelas 7–9, umur ±12–15) | Latihan mandiri, bantuan PR | Mengatur profilnya, latihan, foto PR, melihat riwayat dan profil kesalahan sendiri, menghapus datanya |
| Siswa SMA (kelas 10–12, umur ±15–18) | Sama seperti SMP, ditambah mapel pilihan | Sama seperti siswa SMP. Kelas 11–12 hanya melihat mapel wajib dan mapel pilihannya |
| Admin (Anda + 1–2 guru) | Mengisi dan menjaga mutu soal | Membuat, mengedit, menyetujui, dan menolak soal; membuat draf soal dengan AI; membaca laporan kesalahan AI. Tidak bisa melihat foto siswa |
| Orang tua (tanpa akun) | Bisa meminta data anaknya dihapus | Membaca halaman Privasi, menghapus data lewat Pengaturan di akun anak atau lewat email kontak |

## 4. Alur utama

**Siswa, pertama kali**
1. Buka app → halaman Masuk → masuk lewat link email atau akun Google.
2. Isi data awal: nama panggilan, jenjang, kelas. Kelas 11–12 memilih mapel pilihannya.
3. Centang "Aku sudah 18 tahun atau diizinkan orang tua/waliku memakai carikes, dan aku mengikuti aturan pakainya."
4. Masuk ke Beranda.

**Siswa, latihan dari bank soal**
1. Beranda → pilih mapel. Untuk SMP, IPA dan IPS tampil sebagai satu kotak yang berisi bab dari beberapa disiplin.
2. Pilih bab → soal tampil dari mudah ke sulit.
3. Ketuk bagian yang salah, atau susun urutan, atau pilih jawaban.
4. Salah ketuk → petunjuk 1 → petunjuk 2 → bagian yang salah ditandai dan dijelaskan.
5. Benar → perbaiki bagian itu: pilih dari 3 pilihan atau ketik sendiri.
6. Kalau soal punya jawaban akhir, siswa mengisinya.
7. Ringkasan: nama jenis kesalahan, aturannya, dan pembahasan → soal berikutnya.
8. Kalau salah ketuk 3 kali, muncul tawaran "Naik tangga pelan-pelan" (soal batu loncatan).

**Siswa, foto PR**
1. Beranda → "Foto PR-ku" → pilih mapel → pilih "Periksa jawabanku" (foto soal dan jawaban) atau "Bimbing aku mengerjakan" (foto soalnya saja, lihat alur berikutnya).
2. AI menuliskan ulang isi foto di papan soal → siswa memeriksa: "Soal sudah benar", "Ketik sendiri" (membetulkan sendiri), atau "Baca ulang lebih teliti" (AI membaca foto lagi dengan lebih teliti, paling banyak 2 kali) → "Benar, periksa".
3. AI menemukan bagian pertama yang salah. Kalau semua benar, app memberi selamat.
4. Petunjuk 1 (menunjuk bagian) → siswa mencoba → petunjuk 2 (pertanyaan pancingan) → petunjuk 3 (aturan dengan contoh lain).
5. Siswa mengetik perbaikan → AI memeriksa.
6. Kalau masih belum paham atau salah 2 kali setelah petunjuk 3 → soal batu loncatan → kembali ke soal awal.

**Siswa, foto soal untuk dibimbing (F-20)**
1. Foto soalnya saja → papan soal dengan tombol "Soal sudah benar", "Ketik sendiri", "Baca ulang lebih teliti".
2. Siswa memilih "Paparkan rumus soalnya" (rumus dan rencana pengerjaan tampil dulu) atau "Langsung mulai".
3. AI memberi tugas langkah 1, misalnya "Cari dulu nilai 2^5." Siswa mengetik hasilnya.
4. Kalau belum bisa: "Rumus langkah ini". Benar → tugas langkah berikutnya. Begitu seterusnya sampai jawaban akhir.
5. Setiap jawaban salah dibaca AI: ia menunjuk bagian yang perlu dilihat lagi di jawaban siswa itu, lalu memberi satu pertanyaan kecil (T-50). Kalau langkahnya masih terlalu sulit, "Pecah jadi lebih kecil" membaginya menjadi 1 sampai 3 tugas yang lebih mudah, lalu siswa kembali ke langkah itu.
6. Setelah sekali salah, siswa boleh memilih "Minta petunjuk" (2 petunjuk per langkah) atau "Lihat jawaban". Khusus langkah terakhir, karena isinya jawaban akhir, jawabannya baru bisa dibuka setelah rumusnya dibuka dan 3 kali mencoba.

**Siswa, latihan kelemahan**
1. Beranda → kartu "Kesalahan yang sering kamu lewatkan" → "Latih ini" → 5 soal dengan jenis kesalahan itu.

**Admin**
1. Masuk → menu Admin → Antrean soal (status draf).
2. Buka soal → lihat pratinjau seperti yang dilihat siswa → Setujui / Edit / Tolak.
3. "Buat draf dengan AI": pilih mapel, bab, jenis soal, jumlah → draf masuk antrean.
4. Laporan AI: baca laporan siswa, perbaiki atau tolak soal terkait.

**Orang tua**
1. Tidak menerima email dari carikes (T-72).
2. Menghapus data anak: Pengaturan di akun anak → "Hapus semua dataku", atau minta lewat email kontak di halaman Privasi. Link hapus di email lama tetap berlaku.

## 5. Fitur

| ID | Fitur | Deskripsi | Prioritas |
| --- | --- | --- | --- |
| F-01 | Akun & login | Masuk lewat link email atau Google | MVP |
| F-02 | Data awal & izin | Nama panggilan, jenjang, kelas, mapel pilihan (11–12), centang izin | MVP |
| F-03 | Pilih mapel & bab | Mapel sesuai jenjang/kelas/pilihan; IPA dan IPS digabung untuk SMP; semua bab Kurikulum Merdeka di kelas itu tampil (daftar di `docs/BAB.md`), bab tanpa soal tampil redup | MVP |
| F-04 | Latihan bank soal | 5 jenis soal (langkah salah, kalimat salah, urutan salah, kode salah, pilihan ganda), 4 cara cek otomatis, petunjuk bertingkat, mudah ke sulit | MVP |
| F-05 | Foto PR + tutor AI | Foto → AI menulis ulang → siswa konfirmasi → AI cari kesalahan pertama → 3 petunjuk → siswa memperbaiki | MVP |
| F-06 | Soal batu loncatan | AI membuat 2–4 soal lebih mudah (boleh dari materi kelas sebelumnya) yang mengantar kembali ke soal awal | MVP |
| F-07 | Profil kesalahan + "Latih ini" | 3 jenis kesalahan tersering per mapel (30 hari terakhir) dan latihan 5 soal untuk tiap jenis | MVP |
| F-08 | Riwayat & buku kesalahan | Total dan akurasi per mapel; semua soal yang pernah salah beserta pembahasannya, bisa disaring | MVP |
| F-09 | Halaman admin | Antrean persetujuan, form soal dengan pratinjau, draf soal dengan AI, daftar laporan AI | MVP |
| F-10 | Pengaman | Batas bulanan AI, tombol lapor kesalahan AI, foto terhapus otomatis setelah 7 hari, "Hapus semua dataku", halaman aturan pakai dan privasi | MVP |
| F-20 | Bimbingan langkah demi langkah | Foto soal saja → AI memberi tugas per langkah, rumus bisa dibuka per langkah atau di awal, siswa mengerjakan sendiri sampai selesai | MVP |
| F-19 | Efek suara, animasi & hiasan | Animasi pembuka dari logo, geser halaman yang halus, tombol yang bereaksi saat ditekan. Suara lembut di setiap tombol, dan suara khusus untuk jawaban benar/salah dan bab selesai; bisa dimatikan di Pengaturan. Hiasan coretan tangan yang tidak menutupi teks | MVP |
| F-11 | Rangkum materi | Foto atau unggah materi (sampai 10 halaman, gambar atau PDF) → AI menulis rangkuman lengkap per bagian dan rumusnya. Setelah itu siswa bisa membuat 5, 10, atau 15 soal dari materi itu | MVP |
| F-22 | Tanya tutor AI | Siswa bertanya tentang satu bab; AI menjelaskan dan memberi langkah awal, bukan jawaban akhir | MVP |
| F-23 | Rangkuman & soal dari link YouTube | - | v2 |
| F-12 | Ulangan Pintar | Soal bank yang pernah salah muncul lagi setelah 1, 3, 7, dan 14 hari, paling banyak 10 sekali duduk | MVP |
| F-14 | Target harian & lencana "Detektif" | Target 5 soal per hari sebagai 5 bulatan yang dicap, karakter huruf C yang mengajak belajar, hitungan hari beruntun, 8 lencana di Profil. Tiap lencana membuka satu barang untuk mendandani si C. Tanpa poin, level, atau papan peringkat | MVP |
| F-15 | Simulasi Ujian | Pilih mapel, bab, dan 10/20/30 soal; ada batas waktu, nilai, bab yang masih lemah, dan pembahasan | MVP |
| F-21 | Rangkuman Bab & kartu hafalan | Penjelasan lengkap tiap bab dengan bahasa santai, rumus, satu contoh soal, dan kesalahan yang sering terjadi, lalu 15 sampai 30 kartu hafalan | MVP |
| F-13 | Mode kelas untuk guru & kuis kelas | - | v2 |
| F-24 | Panduan fitur | Tombol bulat "Panduan" di Beranda membuka penjelasan singkat semua fitur: gunanya, cara pakai, dan hasilnya | MVP |
| F-16 | Upload file video sendiri | - | Nanti |
| F-17 | Mode offline & aplikasi Android | - | Nanti |
| F-18 | Jenjang SD & SMK, Sejarah (urutan & sebab-akibat) | - | Nanti |

**Mapel versi pertama:** Matematika, Fisika, Kimia, Biologi, Ekonomi (termasuk akuntansi), Geografi, Sosiologi (SMA saja), Bahasa Indonesia, Bahasa Inggris, Informatika. Di SMP, Fisika/Kimia/Biologi tampil sebagai **IPA** dan Ekonomi/Geografi sebagai **IPS**.
**Tidak dimasukkan:** Seni Budaya, PJOK, Pendidikan Agama, PPKn, Sejarah.

## 6. Kriteria diterima

**F-01 Akun & login**
- Bisa masuk dengan link dari email dan dengan akun Google.
- Bisa keluar, lalu masuk lagi dan riwayat tetap ada.
- Tidak bisa membuka halaman apa pun selain Masuk, Privasi, dan Hapus Data tanpa login.

**F-02 Data awal & izin**
- Bisa memilih jenjang SMP (kelas 7–9) atau SMA (kelas 10–12).
- Siswa kelas 11–12 wajib memilih minimal 1 mapel pilihan.
- Tidak bisa lanjut tanpa mencentang izin.
- Tidak menanyakan nomor HP, alamat, nama sekolah, atau email orang tua.

**F-03 Pilih mapel & bab**
- Siswa SMP melihat 6 kotak: Matematika, IPA, IPS, Bahasa Indonesia, Bahasa Inggris, Informatika.
- Siswa SMA kelas 10 melihat 10 mapel (semua kecuali Matematika Tingkat Lanjut, yang baru mulai di kelas 11).
- Siswa SMA kelas 11 dengan pilihan Fisika dan Ekonomi hanya melihat Matematika, Bahasa Indonesia, Bahasa Inggris, Fisika, dan Ekonomi.
- Setiap mapel menampilkan semua bab di kelas siswa, urut sesuai nomor bab di buku siswa ("Bab 1", "Bab 2", ...). Untuk IPA dan IPS SMP, setiap bab diberi label bidang (Fisika, Kimia, Biologi, Ekonomi, Geografi).
- Bab tanpa soal yang disetujui tetap tampil, redup, tidak bisa dibuka, dengan tulisan "Soal sedang disiapkan".
- Kotak mapel di Beranda menampilkan jumlah bab dan jumlah bab yang siap dilatih, misalnya "6 bab · 1 siap dilatih".
- Setiap bab yang punya soal menampilkan progres, misalnya "3 dari 8 soal".

**F-04 Latihan bank soal**
- Si C menanggapi jawaban siswa: melompat saat benar, berpikir saat keliru, menunjuk saat ada petunjuk. Kalimatnya tidak pernah memuat jawaban.
- Kelima jenis soal bisa dimainkan sampai selesai di layar 360px.
- Kartu urutan bisa diseret dengan jari di HP.
- Untuk soal yang jawabannya 8, "13 - 5", "13−5", dan "8" semuanya diterima.
- "72 km/jam", "72 km/h", dan "20 m/s" dianggap sama.
- "2,5" dibaca sebagai 2.5, dan "100.000" dibaca sebagai seratus ribu.
- "Ke Pasar" dan "ke  pasar" diterima untuk jawaban "ke pasar".
- Salah ketuk pertama → petunjuk 1, kedua → petunjuk 2, ketiga → jawaban ditandai dan dijelaskan, serta tawaran soal batu loncatan.
- Soal draf tidak pernah tampil ke siswa.
- Setiap soal yang selesai tersimpan di riwayat.

**F-05 Foto PR + tutor AI**
- Foto "2x + 5 = 13, 2x = 18, x = 9" → langkah 1 ditandai sebagai "lupa ganti tanda", dan angka 4 tidak muncul sebelum siswa mencoba.
- "She go to school every day" → kata "go" ditandai dengan petunjuk tentang subject-verb agreement.
- Foto kode dengan `range(1, 10)` untuk mencetak 0–9 → baris itu ditandai.
- Jawaban biologi dengan urutan pencernaan tertukar → bagian yang tertukar ditandai.
- Siswa selalu bisa membetulkan hasil bacaan sebelum diperiksa: "Ketik sendiri" membuka kotak isian soal, "Baca ulang lebih teliti" meminta AI membaca foto lagi (boleh berkali-kali).
- Rumus di papan soal tampil rapi (pangkat, pecahan, akar), bukan kode seperti `$` atau `\frac`.
- Bacaan pertama selesai dalam kira-kira 10 detik dengan sinyal biasa.
- Kalau AI ragu (keyakinan < 0,7) atau hitungannya berbeda dengan hitungan komputer, muncul "Aku kurang yakin dengan pemeriksaan ini. Coba tanya gurumu juga."
- Foto bukan pekerjaan sekolah ditolak dengan sopan.
- Siswa boleh memfoto dan membahas soal sebanyak yang ia mau: tidak ada batas harian (permintaan pemilik, T-48). Hanya batas bulanan seluruh app yang bisa menghentikan AI, dengan pesan "Fitur AI sedang istirahat."
- Pemeriksaan berjalan sejak siswa mencocokkan hasil bacaan, jadi menekan "Benar, periksa" tidak perlu menunggu lama (T-48).
- Setelah soal beres, muncul layar perayaan penuh dengan tombol "Kembali ke Foto PR" dan "Ke Beranda" (T-48).
- Kunci API AI tidak pernah muncul di browser.

**F-20 Bimbingan langkah demi langkah**
- Foto "2^(x+3) = 32" → tugas langkah 1 seperti "Ubah 32 menjadi bilangan berpangkat 2", bukan jawaban x = 2.
- "Paparkan rumus soalnya" menampilkan rumus dan rencana; "Langsung mulai" langsung memberi tugas langkah 1.
- "Rumus langkah ini" hanya membuka rumus langkah itu, bukan jawabannya.
- Jawaban langkah yang salah dibalas "Belum tepat" tanpa menyebut jawaban benar. Setelah sekali salah muncul dua pilihan: "Minta petunjuk" (petunjuk tidak menyebut jawabannya) dan "Lihat jawaban". Jawaban langkah terakhir baru bisa dibuka setelah rumusnya dibuka dan 3 kali mencoba.
- Jawaban yang setara dianggap benar (misalnya 2^5 dan 32).
- Jawaban salah yang berbeda mendapat arahan yang berbeda, tanpa menyebut jawabannya. Jawaban siswa langsung dinilai; arahannya menyusul (T-50).
- "Pecah jadi lebih kecil" memunculkan Langkah 2a, 2b, lalu kembali ke Langkah 2. Tugas kecil yang memuat jawaban langkah itu dibuang. Kalau tugas kecil tidak bisa dibuat, rumus dan semua petunjuk langkah itu langsung dibuka (T-56). Satu langkah hanya bisa dipecah sekali (T-50).
- Setelah langkah benar, muncul satu kalimat alasan kenapa langkah itu dilakukan (T-50).
- Setelah langkah terakhir benar, app memberi selamat dan menampilkan jawaban akhir.
- Bisa meminta petunjuk begitu rumus langkahnya dibuka, atau setelah sekali salah (T-42)
- Bisa mengetuk tombol bulat "?" di samping tombol penting untuk membaca penjelasan tombol itu dengan bahasa mudah (T-42)
- Langkah disiapkan sejak siswa memeriksa tulisan soal, jadi memulai tidak perlu menunggu lama (T-42)

**F-06 Soal batu loncatan**
- Untuk 2x + 5 = 13: anak tangga pertama berupa cerita sehari-hari tanpa huruf x, dan yang terakhir mirip soal asli (misalnya 3x + 4 = 19).
- Untuk "She go": anak tangga melatih he/she/it + kata kerja berakhiran -s.
- Setelah anak tangga terakhir, siswa selalu kembali ke soal awal.
- Setiap anak tangga berlabel "Dibuat oleh AI" dan bisa dilaporkan.
- Tidak ada batas harian (T-48).

**F-07 Profil kesalahan**
- Setelah 3 kesalahan konversi satuan di Fisika, "Lupa konversi satuan" berada di urutan teratas kartu Fisika.
- "Latih ini" memberi sampai 5 soal yang disetujui dengan jenis kesalahan itu. Kalau soalnya belum ada, muncul pesan yang jelas.
- Siswa baru melihat keadaan kosong yang ramah, bukan kartu rusak.

**F-08 Riwayat & buku kesalahan**
- Halaman Profil menampilkan total soal dan akurasi per mapel.
- Buku kesalahan memuat soal yang salah dari bank, foto, dan batu loncatan, dan bisa disaring per mapel, bab, dan jenis kesalahan.
- Siswa tidak bisa melihat data siswa lain.

**F-09 Halaman admin**
- Bukan admin tidak bisa membuka halaman admin, baik lewat menu maupun dengan mengetik alamatnya.
- Admin bisa membuat soal untuk kelima jenis soal dan melihat pratinjaunya.
- Draf dari AI tersimpan sebagai draf dan tidak tampil sebelum disetujui.
- Pengecualian satu kali (keputusan pemilik, 24 Des 2026): 85 draf awal dan 5.357 soal tambahan (T-49) disetujui sekaligus atas perintah pemilik, setelah diperiksa oleh Claude Code dan tes otomatis. Belum diperiksa guru. Admin tetap bisa mengubah atau menolak soal mana pun.
- Admin bisa menyaring soal per status, mapel, dan bab.
- Admin melihat semua laporan kesalahan AI.

**F-10 Pengaman**
- Admin membuat sepasang kunci cadangan di aplikasi. Kunci rahasianya tidak dikirim ke mana pun.
- Foto lebih dari 7 hari terhapus otomatis. Teks hasil bacaan tetap ada.
- "Hapus semua dataku" menghapus akun, riwayat, sesi foto, dan foto.
- Link hapus di email lama ke orang tua melakukan hal yang sama setelah dikonfirmasi.
- Kalau jatah AI harian atau batas bulanan habis, fitur AI berhenti dengan pesan yang ramah. Latihan bank soal tetap jalan.
- Halaman privasi bisa dibuka tanpa login.

**F-19 Efek suara, animasi & hiasan**
- Animasi pembuka tampil sekali tiap kunjungan di halaman depan, sekitar 3 detik, dan bisa dilewati dengan satu ketukan.
- Menggeser layar ke samping berpindah antara Beranda, Foto, Buku, dan Profil.
- HP dengan setelan "kurangi gerakan" melihat semua isi tanpa animasi.
- Setiap tombol, kartu, dan pilihan berbunyi klik mouse. Tombol kembali, langkah yang benar, dan jawaban terakhir yang benar punya suara sendiri. Animasi pembuka, geser layar, dan jawaban salah tidak bersuara. Tidak ada suara saat mengetik atau menggulir.
- Satu suara pada satu waktu; suara "selesai" atau jawaban memotong suara tombol sebelumnya.
- "Efek suara" di Pengaturan mematikan semua suara di HP itu. Bawaan: menyala.
- Hiasan coretan (garis bawah, lingkaran, centang) tidak pernah menutupi teks dan tidak bergerak.

**F-12 Ulangan Pintar**
- Soal bank yang dijawab salah muncul lagi besoknya. Kalau benar, jaraknya menjadi 3, 7, lalu 14 hari. Setelah benar di jarak 14 hari, soal itu selesai. Kalau salah lagi, mulai dari 1 hari.
- Beranda menulis berapa soal yang perlu diulang hari ini. Kalau tidak ada, tertulis kapan ulangan berikutnya.
- Satu kali ulangan paling banyak 10 soal. Soal yang sudah ditarik admin tidak ikut.

**F-14 Target harian & lencana**
- Karakter C di kartu Target menyapa siswa, bergerak sesuai kalimatnya, dan mengganti kalimat saat diketuk. Angkanya diambil dari latihan siswa sendiri. Bunyinya ikut sakelar "Efek suara".
- Beranda menampilkan 5 bulatan target (satu dicap untuk tiap soal yang selesai hari ini), tulisan jumlahnya, dan jumlah hari beruntun.
- Hari beruntun tidak putus selama siswa belajar kemarin atau hari ini.
- Lencana yang belum didapat menampilkan kemajuannya ("11 dari 25"). Tidak ada perbandingan dengan siswa lain.
- Lencana yang baru didapat dirayakan sekali, setelah latihan selesai atau saat membuka Beranda, tidak di tengah soal. Di HP yang baru dipakai, lencana lama tidak dirayakan ulang.
- "Dandani si C": tiap lencana membuka satu barang (topi, kacamata, tas, dan lainnya). Barang yang masih terkunci menampilkan syarat dan kemajuannya. Pilihan tersimpan di HP itu, tidak dikirim ke server, dan ikut terhapus oleh "Hapus semua dataku".
- Barang yang dipakai terlihat di Beranda dan saat latihan.

**F-15 Simulasi Ujian**
- Siswa bisa menambah bab dari kelas sebelumnya di jenjang yang sama. Waktunya 1,5 menit per soal.
- Tidak ada petunjuk. Jawaban bisa diubah sampai dikumpulkan. Saat waktu habis, jawaban terkumpul sendiri.
- Memuat ulang halaman tidak menghapus jawaban dan tidak menambah waktu.
- Hasil: nilai 0 sampai 100, bab yang perlu dilatih (di bawah 70% benar), dan pembahasan semua soal. Soal yang dijawab masuk riwayat; yang kosong tidak.

**F-21 Rangkuman Bab & kartu hafalan**
- Semua 309 bab punya penjelasan lengkap: paling sedikit 4 bagian dan 250 kata, dengan bahasa santai, contoh sehari-hari, lalu "Ringkasnya". Setiap rangkuman menulis bahwa isinya dibuat dengan bantuan AI dan belum diperiksa guru.
- Setiap bab punya 15 sampai 30 kartu yang berbeda (target 20, tergantung banyaknya hafalan di bab itu), diambil dari istilah, rumus, dan pertanyaan di rangkumannya. Siswa mencoba mengingat dulu, baru mengetuk kartu (atau "Lihat jawaban") sampai kartunya berbalik.
- Setelah terbalik, geser ke kanan berarti hafal dan ke kiri belum. Tombol "Sudah hafal" dan "Belum hafal" melakukan hal yang sama.
- Kartu yang "Belum hafal" muncul lagi di akhir. Hasil kartu tidak disimpan.

**F-11 Rangkum materi**
- Siswa memotret, memilih dari galeri, atau mengunggah file (gambar atau PDF), paling banyak 10 halaman sekali rangkum. Hasilnya penjelasan lengkap per bagian dan rumusnya, ditandai "Dibuat oleh AI" dan ada tombol lapor.
- Foto yang bukan halaman materi, atau hanya berisi soal PR, ditolak dengan arahan ke Foto PR.
- Dari PDF, siswa memilih rentang halaman. PDF dibuka di HP; hanya gambar halaman yang dipilih yang dikirim. File lain (misalnya Word) dan PDF berkata sandi ditolak dengan penjelasan.
- Halaman yang gagal dibaca ditandai dan bisa dicoba lagi tanpa mengulang halaman lain.
- Setelah rangkuman jadi, siswa memilih 5, 10, atau 15 soal lalu "Buat soal". "Buat soal lain" memberi soal yang berbeda. Tiap soal punya dua kesempatan, baru menampilkan jawaban dan alasannya.
- Foto dan hasilnya tidak disimpan di server. Rangkuman terakhir hanya tinggal di tab browser sampai ditutup.

**F-22 Tanya tutor AI**
- Dari halaman Rangkuman, siswa bertanya tentang bab itu dan mendapat penjelasan beserta pertanyaan pancingan.
- Balasan yang memuat jawaban akhir soal dibuang oleh server sebelum sampai ke layar, kecuali siswa sudah menulis jawaban itu sendiri.
- Percakapan tidak disimpan. Kalau dilaporkan, pertanyaan dan jawaban AI yang dilaporkan ikut terkirim, dan siswa diberi tahu.

**F-24 Panduan fitur**
- Tombol bulat "?" dengan tulisan "Panduan" ada di kanan atas Beranda.
- Setiap fitur untuk siswa ada di panduan, dengan gunanya, cara pakai, hasilnya, dan tombol ke fiturnya kalau bisa dibuka langsung.
- Nama tombol di panduan sama dengan yang tertulis di layar.

## 7. Halaman/layar

| Halaman | Isi utama |
| --- | --- |
| Masuk | Logo dan nama "carikes" dengan nama lengkap "Cari Kesalahannya" di bawahnya, tombol Google, kolom email untuk link masuk, link Privasi, tulisan "Dibuat oleh alfadev" di bagian bawah |
| Data awal | Nama panggilan, jenjang, kelas, mapel pilihan (11–12), centang izin |
| Beranda | Sapaan, target hari ini dan Ulangan Pintar, kotak mapel berwarna, tombol "Foto PR-ku", "Rangkum materi", dan "Simulasi Ujian", kartu "Kesalahan yang sering kamu lewatkan" |
| Panduan | Semua fitur dalam 4 kelompok; ketuk satu fitur untuk membuka cara pakai dan hasilnya |
| Dandani si C | Si C dengan barang yang dipakai, lalu 8 barang beserta lencana yang membukanya |
| Rangkuman | Tab "Rangkuman" dan "Kartu hafalan" untuk satu bab, tombol ke latihan bab itu |
| Rangkum materi | Pilih mapel, foto atau unggah sampai 10 halaman, lalu rangkuman per bagian, rumus, dan pilihan membuat soal |
| Tanya tutor | Percakapan tentang satu bab, contoh pertanyaan, kolom tulis, tombol lapor |
| Ulangan Pintar | Soal yang jatuh tempo hari ini, tampil seperti Latihan |
| Simulasi Ujian | Pilihan mapel, bab, jumlah soal; lalu soal dengan sisa waktu; lalu hasil dan pembahasan |
| Mapel | Daftar bab untuk kelas siswa, dengan progres dan tautan "Baca rangkuman". Untuk IPA/IPS SMP, bab diberi label disiplin |
| Latihan | Satu soal per layar, petunjuk, perbaikan, jawaban akhir, ringkasan |
| Latih ini | Latihan 5 soal untuk satu jenis kesalahan |
| Foto PR | Pilih mapel, pilih "Periksa jawabanku" atau "Bimbing aku mengerjakan", kamera/unggah, papan soal (benar / ketik sendiri / baca ulang), alur petunjuk atau tugas per langkah, tombol lapor |
| Tangga (batu loncatan) | Bar anak tangga, soal per anak tangga, kembali ke soal awal |
| Buku kesalahan | Daftar soal yang salah beserta saringan |
| Profil | Nama, jenjang, kelas, total dan akurasi per mapel, Lencana Detektif, link Pengaturan |
| Pengaturan | Ubah nama/kelas/mapel pilihan, keluar, "Hapus semua dataku" |
| Privasi | Data yang disimpan, alasannya, lamanya, hak orang tua (UU PDP) |
| Hapus data (dari link di email lama) | Konfirmasi lalu hapus |
| Admin: Antrean | Daftar soal draf dengan saringan, tombol Setujui/Edit/Tolak |
| Admin: Form soal | Isian soal per jenis + pratinjau langsung + "Buat draf dengan AI" |
| Admin: Laporan AI | Daftar laporan siswa |

## 8. Data

- **Siswa**: nama panggilan, jenjang, kelas, mapel pilihan, waktu persetujuan, peran (siswa/admin).
- **Mapel**: nama, jenjang tempat diajarkan, grup SMP (IPA/IPS), mapel pilihan atau wajib di kelas 11–12, warna, ikon.
- **Bab**: mapel, kelas, judul, urutan.
- **Jenis kesalahan**: per mapel, misalnya "Lupa konversi satuan", beserta aturan singkatnya.
- **Soal**: bab, jenis soal, cara cek, tingkat kesulitan, isi, bagian yang salah, jawaban benar, pilihan, petunjuk, pembahasan, status (draf/disetujui/ditolak), pembuat (manusia/AI).
- **Percobaan**: siapa, soal apa, dari mana (bank/foto/batu loncatan), benar atau salah, jenis kesalahan.
- **Sesi foto**: jenis (periksa/bimbing), foto (dihapus setelah 7 hari), hasil bacaan, hasil AI (termasuk rencana langkah untuk bimbingan), tingkat petunjuk, langkah yang sudah dikerjakan.
- **Set batu loncatan**: anak tangga dari AI dan posisi siswa sekarang.
- **Pemakaian AI**: siapa, fungsi apa, kapan. Dipakai untuk batas bulanan.
- **Laporan AI**: dari siapa, tentang apa, catatan, dan tulisan AI yang dilaporkan (hanya untuk F-11 dan F-22).

## 9. Di luar cakupan versi pertama

- Rangkuman dan soal dari video (v2).
- Mode kelas guru (v2). Poin, level, dan papan peringkat umum tidak akan dibuat.
- Pembayaran atau langganan.
- Aplikasi Android/iOS dan mode offline.
- SD, SMK, Sejarah, Seni, PJOK, Agama, PPKn.
- Admin melihat foto siswa atau data pribadi siswa.
- Domain sendiri untuk alamat web. App memakai alamat gratis Vercel; domain murah hanya untuk mengirim email (lihat Asumsi).

## 10. Risiko & pengaman

| Risiko | Cara mengurangi |
| --- | --- |
| Bank soal kosong atau terlalu sedikit | Bab tanpa soal tampil redup dengan tulisan "Soal sedang disiapkan", jadi siswa tahu bab itu akan datang. Draf AI dari admin. Target 5 soal per mapel per jenjang dulu, mulai dari bab yang paling sering diujikan |
| AI salah menilai foto, terutama hitungan panjang SMA | Siswa mengonfirmasi hasil bacaan; hitungan dicek ulang komputer; pesan "kurang yakin" kalau ragu; tombol lapor |
| AI salah membaca tulisan tangan (pecahan bertumpuk, pangkat, subskrip kimia) | Hasil bacaan bisa diedit; tips memotret dengan terang dan tegak |
| Soal batu loncatan dari AI tidak diperiksa manusia | Dicek ulang komputer untuk hitungan; label "Dibuat oleh AI"; tombol lapor |
| Menyontek (AI langsung memberi jawaban) | AI dilarang memberi jawaban akhir sebelum siswa mencoba setelah petunjuk 3 |
| Biaya AI membengkak | Tidak ada batas per siswa (permintaan pemilik, T-48), jadi satu siswa bisa memakai banyak; penahannya: batas panggilan bulanan untuk seluruh app (`AI_MONTHLY_CALL_LIMIT`, bawaan 5000); tombol darurat untuk mematikan AI; batas biaya di akun Google |
| Data pribadi anak (UU PDP) | Data minimal; centang izin; siswa bisa menghapus semua datanya sendiri; foto dihapus setelah 7 hari; ulang-encode foto di browser sehingga data lokasi (EXIF) hilang; admin tidak bisa melihat foto; halaman privasi |
| Topik sensitif (SARA) | AI hanya membahas pelajaran; aturan larangan di semua prompt; soal AI selalu melewati admin |
| Siswa bisa melihat kunci jawaban lewat alat pengembang browser | Diterima untuk versi pertama karena latihan mandiri tidak dinilai. Kalau nanti ada kuis guru (v2), pemeriksaan dipindah ke server |
| Email tidak terkirim (link masuk) | Layanan email sendiri (Resend) dengan domain terverifikasi; login Google sebagai cadangan |
| Kebijakan Kurikulum Merdeka berubah (misalnya penjurusan SMA) | Daftar mapel pilihan disimpan sebagai data, bukan ditulis mati di kode |

## 11. Asumsi

Dipakai karena Anda memilih "ikut saran semua":
1. Target pertama siswa yang belajar sendiri. Mode kelas di v2.
2. Izin orang tua: cukup centang, tanpa email orang tua (keputusan pemilik, T-72). Sebagian besar siswa SMA masih di bawah 18 tahun, dan UU PDP meminta persetujuan orang tua untuk data anak; centang ini adalah satu-satunya bukti izin.
3. Login lewat link email dan Google.
4. Admin: Anda + 1–2 guru. Target awal 5 soal disetujui per mapel per jenjang (±95), lalu naik ke 20 (±400).
5. Daftar bab (309 bab, kelas 7-12) disusun Claude Code dari daftar isi Buku Siswa Kurikulum Merdeka di `docs/BAB.md`, lalu diperiksa Anda atau guru (bagian "Perlu dicek guru").
6. Dibangun dengan Claude Code di repo GitHub `cari-kesalahannya`.
7. AI: Cloudflare Workers AI paket gratis dengan model Gemma 4 (sejak 24 Desember 2026, T-52), karena pemilik mau yang gratis. Jatahnya 10.000 neuron per hari untuk seluruh app; perkiraan 20–30 foto PR per hari, belum diukur. Google Gemini tidak dipakai karena syaratnya melarang aplikasi untuk pengguna di bawah 18 tahun.
8. Biaya: maksimal Rp 300.000/bulan untuk AI. Supabase dan Vercel paket gratis. Siswa tidak dibatasi per hari (T-48).
9. Alamat web: https://cari-kesalahannya.vercel.app (aktif sejak 17 Desember 2026). **Tambahan:** untuk mengirim email ke alamat siapa pun (link masuk), layanan email butuh domain yang terverifikasi. Saran: beli domain murah (misalnya `.my.id`, sekitar Rp 15.000–30.000/tahun) khusus untuk email. Alamat web tetap gratis.
10. Uji coba ke 10–20 siswa dalam 8 minggu. Anda yang merawat, dibantu Claude Code.
11. Foto dihapus 7 hari setelah diunggah (bukan 30 hari).
12. Paket gratis Supabase tidak punya cadangan harian yang bisa diunduh. Cadangan mingguan dibuat lewat GitHub Actions, dienkripsi (dikunci dengan kunci rahasia yang hanya Anda pegang), dan disimpan 14 hari. Ini wajib karena repo-nya publik.
13. Nama yang tampil di app, tab browser, dan email adalah **carikes** (huruf kecil). "Cari Kesalahannya" tetap nama lengkap, ditulis di bawah logo. Nama repo dan proyek teknis tetap `cari-kesalahannya`. Alamat web boleh diganti ke `carikes.vercel.app` kalau masih tersedia (langkah opsional di T-11).

## 12. Pertanyaan terbuka

1. Siapa 1–2 guru yang menjadi admin, dan mapel apa yang mereka pegang? Ini menentukan mapel mana yang soalnya paling cepat siap.
2. Kebijakan penjurusan SMA bisa berubah. Kalau sekolah siswa uji coba memakai paket jurusan (IPA/IPS/Bahasa), apakah pilihan mapel kelas 11–12 perlu diganti menjadi pilihan jurusan?
3. Apakah nanti ada versi berbayar? Kalau ya, batas harian gratis menjadi dasar pembeda paket.
