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
const EMAIL = `t25-${Date.now()}@example.com`
const uid = () => sql(`select id from auth.users where email='${EMAIL}'`)
const mode = (m) =>
  fetch(FAKE + '/mode', { method: 'POST', body: JSON.stringify({ mode: m }) })

test('Foto PR dengan AI tiruan: petunjuk, tanpa batas harian, batas bulanan, draf admin', async ({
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
      !/status of 4\d\d|status of 5\d\d|Failed to load resource/.test(
        m.text(),
      ) &&
      problems.push('console: ' + m.text()),
  )
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  // Everything the browser receives from Supabase, to prove hidden hints never arrive early.
  const received = []
  page.on('response', async (r) => {
    if (!r.url().includes(':54321')) return
    try {
      received.push({ url: r.url(), at: Date.now(), body: await r.text() })
    } catch {}
  })
  const sent = []
  page.on('request', (r) =>
    sent.push(
      r.url() +
        ' ' +
        JSON.stringify(r.headers()) +
        ' ' +
        (r.postData()?.slice(0, 200) ?? ''),
    ),
  )

  sql(`delete from items where prompt like 'AI-DRAF%'`)
  sql(`delete from ai_reports`)
  await signIn(page, EMAIL)
  await onboard(page)
  await mode('school')

  // Photo of homework.
  const photo = `${OUT}/t25-photo.jpg`
  await page.screenshot({ path: photo, type: 'jpeg' })
  await page.goto(BASE + '/foto')
  await page.getByText('Matematika', { exact: true }).click()
  await page.locator('input[type=file]:not([capture])').setInputFiles(photo)
  await page.getByRole('img', { name: 'Foto PR-mu' }).waitFor()
  const noteText = await page.innerText('main')
  expectEq('no prototype note on /foto', noteText.includes('Prototipe'), false)
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.waitForURL(/\/foto\/[0-9a-f-]{36}$/, { timeout: 30000 })
  const sid = page.url().split('/').pop()
  await page
    .getByRole('heading', {
      name: 'Ini yang aku baca dari fotomu. Sudah benar?',
    })
    .waitFor()
  expectEq(
    'reading shown',
    await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').count(),
    1,
  )
  expectEq(
    'session row',
    sql(
      `select status||'|'||(image_path='${uid()}/${sid}.jpg') from photo_sessions where id='${sid}'`,
    ),
    'confirming|true',
  )
  expectEq(
    'photo stored in own folder',
    sql(
      `select count(*) from storage.objects where bucket_id='homework-photos' and name='${uid()}/${sid}.jpg'`,
    ),
    '1',
  )
  expectEq(
    'usage counted',
    sql(
      `select count(*) from ai_usage where user_id='${uid()}' and function_name='read-photo'`,
    ),
    '1',
  )
  await audit(page, 'foto confirm live')

  // The check runs while the student still reads the board (T-48).
  await expect
    .poll(() =>
      sql(`select ai_result ? 'reply' from photo_sessions where id='${sid}'`),
    )
    .toBe('t')
  expectEq(
    'the early check stays secret',
    received.some((r) => /RAHASIA|x = 4/.test(r.body)),
    false,
  )

  // Confirm -> check. Hint 1 only, the ring on step 1.
  await page.getByRole('button', { name: 'Benar, periksa' }).click()
  await page
    .getByRole('heading', { name: 'Ada bagian yang perlu dicek' })
    .waitFor()
  await page.getByText('Coba cek lagi langkah ke-1.').waitFor()
  const body1 = await page.innerText('main')
  expectEq(
    'confirming uses the early check, not a second one',
    sql(
      `select count(*) from ai_usage where user_id='${uid()}' and function_name='check-work'`,
    ),
    '1',
  )
  expectEq(
    'final answer hidden before trying',
    /x = 4|RAHASIA/.test(body1),
    false,
  )
  await audit(page, 'foto check live')
  await page.screenshot({ path: `${OUT}/t25-check.png` })

  // Hint 2 on request.
  const askedAt = Date.now()
  const early = received.filter(
    (r) => r.at < askedAt && /RAHASIA-H2|RAHASIA-H3|x = 4/.test(r.body),
  )
  await page.getByRole('button', { name: 'Minta petunjuk lagi' }).click()
  await page.getByText(/RAHASIA-H2/).waitFor()
  expectEq(
    'hint 3 still hidden after hint 2',
    received.some((r) => /RAHASIA-H3|x = 4/.test(r.body)),
    false,
  )
  expectEq(
    'hint 2 / hint 3 / answer never sent before asked',
    early.map((r) => r.url),
    [],
  )

  // Wrong fix (AI asked), then right fix (local check).
  await page.getByLabel('Tulis langkah 1 yang benar').fill('2x = 13 + 5')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page
    .getByText('Coba baca petunjuknya, atau minta petunjuk lagi.')
    .waitFor()
  expectEq(
    'no answer after wrong fix',
    /x = 4|RAHASIA-H3/.test(await page.innerText('main')),
    false,
  )
  await page.getByLabel('Tulis langkah 1 yang benar').fill('2x = 8')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page.getByRole('dialog', { name: 'Soal ini beres!' }).waitFor()
  await page.getByRole('button', { name: 'Lihat pengerjaanku' }).click()
  expectEq(
    'final answer after the fix',
    (await page.innerText('main')).includes('Jawaban akhirnya: x = 4'),
    true,
  )
  expectEq(
    'mistake label',
    (await page.innerText('main')).includes(
      'Lupa ganti tanda saat pindah ruas',
    ),
    true,
  )
  expectEq(
    'session solved',
    sql(
      `select status||'|'||check_step_count||'|'||(revealed->>'tries') from photo_sessions where id='${sid}'`,
    ),
    'solved|2|1',
  )
  expectEq(
    'photo attempt',
    sql(
      `select source||'|'||found_mistake||'|'||fix_correct from attempts where photo_session_id='${sid}'`,
    ),
    'photo|false|true',
  )
  await audit(page, 'foto solved live')

  // Report.
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page.getByLabel(/Apa yang keliru/).fill('petunjuknya membingungkan')
  await page.getByRole('button', { name: 'Kirim laporan' }).click()
  await page.getByText('Terima kasih, laporanmu tercatat.').waitFor()
  expectEq(
    'report row',
    sql(`select ref_table||'|'||note from ai_reports where ref_id='${sid}'`),
    'photo_sessions|petunjuknya membingungkan',
  )

  // Reload keeps the state from the database.
  await page.reload()
  await page.getByText('Soal ini beres!').waitFor()
  expectEq('no second party', await page.getByRole('dialog').count(), 0)

  // Mistake book shows the photo question.
  await page.goto(BASE + '/buku-kesalahan')
  await page.getByText('Tentukan nilai x dari 2x + 5 = 13.').first().waitFor()
  log('ok   mistake book lists the photo')

  // Not schoolwork -> polite refusal.
  await mode('cat')
  await page.goto(BASE + '/foto')
  await page.getByText('Matematika', { exact: true }).click()
  await page.locator('input[type=file]:not([capture])').setInputFiles(photo)
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.getByText('Ini sepertinya bukan PR').waitFor({ timeout: 30000 })
  log('ok   not schoolwork refused')
  await audit(page, 'foto rejected live')

  // Students have no daily limit: 20 photos today, and the next one is still read.
  sql(
    `insert into ai_usage (user_id, function_name) select '${uid()}', 'read-photo' from generate_series(1,20)`,
  )
  await mode('school')
  const send = async () => {
    await page.goto(BASE + '/foto')
    await page.getByText('Matematika', { exact: true }).click()
    await page.locator('input[type=file]:not([capture])').setInputFiles(photo)
    await page.getByRole('button', { name: 'Kirim foto' }).click()
  }
  await send()
  await page.waitForURL(/\/foto\/[0-9a-f-]{36}$/, { timeout: 30000 })
  log('ok   photo 23 of the day still works')

  // Monthly cap / kill switch: pretend the month is used up.
  sql(
    `insert into ai_usage (user_id, function_name) select null, 'check-work' from generate_series(1,5000)`,
  )
  await send()
  await page
    .getByText(
      'Fitur AI sedang istirahat. Latihan dari bank soal tetap bisa dipakai, ya!',
    )
    .waitFor({ timeout: 30000 })
  log('ok   monthly cap pauses AI')
  sql(`delete from ai_usage where user_id is null`)

  // Admin AI drafts.
  sql(`update profiles set role='admin' where id='${uid()}'`)
  await page.goto(BASE + '/admin/soal/baru')
  await page.reload()
  await page.getByRole('combobox', { name: 'Mapel' }).click()
  await page.getByRole('option', { name: 'Matematika', exact: true }).click()
  await page.getByRole('combobox', { name: 'Bab' }).click()
  await page
    .getByRole('option', {
      name: 'SMP 8 · Persamaan dan Pertidaksamaan Linear Satu Variabel',
    })
    .click()
  await page.getByRole('button', { name: 'Buat draf dengan AI' }).click()
  await page.waitForURL(/\/admin$/, { timeout: 30000 })
  await page
    .getByText('1 draf dari AI tersimpan. Periksa sebelum disetujui.')
    .waitFor()
  expectEq(
    'ai draft row',
    sql(
      `select status||'|'||created_by from items where prompt like 'AI-DRAF%'`,
    ),
    'draft|ai',
  )
  expectEq(
    'student cannot see the draft',
    sql(
      `select count(*) from chapter_stats s join items i on i.chapter_id=s.chapter_id where i.prompt like 'AI-DRAF%' and s.approved_count <> (select count(*) from items a where a.chapter_id=i.chapter_id and a.status='approved')`,
    ),
    '0',
  )
  await page.goto(BASE + '/admin/laporan')
  await page.getByText('petunjuknya membingungkan').waitFor()
  log('ok   admin sees the report')

  // The API key never reaches the browser.
  expectEq(
    'no AI key in browser traffic',
    sent.filter((s) => s.includes('fake-local-key')).length +
      received.filter((r) => r.body.includes('fake-local-key')).length,
    0,
  )
  const calls = await (await fetch(FAKE + '/calls', { method: 'POST' })).json()
  expectEq(
    'the AI got the key in a header',
    calls.every((c) => c.key === 'Bearer fake-local-key-0123456789-0123456789'),
    true,
  )
  log('AI calls:', calls.map((c) => c.system.slice(0, 12)).join(', '))

  expect(problems).toEqual([])
})
