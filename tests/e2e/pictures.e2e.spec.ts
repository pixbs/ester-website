import { content } from '../fixtures/content'

import { expect, test } from './test'

const { button, link } = content.en

for (const width of [1440, 390])
  test(`shows any number of pictures at ${width}, and never cuts a screenshot`, async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/pictures')
    for (const count of [1, 2, 3, 4, 5]) {
      const frames = page.locator(`#pictures-${count} :is(.picture, .screenshot)`)
      await expect(frames).toHaveCount(count)
      for (const frame of await frames.all()) {
        await expect(frame).toBeVisible()
        const { height, width: wide } = (await frame.boundingBox())!
        expect(Math.min(height, wide)).toBeGreaterThan(100)
      }
    }
    // The feet of the tall picture and of the lower one beside it line up.
    if (width === 1440) {
      const feet = await page
        .locator('#pictures-3 :is(.picture, .screenshot)')
        .evaluateAll((all) => all.map((one) => one.getBoundingClientRect().bottom))
      expect(feet[2]).toBeCloseTo(feet[0], 0)
    }
    for (const screenshot of await page.locator('.screenshot').all()) {
      const image = screenshot.locator('img:visible')
      await expect(image).toHaveCount(1)
      await expect(image).toHaveCSS('object-fit', 'contain')
      const [inner, outer] = [(await image.boundingBox())!, (await screenshot.boundingBox())!]
      expect(inner.x).toBeGreaterThan(outer.x)
      expect(inner.y).toBeGreaterThan(outer.y)
      expect(inner.x + inner.width).toBeLessThan(outer.x + outer.width)
      expect(inner.y + inner.height).toBeLessThan(outer.y + outer.height)
    }
  })

test('opens another host in a new tab and a page of this site in the same one', async ({
  page,
}) => {
  await page.goto('/pictures')
  const outside = page.locator('#pictures-3').getByRole('link', { name: link })
  await expect(outside).toHaveAttribute('target', '_blank')
  await expect(outside).toHaveAttribute('rel', 'noopener noreferrer')
  const inside = page.locator('#pictures-3').getByRole('link', { name: button })
  await expect(inside).toHaveAttribute('href', '/')
  await expect(inside).not.toHaveAttribute('target')
})

test('leaves no empty caption under a picture without words', async ({ page }) => {
  await page.goto('/pictures')
  const plates = page.locator('#pictures-4 .plate')
  await expect(plates.nth(0).locator('.plate__words')).toHaveCount(1)
  await expect(plates.nth(3).locator('.plate__words')).toHaveCount(0)
})
