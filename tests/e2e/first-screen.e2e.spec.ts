import type { Page } from '@playwright/test'

import { registry } from '../../src/consent/registry'
import de from '../../src/i18n/de'
import zh from '../../src/i18n/zh'
import { expect, test } from './test'

const statistics = Boolean(
  process.env.NEXT_PUBLIC_POSTHOG_HOST && process.env.NEXT_PUBLIC_POSTHOG_KEY,
)
const question = registry[0].purpose.en

// The page as the HTML draws it, before any of its scripts has run.
const unscripted = (page: Page) => page.route('**/_next/static/**/*.js', (route) => route.abort())

test.describe('A new guest', () => {
  test.skip(!statistics, 'Statistics are not set up for this build.')
  test.use({ asked: true })

  test('meets the question before the scripts of the page run', async ({ page }) => {
    await unscripted(page)
    await page.goto('/')
    await expect(page.getByText(question)).toBeVisible()
  })
})

test.describe('A guest who has answered', () => {
  test.skip(!statistics, 'Statistics are not set up for this build.')

  test('meets no question, before the scripts run or after', async ({ page }) => {
    await unscripted(page)
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    const banner = page.locator('.banner').getByText(question)
    await expect(banner).toBeHidden()
    await page.unrouteAll()
    await page.reload({ waitUntil: 'networkidle' })
    await expect(banner).toBeHidden()
  })
})

test.describe('The first page', () => {
  test('loads only the Latin font ahead', async ({ page }) => {
    await page.goto('/')
    await expect(page.locator('link[rel="preload"][as="font"]')).toHaveCount(1)
  })

  test('brings the words of an error in its own language alone', async ({ page }) => {
    const scripts: Promise<string>[] = []
    page.on('response', (response) => {
      if (response.request().resourceType() === 'script') scripts.push(response.text())
    })
    await page.goto('/', { waitUntil: 'networkidle' })
    const code = (await Promise.all(scripts)).join('\n')
    expect(code).toContain('window')
    for (const other of [de, zh]) expect(code).not.toContain(other.error.title)
  })
})
