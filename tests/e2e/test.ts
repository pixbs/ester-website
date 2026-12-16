import { expect, type Page, test as base } from '@playwright/test'

import { version } from '../../src/consent/registry'

// Every test fails when its page throws or logs an error.
export const test = base.extend<{
  pageErrors: void
  analytics: void
  asked: boolean
  answered: void
}>({
  // A guest who has answered already, so a test meets the page without the question, unless it asks for it.
  asked: [false, { option: true }],
  answered: [
    async ({ context, asked }, use) => {
      if (!asked)
        await context.addInitScript((current) => {
          if (!localStorage.getItem('consent'))
            localStorage.setItem(
              'consent',
              JSON.stringify({ version: current, at: new Date().toISOString(), on: [] }),
            )
        }, version)
      await use()
    },
    { auto: true },
  ],
  // No test reaches the analytics host: what would go there is answered here.
  analytics: [
    async ({ page }, use) => {
      const host = process.env.NEXT_PUBLIC_POSTHOG_HOST
      if (host)
        await page.route(`${host}/**`, (route) =>
          route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' }),
        )
      await use()
    },
    { auto: true },
  ],
  pageErrors: [
    async ({ page }, use) => {
      const errors: string[] = []
      listen(page, errors)
      await use()
      expect(errors).toEqual([])
    },
    { auto: true },
  ],
})

function listen(page: Page, errors: string[]) {
  page.on('pageerror', (error) => errors.push(String(error)))
  page.on('console', (message) => {
    // A page that is not there, and a form the server refuses, are answers a test asks for.
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource'))
      errors.push(message.text())
  })
}

export { expect }
