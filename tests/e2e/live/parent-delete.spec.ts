import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import {
  API,
  FAKE,
  LIVE as BASE,
  localKeys,
  onboard,
  signIn,
  sql,
} from '../support/live.ts'

const { problems, log } = harness()
const { secret: KEY, publishable: PUB } = localKeys()
const check = (ok, msg) => {
  log((ok ? 'ok   ' : 'FAIL ') + msg)
  if (!ok) problems.push(msg)
}
const post = (url, body) =>
  fetch(url, { method: 'POST', body: JSON.stringify(body) })
const upload = (path) =>
  fetch(`${API}/storage/v1/object/homework-photos/${path}`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${KEY}`,
      apikey: KEY,
      'Content-Type': 'image/jpeg',
    },
    body: Buffer.from('fakejpeg'),
  })
const objects = (uid) =>
  sql(
    `select count(*) from storage.objects where bucket_id='homework-photos' and name like '${uid}/%'`,
  )
const uidOf = (email) => sql(`select id from auth.users where email='${email}'`)

test('Email orang tua, hapus data, hapus foto otomatis', async ({
  browser,
}) => {
  const stamp = Date.now()
  const before = (await (await fetch(FAKE + '/emails')).json()).length

  // 1. Email down at onboarding: banner, then "Kirim lagi" works.
  await post(FAKE + '/email-fail', { fail: true })
  const a = `ortu-a-${stamp}@example.com`
  const ctxA = await browser.newContext({
    viewport: { width: 360, height: 780 },
  })
  const pa = await ctxA.newPage()
  await signIn(pa, a)
  await onboard(pa)
  const banner = pa.getByText('Email ke orang tuamu belum terkirim')
  await banner.waitFor({ timeout: 10000 })
  await pa
    .getByRole('button', { name: 'Kirim lagi' })
    .waitFor({ timeout: 10000 })
  const uidA = uidOf(a)
  check(
    sql(
      `select parent_notified_at is null from profiles where id='${uidA}'`,
    ) === 't',
    'failed send leaves parent_notified_at empty',
  )
  await pa.screenshot({ path: OUT + '/t28-banner.png' })
  await post(FAKE + '/email-fail', { fail: false })
  await pa.getByRole('button', { name: 'Kirim lagi' }).click()
  await banner.waitFor({ state: 'detached', timeout: 10000 })
  check(
    sql(
      `select parent_notified_at is not null from profiles where id='${uidA}'`,
    ) === 't',
    'retry sets parent_notified_at',
  )
  let emails = (await (await fetch(FAKE + '/emails')).json()).slice(before)
  check(emails.length === 1, `one email sent (got ${emails.length})`)
  const mail = emails[0]
  const token = sql(`select parent_token from profiles where id='${uidA}'`)
  check(mail?.to?.[0] === 'ortu@example.com', 'email goes to the parent')
  check(mail?.auth === 'Bearer fake-resend-key', 'Resend key in header')
  check(
    mail?.text?.includes(`http://localhost:4174/hapus-data?token=${token}`),
    'email has the delete link',
  )
  check(mail?.text?.includes('/privasi'), 'email links the privacy page')
  await pa.reload()
  await pa.getByText('Ayo cari').waitFor()
  check(!(await banner.isVisible()), 'no banner after reload')
  // Retry again server-side: no second email.
  const jwtA = await pa.evaluate(() => {
    for (const k of Object.keys(localStorage))
      if (k.includes('auth-token'))
        return JSON.parse(localStorage[k]).access_token
  })
  const again = await (
    await fetch(`${API}/functions/v1/notify-parent`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${jwtA}`, apikey: PUB },
    })
  ).json()
  emails = (await (await fetch(FAKE + '/emails')).json()).slice(before)
  check(
    again.ok === true && emails.length === 1,
    'already notified: no second email',
  )

  // 2. Parent link deletes the account, files included; reused link refuses.
  check((await upload(`${uidA}/p1.jpg`)).ok, 'photo uploaded for A')
  const parent = await browser.newContext({
    viewport: { width: 360, height: 780 },
  })
  const pp = await parent.newPage()
  await pp.goto(`${BASE}/hapus-data?token=${token}`)
  check(
    !(await pp.getByText('Prototipe').isVisible()),
    'no prototype note on live delete page',
  )
  await pp.getByLabel('Saya orang tua atau wali').click()
  await pp.getByRole('button', { name: 'Hapus semua data' }).click()
  await pp.getByText('Data sudah dihapus').waitFor({ timeout: 10000 })
  check(uidOf(a) === '', 'parent link removed the auth user')
  check(
    sql(`select count(*) from profiles where id='${uidA}'`) === '0',
    'profile gone',
  )
  check(objects(uidA) === '0', 'photos gone')
  await pp.goto(`${BASE}/hapus-data?token=${token}`)
  await pp.getByLabel('Saya orang tua atau wali').click()
  await pp.getByRole('button', { name: 'Hapus semua data' }).click()
  await pp
    .getByRole('alert')
    .filter({ hasText: 'sudah tidak berlaku' })
    .waitFor({ timeout: 10000 })
  check(true, 'reused link shows "sudah tidak berlaku"')
  await pp.screenshot({ path: OUT + '/t28-reused.png' })

  // 3. Student deletes own data from Pengaturan.
  const b = `ortu-b-${stamp}@example.com`
  const ctxB = await browser.newContext({
    viewport: { width: 360, height: 780 },
  })
  const pb = await ctxB.newPage()
  await signIn(pb, b)
  await onboard(pb, { nickname: 'Bima' })
  const uidB = uidOf(b)
  for (
    let i = 0;
    i < 20 &&
    sql(
      `select parent_notified_at is not null from profiles where id='${uidB}'`,
    ) !== 't';
    i++
  )
    await pb.waitForTimeout(300)
  check(
    sql(
      `select parent_notified_at is not null from profiles where id='${uidB}'`,
    ) === 't',
    'onboarding sends the email right away',
  )
  check(
    !(await pb.getByText('Email ke orang tuamu belum terkirim').isVisible()),
    'no banner when the email went out',
  )
  check(
    (await upload(`${uidB}/p1.jpg`)).ok && (await upload(`${uidB}/p2.jpg`)).ok,
    'photos uploaded for B',
  )
  await pb.goto(BASE + '/pengaturan')
  await pb.getByRole('button', { name: 'Hapus semua dataku' }).click()
  await pb.getByLabel('Ketik HAPUS untuk memastikan').fill('HAPUS')
  await pb.getByRole('button', { name: 'Hapus semuanya' }).click()
  await pb.waitForURL((u) => new URL(u).pathname !== '/pengaturan', {
    timeout: 10000,
  })
  check(
    uidOf(b) === '' && objects(uidB) === '0',
    'self delete removed user and photos',
  )

  // 4. Rate limit on the parent link.
  sql(`delete from request_log`)
  let last
  for (let i = 0; i < 11; i++) {
    last = await fetch(`${API}/functions/v1/parent-delete-data`, {
      method: 'POST',
      headers: { apikey: PUB, 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: crypto.randomUUID() }),
    })
  }
  check(last.status === 429, `11th try gets 429 (got ${last.status})`)
  sql(`delete from request_log`)

  // 5. Photo cleanup after 7 days.
  const c = `ortu-c-${stamp}@example.com`
  const ctxC = await browser.newContext()
  const pc = await ctxC.newPage()
  await signIn(pc, c)
  await onboard(pc, { nickname: 'Cici' })
  const uidC = uidOf(c)
  await upload(`${uidC}/old.jpg`)
  await upload(`${uidC}/new.jpg`)
  sql(
    `update storage.objects set created_at = now() - interval '8 days' where name = '${uidC}/old.jpg'`,
  )
  const sub = sql(`select id from subjects limit 1`)
  sql(
    `insert into photo_sessions (user_id, subject_id, image_path, transcription) values ('${uidC}','${sub}','${uidC}/old.jpg','{"question":"2+2"}'), ('${uidC}','${sub}','${uidC}/new.jpg','{"question":"3+3"}')`,
  )
  const wrong = await fetch(`${API}/functions/v1/cleanup-photos`, {
    method: 'POST',
    headers: { apikey: PUB, 'x-cron-secret': 'nope' },
  })
  check(wrong.status === 401, 'wrong cron secret gets 401')
  const ok = await (
    await fetch(`${API}/functions/v1/cleanup-photos`, {
      method: 'POST',
      headers: { apikey: PUB, 'x-cron-secret': 'local-cron-secret' },
    })
  ).json()
  check(ok.deleted === 1, `cleanup deleted 1 (got ${JSON.stringify(ok)})`)
  check(objects(uidC) === '1', 'only the new photo remains')
  check(
    sql(
      `select count(*) from photo_sessions where user_id='${uidC}' and image_path is null and transcription->>'question'='2+2'`,
    ) === '1',
    'old session keeps transcription, image_path null',
  )
  check(
    sql(
      `select image_path from photo_sessions where user_id='${uidC}' and transcription->>'question'='3+3'`,
    ) === `${uidC}/new.jpg`,
    'new session untouched',
  )

  expect(problems).toEqual([])
})
