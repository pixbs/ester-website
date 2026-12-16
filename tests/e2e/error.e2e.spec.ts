import { expect, type Page, test } from '@playwright/test'

// A script of the page that fails once, as a browser may make it: the question for reduced motion throws. The test
// expects that failure, so it does not take the fixtures that fail on any error of the page.
const failOnce = (page: Page) =>
  page.addInitScript(() => {
    let failed = false
    const ask = window.matchMedia.bind(window)
    window.matchMedia = (query) => {
      if (failed) return ask(query)
      failed = true
      throw new Error('A part of the page failed.')
    }
  })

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
