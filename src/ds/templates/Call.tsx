import { type Language, toHref } from '@/i18n/address'
import type { CallBlock } from '@/payload-types'

import { ButtonLink } from '../molecules/Button'

// One sentence and one button, on a band of orange where the reader should not pass it by.
export function Call({ language, section }: { language: Language; section: CallBlock }) {
  return (
    <section className="block call" data-highlight={section.highlight || undefined}>
      <h2 className="title">{section.heading}</h2>
      <ButtonLink dark={section.highlight} href={toHref(language, section.button.url)}>
        {section.button.label}
      </ButtonLink>
    </section>
  )
}
