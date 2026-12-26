import { content } from '../fixtures/content'

import { expect, test } from './test'

test('sets a call on orange, leads from an entry to more, and names the result of a case', async ({
  page,
}) => {
  await page.goto('/every-block')
  const call = page.locator('.call[data-highlight]')
  await expect(call).toHaveCSS('background-color', 'rgb(255, 106, 51)')
  await expect(call.getByRole('link')).toHaveCSS('background-color', 'rgb(8, 40, 90)')

  const entries = page.locator('#entries li')
  await expect(entries.nth(0).getByRole('link', { name: content.en.button })).toBeVisible()
  await expect(entries.nth(1).getByRole('link')).toHaveCount(0)

  await expect(page.locator('#cases .role')).toHaveText([content.en.note])
})
