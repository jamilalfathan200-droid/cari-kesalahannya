# Langkah untuk pemilik (alfadev)

Kodenya sudah siap. Yang tersisa adalah pengaturan di akun-akun Anda, yang hanya bisa Anda klik sendiri. Kerjakan **urut dari langkah 1**. Setiap langkah diakhiri **Cek** supaya Anda tahu langkah itu berhasil.

**Cara memakai panduan ini**
- Kerjakan di laptop atau komputer kalau bisa. Di HP, sebagian menu Supabase, Google, dan GitHub tersembunyi.
- Setiap link di bawah langsung membuka halaman yang dimaksud, jadi Anda tidak perlu mencari menu. Untuk link Supabase, kalau muncul daftar project, pilih **cari-kesalahannya**.
- Kata dalam **huruf tebal** adalah tulisan pada tombol atau kolom yang harus Anda tekan atau isi.
- Kalau layarnya berbeda dari panduan, berhenti di situ dan kirim screenshot ke Claude Code. Sebutkan nomor langkahnya, misalnya "macet di 1C nomor 3". Tutup dulu bagian yang berisi kunci atau kata sandi.

**Aturan keamanan:** kata sandi, token, dan kunci API **hanya** ditempel di Supabase, GitHub, Vercel, Google, atau Resend. Jangan pernah ditempel di chat. Simpan sementara di aplikasi catatan pribadi Anda, lalu hapus setelah selesai.

Selama langkah 3 belum selesai, app di Vercel tetap berjalan sebagai prototipe dengan data contoh. Jadi Anda tidak merusak apa pun dengan mengerjakan langkah 1–2 pelan-pelan.

**Urutan:** 1 Supabase → 2 Login Google → 3 Nyalakan app → 4 Jadi admin → 5 AI gratis → 6 Domain dan email → 7 Periksa soal dan uji foto → 8 Kunci cadangan. Setelah langkah 4, app sudah bisa dipakai dengan login Google. Langkah 5 menyalakan fitur foto. Langkah 6 menyalakan login lewat email dan email ke orang tua.

---

## 1. Database Supabase

Supabase adalah tempat menyimpan data app (akun siswa, soal, hasil latihan).

### 1A. Buat project

1. Buka https://supabase.com/dashboard → tekan **Continue with GitHub** → izinkan.
2. Kalau diminta membuat organisasi: isi nama bebas (misalnya `alfadev`), tipe **Personal**, paket **Free** → **Create organization**.
3. Tekan **New project**. Isi:
   - **Project name**: `cari-kesalahannya`
   - **Database password**: tekan **Generate a password**, lalu salin dan simpan di catatan pribadi. Ini **kata sandi database**, dipakai di 1D.
   - **Region**: **Southeast Asia (Singapore)**
4. Tekan **Create new project**. Tunggu 1–2 menit sampai halaman project terbuka.

### 1B. Catat alamat project dan kunci publik

1. Buka https://supabase.com/dashboard/project/_?showConnect=true. Muncul jendela **Connect**.
2. Catat dua hal di catatan Anda:
   - **Project URL**, bentuknya `https://xxxxxxxxxxxx.supabase.co`
   - **Publishable key**, diawali `sb_publishable_`. Kalau yang tampil bernama **anon key**, pakai itu.
   Kalau jendela Connect tidak menampilkannya, buka https://supabase.com/dashboard/project/_/settings/api-keys.
3. **Project ref** adalah huruf acak di tengah Project URL. Contoh: dari `https://abcdefghijkl.supabase.co`, project ref-nya `abcdefghijkl`. Catat juga.

Ketiganya bukan rahasia, tapi tetap simpan rapi. Dipakai di 1D dan langkah 3.

### 1C. Buat token untuk GitHub

Token ini mengizinkan GitHub memasang database dan fungsi ke Supabase secara otomatis.

1. Buka https://supabase.com/dashboard/account/tokens
2. Tekan **Generate new token**. Nama: `github-carikes`. Kalau diminta masa berlaku, pilih yang paling lama atau **Never**.
   Supabase membuat token terbatas. Saat membuat, pilih project **cari-kesalahannya** (atau nama project Anda), lalu beri izin ini:
   - **Project settings**: Read only
   - **API keys**: Read only
   - **API key secrets**: Read only
   - **Edge Functions**: **Read and write**
3. Tekan **Generate token**. Token tampil **sekali saja**. Salin ke catatan pribadi sekarang.

### 1D. Simpan 3 rahasia di GitHub

1. Buka https://github.com/jamilalfathan200-droid/cari-kesalahannya/settings/secrets/actions/new
2. Di kolom **Name** ketik `SUPABASE_ACCESS_TOKEN`. Di kolom **Secret** tempel token dari 1C. Tekan **Add secret**.
3. Buka link nomor 1 lagi. **Name**: `SUPABASE_DB_PASSWORD`, **Secret**: kata sandi database dari 1A. **Add secret**.
4. Buka link nomor 1 lagi. **Name**: `SUPABASE_PROJECT_REF`, **Secret**: project ref dari 1B. **Add secret**.

Nama harus persis sama, huruf besar semua, dengan garis bawah. Simpan di tab **Secrets** bagian **Repository secrets**, bukan di tab **Variables** dan bukan di **Environment secrets**.

**Cek:** di https://github.com/jamilalfathan200-droid/cari-kesalahannya/settings/secrets/actions, bagian **Repository secrets** berisi tiga nama itu.

### 1E. Pasang tabel, soal, dan fungsi

1. Buka https://github.com/jamilalfathan200-droid/cari-kesalahannya/actions/workflows/db.yml
2. Di kanan atas daftar ada tombol abu-abu **Run workflow** → tekan → muncul kotak kecil → tekan tombol hijau **Run workflow**.
3. Tunggu sekitar 1–3 menit. Muat ulang halaman. Baris paling atas harus bertanda centang hijau. Kalau tanda silang merah, klik baris itu: biasanya tertulis rahasia mana yang belum ada (ulangi 1D). Kalau pesannya lain, kirim screenshot ke Claude Code.
4. Buka https://github.com/jamilalfathan200-droid/cari-kesalahannya/actions/workflows/functions.yml dan ulangi nomor 2–3.

**Cek:**
- Buka https://supabase.com/dashboard/project/_/editor. Di daftar kiri, tekan `chapters`: di bawah tabel tertulis 309 baris (records). Tekan `items`: 95 baris.
- Buka https://supabase.com/dashboard/project/_/functions. Ada daftar fungsi, antara lain `read-photo`, `next-hint`, `draft-items`, `notify-parent`.

Setelah ini, setiap perubahan database atau fungsi yang di-push ke GitHub terpasang otomatis.

## 2. Login Google

Supaya siswa bisa menekan **Masuk dengan Google** di app.

### 2A. Buat project Google Cloud

1. Buka https://console.cloud.google.com → masuk dengan akun Google Anda. Kalau diminta, setujui syarat layanan.
2. Di bar atas, tekan kotak pemilih project (di sebelah tulisan **Google Cloud**) → **New project**.
3. **Project name**: `cari-kesalahannya` → **Create**. Tunggu, lalu pastikan kotak pemilih project di atas menampilkan `cari-kesalahannya`. Project ini dipakai lagi di langkah 5.

### 2B. Atur layar izin Google

1. Buka https://console.cloud.google.com/auth/overview → tekan **Get started**.
2. **App name**: `carikes`. **User support email**: pilih email Anda → **Next**.
3. **Audience**: pilih **External** → **Next**.
4. **Contact information**: ketik email Anda → **Next**.
5. Centang persetujuan → **Continue** → **Create**.
6. Lengkapi halaman Branding (kalau tidak, tombol **Publish app** abu-abu dan tidak bisa ditekan). Buka https://console.cloud.google.com/auth/branding, isi:
   - **App logo**: biarkan kosong. Kalau diisi, Google harus memeriksa app dulu selama beberapa hari.
   - **Application home page**: `https://cari-kesalahannya.vercel.app`
   - **Application privacy policy link**: `https://cari-kesalahannya.vercel.app/privasi`
   - **Application terms of service link**: biarkan kosong.
   - **Authorized domains** → **Add domain** → `cari-kesalahannya.vercel.app`. Tekan **Add domain** lagi → `REF.supabase.co` (ganti `REF` dengan project ref dari 1B).
   - **Developer contact information**: email Anda.
   - Tekan **Save** di paling bawah.
7. Buka https://console.cloud.google.com/auth/audience → tekan **Publish app** → **Confirm**. Status berubah menjadi **In production**. Kalau dilewati, hanya akun yang Anda daftarkan sendiri yang bisa masuk.

### 2C. Ambil alamat callback dari Supabase

1. Buka tab baru: https://supabase.com/dashboard/project/_/auth/providers?provider=Google
2. Muncul panel Google. Cari kolom **Callback URL (for OAuth)**, bentuknya `https://xxxx.supabase.co/auth/v1/callback`. Tekan tombol salin di sebelahnya. Biarkan tab ini terbuka.

### 2D. Buat kunci login Google

1. Kembali ke tab Google. Buka https://console.cloud.google.com/auth/clients/create
2. **Application type**: **Web application**. **Name**: `carikes web`.
3. Di **Authorized JavaScript origins** → **Add URI** → ketik `https://cari-kesalahannya.vercel.app`
4. Di **Authorized redirect URIs** → **Add URI** → tempel Callback URL dari 2C.
5. Tekan **Create**. Muncul jendela berisi **Client ID** dan **Client secret**. Biarkan jendela ini terbuka (atau tekan unduh JSON dan simpan di tempat pribadi).

### 2E. Nyalakan Google di Supabase

1. Kembali ke tab Supabase dari 2C.
2. Nyalakan sakelar **Enable Sign in with Google**.
3. Tempel **Client ID** ke kolom **Client IDs**, dan **Client secret** ke kolom **Client Secret (for OAuth)**.
4. Tekan **Save**.

### 2F. Daftarkan alamat app di Supabase

1. Buka https://supabase.com/dashboard/project/_/auth/url-configuration
2. **Site URL**: hapus isinya, ketik `https://cari-kesalahannya.vercel.app` → **Save changes**.
3. Di **Redirect URLs** → **Add URL** → ketik `https://cari-kesalahannya.vercel.app/**` → **Save URLs**. Tambahkan juga `https://www.carikes.my.id/**`, supaya login jalan di alamat baru.

**Cek:** buka https://supabase.com/dashboard/project/_/auth/providers. Baris **Google** bertuliskan **Enabled**.

## 3. Nyalakan app sungguhan (Vercel)

Langkah ini menyambungkan app ke database dari langkah 1. Setelah ini app tidak lagi memakai data contoh.

1. Buka https://vercel.com/dashboard → masuk → tekan project **cari-kesalahannya**.
2. Buka https://vercel.com/alfadev/cari-kesalahannya/settings/environment-variables (atau: di menu kiri, gulir ke bawah sampai **Settings** → **Environment Variables**).
3. Tekan tombol hitam **Add Environment Variable** di kanan atas. Muncul jendela. Di **Type** pilih **Config** (bukan Secret: nilai yang diawali `VITE_` memang terlihat di browser dan bukan rahasia). Isi **Key** dan **Value**. Di **Environments** pilih semua (Production, Preview, Development) atau minimal **Production**. Tekan **Save**. Ulangi untuk tiap baris:
   - Key `VITE_SUPABASE_URL` · Value: Project URL dari 1B
   - Key `VITE_SUPABASE_PUBLISHABLE_KEY` · Value: publishable key dari 1B
   - Key `VITE_CONTACT_EMAIL` · Value: email yang boleh dihubungi orang tua, tampil di halaman Privasi. Sebaiknya bukan email pribadi. Kalau belum punya, isi dulu email Anda dan ganti nanti setelah langkah 6.
4. Di menu kiri, tekan **Deployments**. Di baris paling atas, tekan titik tiga **⋯** di ujung kanan → **Redeploy** → **Redeploy**.
5. Tunggu sampai status baris itu **Ready** (sekitar 1–2 menit).

**Cek di HP:** buka https://cari-kesalahannya.vercel.app → tekan **Masuk dengan Google** → muncul layar pilih akun Google → pilih akun → isi data awal → masuk ke Beranda. Kerjakan satu soal Matematika, lalu buka **Profil**: angka soal dikerjakan bertambah.

## 4. Jadikan Anda admin

Admin bisa memeriksa dan menyetujui soal. Anda harus sudah masuk ke app sekali (langkah 3).

1. Buka https://supabase.com/dashboard/project/_/sql/new. Muncul kotak kosong untuk mengetik.
2. Tempel baris ini. Hapus seluruh tulisan `email-anda@contoh.com` (termasuk kata `email-` di depannya), lalu ketik email Google yang Anda pakai di app. Tanda kutip `'` di kiri dan kanannya jangan dihapus:
   ```sql
   update profiles set role = 'admin' where id = (select id from auth.users where email = 'email-anda@contoh.com');
   ```
3. Tekan tombol hijau **Run** di kanan bawah kotak. Di bawahnya muncul **Success. No rows returned**. Kalau Supabase menanyakan konfirmasi, tekan **Run this query**.

**Cek:** di HP, tutup lalu buka lagi app → **Profil** → muncul tombol **Halaman admin**.

## 5. AI gratis dari Cloudflare (fitur foto PR)

Dua isian ini menyalakan Foto PR, petunjuk AI, batu loncatan, dan "Buat draf dengan AI". Paketnya gratis dan tidak perlu kartu. Jatahnya terisi lagi setiap jam 7 pagi WIB. Kalau habis, AI berhenti dengan pesan ramah dan tidak ada tagihan.

1. Buka https://dash.cloudflare.com/sign-up/workers-and-pages → daftar. Tetap di paket **Free**, jangan tekan Upgrade.
2. Buka https://dash.cloudflare.com/?to=/:account/ai/workers-ai → **Use REST API**.
3. Tekan **Create a Workers AI API Token** → **Create API Token** → **Copy API Token**. Jangan kirim ke chat.
4. Buka https://supabase.com/dashboard/project/_/functions/secrets. Di kartu **Add new secrets**:
   - **Key** `CLOUDFLARE_API_TOKEN` · **Value**: token dari nomor 3
   - **Add another** · **Key** `CLOUDFLARE_ACCOUNT_ID` · **Value**: **Account ID** dari halaman Cloudflare tadi
   - Kalau `AI_ENABLED` belum ada di daftar: **Add another** · **Key** `AI_ENABLED` · **Value** `true`
   - tekan **Save**.
5. Setelah Foto PR berhasil, hapus `GEMINI_API_KEY` dan `ANTHROPIC_API_KEY` dari daftar itu, lalu hapus kunci lamanya di https://aistudio.google.com/apikey dan https://platform.claude.com/keys/api-keys.

**Cek:**
- Di halaman secrets tadi, ketiga nama itu ada di daftar.
- Di HP: buka **Foto PR** → foto PR matematika sungguhan → hasil bacaan muncul dan bisa dibetulkan → **Benar, periksa** → muncul petunjuk 1 tanpa jawaban akhir.
- Foto benda lain (misalnya gelas): muncul "Ini sepertinya bukan PR".
- Batu loncatan: buka **Latihan** → Matematika → bab persamaan linear (kelas 8). Tekan baris yang benar 3 kali sampai pembahasan muncul → **Naik tangga pelan-pelan**. Tunggu beberapa detik: muncul "Anak tangga 1 dari 3" (bisa 2–4) dengan label "Dibuat oleh AI". Selesaikan semuanya → **Kembali ke soal awal** membuka soal yang tadi.

**Tombol darurat:** kalau AI perlu dihentikan, buka halaman secrets yang sama dan ubah `AI_ENABLED` menjadi `false`. Fitur foto berhenti dengan pesan ramah, sedangkan latihan bank soal tetap jalan.

## 6. Domain dan email

Tanpa langkah ini:
- login lewat email tidak sampai ke siswa (Supabase hanya mengirim ke anggota tim project), dan
- email pemberitahuan ke orang tua tidak terkirim.

Login Google tetap jalan. Langkah ini butuh biaya domain dan waktu tunggu, jadi boleh dikerjakan belakangan, tapi harus selesai sebelum uji coba ke siswa (T-34).

### 6A. Beli domain

**Sudah selesai pada 24 Des 2026** (domain `carikes.my.id`, dibeli di Hostinger; perpanjang tiap tahun).

1. Beli domain murah di registrar Indonesia mana pun (misalnya Niagahoster/Hostinger, Rumahweb, Domainesia). Contoh `carikes.my.id`, sekitar Rp 15.000–30.000 per tahun. Domain `.id` biasanya meminta foto KTP.
2. Di bawah ini, ganti `domain-anda` dengan domain yang Anda beli.

### 6B. Hubungkan domain ke Resend (layanan pengirim email)

**Sudah selesai dan diuji pada 24 Des 2026.**

1. Buka https://resend.com/signup → daftar.
2. Buka https://resend.com/domains → **Add Domain** → ketik domain Anda → **Add**.
3. Resend menampilkan daftar catatan DNS (biasanya 3–4 baris: TXT dan MX). Buka panel registrar domain Anda → menu **DNS** atau **Kelola DNS** → tambahkan setiap baris persis seperti di Resend (Type, Name, Value).
4. Kembali ke Resend → tekan **Verify DNS Records**. Tunggu sampai status **Verified**. Bisa beberapa menit sampai beberapa jam. Kalau macet lebih dari sehari, kirim screenshot ke Claude Code.
5. Buka https://resend.com/api-keys → **Create API Key** → nama `carikes` → **Add**. Salin kuncinya (diawali `re_`) ke catatan pribadi.

### 6C. Pakai Resend untuk email login di Supabase

**Sudah selesai dan diuji pada 24 Des 2026.**

1. Buka https://supabase.com/dashboard/project/_/auth/smtp
2. Nyalakan sakelar **Enable custom SMTP**. Isi:
   - **Sender email**: `halo@domain-anda`
   - **Sender name**: `carikes`
   - **Host**: `smtp.resend.com`
   - **Port number**: `465`
   - **Username**: `resend`
   - **Password**: kunci API Resend dari 6B
3. Tekan **Save changes**.
4. Buka https://supabase.com/dashboard/project/_/auth/rate-limits. Di baris batas email per jam, ubah menjadi `100` → **Save changes**.

### 6D. Email ke orang tua

**Sudah selesai dan diuji pada 24 Des 2026.** Alamat pengirim `halo@carikes.my.id` tidak bisa menerima email; kontak di halaman Privasi memakai Gmail khusus carikes.

1. Buka https://supabase.com/dashboard/project/_/functions/secrets. Tambahkan tiga baris (pakai **Add another**), lalu **Save**:
   - `RESEND_API_KEY` = kunci API Resend dari 6B
   - `EMAIL_FROM` = `carikes <halo@domain-anda>`
   - `SITE_URL` = `https://cari-kesalahannya.vercel.app`
2. Kalau di langkah 3 Anda mengisi `VITE_CONTACT_EMAIL` dengan email pribadi, ganti sekarang di Vercel menjadi `halo@domain-anda`, lalu **Redeploy** lagi.

### 6E. Penghapus foto otomatis

**Sudah selesai dan diuji pada 24 Des 2026.** Ulangi hanya kalau pindah ke proyek Supabase baru.

Setiap hari pukul 03.00 WIB, Supabase menghapus foto PR yang sudah lebih dari 7 hari. Hasil bacaan soalnya tetap tersimpan. Penghapus ini butuh satu kata sandi.

1. Buka https://supabase.com/dashboard/project/_/sql/new → tempel baris di bawah. Ganti `REF` dengan project ref (1B) → **Run**. Supabase membuat kata sandinya sendiri:
   ```sql
   select vault.create_secret('https://REF.supabase.co', 'project_url')
   where not exists (select 1 from vault.secrets where name = 'project_url');
   select vault.create_secret(encode(extensions.gen_random_bytes(24), 'hex'), 'cron_secret')
   where not exists (select 1 from vault.secrets where name = 'cron_secret');
   select decrypted_secret as salin_ini from vault.decrypted_secrets where name = 'cron_secret';
   ```
2. Salin hasil di kolom `salin_ini`. Jangan ditempel di chat.
3. Buka https://supabase.com/dashboard/project/_/functions/secrets → **Key** `CRON_SECRET`, **Value** hasil salinan tadi → **Save**.

**Cek langkah 6:**
- Status domain di https://resend.com/domains **Verified**.
- Di HP, keluar dari app → masuk lewat link email memakai alamat lain (misalnya email keluarga): emailnya sampai (cek juga folder Spam).
- Buat akun uji dengan link email dan isi **Email orang tua atau wali** dengan email Anda sendiri. Email "Anak Anda mendaftar di carikes" masuk. Klik **hapus data** di email itu → centang → **Hapus semua data** → muncul "Data sudah dihapus". Masuk lagi dengan email akun uji: app meminta data awal dari nol.
- Kalau email orang tua gagal, Beranda siswa menampilkan kotak "Email ke orang tuamu belum terkirim" dengan tombol **Kirim lagi**. Biasanya artinya secret di 6D belum lengkap.
- Penghapus foto: jalankan SQL ini **dua kali** dengan jeda 10 detik di https://supabase.com/dashboard/project/_/sql/new. Kolom `hasil` harus **BERHASIL**. (Status "succeeded" di halaman Cron tidak cukup: itu hanya berarti panggilannya terkirim.)
  ```sql
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/cleanup-photos',
    headers := jsonb_build_object('Content-Type', 'application/json', 'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'cron_secret')),
    body := '{}'::jsonb);
  select case when status_code = 200 then 'BERHASIL' when status_code = 401 then 'KATA SANDI BEDA' else 'GAGAL ' || coalesce(status_code::text, error_msg) end as hasil
  from net._http_response order by id desc limit 1;
  ```

---

## 7. Periksa bank soal dan uji foto sungguhan (T-32)

**Bank soal sudah lengkap.** Setiap bab dari kelas 7 sampai 12 punya minimal 20 soal, dan semuanya sudah disetujui atas perintah Anda (24 Des 2026). Soal ditulis dan diperiksa oleh Claude Code dan tes otomatis, belum oleh guru. Yang tersisa untuk Anda: bagian C.

**A. Minta guru melihat contoh soal (disarankan, tidak wajib)**
1. Buka app → **Profil** → **Halaman admin** → saringan **Disetujui**.
2. Pilih **Mapel**, lalu pilih **Bab**. Tekan **Ubah** pada satu soal, lalu buka tab **Pratinjau**.
3. Kalau ada yang kurang pas, buka tab **Isian**, betulkan, lalu **Simpan perubahan**.

**B. Kalau siswa atau guru menemukan soal yang keliru**

Kirim fotonya ke Claude Code, satu soal per pesan, atau betulkan sendiri lewat bagian A. Perubahan Anda tidak akan tertimpa pembaruan berikutnya.

**C. Uji foto dengan 15 PR sungguhan**
1. Siapkan 15 lembar PR tulisan tangan siswa: 5 hitungan (Matematika/Fisika), 5 karangan atau kalimat (Bahasa Indonesia/Inggris), 5 kode atau esai singkat (Informatika, IPS).
2. Satu per satu: buka **Foto PR** → foto → lihat hasil bacaan. Lanjutkan sampai petunjuk muncul.
3. Untuk setiap foto, isi satu baris di file `docs/UJI-FOTO.md` (bisa juga ditulis di kertas atau di chat).
4. Kirim catatan Anda ke Claude Code: `Ini hasil uji foto T-32: ...`. Claude Code akan mengisi file itu dan menindaklanjuti masalahnya. Jangan kirim foto wajah atau nama siswa.

**Cek:** buka **Beranda** dengan akun SMP, lalu ganti jenjang ke SMA di **Pengaturan**. Setiap bab bisa dibuka dan berisi minimal 20 soal.

---

## 8. Kunci cadangan (T-33)

**Sudah selesai pada 24 Des 2026.** Langkah di bawah hanya perlu diulang kalau kunci rahasia hilang atau bocor.

Seminggu sekali data app disalin dan dikunci. Anda memegang kuncinya. Cukup dikerjakan sekali.

1. Buka https://cari-kesalahannya.vercel.app/admin/cadangan → tekan **Buat kunci**.
2. Tekan **Salin kunci rahasia** → simpan di catatan pribadi. Kunci ini diawali `AGE-SECRET-KEY-`. **Jangan** ditempel di chat.
3. Centang **Kunci rahasia sudah saya simpan** → tekan **Salin kunci publik**. Kunci ini diawali `age1` dan bukan rahasia.
4. Tempel kunci publik di chat Claude Code. Claude Code memasangnya dan membuat cadangan pertama.

**Cek:** https://github.com/jamilalfathan200-droid/cari-kesalahannya/actions/workflows/backup.yml bertanda centang hijau, dan di dalamnya ada berkas `carikes-...`.

Cara melihat error, biaya AI, dan memulihkan cadangan: [OPERASIONAL.md](OPERASIONAL.md).

---

## Belum ada di versi ini

Semua fitur sudah dibuat. Uji foto (langkah 7C) dihentikan atas keputusan pemilik. Yang tersisa: pemeriksaan akhir dan uji coba bersama siswa (T-34).

