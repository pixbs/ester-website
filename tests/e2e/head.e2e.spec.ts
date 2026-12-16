import { expect, test } from './test'

const meta = (property: string) => `meta[property="${property}"], meta[name="${property}"]`

const pages = [
  {
    path: '/',
    title: 'A title for search results',
    description: 'A neutral sentence for search results.',
    locale: 'en_GB',
    others: ['de_DE', 'zh_TW'],
    shared: /:\d+\/?$/,
  },
  {
    path: '/de',
    title: 'Ein Titel für Suchergebnisse',
    description: 'Ein neutraler Satz für Suchergebnisse.',
    locale: 'de_DE',
    others: ['en_GB', 'zh_TW'],
    shared: /\/de$/,
  },
  {
    path: '/zh',
    title: '搜尋結果的標題',
    description: '搜尋結果的中性句子。',
    locale: 'zh_TW',
    others: ['en_GB', 'de_DE'],
    shared: /\/zh$/,
  },
  {
    // Not written in German: the English page is shown and shared, under its English address.
    path: '/de/english-alone',
    title: 'English alone · A name',
    description: 'A page written in English alone.',
    locale: 'en_GB',
    others: [],
    shared: /[^e]\/english-alone$/,
  },
  {
    path: '/every-block',
    title: 'Every block · A name',
    description: 'A page with every block.',
    locale: 'en_GB',
    others: [],
    shared: /\/every-block$/,
  },
]

test.describe('The head of a page', () => {
  for (const { path, title, description, locale, others, shared } of pages)
    test(`says what ${path} is, in the language it shows`, async ({ page }) => {
      await page.goto(path)
      await expect(page).toHaveTitle(title)
      await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', description)
      await expect(page.locator(meta('og:title'))).toHaveAttribute('content', title)
      await expect(page.locator(meta('og:locale'))).toHaveAttribute('content', locale)
      const alternates = page.locator(meta('og:locale:alternate'))
      expect(
        await alternates.evaluateAll((all) => all.map((one) => one.getAttribute('content'))),
      ).toEqual(others)
      await expect(page.locator(meta('og:url'))).toHaveAttribute('content', shared)
      await expect(page.locator('link[rel="canonical"]')).toHaveAttribute('href', shared)
      // Every page has a picture for shared links: its own, or the one of Site.
      await expect(page.locator(meta('og:image:width'))).toHaveAttribute('content', '1200')
      await expect(page.locator(meta('og:image:height'))).toHaveAttribute('content', '630')
      await expect(page.locator(meta('twitter:card'))).toHaveAttribute(
        'content',
        'summary_large_image',
      )
    })
})
