import AxeBuilder from '@axe-core/playwright'

import { content, languages } from '../fixtures/content'
import { expect, test } from './test'

const homes = [
  { path: '/', lang: 'en', title: 'First page', body: 'Neutral text.' },
  { path: '/de', lang: 'de', title: 'Erste Seite', body: 'Neutraler Text.' },
  { path: '/zh', lang: 'zh-Hant', title: '第一頁', body: '中性文字。' },
]

const english = {
  path: '/nothing',
  lang: 'en',
  home: '/',
  title: 'This page has flown away',
  text: 'The address may be wrong, or the page has moved.',
  back: 'Back to the website',
}

const lost = [
  english,
  {
    path: '/de/nothing',
    lang: 'de',
    home: '/de',
    title: 'Diese Seite ist davongeflogen',
    text: 'Die Adresse ist vielleicht falsch, oder die Seite ist umgezogen.',
    back: 'Zurück zur Website',
  },
  {
    path: '/zh/nothing',
    lang: 'zh-Hant',
    home: '/zh',
    title: '這個頁面飛走了',
    text: '網址可能有誤，或是頁面已經移動。',
    back: '回到網站',
  },
  // A file's address, the first page under its own slug, and English with a prefix have nothing either.
  ...['/nothing.txt', '/home', '/en'].map((path) => ({ ...english, path })),
]

test.describe('The site', () => {
  for (const { path, lang, title, body } of homes)
    test(`stands at ${path} in its language, and passes the accessibility check`, async ({
      page,
    }) => {
      // Colours are measured on words that stand.
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(path)
      await expect(page.locator('html')).toHaveAttribute('lang', lang)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
      await expect(page.getByText(body)).toBeVisible()
      // The menu is written in English alone, so the other languages show none.
      await expect(page.getByRole('link', { name: 'A part' })).toHaveCount(lang === 'en' ? 1 : 0)
      for (const other of homes)
        await expect(
          page.locator(`link[rel="alternate"][hreflang="${other.lang}"]`),
        ).toHaveAttribute('href', new RegExp(`${other.path === '/' ? ':\\d+/?' : other.path}$`))
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    })

  for (const language of languages)
    test(`draws every block in ${language} with what an agent wrote over the MCP, and passes the accessibility check`, async ({
      page,
    }) => {
      const words = content[language]
      await page.emulateMedia({ reducedMotion: 'reduce' })
      await page.goto(`${language === 'en' ? '' : `/${language}`}/every-block`)
      const { next, ...headings } = words.headings
      for (const name of [...Object.values(headings), words.name])
        await expect(page.getByRole('heading', { level: 2, name, exact: true })).toBeVisible()
      await expect(page.getByText(next, { exact: true })).toBeVisible()
      await expect(page.getByRole('heading', { level: 1 })).toHaveCount(1)
      const part = await page.getByRole('link', { name: words.parts[1] }).getAttribute('href')
      await expect(page.locator(`[id="${part?.slice(1)}"]`)).toHaveText(words.parts[1])
      for (const label of Object.values(words.labels))
        await expect(page.locator('#form').getByLabel(label)).toBeAttached()
      await expect(page.getByRole('button', { name: words.send })).toBeVisible()
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

      await page.goto(`${language === 'en' ? '' : `/${language}`}/a-title`)
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(words.title)
      await expect(page.getByText('1,000')).toBeVisible()
    })

  test('loads the first picture of a page ahead, and no other', async ({ page }) => {
    await page.goto('/every-block')
    await expect(page.locator('link[rel="preload"][as="image"]')).toHaveCount(1)
    const pictures = page.locator('main img')
    await expect(pictures.first()).toHaveAttribute('fetchpriority', 'high')
    expect(
      await pictures.evaluateAll((all) =>
        all.slice(1).map((one) => (one as HTMLImageElement).loading),
      ),
    ).toEqual(Array((await pictures.count()) - 1).fill('lazy'))
  })

  test('opens the menu on a phone', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.getByRole('link', { name: 'A part' })).toBeHidden()
    await page.getByRole('button', { name: 'Menu' }).click()
    await expect(page.getByRole('link', { name: 'A part' })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(page.getByRole('link', { name: 'A part' })).toBeHidden()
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
    for (const path of [...homes.map((home) => home.path), '/every-block']) {
      await page.goto(path)
      const { scroll, client } = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        client: document.documentElement.clientWidth,
      }))
      expect(scroll, path).toBeLessThanOrEqual(client)
    }
  })

  test('answers an address that has nothing with a 404', async ({ page }) => {
    for (const path of ['/nothing', '/home', '/en', '/a/b', '/nothing.txt']) {
      const response = await page.goto(path)
      expect(response?.status(), path).toBe(404)
      await expect(page.getByText('This page has flown away')).toBeVisible()
      expect(
        await page.locator('meta[name="robots"]').first().getAttribute('content'),
        path,
      ).toContain('noindex')
    }
    await page.goto('/de/nothing')
    await expect(page.getByText('Diese Seite ist davongeflogen')).toBeVisible()
    // The mascot would land by now, and there is no picture of it.
    await page.waitForTimeout(1500)
  })

  test('has its icons, its colours and the name that Site holds', async ({ page }) => {
    await page.goto('/de')
    const token = (name: string) =>
      page.evaluate((one) => getComputedStyle(document.documentElement).getPropertyValue(one), name)
    await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute(
      'content',
      await token('--sky-5'),
    )
    const manifest = await (
      await page.request.get((await page.locator('link[rel="manifest"]').getAttribute('href'))!)
    ).json()
    expect(manifest).toMatchObject({
      name: 'A name',
      theme_color: await token('--sky-5'),
      background_color: await token('--sky-1'),
    })
    const links = await page
      .locator('link[rel="icon"], link[rel="apple-touch-icon"]')
      .evaluateAll((all) => all.map((link) => (link as HTMLLinkElement).href))
    expect(links).toHaveLength(3)
    const icons = manifest.icons as { src: string; sizes: string; purpose?: string }[]
    expect(icons.map(({ sizes, purpose }) => [sizes, purpose])).toEqual([
      ['192x192', undefined],
      ['512x512', undefined],
      ['512x512', 'maskable'],
    ])
    for (const address of [...links, ...icons.map(({ src }) => src)]) {
      const response = await page.request.get(address)
      expect(response.status(), address).toBe(200)
      expect(response.headers()['content-type'], address).toMatch(/^image\//)
    }
  })

  test.describe('without a script', () => {
    test.use({ javaScriptEnabled: false })

    for (const { path, lang, home, title, text, back } of lost)
      test(`answers ${path} with a 404 in its language`, async ({ page }) => {
        const response = await page.goto(path)
        expect(response?.status()).toBe(404)
        await expect(page.locator('html')).toHaveAttribute('lang', lang)
        await expect(page).toHaveTitle(new RegExp(`^${title} · .`))
        await expect(page.getByRole('heading', { level: 1 })).toHaveText(title)
        await expect(page.getByText(text)).toBeVisible()
        await expect(page.getByRole('link', { name: back })).toHaveAttribute('href', home)
      })
  })

  test('tells search engines of every page, and keeps them out of the admin', async ({ page }) => {
    const sitemap = await (await page.request.get('/sitemap.xml')).text()
    for (const path of ['/de<', '/zh<', '/english-alone<']) expect(sitemap).toContain(path)
    expect(sitemap).not.toContain('/de/english-alone')
    expect(await (await page.request.get('/robots.txt')).text()).toContain('Disallow: /admin')
  })

  test('serves the licence of every font it serves', async ({ page }) => {
    for (const [file, name] of [
      ['instrument-sans', 'Instrument Sans'],
      ['inter', 'Inter'],
      ['roboto-mono', 'Roboto Mono'],
    ]) {
      const answer = await page.request.get(`/licenses/${file}.txt`)
      expect(answer.status(), file).toBe(200)
      expect(answer.headers()['content-type'], file).toContain('text/plain')
      const text = await answer.text()
      expect(text, file).toContain(`The ${name} Project Authors`)
      expect(text, file).toContain('SIL OPEN FONT LICENSE Version 1.1')
    }
  })
})
