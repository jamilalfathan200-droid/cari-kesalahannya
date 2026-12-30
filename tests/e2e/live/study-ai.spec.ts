import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import { fake, LIVE as BASE, onboard, signIn, sql } from '../support/live.ts'

const { problems, audit } = harness()
const EMAIL = `study-ai-${Date.now()}@example.com`

test('Rangkum materi dan Tanya tutor: terbuka untuk siswa baru, tanpa menyimpan isinya', async ({
  page,
}) => {
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  const received: string[] = []
  page.on('response', async (r) => {
    if (r.url().includes('/functions/v1/'))
      received.push(await r.text().catch(() => ''))
  })
  sql('delete from ai_reports')
  await fake('/mode', { mode: 'school' })
  await signIn(page, EMAIL)
  await onboard(page)
  const uid = sql(`select id from auth.users where email='${EMAIL}'`)
  const used = () =>
    Number(sql(`select count(*) from ai_usage where user_id='${uid}'`))

  // Tutor: a reply that holds the answer is thrown away and asked again.
  await page.goto(BASE + '/tanya/ch-matematika-8-3')
  await page.getByLabel('Pertanyaanmu').fill('Berapa x kalau 2x + 5 = 13?')
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click()
  await page.getByText('TUTOR-1:').waitFor({ timeout: 30000 })
  await page.getByText('Tandanya berubah jadi apa?').waitFor()
  expect(received.join(' ')).not.toMatch(/BOCOR|x = 4/)
  await audit(page, '/tanya live')
  await page.screenshot({ path: `${OUT}/study-ai-live-tanya.png` })
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page.getByRole('button', { name: 'Kirim laporan' }).click()
  await page.getByText('Terima kasih, laporanmu tercatat.').waitFor()

  // Two pages of a PDF: the summary, then only the usable question.
  const photo = `${OUT}/study-ai-photo.jpg`
  await page.screenshot({ path: photo, type: 'jpeg' })
  const send = async (file: string) => {
    await page.goto(BASE + '/halaman')
    await page.getByText('Biologi', { exact: true }).click()
    await page.locator('input[type=file][accept*=pdf]').setInputFiles(file)
    if (file.endsWith('pdf')) {
      await page.getByLabel('Sampai halaman').fill('2')
      await page.getByRole('button', { name: 'Ambil halaman ini' }).click()
    }
    await page.getByRole('button', { name: /^Rangkum \d halaman$/ }).click()
  }
  await send('tests/fixtures/buku-uji.pdf')
  await expect(page.getByText('INTI-1:')).toHaveCount(2, { timeout: 30000 })
  await page.getByRole('button', { name: 'Buat soal' }).click()
  await page.getByText('KUIS-1:').waitFor()
  await expect(page.getByText('KUIS-RUSAK')).toHaveCount(0)
  await audit(page, '/halaman live')
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page.getByRole('button', { name: 'Kirim laporan' }).click()
  await page.getByText('Terima kasih, laporanmu tercatat.').waitFor()
  await page.getByRole('button', { name: 'Rangkum materi lain' }).click()
  await fake('/mode', { mode: 'cat' })
  await send(photo)
  await page
    .getByText('Foto ini tidak terbaca sebagai halaman materi')
    .waitFor()
  await fake('/mode', { mode: 'school' })
  expect(used()).toBe(5)
  expect(
    sql(`select count(*) from photo_sessions where user_id='${uid}'`),
  ).toBe('0')
  expect(
    sql(`select count(*) from storage.objects where name like '${uid}%'`),
  ).toBe('0')

  // Reports carry the AI's words, because nothing else kept them.
  sql(`update profiles set role='admin' where id='${uid}'`)
  await page.goto(BASE + '/admin/laporan')
  await page.getByText('Jawaban tutor AI').waitFor()
  await page.getByText('Rangkuman halaman buku').waitFor()
  await page.getByText('Lihat tulisan AI').last().click()
  await page.getByText('Siswa: Berapa x kalau').waitFor()
  await audit(page, 'laporan')
  await page.screenshot({ path: `${OUT}/study-ai-live-laporan.png` })
  sql('delete from ai_reports')
  expect(problems).toEqual([])
})
