import { beforeEach, describe, expect, it, vi } from 'vitest'

import type { Language } from '@/i18n/address'

const written: Record<Language, string[]> = { en: [], de: [], zh: [] }

vi.mock('@/data/pages', () => ({
  getWrittenSlugs: async (language: Language) => written[language],
}))

const { default: sitemap } = await import('@/app/sitemap')

const urls = async () => (await sitemap()).map(({ url }) => new URL(url).pathname)

beforeEach(() => {
  Object.assign(written, { en: [], de: [], zh: [] })
})

describe('the sitemap', () => {
  it('names a page only in the languages it is written in', async () => {
    Object.assign(written, { en: ['home', 'imprint'], de: ['home'], zh: [] })
    expect(await urls()).toEqual(['/', '/imprint', '/de'])
    const [home] = await sitemap()
    expect(Object.keys(home.alternates?.languages ?? {})).toEqual(['en', 'de'])
  })

  it('names the placeholder at / in every language while there is no first page', async () => {
    expect(await urls()).toEqual(['/', '/de', '/zh'])
    Object.assign(written, { en: ['imprint'] })
    expect(await urls()).toEqual(['/', '/imprint', '/de', '/zh'])
  })
})
