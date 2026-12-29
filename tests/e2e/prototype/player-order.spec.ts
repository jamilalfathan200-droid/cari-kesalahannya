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
const orderNow = (page) =>
  page.$$eval('ol li', (lis) =>
    lis.map((li) =>
      li
        .querySelector('.min-w-0')
        .textContent.replace(/^Posisi \d+:\s*/, '')
        .trim(),
    ),
  )
const focusedLabel = (page) =>
  page.evaluate(
    () =>
      document.activeElement?.getAttribute('aria-label') ||
      document.activeElement?.innerText?.trim(),
  )

async function touchDrag(page, cdp, from, to) {
  const a = await from.boundingBox(),
    b = await to.boundingBox()
  const x = a.x + 60,
    y0 = a.y + a.height / 2,
    y1 = b.y + 8
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchStart',
    touchPoints: [{ x, y: y0 }],
  })
  await page.waitForTimeout(350)
  for (let i = 1; i <= 12; i++) {
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [{ x, y: y0 + ((y1 - y0) * i) / 12 }],
    })
    await page.waitForTimeout(25)
  }
  await page.waitForTimeout(150)
  await cdp.send('Input.dispatchTouchEvent', {
    type: 'touchEnd',
    touchPoints: [],
  })
  await page.waitForTimeout(300)
}

test('Soal urutan: geser dengan sentuh dan keyboard', async ({ browser }) => {
  const ctx = await browser.newContext({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 1,
    hasTouch: true,
    isMobile: true,
  })
  const page = await ctx.newPage()
  const cdp = await ctx.newCDPSession(page)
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

  // Biologi via IPA tile
  await page.goto(BASE + '/')
  await page.getByRole('link', { name: /IPA/ }).click()
  await page.getByRole('link', { name: /^Struktur dan Fungsi Tubuh/ }).click()
  await page.getByText('Susun jalur makanan').waitFor()
  await expectText(page, 'Tekan lama lalu seret')
  expectEq('start order', await orderNow(page), [
    'Mulut',
    'Kerongkongan',
    'Lambung',
    'Usus besar',
    'Usus halus',
  ])
  await audit(page, 'order find')
  // Wrong check first
  await page.getByRole('button', { name: 'Periksa urutan' }).click()
  await expectText(page, 'Urutannya belum benar. Coba susun lagi.')
  await expectText(page, 'Petunjuk 1')
  // Up/down buttons + focus at the edge
  await page.getByRole('button', { name: 'Naikkan Kerongkongan' }).focus()
  await page.keyboard.press('Enter')
  await page.waitForTimeout(100)
  expectEq(
    'up button moved Kerongkongan to top',
    (await orderNow(page))[0],
    'Kerongkongan',
  )
  expectEq(
    'focus kept on the card at the edge',
    await focusedLabel(page),
    'Turunkan Kerongkongan',
  )
  await expectText(page, 'Kerongkongan dipindah ke posisi 1.', 'move announced')
  await page.keyboard.press('Enter')
  await page.waitForTimeout(100)
  expectEq('down button restores', await orderNow(page), [
    'Mulut',
    'Kerongkongan',
    'Lambung',
    'Usus besar',
    'Usus halus',
  ])
  // Finger drag: Usus halus above Usus besar
  const cards = page.locator('ol li')
  await touchDrag(page, cdp, cards.nth(4), cards.nth(3))
  expectEq('finger drag reorders', await orderNow(page), [
    'Mulut',
    'Kerongkongan',
    'Lambung',
    'Usus halus',
    'Usus besar',
  ])
  await page.screenshot({ path: `${OUT}/t08-order.png`, fullPage: true })
  await page.getByRole('button', { name: 'Periksa urutan' }).click()
  await expectText(page, 'Urutannya sudah benar.')
  await page.waitForTimeout(300)
  expectEq(
    'focus on review result',
    await page.evaluate(() =>
      document.activeElement.innerText.includes('Betul!'),
    ),
    true,
  )
  expectEq(
    'order cards locked',
    await page.getByRole('button', { name: /Naikkan/ }).count(),
    0,
  )
  await audit(page, 'order review')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await expectText(page, 'Kamu menjawab dengan benar.')
  expectEq(
    'no fix line for order',
    await page.getByText('Perbaikanmu').count(),
    0,
  )
  await page.getByRole('button', { name: /Selesai bab ini/ }).click()
  expectEq(
    'order end stats',
    await page.$$eval('dd', (d) => d.map((x) => x.innerText)),
    ['1 dari 1', '1 dari 1'],
  )

  // Order reveal after 3 wrong checks
  await page.getByRole('button', { name: 'Ulangi bab ini' }).click()
  for (let i = 0; i < 3; i++)
    await page.getByRole('button', { name: 'Periksa urutan' }).click()
  await page.getByRole('heading', { name: 'Ini pembahasannya' }).waitFor()
  await expectText(page, 'Urutan yang benar:')
  expectEq('revealed correct order', await orderNow(page), [
    'Mulut',
    'Kerongkongan',
    'Lambung',
    'Usus halus',
    'Usus besar',
  ])
  await page.screenshot({ path: `${OUT}/t08-order-reveal.png`, fullPage: true })
  await audit(page, 'order reveal')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await expectText(
    page,
    'Jawaban yang benar ditunjukkan setelah 3 kali mencoba.',
  )

  // Kimia multiple choice
  await page.goto(BASE + '/latihan/ch-kimia-10-2')
  await expectText(page, 'Pilih jawaban yang benar.')
  const right = '2H₂ + O₂ → 2H₂O'
  const opts = page.getByRole('button', { name: /^Pilihan \d:/ })
  expectEq('3 options', await opts.count(), 3)
  const names = await opts.evaluateAll((bs) =>
    bs.map((b) => b.textContent.replace(/\s+/g, ' ')),
  )
  const isRight = (n) => n.includes(`: ${right}`)
  const wrongIdx = names.findIndex((n) => !isRight(n))
  await opts.nth(wrongIdx).click()
  await expectText(page, 'Bukan ini')
  await expectText(page, 'Petunjuk 1')
  await audit(page, 'mc find')
  await opts.nth(names.findIndex(isRight)).click()
  await expectText(page, 'Pilihanmu tepat.')
  await page.screenshot({ path: `${OUT}/t08-mc.png`, fullPage: true })
  await audit(page, 'mc review')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await expectText(page, 'Kamu menjawab dengan benar.')
  await audit(page, 'mc summary')

  // Sosiologi multiple choice, 3 wrong picks -> reveal
  await page.goto(BASE + '/latihan/ch-sosiologi-11-2')
  const sOpts = page.getByRole('button', { name: /^Pilihan \d:/ })
  await sOpts.first().waitFor()
  const sNames = await sOpts.evaluateAll((bs) =>
    bs.map((b) => b.textContent.replace(/\s+/g, ' ')),
  )
  const w = sNames.findIndex((n) => !n.includes('mobilitas vertikal naik'))
  for (let i = 0; i < 3; i++) await sOpts.nth(w).click()
  await expectText(page, 'Ini jawaban yang benar')
  await page.getByRole('heading', { name: 'Ini pembahasannya' }).waitFor()
  expectEq(
    'stairs offered for MC',
    await page.getByRole('link', { name: 'Naik tangga pelan-pelan' }).count(),
    1,
  )
  await page.screenshot({ path: `${OUT}/t08-mc-reveal.png`, fullPage: true })
  await audit(page, 'mc reveal')
  await page.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await expectText(
    page,
    'Jawaban yang benar ditunjukkan setelah 3 kali mencoba.',
  )

  expect(problems).toEqual([])
})
