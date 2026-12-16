import { expect, test } from './test'

// Long enough to break into several lines at every width, as the title of a project does.
const long =
  'A long neutral title that breaks into several lines at every width, as the title of a project does'

type Watched = Window & { shifts: number; watch: PerformanceObserver; count: () => number }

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
          const add = (entries: PerformanceEntryList) => {
            for (const entry of entries)
              watched.shifts += (entry as PerformanceEntry & { value: number }).value
          }
          watched.shifts = 0
          watched.watch = new PerformanceObserver((list) => add(list.getEntries()))
          watched.watch.observe({ type: 'layout-shift', buffered: true })
          // Shifts still waiting for the observer are counted too.
          watched.count = () => {
            add(watched.watch.takeRecords())
            return watched.shifts
          }
        })
        await page.goto(path, { waitUntil: 'commit' })
        await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
        await page.waitForFunction(() => performance.getEntriesByType('paint').length > 0)
        expect(
          await page.evaluate(() => document.fonts.check('700 condensed 1em "Instrument Sans"')),
        ).toBe(false)
        // The condensed stand-in only works inside the family Next.js names for its own.
        expect(
          await page.evaluate(() =>
            [...document.fonts].some(
              (face) =>
                face.family.replaceAll('"', '') === 'Instrument Sans Fallback' &&
                face.stretch === '75%',
            ),
          ),
        ).toBe(true)
        await expect(page.locator('h1')).toHaveCSS('font-family', /"Instrument Sans Fallback"/)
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
          const watched = window as unknown as Watched
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
          watched.count()
          watched.shifts = 0
        })
        arrive()
        const shifts = await page.evaluate(async () => {
          await document.fonts.load('700 condensed 1em "Instrument Sans"', 'A')
          await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
          await new Promise((done) => setTimeout(done, 100))
          return (window as unknown as Watched).count()
        })
        expect(shifts).toBeLessThan(0.02)
      })
})
