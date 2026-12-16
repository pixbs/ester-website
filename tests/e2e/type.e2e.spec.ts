import { expect, test } from './test'

// Long enough to break into several lines at every width, as the title of a project does.
const long =
  'A neutral title that is long enough to break into several lines on a phone, on a tablet and on a wide window alike'

type Watched = Window & { shifts: number }

test.describe('The type', () => {
  for (const width of [390, 768, 1440])
    test(`holds the page still while the face arrives late, ${width} wide`, async ({ page }) => {
      await page.setViewportSize({ width, height: 844 })
      let arrive = () => {}
      const late = new Promise<void>((resolve) => (arrive = resolve))
      await page.route('**/*.woff2', async (route) => {
        await late
        await route.continue()
      })
      await page.route('**/every-block', async (route) => {
        const response = await route.fetch()
        await route.fulfill({
          response,
          body: (await response.text()).replaceAll('Every block', long),
        })
      })
      await page.addInitScript(() => {
        const watched = window as unknown as Watched
        watched.shifts = 0
        new PerformanceObserver((list) => {
          for (const entry of list.getEntries())
            watched.shifts += (entry as PerformanceEntry & { value: number }).value
        }).observe({ type: 'layout-shift', buffered: true })
      })
      await page.goto('/every-block', { waitUntil: 'commit' })
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(long)
      await page.waitForFunction(() => performance.getEntriesByType('paint').length > 0)
      expect(
        await page.evaluate(() => document.fonts.check('700 condensed 1em "Instrument Sans"')),
      ).toBe(false)
      arrive()
      const shifts = await page.evaluate(async () => {
        await document.fonts.load('700 condensed 1em "Instrument Sans"', 'A')
        await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
        return (window as unknown as Watched).shifts
      })
      expect(shifts).toBeLessThan(0.02)
    })
})
