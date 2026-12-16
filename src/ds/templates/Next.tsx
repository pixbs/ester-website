import { type Language, toHref } from '@/i18n/address'
import type { NextBlock } from '@/payload-types'

import { Picture } from '../molecules/Picture'

// The way on to another page, as one large picture with its name.
export function Next({ language, section }: { language: Language; section: NextBlock }) {
  return (
    <a className="block next" href={toHref(language, section.url)}>
      <Picture picture={section.picture} sizes="100vw" />
      <span className="next__name stack" data-gap="2">
        <span className="title">{section.title}</span>
        {section.note && <span className="role">{section.note}</span>}
      </span>
    </a>
  )
}
