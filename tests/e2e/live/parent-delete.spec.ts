import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import {
  API,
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

test('Hapus data lewat link lama dan Pengaturan, hapus foto otomatis', async ({
  browser,
}) => {
  const stamp = Date.now()

  // 1. A new student gives no parent email.
  const a = `ortu-a-${stamp}@example.com`
  const ctxA = await browser.newContext({
    viewport: { width: 360, height: 780 },
  })
  const pa = await ctxA.newPage()
  await signIn(pa, a)
  await onboard(pa)
  const uidA = uidOf(a)
  check(
    sql(`select parent_email is null from profiles where id='${uidA}'`) === 't',
    'no parent email stored',
  )
  const token = sql(`select parent_token from profiles where id='${uidA}'`)

  // 2. The link in an email sent before T-72 deletes the account, files included; reused link refuses.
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
