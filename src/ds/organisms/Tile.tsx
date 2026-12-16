import type { CSSProperties } from 'react'

import { Figure } from '../molecules/Figure'
import { Paragraphs } from '../molecules/Paragraphs'

// A field of colour with one subject, and the number or word that stands for it.
export function Tile(props: {
  title: string
  text?: null | string
  figure?: null | string
  tone: number
  order: number
  end?: boolean
}) {
  return (
    <article
      className="tile"
      data-end={props.end || undefined}
      data-tone={props.tone}
      style={{ '--i': props.order } as CSSProperties}
    >
      <h3 className="title">{props.title}</h3>
      <Paragraphs text={props.text} />
      {props.figure && <Figure>{props.figure}</Figure>}
    </article>
  )
}
