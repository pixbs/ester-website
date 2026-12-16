import type { APIRequestContext, Page } from '@playwright/test'

import de from '../../src/i18n/de'
import en from '../../src/i18n/en'
import { login } from './login'
import { expect, test } from './test'

test.describe('Admin Panel', () => {
  test.beforeEach(async ({ page }) => {
    await login(page)
  })

  test('can navigate to dashboard', async ({ page }) => {
    await page.goto('/admin')
    await expect(page).toHaveURL('/admin')
    const dashboardArtifact = page.locator('.step-nav__first').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test('can navigate to list view', async ({ page }) => {
    await page.goto('/admin/collections/users')
    await expect(page).toHaveURL(/\/admin\/collections\/users/)
    const listViewArtifact = page.locator('h1', { hasText: 'Users' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to edit view', async ({ page }) => {
    await page.goto('/admin/collections/users/create')
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('input[name="email"]')
    await expect(editViewArtifact).toBeVisible()
  })
})

// The tests that sign in share this file, so they sign in one at a time: Payload keeps a user's sessions in one record.
const shown = 'preview-shown'
const hidden = 'preview-hidden'

// Payload's REST API, as the signed-in editor reaches it.
const write = async (
  api: APIRequestContext,
  method: 'patch' | 'post',
  route: string,
  data: object,
) => {
  const response = await api[method](`/api${route}`, { data })
  expect(response.ok(), await response.text()).toBe(true)
  return (await response.json()).doc as { id: number }
}

const remove = async (api: APIRequestContext) => {
  for (const slug of [shown, hidden]) {
    const found = await api.get(`/api/pages?where[slug][equals]=${slug}&depth=0&draft=true`)
    for (const { id } of (await found.json()).docs) await api.delete(`/api/pages/${id}`)
  }
}

const heading = (page: Page) => page.getByRole('heading', { level: 1 })

// The line that says drafts are shown, in the words of a language.
const line = (page: Page, words = en) => page.getByText(words.draft.text)

test.describe('A draft', () => {
  test('is seen in each language by someone signed in alone, and published as it was seen', async ({
    browser,
    page,
  }) => {
    test.setTimeout(120_000)
    await login(page)
    const api = page.request
    await remove(api)
    const { id } = await write(api, 'post', '/pages?locale=en', {
      title: 'Published title',
      slug: shown,
      description: 'A sentence.',
      _status: 'published',
    })
    await write(api, 'patch', `/pages/${id}?locale=en&draft=true`, { title: 'Draft title' })
    await write(api, 'patch', `/pages/${id}?locale=de&draft=true`, { title: 'Deutscher Entwurf' })
    await write(api, 'post', '/pages?locale=en&draft=true', {
      title: 'Never published',
      slug: hidden,
    })

    // A guest gets the published page from the static cache, and nothing of a draft.
    const guest = await browser.newContext()
    const visitor = await guest.newPage()
    const published = await visitor.goto(`/${shown}`)
    await expect(heading(visitor)).toHaveText('Published title')
    await expect(line(visitor)).toHaveCount(0)
    // The page made ahead holds no line, even hidden.
    expect(await published?.text()).not.toContain('class="draft"')
    // The development server keeps no page, so only a built site shows the cache at work.
    const built = !test.info().config.webServer?.command.includes('dev')
    if (built) expect(published?.headers()['cache-control']).toContain('s-maxage')
    expect((await visitor.goto(`/de/${shown}`))?.status()).toBe(200)
    await expect(heading(visitor)).toHaveText('Published title')
    expect((await visitor.goto(`/${hidden}`))?.status()).toBe(404)

    // An agent reads where a draft is seen with the schema of Pages.
    const instructions = await api.get('/api/payload-llm-instructions/collection-pages?depth=0')
    const rule = JSON.stringify(await instructions.json()).match(
      /http[^\s"\\]+\/api\/preview\?locale=\{locale\}&slug=\{slug\}/,
    )
    expect(rule).not.toBeNull()
    const handed = rule![0].replace('{locale}', 'en').replace('{slug}', hidden)

    // That address sends a guest to sign in, and is for no search engine.
    const refused = await guest.request.get(handed, { maxRedirects: 0 })
    expect(refused.status()).toBe(307)
    expect(refused.headers()['x-robots-tag']).toBe('noindex')
    expect(refused.headers().location).toContain(
      `/admin/login?redirect=${encodeURIComponent(`/api/preview?locale=en&slug=${hidden}`)}`,
    )

    // The admin's preview opens the latest draft in the language being edited.
    await page.goto(`/admin/collections/pages/${id}?locale=de`)
    const opened = page.context().waitForEvent('page')
    await page.getByRole('button', { name: 'Copy' }).click({ modifiers: ['ControlOrMeta'] })
    const preview = await opened
    await expect(preview).toHaveURL(`/de/${shown}`)
    await expect(heading(preview)).toHaveText('Deutscher Entwurf')
    await expect(line(preview, de)).toBeVisible()

    // In draft mode every page shows its latest draft, made for this request alone.
    const draft = await preview.goto(`/${shown}`)
    await expect(heading(preview)).toHaveText('Draft title')
    if (built) expect(draft?.headers()['cache-control']).toContain('no-store')
    await preview.goto(`/${hidden}`)
    await expect(heading(preview)).toHaveText('Never published')
    await expect(line(preview)).toBeVisible()
    // A missing page says so too, in draft mode.
    expect((await preview.goto('/de/nothing-here'))?.status()).toBe(404)
    await expect(line(preview, de)).toBeVisible()

    // The cookie of draft mode, in a guest's browser, shows nothing that is not published.
    const bypass = (await page.context().cookies()).find(
      ({ name }) => name === '__prerender_bypass',
    )
    expect(bypass).toBeDefined()
    await guest.addCookies([bypass!])
    await visitor.goto(`/${shown}`)
    await expect(heading(visitor)).toHaveText('Published title')
    await expect(line(visitor)).toHaveCount(0)
    expect((await visitor.goto(`/${hidden}`))?.status()).toBe(404)
    await expect(line(visitor)).toHaveCount(0)

    // Leaving shows the editor the published page of the same address, as a guest sees it.
    await preview.goto(`/de/${shown}`)
    await preview.getByRole('link', { name: de.draft.leave }).click()
    await expect(preview).toHaveURL(`/de/${shown}`)
    await expect(heading(preview)).toHaveText('Published title')
    await expect(line(preview, de)).toHaveCount(0)
    const left = await page.context().cookies()
    expect(left.find(({ name }) => name === '__prerender_bypass')).toBeUndefined()

    // The way out leads to this site alone.
    for (const outside of [
      '//elsewhere.example/page',
      'https://elsewhere.example/',
      '/\\elsewhere.example',
    ]) {
      const out = await api.get(`/api/preview/leave?path=${encodeURIComponent(outside)}`, {
        maxRedirects: 0,
      })
      expect(out.status()).toBe(307)
      expect(new URL(out.headers().location, out.url()).origin).toBe(new URL(out.url()).origin)
    }

    // Once signed in, the guest is the owner, and the address an agent handed on opens the draft.
    await visitor.goto(handed)
    await visitor.fill('#field-email', process.env.ADMIN_EMAIL!)
    await visitor.fill('#field-password', process.env.ADMIN_PASSWORD!)
    await visitor.click('button[type="submit"]')
    await expect(visitor).toHaveURL(`/${hidden}`)
    await expect(heading(visitor)).toHaveText('Never published')

    // A page never published is left for the first page.
    await visitor.getByRole('link', { name: en.draft.leave }).click()
    await expect(visitor).toHaveURL('/')
    await expect(line(visitor)).toHaveCount(0)

    // Once published, a guest sees what the draft showed.
    await write(api, 'patch', `/pages/${id}?locale=en`, { _status: 'published' })
    const fresh = await browser.newContext()
    const reader = await fresh.newPage()
    await reader.goto(`/${shown}`)
    await expect(heading(reader)).toHaveText('Draft title')

    await Promise.all([guest.close(), fresh.close()])
    await remove(api)
  })
})
