import config from '@payload-config'
import { type Field, getPayload, type Payload } from 'payload'
import { randomBytes } from 'node:crypto'
import { crc32, deflateSync } from 'node:zlib'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import { blocksIn } from '@/mcp'

import { content, type Language, languages } from '../fixtures/content'
import { agent, agentKey, fill } from '../fixtures/neutral'

let payload: Payload
let mcp: ReturnType<typeof agent>

type Doc = Record<string, unknown>

// What the site reads: the published state of a language, as its own code reads it.
const site = {
  depth: 0,
  draft: false,
  fallbackLocale: false,
  overrideAccess: false,
  context: { site: true },
} as const
const shown = async (locale: Language) => ({
  pages: (await payload.find({ collection: 'pages', locale, pagination: false, ...site }))
    .docs as unknown as Doc[],
  media: (await payload.find({ collection: 'media', locale, pagination: false, ...site }))
    .docs as unknown as Doc[],
  site: (await payload.findGlobal({ slug: 'site', locale, ...site })) as unknown as Doc,
})

// The fields an agent may write: not the ones Payload keeps itself.
type Holder = { fields?: Field[]; flattenedFields?: Field[] }
const inner = (holder: Holder) => holder.flattenedFields ?? holder.fields ?? []
const writable = (field: Field): field is Field & { name: string } =>
  'name' in field &&
  !['id', 'createdAt', 'updatedAt'].includes(field.name) &&
  !(field.admin as { readOnly?: boolean } | undefined)?.readOnly &&
  (field.admin as { disabled?: unknown } | undefined)?.disabled !== true

const filled = (value: unknown) =>
  value !== null &&
  value !== undefined &&
  value !== '' &&
  value !== false &&
  !(Array.isArray(value) && value.length === 0)

// The path of each field that no value of the given ones fills; blocks are counted on their own.
const unreached = (fields: Field[], values: Doc[], path = ''): string[] =>
  fields.filter(writable).flatMap((field) => {
    if (field.type === 'blocks') return []
    const here = values.map((value) => value?.[field.name]).filter(filled)
    const name = `${path}${field.name}`
    if (!here.length) return [name]
    if (field.type === 'group') return unreached(inner(field as Holder), here as Doc[], `${name}.`)
    if (field.type === 'array')
      return unreached(inner(field as Holder), here.flat() as Doc[], `${name}.`)
    return []
  })

// Every block in what is given, also within rich text, as its fields with blockType.
const blocksOf = (value: unknown, found: Doc[] = []): Doc[] => {
  if (Array.isArray(value)) value.forEach((one) => blocksOf(one, found))
  else if (value && typeof value === 'object') {
    const object = value as Doc
    if (typeof object.blockType === 'string') found.push(object)
    if (object.type === 'block' && object.fields) found.push(object.fields as Doc)
    Object.values(object).forEach((one) => blocksOf(one, found))
  }
  return found
}

// A picture of noise, which no format makes small, as a PNG whose rows are stored as they are.
const noise = (width: number, height: number) => {
  const chunk = (type: string, data: Buffer) => {
    const body = Buffer.concat([Buffer.from(type), data])
    const size = Buffer.alloc(4)
    size.writeUInt32BE(data.length)
    const sum = Buffer.alloc(4)
    sum.writeUInt32BE(crc32(body))
    return Buffer.concat([size, body, sum])
  }
  const head = Buffer.alloc(13)
  head.writeUInt32BE(width, 0)
  head.writeUInt32BE(height, 4)
  head.set([8, 2, 0, 0, 0], 8)
  const rows = Array.from({ length: height }, () =>
    Buffer.concat([Buffer.from([0]), randomBytes(width * 3)]),
  )
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', head),
    chunk('IDAT', deflateSync(Buffer.concat(rows), { level: 0 })),
    chunk('IEND', Buffer.alloc(0)),
  ])
}

beforeAll(async () => {
  payload = await getPayload({ config })
  await fill(payload)
  mcp = agent(payload)
}, 120_000)

afterAll(async () => {
  const everything = { where: { id: { exists: true } }, depth: 0, overrideAccess: true } as const
  await payload.delete({ collection: 'pages', locale: 'en', ...everything })
  await payload.delete({ collection: 'media', locale: 'en', ...everything })
  await payload.delete({ collection: 'forms', locale: 'en', ...everything })
  // The next file meets Site with no lists and no pictures, as on an empty database.
  for (const locale of languages)
    await payload.updateGlobal({
      slug: 'site',
      locale,
      data: {
        links: [],
        menu: [],
        foot: [],
        privacy: null,
        share: null,
        mascot: { figure: null, crumb: null, clouds: null },
      },
      depth: 0,
      overrideAccess: true,
    })
})

describe('An agent with a content user’s key, over the MCP alone', () => {
  it('fills every block and every field of pages, media and Site, in each language', async () => {
    const pages = payload.collections.pages.config
    const blocks = blocksIn(pages.flattenedFields as Field[])
    for (const locale of languages) {
      const now = await shown(locale)
      const instances = blocksOf(now.pages.map((page) => page.sections))
      const missing = [
        ...[...blocks].flatMap(([slug, block]) => {
          const of = instances.filter(({ blockType }) => blockType === slug)
          return of.length ? unreached(inner(block as Holder), of, `${slug}.`) : [slug]
        }),
        ...unreached(pages.flattenedFields as Field[], now.pages, 'pages.'),
        ...unreached(
          payload.collections.media.config.flattenedFields as Field[],
          now.media,
          'media.',
        ),
        ...unreached(
          payload.config.globals.find(({ slug }) => slug === 'site')!.flattenedFields as Field[],
          [now.site],
          'site.',
        ),
      ]
      expect(missing, locale).toEqual([])
    }
  })

  it('shows each language what was written in it, the words of a form included', async () => {
    for (const locale of languages) {
      const now = await shown(locale)
      const words = new Set(blocksOf(now.pages).flatMap((block) => [block.heading, block.title]))
      for (const heading of Object.values(content[locale].headings))
        expect(words, locale).toContain(heading)
      if (locale !== 'en')
        for (const heading of Object.values(content.en.headings))
          expect(words, locale).not.toContain(heading)
      expect(now.site.name).toBe(content[locale].name)
      expect(now.media.map((one) => one.alt)).not.toContain(null)

      const { docs: forms } = await payload.find({ collection: 'forms', locale, ...site })
      const labels = forms.flatMap((form) =>
        (form.fields ?? []).flatMap((row) => [
          row.label,
          ...('options' in row ? (row.options ?? []).map((o) => o.label) : []),
        ]),
      )
      expect(labels, locale).toEqual(
        expect.arrayContaining([
          ...Object.values(content[locale].labels),
          ...content[locale].options,
        ]),
      )
      expect(labels, locale).not.toContain(null)
      // Every field the form builder offers here is in a form.
      const offered = blocksIn(payload.collections.forms.config.flattenedFields as Field[])
      expect(
        new Set(forms.flatMap((form) => (form.fields ?? []).map((row) => row.blockType))),
      ).toEqual(new Set(offered.keys()))
    }
  })

  it('keeps the rows of a form in every language, and refuses other rows outside English', async () => {
    const { docs } = await payload.find({
      collection: 'forms',
      locale: 'en',
      where: { title: { equals: content.en.contact } },
      ...site,
    })
    const [form] = docs
    const answer = await mcp.call('updateDocument', {
      slug: 'forms',
      id: form.id,
      locale: 'de',
      data: { fields: [{ blockType: 'email', name: 'email', label: 'E-Mail' }] },
    })
    expect(answer.result?.isError).toBe(true)
    expect(mcp.said(answer)).toContain('Add, remove or reorder fields in English')
    // Words alone, as the rules ask: what every language shares stays as it was.
    await mcp.update('forms', form.id, 'de', {
      fields: ['email', 'message'].map((name) => ({
        blockType: name === 'email' ? 'email' : 'textarea',
        name,
        label: content.de.labels[name as 'email'],
      })),
    })
    const twice = await mcp.call('updateDocument', {
      slug: 'forms',
      id: form.id,
      locale: 'en',
      data: {
        fields: [
          { blockType: 'email', name: 'email' },
          { blockType: 'email', name: 'email' },
        ],
      },
    })
    expect(mcp.said(twice)).toContain('a name of its own')
    const after = await payload.findByID({
      collection: 'forms',
      id: form.id,
      locale: 'all',
      ...site,
      depth: 0,
    })
    expect(after.fields?.map((row) => row.required)).toEqual([true, true])
    expect(after.fields?.map((row) => row.label)).toEqual(
      ['email', 'message'].map((name) =>
        Object.fromEntries(
          languages.map((locale) => [locale, content[locale].labels[name as 'email' | 'message']]),
        ),
      ),
    )
  })

  it('saves a draft unseen, takes a language back off the site, and brings an earlier state back', async () => {
    const id = await mcp.create('pages', 'en', {
      title: 'Back',
      slug: 'back',
      description: 'Back.',
      _status: 'published',
    })
    await mcp.update('pages', id, 'de', {
      title: 'Zurück',
      description: 'Zurück.',
      _status: 'published',
    })
    const titles = async (locale: Language) =>
      (
        await payload.find({
          collection: 'pages',
          locale,
          where: { slug: { equals: 'back' } },
          ...site,
        })
      ).docs.map((page) => page.title)

    await mcp.update('pages', id, 'en', { title: 'A draft' }, { draft: true })
    expect(await titles('en')).toEqual(['Back'])

    await mcp.update('pages', id, 'de', { _status: 'draft' })
    expect(await titles('de')).toEqual([])
    expect(await titles('en')).toEqual(['Back'])

    const versions = await mcp.read<{
      docs: { id: number; version: { _status: Record<string, string> } }[]
    }>('findVersions', {
      slug: 'pages',
      where: { parent: { equals: id } },
      sort: '-createdAt',
      depth: 0,
      locale: 'all',
    })
    // The newest version that held both languages published.
    const both = versions.docs.find(
      ({ version }) => version._status.en === 'published' && version._status.de === 'published',
    )
    expect(both).toBeDefined()
    await mcp.must('restoreVersion', { slug: 'pages', id: both!.id })
    expect(await titles('de')).toEqual(['Zurück'])
    expect(await titles('en')).toEqual(['Back'])
  })

  it('takes an original photograph of many megabytes the way the rules give, with its focal point', async () => {
    // Noise, which no format makes small: about 12 MB.
    const photo = noise(2000, 2000)
    expect(photo.length).toBeGreaterThan(10_000_000)

    const answer = await mcp.must('getUploadInstructions', {
      slug: 'media',
      filename: 'photo.png',
      filesize: photo.length,
      mimeType: 'image/png',
    })
    expect(mcp.said(answer)).toContain(
      "Send the bytes with an HTTP PUT, with the headers above, to this site's own address",
    )
    const { instructions } = answer.result!.structuredContent as {
      instructions: { file: Doc; request: { url: string; headers: Record<string, string> } }
    }
    const sent = await mcp.post(instructions.request.url.replace(/^\/api/, ''), {
      method: 'PUT',
      headers: instructions.request.headers,
      body: photo,
    })
    expect(sent.status).toBe(204)

    const id = await mcp.create(
      'media',
      'en',
      { alt: 'Noise', focalX: 20, focalY: 80 },
      {
        file: { source: 'uploadReference', file: instructions.file },
      },
    )
    const made = await payload.findByID({ collection: 'media', id, ...site })
    expect(made).toMatchObject({
      width: 2000,
      height: 2000,
      focalX: 20,
      focalY: 80,
      filesize: photo.length,
    })
  })

  it('reads on each block of the schema what it is for, and how to begin when it connects', async () => {
    const answer = await mcp.must('getCollectionSchema', { slug: 'pages' })
    const described = new Map<unknown, unknown>()
    const walk = (node: unknown): void => {
      if (!node || typeof node !== 'object') return
      const object = node as {
        description?: string
        properties?: { blockType?: { const?: string } }
      }
      if (object.properties?.blockType?.const)
        described.set(object.properties.blockType.const, object.description)
      Object.values(object).forEach(walk)
    }
    walk((answer.result!.structuredContent as { schema: unknown }).schema)
    for (const [slug, block] of blocksIn(
      payload.collections.pages.config.flattenedFields as Field[],
    )) {
      expect(block.custom?.forAgents, slug).toBeTruthy()
      expect(described.get(slug), slug).toBe(block.custom?.forAgents)
    }
    expect(mcp.said(answer)).toContain(JSON.stringify(described.get('hero')))

    const response = await mcp.post('/mcp', {
      method: 'POST',
      headers: {
        Accept: 'application/json, text/event-stream',
        'Content-Type': 'application/json',
        Authorization: `users API-Key ${agentKey}`,
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {
          protocolVersion: '2025-06-18',
          capabilities: {},
          clientInfo: { name: 'test', version: '1' },
        },
      }),
    })
    expect((await response.json()).result.instructions).toContain(
      'getCollectionSchema of media, forms and pages',
    )
  })
})
