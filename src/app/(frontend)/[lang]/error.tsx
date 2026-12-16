'use client'

import { usePathname } from 'next/navigation'

import { Lost } from '@/ds/templates/Lost'
import { fromAddress, toAddress } from '@/i18n/address'
import { useSpoken } from '@/i18n/Spoken'

// Whatever failed, this page needs nothing that may have failed with it: the frame's words or the code's, and no pictures.
export default function Failed({ retry }: { retry: () => void }) {
  const { language } = fromAddress(usePathname())
  const words = useSpoken(language).error
  return (
    <>
      <title>{words.title}</title>
      <Lost
        clouds={null}
        code="500"
        crumb={null}
        figure={null}
        home={toAddress(language, '/')}
        onRetry={retry}
        words={words}
      />
    </>
  )
}
