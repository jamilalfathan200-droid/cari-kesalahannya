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
const expectText = async (page, text, label = String(text)) => {
  try {
    await page
      .getByText(text, { exact: false })
      .first()
      .waitFor({ timeout: 4000 })
    log('ok  ', label)
  } catch {
    problems.push('missing text: ' + label + ' @ ' + page.url())
  }
}
const focusedId = (page) =>
  page.evaluate(
    () => document.activeElement?.id || document.activeElement?.tagName,
  )
const profile = {
  id: 'user-prototype',
  nickname: 'Dian',
  level: 'SMP',
  grade: 8,
  elective_subject_ids: [],
  role: 'student',
  parent_email: 'wali@example.com',
  parent_token: '00000000-0000-0000-0000-000000000000',
  consent_at: '2026-12-17T00:00:00+07:00',
  parent_notified_at: null,
  created_at: '2026-12-17T00:00:00+07:00',
}
const setState = (page, s) =>
  page.evaluate(
    (s) => localStorage.setItem('carikes.prototype', JSON.stringify(s)),
    s,
  )
const base = (extra = {}) => ({
  entered: true,
  profile,
  admin: true,
  view: 'sample',
  ...extra,
})

async function pick(page, triggerName, option) {
  await page.getByRole('combobox', { name: triggerName }).click()
  await page.getByRole('option', { name: option, exact: true }).click()
}

test('Profil, buku kesalahan, pengaturan, hapus data, admin', async ({
  browser,
}) => {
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

  // Every data page in every data view.
  const pages = [
    ['/', 'Beranda'],
    ['/profil', 'Profil'],
    ['/buku-kesalahan', 'Buku Kesalahan'],
    ['/latih/mt-fisika-unit_conversion', 'Latih ini'],
    ['/admin', 'Admin antrean'],
    ['/admin/laporan', 'Admin laporan'],
  ]
  const expectByView = {
    loading: 'Memuat',
    error: 'Coba lagi',
  }
  for (const view of ['sample', 'empty', 'loading', 'error']) {
    await setState(page, base({ view }))
    for (const [path, name] of pages) {
      await page.goto(BASE + path)
      await page.locator('h1').first().waitFor()
      await page.waitForTimeout(150)
      if (expectByView[view])
        await expectText(page, expectByView[view], `${name} ${view}`)
      await page.screenshot({
        path: `${OUT}/t10-${name.replace(/ /g, '-')}-${view}.png`,
        fullPage: true,
      })
      await audit(page, `${name} [${view}]`)
    }
  }
  await setState(page, base({ view: 'empty' }))
  await page.goto(BASE + '/')
  await expectText(page, 'Belum ada data. Yuk mulai latihan!')
  await page.goto(BASE + '/buku-kesalahan')
  await expectText(page, 'Belum ada kesalahan tercatat')
  await page.goto(BASE + '/admin')
  await expectText(page, 'Belum ada soal')
  await page.goto(BASE + '/admin/laporan')
  await expectText(page, 'Belum ada laporan')
  await page.goto(BASE + '/profil')
  await expectText(page, 'Belum ada hasil')

  // T-33: the public key shows only after the secret one is saved.
  await page.goto(BASE + '/admin/cadangan')
  await page.getByRole('button', { name: 'Buat kunci' }).click()
  await page.getByText(/^AGE-SECRET-KEY-1[0-9A-Z]{58}$/).waitFor()
  expect(await page.getByText(/^age1/).count()).toBe(0)
  await page.getByLabel('Kunci rahasia sudah saya simpan').click()
  await page.getByText(/^age1[a-z0-9]{58}$/).waitFor()
  await audit(page, 'Admin cadangan')
  await page.screenshot({ path: `${OUT}/t33-cadangan.png`, fullPage: true })

  // Retry from error.
  await setState(page, base({ view: 'error' }))
  await page.goto(BASE + '/profil')
  await page.getByRole('button', { name: 'Coba lagi' }).click()
  await expectText(page, 'akurasi', 'retry shows stats')

  // Beranda mistake card -> Latih ini.
  await setState(page, base())
  await page.goto(BASE + '/')
  await expectText(page, 'Satuan tidak dikonversi')
  await page
    .getByRole('link', { name: /Latih ini.*Satuan tidak dikonversi/ })
    .click()
  await page.waitForURL('**/latih/mt-fisika-unit_conversion')
  // SMP 8 has no fisika item for this mistake yet: an honest empty state.
  await expectText(page, 'Soalnya belum ada', 'latih ini SMP empty')
  await setState(
    page,
    base({
      profile: {
        ...profile,
        level: 'SMA',
        grade: 11,
        elective_subject_ids: ['sub-fisika'],
      },
    }),
  )
  await page.goto(BASE + '/latih/mt-fisika-unit_conversion')
  await page.getByText('Ketuk bagian yang salah.').first().waitFor()
  log('ok   latih ini opens a player for SMA 11')
  await audit(page, 'latih ini SMA player')
  await setState(page, base())

  // Profil stats.
  await page.goto(BASE + '/profil')
  await expectText(page, 'Hasil per mapel')
  expectEq(
    'profil has stat cards',
    (await page.getByText(/% akurasi/).count()) > 0,
    true,
  )

  // Buku Kesalahan filters.
  await page.goto(BASE + '/buku-kesalahan')
  await page.getByRole('group', { name: /mapel/i }).waitFor()
  const all = await page.locator('main li').count()
  await page.getByRole('button', { name: 'Fisika', exact: true }).click()
  await page.getByRole('combobox', { name: 'Jenis kesalahan' }).waitFor()
  const fis = await page.locator('main li').count()
  expectEq('fisika filter narrows', fis > 0 && fis < all, true)
  await pick(page, 'Jenis kesalahan', 'Rumus tertukar')
  const swap = await page.locator('main li').count()
  expectEq('mistake filter narrows', swap > 0 && swap < fis, true)
  await audit(page, 'buku kesalahan filtered')
  await page.screenshot({ path: `${OUT}/t10-buku-filter.png`, fullPage: true })

  // Pengaturan: edit, validation, save.
  await page.goto(BASE + '/pengaturan')
  await page.getByRole('heading', { level: 1, name: 'Pengaturan' }).waitFor()
  await audit(page, 'pengaturan')
  await page.screenshot({ path: `${OUT}/t10-pengaturan.png`, fullPage: true })
  await page.locator('#field-nickname').fill('A')
  await page.getByRole('button', { name: 'Simpan perubahan' }).click()
  await expectText(page, 'minimal 2 huruf')
  expectEq('focus nickname', await focusedId(page), 'field-nickname')
  await page.locator('#field-nickname').fill('Dian Baru')
  await page.getByText('SMA (kelas 10-12)').click()
  await page.getByRole('button', { name: 'Simpan perubahan' }).click()
  await expectText(page, 'Pilih kelasmu.')
  await page.getByText('Kelas 11', { exact: true }).click()
  await page.getByRole('button', { name: 'Simpan perubahan' }).click()
  await expectText(page, 'Pilih minimal 1 mapel pilihan.')
  await page.getByText('Fisika', { exact: true }).click()
  await page.getByRole('button', { name: 'Simpan perubahan' }).click()
  await expectText(page, 'Perubahan tersimpan')
  const saved = await page.evaluate(
    () => JSON.parse(localStorage.getItem('carikes.prototype')).profile,
  )
  expectEq(
    'saved profile',
    [
      saved.nickname,
      saved.level,
      saved.grade,
      saved.elective_subject_ids,
      saved.parent_email,
    ],
    ['Dian Baru', 'SMA', 11, ['sub-fisika'], 'wali@example.com'],
  )

  // Keluar.
  await page.getByRole('button', { name: 'Keluar' }).click()
  await page.waitForURL('**/masuk')
  expectEq(
    'signed out keeps profile',
    await page.evaluate(
      () =>
        JSON.parse(localStorage.getItem('carikes.prototype')).profile?.nickname,
    ),
    'Dian Baru',
  )

  // Hapus semua dataku.
  await setState(page, base())
  await page.evaluate(() => sessionStorage.setItem('carikes.foto.contoh', '{}'))
  await page.goto(BASE + '/pengaturan')
  await page.getByRole('button', { name: 'Hapus semua dataku' }).click()
  const dialog = page.getByRole('dialog')
  await dialog.waitFor()
  await page.waitForTimeout(400)
  await audit(page, 'hapus dialog')
  await page.screenshot({ path: `${OUT}/t10-hapus-dialog.png` })
  await dialog.getByRole('button', { name: 'Hapus semuanya' }).click()
  await expectText(page, 'Ketik HAPUS dulu')
  expectEq(
    'focus confirm input',
    (await focusedId(page)).length > 0 &&
      (await page.evaluate(() => document.activeElement.tagName)),
    'INPUT',
  )
  await dialog.getByRole('button', { name: 'Batal' }).click()
  expectEq(
    'cancel keeps data',
    await page.evaluate(
      () => !!JSON.parse(localStorage.getItem('carikes.prototype')).profile,
    ),
    true,
  )
  await page.getByRole('button', { name: 'Hapus semua dataku' }).click()
  await page.getByLabel('Ketik HAPUS untuk memastikan').fill('hapus')
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Hapus semuanya' })
    .click()
  await page.waitForURL('**/masuk')
  await expectText(page, 'Semua datamu sudah dihapus')
  const after = await page.evaluate(() => ({
    s: JSON.parse(localStorage.getItem('carikes.prototype')),
    foto: sessionStorage.getItem('carikes.foto.contoh'),
  }))
  expectEq(
    'wiped',
    [after.s.entered, after.s.profile, after.s.admin, after.foto],
    [false, null, false, null],
  )
  await page.screenshot({
    path: `${OUT}/t10-masuk-dihapus.png`,
    fullPage: true,
  })
  await page.reload()
  await page.locator('h1').waitFor()
  expectEq(
    'notice shows once',
    await page.getByText('Semua datamu sudah dihapus').count(),
    0,
  )

  // Public pages while signed out.
  await page.goto(BASE + '/privasi')
  await page
    .getByRole('heading', { level: 1, name: 'Aturan pakai dan privasi' })
    .waitFor()
  for (const t of [
    '7 hari',
    '[email kontak belum diisi]',
    'UU Nomor 27 Tahun 2022',
    'bukan untuk menentukan nilai rapor',
    'tidak bisa melihat foto PR',
  ])
    await expectText(page, t)
  await audit(page, 'privasi')
  await page.screenshot({ path: `${OUT}/t10-privasi.png`, fullPage: true })
  await page.goto(BASE + '/hapus-data')
  await expectText(page, 'Link ini tidak lengkap')
  await audit(page, 'hapus-data no token')
  await page.goto(BASE + '/hapus-data?token=contoh')
  await page.getByRole('button', { name: 'Hapus semua data' }).click()
  await expectText(page, 'Centang dulu kotak di atas.')
  expectEq('focus checkbox', await focusedId(page), 'field-sure')
  await audit(page, 'hapus-data form')
  await page.screenshot({ path: `${OUT}/t10-hapus-data.png`, fullPage: true })
  await page.getByLabel(/Saya orang tua atau wali/).click()
  await page.getByRole('button', { name: 'Hapus semua data' }).click()
  await expectText(page, 'Data sudah dihapus')
  await audit(page, 'hapus-data done')

  // Admin queue -> review -> approve.
  await page.goto(BASE + '/masuk')
  await setState(page, base())
  await page.goto(BASE + '/admin')
  await expectText(page, 'Draf (4)')
  await pick(page, 'Mapel', 'Matematika')
  expectEq('subject filter', await page.locator('main li').count(), 1)
  await page.screenshot({
    path: `${OUT}/t10-admin-antrean.png`,
    fullPage: true,
  })
  await page
    .getByRole('link', { name: /Periksa.*Tentukan nilai x dari 3x/ })
    .click()
  await page.waitForURL('**/admin/soal/draft-matematika-1')
  await audit(page, 'admin periksa')
  await page.getByRole('tab', { name: 'Pratinjau' }).click()
  await page.getByText('Tentukan nilai x dari 3x - 4 = 11.').first().waitFor()
  await page.getByRole('button', { name: /Langkah 1/ }).click()
  await expectText(page, 'Ketemu!', 'preview tap works')
  await page.screenshot({
    path: `${OUT}/t10-admin-pratinjau.png`,
    fullPage: true,
  })
  await page.getByRole('tab', { name: 'Isian' }).click()
  await page.getByRole('button', { name: 'Setujui' }).click()
  await page.waitForURL(/\/admin$/)
  await expectText(page, 'Soal disetujui')
  await expectText(page, 'Draf (3)')
  await expectText(page, 'Disetujui (11)')

  // New item: empty save, then every item type with a preview.
  await page.goto(BASE + '/admin/soal/baru')
  expectEq(
    'AI button disabled',
    await page
      .getByRole('button', { name: 'Buat draf dengan AI' })
      .isDisabled(),
    true,
  )
  await page.getByRole('button', { name: 'Simpan sebagai draf' }).click()
  await expectText(page, 'Pilih bab.')
  await page.waitForTimeout(100)
  expectEq('focus subject first', await focusedId(page), 'field-subject')
  await page.screenshot({
    path: `${OUT}/t10-admin-baru-error.png`,
    fullPage: true,
  })
  await page.getByRole('tab', { name: 'Pratinjau' }).click()
  await expectText(page, 'Pratinjau belum bisa ditampilkan')

  const common = async (subject, chapter, mistake) => {
    await page.getByRole('tab', { name: 'Isian' }).click()
    await pick(page, 'Mapel', subject)
    await pick(page, 'Bab', chapter)
    await pick(page, 'Jenis kesalahan', mistake)
    await page.locator('#field-hint_1').fill('Coba cek lagi.')
    await page.locator('#field-hint_2').fill('Apa yang berubah?')
    await page.locator('#field-explanation').fill('Begini pembahasannya.')
  }
  const fillSegments = async (texts) => {
    const rows = page.locator('fieldset:has(#field-segments) ol li')
    while ((await rows.count()) < texts.length)
      await page.getByRole('button', { name: /^Tambah/ }).click()
    while ((await rows.count()) > texts.length)
      await rows
        .last()
        .getByRole('button', { name: /^Hapus/ })
        .click()
    for (let i = 0; i < texts.length; i++)
      await rows.nth(i).locator('input,textarea').fill(texts[i])
  }
  const preview = async (label, prompt, expectCards) => {
    await page.getByRole('button', { name: 'Simpan sebagai draf' }).click()
    await expectText(page, 'Tersimpan sebagai draf', `${label} saves`)
    await page.getByRole('tab', { name: 'Pratinjau' }).click()
    await page
      .getByText(prompt)
      .first()
      .waitFor({ timeout: 4000 })
      .catch(() => problems.push(`${label}: preview missing prompt`))
    await expectText(page, expectCards, `${label} preview cards`)
    await audit(page, `admin preview ${label}`)
    await page.screenshot({
      path: `${OUT}/t10-admin-${label}.png`,
      fullPage: true,
    })
  }

  await common(
    'Matematika',
    'SMP 8 · Persamaan dan Pertidaksamaan Linear Satu Variabel',
    'Lupa ganti tanda saat pindah ruas',
  )
  await page.getByText('Langkah salah', { exact: true }).click()
  await page.locator('#field-prompt').fill('Tentukan x dari x + 2 = 7.')
  await fillSegments(['x = 7 + 2', 'x = 9'])
  await page
    .locator('label:has(input[name=wrong_index])', { hasText: 'Langkah 1' })
    .click()
  await page.locator('#field-correct_segment').fill('x = 7 - 2')
  await page.locator('#field-wrong_options-0').fill('x = 2 - 7')
  await page.locator('#field-wrong_options-1').fill('x = 7 : 2')
  await page.locator('#field-final_answer').fill('5')
  await preview('step', 'Tentukan x dari x + 2 = 7.', 'x = 7 + 2')

  await common(
    'Bahasa Inggris',
    'SMP 8 · Embrace Yourself',
    'Kata kerja tidak cocok dengan subjek',
  )
  await page.getByText('Kalimat salah', { exact: true }).click()
  await page.locator('#field-prompt').fill('Ada satu kalimat yang salah.')
  await fillSegments(['I am Rina.', 'She play piano.'])
  await page
    .locator('label:has(input[name=wrong_index])', { hasText: 'Kalimat 2' })
    .click()
  await page.locator('#field-correct_segment').fill('She plays piano.')
  await page.locator('#field-wrong_options-0').fill('She playing piano.')
  await page.locator('#field-wrong_options-1').fill('She played pianos.')
  await page.locator('#field-final_answer').fill('')
  await preview('sentence', 'Ada satu kalimat yang salah.', 'She play piano.')

  await common(
    'Informatika',
    'SMA 10 · Algoritma dan Pemrograman',
    'Batas perulangan salah',
  )
  await page.getByText('Kode salah', { exact: true }).click()
  await page.locator('#field-prompt').fill('Cetak 1 sampai 3.')
  await fillSegments(['for i in range(3):', '    print(i)'])
  await page
    .locator('label:has(input[name=wrong_index])', { hasText: 'Baris 1' })
    .click()
  await page.locator('#field-correct_segment').fill('for i in range(1, 4):')
  await page.locator('#field-wrong_options-0').fill('for i in range(1, 3):')
  await page.locator('#field-wrong_options-1').fill('for i in range(4):')
  await preview('code', 'Cetak 1 sampai 3.', 'for i in range(3):')

  await common(
    'Biologi',
    'SMP 8 · Struktur dan Fungsi Tubuh (I): Pencernaan dan Peredaran Darah',
    'Urutan proses tertukar',
  )
  await page.getByText('Urutan salah', { exact: true }).click()
  await page.locator('#field-prompt').fill('Susun urutan pencernaan.')
  await fillSegments(['Mulut', 'Lambung', 'Kerongkongan'])
  await page.getByRole('button', { name: 'Simpan sebagai draf' }).click()
  await expectText(page, 'Susun urutan benar yang berbeda')
  // Move "Kerongkongan" up one place with the arrow button.
  await page
    .getByRole('button', { name: /Naikkan.*Kerongkongan|Kerongkongan.*naik/i })
    .first()
    .click()
  await preview('order', 'Susun urutan pencernaan.', 'Lambung')

  await common(
    'Kimia',
    'SMA 10 · Hukum Dasar Kimia di Sekitar Kita',
    'Reaksi belum setara',
  )
  await page.getByText('Pilihan ganda', { exact: true }).click()
  await page.locator('#field-prompt').fill('Mana yang setara?')
  await page.locator('#field-segments').fill('H2 + O2 → H2O sudah setara.')
  await page.locator('#field-correct_segment').fill('2H2 + O2 → 2H2O')
  await page.locator('#field-wrong_options-0').fill('H2 + O2 → 2H2O')
  await page.locator('#field-wrong_options-1').fill('2H2 + 2O2 → 2H2O')
  await preview('choice', 'Mana yang setara?', '2H2 + O2 → 2H2O')

  await page.goto(BASE + '/admin/soal/tidak-ada')
  await expectText(page, 'Soal tidak ditemukan')

  expect(problems).toEqual([])
})
