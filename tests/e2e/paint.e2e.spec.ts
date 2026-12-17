import { noise } from '../fixtures/noise'
import { expect, test } from './test'

type Watched = Window & { largest: number; element: string; shifts: number }

// What a page's first screen shows larger than its neutral words, and the part the largest paint must then be.
const pages: Record<string, { style?: string; part?: string; picture?: boolean; moves?: boolean }> =
  {
    // The card's few neutral words are set large, so that they outweigh the headline as a longer text does.
    '/': { style: '.hero__card p { font-size: 3em }' },
    '/every-block': { style: '.hero__card p { font-size: 3em }', part: '.hero__card' },
    // The neutral picture is a dot, so a photograph's worth of noise stands in for it.
    '/a-title': { part: '.fact .picture', picture: true },
    // Its number is wider in the face than in the fallback: a shift of the typeface, not of an entrance.
    '/an-address-with-nothing': {
      style: '.lost__card p { font-size: 3em }',
      part: '.lost__card',
      moves: true,
    },
  }

test.describe('The largest paint', () => {
  for (const width of [390, 1440])
    for (const [path, { style, part, picture, moves }] of Object.entries(pages))
      test(`of ${path} is its first paint while the face arrives late, ${width} wide`, async ({
        page,
      }) => {
        await page.setViewportSize({ width, height: 844 })
        if (style)
          await page.route(
            (url) => url.pathname === path,
            async (route) => {
              const response = await route.fetch()
              const body = (await response.text()).replace(
                '</head>',
                `<style>${style}</style></head>`,
              )
              await route.fulfill({ response, body })
            },
          )
        if (picture) {
          const photograph = noise(480, 320)
          await page.route(
            (url) =>
              url.pathname === '/_next/image' &&
              /\/dot(-\d+)?\.png$/.test(url.searchParams.get('url') ?? ''),
            (route) => route.fulfill({ contentType: 'image/png', body: photograph }),
          )
        }
        let arrive = () => {}
        const late = new Promise<void>((resolve) => (arrive = resolve))
        await page.route('**/*.woff2', async (route) => {
          await late
          await route.continue()
        })
        await page.addInitScript((part) => {
          const watched = window as unknown as Watched
          watched.largest = 0
          watched.element = ''
          watched.shifts = 0
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries() as LargestContentfulPaint[]) {
              watched.largest = entry.startTime
              watched.element = part && entry.element?.closest(part) ? part : ''
            }
          }).observe({ type: 'largest-contentful-paint', buffered: true })
          new PerformanceObserver((list) => {
            for (const entry of list.getEntries())
              watched.shifts += (entry as PerformanceEntry & { value: number }).value
          }).observe({ type: 'layout-shift', buffered: true })
        }, part)
        await page.goto(path, { waitUntil: 'commit' })
        // The face arrives a second after the first paint, however long this machine takes to reach it.
        await page.waitForFunction(
          () => performance.getEntriesByName('first-contentful-paint').length > 0,
        )
        expect(await page.evaluate(() => document.fonts.check('1em "Instrument Sans"'))).toBe(false)
        await new Promise((done) => setTimeout(done, 1000))
        arrive()
        const { first, largest, element, shifts } = await page.evaluate(async () => {
          await document.fonts.load('700 condensed 1em "Instrument Sans"', 'A')
          await document.fonts.load('1em "Instrument Sans"', 'A')
          await new Promise((done) => setTimeout(done, 1500))
          const watched = window as unknown as Watched
          return {
            first: performance.getEntriesByName('first-contentful-paint')[0].startTime,
            largest: watched.largest,
            element: watched.element,
            shifts: watched.shifts,
          }
        })
        // Measured against the same load, so a slow machine moves both paints alike.
        if (part) expect(element).toBe(part)
        expect(largest).toBeGreaterThanOrEqual(first)
        expect(largest - first).toBeLessThan(100)
        if (!moves) expect(shifts).toBeLessThan(0.02)
      })
})
