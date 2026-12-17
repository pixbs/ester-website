import { NextRequest } from 'next/server'
import { afterEach, describe, expect, it, vi } from 'vitest'

import { Pages } from '@/collections/Pages'
import { fromAddress, languages, origin, system, toAddress, toHref, toRoute } from '@/i18n/address'
import { config, proxy } from '@/proxy'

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

  it('keeps the language that a link names, and leaves the app and other hosts alone', () => {
    expect(toHref('de', '/de/imprint')).toBe('/de/imprint')
    expect(toHref('de', '/de')).toBe('/de')
    expect(toHref('de', '/de/imprint#part')).toBe('/de/imprint#part')
    expect(toHref('zh', '/de/imprint')).toBe('/de/imprint')
    expect(toHref('de', '/zh/imprint')).toBe('/zh/imprint')
    expect(toHref('de', '/en/imprint')).toBe('/imprint')
    expect(toHref('de', '/en')).toBe('/')
    expect(toHref('en', '/de/imprint')).toBe('/de/imprint')
    for (const url of [
      '/admin',
      '/admin/collections/pages',
      '/api/pages',
      '/send',
      '#part',
      '//example.com/a',
    ])
      expect(toHref('de', url)).toBe(url)
    expect(toHref('de', '/de?x=1')).toBe('/de?x=1')
    expect(toHref('de', '/en?x=1')).toBe('/?x=1')
    expect(toHref('de', '/imprint?a=b.c')).toBe('/de/imprint?a=b.c')
    expect(toHref('de', '/administration')).toBe('/de/administration')
    expect(toHref('de', '/german')).toBe('/de/german')
    expect(toHref('de', '/imprint')).toBe('/de/imprint')
  })

  it('has one form: the English code in an address is a page that does not exist', () => {
    expect(toRoute('en', fromAddress('/en').path)).toBe('/en/en')
  })
})

describe('the addresses of the system', () => {
  const field = Pages.fields.find((one) => 'name' in one && one.name === 'slug')
  const slug = (value: string) =>
    (field as { validate: (value: string) => string | true }).validate(value)
  const matched = (path: string) => new RegExp(`^${config.matcher[0]}$`).test(path)
  const routed = (path: string) => {
    const answer = proxy(new NextRequest(new URL(path, 'http://localhost')))
    const to = answer.headers.get('x-middleware-rewrite')
    return to ? new URL(to).pathname : path
  }

  it('are no page’s name, pass the proxy untouched and keep their links', () => {
    for (const name of [...languages, ...system]) expect(slug(name), name).not.toBe(true)
    for (const name of system) {
      expect(matched(`/${name}`), name).toBe(false)
      expect(toHref('de', `/${name}/a`), name).toBe(`/${name}/a`)
    }
    expect(matched('/imprint')).toBe(true)
    // The matcher is written out for Next.js, and names the same list.
    expect(config.matcher[0]).toBe(`/((?!(?:${system.join('|')})(?:/|$)).*)`)
  })

  it('leave licenses and blocks, folders of files, to a page of that name', () => {
    for (const name of ['licenses', 'blocks']) {
      expect(slug(name), name).toBe(true)
      expect(routed(`/${name}`), name).toBe(`/en/${name}`)
      expect(routed(`/de/${name}`), name).toBe(`/de/${name}`)
      expect(toHref('de', `/${name}`), name).toBe(`/de/${name}`)
      // The files in them have a dot, which no slug has, and stay where they are.
      expect(routed(`/${name}/a.txt`), name).toBe(`/${name}/a.txt`)
      expect(toHref('de', `/${name}/a.txt`), name).toBe(`/${name}/a.txt`)
    }
  })
})

describe('the origin', () => {
  afterEach(() => vi.unstubAllEnvs())

  const deployed = (env: string, site?: string) => {
    vi.stubEnv('VERCEL_ENV', env)
    vi.stubEnv('VERCEL_PROJECT_PRODUCTION_URL', 'project.vercel.app')
    vi.stubEnv('VERCEL_BRANCH_URL', 'branch.vercel.app')
    vi.stubEnv('SITE_URL', site ?? '')
  }

  it('is SITE_URL in production, and what Vercel names otherwise', () => {
    deployed('production', 'https://example.com')
    expect(origin().href).toBe('https://example.com/')
    deployed('production')
    expect(origin().href).toBe('https://project.vercel.app/')
    deployed('preview', 'https://example.com')
    expect(origin().href).toBe('https://branch.vercel.app/')
  })

  it('fails with a message where SITE_URL is not an address', () => {
    for (const value of [
      'example.com',
      'ftp://example.com',
      'https://example.com/de',
      'not an address',
    ]) {
      deployed('production', value)
      expect(() => origin()).toThrow(/SITE_URL must be an address/)
    }
  })
})
