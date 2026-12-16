import { HOME, type Language, origin, tags, toAddress } from '@/i18n/address'

type Thing = { [key: string]: Thing | Thing[] | number | string | string[] | null | undefined }

// What is empty in the admin is left out, not said empty.
const filled = (thing: Thing): Thing =>
  Object.fromEntries(
    Object.entries(thing).filter(
      ([, value]) => value != null && value !== '' && !(Array.isArray(value) && !value.length),
    ),
  )

// What search engines read of a page: the site on every page; the person on the first page and the way back elsewhere
// once the admin names the site, since neither stands without a name.
export function structuredData(props: {
  language: Language
  slug: string
  title: string
  page?: null | { description?: null | string; updatedAt?: null | string }
  site: {
    name: string
    jobTitle?: null | string
    knowsLanguage: string[]
    links: { url: string }[]
  }
}): Thing {
  const { language, slug, title, page: shown, site } = props
  const absolute = (path: string) => new URL(toAddress(language, path), origin()).href
  const home = absolute('/')
  const website = filled({
    '@type': 'WebSite',
    '@id': `${home}#website`,
    name: site.name,
    url: home,
  })
  const page =
    slug === HOME
      ? filled({
          '@type': 'ProfilePage',
          url: home,
          inLanguage: tags[language],
          description: shown?.description,
          dateModified: shown?.updatedAt,
          isPartOf: { '@id': website['@id'] as string },
          mainEntity: site.name
            ? filled({
                '@type': 'Person',
                name: site.name,
                jobTitle: site.jobTitle,
                knowsLanguage: site.knowsLanguage,
                // A profile is a web address; a form or a phone number is not one.
                sameAs: site.links.map(({ url }) => url).filter((url) => /^https?:\/\//i.test(url)),
                url: home,
              })
            : undefined,
        })
      : site.name && {
          '@type': 'BreadcrumbList',
          itemListElement: [
            filled({ '@type': 'ListItem', position: 1, name: site.name, item: home }),
            filled({ '@type': 'ListItem', position: 2, name: title, item: absolute(`/${slug}`) }),
          ],
        }
  return { '@context': 'https://schema.org', '@graph': page ? [website, page] : [website] }
}

// Text from the admin may hold </script>, which must not end the script it stands in.
export const asScript = (thing: Thing) => JSON.stringify(thing).replace(/</g, '\\u003c')
