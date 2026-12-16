import AxeBuilder from '@axe-core/playwright'
import type { Locator, Page } from '@playwright/test'

import { expect, test } from './test'

const languages = [
  {
    path: '/',
    skip: 'Skip to content',
    email: 'Email',
    message: 'Message',
    send: 'Send',
    required: 'Required',
    incomplete: 'Not complete',
    sent: 'Message sent',
    faults: 'Fill in: Message. The email address is not complete.',
  },
  {
    path: '/de',
    skip: 'Zum Inhalt springen',
    email: 'E-Mail',
    message: 'Nachricht',
    send: 'Senden',
    required: 'Pflichtfeld',
    incomplete: 'Unvollständig',
    sent: 'Nachricht gesendet',
    faults: 'Bitte ausfüllen: Nachricht. Die E-Mail-Adresse ist nicht vollständig.',
  },
]

const focused = (page: Page) => page.locator(':focus')

// Whether a point of the window lands on the element, or on what lies inside it.
const hits = (target: Locator, x: number, y: number) =>
  target.evaluate((element, [x, y]) => element.contains(document.elementFromPoint(x, y)), [x, y])

// Where an element stands on the page, wherever it is scrolled.
const place = (one: Locator) =>
  one.evaluate((element) => {
    const { x, y, width, height } = element.getBoundingClientRect()
    return { x, y: y + scrollY, width, height }
  })

// A form sent sooner than a person can type is taken for a machine's.
async function opened(page: Page, path: string) {
  await page.goto(path, { waitUntil: 'networkidle' })
  await page.waitForTimeout(3100)
}

test.use({ reducedMotion: 'reduce' })

test.describe('With the keyboard alone', () => {
  for (const words of languages)
    test(`the first stop skips to the content, at ${words.path}`, async ({ page }) => {
      await page.goto(words.path, { waitUntil: 'networkidle' })
      const skip = page.getByRole('link', { name: words.skip })
      const box = (await skip.boundingBox())!
      expect(await hits(skip, box.x + box.width / 2, box.y + box.height / 2)).toBe(false)

      await page.keyboard.press('Tab')
      await expect(skip).toBeFocused()
      expect(await hits(skip, box.x + box.width / 2, box.y + box.height / 2)).toBe(true)
      await page.keyboard.press('Enter')
      await page.keyboard.press('Tab')
      await expect(page.getByRole('main').getByLabel(words.email)).toBeFocused()
    })

  for (const words of languages)
    test(`a screen reader meets the first page in this order, at ${words.path}`, async ({
      page,
    }) => {
      await page.goto(words.path, { waitUntil: 'networkidle' })
      await expect(page.locator('body')).toMatchAriaSnapshot(
        words.path === '/'
          ? `
            - link "Skip to content"
            - banner:
              - link "A name"
              - navigation "Main menu":
                - link "A part"
              - navigation "Languages":
                - link "English"
                - link "Deutsch"
                - link "繁體中文"
            - main:
              - heading "First page" [level=1]
              - paragraph: Neutral text.
              - heading "Contact" [level=2]
              - textbox "Email"
              - textbox "Message"
              - button "Send"
              - list:
                - listitem:
                  - link "A link"
            - contentinfo:
              - paragraph
              - navigation "Links":
                - link "A page"
                - button "Cookie settings"
                - link "Back to top"
          `
          : `
            - link "Zum Inhalt springen"
            - banner:
              - navigation "Sprachen":
                - link "English"
                - link "Deutsch"
                - link "繁體中文"
            - main:
              - heading "Erste Seite" [level=1]
              - paragraph: Neutraler Text.
              - heading "Kontakt" [level=2]
              - textbox "E-Mail"
              - textbox "Nachricht"
              - button "Senden"
              - list:
                - listitem:
                  - link "A link"
            - contentinfo:
              - paragraph
              - navigation "Links":
                - button "Cookie-Einstellungen"
                - link "Nach oben"
          `,
      )
    })

  for (const words of languages)
    test(`a refused form names each fault beside its field and takes focus there, at ${words.path}`, async ({
      page,
    }) => {
      await opened(page, words.path)
      const email = page.getByLabel(words.email)
      const message = page.getByLabel(words.message)
      const send = page.getByRole('button', { name: words.send })
      const before = await Promise.all(
        [email.locator('..'), message.locator('..'), send].map(place),
      )

      await email.fill('ana@')
      await send.press('Enter')
      await expect(email).toBeFocused()
      await expect(page.getByRole('status')).toHaveText(words.faults)
      await expect(email).toHaveAttribute('aria-invalid', 'true')
      await expect(email).toHaveAccessibleDescription(words.incomplete)
      await expect(message).toHaveAttribute('aria-invalid', 'true')
      await expect(message).toHaveAccessibleDescription(words.required)
      // The words stand inside the field, and no field or button moves for them.
      const fault = page.getByText(words.required, { exact: true })
      await expect(fault).toBeVisible()
      const field = (await message.boundingBox())!
      const said = (await fault.boundingBox())!
      expect(said.y).toBeGreaterThanOrEqual(field.y)
      expect(said.y + said.height).toBeLessThanOrEqual(field.y + field.height)
      expect(
        await Promise.all([email.locator('..'), message.locator('..'), send].map(place)),
      ).toEqual(before)
      expect((await new AxeBuilder({ page }).include('form').analyze()).violations).toEqual([])

      await email.fill('ana@example.com')
      await send.press('Enter')
      await expect(message).toBeFocused()
      await expect(email).not.toHaveAttribute('aria-invalid')
      await expect(email).not.toHaveAccessibleDescription(words.incomplete)

      await message.fill('Hello')
      await page.keyboard.press('Tab')
      await expect(send).toBeFocused()
      await page.keyboard.press('Enter')
      await expect(focused(page)).toContainText(words.sent)
      await expect(focused(page)).toBeInViewport()
    })

  test('Escape closes the menu and gives focus back to its button, and so does leaving it', async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 })
    await page.goto('/', { waitUntil: 'networkidle' })
    const button = page.getByRole('button', { name: 'Menu' })
    const part = page.getByRole('link', { name: 'A part' })
    await button.focus()
    await page.keyboard.press('Enter')
    await expect(part).toBeVisible()
    await page.keyboard.press('Tab')
    await expect(part).toBeFocused()
    await page.keyboard.press('Escape')
    await expect(part).toBeHidden()
    await expect(button).toBeFocused()
    await expect(button).toHaveAttribute('aria-expanded', 'false')

    await page.keyboard.press('Enter')
    await expect(part).toBeVisible()
    for (const name of ['A part', 'English', 'Deutsch', '繁體中文']) {
      await page.keyboard.press('Tab')
      await expect(page.getByRole('link', { name })).toBeFocused()
    }
    await page.keyboard.press('Tab')
    await expect(part).toBeHidden()
    await expect(page.getByLabel('Email')).toBeFocused()
    await page.keyboard.press('Shift+Tab')
    await expect(button).toBeFocused()
  })

  for (const size of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ])
    test(`links in the head, the menu and the foot are targets at least 24 pixels high, at ${size.width}`, async ({
      page,
    }) => {
      await page.setViewportSize(size)
      await page.goto('/every-block', { waitUntil: 'networkidle' })
      if (size.width < 800) await page.getByRole('button', { name: 'Menu' }).click()
      const links = [
        ...(await page.getByRole('banner').getByRole('link').all()),
        ...(await page.getByRole('contentinfo').getByRole('link').all()),
        page.getByRole('contentinfo').getByRole('button', { name: 'Cookie settings' }),
        page.getByRole('link', { name: 'Case 0' }),
      ]
      for (const link of links) {
        await link.scrollIntoViewIfNeeded()
        const box = (await link.boundingBox())!
        const x = box.x + box.width / 2
        const middle = box.y + box.height / 2
        for (const y of [middle - 11.9, middle + 11.9])
          expect(await hits(link, x, y), `${await link.textContent()} at ${y - middle}`).toBe(true)
      }
    })
})

test.describe('The cookie question with the keyboard alone', () => {
  test.use({ asked: true })
  test.skip(!process.env.NEXT_PUBLIC_POSTHOG_KEY, 'Nothing asks without statistics.')

  for (const size of [
    { width: 1440, height: 900 },
    { width: 390, height: 844 },
  ])
    test(`lets focus be seen above it, at ${size.width}`, async ({ page }) => {
      await page.setViewportSize(size)
      await page.goto('/', { waitUntil: 'networkidle' })
      for (const name of ['A page', 'Back to top']) {
        const link = page.getByRole('contentinfo').getByRole('link', { name })
        await link.focus()
        const box = (await link.boundingBox())!
        for (const y of [box.y + 1, box.y + box.height - 1])
          expect(await hits(link, box.x + box.width / 2, y), name).toBe(true)
      }
    })

  test('gives focus back once answered', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const top = page.getByRole('link', { name: 'Back to top' })
    await top.focus()
    await page.keyboard.press('Tab')
    await expect(page.getByRole('button', { name: 'Accept' })).toBeFocused()
    await page.keyboard.press('Tab')
    await page.keyboard.press('Enter')
    await expect(page.getByRole('button', { name: 'Decline' })).toBeHidden()
    await expect(top).toBeFocused()
  })

  test('the settings opened from the question give focus back to it, or past it once saved', async ({
    page,
  }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    const question = page.getByRole('region', { name: 'Cookie settings' })
    const settings = question.getByRole('button', { name: 'Cookie settings' })
    await settings.focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(settings).toBeFocused()

    await page.keyboard.press('Enter')
    await page.getByRole('button', { name: 'Save my choice' }).focus()
    await page.keyboard.press('Enter')
    await expect(page.getByRole('dialog')).toBeHidden()
    await expect(question).toBeHidden()
    await expect(page.getByRole('link', { name: 'Back to top' })).toBeFocused()

    const again = page.getByRole('contentinfo').getByRole('button', { name: 'Cookie settings' })
    await again.focus()
    await page.keyboard.press('Enter')
    await page.keyboard.press('Escape')
    await expect(again).toBeFocused()
  })
})
