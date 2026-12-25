import type { CSSProperties } from 'react'

import { Paragraphs } from '../molecules/Paragraphs'
import { type Frame, Picture, type Upload } from '../molecules/Picture'

// One area of work as a strip: its picture, its title, one result, a few sentences and where the picture was taken.
export function Area(props: {
  title: string
  result?: null | string
  text?: null | string
  place?: null | string
  picture: Upload
  frames: Frame[]
  open: boolean
  order: number
  textId: string
  onOpen: () => void
  first?: boolean
}) {
  const { open, onOpen, order } = props
  return (
    <article className="area" data-open={open || undefined} onMouseEnter={onOpen}>
      <Picture first={props.first} frames={props.frames} order={order} picture={props.picture} />
      <div
        className="area__words stack"
        data-gap="2"
        data-in="rise"
        style={{ '--i': order + 1 } as CSSProperties}
      >
        <h3 className="name">
          <button
            aria-controls={props.textId}
            aria-expanded={open}
            onClick={onOpen}
            onFocus={onOpen}
            type="button"
          >
            {props.title}
          </button>
        </h3>
        {props.result && <p className="role">{props.result}</p>}
        <div className="area__text stack" data-gap="2" id={props.textId}>
          <Paragraphs text={props.text} />
        </div>
        {props.place && <p className="area__place note">{props.place}</p>}
      </div>
    </article>
  )
}
