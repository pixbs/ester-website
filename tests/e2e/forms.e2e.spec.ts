import { edge, expect, test } from './test'

test.describe('The contact form', () => {
  test('names what is missing, keeps what was typed, then sends', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const status = page.locator('section', { hasText: 'Contact' }).getByRole('status')
    // A form sent sooner than a person can type is taken for a machine's.
    await page.waitForTimeout(3100)
    await page.getByLabel('Email').fill('ana@example.com')
    await page.getByRole('button', { name: 'Send' }).click()
    await expect(status).toHaveText('Fill in: Message.')
    await expect(page.getByLabel('Email')).toHaveValue('ana@example.com')

    await page.getByLabel('Message').fill('Hello')
    await page.getByRole('button', { name: 'Send' }).click()
    await expect(page.getByText('Message sent')).toBeVisible()
    await expect(page.getByRole('button', { name: 'Send' })).toHaveCount(0)
    await expect(page.getByLabel('Message')).toHaveCount(0)
  })

  test('shows the edge of every field, and a mark on each one at fault', async ({ page }) => {
    await page.goto('/every-block', { waitUntil: 'networkidle' })
    const form = page.locator('form')
    const fields = ['Name', 'Email', 'Message', 'Subject', 'A copy'].map((label) =>
      form.getByLabel(label),
    )
    const marks = () =>
      form.evaluate((element) =>
        [...element.querySelectorAll('.field, .check')].map(
          (field) => getComputedStyle(field, '::after').content !== 'none',
        ),
      )
    for (const field of fields) expect(await edge(field)).toBeGreaterThanOrEqual(3)
    expect(await marks()).toEqual([false, false, false, false, false])
    await fields[0].focus()
    await expect(form.locator('.field').first()).toHaveCSS('outline-width', '3px')

    await page.waitForTimeout(3100)
    await fields[0].fill('Ana')
    await fields[4].check()
    await form.getByRole('button').click()
    await expect.poll(marks).toEqual([false, true, true, true, false])
    for (const field of fields) expect(await edge(field)).toBeGreaterThanOrEqual(3)
  })
})
