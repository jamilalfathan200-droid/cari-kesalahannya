# Daftar bab Kurikulum Merdeka (kelas 7-12)

Daftar ini dipakai di `src/data/chapters.ts` dan nanti di seed database (T-15). Jumlahnya 309 bab untuk 11 mapel. Urutannya mengikuti Buku Siswa Kurikulum Merdeka terbitan Kemdikbudristek/Kemendikdasmen. Di aplikasi, **semua** bab di kelas siswa tampil (F-03). Sejak T-49 (24 Des 2026) setiap bab punya minimal 20 soal. Bab tanpa soal, kalau nanti ada, tampil redup dengan tulisan "Soal sedang disiapkan".

## Cara membaca

- **Bab** = nomor bab di buku siswa. Di aplikasi tertulis "Bab N".
- **SMP IPA dan IPS** masing-masing satu buku campuran. Setiap bab diberi **Bidang** (Fisika, Kimia, Biologi, Ekonomi, Geografi) supaya soal dan jenis kesalahan bisa dikelompokkan. Nomor babnya tetap nomor di buku itu.
- **SMA kelas 10**: semua siswa belajar 10 mapel. Fisika, Kimia dan Biologi kelas 10 diambil dari buku *IPA kelas X* (satu buku, dibagi per bidang). Ekonomi, Geografi dan Sosiologi kelas 10 punya buku sendiri.
- **SMA kelas 11-12**: Matematika, Bahasa Indonesia dan Bahasa Inggris wajib. Tujuh mapel lain dan Matematika Tingkat Lanjut adalah mapel pilihan.
- **★ prioritas**: satu bab per mapel per kelas yang paling cocok untuk soal "cari kesalahan" (banyak hitungan atau langkah). Soal pertama ditulis di bab ini (T-15, T-20).
- **ada contoh soal**: bab yang sudah punya soal di prototipe.
- **tambahan**: bab yang ditambah pada T-62 (29 Des 2026). Materinya ada di Capaian Pembelajaran (CP) 2025 atau di edisi buku lain, tapi tidak punya bab sendiri di buku yang dipakai daftar ini. Nomornya ditaruh setelah bab terakhir supaya bab lama tidak bergeser.
- Sejarah tidak masuk cakupan versi pertama (F-18). Bab IPS SMP yang bernuansa sejarah dimasukkan ke bidang Ekonomi atau Geografi yang paling dekat.

## SMP (kelas 7-9)

### Matematika

**Kelas 7 (VII)** · 8 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Bilangan Bulat | ★ |
| 2 | Bilangan Rasional |  |
| 3 | Rasio |  |
| 4 | Bentuk Aljabar |  |
| 5 | Kesebangunan |  |
| 6 | Data dan Diagram |  |
| 7 | Aritmetika Sosial | tambahan |
| 8 | Garis dan Sudut | tambahan |

**Kelas 8 (VIII)** · 8 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Bilangan Berpangkat |  |
| 2 | Teorema Pythagoras |  |
| 3 | Persamaan dan Pertidaksamaan Linear Satu Variabel | ★ · ada contoh soal |
| 4 | Relasi dan Fungsi |  |
| 5 | Persamaan Garis Lurus |  |
| 6 | Statistika |  |
| 7 | Pola Bilangan | tambahan |
| 8 | Lingkaran | tambahan |

**Kelas 9 (IX)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Sistem Persamaan Linear Dua Variabel | ★ |
| 2 | Bangun Ruang |  |
| 3 | Transformasi Geometri |  |
| 4 | Peluang dan Pemilihan Sampel |  |
| 5 | Kekongruenan dan Kesebangunan | tambahan |

### IPA

**Kelas 7 (VII)** · 7 bab

| Bab | Bidang | Judul | Tanda |
| --- | --- | --- | --- |
| 1 | Fisika | Hakikat Ilmu Sains dan Metode Ilmiah |  |
| 2 | Kimia | Zat dan Perubahannya | ★ |
| 3 | Fisika | Suhu, Kalor, dan Pemuaian |  |
| 4 | Fisika | Gerak dan Gaya | ★ |
| 5 | Biologi | Karakteristik dan Klasifikasi Makhluk Hidup | ★ |
| 6 | Biologi | Ekologi dan Pelestarian Lingkungan |  |
| 7 | Fisika | Bumi dan Tata Surya |  |

**Kelas 8 (VIII)** · 12 bab

| Bab | Bidang | Judul | Tanda |
| --- | --- | --- | --- |
| 1 | Biologi | Struktur dan Fungsi Tubuh (I): Pencernaan dan Peredaran Darah | ★ · ada contoh soal |
| 2 | Biologi | Struktur dan Fungsi Tubuh (II): Pernapasan dan Ekskresi |  |
| 3 | Fisika | Usaha, Energi, dan Pesawat Sederhana | ★ |
| 4 | Fisika | Teknologi Penerapan Tekanan pada Zat |  |
| 5 | Fisika | Manfaat Gelombang dan Cahaya bagi Manusia |  |
| 6 | Kimia | Pemisahan Campuran di Sekitar Kita | ★ |
| 7 | Biologi | Tanah bagi Kehidupan Berkelanjutan |  |
| 8 | Biologi | Pengenalan Sel | tambahan |
| 9 | Biologi | Sistem Gerak Manusia | tambahan |
| 10 | Kimia | Unsur, Senyawa, dan Campuran | tambahan |
| 11 | Kimia | Zat Aditif dan Zat Adiktif | tambahan |
| 12 | Fisika | Struktur Bumi dan Perkembangannya | tambahan |

**Kelas 9 (IX)** · 7 bab

| Bab | Bidang | Judul | Tanda |
| --- | --- | --- | --- |
| 1 | Biologi | Pertumbuhan dan Perkembangan |  |
| 2 | Biologi | Sistem Koordinasi, Reproduksi, dan Homeostasis Manusia | ★ |
| 3 | Fisika | Tekanan |  |
| 4 | Fisika | Listrik, Magnet, dan Sumber Energi Alternatif | ★ |
| 5 | Kimia | Reaksi-Reaksi Kimia dan Dinamikanya | ★ |
| 6 | Biologi | Pewarisan Sifat dan Bioteknologi |  |
| 7 | Biologi | Isu-Isu Lingkungan |  |

### IPS

**Kelas 7 (VII)** · 5 bab

| Bab | Bidang | Judul | Tanda |
| --- | --- | --- | --- |
| 1 | Geografi | Kehidupan Sosial dan Kondisi Lingkungan Sekitar | ★ · ada contoh soal |
| 2 | Geografi | Keberagaman Lingkungan Sekitar |  |
| 3 | Ekonomi | Potensi Ekonomi Lingkungan | ★ |
| 4 | Ekonomi | Pemberdayaan Masyarakat |  |
| 5 | Ekonomi | Harga, Pasar, dan Lembaga Keuangan | tambahan |

**Kelas 8 (VIII)** · 4 bab

| Bab | Bidang | Judul | Tanda |
| --- | --- | --- | --- |
| 1 | Geografi | Kondisi Geografis dan Pelestarian Sumber Daya Alam | ★ |
| 2 | Ekonomi | Kemajemukan Masyarakat Indonesia |  |
| 3 | Ekonomi | Nasionalisme dan Jati Diri Bangsa |  |
| 4 | Ekonomi | Pembangunan Perekonomian Indonesia | ★ |

**Kelas 9 (IX)** · 4 bab

| Bab | Bidang | Judul | Tanda |
| --- | --- | --- | --- |
| 1 | Geografi | Manusia dan Perubahan | ★ |
| 2 | Ekonomi | Perkembangan Ekonomi Digital | ★ |
| 3 | Ekonomi | Tantangan Pembangunan Indonesia |  |
| 4 | Geografi | Kerja Sama Dunia |  |

### Bahasa Indonesia

**Kelas 7 (VII)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Jelajah Nusantara | ★ |
| 2 | Berkelana di Dunia Imajinasi |  |
| 3 | Hal yang Baik bagi Tubuh |  |
| 4 | Aksi Nyata Para Pelindung Bumi |  |
| 5 | Membuka Gerbang Dunia |  |
| 6 | Sampaikan melalui Surat |  |

**Kelas 8 (VIII)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Menulis Teks Laporan Hasil Observasi | ★ · ada contoh soal |
| 2 | Membuat Iklan, Slogan, dan Poster |  |
| 3 | Menulis Artikel Ilmiah Populer |  |
| 4 | Mengulas Karya Fiksi |  |
| 5 | Menciptakan Puisi |  |
| 6 | Menulis Teks Pidato |  |

**Kelas 9 (IX)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Demi Keluarga |  |
| 2 | Buku-Buku Berbicara |  |
| 3 | Komunikasi Ujung Jari | ★ |
| 4 | Dari Hobi Menjadi Pundi-Pundi |  |
| 5 | Menuju Laut |  |
| 6 | Merencanakan Masa Depan |  |

### Bahasa Inggris

**Kelas 7 (VII)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | About Me | ★ |
| 2 | Culinary and Me |  |
| 3 | Home Sweet Home |  |
| 4 | My School Activities |  |
| 5 | This Is My School |  |

**Kelas 8 (VIII)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Celebrating Independence Day |  |
| 2 | Kindness Begins with Me |  |
| 3 | Love Our World |  |
| 4 | No Littering |  |
| 5 | Embrace Yourself | ★ · ada contoh soal |

**Kelas 9 (IX)** · 4 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Exploring Fauna of Indonesia |  |
| 2 | Taking Trips | ★ |
| 3 | Journey to Fantasy Worlds |  |
| 4 | Upcycling Used Materials |  |

### Informatika

**Kelas 7 (VII)** · 9 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Informatika dan Keterampilan Generik |  |
| 2 | Berpikir Komputasional | ★ |
| 3 | Teknologi Informasi dan Komunikasi |  |
| 4 | Sistem Komputer |  |
| 5 | Jaringan Komputer dan Internet |  |
| 6 | Analisis Data |  |
| 7 | Algoritma dan Pemrograman |  |
| 8 | Dampak Sosial Informatika |  |
| 9 | Praktik Lintas Bidang Informatika |  |

**Kelas 8 (VIII)** · 9 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Informatika dan Pembelajarannya |  |
| 2 | Berpikir Komputasional |  |
| 3 | Teknologi Informasi dan Komunikasi |  |
| 4 | Sistem Komputer |  |
| 5 | Jaringan Komputer dan Internet |  |
| 6 | Analisis Data |  |
| 7 | Algoritma dan Pemrograman | ★ |
| 8 | Dampak Sosial Informatika |  |
| 9 | Praktik Lintas Bidang Informatika |  |

**Kelas 9 (IX)** · 9 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Informatika SMP |  |
| 2 | Berpikir Komputasional |  |
| 3 | Teknologi Informasi dan Komunikasi |  |
| 4 | Sistem Komputer |  |
| 5 | Jaringan Komputer dan Internet |  |
| 6 | Analisis Data | ★ |
| 7 | Algoritma dan Pemrograman |  |
| 8 | Dampak Sosial Informatika |  |
| 9 | Praktik Lintas Bidang Informatika |  |

## SMA (kelas 10-12)

### Matematika

**Kelas 10 (X)** · 10 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Eksponen dan Logaritma | ★ |
| 2 | Barisan dan Deret |  |
| 3 | Vektor dan Operasinya |  |
| 4 | Trigonometri |  |
| 5 | Sistem Persamaan dan Pertidaksamaan Linear |  |
| 6 | Fungsi Kuadrat |  |
| 7 | Statistika |  |
| 8 | Peluang |  |
| 9 | Persamaan Kuadrat | tambahan |
| 10 | Fungsi Eksponen | tambahan |

**Kelas 11 (XI)** · 3 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Komposisi Fungsi dan Fungsi Invers | ★ |
| 2 | Lingkaran |  |
| 3 | Statistika |  |

**Kelas 12 (XII)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Barisan dan Deret |  |
| 2 | Investasi dan Pinjaman |  |
| 3 | Kaidah Pencacahan | ★ |
| 4 | Peluang |  |
| 5 | Transformasi Fungsi | tambahan |
| 6 | Busur dan Juring Lingkaran | tambahan |

### Matematika Tingkat Lanjut

Mapel pilihan kelas 11-12 (T-62).

**Kelas 11 (XI)** · 7 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Bilangan Kompleks |  |
| 2 | Polinomial |  |
| 3 | Matriks |  |
| 4 | Transformasi Geometri dengan Matriks |  |
| 5 | Fungsi dan Pemodelannya |  |
| 6 | Identitas Trigonometri, Aturan Sinus dan Cosinus |  |
| 7 | Vektor pada Bidang Datar |  |

**Kelas 12 (XII)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Geometri Analitik |  |
| 2 | Limit Fungsi |  |
| 3 | Turunan Fungsi |  |
| 4 | Integral |  |
| 5 | Distribusi Peluang |  |

### Fisika

**Kelas 10 (X)** · 4 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Pengukuran dalam Kerja Ilmiah | ★ |
| 2 | Energi Terbarukan |  |
| 3 | Pemanasan Global: Konsep dan Solusi |  |
| 4 | Gerak Dua Dimensi | tambahan |

**Kelas 11 (XI)** · 9 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Vektor |  |
| 2 | Kinematika | ★ · ada contoh soal |
| 3 | Dinamika Gerak Partikel |  |
| 4 | Fluida |  |
| 5 | Gelombang, Bunyi, dan Cahaya |  |
| 6 | Kalor |  |
| 7 | Termodinamika |  |
| 8 | Usaha, Energi, dan Momentum | tambahan |
| 9 | Momen Gaya dan Kesetimbangan Benda Tegar | tambahan |

**Kelas 12 (XII)** · 10 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Listrik Statis |  |
| 2 | Listrik Arus Searah | ★ |
| 3 | Kemagnetan |  |
| 4 | Arus Bolak-Balik |  |
| 5 | Gelombang Elektromagnetik |  |
| 6 | Pengantar Fisika Modern |  |
| 7 | Relativitas |  |
| 8 | Gejala Kuantum |  |
| 9 | Fisika Inti dan Radioaktivitas |  |
| 10 | Pengantar Instrumen Digital | tambahan |

### Kimia

**Kelas 10 (X)** · 4 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Kimia Hijau dalam Pembangunan Berkelanjutan 2030 |  |
| 2 | Hukum Dasar Kimia di Sekitar Kita | ★ · ada contoh soal |
| 3 | Struktur Atom dan Keunggulan Nanomaterial |  |
| 4 | Konsep Mol dan Stoikiometri | tambahan |

**Kelas 11 (XI)** · 7 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Struktur Atom dan Sistem Periodik Unsur |  |
| 2 | Ikatan Kimia |  |
| 3 | Stoikiometri | ★ |
| 4 | Hidrokarbon |  |
| 5 | Termokimia |  |
| 6 | Laju Reaksi |  |
| 7 | Kesetimbangan Kimia |  |

**Kelas 12 (XII)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Larutan dan Koloid |  |
| 2 | Elektrokimia | ★ |
| 3 | Gugus Fungsi dalam Senyawa Karbon |  |
| 4 | Makromolekul Organik |  |
| 5 | Sifat Koligatif dan Daya Hantar Larutan | tambahan |

### Biologi

**Kelas 10 (X)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Keanekaragaman Hayati | ★ |
| 2 | Virus dan Peranannya |  |
| 3 | Inovasi Teknologi Biologi |  |
| 4 | Komponen Ekosistem dan Interaksinya |  |
| 5 | Perubahan dan Pelestarian Lingkungan Hidup |  |
| 6 | Bakteri dan Jamur | tambahan |

**Kelas 11 (XI)** · 12 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Sel |  |
| 2 | Struktur dan Fungsi Jaringan |  |
| 3 | Sistem Sirkulasi | ★ |
| 4 | Sistem Pencernaan |  |
| 5 | Sistem Pertahanan Tubuh terhadap Penyakit |  |
| 6 | Sistem Koordinasi |  |
| 7 | Sistem Reproduksi |  |
| 8 | Tumbuh Kembang Makhluk Hidup |  |
| 9 | Pergerakan Zat melalui Membran Sel | tambahan |
| 10 | Sistem Pernapasan | tambahan |
| 11 | Sistem Ekskresi | tambahan |
| 12 | Sistem Gerak | tambahan |

**Kelas 12 (XII)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Enzim dan Metabolisme |  |
| 2 | Genetik dan Pewarisan Sifat | ★ |
| 3 | Teori Evolusi |  |
| 4 | Inovasi Bioteknologi |  |
| 5 | Pembelahan Sel | tambahan |

### Ekonomi

**Kelas 10 (X)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Konsep Dasar Ilmu Ekonomi |  |
| 2 | Permasalahan Ekonomi dalam Sistem Ekonomi |  |
| 3 | Peran Pelaku Ekonomi dalam Kegiatan Ekonomi |  |
| 4 | Terbentuknya Harga Pasar | ★ · ada contoh soal |
| 5 | Lembaga Jasa Keuangan dalam Perekonomian Indonesia |  |
| 6 | Bank Sentral, Sistem Pembayaran, dan Alat Pembayaran |  |

**Kelas 11 (XI)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Badan Usaha dalam Perekonomian |  |
| 2 | Pendapatan Nasional dan Kesenjangan Ekonomi | ★ |
| 3 | Ketenagakerjaan |  |
| 4 | Teori Uang, Indeks Harga, dan Inflasi |  |
| 5 | Kebijakan Moneter dan Kebijakan Fiskal |  |
| 6 | Perpajakan | tambahan |

**Kelas 12 (XII)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Pertumbuhan dan Pembangunan Ekonomi |  |
| 2 | Ekonomi Internasional |  |
| 3 | APBN dan APBD | ★ |
| 4 | Persamaan Dasar dan Siklus Akuntansi | tambahan |
| 5 | Laporan Keuangan | tambahan |

### Geografi

**Kelas 10 (X)** · 7 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Pengetahuan Dasar Geografi |  |
| 2 | Dasar-Dasar Pemetaan, Penginderaan Jauh, dan SIG | ★ |
| 3 | Penelitian Geografi |  |
| 4 | Bumi sebagai Ruang Kehidupan |  |
| 5 | Dinamika Litosfer |  |
| 6 | Dinamika Atmosfer |  |
| 7 | Dinamika Hidrosfer |  |

**Kelas 11 (XI)** · 4 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Posisi Strategis Indonesia dan Potensi Sumber Daya Alam |  |
| 2 | Keragaman Hayati |  |
| 3 | Lingkungan dan Kependudukan | ★ |
| 4 | Mitigasi dan Adaptasi Kebencanaan |  |

**Kelas 12 (XII)** · 3 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Pengembangan Wilayah, Tata Ruang, dan Kebahagiaan | ★ |
| 2 | Pembangunan Wilayah, Revolusi Industri, dan Kesejahteraan |  |
| 3 | Dinamika Kerja Sama Antarnegara dan Ketahanan Wilayah Indonesia |  |

### Sosiologi

**Kelas 10 (X)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Pengantar Sosiologi |  |
| 2 | Penelitian Sosial |  |
| 3 | Identitas Diri, Tindakan Sosial, dan Hubungan Sosial | ★ |
| 4 | Lembaga Sosial |  |
| 5 | Gejala Sosial dalam Masyarakat Multikultural |  |

**Kelas 11 (XI)** · 4 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Kelompok Sosial |  |
| 2 | Permasalahan Sosial Akibat Pengelompokan Sosial | ★ · ada contoh soal |
| 3 | Konflik Sosial |  |
| 4 | Membangun Harmoni Sosial |  |

**Kelas 12 (XII)** · 4 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Perubahan Sosial | ★ |
| 2 | Globalisasi dan Masyarakat Digital |  |
| 3 | Masalah Sosial Akibat Globalisasi dan Era Digital |  |
| 4 | Pemberdayaan Komunitas Berbasis Kearifan Lokal |  |

### Bahasa Indonesia

**Kelas 10 (X)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Mengungkap Fakta Alam secara Objektif | ★ |
| 2 | Mengungkapkan Kritik lewat Humor |  |
| 3 | Nilai dalam Cerita Lintas Zaman |  |
| 4 | Menjadi Negosiator Ulung |  |
| 5 | Biografi Tokoh Inspiratif |  |
| 6 | Berkarya melalui Puisi |  |

**Kelas 11 (XI)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Mengenalkan dan Mempromosikan Produk Pangan Lokal Indonesia |  |
| 2 | Menyajikan Berita Inovasi yang Menghibur | ★ |
| 3 | Menggali Nilai Sejarah Bangsa lewat Cerita Pendek |  |
| 4 | Menulis Puisi tentang Kesempatan untuk Semua |  |
| 5 | Mengenal Keberagaman Indonesia lewat Pertunjukan Drama |  |
| 6 | Berperan dalam Konservasi Alam lewat Karya Ilmiah |  |

**Kelas 12 (XII)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Mengkritisi Informasi tentang Tokoh | ★ |
| 2 | Mempresentasikan Ide Kewirausahaan |  |
| 3 | Memahami dan Mendiskusikan Fenomena Kecerdasan Buatan |  |
| 4 | Menyampaikan Opini tentang Perundungan |  |
| 5 | Mengungkapkan Kekaguman dalam Narasi Kearifan Lokal |  |
| 6 | Menulis Praktik Baik dan Cerita tentang Lingkungan |  |

### Bahasa Inggris

**Kelas 10 (X)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Language, Lens of Understanding | ★ |
| 2 | Unlock the Ideas to Arts |  |
| 3 | When a Disease Was Declared a Pandemic |  |
| 4 | Good Habits during Pandemics |  |
| 5 | Smart Teenagers in a Smart Community |  |
| 6 | Help the Planet We Call Home |  |

**Kelas 11 (XI)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Digital Literacies and My Identities | ★ |
| 2 | Love Your Environment |  |
| 3 | Healthy Life for a Healthy Future |  |
| 4 | Indonesian Environmental Figures |  |
| 5 | Personal Money Management |  |

**Kelas 12 (XII)** · 4 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Narrative Text: The Story of a Friendly Future |  |
| 2 | Argumentative Text: E-Money | ★ |
| 3 | Hortatory Exposition: Netiquette |  |
| 4 | Discussion Text: Carbon Footprints |  |

### Informatika

**Kelas 10 (X)** · 9 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Informatika dan Keterampilan Generik |  |
| 2 | Berpikir Komputasional |  |
| 3 | Teknologi Informasi dan Komunikasi |  |
| 4 | Sistem Komputer |  |
| 5 | Jaringan Komputer dan Internet |  |
| 6 | Analisis Data |  |
| 7 | Algoritma dan Pemrograman | ★ · ada contoh soal |
| 8 | Dampak Sosial Informatika |  |
| 9 | Praktik Lintas Bidang Informatika |  |

**Kelas 11 (XI)** · 6 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Tentang Informatika |  |
| 2 | Strategi Algoritmik dan Pemrograman | ★ |
| 3 | Berpikir Kritis dan Dampak Sosial Informatika |  |
| 4 | Jaringan Komputer dan Internet |  |
| 5 | Aplikasi Mobile dengan Library Kecerdasan Artifisial |  |
| 6 | Proyek Analisis Data |  |

**Kelas 12 (XII)** · 5 bab

| Bab | Judul | Tanda |
| --- | --- | --- |
| 1 | Informatika Sekarang dan Masa Depan |  |
| 2 | Sistem Komputer |  |
| 3 | Berpikir Komputasional dan Algoritma Pemrograman | ★ |
| 4 | Jaringan Komputer dan Internet |  |
| 5 | Dampak Sosial Informatika |  |

## Sumber

Judul diambil dari daftar isi Buku Siswa Kurikulum Merdeka. Daftar isi dicocokkan dari beberapa sumber karena PDF resmi tidak selalu bisa dibuka:

- Buku Siswa Kemdikbudristek 2021-2023 (static.buku.kemdikbud.go.id, buku.kemdikbud.go.id): sumber utama semua mapel.
- **Edisi revisi 2023**: IPA kelas VII dan VIII, Bahasa Indonesia kelas VII.
- **Edisi revisi 2025 (Kemendikdasmen)**: Matematika kelas XII, Bahasa Indonesia kelas X, Biologi kelas XII.
- Bahasa Inggris: *English for Nusantara* (VII-IX), *Work in Progress* (X), *English for Change* (XI), *Life Today* (XII).
- Ringkasan daftar isi di situs pendidikan (tirto.id, mamikos.com, kumparan.com, kherysuryawan.id, lokabaca.com, dan lainnya) untuk mencocokkan judul.
- **Pemeriksaan ulang T-62**: setiap bab dibandingkan dengan [Capaian Pembelajaran, Keputusan BSKAP 046/H/KR/2025](https://bpmpbabel.kemendikdasmen.go.id/PPID/wp-content/uploads/2025/07/KepKaBSKAP-046_2025-ttg-CP.pdf). Daftar bab Matematika Tingkat Lanjut: [kelas XI](https://www.gurusumedang.com/2023/01/matematika-tingkat-lanjut-sma-kelas-11.html) dan [kelas XII](https://www.kherysuryawan.id/2024/07/materi-matematika-tingkat-lanjut-kelas.html). Bab Transformasi Fungsi serta Busur dan Juring Lingkaran ada di [Matematika XII edisi 2022](https://tanggapustaka.com/download/BSE/SMA/Kelas-XII/Umum/Matematika_BS_KLS_XII.pdf).

Biaya riset: 61 pencarian web (Tavily lewat Composio), total USD 0,30.

## Perlu dicek guru

Daftar ini sudah dicocokkan, tapi beberapa hal belum pasti. Sebelum seed database (T-15), minta guru mapel memeriksa bagian ini:

1. **Matematika VII Bab 5** tertulis "Kesebangunan". Beberapa sumber menaruh bab ini di kelas VIII atau IX.
2. **Matematika XI** hanya 3 bab di buku wajib. Matematika Tingkat Lanjut (pilihan) dimasukkan sejak T-62. Bab "Bilangan Kompleks" ada di buku 2022, tapi tidak lagi disebut di CP 2025.
3. **Fisika XII Bab 6** ("Pengantar Fisika Modern"): bukunya memakai judul lain, yaitu pengantar instrumen digital. Bab itu ditambahkan sebagai Bab 10 dan Bab 6 tetap dipertahankan.
4. **Biologi XI**: bukunya punya bab "Pergerakan Zat melalui Membran Sel", sekarang ada sebagai Bab 9. Urutan Bab 7-8 belum pasti.
5. **Ekonomi X Bab 6** (Bank Sentral, Sistem Pembayaran, dan Alat Pembayaran): sumber berbeda-beda.
6. **Geografi X**: Bab 3 dan Bab 5-7 memakai judul pendek. Cek judul lengkap di buku.
7. **IPA VIII Bab 7** "Tanah bagi Kehidupan Berkelanjutan" dimasukkan ke bidang Biologi. Bisa juga Kimia.
8. **IPS SMP**: pembagian bidang Ekonomi atau Geografi dibuat oleh tim, bukan oleh buku.
9. **Tekanan** muncul di IPA VIII edisi revisi (Bab 4) dan IPA IX 2022 (Bab 3). Dua-duanya dimasukkan. Bila sekolah memakai buku IX edisi revisi, cek lagi.
10. **Judul dipendekkan** supaya muat di layar HP: Geografi XII, Bahasa Indonesia XI Bab 4 dan 6, IPA VIII Bab 1-2.
11. Beberapa mapel sudah punya **edisi revisi 2025**. Bila sekolah memakai buku itu, urutan bab bisa bergeser.
12. **Bab bertanda "tambahan"** (T-62): soalnya ditulis Claude Code dan belum diperiksa guru.

## Contoh soal yang pindah bab

Contoh soal prototipe dipindah ke bab yang benar:

- **Ekonomi** (harga keseimbangan) pindah dari SMA kelas 11 ke **SMA kelas 10 Bab 4**, Terbentuknya Harga Pasar.
- **Geografi** (skala peta) pindah dari kelas 8 ke **SMP kelas 7 Bab 1** IPS.
- **Sosiologi** pindah ke **kelas 11 Bab 2**, Permasalahan Sosial Akibat Pengelompokan Sosial.
- Matematika, Fisika, Kimia, Bahasa Inggris dan Informatika tetap di topik yang sama, sekarang dengan nomor bab yang benar.
