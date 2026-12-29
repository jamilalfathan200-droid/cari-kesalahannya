import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import { LIVE as BASE, onboard, signIn, sql } from '../support/live.ts'

const { problems, audit } = harness()
const EMAIL = `study-${Date.now()}@example.com`

test('Kartu dari bank soal, simulasi 10 soal tersimpan, yang salah masuk Ulangan Pintar', async ({
  page,
}) => {
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  await signIn(page, EMAIL)
  await onboard(page)
  const uid = sql(`select id from auth.users where email='${EMAIL}'`)
  const attempts = () =>
    Number(sql(`select count(*) from attempts where user_id='${uid}'`))

  await page.goto(BASE + '/materi/ch-biologi-8-1')
  await page.getByRole('tab', { name: 'Kartu hafalan' }).click()
  await page
    .getByRole('heading', { name: /^0 dari \d+ kartu hafal$/ })
    .waitFor()
  await page.getByRole('button', { name: 'Lihat jawaban' }).click()
  await audit(page, 'kartu live')
  await page.screenshot({ path: `${OUT}/study-live-kartu.png` })

  await page.goto(BASE + '/ujian')
  await page.getByText('IPA', { exact: true }).click()
  await page.getByRole('button', { name: 'Mulai ujian' }).click()
  await page.getByText('Soal 1 dari 10').waitFor()
  for (let n = 1; n <= 10; n++) {
    await page.getByText(`Soal ${n} dari 10`).waitFor()
    await audit(page, `ujian live ${n}`)
    const options = page.locator('fieldset label')
    // The last question stays empty; order cards are left as they are.
    if (n < 10 && (await options.count())) await options.first().click()
    if (n < 10)
      await page.getByRole('button', { name: 'Soal berikutnya' }).click()
  }
  await page.screenshot({ path: `${OUT}/study-live-soal.png` })
  await page.getByRole('button', { name: 'Kumpulkan jawaban' }).click()
  await page.getByRole('button', { name: 'Kumpulkan', exact: true }).click()
  await page.getByRole('heading', { name: 'Hasil simulasi' }).waitFor()
  await audit(page, 'hasil live')
  await expect.poll(attempts).toBeGreaterThan(0)
  const saved = attempts()
  expect(saved).toBeLessThanOrEqual(9)
  await page.reload()
  await page.getByRole('heading', { name: 'Hasil simulasi' }).waitFor()
  await page.waitForTimeout(1000)
  expect(attempts(), 'a reload does not save twice').toBe(saved)

  // One mistake, made yesterday, is due today.
  sql(
    `update attempts set found_mistake=false, fix_correct=false, created_at=now() - interval '1 day' where id=(select id from attempts where user_id='${uid}' limit 1)`,
  )
  await page.goto(BASE + '/')
  await page.getByRole('link', { name: 'Ulang soal' }).click()
  await page.getByText(/Soal 1 dari/).waitFor()
  expect(problems).toEqual([])
})
