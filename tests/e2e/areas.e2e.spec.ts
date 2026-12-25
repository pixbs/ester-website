import { content } from '../fixtures/content'

import { expect, test } from './test'

const { headings } = content.en

test('opens one area at a time on a wide window, by the pointer and by the keyboard, and all on a phone', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/every-block')
  const areas = page.locator('#areas article')
  const title = (at: number) =>
    areas.nth(at).getByRole('button', { name: `${headings.areas} ${at}` })
  const text = page.locator('#areas .area__text').nth(1)
  await expect(title(0)).toHaveAttribute('aria-expanded', 'true')
  await expect(title(1)).toHaveAttribute('aria-expanded', 'false')
  const closed = (await text.boundingBox())?.width

  await areas.nth(1).hover()
  await expect(title(1)).toHaveAttribute('aria-expanded', 'true')
  await expect(title(0)).toHaveAttribute('aria-expanded', 'false')
  // The text is set as wide as the open strip before it opens, so it keeps its lines.
  expect((await text.boundingBox())?.width).toBe(closed)

  await page.mouse.move(0, 0)
  await title(2).focus()
  await page.keyboard.press('Enter')
  await expect(title(2)).toHaveAttribute('aria-expanded', 'true')
  await expect(title(1)).toHaveAttribute('aria-expanded', 'false')

  await page.setViewportSize({ width: 390, height: 844 })
  for (const at of [0, 1, 2]) await expect(title(at)).toHaveAttribute('aria-expanded', 'true')
})
