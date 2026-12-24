import { expect, test } from '@playwright/test'
import { OUT, PROTO as BASE, harness } from '../support/harness.ts'

const { problems, log } = harness()
const profile = {
  id: 'user-prototype',
  nickname: 'Dian',
  level: 'SMP',
  grade: 8,
  elective_subject_ids: [],
  role: 'student',
  parent_email: 'wali@example.com',
  parent_token: 'x',
  consent_at: '2026-12-17',
  parent_notified_at: null,
  created_at: '2026-12-17',
}

test('Hiasan coretan dan efek suara', async ({ browser }) => {
  const p = await browser.newPage({
    viewport: { width: 360, height: 740 },
    deviceScaleFactor: 2,
  })
  p.on('pageerror', (e) => problems.push('pageerror ' + e.message))
  p.on(
    'console',
    (m) => m.type() === 'error' && problems.push('console ' + m.text()),
  )
  await p.addInitScript(() => {
    window.__played = []
    HTMLMediaElement.prototype.play = function () {
      window.__played.push(this.src.split('/').pop())
      return Promise.resolve()
    }
  })
  const played = async () => {
    const v = await p.evaluate(() => window.__played.splice(0))
    return v.join(',')
  }
  await p.goto(BASE + '/masuk')
  await p.evaluate(
    (pr) =>
      localStorage.setItem(
        'carikes.prototype',
        JSON.stringify({
          entered: true,
          profile: pr,
          admin: false,
          view: 'sample',
        }),
      ),
    profile,
  )
  await p.goto(BASE + '/')
  await p.evaluate(() => document.fonts.ready)
  await p.locator('#mapel').scrollIntoViewIfNeeded()
  await p.evaluate(() => window.scrollBy(0, -16))
  await p.waitForTimeout(300)
  await p.screenshot({ path: OUT + '/t36-a.png' })
  await p.getByRole('link', { name: 'Foto', exact: true }).click()
  await p.waitForURL('**/foto')
  log('nav tap:', await played())
  await p.getByRole('link', { name: 'Foto', exact: true }).click()
  await p.waitForTimeout(200)
  log('same tab tap (expect none):', await played())
  await p.getByRole('link', { name: 'Beranda', exact: true }).click()
  await p.waitForURL(BASE + '/')
  await played()
  await p.getByRole('link', { name: /IPA/ }).click()
  await p.getByRole('link', { name: /Struktur dan Fungsi Tubuh/ }).click()
  await p.getByText('Susun jalur makanan').waitFor()
  await p.getByRole('button', { name: 'Periksa urutan' }).click()
  await p.waitForTimeout(300)
  log('wrong check:', await played())
  await p.getByRole('button', { name: 'Naikkan Usus halus' }).click()
  await p.getByRole('button', { name: 'Periksa urutan' }).click()
  await p.waitForTimeout(300)
  log('right check:', await played())
  await p.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await p.waitForTimeout(200)
  log('next button:', await played())
  await p.getByRole('button', { name: /Selesai bab ini/ }).click()
  await p.waitForTimeout(400)
  log('end screen:', await played())
  await p.evaluate(() => window.scrollTo(0, 0))
  await p.waitForTimeout(200)
  await p.screenshot({ path: OUT + '/t36-b.png' })
  // Cards below the fold arrive once they are scrolled into view; under
  // reduced motion they are simply there.
  const card = p.locator('ul.grid > li').last()
  const opacity = () => card.evaluate((el) => getComputedStyle(el).opacity)
  await p.setViewportSize({ width: 360, height: 420 })
  await p.goto(BASE + '/')
  await card.waitFor({ state: 'attached' })
  if ((await opacity()) !== '0') problems.push('last card shown before scroll')
  await card.scrollIntoViewIfNeeded()
  await p.waitForTimeout(600)
  if ((await opacity()) !== '1') problems.push('last card stays hidden')
  await p.emulateMedia({ reducedMotion: 'reduce' })
  await p.goto(BASE + '/')
  await card.waitFor({ state: 'attached' })
  if ((await opacity()) !== '1') problems.push('reduced motion hides cards')
  await p.emulateMedia({ reducedMotion: null })
  await p.setViewportSize({ width: 360, height: 740 })

  await p.goto(BASE + '/latihan/ch-matematika-8-2')
  await p.waitForTimeout(400)
  await p.screenshot({ path: OUT + '/t36-c.png' })
  await p.goto(BASE + '/pengaturan')
  await p.getByText('Efek suara').scrollIntoViewIfNeeded()
  await p.waitForTimeout(200)
  await p.getByLabel(/Efek suara/).click()
  await played()
  await p.goto(BASE + '/foto')
  await p.getByRole('link', { name: 'Beranda', exact: true }).click()
  await p.waitForTimeout(200)
  log('after turning off (expect none):', await played())
  await p.goto(BASE + '/pengaturan')
  await p.getByLabel(/Efek suara/).click()
  log('turn on preview:', await played())
  await p.getByText('Efek suara').scrollIntoViewIfNeeded()
  await p.evaluate(() => window.scrollBy(0, 120))
  await p.waitForTimeout(200)
  await p.screenshot({ path: OUT + '/t36-d.png' })
  expect(problems).toEqual([])
})
