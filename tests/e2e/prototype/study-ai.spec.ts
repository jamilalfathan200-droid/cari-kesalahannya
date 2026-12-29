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
  parent_notified_at: null,
  created_at: '2026-12-17',
}

test('Rangkum halaman buku dan Tanya tutor: tertutup untuk siswa, terbuka untuk admin', async ({
  page,
}) => {
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  page.on(
    'console',
    (m) => m.type() === 'error' && problems.push('console: ' + m.text()),
  )
  const shot = (name: string) =>
    page.screenshot({ path: `${OUT}/study-ai-${name}.png`, fullPage: true })
  const as = (admin: boolean) =>
    page.evaluate(
      ([pr, admin]) =>
        localStorage.setItem(
          'carikes.prototype',
          JSON.stringify({ entered: true, profile: pr, admin, view: 'sample' }),
        ),
      [profile, admin] as const,
    )
  await page.goto(BASE + '/masuk')

  // A student sees no link to either, and a typed address stays closed.
  await as(false)
  await page.goto(BASE + '/foto')
  await page.getByRole('heading', { name: 'Foto PR' }).waitFor()
  await expect(page.getByRole('link', { name: /^Rangkum/ })).toHaveCount(0)
  await page.goto(BASE + '/materi/ch-matematika-8-4')
  await page.getByRole('heading', { name: 'Inti materi' }).waitFor()
  await expect(page.getByRole('link', { name: 'Tanya tutor AI' })).toHaveCount(
    0,
  )
  for (const path of ['/halaman', '/tanya/ch-matematika-8-4']) {
    await page.goto(BASE + path)
    await page.getByText('Fitur ini belum dibuka').waitFor()
    await audit(page, `${path} siswa`)
  }
  await shot('tertutup')

  // Admin: photo of a book page.
  await as(true)
  await page.goto(BASE + '/foto')
  await page.getByRole('link', { name: /^Rangkum halaman buku/ }).click()
  await page.getByRole('heading', { name: 'Rangkum halaman buku' }).waitFor()
  // A file: a broken one is refused, a PDF opens on page 1 and turns.
  const upload = page.locator('input[type=file][accept*=pdf]')
  await upload.setInputFiles(FIXTURES + 'bukan-foto.txt')
  await page.getByText('File ini tidak bisa dibuka.').waitFor()
  await audit(page, '/halaman kosong')
  await shot('unggah')
  await upload.setInputFiles(FIXTURES + 'buku-uji.pdf')
  const preview = page.getByRole('img', { name: 'Foto halaman bukumu' })
  /** Share of dark pixels per half of the preview: an empty page has none. */
  const ink = () =>
    preview.evaluate(async (el) => {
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
  await page.getByText('Halaman 1 yang akan dikirim.').waitFor()
  expect(await ink()).toEqual({ height: 1600, top: true, bottom: false })
  await page.getByRole('button', { name: 'Halaman berikutnya' }).click()
  await page.getByText('Halaman 2 yang akan dikirim.').waitFor()
  await expect(page.getByLabel('Halaman yang dirangkum')).toHaveValue('2')
  expect(await ink()).toEqual({ height: 1600, top: false, bottom: true })
  // Page 3 is a JPEG 2000 scan; 99 goes to the last page.
  await page.getByLabel('Halaman yang dirangkum').fill('99')
  await page.getByLabel('Halaman yang dirangkum').press('Enter')
  await page.getByText('Halaman 3 yang akan dikirim.').waitFor()
  expect(await ink()).toEqual({ height: 1600, top: true, bottom: false })
  await expect(
    page.getByRole('button', { name: 'Halaman berikutnya' }),
  ).toBeDisabled()
  await audit(page, '/halaman pdf')
  await shot('pdf')
  await page.getByRole('button', { name: 'Kirim halaman ini' }).waitFor()
  await page.getByRole('button', { name: 'Ganti foto atau file' }).click()
  await page
    .locator('input[type=file]:not([capture])')
    .first()
    .setInputFiles(FIXTURES + 'foto-uji.jpg')
  await page.getByRole('button', { name: 'Ganti foto atau file' }).waitFor()
  await expect(page.getByLabel('Halaman yang dirangkum')).toHaveCount(0)
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.getByText('Pilih mapelnya dulu.').waitFor()
  await page.getByText('Biologi', { exact: true }).click()
  await audit(page, '/halaman')
  await shot('halaman')
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.getByRole('heading', { name: 'Kuis dari halaman ini' }).waitFor()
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
  await audit(page, '/halaman hasil')
  await page.waitForTimeout(400)
  await shot('hasil')
  await page.getByRole('button', { name: 'Foto halaman lain' }).click()
  await page.getByRole('button', { name: 'Ambil foto' }).waitFor()

  // Admin: the tutor, from a chapter summary.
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
  expect(problems).toEqual([])
})
