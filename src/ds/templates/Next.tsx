import { type Language, toHref } from '@/i18n/address'
import type { NextBlock } from '@/payload-types'

import { Picture } from '../molecules/Picture'

// The way on to another page, as one large picture with its name.
export function Next(props: { language: Language; section: NextBlock; first?: boolean }) {
  const { language, section, first } = props
  return (
    <a className="block next" href={toHref(language, section.url)}>
      <Picture
        first={first}
        frames={[
          // Heights are --h-next at each width.
          { below: 860, width: 100, height: 89 },
          { width: 100, height: 50 },
        ]}
        picture={section.picture}
      />
      <span className="next__name stack" data-gap="2">
        <span className="title">{section.title}</span>
        {section.note && <span className="role">{section.note}</span>}
      </span>
    </a>
  )
}
