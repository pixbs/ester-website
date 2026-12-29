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

// The first segments that belong to the app and not to a page, which no page may take as its slug and the proxy's
// matcher repeats, since Next.js reads it before any import.
export const system = ['api', 'admin', '_next', 'send']

// A link written in the admin stays in the language it is read in, unless it names a language, a file (a dot), the app or another host.
// A draft may have none yet.
export function toHref(language: Language, url: null | string | undefined): string {
  if (!url) return ''
  const [path, part] = url.split('#')
  const [route, query] = [path.split('?')[0], path.slice(path.split('?')[0].length)]
  if (!url.startsWith('/') || url.startsWith('//') || route.includes('.')) return url
  const hash = part === undefined ? '' : `#${part}`
  const [, first, ...rest] = route.split('/')
  if (system.includes(first)) return url
  if (!hasLanguage(first)) return toAddress(language, path) + hash
  return toAddress(first, `/${rest.join('/')}`) + query + hash
}

// Whether a link leads to another host, asked on the server, which alone knows where the site answers.
export function leavesSite(url: string): boolean {
  const here = origin()
  const { host, protocol } = URL.canParse(url, here) ? new URL(url, here) : here
  return /^https?:$/.test(protocol) && host !== here.host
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
