import { expect, test } from '@playwright/test'
import { OUT, PROTO as BASE, harness } from '../support/harness.ts'

const { problems, log, audit } = harness()
const expectEq = (label, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want))
    problems.push(
      `${label}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`,
    )
  else log('ok  ', label)
}
const expectText = async (page, text, label = text) => {
  try {
    await page
      .getByText(text, { exact: false })
      .first()
      .waitFor({ timeout: 3000 })
    log('ok  ', label)
  } catch {
    problems.push('missing text: ' + label)
  }
}
const profile = {
  id: 'user-prototype',
  nickname: 'Dian',
  level: 'SMP',
  grade: 8,
  elective_subject_ids: [],
  parent_email: 'wali@example.com',
  parent_consent_at: '2026-12-17T00:00:00+07:00',
  is_admin: false,
  created_at: '2026-12-17T00:00:00+07:00',
}
const seg = (page, n) =>
  page.getByRole('button', {
    name: new RegExp(`^(Langkah|Kalimat|Baris) ${n}:`),
  })
const focusedText = (page) =>
  page.evaluate(() => document.activeElement?.innerText?.trim())

test('Soal langkah, kalimat, kode dan pilihan ganda; cek jawaban setara', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 1,
  })
  const page = await ctx.newPage()
  const requests = []
  page.on('request', (r) => requests.push(new URL(r.url()).pathname))
  page.on(
    'console',
    (m) => m.type() === 'error' && problems.push('console: ' + m.text()),
  )
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))

  await page.goto(BASE + '/masuk')
  expectEq(
    'Latihan chunk not in first load',
    requests.some((p) => /Latihan-/.test(p)),
    false,
  )
  await page.evaluate(
    (p) =>
      localStorage.setItem(
        'carikes.prototype',
        JSON.stringify({ entered: true, profile: p, admin: false }),
      ),
    profile,
  )

  // Beranda -> Matematika -> first chapter
  await page.goto(BASE + '/')
  await page.getByRole('link', { name: /Matematika/ }).click()
  await page
    .getByRole('link', {
      name: /^Persamaan dan Pertidaksamaan Linear Satu Variabel/,
    })
    .click()
  await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').waitFor()
  expectEq(
    'Latihan chunk loaded on demand',
    requests.some((p) => /Latihan-/.test(p)),
    true,
  )
  await expectText(page, 'Soal 1 dari 1')
  await expectText(page, 'Ketuk bagian yang salah.')
  await audit(page, 'latihan find')

  // Wrong taps 1 and 2
  await seg(page, 2).click()
  await expectText(page, 'Petunjuk 1')
  await expectText(page, 'Bukan ini')
  await seg(page, 3).click()
  await expectText(page, 'Petunjuk 2')
  await page.screenshot({ path: `${OUT}/t07-hints.png`, fullPage: true })
  await audit(page, 'latihan hints')
  // Correct tap
  await seg(page, 1).click()
  await expectText(page, 'Ketemu!')
  await page.waitForTimeout(400)
  expectEq(
    'focus on fix heading',
    await focusedText(page),
    'Perbaiki bagian ini',
  )
  expectEq(
    'hints hidden after found',
    await page.getByText('Petunjuk 1').count(),
    0,
  )
  expectEq('segments no longer buttons', await seg(page, 1).count(), 0)
  await page.screenshot({ path: `${OUT}/t07-fix.png`, fullPage: true })
  await audit(page, 'latihan fix')
  // Pick without choosing -> error
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Pilih salah satu dulu.')
  // Typed fix
  await page.getByRole('tab', { name: 'Ketik sendiri' }).click()
  await page.getByLabel('Bagian yang benar').fill('2x = 13 - 5')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Betul!')
  await expectText(page, 'Jawabanmu: 2x = 13 - 5')
  await page.getByRole('button', { name: /Isi jawaban akhir/ }).click()
  await page.waitForTimeout(400)
  expectEq('focus on final heading', await focusedText(page), 'Jawaban akhir')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Tulis jawabanmu dulu.')
  expectEq(
    'final input aria-invalid',
    await page.getByLabel('Jawaban akhirmu').getAttribute('aria-invalid'),
    'true',
  )
  await page.getByLabel('Jawaban akhirmu').fill('4')
  await page.getByLabel('Jawaban akhirmu').press('Enter')
  await expectText(page, 'Jawabanmu: 4')
  await audit(page, 'latihan final')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await page.getByRole('heading', { name: 'Ringkasan' }).waitFor()
  for (const t of [
    'Kamu menemukan kesalahannya sendiri.',
    'Perbaikanmu betul.',
    'Jawaban akhirmu betul.',
    'Jenis kesalahan',
    'Pembahasan',
  ])
    await expectText(page, t)
  await page.screenshot({ path: `${OUT}/t07-summary.png`, fullPage: true })
  await audit(page, 'latihan summary')
  await page.getByRole('button', { name: /Selesai bab ini/ }).click()
  await page.getByRole('heading', { name: 'Bab selesai!' }).waitFor()
  expectEq(
    'end stats',
    await page.$$eval('dd', (d) => d.map((x) => x.innerText)),
    ['1 dari 1', '1 dari 1'],
  )
  await audit(page, 'bab selesai')
  await page.screenshot({ path: `${OUT}/t07-done.png`, fullPage: true })
  expectEq(
    'Pilih bab lain href',
    await page
      .getByRole('link', { name: /Pilih bab lain/ })
      .getAttribute('href'),
    '/mapel/matematika',
  )

  // Redo: reveal path with wrong option and wrong final
  await page.getByRole('button', { name: 'Ulangi bab ini' }).click()
  await page.getByText('Ketuk bagian yang salah.').waitFor()
  for (const n of [2, 2, 3]) await seg(page, n).click()
  await page.getByRole('heading', { name: 'Ini pembahasannya' }).waitFor()
  await page.waitForTimeout(400)
  expectEq(
    'focus on reveal heading',
    await focusedText(page),
    'Ini pembahasannya',
  )
  await expectText(page, 'Ini bagian yang salah')
  expectEq(
    'stairs link',
    await page
      .getByRole('link', { name: 'Naik tangga pelan-pelan' })
      .getAttribute('href'),
    '/tangga/contoh-matematika?kembali=%2Flatihan%2Fch-matematika-8-3%3Fsoal%3Ditem-matematika-1',
  )
  await page.screenshot({ path: `${OUT}/t07-reveal.png`, fullPage: true })
  await audit(page, 'latihan reveal')
  await page.getByText('2x = 5 - 13', { exact: true }).click()
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Belum tepat')
  await expectText(page, 'Yang benar: 2x = 13 - 5')
  await page.getByRole('button', { name: /Isi jawaban akhir/ }).click()
  await page.getByLabel('Jawaban akhirmu').fill('x = 9')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Yang benar: 4')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await expectText(page, 'Kesalahannya ditunjukkan setelah 3 kali salah ketuk.')
  await expectText(page, 'Perbaikanmu belum tepat.')
  await page.getByRole('button', { name: /Selesai bab ini/ }).click()
  expectEq(
    'end stats after redo',
    await page.$$eval('dd', (d) => d.map((x) => x.innerText)),
    ['0 dari 1', '0 dari 1'],
  )
  // Stairs link works
  await page.getByRole('button', { name: 'Ulangi bab ini' }).click()
  for (const n of [2, 2, 2]) await seg(page, n).click()
  await page.getByRole('link', { name: 'Naik tangga pelan-pelan' }).click()
  await page.waitForURL('**/tangga/contoh-matematika?kembali=*')
  await page
    .getByRole('heading', { level: 1, name: 'Batu loncatan' })
    .waitFor()
    .then(
      () => log('ok   stairs -> /tangga/contoh-matematika shows Batu loncatan'),
      () => problems.push('stairs page h1 not Batu loncatan'),
    )

  // Bahasa Indonesia "kepasar" (direct load: lazy route on first paint)
  await page.goto(BASE + '/latihan/ch-bahasa-indonesia-8-1')
  await seg(page, 2).waitFor()
  await seg(page, 2).click()
  await page.getByRole('tab', { name: 'Ketik sendiri' }).click()
  const box = page.getByLabel('Bagian yang benar')
  expectEq(
    'sentence autocapitalize',
    await box.getAttribute('autocapitalize'),
    'sentences',
  )
  await box.fill('ke pasar')
  await box.press('Enter')
  await expectText(page, 'Betul!')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await expectText(page, 'Jenis kesalahan')
  expectEq(
    'no final line for bahasa',
    await page.getByText('Jawaban akhirmu').count(),
    0,
  )

  // Informatika code item
  await page.goto(BASE + '/latihan/ch-informatika-10-7')
  await seg(page, 1).waitFor()
  expectEq(
    'code is monospace',
    await seg(page, 1).evaluate((b) =>
      getComputedStyle(b.querySelector('.font-mono')).fontFamily.includes(
        'mono',
      ),
    ),
    true,
  )
  expectEq(
    'code indentation kept',
    await seg(page, 2).evaluate(
      (b) => b.querySelector('.font-mono').textContent,
    ),
    '    print(i)',
  )
  await seg(page, 1).click()
  await page.getByText('for i in range(10):', { exact: true }).click()
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Betul!')
  await audit(page, 'latihan code')
  await page
    .getByRole('tab', { name: 'Ketik sendiri' })
    .count()
    .then((n) => expectEq('tabs gone after check', n, 0))

  // Fisika with unicode units, typed
  await page.goto(BASE + '/latihan/ch-fisika-11-2')
  await seg(page, 3).click()
  await page.getByRole('tab', { name: 'Ketik sendiri' }).click()
  await page.getByLabel('Bagian yang benar').fill('a = 5 m/s²')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Betul!')
  await page.getByRole('button', { name: /Isi jawaban akhir/ }).click()
  await page.getByLabel('Jawaban akhirmu').fill('5 m/s^2')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Jawabanmu: 5 m/s^2')
  expectEq('fisika final correct', await page.getByText('Betul!').count(), 2)

  // Keyboard only
  await page.goto(BASE + '/latihan/ch-matematika-8-3')
  await seg(page, 1).waitFor()
  let reached = false
  for (let i = 0; i < 6 && !reached; i++) {
    await page.keyboard.press('Tab')
    reached = ((await focusedText(page)) || '').includes('2x = 13 + 5')
  }
  expectEq('Tab reaches segment 1', reached, true)
  const ring = await page.evaluate(
    () => getComputedStyle(document.activeElement).boxShadow,
  )
  expectEq('focus ring visible', ring !== 'none', true)
  await page.keyboard.press('Enter')
  await expectText(page, 'Ketemu!', 'keyboard Enter finds mistake')
  await page.waitForTimeout(300)
  expectEq(
    'keyboard focus moved to fix heading',
    await focusedText(page),
    'Perbaiki bagian ini',
  )
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await page.waitForTimeout(150)
  expectEq(
    'arrow keys switch tabs',
    await page
      .getByRole('tab', { name: 'Ketik sendiri' })
      .getAttribute('aria-selected'),
    'true',
  )

  // Not found chapter
  await page.goto(BASE + '/latihan/tidak-ada')
  await expectText(page, 'Bab tidak ditemukan')
  await audit(page, 'latihan not found')

  expectEq(
    'KaTeX never loaded (no $ in items)',
    requests.some((p) => /katex/.test(p)),
    false,
  )
  expect(problems).toEqual([])
})
