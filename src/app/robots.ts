import type { MetadataRoute } from 'next'

import { origin } from '@/i18n/address'

// The pages are for every crawler; the admin and the API are not.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/'] },
    sitemap: new URL('/sitemap.xml', origin()).href,
  }
}
