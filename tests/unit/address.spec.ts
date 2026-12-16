import { describe, expect, it } from 'vitest'

import { fromAddress, languages, toAddress, toHref, toRoute } from '@/i18n/address'

describe('an address', () => {
  it('has no language in English, and a language in German and Chinese', () => {
    expect(languages.map((language) => toAddress(language, '/'))).toEqual(['/', '/de', '/zh'])
    expect(toAddress('zh', '/imprint')).toBe('/zh/imprint')
    expect(toAddress('en', '/imprint')).toBe('/imprint')
  })

  it('leads back to its language and page', () => {
    for (const language of languages)
      for (const path of ['/', '/imprint'])
        expect(fromAddress(toAddress(language, path))).toEqual({ language, path })
  })

  it('written in the admin stays in its language, unless it leaves the pages', () => {
    expect(toHref('de', '/imprint#part')).toBe('/de/imprint#part')
    expect(toHref('de', '/#part')).toBe('/de#part')
    for (const url of ['https://example.com/a', 'mailto:a@example.com', '/api/media/file/a.pdf'])
      expect(toHref('de', url)).toBe(url)
  })

  it('has one form: the English code in an address is a page that does not exist', () => {
    expect(toRoute('en', fromAddress('/en').path)).toBe('/en/en')
  })
})
