import type { StoryBlock } from '@/payload-types'

import { Paragraphs } from '../molecules/Paragraphs'
import { Picture, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'

// A wide picture with a text that hangs over its edge, and beside it a second, small picture with its caption.
export function Story({ section }: { section: StoryBlock }) {
  const { anchor, heading, text, picture, second, caption } = section
  return (
    <section className="block story" id={anchor ?? undefined}>
      <Picture picture={picture} sizes="100vw" />
      <div className="story__text stack" data-in="card">
        {heading && <Words>{heading}</Words>}
        <Paragraphs text={text} />
      </div>
      {uploaded(second) && (
        <div className="story__second">
          <Picture order={2} picture={second} sizes="(width <= 600px) 100vw, 27vw" />
          {caption && <p className="note">{caption}</p>}
        </div>
      )}
    </section>
  )
}
