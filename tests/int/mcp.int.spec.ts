import config from '@payload-config'
import { getAuthorizedMCP } from '@payloadcms/plugin-mcp/internal'
import { createPayloadRequest, getPayload, handleEndpoints, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest'

import { registry, version } from '@/consent/registry'
import { code, wordsOf } from '@/i18n/words'
import type { User } from '@/payload-types'

import { lexical } from '../fixtures/neutral'

// The one host a picture may come from by address, named before the config loads.
vi.hoisted(() => {
  process.env.MEDIA_URL_HOST = 'pictures.example.com'
})

let payload: Payload

const emails = ['mcp-admin@example.com', 'mcp-content@example.com']
const key = (name: string) => ({ Authorization: `users API-Key a-local-api-key-for-the-${name}` })
const admin = key('mcp-admin')
const content = key('mcp-content')
const slug = 'mcp-seite'
const every = 'mcp-every-language'
const rule = 'MCP, a rule only the admin holds.'
const exposed = ['forms', 'media', 'pages', 'site', 'words']

type Answer = {
  status: number
  error?: { message: string }
  result?: { content?: { text: string }[]; isError?: boolean; tools?: { name: string }[] }
}

const rest = (route: string, init?: RequestInit) =>
  handleEndpoints({ config, request: new Request(`http://localhost:3000/api${route}`, init) })

// One request to the MCP endpoint, as a client sends it.
const mcp = async (method: string, params: object, headers: object): Promise<Answer> => {
  const response = await rest('/mcp', {
    method: 'POST',
    headers: {
      Accept: 'application/json, text/event-stream',
      'Content-Type': 'application/json',
      ...headers,
    },
    body: JSON.stringify({ jsonrpc: '2.0', id: 1, method, params }),
  })
  return { status: response.status, ...(await response.json()) }
}
const call = (name: string, args: object, headers: object = content) =>
  mcp('tools/call', { name, arguments: args }, headers)
const said = (answer: Answer) => (answer.result?.content ?? []).map(({ text }) => text).join('\n')

const saveRule = (additionalInstructions: null | ReturnType<typeof lexical>) =>
  payload.update({
    collection: 'payload-llm-instructions',
    id: 'collection-pages',
    data: { additionalInstructions } as never,
    depth: 0,
    overrideAccess: true,
  })

const clear = async () => {
  await payload.delete({
    collection: 'pages',
    depth: 0,
    locale: 'en',
    overrideAccess: true,
    where: { slug: { in: [slug, every] } },
  })
  await payload.delete({
    collection: 'media',
    overrideAccess: true,
    where: { alt: { equals: 'MCP, a file' } },
  })
  await payload.delete({
    collection: 'users',
    overrideAccess: true,
    where: { email: { in: emails } },
  })
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await clear()
  const create = (email: string, role: User['role'], headers: { Authorization: string }) =>
    payload.create({
      collection: 'users',
      data: {
        email,
        password: 'a-local-password',
        role,
        apiKey: headers.Authorization.split(' ')[2],
      },
      depth: 0,
      draft: false,
      fallbackLocale: false,
      locale: 'en',
      overrideAccess: true,
    })
  // The admin first, since the first user of an empty database is always the admin.
  await create(emails[0], 'admin', admin)
  await create(emails[1], 'content', content)
  // A signed-in read makes the instructions' entry of each collection and global.
  await rest('/payload-llm-instructions?depth=0&limit=0', { headers: content })
})

afterAll(async () => {
  await saveRule(null)
  await clear()
})

describe('MCP', () => {
  it('gives Pages, Media, Forms, Site and Words alone, to the admin too, and no tool that deletes', async () => {
    for (const headers of [admin, content]) {
      const req = await createPayloadRequest({ payload, req: { headers: new Headers(headers) } })
      const { items } = await getAuthorizedMCP({ overrideAccess: false, req })
      const targets = items.flatMap((item) =>
        item.type === 'collectionTool'
          ? [item.collectionSlug]
          : item.type === 'globalTool'
            ? [item.globalSlug]
            : [],
      )
      expect([...new Set(targets)].sort()).toEqual(exposed)
      expect(items.filter((item) => item.configKey === 'delete')).toEqual([])

      const { result } = await mcp('tools/list', {}, headers)
      const tools = result?.tools?.map(({ name }) => name) ?? []
      expect(tools).toContain('updateDocument')
      expect(tools).not.toContain('deleteDocuments')
      expect(said(await call('getConfigInfo', {}, headers))).toBe(
        'Collections: pages, media, forms\nGlobals: site, words',
      )
    }

    // The admin may read every collection, so only the plugin's settings keep these closed.
    const closed = payload.config.collections
      .map((collection) => collection.slug)
      .filter((collection) => !exposed.includes(collection))
    expect(closed).toEqual(expect.arrayContaining(['users', 'senders', 'form-submissions']))
    for (const collection of closed) {
      const answer = await call('findDocuments', { slug: collection }, admin)
      expect(answer.result?.isError, collection).toBe(true)
      expect(said(answer), collection).toContain('is not enabled')
    }
    expect((await call('deleteDocuments', { slug: 'pages', id: 1 }, admin)).result).toBeUndefined()
  })

  it('serves no one without a key, and signs no one in over OAuth', async () => {
    const guest = await mcp('tools/list', {}, {})
    expect(guest.result).toBeUndefined()
    expect(guest.error).toBeDefined()
    expect((await mcp('tools/list', {}, key('no-one'))).status).toBe(401)

    // With OAuth on, a signed-out client is sent to sign in, and these addresses answer.
    expect((await rest('/mcp')).headers.has('WWW-Authenticate')).toBe(false)
    for (const route of [
      '/mcp/oauth-protected-resource',
      '/mcp/oauth/.well-known/openid-configuration',
    ])
      expect((await rest(route)).status, route).toBe(404)
    expect((await rest('/mcp/oauth/register', { method: 'POST', body: '{}' })).status).toBe(404)
  })

  it('publishes a German write in German alone, from Lexical JSON, and only with a description', async () => {
    const create = (more: object) =>
      call('createDocuments', {
        slug: 'pages',
        locale: 'de',
        documents: [
          {
            data: {
              title: 'Seite',
              slug,
              _status: 'published',
              sections: [{ blockType: 'text', body: lexical('Hallo.') }],
              ...more,
            },
          },
        ],
      })
    const bare = await create({})
    expect(bare.result?.isError).toBe(true)
    expect(said(bare)).toContain('description')
    const answer = await create({ description: 'Ein Satz.' })
    expect(answer.result?.isError, said(answer)).toBe(false)

    const {
      docs: [made],
    } = await payload.find({
      collection: 'pages',
      depth: 0,
      draft: true,
      fallbackLocale: false,
      locale: 'all',
      overrideAccess: true,
      where: { slug: { equals: slug } },
    })
    expect(made._status).toEqual({ de: 'published' })
    expect(JSON.stringify(made.sections)).toContain('Hallo.')

    // A draft in another language asks for no description.
    const draft = await call('updateDocument', {
      slug: 'pages',
      id: made.id,
      locale: 'en',
      draft: true,
      data: { title: 'Page' },
    })
    expect(draft.result?.isError, said(draft)).toBeFalsy()

    // English is published only with an English description, and the German one does not count for it.
    const publish = (data: object) =>
      call('updateDocument', {
        slug: 'pages',
        id: made.id,
        locale: 'en',
        data: { title: 'Page', _status: 'published', ...data },
      })
    expect((await publish({})).result?.isError).toBe(true)
    const english = await publish({ description: 'A sentence.' })
    expect(english.result?.isError, said(english)).toBeFalsy()
  })

  it('publishes no language at once without its description, and names the language that lacks one', async () => {
    const write = (locale: 'de' | 'zh', data: object) =>
      payload.update({
        collection: 'pages',
        where: { slug: { equals: every } },
        data,
        depth: 0,
        draft: true,
        fallbackLocale: false,
        locale,
        overrideAccess: true,
      })
    const made = await payload.create({
      collection: 'pages',
      data: { title: 'Every', slug: every, description: 'A sentence.' },
      depth: 0,
      draft: true,
      fallbackLocale: false,
      locale: 'en',
      overrideAccess: true,
    })
    await write('de', { title: 'Jede' })
    const needed = 'write the description with locale "de" first'
    await write('zh', { title: '每一', description: '一句話。' })

    // Every way to publish every language at once: the MCP's tool, and the REST API that the admin uses.
    const tool = (args: object) =>
      call('updateDocument', {
        slug: 'pages',
        id: made.id,
        data: { _status: 'published' },
        ...args,
      })
    const patch = (query: string) =>
      rest(`/pages/${made.id}?${query}`, {
        method: 'PATCH',
        headers: { ...content, 'Content-Type': 'application/json' },
        body: JSON.stringify({ _status: 'published' }),
      })
    for (const answer of [
      await tool({ locale: 'en', publishAllLocales: true }),
      await tool({ locale: 'all' }),
    ]) {
      expect(answer.result?.isError, said(answer)).toBe(true)
      expect(said(answer)).toContain(needed)
    }
    for (const response of [
      await patch('locale=en&publishAllLocales=true'),
      await patch('locale=all'),
    ]) {
      const text = await response.text()
      expect(response.status, text).toBe(400)
      expect(text).toContain(JSON.stringify(needed).slice(1, -1))
    }
    const published = await payload.findByID({
      collection: 'pages',
      id: made.id,
      depth: 0,
      draft: false,
      fallbackLocale: false,
      locale: 'all',
      overrideAccess: true,
    })
    expect(JSON.stringify(published._status)).not.toContain('published')

    // With the German description written, the same call publishes every language.
    await write('de', { description: 'Ein Satz.' })
    const answer = await tool({ locale: 'en', publishAllLocales: true })
    expect(answer.result?.isError, said(answer)).toBeFalsy()
    const after = await payload.findByID({
      collection: 'pages',
      id: made.id,
      depth: 0,
      draft: false,
      fallbackLocale: false,
      locale: 'all',
      overrideAccess: true,
    })
    expect(after.description).toMatchObject({ de: 'Ein Satz.', en: 'A sentence.' })
  })

  it('writes the menu of Site in German alone, and leaves the English menu and foot as they are', async () => {
    const english = {
      menu: [{ label: 'A part', url: '/#part' }],
      foot: [{ label: 'A page', url: '/a-page' }],
    }
    await payload.updateGlobal({
      slug: 'site',
      data: { name: 'A name', email: 'site@example.com', ...english },
      depth: 0,
      fallbackLocale: false,
      locale: 'en',
      overrideAccess: true,
    })
    // The name has no default, so each language holds its own.
    await payload.updateGlobal({
      slug: 'site',
      data: { name: 'Ein Name' },
      depth: 0,
      fallbackLocale: false,
      locale: 'de',
      overrideAccess: true,
    })

    const answer = await call('updateGlobal', {
      slug: 'site',
      locale: 'de',
      data: { menu: [{ label: 'Ein Teil', url: '/#teil' }] },
    })
    expect(answer.result?.isError, said(answer)).toBeFalsy()

    const read = (locale: 'de' | 'en') =>
      payload.findGlobal({
        slug: 'site',
        depth: 0,
        fallbackLocale: false,
        locale,
        overrideAccess: true,
        select: { menu: true, foot: true },
      })
    const strip = (rows?: null | { label: string; url: string }[]) =>
      rows?.map(({ label, url }) => ({ label, url })) ?? []
    const [en, de] = [await read('en'), await read('de')]
    expect({ menu: strip(en.menu), foot: strip(en.foot) }).toEqual(english)
    expect({ menu: strip(de.menu), foot: strip(de.foot) }).toEqual({
      menu: [{ label: 'Ein Teil', url: '/#teil' }],
      foot: [],
    })
  })

  it('writes a word of each group in German alone, and the question it changes is asked anew', async () => {
    const [{ id }] = registry
    const data = {
      menu: 'Menü!',
      form: { send: 'Abschicken!' },
      lost: { title: 'Weg!' },
      consent: { accept: 'Ja!' },
      cookies: { [id]: { title: 'Statistik!' } },
    }
    try {
      const answer = await call('updateGlobal', { slug: 'words', locale: 'de', data })
      expect(answer.result?.isError, said(answer)).toBeFalsy()
      const written = await payload.findGlobal({
        slug: 'words',
        depth: 0,
        fallbackLocale: false,
        locale: 'all',
        overrideAccess: true,
      })
      const [de, en] = [wordsOf(written, 'de'), wordsOf(written, 'en')]
      expect([de.dictionary.menu, de.dictionary.form.send, de.dictionary.lost.title]).toEqual([
        'Menü!',
        'Abschicken!',
        'Weg!',
      ])
      expect([de.dictionary.consent.accept, de.entries[0].title]).toEqual(['Ja!', 'Statistik!'])
      expect(en.dictionary).toEqual(code.en)
      expect(en.entries[0].title).toBe(registry[0].title.en)
      expect(en.version).not.toBe(version)
    } finally {
      await payload.updateGlobal({
        slug: 'words',
        data: {
          menu: null,
          form: { send: null },
          lost: { title: null },
          consent: { accept: null },
          cookies: { [id]: { title: null } },
        },
        depth: 0,
        fallbackLocale: false,
        locale: 'de',
        overrideAccess: true,
      })
    }
  })

  it('takes a file of 3 MB inline, and a larger one by address from the allowed host alone', async () => {
    const file = (megabytes: number) => ({
      source: 'base64',
      name: 'mcp.txt',
      mimeType: 'text/plain',
      data: Buffer.alloc(megabytes * 1_000_000, 'a').toString('base64'),
    })
    const create = (source: object) =>
      call('createDocuments', {
        slug: 'media',
        locale: 'en',
        documents: [{ data: { alt: 'MCP, a file' }, file: source }],
      })

    const inline = await create(file(3))
    expect(inline.result?.isError, said(inline)).toBe(false)
    expect((await create(file(4))).status).toBe(413)

    const elsewhere = await create({ source: 'externalURL', url: 'https://example.com/large.png' })
    expect(elsewhere.result?.isError).toBe(true)
    expect(said(elsewhere)).toContain('The provided file URL is not allowed.')
  })

  it('gives how to write, the lines of the collection and the saved rules with its schema, and the saved rules to no one signed out', async () => {
    await saveRule(lexical(rule))

    const schema = said(await call('getCollectionSchema', { slug: 'pages' }))
    expect(schema).toContain('How to write')
    expect(schema).toContain('is the first page, at /.')
    expect(schema).toContain(rule)

    const saved = await rest('/payload-llm-instructions/collection-pages?depth=0', {
      headers: content,
    })
    expect(JSON.stringify(await saved.json())).toContain(rule)
    for (const route of ['?depth=0', '/collection-pages?depth=0']) {
      const guest = await rest(`/payload-llm-instructions${route}`)
      expect(guest.status, route).toBe(403)
      expect(await guest.text(), route).not.toContain(rule)
    }
    const guest = await mcp(
      'tools/call',
      { name: 'getCollectionSchema', arguments: { slug: 'pages' } },
      {},
    )
    expect(JSON.stringify(guest)).not.toContain(rule)
    expect(guest.result).toBeUndefined()
  })
})
