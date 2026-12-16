import AxeBuilder from '@axe-core/playwright'

import { expect, test } from './test'

const homes = [
  { path: '/', lang: 'en', title: 'First page', body: 'Neutral text.' },
  { path: '/de', lang: 'de', title: 'Erste Seite', body: 'Neutraler Text.' },
  { path: '/zh', lang: 'zh-Hant', title: '第一頁', body: '中性文字。' },
]

test.describe('The site', () => {
  for (const { path, lang, title, body } of homes)
    test(`stands at ${path} in its language, and passes the accessibility check`, async ({
      page,
    }) => {
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
      await expect(page.getByText(body)).toBeVisible()
      for (const other of homes)
        await expect(
          page.locator(`link[rel="alternate"][hreflang="${other.lang}"]`),
        ).toHaveAttribute('href', new RegExp(`${other.path === '/' ? ':\\d+/?' : other.path}$`))
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    })

  test('changes the language of the page it is on', async ({ page }) => {
    await page.goto('/english-alone')
    await page.getByRole('link', { name: 'Deutsch' }).click()
    await expect(page).toHaveURL('/de/english-alone')
    // Not written in German, so the English shows, and says so.
    await expect(page.locator('main')).toHaveAttribute('lang', 'en')
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      /[^e]\/english-alone$/,
    )
  })

  test('fits a phone without scrolling sideways', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 })
    for (const { path } of homes) {
      await page.goto(path)
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }))
      expect(scroll, path).toBeLessThanOrEqual(client)
    }
  })

  test('answers an address that has nothing with a 404', async ({ page }) => {
    for (const path of ['/nothing', '/de/nothing', '/home', '/en', '/a/b', '/nothing.txt']) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(404)
      await expect(page.getByText('This page does not exist.')).toBeVisible()
    }
  })

  test('tells search engines of every page, and keeps them out of the admin', async ({ page }) => {
    const sitemap = await (await page.request.get('/sitemap.xml')).text()
    for (const path of ['/de<', '/zh<', '/english-alone<']) expect(sitemap).toContain(path)
    expect(sitemap).not.toContain('/de/english-alone')
    expect(await (await page.request.get('/robots.txt')).text()).toContain('Disallow: /admin')
  })
})
