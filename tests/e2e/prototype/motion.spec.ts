import { expect, test, type Page } from '@playwright/test'
import { OUT, PROTO } from '../support/harness'

// T-45: the moving parts, with motion on (the other specs run without it).
test.use({
  actionTimeout: 6_000,
  contextOptions: { reducedMotion: 'no-preference' },
  hasTouch: true,
  isMobile: true,
})

const ready = (page: Page) =>
  page.evaluate(() =>
    localStorage.setItem(
      'carikes.prototype',
      JSON.stringify({
        entered: true,
        profile: {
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
        },
        admin: false,
        view: 'sample',
      }),
    ),
  )

const splash = (page: Page) => page.locator('.splash-logo')

/** A real finger drag, so the browser decides between scroll and swipe. */
async function swipe(page: Page, from: number, to: number, y = 640) {
  const cdp = await page.context().newCDPSession(page)
  const touch = (type: string, x?: number) =>
    cdp.send('Input.dispatchTouchEvent', {
      type: type as 'touchStart',
      touchPoints: x === undefined ? [] : [{ x, y }],
    })
  await touch('touchStart', from)
  for (let i = 1; i <= 8; i++) {
    await touch('touchMove', from + ((to - from) * i) / 8)
    await page.waitForTimeout(16)
  }
  await touch('touchEnd')
}

test('Intro: plays once per visit, a tap skips it, then the form is usable', async ({
  page,
}) => {
  await page.goto(PROTO + '/masuk')
  for (const ms of [500, 1200, 2400]) {
    await page.waitForTimeout(ms === 500 ? 500 : 700)
    await page.screenshot({ path: `${OUT}/t45-intro-${ms}.png` })
  }
  await splash(page).waitFor({ state: 'detached', timeout: 6000 })
  await page.waitForTimeout(700)
  await page.screenshot({ path: `${OUT}/t45-masuk.png` })
  await page.reload()
  await page.getByRole('button', { name: 'Kirim link masuk' }).waitFor()
  await expect(splash(page)).toHaveCount(0)

  // Phones refuse sound before the first tap: the opening offers it instead.
  await page.addInitScript(() => {
    const w = window as unknown as { played: [string, number][] }
    w.played = []
    let touched = false
    addEventListener('pointerdown', () => (touched = true), true)
    HTMLMediaElement.prototype.play = function () {
      if (!touched)
        return Promise.reject(new DOMException('', 'NotAllowedError'))
      w.played.push([this.src.split('/').pop()!, this.currentTime])
      return Promise.resolve()
    }
  })
  const played = () =>
    page.evaluate(() =>
      (window as unknown as { played: [string, number][] }).played.splice(0),
    )
  await page.evaluate(() => sessionStorage.clear())
  await page.reload()
  const withSound = page.getByText('Putar dengan suara')
  await withSound.waitFor()
  await page.waitForTimeout(1500)
  await page.screenshot({ path: `${OUT}/t46-intro.png` })
  await withSound.tap()
  await expect(withSound).toHaveCount(0)
  expect((await played()).at(-1)).toEqual(['intro.mp3', 0])
  // It starts over, so it is still there after the first run would have ended.
  await page.waitForTimeout(1800)
  await expect(splash(page)).toHaveCount(1)

  await page.evaluate(() => sessionStorage.clear())
  await page.reload()
  await splash(page).waitFor()
  await page.touchscreen.tap(180, 500)
  await splash(page).waitFor({ state: 'detached', timeout: 1500 })
  await page.getByRole('button', { name: 'Kirim link masuk' }).click()
  await page.getByText('Email belum benar').waitFor()
})

test('Beranda: cards arrive on scroll, rows swipe, tabs swipe', async ({
  page,
}) => {
  await page.goto(PROTO + '/privasi')
  await ready(page)
  await page.evaluate(() => sessionStorage.setItem('carikes.splash', '1'))
  await page.goto(PROTO + '/')
  await page.waitForTimeout(1200)
  await page.screenshot({ path: `${OUT}/t45-beranda.png` })

  const card = page.locator('ul.grid > li').last()
  const opacity = () => card.evaluate((el) => getComputedStyle(el).opacity)
  expect(await opacity()).toBe('0')
  await card.scrollIntoViewIfNeeded()
  await expect.poll(opacity).toBe('1')
  await page.screenshot({ path: `${OUT}/t45-mapel.png` })

  // A swipe inside the card row moves the row, not the page.
  await page.evaluate(() => scrollTo(0, 0))
  const row = page.getByRole('region', { name: 'Menu cepat' }).locator('ul')
  const box = (await row.boundingBox())!
  await swipe(page, 300, 60, box.y + 60)
  await expect
    .poll(() => row.evaluate((el) => el.scrollLeft))
    .toBeGreaterThan(100)
  expect(new URL(page.url()).pathname).toBe('/')
  await page.screenshot({ path: `${OUT}/t45-swipe.png` })

  // Anywhere else it opens the tab beside this one.
  await card.scrollIntoViewIfNeeded()
  await swipe(page, 300, 60, 300)
  await page.waitForURL('**/foto')
  await page.waitForTimeout(600)
  await swipe(page, 60, 300, 120)
  await page.waitForURL(PROTO + '/')
  // Up and down stays a scroll; the first tab has nothing to its left.
  await page.waitForTimeout(600)
  await swipe(page, 60, 300, 120)
  await page.waitForTimeout(400)
  expect(new URL(page.url()).pathname).toBe('/')
})

test('Reduced motion: no intro, nothing hidden', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(PROTO + '/masuk')
  await page.getByRole('button', { name: 'Kirim link masuk' }).waitFor()
  await expect(splash(page)).toHaveCount(0)
  await page.goto(PROTO + '/privasi')
  await ready(page)
  await page.goto(PROTO + '/')
  const card = page.locator('ul.grid > li').last()
  await card.waitFor({ state: 'attached' })
  expect(await card.evaluate((el) => getComputedStyle(el).opacity)).toBe('1')
})
