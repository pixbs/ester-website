import { expect, test } from './test'

test('draws a description with four parts, one or none, and leaves no gap for what is empty', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1440, height: 900 })
  await page.goto('/every-block')
  const boxes = (id: string, of: string) =>
    page
      .locator(`#${id} ${of}`)
      .evaluateAll((all: HTMLElement[]) =>
        all.map((one) => [Math.round(one.offsetLeft), one.offsetTop, one.offsetWidth]),
      )

  const four = await boxes('description', 'li')
  expect(four).toHaveLength(4)
  // Two to a row.
  expect(four[1][1]).toBe(four[0][1])
  expect(four[2][0]).toBe(four[0][0])
  expect(four[2][1]).toBeGreaterThan(four[0][1])

  const [column] = await boxes('description-one', '.description__text')
  const one = await boxes('description-one', 'li')
  expect(one).toHaveLength(1)
  expect(one[0][2]).toBe(column[2])
  // The text starts where the column does, and the part is the last thing in it.
  await expect(page.locator('#description-one :is(.lead, .note)')).toHaveCount(0)
  await expect(page.locator('#description-one .description__text > *')).toHaveCount(2)

  await expect(page.locator('#description-none ul')).toHaveCount(0)
  await expect(page.locator('#description-none .description__text > *')).toHaveCount(2)
})
