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

test('sets the pictures of two passages on opposite sides, and each above its text on a phone', async ({
  page,
}) => {
  await page.goto('/every-block')
  const places = (id: string) =>
    Promise.all(
      ['figure', '.passage__text'].map((of) => page.locator(`#${id} > ${of}`).boundingBox()),
    )
  await page.setViewportSize({ width: 1440, height: 900 })
  const [picture, text] = await places('passage')
  expect(picture!.x).toBeLessThan(text!.x)
  const [turned, beside] = await places('passage-turned')
  expect(turned!.x).toBeGreaterThan(beside!.x)
  expect(turned!.y).toBe(beside!.y)

  await page.setViewportSize({ width: 390, height: 844 })
  for (const id of ['passage', 'passage-turned']) {
    const [above, below] = await places(id)
    expect(below!.y).toBeGreaterThanOrEqual(above!.y + above!.height)
  }
})
