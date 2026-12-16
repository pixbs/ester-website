import type { CSSProperties } from 'react'

import type { ListsBlock } from '@/payload-types'

import { Words } from '../molecules/Words'

// Short facts in columns, each under its name.
export function Lists({ section }: { section: ListsBlock }) {
  return (
    <section className="block lists" data-pad id={section.anchor ?? undefined}>
      {section.heading && <Words>{section.heading}</Words>}
      <div className="lists__columns">
        {section.items.map(({ id, title, lines }, column) => (
          <div className="stack" key={id}>
            <h3 className="name">{title}</h3>
            <ul className="stack" data-gap="2" data-in="list">
              {lines.map((line, at) => (
                <li key={at} style={{ '--i': at + column } as CSSProperties}>
                  {line}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  )
}
