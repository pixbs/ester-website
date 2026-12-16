import { expect, test } from './test'

type Watched = Window & { largest: number; shifts: number }

test.describe('The largest paint', () => {
  for (const width of [390, 1440])
    for (const path of ['/', '/every-block'])
      test(`of ${path} is its first paint while the face arrives late, ${width} wide`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 844 })
        // The card's few neutral words are set large, so that they outweigh the headline as a longer text does.
        await page.route(
          (url) => url.pathname === path,
          async (route) => {
            const response = await route.fetch()
            const body = (await response.text()).replace(
              '</head>',
              '<style>.hero__card p { font-size: 3em }</style></head>',
            )
            await route.fulfill({ response, body })
          },
        )
        let arrive = () => {}
        const late = new Promise<void>((resolve) => (arrive = resolve))
        await page.route('**/*.woff2', async (route) => {
          await late
          await route.continue()
        })
        await page.addInitScript(() => {
          const watched = window as unknown as Watched
          watched.largest = 0
          watched.shifts = 0
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries()) watched.largest = entry.startTime
          }).observe({ type: 'largest-contentful-paint', buffered: true })
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              watched.shifts += (entry as PerformanceEntry & { value: number }).value
          }).observe({ type: 'layout-shift', buffered: true })
        })
        await page.goto(path, { waitUntil: 'commit' })
        // The face arrives a second after the first paint, however long this machine takes to it.
        await page.waitForFunction(
          () => performance.getEntriesByName('first-contentful-paint').length > 0,
        )
        await new Promise((done) => setTimeout(done, 1000))
        arrive()
        const { first, largest, shifts } = await page.evaluate(async () => {
          await document.fonts.load('700 condensed 1em "Instrument Sans"', 'A')
          await document.fonts.load('1em "Instrument Sans"', 'A')
          await new Promise((done) => setTimeout(done, 1500))
          const watched = window as unknown as Watched
          return {
            first: performance.getEntriesByName('first-contentful-paint')[0].startTime,
            largest: watched.largest,
            shifts: watched.shifts,
          }
        })
        // Measured against the same load, so a slow machine moves both paints alike.
        expect(largest - first).toBeLessThan(100)
        expect(shifts).toBeLessThan(0.02)
      })
})
