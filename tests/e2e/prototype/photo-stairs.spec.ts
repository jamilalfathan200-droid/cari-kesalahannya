import { expect, test } from '@playwright/test'
import { FIXTURES, OUT, PROTO as BASE, harness } from '../support/harness.ts'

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
const focusedText = (page) =>
  page.evaluate(() =>
    (document.activeElement?.innerText || document.activeElement?.id || '')
      .trim()
      .slice(0, 60),
  )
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

test('Foto PR contoh dan batu loncatan contoh', async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
  })
  const page = await ctx.newPage()
  page.on(
    'console',
    (m) => m.type() === 'error' && problems.push('console: ' + m.text()),
  )
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  await page.goto(BASE + '/masuk')
  await page.evaluate(
    (p) =>
      localStorage.setItem(
        'carikes.prototype',
        JSON.stringify({ entered: true, profile: p, admin: false }),
      ),
    profile,
  )

  // /foto
  await page.goto(BASE + '/foto')
  await page.getByRole('heading', { level: 1, name: 'Foto PR' }).waitFor()
  const subjects = await page
    .getByRole('radio')
    .evaluateAll((rs) => rs.map((r) => r.parentElement.innerText.trim()))
  expectEq('SMP photo subjects', subjects.length, 9)
  expectEq('no Sosiologi for SMP', subjects.includes('Sosiologi'), false)
  expectEq(
    'camera input has capture',
    await page.locator('input[type=file][capture=environment]').count(),
    1,
  )
  expectEq(
    'no send before photo',
    await page.getByRole('button', { name: 'Kirim foto' }).count(),
    0,
  )
  await page.screenshot({ path: `${OUT}/t09-foto.png`, fullPage: true })
  await audit(page, 'foto empty')
  await page
    .locator('input[type=file]:not([capture])')
    .setInputFiles(FIXTURES + 'bukan-foto.txt')
  await expectText(page, 'Foto ini tidak bisa dibuka')
  await page
    .locator('input[type=file]:not([capture])')
    .setInputFiles(FIXTURES + 'foto-uji.jpg')
  const img = page.getByRole('img', { name: 'Foto PR-mu' })
  await img.waitFor()
  await page.waitForFunction(
    () => document.querySelector('img[alt="Foto PR-mu"]')?.naturalWidth > 0,
  )
  expectEq(
    'compressed size',
    await img.evaluate((i) => [i.naturalWidth, i.naturalHeight]),
    [1200, 1600],
  )
  const meta = await img.evaluate(async (i) => {
    const b = new Uint8Array(await (await fetch(i.src)).arrayBuffer())
    const txt = new TextDecoder('latin1').decode(b)
    return {
      jpeg: b[0] === 0xff && b[1] === 0xd8,
      exif: txt.includes('Exif'),
      cam: txt.includes('TestCam'),
      kb: Math.round(b.length / 1024),
    }
  })
  expectEq(
    'jpeg without EXIF',
    [meta.jpeg, meta.exif, meta.cam],
    [true, false, false],
  )
  log('     compressed kb', meta.kb)
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await expectText(page, 'Pilih mapelnya dulu.')
  expectEq(
    'focus on subject',
    await page.evaluate(() => document.activeElement?.id),
    'field-subject',
  )
  await page.screenshot({ path: `${OUT}/t09-foto-preview.png`, fullPage: true })
  await audit(page, 'foto preview')
  await page.getByText('Matematika', { exact: true }).click()
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.waitForURL('**/foto/contoh-matematika')

  // Confirm
  await page
    .getByRole('heading', { name: /Ini yang aku baca dari fotomu/ })
    .waitFor()
  expectEq(
    'read segments',
    await page
      .getByRole('textbox', { name: /^Langkah \d/ })
      .evaluateAll((xs) => xs.map((x) => x.value)),
    ['2x = 13 + 5', '2x = 18', 'x = 9'],
  )
  await expectText(page, 'Dibaca oleh AI')
  await page.screenshot({ path: `${OUT}/t09-confirm.png`, fullPage: true })
  await audit(page, 'confirm')
  await page.getByRole('button', { name: 'Tambah langkah' }).click()
  expectEq(
    'added line',
    await page.getByRole('textbox', { name: /^Langkah \d/ }).count(),
    4,
  )
  await page.getByRole('button', { name: 'Hapus langkah 4' }).click()
  await expectText(page, 'Papan soal')
  await page.getByRole('button', { name: 'Ketik sendiri' }).click()
  await page.getByLabel('Soal').fill('')
  await page.getByRole('button', { name: 'Benar, periksa' }).click()
  await expectText(page, 'Tulis soalnya dulu.')
  await page.getByLabel('Soal').fill('Tentukan nilai x dari 2x + 5 = 13.')
  await page.getByRole('button', { name: 'Benar, periksa' }).click()

  // Tutoring
  await page
    .getByRole('heading', { name: 'Ada bagian yang perlu dicek' })
    .waitFor()
  await page.waitForTimeout(300)
  expectEq(
    'focus on check heading',
    await focusedText(page),
    'Ada bagian yang perlu dicek',
  )
  await expectText(page, 'Ini bagian yang salah')
  await expectText(page, 'Petunjuk 1')
  expectEq(
    'no review notice for math',
    await page.getByText('Aku kurang yakin').count(),
    0,
  )
  await audit(page, 'check')
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page.getByRole('dialog').waitFor()
  await page.getByLabel(/Apa yang keliru/).fill('Petunjuknya kurang jelas')
  await page.waitForTimeout(400)
  await audit(page, 'report dialog')
  await page.getByRole('button', { name: 'Kirim laporan' }).click()
  await expectText(page, 'Terima kasih, laporanmu tercatat.')
  await page.getByLabel('Tulis langkah 1 yang benar').fill('2x = 18')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Coba baca petunjuknya, atau minta petunjuk lagi.')
  expectEq(
    'no answer leaked',
    (await page.locator('main').innerText()).includes('13 - 5'),
    false,
  )
  await page.getByRole('button', { name: 'Minta petunjuk lagi' }).click()
  await expectText(page, 'Petunjuk 2')
  await page.getByRole('button', { name: 'Minta petunjuk lagi' }).click()
  await expectText(page, 'Petunjuk 3')
  expectEq(
    'no more hint button',
    await page.getByRole('button', { name: 'Minta petunjuk lagi' }).count(),
    0,
  )
  expectEq(
    'not-understood link',
    await page.getByRole('link', { name: 'Aku belum paham' }).count(),
    1,
  )
  expectEq(
    'final answer still hidden',
    (await page.locator('main').innerText()).includes('Jawaban akhirnya'),
    false,
  )
  for (let i = 0; i < 2; i++) {
    await page.getByLabel('Tulis langkah 1 yang benar').fill('2x = 1' + i)
    await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  }
  await expectText(page, 'Sepertinya bagian ini masih membingungkan')
  await page.screenshot({ path: `${OUT}/t09-hints.png`, fullPage: true })
  await audit(page, 'stairs offer')
  await page.getByRole('link', { name: 'Naik tangga pelan-pelan' }).click()

  // Tangga
  await page.waitForURL('**/tangga/contoh-matematika?kembali=*')
  await expectText(page, 'Anak tangga 1 dari 3')
  await expectText(page, 'Dibuat oleh AI')
  await page.screenshot({ path: `${OUT}/t09-tangga.png`, fullPage: true })
  await audit(page, 'tangga step 1')
  const opts = page.getByRole('button', { name: /^Pilihan \d:/ })
  const names = await opts.evaluateAll((bs) => bs.map((b) => b.textContent))
  const right = names.findIndex((n) => n.includes('Rp8.000'))
  const wrongs = names.map((_, i) => i).filter((i) => i !== right)
  await opts.nth(wrongs[0]).click()
  await expectText(page, 'Petunjuk 1')
  await opts.nth(wrongs[1]).click()
  await expectText(
    page,
    'Ini jawaban yang benar',
    'revealed after 2 wrong picks',
  )
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await page.getByRole('button', { name: /Coba lagi anak tangga ini/ }).click()
  await expectText(page, 'Anak tangga 1 dari 3', 'same step after retry')
  expectEq('fresh step', await page.getByText('Bukan ini').count(), 0)
  const n2 = await opts.evaluateAll((bs) => bs.map((b) => b.textContent))
  await opts.nth(n2.findIndex((n) => n.includes('Rp8.000'))).click()
  await expectText(page, 'Pilihanmu tepat.')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await page
    .getByRole('button', { name: /Naik ke anak tangga berikutnya/ })
    .click()
  for (const [n, fix, fin, label] of [
    [2, 'x = 8', '8', /Naik ke anak tangga berikutnya/],
    [3, '3x = 15', '5', /Selesai naik tangga/],
  ]) {
    await expectText(page, `Anak tangga ${n} dari 3`)
    await page.getByRole('button', { name: /^Langkah 1:/ }).click()
    await page.getByRole('tab', { name: 'Ketik sendiri' }).click()
    await page.getByLabel('Bagian yang benar').fill(fix)
    await page.getByRole('button', { name: 'Periksa jawaban' }).click()
    await expectText(page, 'Betul!', `step ${n} fix`)
    await page.getByRole('button', { name: /Isi jawaban akhir/ }).click()
    await page.getByLabel('Jawaban akhirmu').fill(fin)
    await page.getByRole('button', { name: 'Periksa jawaban' }).click()
    await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
    await page.getByRole('button', { name: label }).click()
  }
  await expectText(page, 'Sekarang coba lagi soal awalmu!')
  await page.screenshot({ path: `${OUT}/t09-tangga-end.png`, fullPage: true })
  await audit(page, 'tangga end')
  await page.getByRole('link', { name: /Kembali ke soal awal/ }).click()

  // Back to the photo session
  await page.waitForURL('**/foto/contoh-matematika')
  await page
    .getByRole('heading', { name: 'Ada bagian yang perlu dicek' })
    .waitFor()
  await expectText(page, 'Petunjuk 3', 'hints kept after return')
  expectEq(
    'no stale wrong note',
    await page.getByText('Belum tepat').count(),
    0,
  )
  expectEq(
    'stairs box reset',
    await page.getByText('Sepertinya bagian ini').count(),
    0,
  )
  await page.getByLabel('Tulis langkah 1 yang benar').fill('2x = 13 - 5')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expectText(page, 'Jawaban akhirnya: 4')
  await expectText(page, 'Jenis kesalahan: Lupa ganti tanda saat pindah ruas')
  await page.getByRole('dialog', { name: 'Soal ini beres!' }).waitFor()
  await page.waitForTimeout(2600)
  const sheet = page.getByRole('button', { name: /Tempel stiker/ })
  await sheet.click({ position: { x: 60, y: 30 } })
  await sheet.press('Enter')
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${OUT}/t48-party.png` })
  await audit(page, 'party')
  await page.getByRole('button', { name: 'Lihat pengerjaanku' }).click()
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  // The dialog hands focus back one timer tick after it closes.
  await expect
    .poll(() => page.evaluate(() => document.activeElement?.id))
    .toBe('sesi-done')
  await page.screenshot({ path: `${OUT}/t09-solved.png`, fullPage: true })
  await audit(page, 'solved')

  // All correct: a new photo of the same subject starts fresh
  await page.getByRole('link', { name: 'Kembali ke Foto PR' }).click()
  await page
    .locator('input[type=file]:not([capture])')
    .setInputFiles(FIXTURES + 'foto-uji.jpg')
  await page.getByText('Matematika', { exact: true }).click()
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.getByRole('heading', { name: /Ini yang aku baca/ }).waitFor()
  await page.getByRole('textbox', { name: 'Langkah 1' }).fill('2x = 13 - 5')
  await page.getByRole('button', { name: 'Benar, periksa' }).click()
  await page
    .getByRole('dialog', { name: 'Semua langkahmu sudah benar!' })
    .waitFor()
  await audit(page, 'all correct')

  // Fisika: unsure notice; Informatika: code lines
  await page.goto(BASE + '/foto/contoh-fisika')
  await page.getByRole('button', { name: 'Benar, periksa' }).click()
  await expectText(
    page,
    'Aku kurang yakin dengan pemeriksaan ini. Coba tanya gurumu juga.',
  )
  await page.screenshot({ path: `${OUT}/t09-fisika.png`, fullPage: true })
  await audit(page, 'fisika review')
  await page.goto(BASE + '/foto/contoh-informatika')
  const code = page.getByRole('textbox', { name: 'Baris 2' })
  await code.waitFor()
  expectEq('code keeps indent', await code.inputValue(), '    print(i)')
  expectEq(
    'code is mono',
    await code.evaluate((e) => getComputedStyle(e).fontFamily.includes('mono')),
    true,
  )
  await page.getByRole('button', { name: 'Benar, periksa' }).click()
  await page.getByLabel('Tulis baris 1 yang benar').waitFor()
  await audit(page, 'informatika check')

  // Bank practice offers the staircase with a way back
  await page.goto(BASE + '/latihan/ch-matematika-8-3')
  for (const n of [2, 3, 2])
    await page
      .getByRole('button', { name: new RegExp(`^Langkah ${n}:`) })
      .click()
  expectEq(
    'latihan stairs link',
    await page
      .getByRole('link', { name: 'Naik tangga pelan-pelan' })
      .getAttribute('href'),
    '/tangga/contoh-matematika?kembali=%2Flatihan%2Fch-matematika-8-3%3Fsoal%3Ditem-matematika-1',
  )

  // Other subjects, bad ids, unsafe return paths
  await page.goto(BASE + '/tangga/contoh-biologi')
  await expectText(page, 'ini contoh batu loncatan Matematika')
  await page.goto(BASE + '/tangga/contoh-bahasa-inggris')
  await expectText(page, 'Anak tangga 1 dari 2')
  await expectText(page, 'He eat rice.')
  await page.goto(BASE + '/tangga/xyz')
  await expectText(page, 'Batu loncatan tidak ditemukan')
  await audit(page, 'tangga not found')
  await page.goto(BASE + '/foto/xyz')
  await expectText(page, 'Sesi foto tidak ditemukan')
  await audit(page, 'foto not found')
  // A fresh tab has no history, so the back button uses the return path.
  const tab = await ctx.newPage()
  await tab.goto(BASE + '/tangga/contoh?kembali=//contoh.test')
  await tab.getByText('Anak tangga 1 dari 3').waitFor()
  await tab.getByRole('button', { name: 'Kembali' }).click()
  await tab.waitForURL('**/latihan/**')
  expectEq(
    'unsafe return path ignored',
    new URL(tab.url()).pathname,
    '/latihan/ch-matematika-8-3',
  )
  await tab.goto(BASE + '/tangga/contoh?kembali=%2Ffoto%2Fcontoh')
  await tab.getByText('Anak tangga 1 dari 3').waitFor()
  await tab.getByRole('button', { name: 'Kembali' }).click()
  await tab.waitForURL('**/foto/contoh')
  log('ok   safe return path used')

  expect(problems).toEqual([])
})
