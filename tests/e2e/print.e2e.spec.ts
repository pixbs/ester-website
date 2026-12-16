import { expect, test } from './test'

// A guest who has not answered yet, so that the question is on the screen when the page is printed.
test.use({ asked: true })

test('prints every part of a page, without the question about cookies', async ({ page }) => {
  await page.goto('/every-block', { waitUntil: 'networkidle' })
  await expect(page.getByRole('button', { name: 'Accept' })).toBeVisible()
  // Parts further down have not been seen, so on the screen they still wait.
  expect(await page.locator('[data-in]:not([data-seen])').count()).toBeGreaterThan(0)

  await page.evaluate(() => dispatchEvent(new Event('beforeprint')))
  await page.emulateMedia({ media: 'print' })

  await expect(page.getByRole('button', { name: 'Accept' })).toBeHidden()
  const held = await page.evaluate(() =>
    [...document.querySelectorAll('main, main *')]
      .filter((part) => {
        const style = getComputedStyle(part)
        return style.animationName !== 'none' || style.opacity !== '1'
      })
      .map((part) => part.outerHTML.slice(0, 80)),
  )
  expect(held).toEqual([])
  await expect
    .poll(() =>
      page.evaluate(() =>
        [...document.querySelectorAll('main img')].every(
          (image) =>
            (image as HTMLImageElement).complete && (image as HTMLImageElement).naturalWidth,
        ),
      ),
    )
    .toBe(true)
  // A link to another page says on paper where it leads.
  await expect(page.locator('a.next')).toHaveAttribute('data-address', /^localhost:\d+$/)
})
