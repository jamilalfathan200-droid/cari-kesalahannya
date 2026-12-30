import { expect, test } from '@playwright/test'
import { FIXTURES, OUT, PROTO as BASE, harness } from '../support/harness.ts'

const { problems, audit } = harness()
const profile = {
  id: 'user-prototype',
  nickname: 'Dian',
  level: 'SMP',
  grade: 8,
  elective_subject_ids: [],
  role: 'student',
  parent_email: 'wali@example.com',
  parent_token: 'x',
  consent_at: '2026-12-17',
  parent_notified_at: '2026-12-17',
  created_at: '2026-12-17',
}

test('Rangkum materi dan Tanya tutor: tertutup sebelum orang tua diberi kabar, lalu terbuka', async ({
  page,
}) => {
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  page.on(
    'console',
    (m) => m.type() === 'error' && problems.push('console: ' + m.text()),
  )
  const shot = (name: string) =>
    page.screenshot({ path: `${OUT}/study-ai-${name}.png`, fullPage: true })
  const as = (told: boolean, admin = false) =>
    page.evaluate(
      ([pr, told, admin]) =>
        localStorage.setItem(
          'carikes.prototype',
          JSON.stringify({
            entered: true,
            profile: { ...pr, study_ai_notice_at: told ? '2026-12-30' : null },
            admin,
            view: 'sample',
          }),
        ),
      [profile, told, admin] as const,
    )
  await page.goto(BASE + '/masuk')

  // Before the notice: no link to either, and a typed address stays closed.
  await as(false)
  await page.goto(BASE + '/')
  await page
    .getByRole('link', { name: 'Baca aturan pakai dan privasi yang baru' })
    .waitFor()
  await audit(page, 'beranda sebelum kabar')
  await page.goto(BASE + '/foto')
  await page.getByRole('heading', { name: 'Foto PR' }).waitFor()
  await expect(page.getByRole('link', { name: /^Rangkum/ })).toHaveCount(0)
  await page.goto(BASE + '/materi/ch-matematika-8-4')
  await page.getByRole('heading', { name: 'Ringkasnya' }).waitFor()
  await expect(page.getByRole('link', { name: 'Tanya tutor AI' })).toHaveCount(
    0,
  )
  for (const path of ['/halaman', '/tanya/ch-matematika-8-4']) {
    await page.goto(BASE + path)
    await page.getByText('Fitur ini belum dibuka').waitFor()
    await audit(page, `${path} siswa`)
  }
  await shot('tertutup')

  // After it: the first card on Beranda leads to the tool.
  await as(true)
  await page.goto(BASE + '/')
  await page.getByRole('link', { name: /Rangkum materi/ }).click()
  await page.getByRole('heading', { name: 'Rangkum materi' }).waitFor()
  // A broken file is refused; a PDF asks which pages.
  const upload = page.locator('input[type=file][accept*=pdf]')
  await upload.setInputFiles(FIXTURES + 'bukan-foto.txt')
  await page.getByText('File ini tidak bisa dibuka.').waitFor()
  await audit(page, '/halaman kosong')
  await shot('unggah')
  await upload.setInputFiles(FIXTURES + 'buku-uji.pdf')
  const to = page.getByLabel('Sampai halaman')
  await expect(to).toHaveValue('3')
  await to.fill('99')
  await page.getByRole('button', { name: 'Ambil halaman ini' }).click()
  await page.getByText('Isi angka dari 1 sampai 3').waitFor()
  await audit(page, '/halaman pdf')
  await shot('pdf')
  await to.fill('3')
  await page.getByRole('button', { name: 'Ambil halaman ini' }).click()
  /** Share of dark pixels per half of a page: an empty page has none. */
  const ink = (n: number) =>
    page.getByRole('img', { name: `Halaman ${n}` }).evaluate(async (el) => {
      const img = el as HTMLImageElement
      await img.decode()
      const c = document.createElement('canvas')
      c.width = img.naturalWidth
      c.height = img.naturalHeight
      const ctx = c.getContext('2d')!
      ctx.drawImage(img, 0, 0)
      const { data } = ctx.getImageData(0, 0, c.width, c.height)
      const half = [0, 0]
      for (let i = 0; i < data.length; i += 4)
        if (data[i] < 100) half[i < data.length / 2 ? 0 : 1]++
      return { height: c.height, top: half[0] > 5000, bottom: half[1] > 5000 }
    })
  // Page 3 is a JPEG 2000 scan.
  expect(await ink(1)).toEqual({ height: 1600, top: true, bottom: false })
  expect(await ink(2)).toEqual({ height: 1600, top: false, bottom: true })
  expect(await ink(3)).toEqual({ height: 1600, top: true, bottom: false })
  await page.getByRole('button', { name: 'Hapus halaman 3' }).click()
  // Two photos at once join the PDF pages.
  await page
    .locator('input[type=file][multiple]:not([accept*=pdf])')
    .setInputFiles([FIXTURES + 'foto-uji.jpg', FIXTURES + 'foto-uji.jpg'])
  await page.getByRole('button', { name: 'Rangkum 4 halaman' }).click()
  await page.getByText('Pilih mapelnya dulu.').waitFor()
  await page.getByText('Biologi', { exact: true }).click()
  await audit(page, '/halaman')
  await shot('halaman')
  await page.getByRole('button', { name: 'Rangkum 4 halaman' }).click()
  await page
    .getByRole('heading', { name: 'Buat soal dari materi ini' })
    .waitFor()
  await expect(
    page.getByRole('heading', { name: 'Apa itu fotosintesis' }),
  ).toHaveCount(4)
  await page.getByText('5 soal', { exact: true }).click()
  await page.getByRole('button', { name: 'Buat soal' }).click()
  await page.getByRole('button', { name: 'Periksa' }).click()
  await page.getByText('Pilih satu jawaban dulu.').waitFor()
  await page.getByText('Mitokondria', { exact: true }).click()
  await page.getByRole('button', { name: 'Periksa' }).click()
  await page.getByText('Belum tepat').waitFor()
  await expect(page.getByText('Jawabannya:')).toHaveCount(0)
  await page.getByText('Kloroplas', { exact: true }).click()
  await page.getByRole('button', { name: 'Periksa' }).click()
  await page.getByText('Betul!').waitFor()
  await page.getByText('Jawabannya:').waitFor()
  await page.getByRole('button', { name: 'Buat soal lain' }).waitFor()
  await audit(page, '/halaman hasil')
  await page.waitForTimeout(400)
  await shot('hasil')
  // The summary survives a trip to another page.
  await page.goto(BASE + '/')
  await page.goto(BASE + '/halaman')
  await page.getByRole('button', { name: 'Rangkum materi lain' }).click()
  await page.getByRole('button', { name: 'Foto materi' }).waitFor()

  // The tutor, from a chapter summary.
  await page.goto(BASE + '/materi/ch-matematika-8-4')
  await page.getByRole('link', { name: 'Tanya tutor AI' }).click()
  await page.getByRole('heading', { name: 'Tanya tutor' }).waitFor()
  await audit(page, '/tanya')
  await shot('tanya')
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click()
  await page.getByText('Tulis pertanyaanmu dulu.').waitFor()
  await page.getByLabel('Pertanyaanmu').fill('Berapa gradien garis y = 2x + 1?')
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click()
  await page.getByText('Apa saja yang sudah diketahui').waitFor()
  await expect(page.getByLabel('Pertanyaanmu')).toHaveValue('')
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page
    .getByText('Pertanyaanmu dan jawaban AI ini ikut terkirim')
    .waitFor()
  await page.getByRole('button', { name: 'Batal' }).click()
  await audit(page, '/tanya jawaban')
  await shot('tanya-jawaban')
  await page.goto(BASE + '/tanya/tidak-ada')
  await page.getByText('Bab tidak ditemukan').waitFor()

  // The owner tells the parents.
  await as(true, true)
  await page.goto(BASE + '/admin/kabar')
  await page.getByText('3 orang tua belum diberi kabar.').waitFor()
  await audit(page, '/admin/kabar')
  await shot('kabar')
  await page.getByRole('button', { name: /^Kirim email/ }).click()
  await page.getByText('Semua orang tua sudah diberi kabar.').waitFor()
  expect(problems).toEqual([])
})
