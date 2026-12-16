import '@/ds/index.css'

import type { Metadata, Viewport } from 'next'
import { Instrument_Sans } from 'next/font/google'

import { Consent } from '@/consent/Consent'
import { getEditor, getSite, getSpoken } from '@/data/pages'
import { theme } from '@/ds/atoms/browser'
import { Motion } from '@/ds/atoms/Motion'
import { Privacy } from '@/ds/molecules/Privacy'
import { Paper } from '@/ds/atoms/Paper'
import { Draft } from '@/ds/templates/Draft'
import { hasLanguage, languages, origin, tags, toAddress } from '@/i18n/address'
import { Speak } from '@/i18n/Spoken'
import { wordsOf } from '@/i18n/words'

import { Failsafe } from './failsafe'

export const metadata: Metadata = { metadataBase: origin() }
export const viewport: Viewport = { themeColor: theme }

// Served from this site, so no visitor's address reaches another host, and only Latin, which every page needs, loads ahead.
const latin = Instrument_Sans({
  axes: ['wdth'],
  subsets: ['latin'],
  variable: '--font-latin',
})

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  const language = hasLanguage(lang) ? lang : languages[0]
  // The frame stands without the admin, so that a failure there reaches the page of an error.
  const [{ dictionary, entries, version }, site, editor] = await Promise.all([
    getSpoken(language).catch(() => wordsOf(null, language)),
    getSite(language).catch(() => null),
    getEditor().catch(() => null),
  ])

  // The cookie question's script marks the root before the page runs, which hydration need not see.
  return (
    <html className={latin.variable} id="top" lang={tags[language]} suppressHydrationWarning>
      <body>
        <Speak words={{ error: dictionary.error, lost: dictionary.lost }}>{children}</Speak>
        {/* Only a render in draft mode for someone signed in has it, never a page made ahead. */}
        {editor && <Draft words={dictionary.draft} />}
        <Failsafe>
          <Consent
            crumb={site?.mascot.crumb}
            figure={site?.mascot.figure}
            privacy={
              <Privacy
                href={site?.privacy ? toAddress(language, site.privacy) : null}
                label={dictionary.privacy}
              />
            }
            entries={entries}
            version={version}
            words={dictionary.consent}
          />
          <Motion />
          <Paper />
        </Failsafe>
      </body>
    </html>
  )
}
