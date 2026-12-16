import { expect, test } from './test'

// Long enough to break into several lines at every width, as the title of a project does.
const long =
  'A neutral title that is long enough to break into several lines on a phone, on a tablet and on a wide window alike'

type Watched = Window & { shifts: number }

test.describe('The type', () => {
  for (const width of [390, 768, 1440])
    for (const path of ['/', '/every-block'])
      test(`holds ${path} still while the face arrives late, ${width} wide`, async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' })
        await page.setViewportSize({ width, height: 844 })
        let arrive = () => {}
        const late = new Promise<void>((resolve) => (arrive = resolve))
        await page.route('**/*.woff2', async (route) => {
          await late
          await route.continue()
        })
        await page.addInitScript(() => {
          const watched = window as unknown as Watched
          watched.shifts = 0
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              watched.shifts += (entry as PerformanceEntry & { value: number }).value
          }).observe({ type: 'layout-shift', buffered: true })
        })
        await page.goto(path, { waitUntil: 'commit' })
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await page.waitForFunction(() => performance.getEntriesByType('paint').length > 0)
        expect(
          await page.evaluate(() => document.fonts.check('700 condensed 1em "Instrument Sans"')),
        ).toBe(false)
        // Once the page has woken, the first page's short title becomes a long one, set word by word as the page sets it.
        if (path === '/') {
          await page.waitForFunction(() =>
            Object.keys(document.querySelector('h1')!).some((key) => key.startsWith('__react')),
          )
          await page.evaluate((title) => {
            const heading = document.querySelector('h1')!
            const word = heading.querySelector('.word')
            heading.replaceChildren(
              ...title.split(' ').flatMap((text, at) => {
                const next = (word?.cloneNode(true) ?? document.createElement('span')) as Element
                ;(next.querySelector('span') ?? next).textContent = text
                return at ? [' ', next] : [next]
              }),
            )
          }, long)
        }
        await page.evaluate(async () => {
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
          ;(window as unknown as Watched).shifts = 0
        })
        arrive()
        const shifts = await page.evaluate(async () => {
          await document.fonts.load('700 condensed 1em "Instrument Sans"', 'A')
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
          return (window as unknown as Watched).shifts
        })
        expect(shifts).toBeLessThan(0.02)
      })
})
