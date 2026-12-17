import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import { FAKE, LIVE as BASE, onboard, signIn, sql } from '../support/live.ts'

const { problems, log, audit } = harness()
const expectEq = (label, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want))
    problems.push(
      `${label}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`,
    )
  else log('ok  ', label)
}
const EMAIL = `t29-${Date.now()}@example.com`
const uid = () => sql(`select id from auth.users where email='${EMAIL}'`)
const fake = (path, body) =>
  fetch(FAKE + path, { method: 'POST', body: JSON.stringify(body) })
const ITEM = '11dbc5cb-a28a-05bb-b829-ce12fde0bb40'
const usage = (fn) =>
  sql(
    `select count(*) from ai_usage where user_id='${uid()}' and function_name='${fn}'`,
  )

async function wrongThrice(page) {
  await page.goto(BASE + '/latihan/ch-matematika-8-3')
  await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').waitFor()
  for (const n of [2, 3, 2])
    await page
      .getByRole('button', { name: new RegExp(`^Langkah ${n}:`) })
      .click()
  return page.getByRole('link', { name: 'Naik tangga pelan-pelan' })
}

async function climbMath(page, n, fix, fin, label) {
  await page.getByText(`Anak tangga ${n} dari 3`).waitFor()
  await page.getByRole('button', { name: /^Langkah 1:/ }).click()
  await page.getByRole('tab', { name: 'Ketik sendiri' }).click()
  await page.getByLabel('Bagian yang benar').fill(fix)
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page.getByText('Betul!').first().waitFor()
  await page.getByRole('button', { name: /Isi jawaban akhir/ }).click()
  await page.getByLabel('Jawaban akhirmu').fill(fin)
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await page.getByRole('button', { name: label }).click()
}

test('Batu loncatan dari AI tiruan', async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 1,
  })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  page.on(
    'console',
    (m) =>
      m.type() === 'error' &&
      !/status of 4\d\d|status of 5\d\d|Failed to load resource/.test(
        m.text(),
      ) &&
      problems.push('console: ' + m.text()),
  )
  await signIn(page, EMAIL)
  await onboard(page)
  sql(`delete from ai_reports`)

  // 1. Bank: 3 wrong taps -> AI staircase (first reply has a bad step, so it regenerates once).
  await fake('/stones', { mode: 'onebad' })
  const link = await wrongThrice(page)
  expectEq(
    'bank link',
    (await link.getAttribute('href')).startsWith(
      `/tangga/baru?soal=${ITEM}&kembali=`,
    ),
    true,
  )
  await link.click()
  await page.waitForURL(/\/tangga\/[0-9a-f-]{36}\?kembali=/, { timeout: 30000 })
  const setId = new URL(page.url()).pathname.split('/').pop()
  await page.getByText('Anak tangga 1 dari 3').waitFor()
  await page.getByText('Dibuat oleh AI').waitFor()
  expectEq('no prototype note', await page.getByText(/Prototipe/).count(), 0)
  await page.getByText(/TANGGA-1/).waitFor()
  expectEq(
    'set stored with 3 checked steps',
    sql(
      `select jsonb_array_length(steps)||'|'||current_step||'|'||completed from stepping_stone_sets where id='${setId}'`,
    ),
    '3|0|false',
  )
  expectEq(
    'the wrong-answer step was replaced',
    sql(
      `select count(*) from stepping_stone_sets, jsonb_array_elements(steps) s where id='${setId}' and s->>'final_answer'='6'`,
    ),
    '0',
  )
  expectEq(
    'one set counted, one retry counted',
    [usage('stepping-stones'), usage('stepping-stones-retry')],
    ['1', '1'],
  )
  await page.screenshot({ path: `${OUT}/t29-step1.png` })
  await audit(page, 'tangga live step 1')

  // Step 1 missed twice -> same step again; then right.
  const opts = page.getByRole('button', { name: /^Pilihan \d:/ })
  const names = await opts.evaluateAll((bs) => bs.map((b) => b.textContent))
  const wrongs = names
    .map((_, i) => i)
    .filter((i) => !names[i].includes('Rp8.000'))
  await opts.nth(wrongs[0]).click()
  await page.getByText('Petunjuk 1').waitFor()
  await opts.nth(wrongs[1]).click()
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await page.getByRole('button', { name: /Coba lagi anak tangga ini/ }).click()
  await page.getByText('Anak tangga 1 dari 3').waitFor()
  const n2 = await opts.evaluateAll((bs) => bs.map((b) => b.textContent))
  await opts.nth(n2.findIndex((n) => n.includes('Rp8.000'))).click()
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await page
    .getByRole('button', { name: /Naik ke anak tangga berikutnya/ })
    .click()
  await page.getByText('Anak tangga 2 dari 3').waitFor()
  await page.waitForTimeout(500)
  expectEq(
    'attempts saved as stepping_stone',
    sql(
      `select string_agg(found_mistake::text, ',' order by created_at) from attempts where stepping_stone_set_id='${setId}' and source='stepping_stone'`,
    ),
    'false,true',
  )
  expectEq(
    'progress saved',
    sql(`select current_step from stepping_stone_sets where id='${setId}'`),
    '1',
  )
  await page.reload()
  await page.getByText('Anak tangga 2 dari 3').waitFor()
  log('ok   reload continues on step 2')

  // Report a step.
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page.getByRole('textbox').last().fill('anak tangga ini aneh')
  await page.getByRole('button', { name: 'Kirim laporan' }).click()
  await page.getByText('Terima kasih, laporanmu tercatat.').waitFor()
  expectEq(
    'report row',
    sql(
      `select ref_table||'|'||(ref_id='${setId}') from ai_reports where note='anak tangga ini aneh'`,
    ),
    'stepping_stone_sets|true',
  )
  await page.keyboard.press('Escape')

  await climbMath(page, 2, 'x = 8', '8', /Naik ke anak tangga berikutnya/)
  await climbMath(page, 3, '3x = 15', '5', /Selesai naik tangga/)
  await page.getByText('Sekarang coba lagi soal awalmu!').waitFor()
  await page.waitForTimeout(500)
  expectEq(
    'completed',
    sql(`select completed from stepping_stone_sets where id='${setId}'`),
    't',
  )
  await audit(page, 'tangga live end')
  await page.getByRole('link', { name: /Kembali ke soal awal/ }).click()
  await page.waitForURL(`**/latihan/ch-matematika-8-3?soal=${ITEM}`)
  await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').waitFor()
  log('ok   back to the original item')

  // 2. Photo: after hint 3, "Aku belum paham" -> set linked to the session; again -> same set.
  await fake('/mode', { mode: 'school' })
  await fake('/stones', { mode: 'good' })
  const photo = `${OUT}/t29-photo.jpg`
  await page.screenshot({ path: photo, type: 'jpeg' })
  await page.goto(BASE + '/foto')
  await page.getByText('Matematika', { exact: true }).click()
  await page.locator('input[type=file]:not([capture])').setInputFiles(photo)
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.waitForURL(/\/foto\/[0-9a-f-]{36}$/, { timeout: 30000 })
  const sid = page.url().split('/').pop()
  await page.getByRole('button', { name: 'Benar, periksa' }).click()
  await page.getByText('Coba cek lagi langkah ke-1.').waitFor()
  expectEq(
    'no stairs before hint 3',
    await page.getByRole('link', { name: 'Aku belum paham' }).count(),
    0,
  )
  for (const h of [/RAHASIA-H2/, /RAHASIA-H3/]) {
    await page.getByRole('button', { name: 'Minta petunjuk lagi' }).click()
    await page.getByText(h).waitFor()
  }
  const belum = page.getByRole('link', { name: 'Aku belum paham' })
  expectEq(
    'photo link',
    await belum.getAttribute('href'),
    `/tangga/baru?foto=${sid}&kembali=${encodeURIComponent('/foto/' + sid)}`,
  )
  await belum.click()
  await page.waitForURL(/\/tangga\/[0-9a-f-]{36}\?kembali=/, { timeout: 30000 })
  const photoSet = new URL(page.url()).pathname.split('/').pop()
  expectEq(
    'set linked to the photo',
    sql(
      `select photo_session_id from stepping_stone_sets where id='${photoSet}'`,
    ),
    sid,
  )
  await page.goto(`${BASE}/foto/${sid}`)
  await page.getByRole('link', { name: 'Aku belum paham' }).click()
  await page.waitForURL(new RegExp(`/tangga/${photoSet}`), { timeout: 30000 })
  expectEq('same set reused, no new AI call', usage('stepping-stones'), '2')

  // 3. Third set fine, fourth refused.
  await (await wrongThrice(page)).click()
  await page.waitForURL(/\/tangga\/[0-9a-f-]{36}\?kembali=/, { timeout: 30000 })
  await (await wrongThrice(page)).click()
  await page
    .getByText(
      'Jatah soal batu loncatan hari ini sudah habis. Coba lagi besok, ya!',
    )
    .waitFor({ timeout: 30000 })
  await page.getByText('Anak tangga belum siap').waitFor()
  await page.screenshot({ path: `${OUT}/t29-limit.png` })
  await audit(page, 'tangga limit')
  expectEq(
    'three sets',
    sql(`select count(*) from stepping_stone_sets where user_id='${uid()}'`),
    '3',
  )

  // 4. AI keeps writing wrong steps: explanation instead.
  sql(`delete from ai_usage where user_id='${uid()}'`)
  await fake('/stones', { mode: 'bad' })
  await (await wrongThrice(page)).click()
  await page
    .getByText(
      'Anak tangga untuk soal ini belum bisa dibuat. Baca lagi pembahasannya pelan-pelan, ya.',
    )
    .waitFor({ timeout: 30000 })
  await page.getByRole('link', { name: 'Kembali ke soal awal' }).click()
  await page.waitForURL(`**/latihan/ch-matematika-8-3?soal=${ITEM}`)
  expectEq(
    'no set stored for bad steps',
    sql(`select count(*) from stepping_stone_sets where user_id='${uid()}'`),
    '3',
  )

  // 5. Someone else's set is not readable.
  const other = await browser.newContext()
  const op = await other.newPage()
  await signIn(op, `t29-other-${Date.now()}@example.com`)
  await onboard(op)
  await op.goto(`${BASE}/tangga/${setId}`)
  await op.getByText('Batu loncatan tidak ditemukan').waitFor()
  log('ok   other student cannot open the set')

  expect(problems).toEqual([])
})
