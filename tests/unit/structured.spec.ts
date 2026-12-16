import { describe, expect, it } from 'vitest'

import { asScript, structuredData } from '@/app/(frontend)/[lang]/[[...path]]/structured'

const site = {
  name: 'A name',
  jobTitle: 'A job',
  knowsLanguage: ['en', 'de'],
  links: [
    { url: 'https://example.com/a-profile' },
    { url: '/#contact' },
    { url: 'mailto:a@example.com' },
  ],
}

describe('structured data', () => {
  it('describes the person on the first page, with web addresses alone as profiles', () => {
    const [website, profile] = structuredData({ language: 'de', slug: 'home', title: 'A', site })[
      '@graph'
    ] as Record<string, unknown>[]
    expect(website).toMatchObject({ '@type': 'WebSite', name: 'A name' })
    expect(profile).toMatchObject({
      '@type': 'ProfilePage',
      inLanguage: 'de',
      mainEntity: {
        '@type': 'Person',
        name: 'A name',
        jobTitle: 'A job',
        knowsLanguage: ['en', 'de'],
        sameAs: ['https://example.com/a-profile'],
      },
    })
    expect(String(profile.url)).toMatch(/\/de$/)
  })

  it('leaves out what is empty in the admin', () => {
    const [, profile] = structuredData({
      language: 'en',
      slug: 'home',
      title: 'A',
      site: { name: 'A name', jobTitle: '', knowsLanguage: [], links: [] },
    })['@graph'] as { mainEntity: Record<string, unknown> }[]
    expect(Object.keys(profile.mainEntity).sort()).toEqual(['@type', 'name', 'url'])
  })

  it('names no person and no way back before the admin names the site', () => {
    const unnamed = { ...site, name: '' }
    const [website, profile] = structuredData({
      language: 'en',
      slug: 'home',
      title: 'A',
      site: unnamed,
    })['@graph'] as Record<string, unknown>[]
    expect(website).not.toHaveProperty('name')
    expect(profile).toMatchObject({ '@type': 'ProfilePage' })
    expect(profile).not.toHaveProperty('mainEntity')
    expect(
      structuredData({ language: 'en', slug: 'imprint', title: 'B', site: unnamed })['@graph'],
    ).toEqual([website])
  })

  it('leads back to the first page from any other', () => {
    const [, trail] = structuredData({ language: 'zh', slug: 'imprint', title: 'B', site })[
      '@graph'
    ] as { itemListElement: Record<string, unknown>[] }[]
    expect(trail.itemListElement.map(({ position, name }) => [position, name])).toEqual([
      [1, 'A name'],
      [2, 'B'],
    ])
    expect(String(trail.itemListElement[1].item)).toMatch(/\/zh\/imprint$/)
  })

  it('cannot be closed by text from the admin', () => {
    const script = asScript(
      structuredData({
        language: 'en',
        slug: 'x',
        title: '</script><script>alert(1)</script>',
        site,
      }),
    )
    expect(script).not.toContain('<')
    expect(JSON.parse(script)['@graph'][1].itemListElement[1].name).toBe(
      '</script><script>alert(1)</script>',
    )
  })
})
