import { assertEquals, assertRejects, assertStringIncludes } from '@std/assert'
import { HttpError } from './cors.ts'
import { parentNotice, sendEmail, studyAiNotice } from './email.ts'

const notice = parentNotice({
  nickname: 'Dita <b>',
  siteUrl: 'https://carikes.example/',
  token: '11111111-2222-3333-4444-555555555555',
})

Deno.test(
  'parent email names the child, the data, privacy and the delete link',
  () => {
    assertStringIncludes(notice.text, '"Dita <b>"')
    assertStringIncludes(notice.text, 'https://carikes.example/privasi')
    assertStringIncludes(
      notice.text,
      'https://carikes.example/hapus-data?token=11111111-2222-3333-4444-555555555555',
    )
    assertStringIncludes(notice.text, '7 hari')
  },
)

Deno.test('the nickname cannot inject HTML', () => {
  assertEquals(notice.html.includes('<b>'), false)
  assertStringIncludes(notice.html, 'Dita &lt;b&gt;')
})

Deno.test(
  'the new-feature email says what is sent to the AI and how to refuse',
  () => {
    const { text } = studyAiNotice({
      nickname: 'Dita',
      siteUrl: 'https://carikes.example',
      token: 't1',
    })
    assertStringIncludes(text, 'Cloudflare')
    assertStringIncludes(text, 'https://carikes.example/hapus-data?token=t1')
  },
)

Deno.test('sends through Resend with the key in a header', async () => {
  const calls: { url: string; init: RequestInit }[] = []
  const env: Record<string, string> = {
    RESEND_API_KEY: 'k',
    EMAIL_FROM: 'carikes <halo@x.id>',
  }
  await sendEmail('ortu@example.com', notice, {
    fetch: ((url: string, init: RequestInit) => {
      calls.push({ url, init })
      return Promise.resolve(new Response('{}'))
    }) as typeof fetch,
    get: (k) => env[k],
  })
  assertEquals(calls[0].url, 'https://api.resend.com/emails')
  assertEquals(
    (calls[0].init.headers as Record<string, string>).Authorization,
    'Bearer k',
  )
  assertEquals(JSON.parse(String(calls[0].init.body)).to, ['ortu@example.com'])
})

Deno.test('no key: a friendly 503, nothing sent', async () => {
  const e = await assertRejects(
    () => sendEmail('a@b.c', notice, { get: () => undefined }),
    HttpError,
  )
  assertEquals(e.code, 'email_off')
})
