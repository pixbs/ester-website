import type { PassageBlock } from '@/payload-types'

import { Paragraphs } from '../molecules/Paragraphs'
import { Shown } from '../molecules/Shown'
import { Words } from '../molecules/Words'

// A text on a field of colour with a picture beside it, from edge to edge.
export function Passage({ section, first }: { section: PassageBlock; first?: boolean }) {
  const { anchor, heading, text, side, tone } = section
  return (
    <section className="block passage" data-side={side} data-tone={tone} id={anchor ?? undefined}>
      <Shown
        first={first}
        frames={[
          // Heights are --h-5 at each width, then --h-2.
          { below: 600, width: 100, height: 84 },
          { below: 860, width: 100, height: 61.8 },
          { width: 61.8, height: 43 },
        ]}
        of={section}
      />
      <div className="passage__text">
        {heading && <Words className="title">{heading}</Words>}
        {text && (
          <div className="stack" data-in="rise">
            <Paragraphs className="measure" text={text} />
          </div>
        )}
      </div>
    </section>
  )
}
