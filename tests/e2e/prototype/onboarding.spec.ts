import { expect, test } from '@playwright/test'
import { OUT, PROTO as BASE, harness } from '../support/harness.ts'

const { problems, log, audit } = harness()
const path = (p) => new URL(p.url()).pathname
const tileNames = (p) =>
  p.$$eval('section[aria-labelledby="mapel"] li', (lis) =>
    lis.map((li) => li.querySelector('span.font-display').innerText),
  )
const expectEq = (label, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want))
    problems.push(
      `${label}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`,
    )
  else log('ok  ', label)
}

test('Masuk, data awal SMP 8 dan SMA 11, Beranda, mapel, rute lain', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 1,
  })
  const page = await ctx.newPage()
  page.on(
    'console',
    (m) => m.type() === 'error' && problems.push('console: ' + m.text()),
  )
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))

  // Masuk
  await page.goto(BASE + '/')
  await page.waitForURL('**/masuk')
  await audit(page, '/masuk')
  const body = await page.innerText('body')
  for (const t of [
    'carikes',
    'Cari Kesalahannya',
    'Masuk dengan Google',
    'Dibuat oleh alfadev',
    'kebijakan privasi',
  ])
    if (!body.includes(t)) problems.push('masuk missing ' + t)
  await page.screenshot({ path: `${OUT}/t05-masuk.png` })
  const fits = await page.evaluate(
    () => document.documentElement.scrollHeight <= window.innerHeight,
  )
  log(
    'masuk fits in 740px:',
    fits,
    await page.evaluate(() => document.documentElement.scrollHeight),
  )

  await page.getByLabel('Email').fill('bukan email')
  await page.getByRole('button', { name: 'Kirim link masuk' }).click()
  await page.getByText('Email belum benar').waitFor()
  expectEq(
    'email aria-invalid',
    await page.getByLabel('Email').getAttribute('aria-invalid'),
    'true',
  )
  await page.screenshot({ path: `${OUT}/t05-masuk-error.png` })
  await page.getByLabel('Email').fill('siswa@example.com')
  await page.getByRole('button', { name: 'Kirim link masuk' }).click()
  await page.getByRole('heading', { name: 'Cek emailmu' }).waitFor()
  await audit(page, '/masuk cek email')
  await page.getByRole('button', { name: 'Buka link masuk' }).click()
  await page.waitForURL('**/mulai')
  await page.getByRole('heading', { name: 'Data awal' }).waitFor()

  // Mulai: empty submit shows every error and focuses the first field
  await audit(page, '/mulai empty')
  await page.getByRole('button', { name: 'Simpan dan mulai' }).click()
  await page.getByText('Nama panggilan minimal 2 huruf.').waitFor()
  for (const t of [
    'Pilih jenjangmu.',
    'Email orang tua belum benar',
    'Centang izin orang tua dulu.',
  ])
    if (!(await page.innerText('main')).includes(t))
      problems.push('mulai missing error ' + t)
  expectEq(
    'focus after empty submit',
    await page.evaluate(() => document.activeElement.id),
    'field-nickname',
  )
  await page.screenshot({ path: `${OUT}/t05-mulai-errors.png`, fullPage: true })
  await audit(page, '/mulai errors')

  // Fill as SMP 8, using the keyboard for the radios
  await page.getByLabel('Nama panggilan').fill('Dita')
  if ((await page.innerText('main')).includes('Nama panggilan minimal'))
    problems.push('nickname error not cleared on input')
  await page.focus('#field-level')
  await page.keyboard.press('Space')
  expectEq('Space picks SMP', await page.isChecked('#field-level'), true)
  await page.getByText('Kelas 8', { exact: true }).click()
  await page.getByLabel('Email orang tua atau wali').fill('ortu@example.com')
  await page
    .getByLabel('Orang tua/waliku sudah mengizinkan aku memakai aplikasi ini')
    .click()
  await page.getByRole('button', { name: 'Simpan dan mulai' }).click()
  await page.waitForURL((u) => new URL(u).pathname === '/')
  await page.getByText('Ayo cari kesalahannya').waitFor()
  await audit(page, 'Beranda SMP 8')
  expectEq('SMP 8 tiles', await tileNames(page), [
    'Matematika',
    'IPA',
    'IPS',
    'Bahasa Indonesia',
    'Bahasa Inggris',
    'Informatika',
  ])
  const header = await page
    .locator('section[aria-label="Ringkasan belajarmu"]')
    .innerText()
  if (!/Selamat (pagi|siang|sore|malam), Dita/.test(header))
    problems.push('greeting missing: ' + header.slice(0, 60))
  const infoIsLink = await page
    .locator('section[aria-labelledby="mapel"] a', { hasText: 'Informatika' })
    .count()
  expectEq('Informatika tile clickable (all chapters listed)', infoIsLink, 1)
  const infoTile = await page
    .locator('section[aria-labelledby="mapel"] a', { hasText: 'Informatika' })
    .innerText()
  for (const t of ['9 bab', 'Soal sedang disiapkan'])
    if (!infoTile.includes(t)) problems.push('informatika tile missing ' + t)
  const mathTile = await page
    .locator('section[aria-labelledby="mapel"] a', { hasText: 'Matematika' })
    .innerText()
  for (const t of ['8 bab', '1 siap dilatih'])
    if (!mathTile.includes(t)) problems.push('matematika tile missing ' + t)
  // Since T-10 the card shows the sample history; t10 checks its empty view.
  if (
    !(await page.innerText('main')).includes(
      'Kesalahan yang sering kamu lewatkan',
    )
  )
    problems.push('mistake card missing')
  await page.screenshot({ path: `${OUT}/t05-beranda-smp.png`, fullPage: true })

  // IPA tile -> chapters with discipline label and progress
  await page.getByRole('link', { name: /IPA/ }).click()
  await page.waitForURL('**/mapel/ipa')
  await page.getByRole('heading', { name: 'IPA' }).waitFor()
  await audit(page, '/mapel/ipa')
  const ipa = await page.innerText('main')
  for (const t of [
    'Struktur dan Fungsi Tubuh (I)',
    'Biologi',
    'Fisika',
    'Kimia',
    'Bab 7',
    'Soal sedang disiapkan',
  ])
    if (!ipa.includes(t)) problems.push('mapel ipa missing ' + t)
  if (!/[01] dari 1 soal/.test(ipa)) problems.push('mapel ipa missing progress')
  const subs = await page
    .locator('main li')
    .evaluateAll((els) =>
      els.map((e) => (e.innerText.match(/Bab (\d+)/) || [])[1]),
    )
  expectEq('IPA book order', subs.join(','), '1,2,3,4,5,6,7,8,9,10,11,12')
  expectEq(
    'IPA playable links',
    await page.locator('main li a[href^="/latihan/"]').count(),
    1,
  )
  await page.screenshot({ path: `${OUT}/t05-mapel-ipa.png` })
  await page.goto(BASE + '/mapel/informatika')
  await audit(page, '/mapel/informatika (empty)')
  expectEq(
    'informatika chapters listed',
    await page.locator('main li').count(),
    9,
  )
  expectEq(
    'informatika no playable chapter',
    await page.locator('main li a[href^="/latihan/"]').count(),
    0,
  )
  await page.screenshot({ path: `${OUT}/t05-mapel-informatika.png` })

  // Banner
  await page.goto(BASE + '/')
  await page.getByRole('link', { name: /Foto PR-ku/ }).click()
  await page.waitForURL('**/foto')

  // Redo onboarding as SMA 11 with Fisika + Ekonomi
  await page.goto(BASE + '/profil')
  await page.getByRole('button', { name: 'Isi ulang data awal' }).click()
  await page.waitForURL('**/mulai')
  await page.getByLabel('Nama panggilan').fill('Bima')
  await page.getByText('SMA (kelas 10-12)').click()
  await page.getByText('Kelas 11', { exact: true }).click()
  await page.getByLabel('Email orang tua atau wali').fill('wali@example.com')
  await page
    .getByLabel('Orang tua/waliku sudah mengizinkan aku memakai aplikasi ini')
    .click()
  await page.getByRole('button', { name: 'Simpan dan mulai' }).click()
  await page.getByText('Pilih minimal 1 mapel pilihan.').waitFor()
  expectEq(
    'focus on electives',
    await page.evaluate(() => document.activeElement.id),
    'field-elective_subject_ids',
  )
  await page.getByText('Fisika', { exact: true }).click()
  await page.getByText('Ekonomi', { exact: true }).click()
  await page.getByText('Matematika Tingkat Lanjut', { exact: true }).click()
  await audit(page, '/mulai SMA 11')
  await page.screenshot({ path: `${OUT}/t05-mulai-sma.png`, fullPage: true })
  await page.getByRole('button', { name: 'Simpan dan mulai' }).click()
  await page.waitForURL((u) => new URL(u).pathname === '/')
  await page.getByText('Ayo cari kesalahannya').waitFor()
  expectEq('SMA 11 tiles', await tileNames(page), [
    'Matematika',
    'Matematika Tingkat Lanjut',
    'Fisika',
    'Ekonomi',
    'Bahasa Indonesia',
    'Bahasa Inggris',
  ])
  await audit(page, 'Beranda SMA 11')
  await page.screenshot({
    path: `${OUT}/t05-beranda-sma11.png`,
    fullPage: true,
  })
  expectEq(
    'link to change electives',
    await page
      .getByRole('link', { name: 'Ubah mapel pilihan' })
      .getAttribute('href'),
    '/pengaturan',
  )
  await page.goto(BASE + '/mapel/matematika-lanjut')
  await page.getByText('Bilangan Kompleks').waitFor()
  await audit(page, '/mapel/matematika-lanjut')
  await page.goto(BASE + '/mapel/ipa')
  if (
    !(await page.innerText('main')).includes('Mapel ini tidak ada di kelasmu')
  )
    problems.push('SMA can open /mapel/ipa')
  await page.goto(BASE + '/mapel/fisika')
  if (!(await page.innerText('main')).includes('Kinematika'))
    problems.push('fisika chapter missing for SMA 11')

  // Dummy SMA 10 switch -> 10 tiles
  await page.goto(BASE + '/profil')
  await page.getByRole('button', { name: 'SMA kelas 10' }).click()
  await page.goto(BASE + '/')
  await page.getByText('Ayo cari kesalahannya').waitFor()
  expectEq('SMA 10 tile count', (await tileNames(page)).length, 10)

  // Sign out keeps the profile; signing in again goes straight to Beranda
  await page.goto(BASE + '/profil')
  await page.getByRole('button', { name: 'Kembali ke layar pembuka' }).click()
  await page.waitForURL('**/masuk')
  await page.getByRole('button', { name: 'Masuk dengan Google' }).click()
  await page.waitForURL((u) => new URL(u).pathname === '/')
  log('google sign-in with profile ->', path(page))
  await page.goto(BASE + '/mulai')
  await page.waitForURL((u) => new URL(u).pathname === '/')
  log('/mulai with profile ->', path(page))

  // Bottom nav and the remaining routes still render
  for (const r of [
    '/foto',
    '/buku-kesalahan',
    '/profil',
    '/pengaturan',
    '/latihan/ch-kimia-10-2',
    '/privasi',
    '/hapus-data',
    '/auth/callback',
    '/admin',
    '/tidak-ada',
  ]) {
    await page.goto(BASE + r)
    await page.locator('h1').first().waitFor()
    await audit(page, r)
  }

  expect(problems).toEqual([])
})
