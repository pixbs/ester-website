import type { Browser } from '@playwright/test'

import { limits } from './limits'
import { expect, test } from './test'

type Load = {
  paint: number
  shift: number
  blocking: number
  script: number
  unpacked: number
  pictures: number
  total: number
}
type Watched = Window & {
  vitals: { paint: number; shift: number; blocking: number }
  count: () => number
}

// Lighthouse's processor and network: four times slower, 1.6 Mbit/s down, 750 kbit/s up, 150 ms a round trip.
const network = {
  offline: false,
  latency: 150,
  downloadThroughput: 1.6e6 / 8,
  uploadThroughput: 750e3 / 8,
}

// Five visits, of which the median counts: on one runner, medians of five stay within a few per cent.
const visits = 5
const median = (values: number[]) => [...values].sort((a, b) => a - b)[values.length >> 1]

// One first visit with an empty cache: the page loads, settles, and is scrolled to its end.
async function visit(browser: Browser, path: string): Promise<Load> {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 3,
    isMobile: true,
    hasTouch: true,
  })
  try {
    const page = await context.newPage()
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(String(error)))
    const cdp = await context.newCDPSession(page)
    await cdp.send('Network.enable')
    await cdp.send('Network.emulateNetworkConditions', network)
    await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 })
    const kinds = new Map<string, string>()
    const sizes: Record<string, number> = {}
    let unpacked = 0
    cdp.on('Network.responseReceived', ({ requestId, type }) => kinds.set(requestId, type))
    cdp.on('Network.dataReceived', ({ requestId, dataLength }) => {
      if (kinds.get(requestId) === 'Script') unpacked += dataLength
    })
    cdp.on('Network.loadingFinished', ({ requestId, encodedDataLength }) => {
      const kind = kinds.get(requestId) ?? 'Other'
      sizes[kind] = (sizes[kind] ?? 0) + encodedDataLength
    })
    await page.addInitScript(() => {
      const watched = window as unknown as Watched
      const vitals = { paint: 0, shift: 0, blocking: 0 }
      watched.vitals = vitals
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) vitals.paint = entry.startTime
      }).observe({ type: 'largest-contentful-paint', buffered: true })
      const add = (entries: PerformanceEntryList) => {
        for (const entry of entries as (PerformanceEntry & {
          value: number
          hadRecentInput: boolean
        })[])
          if (!entry.hadRecentInput) vitals.shift += entry.value
      }
      const shifts = new PerformanceObserver((list) => add(list.getEntries()))
      shifts.observe({ type: 'layout-shift', buffered: true })
      // Shifts still waiting for the observer are counted too.
      watched.count = () => {
        add(shifts.takeRecords())
        return vitals.shift
      }
      new PerformanceObserver((list) => {
        for (const entry of list.getEntries()) vitals.blocking += Math.max(0, entry.duration - 50)
      }).observe({ type: 'longtask', buffered: true })
    })
    await page.goto(path, { waitUntil: 'load' })
    await page.waitForLoadState('networkidle')
    const { paint, blocking } = await page.evaluate(() => ({
      ...(window as unknown as Watched).vitals,
    }))
    const first = { ...sizes }
    const firstUnpacked = unpacked
    // Scrolled as a reader does, who sees each picture before going on; those pictures count too.
    await page.evaluate(async () => {
      const frame = () => new Promise((done) => requestAnimationFrame(() => done(null)))
      const waiting = (image: HTMLImageElement) => {
        const { top, bottom, left, right } = image.getBoundingClientRect()
        const shown = bottom > 0 && top < innerHeight && right > 0 && left < innerWidth
        return shown && !image.complete && image.checkVisibility()
      }
      for (let y = 0; y < document.documentElement.scrollHeight; y += innerHeight / 2) {
        scrollTo(0, y)
        await frame()
        for (let wait = 0; [...document.images].some(waiting); wait++) {
          if (wait > 600)
            throw new Error(`A picture never arrives: ${[...document.images].find(waiting)?.src}`)
          await frame()
        }
      }
    })
    await page.waitForLoadState('networkidle')
    const shift = await page.evaluate(() => (window as unknown as Watched).count())
    expect(errors).toEqual([])
    const sum = (kinds: string[]) => kinds.reduce((all, kind) => all + (first[kind] ?? 0), 0)
    return {
      paint,
      shift,
      blocking,
      script: sum(['Script']),
      unpacked: firstUnpacked,
      pictures: sizes.Image ?? 0,
      total: sum(Object.keys(first)),
    }
  } finally {
    await context.close()
  }
}

test.describe('The Web Vitals on a slow phone', () => {
  test.describe.configure({ retries: 0 })

  for (const path of ['/', '/every-block'] as const)
    test(`hold on ${path}`, async ({ browser }) => {
      test.skip(
        Boolean(test.info().config.webServer?.command.includes('dev')),
        'Only the production build is measured.',
      )
      test.setTimeout(visits * 15_000)
      const loads: Load[] = []
      for (let at = 0; at < visits; at++) loads.push(await visit(browser, path))
      const measured = Object.fromEntries(
        (Object.keys(loads[0]) as (keyof Load)[]).map((key) => [
          key,
          median(loads.map((load) => load[key])),
        ]),
      ) as Load
      console.log(path, JSON.stringify(measured))
      // A measurement that stopped arriving would otherwise pass every limit.
      for (const key of ['paint', 'script', 'unpacked', 'total'] as const)
        expect(measured[key], key).toBeGreaterThan(0)
      for (const key of Object.keys(measured) as (keyof Load)[])
        expect.soft(measured[key], key).toBeLessThanOrEqual(limits[path][key])
    })
})
