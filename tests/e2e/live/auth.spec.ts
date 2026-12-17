import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import { LIVE as BASE, magicLink, sql } from '../support/live.ts'

const { problems, log, audit } = harness()
const expectEq = (label, got, want) => {
  if (JSON.stringify(got) !== JSON.stringify(want))
    problems.push(
      `${label}: got ${JSON.stringify(got)} want ${JSON.stringify(want)}`,
    )
  else log('ok  ', label)
}
const EMAIL = `siswa${Date.now()}@example.com`

test('Masuk dengan link email, data awal, ubah data, keluar, admin', async ({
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
      !/status of 4\d\d/.test(m.text()) &&
      problems.push('console: ' + m.text()),
  )
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))

  await page.goto(BASE + '/')
  await page.waitForURL('**/masuk')
  const body = await page.innerText('body')
  expectEq('no prototype note on masuk', body.includes('Prototipe'), false)

  // Google is off locally: friendly message, no raw error page.
  await page.getByRole('button', { name: 'Masuk dengan Google' }).click()
  await page.getByText('Masuk dengan Google belum aktif').waitFor()
  log('ok   google disabled message')
  await audit(page, '/masuk google error')

  await page.getByLabel('Email').fill(EMAIL)
  await page.getByRole('button', { name: 'Kirim link masuk' }).click()
  await page.getByRole('heading', { name: 'Cek emailmu' }).waitFor()
  expectEq(
    'no simulate button',
    await page.getByRole('button', { name: 'Buka link masuk' }).count(),
    0,
  )
  const link = await magicLink(EMAIL)
  log(
    'link host',
    new URL(link).host,
    'redirect',
    new URL(link).searchParams.get('redirect_to'),
  )
  await page.goto(link)
  await page.waitForURL('**/mulai', { timeout: 15000 })
  log('ok   magic link -> /mulai')

  await page.getByLabel('Nama panggilan').fill('Dita')
  await page.getByText('SMP (kelas 7-9)').click()
  await page.getByText('Kelas 8', { exact: true }).click()
  await page.getByLabel('Email orang tua atau wali').fill('ortu@example.com')
  await page
    .getByLabel('Orang tua/waliku sudah mengizinkan aku memakai aplikasi ini.')
    .click()
  await page.getByRole('button', { name: 'Simpan dan mulai' }).click()
  await page.waitForURL((u) => new URL(u).pathname === '/')
  expectEq(
    'profile row',
    sql(
      `select nickname||'|'||level||'|'||grade||'|'||p.role||'|'||(consent_at is not null) from profiles p join auth.users u on u.id=p.id where u.email='${EMAIL}'`,
    ),
    'Dita|SMP|8|student|true',
  )

  await page.reload()
  await page.waitForLoadState('networkidle')
  expectEq('reload stays on Beranda', new URL(page.url()).pathname, '/')
  expectEq(
    'greets by name',
    (await page.innerText('main')).includes('Dita'),
    true,
  )

  // Edit to SMA 11 with an elective, check the uuid mapping round trip.
  await page.goto(BASE + '/pengaturan')
  await page.getByLabel('Nama panggilan').fill('Dita Ayu')
  await page.getByText('SMA (kelas 10-12)').click()
  await page.getByText('Kelas 11', { exact: true }).click()
  await page.getByText('Fisika', { exact: true }).click()
  await page.getByRole('button', { name: 'Simpan perubahan' }).click()
  await page.getByText('Perubahan tersimpan.').waitFor()
  expectEq(
    'updated row',
    sql(
      `select nickname||'|'||grade||'|'||(select string_agg(s.slug, ',') from subjects s where s.id = any(p.elective_subject_ids)) from profiles p join auth.users u on u.id=p.id where u.email='${EMAIL}'`,
    ),
    'Dita Ayu|11|fisika',
  )
  await page.reload()
  await page.getByText('Fisika', { exact: true }).waitFor()
  expectEq(
    'elective checked after reload',
    await page.getByRole('checkbox', { name: 'Fisika' }).isChecked(),
    true,
  )
  await audit(page, '/pengaturan live')

  // A student cannot reach admin; promoting by SQL (T-19) opens it.
  await page.goto(BASE + '/admin')
  await page.getByText('Halaman ini khusus admin').waitFor()
  log('ok   admin blocked for student')
  sql(
    `update profiles set role='admin' where id=(select id from auth.users where email='${EMAIL}')`,
  )
  await page.goto(BASE + '/profil')
  await page.reload()
  await page.getByRole('link', { name: 'Halaman admin' }).click()
  await page.waitForURL('**/admin')
  expectEq(
    'admin page opens',
    (await page.innerText('main')).includes('khusus admin'),
    false,
  )
  expectEq(
    'no prototype section in profil',
    (
      await (await page.goto(BASE + '/profil'), page.innerText('main'))
    ).includes('Mode prototipe'),
    false,
  )

  // Sign out, then a used link fails nicely.
  await page.goto(BASE + '/pengaturan')
  await page.getByRole('button', { name: 'Keluar' }).click()
  await page.waitForURL('**/masuk')
  log('ok   sign out -> /masuk')
  await page.goto(link)
  await page
    .getByText('Link masuk sudah tidak berlaku')
    .waitFor({ timeout: 15000 })
  log('ok   reused link shows error page')
  await page.screenshot({ path: `${OUT}/t18-link-used.png` })
  await audit(page, '/auth/callback error')

  // Sign in again: straight to Beranda.
  await page.goto(BASE + '/masuk')
  await page.getByLabel('Email').fill(EMAIL)
  await page.getByRole('button', { name: 'Kirim link masuk' }).click()
  await page.getByRole('heading', { name: 'Cek emailmu' }).waitFor()
  await new Promise((r) => setTimeout(r, 1000))
  const link2 = await magicLink(EMAIL)
  await page.goto(link2)
  await page.waitForURL((u) => new URL(u).pathname === '/', { timeout: 15000 })
  log('ok   second sign in -> Beranda')

  expect(problems).toEqual([])
})
