import type { Language } from '@/i18n/address'
import type { SmallPicturesBlock } from '@/payload-types'

import { Paragraphs } from '../molecules/Paragraphs'
import { type Frame, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Plate } from '../organisms/Plate'

// Heights are --h-small at each width, and --h-pair for the one that goes across a phone.
const framesFor = (across: boolean): Frame[] => [
  { below: 600, width: across ? 100 : 50, height: across ? 61.8 : 43 },
  { below: 860, width: 33, height: 23.6 },
  { width: 25, height: 16.7 },
]

// Small pictures, for what supports a story: three in a row beside a text, four without one, and two on a phone, where
// the first of an odd number goes across.
export function SmallPictures(props: {
  language: Language
  section: SmallPicturesBlock
  first?: boolean
}) {
  const { first, language, section } = props
  const { anchor, heading, text } = section
  const items = section.items.filter((one) => uploaded(one.picture))
  const told = Boolean(heading || text?.trim())
  return (
    <section
      className="block small-pictures"
      data-pad
      data-told={told || undefined}
      id={anchor ?? undefined}
    >
      {told && (
        <div className="small-pictures__text stack">
          {heading && <Words className="title">{heading}</Words>}
          <Paragraphs className="measure" text={text} />
        </div>
      )}
      <div className="small-pictures__rows">
        {items.map((one, at) => (
          <Plate
            first={first && at === 0}
            frames={framesFor(at === 0 && items.length % 2 === 1)}
            key={one.id ?? at}
            language={language}
            order={at % 4}
            plate={one}
          />
        ))}
      </div>
    </section>
  )
}
