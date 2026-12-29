import type { APIRequestContext, Page } from '@playwright/test'
import type { Block, Field } from 'payload'

import { Pages } from '../../src/collections/Pages'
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

const heading = (page: Page, inPanel = false) =>
  (inPanel ? page.frameLocator('#live-preview-iframe') : page).getByRole('heading', { level: 1 })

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

const live = 'live-preview'

// A block as the admin adds it, with nothing written and one empty row in each list.
const rows = (fields: Field[]): object =>
  Object.fromEntries(
    fields.flatMap((field) => (field.type === 'array' ? [[field.name, [rows(field.fields)]]] : [])),
  )

test.describe('The panel beside the fields', () => {
  const clear = async (api: APIRequestContext) => {
    const found = await api.get(`/api/pages?where[slug][like]=${live}&depth=0&draft=true`)
    for (const { id } of (await found.json()).docs) await api.delete(`/api/pages/${id}`)
  }
  const panel = (page: Page) => page.frameLocator('#live-preview-iframe')
  // The panel opens as it was left, so it is opened once.
  const open = async (page: Page) => {
    const toggler = page.locator('#live-preview-toggler')
    await expect(toggler).toBeVisible()
    if ((await toggler.getAttribute('aria-label')) === 'Live Preview') await toggler.click()
    await expect(heading(page, true)).toBeVisible()
  }

  test.beforeEach(async ({ page }) => {
    await login(page)
    await clear(page.request)
  })
  test.afterEach(({ page }) => clear(page.request))

  test('follows what is written, added and moved, and none of it is public', async ({
    browser,
    page,
  }) => {
    test.setTimeout(120_000)
    const { id } = await write(page.request, 'post', '/pages?locale=en&draft=true', {
      title: 'Seen beside the fields',
      slug: live,
      sections: [
        { blockType: 'title', heading: 'The first' },
        { blockType: 'topics', heading: 'The second', items: [{ title: 'One', text: 'Two' }] },
        { blockType: 'rail', heading: 'The third', items: [{ title: 'One' }] },
      ],
    })
    await page.goto(`/admin/collections/pages/${id}?locale=en`)
    await open(page)
    const inside = panel(page)
    const titles = inside.locator('main').getByRole('heading', { level: 2 })
    await expect(inside.locator('.draft')).toHaveCount(0)

    // The page changes where it stands: it is not loaded again, and what has arrived does not arrive again.
    const root = inside.locator('html')
    await root.evaluate((html) => {
      html.dataset.same = ''
      window.scrollTo({ top: 200, behavior: 'instant' })
    })
    await page.locator('[name="sections.1.heading"]').fill('Written anew')
    await expect(titles.first()).toHaveText('Written anew')
    await expect(root).toHaveAttribute('data-same')
    expect(await root.evaluate(() => window.scrollY)).toBe(200)

    await page.getByRole('button', { name: 'Add Section' }).click()
    await page.getByRole('button', { name: 'Answers', exact: true }).dblclick()
    await expect(inside.locator('.answers')).toHaveCount(1)
    await page.locator('#sections-row-1 .array-actions__button').first().click()
    await page.getByRole('menuitem', { name: 'Move Down' }).click()
    await expect(titles).toHaveText(['The third', 'Written anew'])
    // Each stands at once.
    const arriving = await inside
      .locator('main')
      .evaluate(
        (main) =>
          main
            .getAnimations({ subtree: true })
            .filter((one) => one instanceof CSSAnimation && one.timeline === document.timeline)
            .length,
      )
    expect(arriving).toBe(0)
    // The second slide brings the arrows, which work without a new load.
    await page.getByRole('button', { name: 'Add Slide' }).click()
    await inside.getByRole('button', { name: en.slides.on }).click()
    await expect(inside.locator('.pager p')).toHaveText('2 / 2')
    await expect(root).toHaveAttribute('data-same')

    // Another address is followed too.
    await page.locator('.slug-field-component').getByRole('button', { name: 'Unlock' }).click()
    await page.locator('[name="slug"]').fill(`${live}-moved`)
    await expect(root).not.toHaveAttribute('data-same')
    await expect.poll(() => root.evaluate(() => window.location.pathname)).toBe(`/${live}-moved`)
    await expect(titles.first()).toHaveText('The third')

    const guest = await browser.newContext()
    for (const slug of [live, `${live}-moved`])
      expect((await guest.request.get(`/${slug}`)).status()).toBe(404)
    await guest.close()
  })

  test('shows the page in the language of the admin, once there is something to show', async ({
    page,
  }) => {
    test.setTimeout(120_000)
    const { id } = await write(page.request, 'post', '/pages?locale=de&draft=true', { slug: live })
    const edit = async (locale: string) => {
      await page.goto(`/admin/collections/pages/${id}?locale=${locale}`)
      await expect(page.locator('#field-title')).toBeVisible()
    }
    // Without a title in this language or in English there is no page, and no panel to open.
    await edit('de')
    await expect(page.locator('#live-preview-toggler')).toHaveCount(0)
    await page.locator('#field-title').fill('Auf Deutsch')
    await open(page)
    await expect(heading(page, true)).toHaveText('Auf Deutsch')
    await edit('en')
    await expect(page.locator('#live-preview-toggler')).toHaveCount(0)
    await page.locator('#field-title').fill('In English')
    await open(page)
    await expect(heading(page, true)).toHaveText('In English')

    for (const [locale, tag, title] of [
      ['de', 'de', 'Auf Deutsch'],
      ['zh', 'zh-Hant', 'In English'],
    ]) {
      await edit(locale)
      await expect(panel(page).locator('html')).toHaveAttribute('lang', tag)
      await expect(heading(page, true)).toHaveText(title)
    }
  })

  test('shows a page whose blocks are still empty', async ({ page }) => {
    const { blocks } = Pages.fields.find(
      (field) => 'name' in field && field.name === 'sections',
    ) as { blocks: Block[] }
    const sections = blocks.flatMap(({ fields, slug }) => [
      { blockType: slug },
      { blockType: slug, ...rows(fields) },
    ])
    await write(page.request, 'post', '/pages?locale=en&draft=true', {
      title: 'Nothing written yet',
      slug: live,
      sections,
    })
    const response = await page.goto(`/api/preview?locale=en&slug=${live}`)
    expect(response?.status()).toBe(200)
    await expect(page.locator('main > *')).not.toHaveCount(0)
  })
})
