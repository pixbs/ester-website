import '@/ds/index.css'

import type { Metadata, Viewport } from 'next'
import { Instrument_Sans } from 'next/font/google'

import { Consent } from '@/consent/Consent'
import { getEditor, getSite } from '@/data/pages'
import { theme } from '@/ds/atoms/browser'
import { Motion } from '@/ds/atoms/Motion'
import { Paper } from '@/ds/atoms/Paper'
import { Draft } from '@/ds/templates/Draft'
import { hasLanguage, languages, origin, tags } from '@/i18n/address'
import { getDictionary } from '@/i18n/dictionaries'

import { Failsafe } from './failsafe'

export const metadata: Metadata = { metadataBase: origin() }
export const viewport: Viewport = { themeColor: theme }

// Served from this site, so no visitor's address reaches another host.
const latin = Instrument_Sans({
  axes: ['wdth'],
  subsets: ['latin', 'latin-ext'],
  variable: '--font-latin',
})

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  const language = hasLanguage(lang) ? lang : languages[0]
  // The frame stands without the admin, so that a failure there reaches the page of an error.
  const [{ consent, draft }, site, editor] = await Promise.all([
    getDictionary(language),
    getSite(language).catch(() => null),
    getEditor().catch(() => null),
  ])

  return (
    <html className={latin.variable} id="top" lang={tags[language]}>
      <body>
        {children}
        {/* Only a render in draft mode for someone signed in has it, never a page made ahead. */}
        {editor && <Draft words={draft} />}
        <Failsafe>
          <Consent
            crumb={site?.mascot.crumb}
            figure={site?.mascot.figure}
            language={language}
            words={consent}
          />
          <Motion />
          <Paper />
        </Failsafe>
      </body>
    </html>
  )
}
