import { expect, test } from './test'

// A guest who has not answered yet, so that the question is on the screen when the page is printed.
test.use({ asked: true })

test('prints every part of a page, without the question about cookies', async ({ page }) => {
  test.skip(!process.env.NEXT_PUBLIC_POSTHOG_HOST, 'Without statistics nothing asks for consent.')
  await page.goto('/every-block', { waitUntil: 'networkidle' })
  await expect(page.getByRole('button', { name: 'Accept' })).toBeVisible()
  // Parts further down have not been seen, so on the screen they still wait.
  expect(await page.locator('[data-in]:not([data-seen])').count()).toBeGreaterThan(0)

  await page.emulateMedia({ media: 'print' })

  await expect(page.getByRole('button', { name: 'Accept' })).toBeHidden()
  await expect(page.getByRole('navigation', { name: 'Main menu' })).toBeHidden()
  await expect(page.locator('main .field').first()).toBeHidden()
  const held = await page.evaluate(() =>
    [...document.querySelectorAll('[data-in], [data-in] *')]
      .filter((part) => {
        const style = getComputedStyle(part)
        return style.animationName !== 'none' || style.opacity !== '1'
      })
      .map((part) => part.outerHTML.slice(0, 80)),
  )
  expect(held).toEqual([])
  // The heading of the form and the other ways to reach the same person stay, and a link says where it leads.
  await expect(page.getByRole('heading', { level: 2, name: 'Form' })).toBeVisible()
  await expect(page.getByRole('link', { name: /^A link/ })).toHaveAttribute(
    'data-address',
    'example.com',
  )
  await expect(page.locator('a.next')).toHaveAttribute('data-address', /^localhost:\d+$/)
})
