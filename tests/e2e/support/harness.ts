import { mkdirSync } from 'node:fs'
import type { Page } from '@playwright/test'

// Shared checks for the e2e specs. Each spec collects problems and asserts
// the list is empty at the end, so one run reports every broken criterion.

export const PROTO = 'http://localhost:4173'
export const OUT = 'test-results/shots'
export const FIXTURES = 'tests/fixtures/'
mkdirSync(OUT, { recursive: true })

export function harness() {
  const problems: string[] = []
  const log = (...a: unknown[]) => {
    if (process.env.E2E_VERBOSE) console.log(...a)
  }

  /** DESIGN.md basics on the current screen: one h1 and main, no sideways scroll, 44px targets, named controls. */
  async function audit(page: Page, label: string) {
    // Pages load lazily; judge the screen once its heading is there.
    await page
      .locator('h1')
      .first()
      .waitFor({ timeout: 10_000 })
      .catch(() => {})
    const r = await page.evaluate(() => {
      const vis = (el: Element) => {
        const b = el.getBoundingClientRect()
        return (
          b.width > 0 &&
          b.height > 0 &&
          getComputedStyle(el).visibility !== 'hidden'
        )
      }
      const nameOf = (el: Element) =>
        (
          (el as HTMLElement).innerText ||
          el.getAttribute('aria-label') ||
          el.tagName
        )
          .trim()
          .slice(0, 30)
      const small = [
        ...document.querySelectorAll(
          'a[href],button,[role=checkbox],input,select',
        ),
      ]
        .filter(vis)
        .filter(
          (el) =>
            !el.closest('.sr-only') &&
            !el.closest('[aria-hidden=true]') &&
            !(el.tagName === 'A' && el.closest('p')),
        )
        .map((el) => {
          const b = el.getBoundingClientRect()
          return {
            t: nameOf(el),
            w: Math.round(b.width),
            h: Math.round(b.height),
          }
        })
        .filter((x) => x.h < 44 || x.w < 44)
        .filter((x) => {
          // A small checkbox passes when its label extends the tap area around it.
          const el = [...document.querySelectorAll('[role=checkbox]')].find(
            (c) => nameOf(c) === x.t,
          )
          if (!el) return true
          el.scrollIntoView({ block: 'center' })
          const b = el.getBoundingClientRect()
          return (
            document.elementFromPoint(b.left - 9, b.top + 12) !== el ||
            document.elementFromPoint(b.left + 12, b.top - 9) !== el
          )
        })
      const unnamed = [
        ...document.querySelectorAll<HTMLElement>('a[href],button'),
      ]
        .filter(
          (el) =>
            !(
              el.textContent?.trim() ||
              el.getAttribute('aria-label') ||
              (el.id && document.querySelector(`label[for="${el.id}"]`))
            ),
        )
        .map((el) => el.outerHTML.slice(0, 80))
      return {
        overflow:
          document.documentElement.scrollWidth >
          document.documentElement.clientWidth,
        h1: document.querySelectorAll('h1').length,
        main: document.querySelectorAll('main').length,
        error: document.body.innerText.includes('Halaman ini gagal dibuka'),
        emdash: document.body.innerText.includes('\u2014'),
        small,
        unnamed,
      }
    })
    const issues: string[] = []
    if (r.overflow) issues.push('horizontal overflow')
    if (r.h1 !== 1) issues.push(`h1 count ${r.h1}`)
    if (r.main !== 1) issues.push(`main count ${r.main}`)
    if (r.error) issues.push('route error shown')
    if (r.emdash) issues.push('em dash in text')
    if (r.small.length) issues.push('small targets ' + JSON.stringify(r.small))
    if (r.unnamed.length)
      issues.push('unnamed controls ' + JSON.stringify(r.unnamed))
    if (issues.length) problems.push(`${label}: ${issues.join('; ')}`)
    log(`${issues.length ? 'FAIL' : 'ok  '} ${label}`)
  }

  return { problems, log, audit }
}
