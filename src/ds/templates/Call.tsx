import { type Language, toHref } from '@/i18n/address'
import type { CallBlock } from '@/payload-types'

import { ButtonLink } from '../molecules/Button'

// One sentence and one button.
export function Call({ language, section }: { language: Language; section: CallBlock }) {
  return (
    <section className="block call">
      <h2 className="title">{section.heading}</h2>
      {section.button.label && (
        <ButtonLink href={toHref(language, section.button.url)}>{section.button.label}</ButtonLink>
      )}
    </section>
  )
}
