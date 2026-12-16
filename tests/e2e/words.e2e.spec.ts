import { registry, version } from '../../src/consent/registry'
import { login } from './login'
import { expect, test } from './test'

const written = {
  skip: '一個新的詞',
  form: { missing: '一個新的錯誤：{list}' },
  lost: { title: '一個新的標題' },
  cookies: { analytics: { title: '一個新的問題' } },
}
const cleared = {
  skip: null,
  form: { missing: null },
  lost: { title: null },
  cookies: { analytics: { title: null } },
}

// It changes what every page reads, so it runs after every other test.
test('A word written in the admin stands in its language alone, and a new question asks again', async ({
  browser,
  page,
}) => {
  await login(page)
  const save = async (data: object) => {
    const response = await page.request.post('/api/globals/words?locale=zh', { data })
    expect(response.ok(), await response.text()).toBe(true)
  }
  await save(written)
  try {
    // A guest who answered the question as the code asks it.
    const context = await browser.newContext()
    await context.addInitScript(
      (current) =>
        localStorage.getItem('consent') ??
        localStorage.setItem(
          'consent',
          JSON.stringify({ version: current, at: new Date().toISOString(), on: [] }),
        ),
      version,
    )
    const guest = await context.newPage()

    // The question has changed, so it is asked again in every language.
    if (process.env.NEXT_PUBLIC_POSTHOG_KEY && process.env.NEXT_PUBLIC_POSTHOG_HOST) {
      await guest.goto('/')
      await expect(guest.getByRole('button', { name: 'Accept' })).toBeVisible()
      await expect(guest.getByRole('heading', { name: registry[0].title.en })).toBeVisible()
      await guest.goto('/zh')
      await expect(
        guest.getByRole('heading', { name: written.cookies.analytics.title }),
      ).toBeVisible()
      await guest.getByRole('button', { name: '拒絕' }).click()
    }

    await guest.goto('/zh', { waitUntil: 'networkidle' })
    await expect(guest.getByRole('link', { name: written.skip })).toHaveCount(1)
    // A form sent sooner than a person can type is taken for a machine's.
    await guest.waitForTimeout(3100)
    await guest.getByRole('button', { name: '送出' }).click()
    await expect(guest.getByText(/^一個新的錯誤：/)).toBeVisible()
    await guest.goto('/zh/nothing')
    await expect(guest.getByRole('heading', { level: 1 })).toHaveText(written.lost.title)

    await guest.goto('/', { waitUntil: 'networkidle' })
    await expect(guest.getByRole('link', { name: 'Skip to content' })).toHaveCount(1)
    await guest.waitForTimeout(3100)
    await guest.getByRole('button', { name: 'Send' }).click()
    await expect(guest.getByText(/^Fill in:/)).toBeVisible()
    await guest.goto('/de/nothing')
    await expect(guest.getByRole('heading', { level: 1 })).toHaveText(
      'Diese Seite ist davongeflogen',
    )

    await context.close()
  } finally {
    await save(cleared)
  }
})
