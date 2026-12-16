import type { Page, Request } from '@playwright/test'

import { edge, expect, test } from './test'

const host = process.env.NEXT_PUBLIC_POSTHOG_HOST

// Whatever is sent to the analytics host is answered here and never leaves the test.
async function intercept(page: Page) {
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'webdriver', { get: () => false }),
  )
  const sent: Request[] = []
  await page.route(`${host}/**`, (route) => {
    sent.push(route.request())
    return route.fulfill({ status: 200, contentType: 'application/json', body: '{"status":1}' })
  })
  return sent
}

const cookies = async (page: Page) =>
  (await page.context().cookies()).filter(({ name }) => /^_*ph_/.test(name))

// PostHog drops what an automated browser sends as a bot's, so the test browser passes for a person's.
test.use({
  asked: true,
  userAgent:
    'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/140.0.0.0 Safari/537.36',
})

test.describe('Without the two PostHog values', () => {
  test.skip(Boolean(host), 'Statistics are set up for this build.')

  test('nothing asks for consent', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.getByRole('button', { name: 'Accept' })).toHaveCount(0)
    await expect(page.getByRole('button', { name: 'Cookie settings' })).toHaveCount(0)
  })
})

test.describe('Statistics', () => {
  test.skip(!host || !process.env.NEXT_PUBLIC_POSTHOG_KEY, 'Not set up for this build.')

  test('send nothing and keep nothing before a choice and after a no', async ({ page }) => {
    const sent = await intercept(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    expect(sent).toHaveLength(0)
    expect(await cookies(page)).toHaveLength(0)

    await page.getByRole('button', { name: 'Decline' }).click()
    await page.reload({ waitUntil: 'networkidle' })
    await expect(page.getByRole('button', { name: 'Accept' })).toHaveCount(0)
    expect(sent).toHaveLength(0)
    expect(await cookies(page)).toHaveLength(0)
  })

  test('run after a yes, and a no taken back clears them', async ({ page }) => {
    const sent = await intercept(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Accept' }).click()
    await expect.poll(() => sent.length).toBeGreaterThan(0)
    expect(await cookies(page)).not.toHaveLength(0)

    await page.getByRole('contentinfo').getByRole('button', { name: 'Cookie settings' }).click()
    const reloaded = page.waitForEvent('load')
    const statistics = page.getByRole('switch', { name: 'Visitor statistics' })
    expect(await edge(statistics)).toBeGreaterThanOrEqual(3)
    await statistics.click()
    expect(await edge(statistics)).toBeGreaterThanOrEqual(3)
    await page.getByRole('button', { name: 'Save my choice' }).click()
    await reloaded
    await page.waitForLoadState('networkidle')
    const before = sent.length
    expect(await cookies(page)).toHaveLength(0)
    await page.locator('h1').click()
    await page.waitForTimeout(1000)
    expect(sent).toHaveLength(before)
  })
})

// As a browser that blocks all site data: every touch of the two stores throws.
const block = (page: Page) =>
  page.addInitScript(() => {
    for (const store of ['localStorage', 'sessionStorage'])
      Object.defineProperty(window, store, {
        get: () => {
          throw new DOMException('The operation is insecure.', 'SecurityError')
        },
      })
  })

test.describe('A browser that blocks storage', () => {
  test.skip(!host || !process.env.NEXT_PUBLIC_POSTHOG_KEY, 'Not set up for this build.')

  test('shows the page, closes the question after a no, and sends nothing', async ({ page }) => {
    await block(page)
    const sent = await intercept(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await page.getByRole('button', { name: 'Decline' }).click()
    await expect(page.getByRole('button', { name: 'Accept' })).toBeHidden()
    await page.locator('h1').click()
    await page.waitForTimeout(1000)
    expect(sent).toHaveLength(0)
    expect(await cookies(page)).toHaveLength(0)
  })

  test('shows the page, and closes the question after a yes', async ({ page }) => {
    await block(page)
    await intercept(page)
    await page.goto('/', { waitUntil: 'networkidle' })
    await page.getByRole('button', { name: 'Accept' }).click()
    await expect(page.getByRole('button', { name: 'Accept' })).toBeHidden()
    await page.locator('h1').click()
    await page.waitForTimeout(1000)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  })
})
