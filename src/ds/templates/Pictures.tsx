import type { Language } from '@/i18n/address'
import type { PicturesBlock } from '@/payload-types'

import { type Frame, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Plate } from '../organisms/Plate'

// Heights are --h-2, --h-group and --h-pair at each width.
const ALONE: Frame[] = [
  { below: 600, width: 100, height: 88 },
  { below: 860, width: 100, height: 61.8 },
  { width: 100, height: 43 },
]
const TALL: Frame[] = [
  { below: 600, width: 100, height: 112 },
  { width: 62, height: 54 },
]
const STACKED: Frame[] = [
  { below: 600, width: 100, height: 61.8 },
  { width: 38, height: 27 },
]
const WIDE: Frame[] = [
  { below: 600, width: 100, height: 61.8 },
  { width: 62, height: 43 },
]
const NARROW: Frame[] = [
  { below: 600, width: 100, height: 112 },
  { width: 38, height: 43 },
]

const framesFor = (count: number, at: number, turned: boolean) => {
  if (count === 1) return ALONE
  if (count === 3) return at === 0 ? TALL : STACKED
  return (at === 0) === turned ? NARROW : WIDE
}

// Large pictures, laid out by their number: one is wide, two share a row, three are one tall and two stacked. More
// follow in rows of two, and every other row turns the other way round.
export function Pictures(props: { language: Language; section: PicturesBlock; first?: boolean }) {
  const { language, section } = props
  const items = section.items.filter((one) => uploaded(one.picture))
  const head = items.length % 2 ? Math.min(3, items.length) : 0
  const rows = [
    ...(head ? [items.slice(0, head)] : []),
    ...Array.from({ length: (items.length - head) / 2 }, (_, at) =>
      items.slice(head + at * 2, head + at * 2 + 2),
    ),
  ]
  return (
    <section
      className="block pictures"
      data-flush={section.flush || undefined}
      data-pad={section.flush ? undefined : true}
      id={section.anchor ?? undefined}
    >
      {section.heading && <Words>{section.heading}</Words>}
      <div className="pictures__rows">
        {rows.map((row, at) => {
          const turned = at % 2 === 1
          return (
            <div
              className="pictures__row"
              data-count={row.length}
              data-turned={turned || undefined}
              key={row[0].id ?? at}
            >
              {row.map((one, place) => (
                <Plate
                  first={props.first && one === items[0]}
                  frames={framesFor(row.length, place, turned)}
                  key={one.id ?? place}
                  language={language}
                  order={place}
                  plate={one}
                />
              ))}
            </div>
          )
        })}
      </div>
    </section>
  )
}
