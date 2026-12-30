import { readFileSync } from 'node:fs'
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
  consent_at: '2026-12-17',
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
      window.__src = this.src
      window.__played.push(
        this.src
          .split('/')
          .pop()
          .replace(/-[\w-]{8}\./, '.'),
      )
      return Promise.resolve()
    }
  })
  /** The last sound wins: a control's own sound replaces the plain press. */
  const lastIs = async (what, cue) => {
    const all = (await played()).split(',')
    log(what, all.join(','))
    if (all.at(-1) !== (cue && cue + '.mp3'))
      problems.push(`${what}: ${all.join(',')} instead of ${cue}`)
  }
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
  // The letter C: a tap changes its line and its gesture.
  const c = p.getByRole('button', { name: 'Sapa si C' })
  const pose = () => c.locator('svg').getAttribute('data-pose')
  await c.scrollIntoViewIfNeeded()
  await p.getByText('Hai, Dian!').waitFor()
  const first = await pose()
  await c.click()
  await lastIs('letter C tap', 'hello')
  await p.getByText('Hai, Dian!').waitFor({ state: 'hidden' })
  if ((await pose()) === first) problems.push('the letter C kept its gesture')
  await p.getByRole('link', { name: 'Foto', exact: true }).click()
  await p.waitForURL('**/foto')
  await lastIs('nav tap', 'press')
  await p.getByRole('link', { name: 'Foto', exact: true }).click()
  await p.waitForTimeout(200)
  await lastIs('same tab tap', '')
  await p.getByRole('link', { name: 'Beranda', exact: true }).click()
  await p.waitForURL(BASE + '/')
  await lastIs('nav to Beranda', 'back')
  await p.getByRole('link', { name: /Foto PR-ku/ }).click()
  await lastIs('Foto PR-ku card', 'press')
  await p.getByRole('link', { name: 'Beranda', exact: true }).click()
  await played()
  await p.getByRole('link', { name: /IPA/ }).click()
  await lastIs('subject card', 'press')
  // What the student hears is the owner's mouse click, byte for byte.
  const heard = await p.evaluate(async () => {
    const bytes = await (await fetch(window.__src)).arrayBuffer()
    return btoa(String.fromCharCode(...new Uint8Array(bytes)))
  })
  if (heard !== readFileSync('src/assets/sounds/press.mp3', 'base64'))
    problems.push('a card does not play the click file')
  await p.getByRole('button', { name: 'Kembali' }).click()
  await lastIs('back button', 'back')
  await p.getByRole('link', { name: /IPA/ }).click()
  await p.getByRole('link', { name: /^Struktur dan Fungsi Tubuh/ }).click()
  await p.getByText('Susun jalur makanan').waitFor()
  await p.getByRole('button', { name: 'Periksa urutan' }).click()
  await p.waitForTimeout(300)
  await lastIs('wrong check: only the click', 'press')
  await p.getByRole('button', { name: 'Naikkan Usus halus' }).click()
  await p.getByRole('button', { name: 'Periksa urutan' }).click()
  await p.waitForTimeout(300)
  await lastIs('right check, last answer', 'done')
  await p.getByRole('button', { name: /Lihat ringkasan/ }).click()
  await p.waitForTimeout(200)
  await lastIs('next button', 'press')
  await p.getByRole('button', { name: /Selesai bab ini/ }).click()
  await p.waitForTimeout(400)
  await lastIs('end screen', 'done')
  await p.evaluate(() => window.scrollTo(0, 0))
  await p.waitForTimeout(200)
  await p.screenshot({ path: OUT + '/t36-b.png' })
  await p.goto(BASE + '/latihan/ch-matematika-8-2')
  await p.waitForTimeout(400)
  await p.screenshot({ path: OUT + '/t36-c.png' })
  await p.goto(BASE + '/latihan/ch-matematika-8-3')
  await p.getByRole('button', { name: /2x = 13 \+ 5/ }).click()
  await p.waitForTimeout(200)
  await lastIs('mistake found', 'correct')
  await p.getByText('2x = 13 - 5', { exact: true }).click()
  await p.getByRole('button', { name: 'Periksa jawaban' }).click()
  await p.waitForTimeout(200)
  await lastIs('step fixed', 'correct')
  await p.getByRole('button', { name: /Isi jawaban akhir/ }).click()
  await p.getByLabel('Jawaban akhirmu').fill('4')
  await played()
  await p.getByRole('button', { name: 'Periksa jawaban' }).click()
  await p.waitForTimeout(200)
  await lastIs('last answer', 'done')
  await p.goto(BASE + '/pengaturan')
  await p.getByText('Kelas 9').click()
  await lastIs('grade choice', 'press')
  await p.getByText('Efek suara').scrollIntoViewIfNeeded()
  await p.waitForTimeout(200)
  await p.getByLabel(/Efek suara/).click()
  await played()
  await p.goto(BASE + '/foto')
  await p.getByRole('link', { name: 'Beranda', exact: true }).click()
  await p.waitForTimeout(200)
  await lastIs('after turning off', '')
  await p.goto(BASE + '/pengaturan')
  await p.getByLabel(/Efek suara/).click()
  await lastIs('turn on preview', 'correct')
  await p.getByText('Efek suara').scrollIntoViewIfNeeded()
  await p.evaluate(() => window.scrollBy(0, 120))
  await p.waitForTimeout(200)
  await p.screenshot({ path: OUT + '/t36-d.png' })
  expect(problems).toEqual([])
})
