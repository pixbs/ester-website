import type { CSSProperties } from 'react'

import type { EntriesBlock } from '@/payload-types'

import { Paragraphs } from '../molecules/Paragraphs'
import { Words } from '../molecules/Words'

// Events one under the other, while the heading stays beside them.
export function Entries({ section }: { section: EntriesBlock }) {
  return (
    <section className="block entries" data-pad id={section.anchor ?? undefined}>
      {section.heading && <Words>{section.heading}</Words>}
      <ul>
        {section.items.map(({ id, title, note, text }, at) => (
          <li
            className="stack"
            data-gap="2"
            data-in="rise"
            key={id}
            style={{ '--i': at } as CSSProperties}
          >
            <h3 className="title">{title}</h3>
            {note && <p className="role">{note}</p>}
            <Paragraphs text={text} />
          </li>
        ))}
      </ul>
    </section>
  )
}
