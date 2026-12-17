import { HttpError } from './cors.ts'

// Email through Resend's HTTP API. RESEND_BASE_URL only points local tests at a fake server.

export type Email = { subject: string; html: string; text: string }

const escape = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[
        c
      ]!,
  )

/** PRD F-02: tells the parent who signed up, what is stored, and how to delete it. */
export function parentNotice(p: {
  nickname: string
  siteUrl: string
  token: string
}): Email {
  const site = p.siteUrl.replace(/\/+$/, '')
  const privacy = `${site}/privasi`
  const remove = `${site}/hapus-data?token=${encodeURIComponent(p.token)}`
  const lines = [
    `Halo, Bapak/Ibu.`,
    `Anak Anda mendaftar di carikes dengan nama panggilan "${p.nickname}" dan menulis alamat email ini sebagai email orang tua atau wali.`,
    `carikes adalah aplikasi latihan untuk siswa SMP dan SMA: siswa mencari dan membetulkan kesalahan dalam jawaban, dan bisa memotret PR untuk mendapat petunjuk dari AI.`,
    `Data yang kami simpan: nama panggilan, jenjang dan kelas, email anak untuk masuk, email ini, riwayat latihan, dan foto PR (foto dihapus otomatis 7 hari setelah dikirim).`,
  ]
  const text = [
    ...lines,
    `Kebijakan privasi: ${privacy}`,
    `Kalau Anda tidak setuju, hapus semua data anak Anda lewat link ini: ${remove}`,
    `Salam, carikes`,
  ].join('\n\n')
  const html = [
    ...lines.map((l) => `<p>${escape(l)}</p>`),
    `<p><a href="${escape(privacy)}">Baca kebijakan privasi</a></p>`,
    `<p>Kalau Anda tidak setuju, <a href="${escape(remove)}">hapus semua data anak Anda</a>.</p>`,
    `<p>Salam,<br>carikes</p>`,
  ].join('\n')
  return { subject: 'Anak Anda mendaftar di carikes', html, text }
}

export const emailOff = () =>
  new HttpError(503, 'email_off', 'Email belum bisa dikirim. Coba lagi nanti.')

export async function sendEmail(
  to: string,
  email: Email,
  {
    fetch: send = fetch,
    get = (k: string) => Deno.env.get(k),
  }: { fetch?: typeof fetch; get?: (k: string) => string | undefined } = {},
) {
  const key = get('RESEND_API_KEY')
  const from = get('EMAIL_FROM')
  if (!key || !from) throw emailOff()
  const res = await send(
    `${get('RESEND_BASE_URL') ?? 'https://api.resend.com'}/emails`,
    {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to: [to], ...email }),
    },
  )
  if (!res.ok) {
    console.error('resend', res.status, (await res.text()).slice(0, 300))
    throw emailOff()
  }
}
