import type { TopicsBlock } from '@/payload-types'

import { Words } from '../molecules/Words'
import { Tile } from '../organisms/Tile'

const pairs = <T,>(all: T[]) =>
  Array.from({ length: Math.ceil(all.length / 2) }, (_, at) => all.slice(at * 2, at * 2 + 2))

// Subjects as fields of colour, two in a row, where the wide one changes sides from row to row.
export function Topics({ section }: { section: TopicsBlock }) {
  return (
    <section className="block" id={section.anchor ?? undefined}>
      {section.heading && (
        <div className="topics__head">
          <Words>{section.heading}</Words>
        </div>
      )}
      {pairs(section.items).map((pair, row) => (
        <div className="topics__row" data-in="tiles" key={pair[0].id}>
          {pair.map(({ id, title, text, figure }, at) => (
            <Tile
              end={at === 1}
              figure={figure}
              key={id}
              order={row % 2 ? 1 - at : at}
              text={text}
              title={title}
              tone={((row * 2 + at) % 4) + 1}
            />
          ))}
        </div>
      ))}
    </section>
  )
}
