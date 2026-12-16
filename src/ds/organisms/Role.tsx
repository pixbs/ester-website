import type { CSSProperties } from 'react'

import { fit } from '../atoms/fit'
import { Paragraphs } from '../molecules/Paragraphs'

// One step of a career. The higher it stands in its list, the larger its word.
export function Role(props: {
  word: string
  area?: null | string
  note?: null | string
  text?: null | string
  highlight?: boolean | null
  order: number
}) {
  const { word, area, note, text, highlight, order } = props
  return (
    <li
      className="step"
      data-highlight={highlight || undefined}
      style={{ '--i': order, '--fit': fit(word) } as CSSProperties}
    >
      <h3 className="display">{word}</h3>
      <div className="stack" data-gap="1">
        {area && <p className="lead">{area}</p>}
        {note && <p className="role">{note}</p>}
        <Paragraphs text={text} />
      </div>
    </li>
  )
}
