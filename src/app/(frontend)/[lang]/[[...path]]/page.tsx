import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { forSharing, getPage, getSite, getSlugs, getSpoken } from '@/data/pages'
import { Footer } from '@/ds/templates/Footer'
import { Header } from '@/ds/templates/Header'
import { Lost } from '@/ds/templates/Lost'
import { firstPictured, Section } from '@/ds/templates/Section'
import { Title } from '@/ds/templates/Title'
import {
  hasLanguage,
  HOME,
  type Language,
  languages,
  openGraphLocales,
  tags,
  toAddress,
  toHref,
} from '@/i18n/address'

import { asScript, structuredData } from './structured'

const pathOf = (slug: string) => (slug === HOME ? '/' : `/${slug}`)

// A title in a tab and a search result, followed by the name of the site once the admin holds one.
const named = (title: string, name: string) =>
  name && title !== name ? `${title} · ${name}` : title

// Pages are static and made at each request in draft mode alone, so no `dynamic` is set: force-static would hide who
// is signed in, and even naming 'auto' makes every page dynamic.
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
  if (!shown) {
    const language = hasLanguage(lang) ? lang : languages[0]
    const [{ dictionary }, { name }] = await Promise.all([getSpoken(language), getSite(language)])
    return { title: named(dictionary.lost.title, name), robots: { index: false } }
  }
  const { language, page, slug } = shown
  // A page not written in this language shows the English one, which is also the one to share.
  const shownIn = page?.language ?? language
  const [{ name, share }, { dictionary }] = await Promise.all([
    getSite(shownIn),
    getSpoken(shownIn),
  ])
  const written: Language[] = page?.written ?? [...languages]
  const address = (one: Language) => toAddress(one, pathOf(slug))
  const title = page?.searchTitle || (page ? named(page.title, name) : name || dictionary.soon)
  const description = page?.description ?? undefined
  const picture = forSharing(page?.image) ?? share
  return {
    title,
    description,
    alternates: {
      canonical: address(shownIn),
      languages: {
        ...Object.fromEntries(written.map((one) => [tags[one], address(one)])),
        'x-default': address(written[0]),
      },
    },
    openGraph: {
      type: 'website',
      siteName: name || undefined,
      title,
      description,
      url: address(shownIn),
      locale: openGraphLocales[shownIn],
      alternateLocale: written.filter((one) => one !== shownIn).map((one) => openGraphLocales[one]),
      images: picture ? [picture] : undefined,
    },
    twitter: { card: 'summary_large_image' },
  }
}

export default async function Page({ params }: PageProps<'/[lang]/[[...path]]'>) {
  const { lang, path } = await params
  const shown = await show(lang, path)
  if (!shown) return <Gone lang={lang} />
  const { language, page, slug } = shown
  const [{ dictionary: t }, site] = await Promise.all([getSpoken(language), getSite(language)])
  // Before the first page, the name of the site is its heading; before the name too, the words that say it is coming.
  const title = page?.title ?? (site.name || t.soon)
  const lead = firstPictured(page?.sections ?? [])
  const sections = (page?.sections ?? []).map((section, at) => (
    <Section
      first={at === lead}
      key={section.id}
      language={language}
      links={site.links}
      privacy={site.privacy}
      section={section}
      title={title}
      words={t}
    />
  ))
  const [first] = page?.sections ?? []
  const hero = first?.blockType === 'hero'

  // A page not written in this language is described as the English page it shows.
  const shownIn = page?.language ?? language
  const data = structuredData({
    language: shownIn,
    slug,
    title,
    page,
    site: shownIn === language ? site : await getSite(shownIn),
  })

  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: asScript(data) }} type="application/ld+json" />
      {/* The header runs in the browser, so it gets only its own words, and its links ready made. */}
      <Header
        language={language}
        menu={site.menu.map((item) => ({ ...item, url: toHref(language, item.url) }))}
        name={site.name}
        slug={slug}
        words={{ languages: t.languages, main: t.main, menu: t.menu, skip: t.skip }}
      />
      <main
        id="content"
        tabIndex={-1}
        lang={page && page.language !== language ? tags[page.language] : undefined}
      >
        {!hero && first?.blockType !== 'title' && <Title heading={title} />}
        {!page && site.name && (
          <section className="block" data-pad>
            <p className="lead">{t.soon}</p>
          </section>
        )}
        {/* The first screen stays in place while the block after it, and that one alone, slides over it. */}
        {hero && <div>{sections.slice(0, 2)}</div>}
        {hero ? sections.slice(2) : sections}
      </main>
      <Footer language={language} links={site.foot} name={site.name} words={t} />
    </>
  )
}

// Next.js draws a not-found file only in the browser, so the page draws it, and a 404 thrown where the browser never renders sets the status.
async function Gone({ lang }: { lang: string }) {
  // A page made at each request, in draft mode or in development, sends its status before the boundary below fails.
  if (process.env.NODE_ENV === 'development' || (await draftMode()).isEnabled) notFound()
  const language = hasLanguage(lang) ? lang : languages[0]
  const [{ dictionary }, { mascot, name }] = await Promise.all([
    getSpoken(language),
    getSite(language),
  ])
  return (
    <>
      <Lost
        clouds={mascot.clouds}
        crumb={mascot.crumb}
        figure={mascot.figure}
        home={toAddress(language, '/')}
        name={name}
        words={dictionary.lost}
      />
      <noscript>
        <Suspense>
          <Missing />
        </Suspense>
      </noscript>
    </>
  )
}

function Missing(): never {
  notFound()
}
