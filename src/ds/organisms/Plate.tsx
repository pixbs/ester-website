import type { CSSProperties } from 'react'

import type { Language } from '@/i18n/address'

import { LinkOn } from '../molecules/LinkOn'
import { Paragraphs } from '../molecules/Paragraphs'
import type { Frame } from '../molecules/Picture'
import { type Showing, Shown } from '../molecules/Shown'

type Plated = Showing & {
  title?: null | string
  text?: null | string
  link?: { label?: null | string; url?: null | string }
}

// A picture and the words that belong to it: with a title a step of a story, without one a caption. The template that
// holds it sets the height of the picture, and may let it stand still where it does not arrive by itself.
export function Plate(props: {
  frames: Frame[]
  language: Language
  plate: Plated
  first?: boolean
  order?: number
  still?: boolean
}) {
  const { frames, language, plate, first, order = 0, still } = props
  const { title, text, link } = plate
  return (
    <div className="plate">
      <Shown first={first} frames={frames} of={plate} order={order} still={still} />
      {(title || text?.trim() || (link?.label && link.url)) && (
        <div
          className="plate__words stack"
          data-gap="1"
          data-in={still ? undefined : 'rise'}
          data-titled={title ? true : undefined}
          style={{ '--i': order + 1 } as CSSProperties}
        >
          {title && <h3 className="name">{title}</h3>}
          <Paragraphs className={title ? 'measure' : 'measure note'} text={text} />
          {link?.label && link.url && (
            <LinkOn label={link.label} language={language} note={!title} url={link.url} />
          )}
        </div>
      )}
    </div>
  )
}
