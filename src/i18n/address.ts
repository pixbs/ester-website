export const languages = ['en', 'de', 'zh'] as const

export type Language = (typeof languages)[number]

// Each language by its own name, the same in every language.
export const names: Record<Language, string> = {
  en: 'English',
  de: 'Deutsch',
  zh: '繁體中文',
}

// What a browser and a search engine call each language.
export const tags: Record<Language, string> = { en: 'en', de: 'de', zh: 'zh-Hant' }

// What a shared link calls each language, which Open Graph asks with a country.
export const openGraphLocales: Record<Language, string> = { en: 'en_GB', de: 'de_DE', zh: 'zh_TW' }

// The slug of the page at /.
export const HOME = 'home'

// The first language has no prefix, so an English address is the page's path alone.
const [unprefixed] = languages

export const hasLanguage = (value: string): value is Language =>
  (languages as readonly string[]).includes(value)

export function fromAddress(pathname: string): { language: Language; path: string } {
  const [, first = '', ...rest] = pathname.split('/')
  return hasLanguage(first) && first !== unprefixed
    ? { language: first, path: `/${rest.join('/')}` }
    : { language: unprefixed, path: pathname }
}

export function toAddress(language: Language, path: string): string {
  return language === unprefixed ? path : toRoute(language, path)
}

// A link written in the admin: one that starts with / stays in the language it is read in, unless it names a file,
// whose address has a dot and stands outside the languages.
export function toHref(language: Language, url: string): string {
  const [path, part] = url.split('#')
  if (!url.startsWith('/') || path.includes('.')) return url
  return toAddress(language, path) + (part === undefined ? '' : `#${part}`)
}

// Inside the app every language has its own segment: /en/imprint, /de/imprint.
export function toRoute(language: Language, path: string): string {
  return `/${language}${path === '/' ? '' : path}`
}

// The address named in SITE_URL, which must be a bare http or https address so that no link comes out wrong.
function named(value: string): URL {
  try {
    const url = new URL(value)
    if (/^https?:$/.test(url.protocol) && url.pathname === '/' && !url.search && !url.hash)
      return url
  } catch {}
  throw new Error(`SITE_URL must be an address like https://example.com, not "${value}".`)
}

// Where the site answers: SITE_URL in production, else as Vercel names the deployment, so that a shared link and the sitemap are absolute.
export function origin(): URL {
  const production = process.env.VERCEL_ENV === 'production'
  if (production && process.env.SITE_URL) return named(process.env.SITE_URL)
  const host = production
    ? process.env.VERCEL_PROJECT_PRODUCTION_URL
    : process.env.VERCEL_BRANCH_URL || process.env.VERCEL_URL
  return new URL(host ? `https://${host}` : `http://localhost:${process.env.PORT || 3000}`)
}
