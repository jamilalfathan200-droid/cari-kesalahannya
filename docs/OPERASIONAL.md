# Operasional carikes

Pegangan untuk pemilik saat aplikasi sudah dipakai siswa. Kalau ragu, kirim screenshot ke Claude Code. Tutup dulu bagian yang berisi kunci atau kata sandi.

## Kalau siswa bilang ada yang error

1. **Fitur foto atau AI:** buka https://supabase.com/dashboard/project/_/functions → pilih fungsinya → **Logs**. Membaca foto = `read-photo`, memeriksa jawaban = `check-work`, petunjuk = `next-hint`, bimbingan = `guide-step`, batu loncatan = `stepping-stones`, rangkum materi = `read-page`, soal dari materi = `make-quiz`, tanya tutor = `ask-tutor`, email kabar ke orang tua = `announce-study-ai`, email orang tua = `notify-parent`.
2. **Aplikasi tidak bisa dibuka:** buka https://vercel.com/alfadev/cari-kesalahannya/deployments. Baris paling atas harus **Ready**. Kalau **Error**, tekan titik tiga **⋯** pada baris **Ready** terakhir → **Instant Rollback**.
3. **Tidak bisa masuk:** buka https://supabase.com/dashboard/project/_/logs/auth-logs.
4. **Semua halaman gagal memuat data:** buka https://supabase.com/dashboard/project/_. Proyek gratis bisa berstatus **Paused** kalau lama tidak dipakai. Tekan **Restore project** atau **Resume project**.

**Rangkum materi dan Tanya tutor** terbuka per siswa setelah orang tuanya diberi tahu. Kalau ada siswa lama yang belum bisa memakainya: **Profil** → **Halaman admin** → **Kabar ortu** → **Kirim email dan buka fiturnya**.

Laporan siswa lewat tombol **Laporkan** ada di app: **Profil** → **Halaman admin** → **Laporan**.

## Mematikan AI (keadaan darurat)

1. Buka https://supabase.com/dashboard/project/_/functions/secrets
2. Ubah `AI_ENABLED` menjadi `false` → **Save**.

Fitur foto berhenti dengan pesan ramah. Latihan bank soal tetap jalan. Untuk menyalakan lagi, ubah menjadi `true`.

## Melihat pemakaian AI

Buka https://supabase.com/dashboard/project/_/sql/new, tempel, lalu tekan **Run**. Hasilnya jumlah panggilan, bukan rupiah. Tagihan rupiah ada di https://console.cloud.google.com/billing.

**Bulan ini, dibanding batas bulanan** (batas bawaan 5.000, diatur lewat `AI_MONTHLY_CALL_LIMIT`, bulan dihitung menurut WIB):

```sql
select count(*) as panggilan_bulan_ini
from ai_usage
where created_at >= date_trunc('month', now() at time zone 'Asia/Jakarta') at time zone 'Asia/Jakarta';
```

**Per minggu, 8 minggu terakhir:**

```sql
select date_trunc('week', created_at at time zone 'Asia/Jakarta')::date as minggu,
       function_name as fitur,
       count(*) as panggilan,
       count(distinct user_id) as siswa
from ai_usage
where created_at > now() - interval '8 weeks'
group by 1, 2
order by 1 desc, 3 desc;
```

## Memeriksa pengaturan

Buka https://github.com/jamilalfathan200-droid/cari-kesalahannya/actions/workflows/settings.yml → **Run workflow** → **Run workflow**. Setelah selesai, klik barisnya: pengaturan Supabase yang belum ada tertulis sebagai peringatan, lengkap dengan akibatnya. Isinya tidak pernah ditampilkan.

## Cadangan data

- Dibuat otomatis setiap Minggu dini hari, disimpan 14 hari di https://github.com/jamilalfathan200-droid/cari-kesalahannya/actions/workflows/backup.yml. Untuk membuat sekarang: **Run workflow**.
- Isinya akun, riwayat latihan, hasil bacaan foto, dan semua soal. **Foto PR tidak ikut**, karena foto memang dihapus setelah 7 hari.
- Berkasnya bisa diunduh siapa pun karena repo publik, tetapi terkunci. Hanya **kunci rahasia** Anda yang bisa membukanya. Kalau kunci itu hilang, buat kunci baru di **Halaman admin** → **Cadangan**; cadangan lama tidak bisa dibuka lagi. Kalau kunci itu bocor, buat kunci baru dan hapus semua berkas cadangan lama di halaman GitHub tadi.
- GitHub mengirim email kalau pembuatan cadangan gagal. GitHub juga menghentikan jadwal otomatis kalau repo tidak berubah selama 60 hari. Kalau itu terjadi, buka halaman tadi dan tekan **Enable workflow**.

### Memulihkan cadangan (butuh komputer dan orang yang paham terminal)

Data dipulihkan ke proyek Supabase **baru**, bukan ke proyek yang masih berisi akun. Skripnya menolak kalau proyek tujuan sudah punya akun.

1. Unduh berkas cadangan dari GitHub, lalu ekstrak. Hasilnya `carikes.sql.gz.age`.
2. Buat proyek Supabase baru (LANGKAH-PEMILIK langkah 1). Ganti tiga secret di GitHub dengan milik proyek baru, lalu jalankan workflow **Database** dan **Edge Functions**.
3. Di komputer yang punya `age` dan `psql`, simpan kunci rahasia di berkas `kunci.txt`, lalu:
   ```bash
   age -d -i kunci.txt carikes.sql.gz.age | gunzip > carikes.sql
   ```
   ```bash
   read -rs DB_URL && export DB_URL
   ```
   Tempel connection string proyek baru (**Connect** → **Session pooler**), tekan Enter, lalu:
   ```bash
   scripts/restore-backup.sh carikes.sql
   ```
4. Ulangi LANGKAH-PEMILIK langkah 2, 3, 5, dan 6 untuk proyek baru, lalu hapus `carikes.sql` dan `kunci.txt` dari komputer.

Pemulihan ini sudah diuji di database lokal pada 24 Des 2026: akun, riwayat, dan 5.452 soal kembali sama persis. Belum pernah diuji ke proyek Supabase sungguhan.
