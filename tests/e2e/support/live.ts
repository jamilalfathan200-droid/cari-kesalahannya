import { execSync } from 'node:child_process'
import type { Page } from '@playwright/test'

// Live specs run against the local Supabase stack only (`npx supabase start -x edge-runtime`),
// never a hosted project: DB, Mailpit and keys all come from the local CLI.

export const LIVE = 'http://localhost:4174'
export const API = 'http://127.0.0.1:54321'
export const FAKE = 'http://127.0.0.1:8787'
const MAIL = 'http://127.0.0.1:54324/api/v1'
const DB = 'postgresql://postgres:postgres@127.0.0.1:54322/postgres'

/** Local demo keys printed by `supabase status`; they only open the local stack. */
export function localKeys(): { publishable: string; secret: string } {
  const env = execSync('npx supabase status -o env', { encoding: 'utf8' })
  const get = (k: string) =>
    env.match(new RegExp(`^${k}="?([^"\\n]+)`, 'm'))?.[1] ?? ''
  return { publishable: get('PUBLISHABLE_KEY'), secret: get('SECRET_KEY') }
}

export const sql = (q: string) =>
  execSync(`psql "${DB}" -Atc "${q.replace(/"/g, '\\"')}"`)
    .toString()
    .trim()

export const fake = (path: string, body: unknown) =>
  fetch(FAKE + path, { method: 'POST', body: JSON.stringify(body) })

export async function magicLink(email: string, after = 0) {
  for (let i = 0; i < 40; i++) {
    const list = await (
      await fetch(`${MAIL}/search?query=${encodeURIComponent('to:' + email)}`)
    ).json()
    const msgs = (list.messages ?? []).filter(
      (m: { Created: string }) => new Date(m.Created).getTime() > after,
    )
    if (msgs.length) {
      const msg = (await (
        await fetch(`${MAIL}/message/${msgs[0].ID}`)
      ).json()) as { Text: string }
      const m = msg.Text.match(/https?:\/\/\S+verify\S+/)
      if (m) return m[0].replace(/[)\]]+$/, '')
    }
    await new Promise((r) => setTimeout(r, 500))
  }
  throw new Error('no email for ' + email)
}

export async function signIn(page: Page, email: string) {
  const t = Date.now()
  await page.goto(LIVE + '/masuk')
  await page.getByLabel('Email').fill(email)
  await page.getByRole('button', { name: 'Kirim link masuk' }).click()
  await page.getByRole('heading', { name: 'Cek emailmu' }).waitFor()
  await page.goto(await magicLink(email, t - 2000))
}

export async function onboard(
  page: Page,
  { nickname = 'Dita', level = 'SMP', grade = 8 } = {},
) {
  await page.waitForURL('**/mulai', { timeout: 15000 })
  await page.getByLabel('Nama panggilan').fill(nickname)
  await page
    .getByText(level === 'SMP' ? 'SMP (kelas 7-9)' : 'SMA (kelas 10-12)')
    .click()
  await page.getByText(`Kelas ${grade}`, { exact: true }).click()
  await page.getByLabel('Email orang tua atau wali').fill('ortu@example.com')
  await page
    .getByLabel('Orang tua/waliku sudah mengizinkan aku memakai aplikasi ini.')
    .click()
  await page.getByRole('button', { name: 'Simpan dan mulai' }).click()
  await page.waitForURL((u) => new URL(u).pathname === '/')
}
