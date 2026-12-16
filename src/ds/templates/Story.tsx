import type { StoryBlock } from '@/payload-types'

import { Paragraphs } from '../molecules/Paragraphs'
import { Picture, uploaded } from '../molecules/Picture'
import { Words } from '../molecules/Words'

// A wide picture with a text that hangs over its edge, and beside it a second, small picture with its caption.
export function Story({ section, first }: { section: StoryBlock; first?: boolean }) {
  const { anchor, heading, text, picture, second, caption } = section
  return (
    <section className="block story" id={anchor ?? undefined}>
      <Picture
        first={first}
        frames={[
          // Heights are --h-1 at each width.
          { below: 600, width: 100, height: 112 },
          { below: 860, width: 100, height: 89 },
          { width: 100, height: 54 },
        ]}
        picture={picture}
      />
      <div className="story__text stack" data-in="card">
        {heading && <Words>{heading}</Words>}
        <Paragraphs text={text} />
      </div>
      {uploaded(second) && (
        <div className="story__second">
          <Picture
            first={first && !uploaded(picture)}
            frames={[
              // Heights are --h-5 at each width.
              { below: 600, width: 100, height: 84 },
              { below: 860, width: 100, height: 61.8 },
              { width: 27, height: 27 },
            ]}
            order={2}
            picture={second}
          />
          {caption && <p className="note">{caption}</p>}
        </div>
      )}
    </section>
  )
}
