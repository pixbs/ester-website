import type { MetadataRoute } from 'next'

import { getSite } from '@/data/pages'
import { ground, theme } from '@/ds/atoms/browser'
import { languages } from '@/i18n/address'

// It names no first page, so a home screen opens the page, and the language, it was made from.
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { name } = await getSite(languages[0])
  return {
    // Without a name, a device takes the title of the page.
    name: name || undefined,
    theme_color: theme,
    background_color: ground,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      // Drawn smaller, because a device cuts its own shape out of it.
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
