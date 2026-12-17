import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload } from 'payload'
import { expect, it, vi } from 'vitest'

import { getSite } from '@/data/pages'

// Outside Next.js nothing is cached.
vi.mock('next/cache', () => ({
  revalidateTag: () => {},
  unstable_cache: (read: unknown) => read,
}))

it('shows the English name in a language that Site is not written in yet', async () => {
  const payload = await getPayload({ config })
  await payload.updateGlobal({
    slug: 'site',
    data: { name: 'A name', email: 'site@example.com' },
    depth: 0,
    fallbackLocale: false,
    locale: 'en',
    overrideAccess: true,
  })
  // The name has no default, so a language never written holds none.
  await payload.db.drizzle.execute(sql`delete from site_locales where _locale = 'zh'`)
  expect((await getSite('zh')).name).toBe('A name')
  expect((await getSite('en')).name).toBe('A name')
})
