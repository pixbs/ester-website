import { expect, test } from './test'

// A guest who has not answered, so that the question stands.
test.use({ asked: true })

const languages = [
  { path: '/de', line: 'Was mit Ihren Daten geschieht', settings: 'Cookie-Einstellungen' },
  { path: '/', line: 'What happens to your data', settings: 'Cookie settings' },
]

test('A line beside the form, the question and its settings leads to the privacy page in the language of the page', async ({
  page,
}) => {
  const asked = Boolean(process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST)
  for (const { path, line, settings } of languages) {
    const privacy = `${path === '/' ? '' : path}/english-alone`
    await page.goto(path, { waitUntil: 'networkidle' })
    await expect(page.locator('form').getByRole('link', { name: line })).toHaveAttribute(
      'href',
      privacy,
    )
    if (!asked) continue
    const banner = page.locator('.banner')
    await expect(banner.getByRole('link', { name: line })).toHaveAttribute('href', privacy)
    await banner.getByRole('button', { name: settings }).click()
    await expect(page.getByRole('dialog').getByRole('link', { name: line })).toHaveAttribute(
      'href',
      privacy,
    )
    await page.getByRole('dialog').getByRole('link', { name: line }).click()
    await expect(page).toHaveURL(privacy)
  }
  // Before any answer, the line in the question leads there too.
  if (asked) {
    await page.goto('/')
    await page.locator('.banner').getByRole('link', { name: languages[1].line }).click()
    await expect(page).toHaveURL('/english-alone')
  }
})
