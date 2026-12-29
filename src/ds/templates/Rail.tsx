import type { Language } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'
import type { RailBlock } from '@/payload-types'

import { type Frame, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'
import { Plate } from '../organisms/Plate'
import { Slides } from '../organisms/Slides'

// Widths are --w-rail at each width, heights --h-2 and on a phone --w-rail.
const FRAMES: Frame[] = [
  { below: 600, width: 80.5, height: 80.5 },
  { below: 860, width: 80.5, height: 61.8 },
  { width: 76.4, height: 43 },
]

// Steps in a row that moves sideways: one stands in full, and the next one shows at the edge of the window.
export function Rail(props: {
  language: Language
  section: RailBlock
  words: Dictionary['slides']
  first?: boolean
}) {
  const { language, section, words, first } = props
  const { anchor, heading, items } = section
  const lead = first && items.find((one) => uploaded(one.picture))
  return (
    <section className="block rail" data-pad id={anchor ?? undefined}>
      {heading && <Words>{heading}</Words>}
      <Slides count={items.length} label={heading} words={words}>
        {items.map((one, at) => (
          <li key={one.id ?? at}>
            <Plate
              first={one === lead}
              frames={FRAMES}
              language={language}
              plate={one}
              still={at > 0}
            />
          </li>
        ))}
      </Slides>
    </section>
  )
}
