# Langkah untuk pemilik (alfadev)

Kodenya sudah siap. Yang tersisa adalah pengaturan di akun-akun Anda, yang hanya bisa Anda klik sendiri. Kerjakan **urut dari atas**. Setiap langkah punya cara mengecek hasilnya tanpa terminal.

Aturan keamanan untuk semua langkah:
- Kata sandi, token, dan kunci API **hanya** diketik di Supabase, GitHub, Vercel, Google, atau Resend. Jangan pernah ditempel di chat.
- Kalau ada layar yang berbeda dari panduan ini, kirim screenshot ke Claude Code (tutup dulu bagian yang berisi kunci).

Selama langkah 6 belum selesai, app di Vercel tetap berjalan sebagai prototipe dengan data contoh. Jadi Anda tidak merusak apa pun dengan mengerjakan langkah 1-5 pelan-pelan.

---

## 1. Project Supabase (T-12)

1. Buka https://supabase.com → **Start your project** → masuk dengan GitHub.
2. **New project**: nama `cari-kesalahannya`, region **Southeast Asia (Singapore)**. Buat kata sandi database yang kuat, simpan di pengelola kata sandi.
3. Tunggu sampai selesai. Buka **Project Settings → API**. Catat **Project URL** dan **publishable key** (atau **anon key**). Keduanya baru dipakai di langkah 6.
4. Catat **project ref**: bagian acak di Project URL, misalnya `abcdefghijkl` dari `https://abcdefghijkl.supabase.co`.
5. Supabase → foto profil kanan atas → **Account preferences → Access Tokens → Generate new token**. Nama: `github-carikes`. Salin token-nya.
6. GitHub → repo `cari-kesalahannya` → **Settings → Secrets and variables → Actions → New repository secret**. Buat tiga secret:
   - `SUPABASE_ACCESS_TOKEN` = token dari langkah 5
   - `SUPABASE_DB_PASSWORD` = kata sandi database dari langkah 2
   - `SUPABASE_PROJECT_REF` = project ref dari langkah 4
7. GitHub → **Actions → Database → Run workflow**. Tunggu centang hijau. Ini membuat semua tabel dan mengisi bab serta soal awal.
8. GitHub → **Actions → Edge Functions → Run workflow**. Tunggu centang hijau. Ini memasang fungsi AI di server.

**Cek:** Supabase → **Table Editor**: ada tabel `chapters` berisi 267 baris dan `items` berisi 95 baris. Supabase → **Edge Functions**: ada `read-photo`, `check-work`, `next-hint`, `check-step`, `draft-items`.

Setelah ini, setiap perubahan database atau fungsi yang di-push ke GitHub terpasang otomatis.

## 2. Kunci AI Gemini (T-24)

1. Buka https://aistudio.google.com → masuk → **Get API key** → **Create API key** → pilih (atau buat) project Google Cloud `cari-kesalahannya`.
2. Google Cloud Console → **Billing**: aktifkan penagihan untuk project itu. Lalu **Billing → Budgets & alerts → Create budget** sebesar Rp 300.000 per bulan, dengan peringatan ke email Anda.
3. Buka https://ai.google.dev/pricing. Catat nama model **Flash** terbaru, misalnya `gemini-2.5-flash`.
4. Supabase → **Edge Functions → Secrets** (atau **Project Settings → Edge Functions**). Tambahkan empat secret:
   - `GEMINI_API_KEY` = kunci dari langkah 1
   - `AI_MODEL` = nama model dari langkah 3
   - `AI_ENABLED` = `true`
   - `AI_MONTHLY_CALL_LIMIT` = `5000`

**Cek:** keempat nama itu terlihat di daftar Secrets.

Tombol darurat: kalau biaya AI terasa terlalu besar, ubah `AI_ENABLED` menjadi `false`. Fitur foto berhenti dengan pesan ramah, sedangkan latihan bank soal tetap jalan.

## 3. Domain dan email (T-27)

Tanpa langkah ini, Supabase hanya mengirim email masuk ke anggota tim project, dan jumlahnya sangat sedikit per jam. Siswa tidak akan menerima link masuk.

1. Beli domain murah, misalnya `.my.id` (sekitar Rp 15.000–30.000 per tahun) di registrar Indonesia mana pun. Domain `.id` biasanya meminta foto KTP saat mendaftar.
2. Buka https://resend.com → daftar → **Domains → Add Domain** → masukkan domain Anda.
3. Resend menampilkan beberapa catatan DNS (biasanya TXT dan MX). Salin semuanya ke halaman pengaturan DNS di registrar. Tunggu sampai status di Resend menjadi **Verified**. Ini bisa memakan waktu beberapa menit sampai beberapa jam.
4. Resend → **API Keys → Create API Key** → salin kuncinya.
5. Supabase → **Authentication → Emails → SMTP Settings** → aktifkan **Custom SMTP**:
   - Host: `smtp.resend.com`
   - Port: `465`
   - Username: `resend`
   - Password: kunci API dari langkah 4
   - Sender email: `halo@domain-anda` · Sender name: `carikes`
6. Supabase → **Authentication → Rate Limits**: naikkan batas email per jam, misalnya 100.
7. Supabase → **Edge Functions → Secrets**: tambahkan
   - `RESEND_API_KEY` = kunci API dari langkah 4
   - `EMAIL_FROM` = `carikes <halo@domain-anda>`
   - `SITE_URL` = alamat app, misalnya `https://cari-kesalahannya.vercel.app`

   Ketiganya dipakai untuk email ke orang tua.
8. Buat satu kata sandi acak untuk penghapus foto otomatis: minimal 30 huruf dan angka campur, misalnya dari pengelola kata sandi (password manager). Simpan dulu di catatan Anda sendiri, jangan di chat.
   - Supabase → **Edge Functions → Secrets** → tambahkan `CRON_SECRET` = kata sandi itu.
   - Supabase → **SQL Editor** → **New query** → tempel dua baris ini, ganti `REF` dengan Project ref (langkah 1) dan `KATA-SANDI` dengan kata sandi yang sama → **Run**:
     ```sql
     select vault.create_secret('https://REF.supabase.co', 'project_url');
     select vault.create_secret('KATA-SANDI', 'cron_secret');
     ```
   Setiap hari pukul 03.00 WIB, Supabase menghapus foto PR yang sudah lebih dari 7 hari. Hasil bacaan soalnya tetap tersimpan.

**Cek:**
- Status domain di Resend **Verified**, dan SMTP di Supabase tersimpan.
- Supabase → **Integrations → Cron** (atau **Database → Cron Jobs**) → ada job `cleanup-photos`. Besok pagi, di tab **History** job itu berstatus **succeeded**.

## 4. Login Google (T-17, langkah 1-5)

1. Buka https://console.cloud.google.com → pilih project `cari-kesalahannya` (sama dengan langkah 2).
2. **APIs & Services → OAuth consent screen**: tipe **External**, nama app `carikes`, email Anda, simpan.
   Lalu buka **Audience** → **Publish app** → **Confirm**. Kalau dilewati, status app tetap "Testing" dan hanya akun yang didaftarkan sebagai test user yang bisa masuk dengan Google.
3. **Credentials → Create credentials → OAuth client ID → Web application**. Di **Authorized redirect URIs**, tempel *Callback URL* dari Supabase (**Authentication → Sign In / Providers → Google**).
4. Salin **Client ID** dan **Client secret** ke Supabase **Authentication → Sign In / Providers → Google** → aktifkan → simpan.
5. Supabase → **Authentication → URL Configuration**:
   - Site URL = `https://cari-kesalahannya.vercel.app`
   - Redirect URLs: tambahkan `https://cari-kesalahannya.vercel.app/**` dan `http://localhost:5173/**`

**Cek:** di Supabase, Google berstatus **Enabled**.

## 5. Jadikan Anda admin (T-19)

Langkah ini dikerjakan setelah langkah 6, karena Anda perlu masuk ke app sekali dulu.

1. Buka app → masuk → isi data awal.
2. Supabase → **SQL Editor** → jalankan, dengan email Anda:
   `update profiles set role = 'admin' where id = (select id from auth.users where email = 'email-anda@contoh.com');`

**Cek:** buka app → **Profil** → muncul tombol **Halaman admin**.

## 6. Nyalakan app sungguhan (T-17, langkah 6)

Ini langkah terakhir. Setelah ini app memakai database, login, dan AI sungguhan.

1. Vercel → project `cari-kesalahannya` → **Settings → Environment Variables**. Tambahkan:
   - `VITE_SUPABASE_URL` = Project URL (langkah 1.3)
   - `VITE_SUPABASE_PUBLISHABLE_KEY` = publishable key (langkah 1.3)
   - `VITE_CONTACT_EMAIL` = email kontak yang tampil di halaman Privasi untuk orang tua, misalnya `halo@domain-anda` (langkah 3). Sebaiknya bukan email pribadi.
2. **Deployments** → titik tiga di deploy teratas → **Redeploy**.

**Cek di HP:**
- Buka app → **Masuk dengan Google** membuka layar pilih akun.
- Masuk dengan link email memakai alamat lain (misalnya email keluarga): emailnya sampai.
- Kerjakan satu soal Matematika, lalu buka **Profil**: angka soal dikerjakan bertambah.
- **Foto PR**: foto PR matematika sungguhan. Hasil bacaannya muncul dan bisa dibetulkan. Setelah "Benar, periksa", muncul petunjuk 1 tanpa jawaban akhir.
- Foto benda lain (misalnya gelas): muncul "Ini sepertinya bukan PR".
- Batu loncatan: buka **Latihan** → Matematika → bab persamaan linear (kelas 8). Tekan baris yang benar 3 kali sampai pembahasan muncul → **Naik tangga pelan-pelan**. Tunggu beberapa detik: muncul "Anak tangga 1 dari 3" (bisa 2-4) dengan label "Dibuat oleh AI". Anak tangga pertama berupa cerita sehari-hari. Selesaikan semuanya → **Kembali ke soal awal** membuka soal yang tadi.
- Buat akun uji dengan link email, dan isi **Email orang tua atau wali** dengan email Anda sendiri. Email "Anak Anda mendaftar di carikes" masuk ke kotak masuk Anda (cek juga folder Spam). Klik **hapus data** di email itu → centang → **Hapus semua data** → muncul "Data sudah dihapus". Masuk lagi dengan email akun uji: app meminta data awal dari nol, riwayat lama tidak ada.
- Kalau email orang tua gagal terkirim, Beranda siswa menampilkan kotak "Email ke orang tuamu belum terkirim" dengan tombol **Kirim lagi**. Biasanya artinya secret di langkah 3.7 belum lengkap.

Lalu kerjakan langkah 5 (admin).

---

## Belum ada di versi ini

Semua fitur sudah dibuat. Yang tersisa adalah pemeriksaan dan persiapan rilis: tes otomatis (T-30), aksesibilitas dan kecepatan di HP murah (T-31), mengisi bank soal dan uji foto sungguhan (T-32), pengaturan produksi dan cadangan (T-33), lalu pemeriksaan akhir bersama siswa (T-34).

