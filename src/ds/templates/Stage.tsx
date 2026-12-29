import type { Language } from '@/i18n/address'
import type { Dictionary } from '@/i18n/en'
import type { StageBlock } from '@/payload-types'

import { LinkOn } from '../molecules/LinkOn'
import { Paragraphs } from '../molecules/Paragraphs'
import { type Frame, Picture, uploaded } from '../molecules/Picture'
import { Slides } from '../organisms/Slides'

// Heights are --h-1 at each width.
const FRAMES: Frame[] = [
  { below: 600, width: 100, height: 112 },
  { below: 860, width: 100, height: 89 },
  { width: 100, height: 54 },
]

// Photos as wide as the window, one at a time. Its card grows upwards from the foot, so the arrows keep their place.
export function Stage(props: {
  language: Language
  section: StageBlock
  words: Dictionary['slides']
  first?: boolean
}) {
  const { language, section, words, first } = props
  const { anchor, items } = section
  const lead = first && items.find((one) => uploaded(one.picture))
  return (
    <section className="block stage" id={anchor ?? undefined}>
      <Slides count={items.length} words={words}>
        {items.map((one, at) => (
          <li key={one.id ?? at}>
            <Picture first={one === lead} frames={FRAMES} picture={one.picture} still={at > 0} />
            <div className="stage__card stack" data-gap="2">
              <h2 className="title">{one.title}</h2>
              <Paragraphs className="measure" text={one.text} />
              {one.link?.label && one.link.url && (
                <LinkOn label={one.link.label} language={language} url={one.link.url} />
              )}
            </div>
          </li>
        ))}
      </Slides>
    </section>
  )
}
