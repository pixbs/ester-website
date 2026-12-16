import config from '@payload-config'
import { getPayload, handleEndpoints, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import type { Page } from '@/payload-types'

let payload: Payload

const slugs = ['access-shown', 'access-draft']
const ours = { slug: { in: slugs } }
const trusted = { depth: 0, fallbackLocale: false, overrideAccess: true } as const

// Payload's public API, as anyone reaches it.
const rest = (route: string) =>
  handleEndpoints({ config, request: new Request(`http://localhost:3000/api${route}`) })

const clean = () =>
  payload.delete({ collection: 'pages', where: ours, locale: 'en', ...trusted }).then(() => {})

const make = (slug: string, status: Page['_status']) =>
  payload.create({
    collection: 'pages',
    data: { title: slug, slug, description: slug, _status: status } as Page,
    draft: status === 'draft',
    locale: 'en',
    ...trusted,
  })

beforeAll(async () => {
  payload = await getPayload({ config })
  await clean()
  await make(slugs[0], 'published')
  await make(slugs[1], 'draft')
})

afterAll(clean)

describe('who reads what', () => {
  it('the public API gives a guest no content', async () => {
    for (const route of ['/pages', '/media', '/forms', '/users', '/senders', '/form-submissions'])
      expect((await rest(`${route}?depth=0`)).status, route).toBe(403)
    expect((await rest('/globals/site?depth=0')).status).toBe(403)
  })

  it('the site reads what is published, in the languages it is published in', async () => {
    const read = async (locale: 'en' | 'de' | 'zh') => {
      const { docs } = await payload.find({
        collection: 'pages',
        context: { site: true },
        depth: 0,
        draft: false,
        fallbackLocale: false,
        locale,
        overrideAccess: false,
        where: ours,
      })
      return docs.map(({ slug }) => slug)
    }
    expect(await read('en')).toEqual(['access-shown'])
    expect(await read('de')).toEqual([])
    expect(await read('zh')).toEqual([])
  })
})
