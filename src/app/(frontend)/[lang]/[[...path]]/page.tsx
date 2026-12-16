import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { getPage, getSite, getSlugs } from '@/data/pages'
import { Form } from '@/ds/sections/Form'
import { Text } from '@/ds/sections/Text'
import { hasLanguage, HOME, type Language, languages, names, tags, toAddress } from '@/i18n/address'
import { getDictionary } from '@/i18n/dictionaries'

// Every page is static: it is made once, and again after a change in the admin.
export const dynamic = 'force-static'

const pathOf = (slug: string) => (slug === HOME ? '/' : `/${slug}`)

export async function generateStaticParams() {
  const slugs = await Promise.all(languages.map(getSlugs))
  return languages.flatMap((lang, at) =>
    slugs[at].map((slug) => ({ lang, path: slug === HOME ? [] : [slug] })),
  )
}

// What an address shows: the page, or at / the placeholder while there is none.
async function show(lang: string, path: string[] = []) {
  // The first page has one address, which is /.
  if (!hasLanguage(lang) || path.length > 1 || path[0] === HOME) return null
  const slug = path[0] ?? HOME
  const page = await getPage(lang, slug)
  return page || slug === HOME ? { language: lang, page, slug } : null
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/[[...path]]'>): Promise<Metadata> {
  const { lang, path } = await params
  const shown = await show(lang, path)
  if (!shown) return { robots: { index: false } }
  const { language, page, slug } = shown
  const { name } = await getSite(language)
  const written: Language[] = page?.written ?? [...languages]
  const address = (one: Language) => toAddress(one, pathOf(slug))
  const title = page && slug !== HOME ? `${page.title} · ${name}` : name
  const description = page?.description ?? undefined
  const share = typeof page?.image === 'object' ? page.image?.variants?.share : null
  return {
    title,
    description,
    alternates: {
      canonical: address(page?.language ?? language),
      languages: {
        ...Object.fromEntries(written.map((one) => [tags[one], address(one)])),
        'x-default': address(written[0]),
      },
    },
    openGraph: {
      type: 'website',
      siteName: name,
      title,
      description,
      url: address(language),
      images: share?.url ? [share.url] : undefined,
    },
  }
}

export default async function Page({ params }: PageProps<'/[lang]/[[...path]]'>) {
  const { lang, path } = await params
  const shown = await show(lang, path)
  if (!shown) notFound()
  const { language, page, slug } = shown
  const [t, site] = await Promise.all([getDictionary(language), getSite(language)])

  return (
    <div className="page">
      <header className="bar">
        <a href={toAddress(language, '/')}>{site.name}</a>
        <nav aria-label={t.languages} className="bar">
          {languages.map((one) => (
            <a
              aria-current={one === language ? 'true' : undefined}
              href={toAddress(one, pathOf(slug))}
              hrefLang={tags[one]}
              key={one}
              lang={tags[one]}
            >
              {names[one]}
            </a>
          ))}
        </nav>
      </header>
      <main lang={page && page.language !== language ? tags[page.language] : undefined}>
        <h1 className="title">{page?.title ?? site.name}</h1>
        {!page && <p className="lead">{t.soon}</p>}
        {page?.sections?.map((section) =>
          section.blockType === 'text' ? (
            <Text key={section.id} language={language} section={section} />
          ) : (
            <Form key={section.id} language={language} section={section} words={t.form} />
          ),
        )}
      </main>
      {site.links.length > 0 && (
        <footer>
          <nav aria-label={t.links} className="bar">
            {site.links.map(({ id, label, url }) => (
              <a href={url} key={id}>
                {label}
              </a>
            ))}
          </nav>
        </footer>
      )}
    </div>
  )
}
