import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import { LIVE as BASE, onboard, signIn, sql } from '../support/live.ts'

const { problems, log, audit } = harness()
const expectEq = (label, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want))
    problems.push(
      `${label}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`,
    )
  else log('ok  ', label)
}
const seg = (page, n) =>
  page.getByRole('button', {
    name: new RegExp(`^(Langkah|Kalimat|Baris) ${n}:`),
  })
const EMAIL = `t20-${Date.now()}@example.com`
const uid = () => sql(`select id from auth.users where email='${EMAIL}'`)

// The rest of this spec counts single items, so the question bank steps aside.
test.afterAll(() => {
  sql(
    `update items set status='approved' where status='rejected' and created_by='ai'`,
  )
})

test('Bab dari database, latihan tersimpan, buku kesalahan, Latih ini, admin', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 1,
  })
  const page = await ctx.newPage()
  page.on(
    'console',
    (m) =>
      m.type() === 'error' &&
      !/status of 4\d\d|Failed to load resource/.test(m.text()) &&
      problems.push('console: ' + m.text()),
  )
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))

  await signIn(page, EMAIL)
  await onboard(page)
  await page
    .getByText(/Belum ada data|Dari 30 hari/)
    .first()
    .waitFor()
  const main = await page.innerText('main')
  expectEq('no prototype notes on Beranda', main.includes('Prototipe'), false)
  expectEq(
    'new student: no mistakes yet',
    main.includes('Belum ada data'),
    true,
  )
  await audit(page, '/ live')

  // T-49: every chapter is open, with at least 20 questions.
  expectEq(
    'chapters under 20 questions',
    sql(
      `select count(*) from chapters c where (select count(*) from items i where i.chapter_id=c.id and i.status='approved') < 20`,
    ),
    '0',
  )
  await page.getByRole('link', { name: /Matematika/ }).click()
  await page.waitForURL('**/mapel/matematika')
  await page
    .getByText(/0 dari 2\d soal/)
    .first()
    .waitFor()
  expectEq(
    'eight chapters open',
    ((await page.innerText('main')).match(/0 dari 2\d soal/g) || []).length,
    8,
  )
  await page
    .getByRole('link', {
      name: /^Persamaan dan Pertidaksamaan Linear Satu Variabel/,
    })
    .click()
  await page.getByText(/^Soal 1 dari 2\d$/).waitFor()
  await audit(page, 'practice with the bank')
  sql(
    `update items set status='rejected' where status='approved' and created_by='ai'`,
  )
  await page.goto(BASE + '/')

  // Mapel Matematika SMP 8: all 6 chapters, only 8-3 has an approved item.
  await page.getByRole('link', { name: /Matematika/ }).click()
  await page.waitForURL('**/mapel/matematika')
  await page.getByText('0 dari 1 soal').waitFor()
  const mapel = await page.innerText('main')
  expectEq('eight chapters listed', (mapel.match(/Bab \d/g) || []).length, 8)
  expectEq('one ready, progress 0', mapel.includes('0 dari 1 soal'), true)
  expectEq(
    'others muted',
    (mapel.match(/Soal sedang disiapkan/g) || []).length,
    7,
  )

  // Play it; the first save fails (offline), then "Coba simpan lagi" works.
  await page.route('**/rest/v1/attempts*', (r) =>
    r.request().method() === 'POST' ? r.abort() : r.continue(),
  )
  await page
    .getByRole('link', {
      name: /^Persamaan dan Pertidaksamaan Linear Satu Variabel/,
    })
    .click()
  await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').waitFor()
  await seg(page, 2).click()
  await page.getByText('Petunjuk 1').waitFor()
  await seg(page, 1).click()
  await page.getByRole('tab', { name: 'Ketik sendiri' }).click()
  await page.getByLabel('Bagian yang benar').fill('2x = 13 + 5')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page.getByRole('button', { name: /Isi jawaban akhir/ }).click()
  await page.getByLabel('Jawaban akhirmu').fill('4')
  await page.getByLabel('Jawaban akhirmu').press('Enter')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await page.getByRole('button', { name: /Selesai bab ini/ }).click()
  await page.getByText('1 hasil belum tersimpan ke riwayatmu.').waitFor()
  log('ok   unsaved result shown')
  expectEq(
    'nothing saved while offline',
    sql(`select count(*) from attempts where user_id='${uid()}'`),
    '0',
  )
  await audit(page, 'practice end unsaved')
  await page.screenshot({ path: `${OUT}/t21-unsaved.png` })
  await page.unroute('**/rest/v1/attempts*')
  await page.getByRole('button', { name: 'Coba simpan lagi' }).click()
  await page.getByText('1 hasil belum tersimpan').waitFor({ state: 'detached' })
  expectEq(
    'attempt row',
    sql(
      `select source||'|'||found_mistake||'|'||wrong_taps||'|'||fix_correct||'|'||final_correct||'|'||(select code from mistake_types m where m.id=a.mistake_type_id)||'|'||(select title from chapters c where c.id=a.chapter_id) from attempts a where user_id='${uid()}'`,
    ),
    'bank|true|1|false|true|sign_change|Persamaan dan Pertidaksamaan Linear Satu Variabel',
  )

  // The first found mistake is also the first badge; its hat goes on.
  await page
    .getByRole('dialog', { name: 'Lencana baru: Detektif Pemula' })
    .waitFor()
  await page.getByRole('button', { name: 'Pakaikan sekarang' }).click()
  await page.getByRole('dialog').waitFor({ state: 'detached' })
  log('ok   first badge celebrated')

  // Progress and stats follow.
  await page.getByRole('link', { name: 'Pilih bab lain' }).click()
  await page.waitForURL('**/mapel/matematika')
  await page.getByText('1 dari 1 soal').waitFor()
  log('ok   progress 1 dari 1')
  await page.goto(BASE + '/profil')
  await page.getByText('1 soal dikerjakan').first().waitFor()
  log('ok   profil counts it')
  expectEq(
    'no prototype section',
    (await page.innerText('main')).includes('Mode prototipe'),
    false,
  )

  // Mistake book + Beranda card + Latih ini.
  await page.goto(BASE + '/buku-kesalahan')
  await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').waitFor()
  log('ok   mistake book shows the question')
  await audit(page, '/buku-kesalahan live')
  await page.goto(BASE + '/')
  await page
    .getByText('Lupa ganti tanda saat pindah ruas', { exact: true })
    .waitFor()
  log('ok   beranda mistake card')
  await page
    .getByRole('link', { name: /Latih ini/ })
    .first()
    .click()
  await page.waitForURL('**/latih/mt-matematika-sign_change')
  await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').waitFor()
  log('ok   latih ini loads the item')
  await page.goto(BASE + '/latih/mt-fisika-unit_conversion')
  await page.getByText('Soalnya belum ada').waitFor()
  log('ok   latih ini empty state (SMP has no approved fisika item)')

  // A draft stays hidden from students: its chapter is not playable.
  const draftId = sql(
    `select id from items where prompt='Susun jalan udara saat kita menarik napas.'`,
  )
  sql(
    `update items set status='draft', created_by='ai', reviewed_by=null, reviewed_at=null where id='${draftId}'`,
  )
  await page.goto(BASE + '/mapel/ipa')
  await page.getByText('Struktur dan Fungsi Tubuh (II)').waitFor()
  expectEq(
    'draft chapter not playable for the student',
    await page
      .locator('main li a', { hasText: 'Struktur dan Fungsi Tubuh (II)' })
      .count(),
    0,
  )

  // Admin: approve that draft; the student then sees it.
  sql(`update profiles set role='admin' where id='${uid()}'`)
  sql(`delete from items where prompt='Tentukan x dari x + 2 = 7.'`)
  await page.goto(BASE + '/profil')
  await page.reload()
  await page.getByRole('link', { name: 'Halaman admin' }).click()
  await page.waitForURL('**/admin')
  const drafts = () => sql(`select count(*) from items where status='draft'`)
  await page.getByText(`Draf (${drafts()})`).waitFor()
  log('ok   queue shows draft count')
  await audit(page, '/admin live')

  await page.goto(BASE + `/admin/soal/${draftId}`)
  await page.getByRole('button', { name: 'Setujui' }).click()
  await page.waitForURL('**/admin')
  await page.getByText('Soal disetujui.').waitFor()
  expectEq(
    'approved in db',
    sql(
      `select status||'|'||(reviewed_by='${uid()}')||'|'||(reviewed_at is not null) from items where id='${draftId}'`,
    ),
    'approved|true|true',
  )
  await page.goto(BASE + '/mapel/ipa')
  await page.getByText('0 dari 1 soal').first().waitFor()
  const ipa = await page.innerText('main')
  expectEq(
    'pernapasan chapter now open',
    ipa.includes('Struktur dan Fungsi Tubuh (II)'),
    true,
  )

  // New draft from the form, then reject it.
  await page.goto(BASE + '/admin/soal/baru')
  await page.getByRole('combobox', { name: 'Mapel' }).click()
  await page.getByRole('option', { name: 'Matematika', exact: true }).click()
  await page.getByRole('combobox', { name: 'Bab' }).click()
  await page
    .getByRole('option', {
      name: 'SMP 8 · Persamaan dan Pertidaksamaan Linear Satu Variabel',
    })
    .click()
  await page.getByRole('combobox', { name: 'Jenis kesalahan' }).click()
  await page
    .getByRole('option', { name: 'Lupa ganti tanda saat pindah ruas' })
    .click()
  await page.locator('#field-hint_1').fill('Coba cek lagi.')
  await page.locator('#field-hint_2').fill('Apa yang berubah?')
  await page.locator('#field-explanation').fill('Begini pembahasannya.')
  await page.getByText('Langkah salah', { exact: true }).click()
  await page.locator('#field-prompt').fill('Tentukan x dari x + 2 = 7.')
  const rows = page.locator('fieldset:has(#field-segments) ol li')
  const texts = ['x = 7 + 2', 'x = 9']
  while ((await rows.count()) < texts.length)
    await page.getByRole('button', { name: /^Tambah/ }).click()
  while ((await rows.count()) > texts.length)
    await rows
      .last()
      .getByRole('button', { name: /^Hapus/ })
      .click()
  for (let i = 0; i < texts.length; i++)
    await rows.nth(i).locator('input,textarea').fill(texts[i])
  await page
    .locator('label:has(input[name=wrong_index])', { hasText: 'Langkah 1' })
    .click()
  await page.locator('#field-correct_segment').fill('x = 7 - 2')
  await page.locator('#field-wrong_options-0').fill('x = 2 - 7')
  await page.locator('#field-wrong_options-1').fill('x = 7 : 2')
  await page.locator('#field-final_answer').fill('5')
  await page.getByRole('button', { name: 'Simpan sebagai draf' }).click()
  await page.waitForURL(/\/admin$/)
  await page.getByText('Soal baru tersimpan sebagai draf.').waitFor()
  expectEq(
    'new draft in db',
    sql(
      `select status||'|'||item_type||'|'||created_by from items where prompt='Tentukan x dari x + 2 = 7.'`,
    ),
    'draft|step_error|human',
  )
  await page.getByText(`Draf (${drafts()})`).waitFor()

  // The filters reach every question: one subject, then one chapter.
  await page.getByRole('button', { name: /^Ditolak/ }).click()
  await page.getByText(/^100 soal terbaru/).waitFor()
  await page.getByRole('combobox', { name: 'Mapel' }).click()
  await page.getByRole('option', { name: 'Informatika', exact: true }).click()
  await page.getByRole('combobox', { name: 'Bab' }).click()
  await page.getByRole('option', { name: /^SMA 11 · Tentang/ }).click()
  await page.getByText(/^2\d soal\./).waitFor()
  await audit(page, '/admin one chapter')
  await page.screenshot({ path: `${OUT}/t49-admin.png` })

  // Reports page loads (empty).
  sql(`delete from ai_reports`)
  await page.goto(BASE + '/admin/laporan')
  await page.getByText('Belum ada laporan').waitFor()
  log('ok   reports empty state')

  expect(problems).toEqual([])
})
