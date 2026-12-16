import { expect, type Locator, type Page, test as base } from '@playwright/test'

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

// The contrast of a control's lower edge with the nearest two grounds it stands on, whichever is less.
export const edge = (control: Locator) =>
  control.evaluate((element) => {
    const light = (colour: string) => {
      const [r, g, b] = colour.match(/[\d.]+/g)!.map((part) => {
        const value = Number(part) / 255
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4
      })
      return 0.2126 * r + 0.7152 * g + 0.0722 * b
    }
    const { borderBottomColor, borderBottomStyle, borderBottomWidth } = getComputedStyle(element)
    if (borderBottomStyle !== 'solid' || parseFloat(borderBottomWidth) < 1) return 1
    const grounds: string[] = []
    for (let at = element.parentElement; at && grounds.length < 2; at = at.parentElement) {
      const { backgroundColor } = getComputedStyle(at)
      if (backgroundColor !== 'rgba(0, 0, 0, 0)') grounds.push(backgroundColor)
    }
    const line = light(borderBottomColor)
    return Math.min(
      ...grounds.map(light).map((ground) => {
        const [dark, bright] = [line, ground].sort((a, b) => a - b)
        return (bright + 0.05) / (dark + 0.05)
      }),
    )
  })

export { expect }
