import '@/ds/index.css'

import type { Metadata } from 'next'

import { Consent } from '@/consent/Consent'
import { hasLanguage, languages, origin, tags } from '@/i18n/address'
import { getDictionary } from '@/i18n/dictionaries'

export const metadata: Metadata = { metadataBase: origin() }

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  const language = hasLanguage(lang) ? lang : languages[0]

  return (
    <html lang={tags[language]}>
      <body>
        {children}
        <Consent language={language} words={(await getDictionary(language)).consent} />
      </body>
    </html>
  )
}
