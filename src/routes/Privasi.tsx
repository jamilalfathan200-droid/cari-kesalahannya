import type { ReactNode } from 'react'
import { PageHeader } from '@/components/layout/PageHeader'

// Text for PRD F-10, approved by the owner on 2026-12-25. At the owner's request the
// study tools were added (T-68) and the parent email dropped (T-72) on 2026-12-30.
// The contact email comes from VITE_CONTACT_EMAIL. Plain words: students and parents
// both read it.

function Part({
  id,
  title,
  children,
}: {
  id: string
  title: string
  children: ReactNode
}) {
  return (
    <section aria-labelledby={id} className="mt-7">
      <h2 id={id} className="text-lg font-semibold">
        {title}
      </h2>
      <div className="mt-2 space-y-2 [&_li]:mt-1.5 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </section>
  )
}

// Set VITE_CONTACT_EMAIL in Vercel (docs/LANGKAH-PEMILIK.md).
const contact =
  import.meta.env.VITE_CONTACT_EMAIL || '[email kontak belum diisi]'

export default function Privasi() {
  return (
    <>
      <PageHeader title="Aturan pakai dan privasi" back="/" />
      <p className="text-muted-foreground mt-3 text-sm">
        Terakhir diubah 30 Desember 2026. Yang baru: Rangkum materi, Tanya tutor
        AI, dan email orang tua tidak diminta lagi.
      </p>
      <p className="mt-4">
        carikes (Cari Kesalahannya) dipakai siswa SMP dan SMA, jadi kami hanya
        menyimpan data yang benar-benar perlu. Halaman ini menjelaskan data apa
        saja, untuk apa, berapa lama, dan apa hak orang tua.
      </p>

      <Part id="disimpan" title="Data yang kami simpan">
        <ul>
          <li>
            Email untuk masuk, atau akun Google kalau masuk dengan Google.
          </li>
          <li>Nama panggilan, jenjang, kelas, dan mapel pilihan.</li>
          <li>
            Kapan kamu mencentang izin. Email orang tua tidak diminta lagi; yang
            dulu sudah diisi masih tersimpan sampai akunnya dihapus.
          </li>
          <li>
            Riwayat latihan: soal yang dikerjakan, benar atau salah, dan jenis
            kesalahannya.
          </li>
          <li>Foto PR, teks yang terbaca dari foto, dan petunjuk dari AI.</li>
          <li>
            Laporan yang kamu kirim lewat tombol Laporkan, bersama tulisan AI
            yang kamu laporkan.
          </li>
        </ul>
        <p>
          Halaman buku atau file yang kamu rangkum, rangkumannya, soal yang
          dibuat darinya, dan percakapanmu dengan tutor AI tidak kami simpan.
        </p>
      </Part>

      <Part id="tidak-diminta" title="Yang tidak kami minta">
        <p>
          Nomor HP, alamat, nama sekolah, email orang tua, dan foto wajah. Data
          lokasi di dalam foto dihapus di HP-mu sebelum foto dikirim. Fotolah
          kertas PR saja.
        </p>
      </Part>

      <Part id="untuk-apa" title="Untuk apa">
        <ul>
          <li>Supaya kamu bisa masuk dan progresmu tidak hilang.</li>
          <li>Supaya soal yang muncul sesuai jenjang dan kelasmu.</li>
          <li>
            Supaya kamu bisa melihat hasil dan kesalahan yang paling sering
            muncul.
          </li>
          <li>Supaya AI bisa membaca foto PR dan memberi petunjuk.</li>
          <li>
            Supaya AI bisa merangkum materi, membuat soal, dan menjawab
            pertanyaan pelajaranmu.
          </li>
        </ul>
        <p>Data tidak dijual dan tidak dipakai untuk iklan.</p>
      </Part>

      <Part id="berapa-lama" title="Berapa lama disimpan">
        <ul>
          <li>Foto PR: dihapus otomatis 7 hari setelah dikirim.</li>
          <li>
            Teks dari foto, riwayat latihan, dan data akun: sampai akun dihapus.
          </li>
        </ul>
        <p>
          Kalau akun dihapus, semua data di atas ikut dihapus, termasuk foto
          yang belum 7 hari.
        </p>
        <p>
          Seminggu sekali kami membuat salinan cadangan yang terkunci, tanpa
          foto. Salinan itu terhapus otomatis setelah 14 hari, jadi data yang
          dihapus hilang juga dari sana.
        </p>
      </Part>

      <Part id="siapa" title="Siapa yang bisa melihat">
        <ul>
          <li>Kamu sendiri, setelah masuk.</li>
          <li>
            Tim carikes bisa melihat soal dan laporan, tetapi tidak bisa melihat
            foto PR.
          </li>
        </ul>
        <p>Layanan yang kami pakai untuk menjalankan carikes:</p>
        <ul>
          <li>Supabase: menyimpan data dan mengurus login.</li>
          <li>
            Cloudflare Workers AI: membaca foto PR, memeriksa jawaban, menyusun
            petunjuk, merangkum halaman buku, membuat soal, dan menjawab di
            Tanya tutor. Menurut Cloudflare, kiriman ini tidak disimpan setelah
            dijawab dan tidak dipakai untuk melatih AI. Yang dikirim hanya foto
            atau halaman yang kamu pilih, teks soal dan rangkuman, tulisan yang
            kamu ketik, jenjang, dan kelas, tanpa nama atau email.
          </li>
          <li>Vercel: tempat aplikasi ini berjalan.</li>
          <li>
            GitHub: menyimpan salinan cadangan yang terkunci. Hanya tim carikes
            yang punya kuncinya.
          </li>
          <li>Resend: mengirim email masuk.</li>
        </ul>
      </Part>

      <Part id="pakai-ai" title="Memakai AI dengan aman">
        <ul>
          <li>
            Petunjuk dan tanggapan di Foto PR, hasil Rangkum materi, dan jawaban
            Tanya tutor ditulis oleh AI, bukan manusia. Bagian itu selalu diberi
            label AI.
          </li>
          <li>
            AI bisa salah. Cocokkan dengan buku atau tanya gurumu kalau ragu.
          </li>
          <li>
            Jangan menulis nama lengkap, alamat, nomor HP, atau kata sandi di
            kotak jawaban atau pertanyaan. Tutup nama di kertas PR sebelum
            memotret.
          </li>
          <li>
            Kalau jawaban AI keliru atau membuatmu tidak nyaman, tekan Laporkan.
            Tim carikes membaca laporan itu.
          </li>
          <li>
            AI bukan tempat curhat. Untuk masalah pribadi, bicara dengan orang
            tua, guru BK, atau orang dewasa yang kamu percaya.
          </li>
        </ul>
      </Part>

      <Part id="aturan-pakai" title="Aturan pakai">
        <ul>
          <li>
            Pakai carikes untuk belajar. Yang boleh difoto atau diunggah hanya
            soal, pekerjaanmu, dan materi pelajaran untuk belajarmu sendiri.
          </li>
          <li>
            Jangan mengirim foto orang, data pribadi orang lain, atau isi yang
            kasar, tidak senonoh, atau melanggar hukum.
          </li>
          <li>
            Jangan memakai AI di sini untuk menipu, mengganggu, atau menyakiti
            orang lain. Jangan mencoba membobol atau mengakali pengamannya.
          </li>
          <li>
            Hasil periksa AI untuk latihan saja, bukan untuk menentukan nilai
            rapor atau kelulusan.
          </li>
          <li>Akun yang melanggar aturan ini bisa kami tutup.</li>
        </ul>
      </Part>

      <Part id="hak-orang-tua" title="Hak orang tua atau wali">
        <p>
          Sesuai UU Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi, data
          anak diproses dengan izin orang tua atau wali. Orang tua berhak:
        </p>
        <ul>
          <li>tahu data apa yang disimpan dan meminta salinannya;</li>
          <li>meminta data diperbaiki;</li>
          <li>menarik izin dan meminta semua data anak dihapus.</li>
        </ul>
        <p>
          Cara paling cepat untuk menghapus: buka Pengaturan di akun anak, lalu
          Hapus semua dataku. Link hapus data di email lama dari carikes juga
          masih berlaku. Untuk permintaan lain, kirim email ke{' '}
          <span className="font-semibold">{contact}</span>.
        </p>
      </Part>

      <Part id="hak-siswa" title="Hakmu sebagai siswa">
        <p>
          Ubah nama panggilan, kelas, dan mapel pilihan di Pengaturan. Hapus
          semua datamu kapan saja lewat Pengaturan, lalu Hapus semua dataku.
        </p>
      </Part>

      <Part id="perubahan" title="Kalau kebijakan ini berubah">
        <p>
          Tanggal dan isi perubahannya kami tulis di bagian atas halaman ini.
        </p>
      </Part>

      <Part id="kontak" title="Kontak">
        <p>
          Pertanyaan tentang data:{' '}
          <span className="font-semibold">{contact}</span>
        </p>
      </Part>
    </>
  )
}
