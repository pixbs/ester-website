import type { Metadata } from 'next'
import { draftMode } from 'next/headers'
import { notFound } from 'next/navigation'
import { Suspense } from 'react'

import { getPage, getSite, getSlugs } from '@/data/pages'
import { Footer } from '@/ds/templates/Footer'
import { Header } from '@/ds/templates/Header'
import { Lost } from '@/ds/templates/Lost'
import { firstPictured, Section } from '@/ds/templates/Section'
import { Title } from '@/ds/templates/Title'
import { hasLanguage, HOME, type Language, languages, tags, toAddress } from '@/i18n/address'
import { getDictionary } from '@/i18n/dictionaries'

const pathOf = (slug: string) => (slug === HOME ? '/' : `/${slug}`)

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
    const [{ lost }, { name }] = await Promise.all([getDictionary(language), getSite(language)])
    return { title: `${lost.title} · ${name}`, robots: { index: false } }
  }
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
  if (!shown) return <Gone lang={lang} />
  const { language, page, slug } = shown
  const [t, site] = await Promise.all([getDictionary(language), getSite(language)])
  const title = page?.title ?? site.name
  const lead = firstPictured(page?.sections ?? [])
  const sections = (page?.sections ?? []).map((section, at) => (
    <Section
      first={at === lead}
      key={section.id}
      language={language}
      links={site.links}
      section={section}
      title={title}
      words={t}
    />
  ))
  const [first] = page?.sections ?? []
  const hero = first?.blockType === 'hero'

  return (
    <>
      <Header language={language} menu={site.menu} name={site.name} slug={slug} words={t} />
      <main
        id="content"
        tabIndex={-1}
        lang={page && page.language !== language ? tags[page.language] : undefined}
      >
        {!hero && first?.blockType !== 'title' && <Title heading={title} />}
        {!page && (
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
  const [{ lost }, { mascot, name }] = await Promise.all([
    getDictionary(language),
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
        words={lost}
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
