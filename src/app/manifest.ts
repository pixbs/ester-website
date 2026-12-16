import type { MetadataRoute } from 'next'

import { getSite } from '@/data/pages'
import { ground, theme } from '@/ds/atoms/browser'
import { languages } from '@/i18n/address'

// What a device shows of the site on its home screen, under the name that Site holds.
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const { name } = await getSite(languages[0])
  return {
    name,
    start_url: '/',
    theme_color: theme,
    background_color: ground,
    icons: [
      { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
      // Drawn smaller, for a device that cuts its own shape out of it.
      { src: '/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
