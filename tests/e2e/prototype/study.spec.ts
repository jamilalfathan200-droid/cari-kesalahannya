import { test, expect } from '@playwright/test'
import { OUT, PROTO as BASE, harness } from '../support/harness.ts'

const { problems, audit } = harness()
const profile = {
  id: 'user-prototype',
  nickname: 'Dian',
  level: 'SMP',
  grade: 8,
  elective_subject_ids: [],
  role: 'student',
  consent_at: '2026-12-17',
  created_at: '2026-12-17',
}

test('Rangkuman, kartu hafalan, simulasi ujian, ulangan, lencana', async ({
  page,
}) => {
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  page.on(
    'console',
    (m) => m.type() === 'error' && problems.push('console: ' + m.text()),
  )
  const shot = (name: string, fullPage = true) =>
    page.screenshot({ path: `${OUT}/study-${name}.png`, fullPage })
  await page.goto(BASE + '/masuk')
  await page.evaluate(
    (pr) =>
      localStorage.setItem(
        'carikes.prototype',
        JSON.stringify({
          entered: true,
          profile: pr,
          admin: false,
          view: 'sample',
        }),
      ),
    profile,
  )

  // Beranda: target, review link
  await page.goto(BASE + '/')
  await page.getByRole('heading', { name: 'Target hari ini' }).waitFor()
  await audit(page, 'Beranda')
  await shot('beranda')

  // The guide: every feature opens, and its links lead to real pages
  await page.getByRole('link', { name: 'Panduan semua fitur' }).click()
  await page.getByRole('heading', { name: 'Panduan fitur' }).waitFor()
  await audit(page, 'Panduan')
  await shot('panduan')
  const cards = page.locator('details')
  for (const card of await cards.all()) await card.locator('summary').click()
  await expect(page.getByRole('heading', { name: 'Cara pakai' })).toHaveCount(
    await cards.count(),
  )
  await audit(page, 'Panduan terbuka')
  await shot('panduan-terbuka')
  const targets = await page
    .locator('details a')
    .evaluateAll((all) => [...new Set(all.map((a) => a.getAttribute('href')))])
  for (const to of targets) {
    await page.goto(BASE + to)
    await page.getByRole('heading', { level: 1 }).first().waitFor()
    if (await page.getByText('Halaman tidak ditemukan').count())
      problems.push(`Panduan: ${to} does not exist`)
  }

  // Summary with formulas, then the cards
  await page.goto(BASE + '/mapel/matematika')
  await page
    .getByRole('link', { name: /^Baca rangkuman: Persamaan Garis/ })
    .click()
  await page.getByRole('heading', { name: 'Ringkasnya' }).waitFor()
  await expect(page.locator('.katex-error')).toHaveCount(0)
  await audit(page, 'Rangkuman')
  await shot('materi')
  await page.goto(BASE + '/materi/ch-fisika-11-2')
  await page.locator('.katex').first().waitFor()
  await audit(page, 'Rangkuman dengan rumus')
  await shot('materi-rumus')
  await page.getByRole('tab', { name: 'Kartu hafalan' }).click()
  await audit(page, 'Kartu hafalan')
  await shot('kartu', false)
  const total = Number(
    (
      await page.getByRole('heading', { name: /0 dari \d+ kartu/ }).innerText()
    ).split(' ')[2],
  )
  // "Belum hafal" brings the card back, so one extra round in total.
  await page.getByRole('button', { name: 'Lihat jawaban' }).click()
  await shot('kartu-jawaban', false)
  await page.getByRole('button', { name: 'Belum hafal' }).click()
  await page.getByText(`0 dari ${total} kartu hafal`).waitFor()
  for (let i = 0; i < total; i++) {
    await page.getByRole('button', { name: 'Lihat jawaban' }).click()
    await page.getByRole('button', { name: 'Sudah hafal' }).click()
  }
  await page.getByText(`Kamu hafal ${total} kartu`).waitFor()
  await page.getByRole('button', { name: 'Ulangi semua kartu' }).click()
  await page.getByText(`0 dari ${total} kartu hafal`).waitFor()

  // Exam: set up, answer, survive a reload, hand in, see the score
  await page.goto(BASE + '/ujian')
  await page.getByRole('button', { name: 'Mulai ujian' }).waitFor()
  await audit(page, 'Simulasi, persiapan')
  await shot('ujian-siap')
  await page.getByRole('button', { name: 'Mulai ujian' }).click()
  await page.getByRole('timer').waitFor()
  await audit(page, 'Simulasi, soal')
  await page.locator('fieldset label').first().click()
  await shot('ujian-soal')
  await page.reload()
  await page.getByRole('timer').waitFor()
  await expect(page.locator('fieldset input:checked')).toHaveCount(1)
  await page.getByText('Daftar soal').click()
  await page.getByRole('button', { name: 'Kumpulkan sekarang' }).click()
  await page.getByRole('button', { name: 'Kumpulkan', exact: true }).click()
  await page.getByRole('heading', { name: 'Hasil simulasi' }).waitFor()
  await page.getByText('Soal 1', { exact: true }).click()
  await audit(page, 'Simulasi, hasil')
  await shot('ujian-hasil')
  await page.getByRole('button', { name: 'Buat simulasi baru' }).click()
  await page.getByRole('button', { name: 'Mulai ujian' }).waitFor()

  await page.goto(BASE + '/ulangan')
  await page.locator('h1').waitFor()
  await audit(page, 'Ulangan Pintar')
  await shot('ulangan')

  await page.goto(BASE + '/profil')
  await page.getByRole('heading', { name: 'Lencana Detektif' }).waitFor()
  await audit(page, 'Profil')
  await shot('profil')

  expect(problems).toEqual([])
})
