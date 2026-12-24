import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import { FAKE, LIVE as BASE, onboard, signIn, sql } from '../support/live.ts'

// T-37/T-38: papan soal with a careful re-read, then guide mode step by step.
const { problems, log, audit } = harness()
const expectEq = (label, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want))
    problems.push(
      `${label}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`,
    )
  else log('ok  ', label)
}
const EMAIL = `t38-${Date.now()}@example.com`
const uid = () => sql(`select id from auth.users where email='${EMAIL}'`)

test('Bimbingan langkah demi langkah: baca ulang, rumus per langkah, jawaban tetap rahasia', async ({
  browser,
}) => {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 1,
  })
  const page = await ctx.newPage()
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  const received = []
  page.on('response', async (r) => {
    if (!r.url().includes(':54321')) return
    try {
      received.push(await r.text())
    } catch {}
  })
  const seen = (s) => received.some((b) => b.includes(s))

  await page.addInitScript(() => {
    window.__played = []
    HTMLMediaElement.prototype.play = function () {
      window.__played.push(
        this.src
          .split('/')
          .pop()
          .replace(/-[\w-]{8}\./, '.'),
      )
      return Promise.resolve()
    }
  })
  const lastSound = () => page.evaluate(() => window.__played.at(-1))
  await signIn(page, EMAIL)
  await onboard(page)
  await fetch(FAKE + '/mode', {
    method: 'POST',
    body: JSON.stringify({ mode: 'school' }),
  })
  const photo = `${OUT}/t38-photo.jpg`
  await page.screenshot({ path: photo, type: 'jpeg' })
  await page.goto(BASE + '/foto')
  await page.getByText('Matematika', { exact: true }).click()
  await page.getByText('Bimbing aku mengerjakan').click()
  await page.getByText('Potret soalnya saja.', { exact: false }).waitFor()
  await page.locator('input[type=file]:not([capture])').setInputFiles(photo)
  await page.getByRole('button', { name: 'Kirim foto' }).click()
  await page.waitForURL(/\/foto\/[0-9a-f-]{36}$/, { timeout: 30000 })
  const sid = page.url().split('/').pop()

  // The plan is made while the student checks the reading. Waiting here stands
  // in for the seconds a person needs to read the board.
  const planned = (question) =>
    expect
      .poll(() =>
        sql(
          `select ai_result->>'question' from photo_sessions where id='${sid}' and ai_result ? 'steps'`,
        ),
      )
      .toBe(question)
  // Papan soal: the typed exponent shows as a superscript.
  await page.getByText('Papan soal').waitFor()
  expectEq(
    'exponent raised',
    await page.locator('main sup').first().innerText(),
    'x+3',
  )
  expectEq(
    'mode stored',
    sql(`select mode from photo_sessions where id='${sid}'`),
    'guide',
  )
  expectEq(
    'no answer lines in guide mode',
    await page.getByText('Jawabanmu').count(),
    0,
  )
  await page.screenshot({ path: `${OUT}/t37-board.png`, fullPage: true })
  await audit(page, 'papan soal')

  await planned('Tentukan nilai x dari 2^(x+3) = 23.')

  // Careful re-read, more than once.
  await page
    .getByRole('button', { name: 'Baca ulang lebih teliti', exact: true })
    .click()
  await page.getByText(/BACA-ULANG/).waitFor({ timeout: 30000 })
  await page
    .getByRole('button', { name: 'Baca ulang lebih teliti', exact: true })
    .click()
  await expect
    .poll(
      () =>
        sql(
          `select revealed->>'rereads' from photo_sessions where id='${sid}'`,
        ),
      { timeout: 30000 },
    )
    .toBe('2')
  await expect(
    page.getByRole('button', { name: 'Baca ulang lebih teliti', exact: true }),
  ).toBeEnabled()
  expectEq(
    'usage: one photo, two re-reads',
    sql(
      `select string_agg(function_name||'='||n, ',' order by function_name) from (select function_name, count(*) n from ai_usage where user_id='${uid()}' and function_name like 'read%' group by 1) x`,
    ),
    'read-photo=1,read-photo-retry=2',
  )

  await planned('BACA-ULANG: Tentukan nilai x dari 2^(x+3) = 32.')

  // Type the question, confirm, start without the overview.
  await page.getByRole('button', { name: 'Ketik sendiri' }).click()
  await page.getByLabel('Soal').fill('Tentukan nilai x dari 2^(x+3) = 32.')
  await page.getByRole('button', { name: 'Soal sudah benar' }).click()
  await page.getByRole('heading', { name: 'Mau mulai dari mana?' }).waitFor()
  await audit(page, 'guide start')
  await planned('Tentukan nilai x dari 2^(x+3) = 32.')
  const plansMade = () =>
    sql(
      `select count(*) from ai_usage where user_id='${uid()}' and function_name='guide-plan'`,
    )
  const before = plansMade()
  // The round "?" explains the button beside it, and closes again.
  const why = page.getByRole('button', { name: 'Penjelasan: Langsung mulai' })
  await why.click()
  await page.getByText(/tanpa melihat rumus/).waitFor()
  await page.screenshot({ path: `${OUT}/t42-start.png`, fullPage: true })
  await why.click()
  expectEq(
    'help closes',
    await page.getByText(/tanpa melihat rumus/).count(),
    0,
  )
  await page
    .getByRole('button', { name: 'Langsung mulai', exact: true })
    .click()
  await page
    .getByRole('heading', { name: 'Langkah 1' })
    .waitFor({ timeout: 30000 })
  await page.getByText('Ubah 32 menjadi 2 pangkat berapa.').waitFor()
  expectEq('start reuses the prepared plan', plansMade(), before)
  expectEq('overview hidden until asked', seen('RENCANA'), false)
  expectEq('formula hidden until asked', seen('RUMUS-1'), false)
  expectEq(
    'step answers never sent',
    seen('2^5') || seen('Samakan pangkatnya'),
    false,
  )
  await page.screenshot({ path: `${OUT}/t38-step1.png`, fullPage: true })
  await audit(page, 'guide step 1')

  // A student faster than the plan: the server plans the later steps itself.
  const isOpen = () =>
    sql(
      `select coalesce(ai_result->>'open', 'whole') from photo_sessions where id='${sid}'`,
    )
  await expect.poll(isOpen).toBe('whole')
  sql(
    `update photo_sessions set ai_result = ai_result || jsonb_build_object('open', true, 'final_answer', '', 'steps', jsonb_build_array(ai_result->'steps'->0)) where id='${sid}'`,
  )

  // Wrong answer (AI says no), then the formula, then a right answer checked locally.
  const splitLeaks = (leaks) =>
    fetch(FAKE + '/split', { method: 'POST', body: JSON.stringify({ leaks }) })
  await splitLeaks(true)
  await page.getByLabel('Jawaban langkah 1').fill('33')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await expect.poll(isOpen).toBe('whole')
  // The tutor answers about this answer; a reply holding the result is refused.
  await page.getByText(/ARAHAN/).waitFor({ timeout: 30000 })
  await page.getByText('2 x 2 x 2 hasilnya berapa?').waitFor()
  expectEq('leaky coaching never sent', seen('BOCOR'), false)
  await page.screenshot({ path: `${OUT}/t50-coach.png`, fullPage: true })
  await audit(page, 'guide coaching')
  await page
    .getByRole('button', { name: 'Lihat jawaban', exact: true })
    .waitFor()
  expectEq('clues hidden until asked', seen('PETUNJUK-'), false)
  await page
    .getByRole('button', { name: 'Minta petunjuk', exact: true })
    .click()
  await page.getByText(/PETUNJUK-A/).waitFor()
  expectEq('second clue still hidden', seen('PETUNJUK-B'), false)
  await page.screenshot({ path: `${OUT}/t40-clue.png`, fullPage: true })
  await audit(page, 'guide clue')
  await page
    .getByRole('button', { name: 'Minta petunjuk', exact: true })
    .click()
  await page.getByText(/PETUNJUK-B/).waitFor()
  expectEq(
    'no more clues',
    await page
      .getByRole('button', { name: 'Minta petunjuk', exact: true })
      .count(),
    0,
  )
  await page
    .getByRole('button', { name: 'Rumus langkah ini', exact: true })
    .click()
  await page.getByText(/RUMUS-1/).waitFor()
  // No usable small task: help instead of an error, and no second offer.
  await page
    .getByRole('button', { name: 'Pecah jadi lebih kecil', exact: true })
    .click()
  await page.getByText(/Tugas kecilnya belum bisa dibuat/).waitFor()
  expectEq(
    'no second split offer',
    await page
      .getByRole('button', { name: 'Pecah jadi lebih kecil', exact: true })
      .count(),
    0,
  )
  await page.screenshot({ path: `${OUT}/t56-unsplit.png`, fullPage: true })
  await audit(page, 'guide unsplit')
  await splitLeaks(false)

  // The later steps are still on their way: a right answer waits for them.
  const restsMade = () =>
    sql(
      `select count(*) from ai_usage where user_id='${uid()}' and function_name='guide-rest'`,
    )
  const restsBefore = restsMade()
  sql(
    `update photo_sessions set ai_result = ai_result || jsonb_build_object('open', true, 'spare', ai_result->'steps') where id='${sid}'`,
  )
  // Typing also wakes the function; only the answer itself is changed.
  await page.route('**/functions/v1/guide-step', (route) => {
    const req = route.request()
    const sent = req.method() === 'POST' ? req.postDataJSON() : null
    return sent?.action === 'answer'
      ? route.continue({ postData: { ...sent, planning: true } })
      : route.continue()
  })
  await page.getByLabel('Jawaban langkah 1').fill('32')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page.getByRole('button', { name: 'Memeriksa' }).waitFor()
  expectEq(
    'three dots in the busy button',
    await page.locator('button .dots i').count(),
    3,
  )
  await page.screenshot({ path: `${OUT}/t55-dots.png` })
  sql(
    `update photo_sessions set ai_result = (ai_result - 'open' - 'spare') || jsonb_build_object('steps', ai_result->'spare') where id='${sid}'`,
  )
  await page.getByRole('heading', { name: 'Langkah 2' }).waitFor()
  await expect.poll(lastSound).toBe('correct.mp3')
  await page.getByText('Jawabanmu: 32').waitFor()
  expectEq('the later steps are planned once', restsMade(), restsBefore)
  await page.unroute('**/functions/v1/guide-step')

  await page.getByText(/ALASAN-1/).waitFor()

  // Opening the formula prepares the split, so the tap needs no new AI call.
  const splitsMade = () =>
    Number(
      sql(
        `select count(*) from ai_usage where user_id='${uid()}' and function_name='guide-split'`,
      ),
    )
  const splitsBefore = splitsMade()
  await page
    .getByRole('button', { name: 'Rumus langkah ini', exact: true })
    .click()
  await page.getByText(/RUMUS-2/).waitFor()
  await expect.poll(splitsMade).toBe(splitsBefore + 1)

  // The last step splits into small tasks, then comes back.
  await page
    .getByRole('button', { name: 'Pecah jadi lebih kecil', exact: true })
    .click()
  await page.getByRole('heading', { name: 'Langkah 2a' }).waitFor()
  await page.getByText(/KECIL-1/).waitFor()
  expectEq('the split was ready', splitsMade(), splitsBefore + 1)
  expectEq('the small task with the answer is dropped', seen('BOCOR'), false)
  expectEq('the next small task stays hidden', seen('KECIL-2'), false)
  expectEq(
    'a small task cannot be split again',
    await page
      .getByRole('button', { name: 'Pecah jadi lebih kecil', exact: true })
      .count(),
    0,
  )
  await page.screenshot({ path: `${OUT}/t50-split.png`, fullPage: true })
  await audit(page, 'guide split')
  await page.getByLabel('Jawaban langkah 2a').fill('8')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page.getByLabel('Jawaban langkah 2b').fill('32')
  await page.getByRole('button', { name: 'Periksa jawaban' }).click()
  await page.getByText('Sekarang pakai hasil langkah kecil di atas.').waitFor()

  // Overview on request.
  await page
    .getByRole('button', { name: 'Paparkan rumus soalnya', exact: true })
    .click()
  await page.getByText(/RENCANA/).waitFor()

  // Step 2 is the last: its answer can be shown only after the formula and 3 tries.
  for (let i = 0; i < 3; i++) {
    await page
      .getByLabel('Jawaban langkah 2', { exact: true })
      .fill(`x = ${9 + i}`)
    await page.getByRole('button', { name: 'Periksa jawaban' }).click()
    await expect
      .poll(() =>
        sql(`select revealed->>'tries' from photo_sessions where id='${sid}'`),
      )
      .toBe(String(i + 1))
  }
  expectEq(
    'no show button before the formula',
    await page
      .getByRole('button', { name: 'Lihat jawaban', exact: true })
      .count(),
    0,
  )
  expectEq('final answer still hidden', seen('x = 2'), false)
  await page
    .getByRole('button', { name: 'Rumus langkah ini', exact: true })
    .click()
  await page.getByRole('button', { name: 'Lihat jawaban', exact: true }).click()
  await page.getByText('Kamu menyelesaikan soal ini!').waitFor()
  expectEq('no victory for an opened answer', await lastSound(), 'press.mp3')
  expectEq('no party either', await page.getByRole('dialog').count(), 0)
  await page.getByText('Jawabannya: x = 2').waitFor()
  expectEq(
    'session solved',
    sql(`select status from photo_sessions where id='${sid}'`),
    'solved',
  )
  expectEq(
    'timing is for the admin only',
    await page.getByText('Waktu AI').count(),
    0,
  )
  await page.screenshot({ path: `${OUT}/t38-done.png`, fullPage: true })
  await audit(page, 'guide done')

  expect(problems).toEqual([])
})
