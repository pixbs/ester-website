import type { CSSProperties } from 'react'

import type { DescriptionBlock } from '@/payload-types'

import { Paragraphs } from '../molecules/Paragraphs'
import { Words } from '../molecules/Words'

// A longer text made easy to scan, while the heading stays beside it.
export function Description({ section }: { section: DescriptionBlock }) {
  const { anchor, heading, lead, text, parts, note } = section
  return (
    <section className="block description" data-pad id={anchor ?? undefined}>
      {heading && <Words>{heading}</Words>}
      <div className="description__text">
        {(lead || text) && (
          <div className="stack" data-in="rise">
            {lead && <p className="lead">{lead}</p>}
            <Paragraphs className="measure" text={text} />
          </div>
        )}
        {parts && parts.length > 0 && (
          <ul>
            {parts.map((part, at) => (
              <li
                className="stack"
                data-gap="2"
                data-in="rise"
                key={part.id}
                style={{ '--i': at % 2 } as CSSProperties}
              >
                <h3 className="name">{part.title}</h3>
                <Paragraphs className="measure" text={part.text} />
              </li>
            ))}
          </ul>
        )}
        {note && (
          <p className="measure note" data-in="rise">
            {note}
          </p>
        )}
      </div>
    </section>
  )
}
