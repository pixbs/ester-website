import { expect, test } from './test'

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
    await expect(status).toContainText('Message sent')
    await expect(page.getByRole('button', { name: 'Send' })).toHaveCount(0)
    await expect(page.getByLabel('Message')).toHaveCount(0)
  })
})
