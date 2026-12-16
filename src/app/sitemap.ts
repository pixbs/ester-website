import type { MetadataRoute } from 'next'

import { getWrittenSlugs } from '@/data/pages'
import { HOME, type Language, languages, origin, tags, toAddress } from '@/i18n/address'

// Made at each request, so a page published after the build is in it.
export const dynamic = 'force-dynamic'

// Every page in each language it is written in, with its counterparts.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const written = await Promise.all(languages.map(getWrittenSlugs))
  // Until the first page is written, / shows the placeholder in every language, as its links say.
  const slugs = written.some((all) => all.includes(HOME))
    ? written
    : written.map((all) => [HOME, ...all])
  const url = (language: Language, slug: string) =>
    new URL(toAddress(language, slug === HOME ? '/' : `/${slug}`), origin()).href
  return languages.flatMap((language, at) =>
    slugs[at].map((slug) => ({
      url: url(language, slug),
      alternates: {
        languages: Object.fromEntries(
          languages
            .filter((_, other) => slugs[other].includes(slug))
            .map((one) => [tags[one], url(one, slug)]),
        ),
      },
    })),
  )
}
