import 'server-only'

import config from '@payload-config'
import { revalidateTag, unstable_cache } from 'next/cache'
import { draftMode, headers } from 'next/headers'
import { getPayload, type Payload, type User } from 'payload'
import { cache } from 'react'

import type { Upload } from '@/ds/molecules/Picture'
import type { Media } from '@/payload-types'
import { HOME, type Language, languages } from '@/i18n/address'
import { wordsOf } from '@/i18n/words'

// One tag covers every page, because each one shows what Site holds.
const TAG = 'pages'

// A cache outlives a build, so what it holds is kept apart by the build that wrote it.
const key = ['pages', process.env.BUILD ?? '']

// The access rules answer the site's own code, which reads what is published.
const site = {
  context: { site: true },
  draft: false,
  fallbackLocale: false,
  overrideAccess: false,
} as const

// Someone signed in reads the latest draft, with their own access.
const drafts = (user: User) =>
  ({ draft: true, fallbackLocale: false, overrideAccess: false, user }) as const

type Reader = ReturnType<typeof drafts> | typeof site

async function read(language: Language, slug: string, reader: Reader) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'pages',
    depth: 1,
    limit: 1,
    locale: language,
    pagination: false,
    // A draft has no title in a language it is not written in yet.
    where: { slug: { equals: slug }, title: { exists: true } },
    ...reader,
  })
  return docs[0] ?? null
}

// A page in a language, or in English where it is not written in that language yet; null where there is none.
async function page(language: Language, slug: string, reader: Reader) {
  const all = await Promise.all(languages.map((one) => read(one, slug, reader)))
  const own = all[languages.indexOf(language)]
  const found = own ?? all[0]
  return (
    found && {
      ...found,
      language: own ? language : languages[0],
      // The languages it is written in, which are the addresses a search engine is told of.
      written: languages.filter((_, at) => all[at]),
    }
  )
}

// What a guest sees at an address; null where nothing is published.
export const getPublished = unstable_cache(
  (language: Language, slug: string) => page(language, slug, site),
  key,
  { tags: [TAG] },
)

// Who sends the request, by the admin's cookie or an API key; null for a guest.
export const getUser = cache(async () => {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: await headers() })
  return user
})

// Draft mode, which only the preview route turns on, shows the latest drafts to someone signed in; a guest, and
// every page made ahead, gets what is published without a cookie or a header being read.
export const getEditor = cache(async () => ((await draftMode()).isEnabled ? getUser() : null))

export async function getPage(language: Language, slug: string) {
  const user = await getEditor()
  return user ? page(language, slug, drafts(user)) : getPublished(language, slug)
}

// The mascot is drawn in the browser, so of its pictures only what that needs leaves the server.
const drawn = (upload: Upload) =>
  upload && typeof upload === 'object'
    ? { alt: upload.alt, height: upload.height, url: upload.url, width: upload.width }
    : null

// A shared link asks for one size, so only a picture with that cut is offered.
export const forSharing = (upload: null | number | Media | undefined) => {
  if (!upload || typeof upload !== 'object') return null
  const cut = upload.variants?.share
  return cut?.url && cut.width && cut.height
    ? { alt: upload.alt ?? undefined, height: cut.height, url: cut.url, width: cut.width }
    : null
}

// A page not written in a language is shown in English there, so the privacy page is read as English is, and one
// that is not published leads nowhere.
async function getPrivacy(payload: Payload) {
  const { privacy } = await payload.findGlobal({
    slug: 'site',
    depth: 1,
    locale: languages[0],
    select: { privacy: true },
    populate: { pages: { slug: true } },
    ...site,
  })
  if (typeof privacy !== 'object' || !privacy) return null
  return privacy.slug === HOME ? '/' : `/${privacy.slug}`
}

// A language not yet written in Site shows the English name, as a page not written in it shows the English page.
async function getName(payload: Payload, language: Language, own?: null | string) {
  if (own || language === languages[0]) return own ?? ''
  const { name } = await payload.findGlobal({
    slug: 'site',
    depth: 0,
    locale: languages[0],
    select: { name: true },
    ...site,
  })
  return name ?? ''
}

export const getSite = unstable_cache(
  async (language: Language) => {
    const payload = await getPayload({ config })
    const { name, jobTitle, knowsLanguage, links, menu, foot, share, mascot } =
      await payload.findGlobal({
        slug: 'site',
        depth: 1,
        locale: language,
        select: {
          name: true,
          jobTitle: true,
          knowsLanguage: true,
          links: true,
          menu: true,
          foot: true,
          share: true,
          mascot: true,
        },
        ...site,
      })
    return {
      // Empty until it is written in the admin.
      name: await getName(payload, language, name),
      jobTitle,
      knowsLanguage: knowsLanguage ?? [],
      links: links ?? [],
      menu: menu ?? [],
      foot: foot ?? [],
      privacy: await getPrivacy(payload),
      share: forSharing(share),
      mascot: {
        figure: drawn(mascot?.figure),
        crumb: drawn(mascot?.crumb),
        clouds: drawn(mascot?.clouds),
      },
    }
  },
  [...key, 'site'],
  { tags: [TAG] },
)

// Every language at once, since the version of the cookie question is made from all of them.
const getWords = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({ slug: 'words', depth: 0, locale: 'all', ...site })
  },
  [...key, 'words'],
  { tags: [TAG] },
)

export const getSpoken = async (language: Language) => wordsOf(await getWords(), language)

// Only what is published in that language: the sitemap names no more.
export async function getWrittenSlugs(language: Language) {
  const payload = await getPayload({ config })
  const { docs } = await payload.find({
    collection: 'pages',
    depth: 0,
    locale: language,
    pagination: false,
    select: { slug: true },
    ...site,
  })
  return docs.map(({ slug }) => slug)
}

// The addresses that must answer: / in every language, with the placeholder until there is a page.
export async function getSlugs(language: Language) {
  const written = await getWrittenSlugs(language)
  return [HOME, ...written.filter((slug) => slug !== HOME)]
}

// No page outlives a change.
export function revalidatePages(): void {
  revalidateTag(TAG, { expire: 0 })
}
