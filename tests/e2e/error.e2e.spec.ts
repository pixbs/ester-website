import { expect, type Page, test } from '@playwright/test'

import { version } from '../../src/consent/registry'

// A part of the page that fails once, as a browser may make it: the menu cannot listen for its keys. The test expects
// that failure, so it does not take the fixtures that fail on any error of the page.
const failOnce = async (page: Page) => {
  // A guest who has answered already, so the question does not cover the page.
  await page.addInitScript(
    (current) =>
      localStorage.setItem(
        'consent',
        JSON.stringify({ version: current, at: new Date().toISOString(), on: [] }),
      ),
    version,
  )
  await page.addInitScript(() => {
    let failed = false
    const listen = document.addEventListener.bind(document)
    document.addEventListener = (...args: Parameters<typeof document.addEventListener>) => {
      // React listens with an explicit phase; the menu of the page does not.
      if (failed || args[0] !== 'keydown' || args.length > 2) return listen(...args)
      failed = true
      throw new Error('A part of the page failed.')
    }
  })
}

const pages = [
  {
    path: '/',
    lang: 'en',
    title: 'Something went wrong',
    retry: 'Try again',
    back: 'Back to the website',
  },
  {
    path: '/de',
    lang: 'de',
    title: 'Etwas ist schiefgelaufen',
    retry: 'Erneut versuchen',
    back: 'Zurück zur Website',
  },
  { path: '/zh', lang: 'zh-Hant', title: '發生了一點問題', retry: '再試一次', back: '回到網站' },
]

test.describe('An error', () => {
  for (const { path, lang, title, retry, back } of pages)
    test(`at ${path} shows a page in its language that tries again`, async ({ page }) => {
      await failOnce(page)
      await page.goto(path)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.getByRole('link', { name: back })).toHaveAttribute('href', path)
      await page.getByRole('button', { name: retry }).click()
      await expect(page.getByRole('heading', { level: 1 })).not.toHaveText(title)
      await expect(page.getByRole('button', { name: retry })).toHaveCount(0)
    })
})

test('A part of the frame that fails leaves the page standing', async ({ page }) => {
  await page.addInitScript(() => {
    window.matchMedia = () => {
      throw new Error('A part of the frame failed.')
    }
  })
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('First page')
  await expect(page.getByRole('button', { name: 'Try again' })).toHaveCount(0)
})
