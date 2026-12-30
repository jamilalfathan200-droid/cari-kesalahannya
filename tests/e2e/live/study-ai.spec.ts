import { expect, test } from '@playwright/test'
import { OUT, harness } from '../support/harness.ts'
import {
  API,
  fake,
  LIVE as BASE,
  onboard,
  signIn,
  sql,
} from '../support/live.ts'

const { problems, audit } = harness()
const EMAIL = `study-ai-${Date.now()}@example.com`

test('Rangkum materi dan Tanya tutor: server menunggu kabar ke orang tua, lalu terbuka tanpa menyimpan isinya', async ({
  page,
}) => {
  page.on('pageerror', (e) => problems.push('pageerror: ' + e.message))
  let headers: Record<string, string> = {}
  const received: string[] = []
  page.on('request', (r) => {
    if (r.url().startsWith(API) && r.headers().authorization)
      headers = {
        authorization: r.headers().authorization,
        apikey: r.headers().apikey,
      }
  })
  page.on('response', async (r) => {
    if (r.url().includes('/functions/v1/'))
      received.push(await r.text().catch(() => ''))
  })
  sql('delete from ai_reports')
  await fake('/mode', { mode: 'school' })
  await signIn(page, EMAIL)
  await onboard(page)
  const uid = sql(`select id from auth.users where email='${EMAIL}'`)
  const used = () =>
    Number(sql(`select count(*) from ai_usage where user_id='${uid}'`))

  // The first email to the parent names both tools, so a new student has them.
  await expect
    .poll(() =>
      sql(
        `select study_ai_notice_at is not null from profiles where id='${uid}'`,
      ),
    )
    .toBe('t')
  // An account from before that email: the server refuses, before any AI call.
  sql(`update profiles set study_ai_notice_at=null where id='${uid}'`)
  await page.goto(BASE + '/tanya/ch-matematika-8-3')
  await page.getByText('Fitur ini belum dibuka').waitFor()
  for (const name of ['read-page', 'make-quiz', 'ask-tutor']) {
    const r = await fetch(`${API}/functions/v1/${name}`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: '{}',
    })
    expect(r.status, name).toBe(403)
    expect((await r.json()).code).toBe('not_open')
  }
  expect(used()).toBe(0)
  const announce = async () => {
    const r = await fetch(`${API}/functions/v1/announce-study-ai`, {
      method: 'POST',
      headers: { ...headers, 'Content-Type': 'application/json' },
      body: '{}',
    })
    return { status: r.status, body: await r.json() }
  }
  expect((await announce()).status).toBe(403)

  // The owner sends the email from the admin page; that opens the tools.
  sql(
    `update profiles set study_ai_notice_at=now() where study_ai_notice_at is null and id<>'${uid}'`,
  )
  sql(`update profiles set role='admin' where id='${uid}'`)
  await page.goto(BASE + '/admin/kabar')
  await page.getByText('1 orang tua belum diberi kabar.').waitFor()
  await page.getByRole('button', { name: /^Kirim email/ }).click()
  await page.getByText('Semua orang tua sudah diberi kabar.').waitFor()
  expect((await announce()).body).toEqual({ sent: 0, left: 0 })
  sql(`update profiles set role='student' where id='${uid}'`)

  // Tutor: a reply that holds the answer is thrown away and asked again.
  await page.goto(BASE + '/tanya/ch-matematika-8-3')
  await page.getByLabel('Pertanyaanmu').fill('Berapa x kalau 2x + 5 = 13?')
  await page.getByRole('button', { name: 'Kirim pertanyaan' }).click()
  await page.getByText('TUTOR-1:').waitFor({ timeout: 30000 })
  await page.getByText('Tandanya berubah jadi apa?').waitFor()
  expect(received.join(' ')).not.toMatch(/BOCOR|x = 4/)
  await audit(page, '/tanya live')
  await page.screenshot({ path: `${OUT}/study-ai-live-tanya.png` })
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page.getByRole('button', { name: 'Kirim laporan' }).click()
  await page.getByText('Terima kasih, laporanmu tercatat.').waitFor()

  // Two pages of a PDF: the summary, then only the usable question.
  const photo = `${OUT}/study-ai-photo.jpg`
  await page.screenshot({ path: photo, type: 'jpeg' })
  const send = async (file: string) => {
    await page.goto(BASE + '/halaman')
    await page.getByText('Biologi', { exact: true }).click()
    await page.locator('input[type=file][accept*=pdf]').setInputFiles(file)
    if (file.endsWith('pdf')) {
      await page.getByLabel('Sampai halaman').fill('2')
      await page.getByRole('button', { name: 'Ambil halaman ini' }).click()
    }
    await page.getByRole('button', { name: /^Rangkum \d halaman$/ }).click()
  }
  await send('tests/fixtures/buku-uji.pdf')
  await expect(page.getByText('INTI-1:')).toHaveCount(2, { timeout: 30000 })
  await page.getByRole('button', { name: 'Buat soal' }).click()
  await page.getByText('KUIS-1:').waitFor()
  await expect(page.getByText('KUIS-RUSAK')).toHaveCount(0)
  await audit(page, '/halaman live')
  await page.getByRole('button', { name: 'Laporkan' }).click()
  await page.getByRole('button', { name: 'Kirim laporan' }).click()
  await page.getByText('Terima kasih, laporanmu tercatat.').waitFor()
  await page.getByRole('button', { name: 'Rangkum materi lain' }).click()
  await fake('/mode', { mode: 'cat' })
  await send(photo)
  await page
    .getByText('Foto ini tidak terbaca sebagai halaman materi')
    .waitFor()
  await fake('/mode', { mode: 'school' })
  expect(used()).toBe(5)
  expect(
    sql(`select count(*) from photo_sessions where user_id='${uid}'`),
  ).toBe('0')
  expect(
    sql(`select count(*) from storage.objects where name like '${uid}%'`),
  ).toBe('0')

  // Reports carry the AI's words, because nothing else kept them.
  sql(`update profiles set role='admin' where id='${uid}'`)
  await page.goto(BASE + '/admin/laporan')
  await page.getByText('Jawaban tutor AI').waitFor()
  await page.getByText('Rangkuman halaman buku').waitFor()
  await page.getByText('Lihat tulisan AI').last().click()
  await page.getByText('Siswa: Berapa x kalau').waitFor()
  await audit(page, 'laporan')
  await page.screenshot({ path: `${OUT}/study-ai-live-laporan.png` })
  sql('delete from ai_reports')
  expect(problems).toEqual([])
})
